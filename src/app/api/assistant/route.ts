import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";

export const runtime = "nodejs";
export const maxDuration = 60;

// Compact verified dataset digest — the grounding for the analyst.
const GROUNDING = `VERIFIED CIVITAS DATASET DIGEST (sources: PBS 2023 census; GB P&D Dept 2023 count; AJK 2017 census; ECP results via Wikipedia retrieved 2026-12-17; KP White Paper 2026-27; PPIB/CPEC; PIPS/CRSS; user research package verified Nov 2026):

REGIONS (2023): KP population 40,856,097 (PBS census; 40 districts as of Oct 2025; literacy 51%); GB 1,709,049 (GB P&D count; 10 notified districts + 4 announced 2019 not yet established: Darel, Tangir, Gupis-Yasin, Roundu); AJK 4,333,467 (2023 census region-level; district-level 2023 split not published; 10 districts; AJK ran its own 2017 census).

ELECTIONS (verified):
- KP Assembly, 8 Feb 2024: PTI-backed independents won 93 of 115 general seats (38.44% vote, 3,160,946 votes) = two-thirds majority; JUI-F 19 (15.44%), PML-N 19 (7.61%), ANP 2. Turnout 39.5% of 21,928,119 registered. District sweeps: PTI won every seat in Mardan (8/8), Swat (8/8), Swabi (5/5), Nowshera (5/5), Upper Dir (3/3), Lower Dir (5/5), Upper Chitral, Lower Chitral, Malakand (2/2), Buner (3/3), Battagram (2/2), Abbottabad (4/4), Haripur (3/3), Kohat (3/3), Hangu, Orakzai, Karak (2/2), Tank, Upper & Lower South Waziristan, Mohmand (2/2), Khyber (3/3). Contested districts: Peshawar (PTI 5/13; PML-N 2, PPP 2, JUI-F 1, ANP 1, PTI-P 1, IND 1), D.I. Khan (PTI 1/5; JUI-F 2, PPP 2), Bannu (PTI 2/4; JUI-F 2), Shangla (PTI 1/3; PML-N 2), Kurram (IND 1/2, JUI-F 1), Mansehra (PTI 4/5; PML-N 1), Hazara independents took Upper Kohistan, Kolai-Palas, Torghar; Lower Kohistan JUI-F.
- GB Assembly, 15 Nov 2020: PTI 22/33, PPP 5, PML-N 3. Turnout 48.12% of 745,362. Assembly term expired Nov 2025; election pending/caretaker as of 17 Dec 2026 (no results published - DO NOT fabricate).
- AJK Assembly, 25 Jul 2021 (12th, dissolved): PTI 32/53, PPP 12, PML-N 7, AJKMC 1, JKPP 1. Turnout 61.3% of 3,220,793.
- AJK Assembly, 27 Jul-10 Aug 2026 (13th): PML-N 31/53 (44.46% vote, 655,274), PPP 14 (31.67%, 466,791), JKADB 1; PTI BOYCOTTED. Valid ballots 1,473,980. One Poonch-Sudhnoti seat postponed.

BUDGETS (allocations, NOT expenditure; PKR billion): KP FY2026-27 total outlay 2,170; development outlay 524.3 (KP Assembly White Paper 2026-27, Jun 2026, high confidence).

INFRASTRUCTURE (verified): Suki Kinari HPP 884 MW commissioned 13 Sep 2024, ~USD 1.9bn, design 3,212 GWh/yr, ~3 billion kWh first year (high confidence). Dasu HPP Stage 1 (2,160 MW of 4,320) under construction; RCC main-dam works from Q2 2026 (WAPDA). Diamer-Bhasha Dam under construction. Lowari Tunnel operational. Swat Motorway M-16 phases 1-2. KKH Attabad realignment (24km, 5 tunnels, ~USD 275m, opened 14 Sep 2015). Hassanabad bridge (rebuilt after 2022 GLOF destruction). Skardu International Airport. GLOF-II project ongoing.

DISTRICT CENSUS (PBS 2023 highlights): Peshawar district 4.76m (city 1.91m), Mardan 2.37m (city 368,302), Swat 2.53m, Abbottabad 1.42m (77.34% literacy), Mansehra 1.69m, Buner ~1.03m, Chitral Lower 451,438, Kohistan districts 784k-268k, Torghar ~621k, Battagram 335,984, Allai 218,149 (25.71% literacy - lowest verified), Haripur 1.17m (74.88%), Swabi 1.51m, DI Khan 1.55m. Growth 1998-2023 highest in Torghar/Upper Kohistan/Kolai-Palas/Bajaur/Khyber (roughly +150-250%; unverified new-district splits excluded). GB: Gilgit 324,552, Skardu 278,885, Ghanche 157,822, Shigar 84,608, Kharmang 61,304, Hunza ~49k, Nagar ~48k, Astore ~44k, Diamer ~53k(verify), Ghizer ~59k(verify). AJK 2017: Mirpur 456,200, Muzaffarabad 650,370, Kotli 384,028, Poonch ~361k, Bagh ~372k, Bhimber ~420k, Neelum 191,251.

DISASTERS: 8 Oct 2005 Kashmir earthquake Mw 7.6 - 73,000+ deaths, ~3.5m displaced, ERRA created. 4 Jan 2010 Attabad landslide dam - KKH severed until 2015. 2010 floods ~20m affected nationally. 2022 floods - 33m affected nationally; Swat roads destroyed; Hassanabad bridge destroyed. 2023 Swat tourist body photo scandal triggered national tourism-safety debate.

SECURITY CONTEXT (aggregate, civilian-protection framing): PIPS 2024: 521 militant attacks nationally (+23% yoy), 852 deaths. CRSS: KP ~71% of 2024 violence deaths. Southern districts (Kurram, Waziristans, Bannu, Lakki) carry most of it; mountain tourist corridors comparatively safer.

RESEARCH REGISTER: 2,000 tasks across 40 workstreams (geography, GIS, terrain, demographics, history, politics, security-civilian, roads, health, education, water, electricity/digital, urban, agriculture, tourism, opinion, services/6-month, budgets, environment/resilience, 5-year strategy; then settlement inventory, city profiles, villages, housing societies, roads audits, institutions, hospitals, photos, project audits, output audits, reviews, political responsibility, families/electoral history, problems, surveys, feasibility, risk/reward, predictions, safety, city plans).

POLITICAL STATUS 17 DEC 2026: KP under Governor's Rule since 11 Oct 2026 (CM Sohail Afridi/PTI removed by federal govt; Governor Faisal Karim Kundi/PPP is constitutional administrator; PTI retains 93/115 seats; next election due 2029). GB: assembly dissolved Nov 2025, caretaker, election pending. AJK: PML-N government (31/53) elected Jul-Aug 2026 after PTI boycott.

DEPARTMENT DIGESTS (retrieved 2026-12-18, evidence-graded):
- GOVERNMENT: 19 administrations 1998-2026 tracked (federal + KP + GB + AJK); KP Governor's Rule since 11 Oct 2026 (Art 234); policy tracking separates enacted vs proposed.
- FINANCE: KP FY2026-27 outlay 2,170bn / dev 524.3bn (White Paper, grade B); AJK ADP 2025-26 Rs 49bn (P&D AJK, grade A); GB FY2025-26 grade D (unverified); audit findings: AGP flagged Rs 18.46bn irregularities at KPEZDMC FY2024-25 (audit observation ≠ corruption finding). CPI series ingested: FY2022-23 29.2%, FY2023-24 23.4%, FY2024-25 4.5%; earlier years NOT ingested (adjustments refused rather than guessed).
- HEALTH: KP beds 0.54/1,000 (2020, ADB); Peshawar teaching beds LRH 1,870 + KTH 1,600 (grade C) with a preserved source conflict (4,720 vs 5,477 collective - unresolved, no averaging); accessibility: straight-line model flags Neelum valley up to 186 km from district HQ (proxy, lower bound; road-network routing pending).
- EDUCATION: KP literacy 55% (M 73 / F 37, 2023, grade B); 188,650 teachers (119,343 M / 69,307 F); Abbottabad 77.34% / Haripur 74.88% / Allai 25.71% (grade A, PBS).
- LAW & SAFETY: KP Police ~70,000 (grade B); PIPS 2024: 521 attacks, 852 deaths nationally; CRSS: KP ~71% of 2024 violence deaths, concentrated southern districts.
- SENTIMENT (Gallup KP Public Opinion Survey, n=3,000 face-to-face, Feb-Mar 2025, MoE 2-3% @95%, grade B): 63% healthcare access (rural/South KP worst); 49% poor/no electricity; 59% rising unemployment; 52% believe development funds misappropriated (71% incl. 62% PTI voters support investigations); 73% say connections > merit for govt jobs; 57% fear terrorism (72% South KP); 70% courts too slow (84% support Jirga); Sehat Card approval 83%; CM Gandapur approval 38%; 85% favor provincial-federal collaboration.
- BACKTESTING: rule-based seat-share model backtested on 2 same-assembly transitions (GB 2020→2026, AJK 2021→2026), MAE ~132 seat-share points (boycott/landslide elections break prior-share priors) - treat as indicative, n too small for statistics.
- FORM-45 PIPELINE: infrastructure built (tools/civitas/form45-pipeline.ts, stages: ingest→OCR→station-ID→association→extraction→dupes→conflicts→human verification→preservation); corpus NOT ingested; OCR output never treated as verified election data.
HONESTY RULES: never invent numbers; allocations != expenditure; proposed != completed; unknowns stay unknown; every percentage has denominator+year+method.`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const msgs: { role: "user" | "assistant"; content: string }[] = Array.isArray(body.messages) ? body.messages.slice(-8) : [];
    if (!msgs.length) return NextResponse.json({ error: "No messages provided." }, { status: 400 });

    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: "user",
          content:
            `You are the CIVITAS Intelligence Analyst for Northern Pakistan (KP, Gilgit-Baltistan, AJK). Today is 18 December 2026. You answer ONLY from the verified dataset digest below plus general, non-contradicting context. Rules: (1) cite sources and reference years for every number; (2) if the dataset lacks the answer, say what is missing and how it could be measured - never invent statistics; (3) distinguish facts from estimates/inference; (4) never make accusations without documented evidence; (5) be concise and practical, use short paragraphs or bullets; (6) respond in the language of the user's question (English/Urdu both fine). DATASET DIGEST:\n\n${GROUNDING}\n\nConversation so far:\n` +
            msgs.map((m) => `${m.role === "user" ? "USER" : "ANALYST"}: ${m.content}`).join("\n") +
            "\n\nRespond with the next ANALYST message only.",
        },
      ],
      thinking: { type: "disabled" },
    });

    const reply = completion.choices?.[0]?.message?.content ?? "No response generated.";
    return NextResponse.json({ reply });
  } catch (e) {
    console.error("assistant error:", e);
    const msg = e instanceof Error ? e.message : "unknown";
    // The z-ai inference gateway is only reachable from the primary deployment environment.
    // On other hosts (e.g. public serverless), degrade gracefully with an honest message.
    if (/fetch failed|ENOTFOUND|ECONNREFUSED|not found or invalid/i.test(msg)) {
      return NextResponse.json(
        {
          reply:
            "The AI inference gateway is not reachable from this deployment environment, so I cannot process questions here. The full AI Analyst runs in the primary CIVITAS deployment environment. Every other module (map, politics, districts, infrastructure, plans, research) works fully from the static verified dataset in this deployment.",
        },
        { status: 200 }
      );
    }
    return NextResponse.json({ error: `Analyst backend error: ${msg}` }, { status: 500 });
  }
}
