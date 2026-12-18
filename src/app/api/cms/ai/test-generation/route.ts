import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { d1Exec, genId } from "@/lib/d1";
import { audit } from "@/lib/audit";
import { clientIp } from "@/lib/rate-limit";

/**
 * POST /api/cms/ai/test-generation
 *
 * Generates a multiple-choice test using the z-ai-web-dev-sdk chat
 * completions API (LLM skill). The model is prompted to return strict JSON
 * so the route can persist the test in the AiTest table.
 *
 * Body:
 *   { subject: string, topic: string, difficulty: "easy"|"medium"|"hard",
 *     questionCount: number (1-20), title?: string, save?: boolean }
 *
 * Returns:
 *   201 { test: { id, title, subject, topic, difficulty, questionCount,
 *                 questions: AiQuestion[] } }   — when save=true
 *   200 { questions: AiQuestion[] }                              — when save=false
 *
 * All AI output is reviewed by educators before classroom use.
 * Route is RBAC-guarded: requires an admin role (server-side check).
 */
const AI_TEST_ROLES = ["SUPER_ADMIN", "ACADEMIC_ADMIN", "FACULTY", "CONTENT_EDITOR"] as const;

const bodySchema = z.object({
  subject: z.string().min(2).max(120),
  topic: z.string().min(2).max(200),
  difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
  questionCount: z.number().int().min(1).max(20).default(10),
  title: z.string().max(160).optional(),
  save: z.boolean().default(true),
});

export interface AiQuestion {
  question: string;
  options: string[];
  answer: number; // index into options
  explanation: string;
}

export async function POST(req: NextRequest) {
  const guard = await requireRole([...ADMIN_ROLES, "FACULTY"]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });
  if (!AI_TEST_ROLES.includes(guard.user.role as (typeof AI_TEST_ROLES)[number])) {
    return NextResponse.json({ error: "You do not have permission to generate AI tests." }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request.", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { subject, topic, difficulty, questionCount, title, save } = parsed.data;

  // Build the LLM prompt. We instruct the model to return strict JSON so we
  // can parse + persist it. The LLM skill uses the 'assistant' role for the
  // system prompt and disables thinking for standard completions.
  const systemPrompt = `You are an expert examination paper setter for a Pakistani nursing and allied health sciences institute. Generate rigorous, syllabus-aligned multiple-choice questions. Return ONLY a JSON array — no markdown, no prose, no code fences. Each element: { "question": string, "options": string[4], "answer": number (0-3, index of correct option), "explanation": string }. All four options must be plausible. The explanation must justify why the answer is correct and why distractors are wrong.`;

  const userPrompt = `Subject: ${subject}\nTopic: ${topic}\nDifficulty: ${difficulty}\nNumber of questions: ${questionCount}\n\nGenerate ${questionCount} ${difficulty} multiple-choice questions on the topic "${topic}" for the subject "${subject}". Return ONLY the JSON array.`;

  let raw = "";
  try {
    const ZAIMod = await import("z-ai-web-dev-sdk");
    const ZAI = (ZAIMod as { default?: { create: () => Promise<unknown> } }).default ?? (ZAIMod as unknown as { create: () => Promise<unknown> });
    const zai = await ZAI.create();
    const completion = await (zai as {
      chat: {
        completions: {
          create: (args: {
            messages: { role: string; content: string }[];
            thinking: { type: string };
          }) => Promise<{ choices?: { message?: { content?: string } }[] }>;
        };
      };
    }).chat.completions.create({
      messages: [
        { role: "assistant", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      thinking: { type: "disabled" },
    });
    raw = completion.choices?.[0]?.message?.content ?? "";
  } catch (e) {
    console.error("[ai/test-generation] LLM call failed:", e instanceof Error ? e.message : String(e));
    return NextResponse.json(
      { error: "The AI service is temporarily unavailable. Please try again in a moment." },
      { status: 502 },
    );
  }

  // Parse the model output. Strip code fences if present and extract the
  // first JSON array.
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  let questions: AiQuestion[] = [];
  try {
    const start = cleaned.indexOf("[");
    const end = cleaned.lastIndexOf("]");
    if (start !== -1 && end !== -1 && end > start) {
      questions = JSON.parse(cleaned.slice(start, end + 1)) as AiQuestion[];
    } else {
      questions = JSON.parse(cleaned) as AiQuestion[];
    }
  } catch {
    return NextResponse.json(
      { error: "The AI returned a response that could not be parsed as JSON. Please retry." },
      { status: 502 },
    );
  }

  if (!Array.isArray(questions) || questions.length === 0) {
    return NextResponse.json(
      { error: "The AI returned no questions. Please retry with different parameters." },
      { status: 502 },
    );
  }

  // Normalise + validate each question.
  const normalised: AiQuestion[] = questions.slice(0, questionCount).map((q, i) => ({
    question: typeof q.question === "string" ? q.question : `Question ${i + 1}`,
    options: Array.isArray(q.options) ? q.options.slice(0, 4).map((o) => String(o)) : [],
    answer: typeof q.answer === "number" && q.answer >= 0 && q.answer < 4 ? q.answer : 0,
    explanation: typeof q.explanation === "string" ? q.explanation : "",
  }));

  if (!save) {
    return NextResponse.json({ questions: normalised });
  }

  // Persist to AiTest table.
  const id = genId("ait-");
  const now = new Date().toISOString();
  const testTitle = title?.trim() || `${subject} · ${topic} (${difficulty})`;
  await d1Exec(
    `INSERT INTO AiTest (id, title, subject, topic, difficulty, questionCount, questionsJson, createdBy, status, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    testTitle,
    subject,
    topic,
    difficulty,
    normalised.length,
    JSON.stringify(normalised),
    guard.user.email,
    "draft",
    now,
    now,
  );

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "AiTest",
    entityId: id,
    after: { subject, topic, difficulty, questionCount: normalised.length },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json(
    {
      test: {
        id,
        title: testTitle,
        subject,
        topic,
        difficulty,
        questionCount: normalised.length,
        questions: normalised,
      },
    },
    { status: 201 },
  );
}

/**
 * GET /api/cms/ai/test-generation
 * Returns the most recent AI-generated tests (draft + published).
 */
export async function GET() {
  const guard = await requireRole([...ADMIN_ROLES, "FACULTY"]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const { d1Query } = await import("@/lib/d1");
  const rows = await d1Query<{
    id: string;
    title: string;
    subject: string;
    topic: string;
    difficulty: string;
    questionCount: number;
    status: string;
    createdBy: string | null;
    createdAt: string;
  }>(
    `SELECT id, title, subject, topic, difficulty, questionCount, status, createdBy, createdAt FROM AiTest ORDER BY datetime(createdAt) DESC LIMIT 50`,
  );

  return NextResponse.json({ tests: rows });
}
