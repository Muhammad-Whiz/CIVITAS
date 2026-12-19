"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/* ─────────────────────────────────────────────────────────────────
   Crisis sandbox — an interactive, fully simulated disaster-response
   walkthrough. Every record created here is FICTIONAL, watermarked
   SIM, persisted to the isolated demo_events table (simulated=1) in
   the shared program database, and hash-chained like the production
   event ledger will be. No production surface reads demo data.
   The interactions are real: real persistence, real derivation, real
   integrity verification — over clearly-marked simulated data.
   ───────────────────────────────────────────────────────────────── */

const STORAGE_KEY = "hos-demo-session";

interface DemoEventRow {
  id: string;
  seq: number;
  step: number;
  kind: string;
  payload: string;
  prevHash: string | null;
  hash: string;
  createdAt: string;
}

/* ── deterministic fictional scenario data (seeded per session) ── */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedFrom(sessionId: string): number {
  let h = 2166136261;
  for (let i = 0; i < sessionId.length; i++) {
    h ^= sessionId.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/* All names below are fictional. "Sevrana", "Bandar Nayabad" and the
   households do not exist; the registry of names is static so no
   generated name can collide with a real person by accident. */
const FAMILY_POOL = [
  "Aldemir", "Berova", "Cinal", "Dorvil", "Ekwueme", "Faron", "Guzman",
  "Halevi", "Ibarra", "Jospin", "Kavaja", "Lume", "Mirena", "Ndoya",
  "Ovsey", "Prenga",
] as const;
const WARDS = ["Miraji (low-lying)", "Talus Ridge (inland)", "Bokara Flats (riverine)"] as const;

interface Household {
  hh: string;
  family: string;
  ward: string;
  size: number;
  childrenUnder5: number;
  elders60: number;
  disability: number;
  pregnant: number;
  displaced: boolean;
  shelterDamaged: boolean;
}

function buildHouseholds(sessionId: string): Household[] {
  const rnd = mulberry32(seedFrom(sessionId));
  const wards = [...WARDS];
  const families = [...FAMILY_POOL].sort(() => rnd() - 0.5).slice(0, 14);
  return families.map((family, i) => {
    const size = 2 + Math.floor(rnd() * 6); // 2–7 members
    return {
      hh: `SB-${String(i + 1).padStart(2, "0")}`,
      family,
      ward: wards[Math.floor(rnd() * wards.length)],
      size,
      childrenUnder5: rnd() < 0.5 ? 1 + Math.floor(rnd() * 2) : 0,
      elders60: rnd() < 0.4 ? 1 + Math.floor(rnd() * 2) : 0,
      disability: rnd() < 0.18 ? 1 : 0,
      pregnant: rnd() < 0.15 ? 1 : 0,
      displaced: rnd() < 0.75,
      shelterDamaged: rnd() < 0.65,
    };
  });
}

/* ── payload shapes (parsed defensively from event rows) ───────── */

interface Assessment {
  hh: string;
  ward: string;
  size: number;
  childrenUnder5: number;
  elders60: number;
  disability: number;
  pregnant: number;
  displaced: boolean;
  shelterDamaged: boolean;
}
interface Registration {
  hh: string;
  members: number;
  ward: string;
}
interface StockLine { item: string; unit: string; qty: number }
interface ProcurementLine { item: string; unit: string; qty: number }
interface PlanLine { hh: string; item: string; unit: string; qty: number; source: "warehouse" | "procurement-backed" | "unfilled" }
interface FeedbackRow { ref: string; hh: string; type: string; status: "open" | "resolved" }

function parse<T>(payload: string, fallback: T): T {
  try {
    return JSON.parse(payload) as T;
  } catch {
    return fallback;
  }
}

function vulnerabilityScore(a: Assessment): number {
  return Math.min(
    12,
    3 * a.childrenUnder5 +
      2 * a.elders60 +
      2 * a.disability +
      2 * a.pregnant +
      (a.displaced ? 1 : 0) +
      (a.shelterDamaged ? 1 : 0)
  );
}
function vulnerabilityTier(score: number): "HIGH" | "ELEVATED" | "STANDARD" {
  if (score >= 8) return "HIGH";
  if (score >= 5) return "ELEVATED";
  return "STANDARD";
}

/* ── step definitions ──────────────────────────────────────────── */

const STEPS: { n: number; title: string; blurb: string }[] = [
  { n: 1, title: "Disaster event", blurb: "The simulated cyclone makes landfall. The incident enters the ledger as an event." },
  { n: 2, title: "Response organization", blurb: "A simulated response organization and field team are established." },
  { n: 3, title: "Household assessments", blurb: "Field teams assess affected households, ward by ward." },
  { n: 4, title: "Beneficiary registration", blurb: "Assessed households are registered as beneficiaries." },
  { n: 5, title: "Vulnerability scoring", blurb: "Scores are derived from assessment answers — a real computation over simulated inputs." },
  { n: 6, title: "Warehouse stock", blurb: "The warehouse records incoming relief supplies." },
  { n: 7, title: "Procurement & approval", blurb: "Shortfalls against needs become a procurement request; approving it is a recorded workflow action." },
  { n: 8, title: "Distribution plan", blurb: "Stock is allocated by vulnerability tier. Shortfalls stay visible — never silently hidden." },
  { n: 9, title: "Deliveries", blurb: "Warehouse-backed lines are delivered and stock decrements; procurement-backed lines stay pending." },
  { n: 10, title: "Community feedback", blurb: "Affected households raise feedback; one complaint is resolved — a closed loop." },
  { n: 11, title: "Indicators", blurb: "Indicators are computed from the session's own events — nothing hand-typed." },
  { n: 12, title: "Donor report", blurb: "A report is generated from the event ledger, with every figure traceable to event numbers." },
  { n: 13, title: "Audit trail", blurb: "The full session ledger: append-only, hash-linked, verifiable on demand." },
];

const FEEDBACK_TYPES = [
  "Distribution complaint",
  "Aid quality",
  "Access barrier",
  "Positive feedback",
] as const;

const utc = (iso: string) =>
  iso ? new Date(iso).toISOString().slice(11, 19) + "Z" : "—";

/* ── the component ─────────────────────────────────────────────── */

export function SandboxClient() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [events, setEvents] = useState<DemoEventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [verify, setVerify] = useState<{ intact: boolean; brokenAtSeq: number | null; events: number } | null>(null);
  const [orgName, setOrgName] = useState("Bandar Nayabad Response Cell (SIM)");
  const [announce, setAnnounce] = useState("");
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const safe = useCallback((fn: () => void) => {
    if (mounted.current) fn();
  }, []);

  /* boot: restore or create a sandbox session */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const res = await fetch(`/api/demo?session=${encodeURIComponent(stored)}`, { cache: "no-store" });
          const data = await res.json();
          if (!cancelled && data?.ok) {
            if (mounted.current) {
              setSessionId(stored);
              setEvents(data.events ?? []);
              setLoading(false);
            }
            return;
          }
        }
        const boot = await fetch("/api/demo", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ action: "bootstrap" }),
        });
        const bootData = await boot.json();
        if (!cancelled && bootData?.ok) {
          window.localStorage.setItem(STORAGE_KEY, bootData.sessionId);
          if (mounted.current) {
            setSessionId(bootData.sessionId);
            setEvents([]);
            setLoading(false);
          }
          return;
        }
        throw new Error(bootData?.error ?? "bootstrap failed");
      } catch (err) {
        if (!cancelled && mounted.current) {
          setStorageError(err instanceof Error ? err.message : "Sandbox storage unavailable");
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [safe]);

  const households = useMemo(
    () => (sessionId ? buildHouseholds(sessionId) : []),
    [sessionId]
  );

  /* ── derive current simulation state from the event ledger ── */
  const state = useMemo(() => {
    const assessments: Assessment[] = [];
    const registrations: Registration[] = [];
    const vulns: { hh: string; score: number; tier: string }[] = [];
    let stockLines: StockLine[] | null = null;
    let warehouse: string | null = null;
    let procurement: { ref: string; lines: ProcurementLine[]; status: "pending" | "approved"; justification: string } | null = null;
    let plan: { ref: string; lines: PlanLine[] } | null = null;
    let delivery: { ref: string; delivered: { hh: string; item: string; qty: number }[]; undelivered: { hh: string; item: string; qty: number; reason: string }[] } | null = null;
    const feedback: FeedbackRow[] = [];
    let indicators: { computedAt: string; metrics: { key: string; label: string; value: string }[] } | null = null;
    let report: { ref: string; text: string } | null = null;
    let incident: Record<string, unknown> | null = null;
    let org: { name: string; workspace: string } | null = null;
    const seqByKind: Record<string, number[]> = {};

    for (const e of events) {
      (seqByKind[e.kind] ??= []).push(e.seq);
      const p = JSON.parse(e.payload) as Record<string, unknown>;
      switch (e.kind) {
        case "incident":
          incident = p;
          break;
        case "org":
          org = p as unknown as { name: string; workspace: string };
          break;
        case "assessment":
          assessments.push(p as unknown as Assessment);
          break;
        case "registration":
          registrations.push(p as unknown as Registration);
          break;
        case "vulnerability":
          vulns.push(
            ...((p.scored as { hh: string; score: number; tier: string }[]) ?? [])
          );
          break;
        case "stock":
          stockLines = p.lines as StockLine[];
          warehouse = String(p.warehouse);
          break;
        case "procurement":
          procurement = {
            ref: String(p.ref),
            lines: p.lines as ProcurementLine[],
            status: "pending",
            justification: String(p.justification),
          };
          break;
        case "approval":
          if (procurement) procurement.status = "approved";
          break;
        case "plan":
          plan = { ref: String(p.ref), lines: p.lines as PlanLine[] };
          break;
        case "delivery":
          delivery = {
            ref: String(p.ref),
            delivered: p.delivered as { hh: string; item: string; qty: number }[],
            undelivered: p.undelivered as { hh: string; item: string; qty: number; reason: string }[],
          };
          break;
        case "feedback": {
          // one batch event carries { items: FeedbackRow[] } — accept both
          // that shape and a legacy single-row payload defensively
          const rows = Array.isArray((p as { items?: unknown }).items)
            ? ((p as { items: FeedbackRow[] }).items)
            : [p as unknown as FeedbackRow];
          feedback.push(...rows);
          break;
        }
        case "feedback_resolution": {
          const closes = String(p.closes);
          const idx = feedback.findIndex((f) => f.ref === closes);
          if (idx >= 0) feedback[idx] = { ...feedback[idx], status: "resolved" };
          break;
        }
        case "indicator":
          indicators = {
            computedAt: String(p.computedAt),
            metrics: p.metrics as { key: string; label: string; value: string }[],
          };
          break;
        case "report":
          report = { ref: String(p.ref), text: String(p.text) };
          break;
      }
    }
    const doneSteps = new Set(events.map((e) => e.step));
    // Step 10 is complete only when the feedback loop is actually CLOSED —
    // submission alone is not enough for a step about accountability.
    if (!events.some((e) => e.step === 10 && e.kind === "feedback_resolution")) {
      doneSteps.delete(10);
    }
    return {
      assessments, registrations, vulns, stockLines, warehouse, procurement,
      plan, delivery, feedback, indicators, report, incident, org,
      doneSteps, seqByKind,
    };
  }, [events]);

  const activeStep = useMemo(() => {
    for (const s of STEPS) if (!state.doneSteps.has(s.n)) return s.n;
    return 13;
  }, [state]);

  /* ── append helper (persists to the shared DB, hash-chained) ── */
  const append = useCallback(
    async (step: number, kind: string, payload: Record<string, unknown>, announceMsg: string) => {
      if (!sessionId) return;
      setBusy(true);
      setVerify(null);
      try {
        const res = await fetch("/api/demo", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            action: "append",
            sessionId,
            events: [{ step, kind, payload: JSON.stringify(payload) }],
          }),
        });
        const data = await res.json();
        if (data?.ok) {
          setEvents((prev) => [...prev, ...(data.events as DemoEventRow[])]);
          setAnnounce(announceMsg);
        } else {
          setAnnounce(`Sandbox storage rejected the action: ${data?.error ?? "unknown"}`);
        }
      } catch {
        setAnnounce("Sandbox storage unreachable — action not recorded.");
      } finally {
        safe(() => setBusy(false));
      }
    },
    [sessionId, safe]
  );

  const reset = useCallback(async () => {
    if (!sessionId) return;
    setBusy(true);
    try {
      await fetch(`/api/demo?session=${encodeURIComponent(sessionId)}`, { method: "DELETE" });
      window.localStorage.removeItem(STORAGE_KEY);
      const boot = await fetch("/api/demo", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "bootstrap" }),
      });
      const bootData = await boot.json();
      if (bootData?.ok) {
        window.localStorage.setItem(STORAGE_KEY, bootData.sessionId);
        setSessionId(bootData.sessionId);
        setEvents([]);
        setVerify(null);
        setAnnounce("Sandbox reset. A fresh simulated session has started.");
      }
    } catch {
      setAnnounce("Reset failed — sandbox storage unreachable.");
    } finally {
      setBusy(false);
    }
  }, [sessionId]);

  /* ── derived values used by actions & indicators ── */
  const needs = useMemo(() => {
    // per-item need across assessed households
    const items: Record<string, { unit: string; qty: number }> = {};
    for (const a of state.assessments) {
      if (a.shelterDamaged) {
        items["Shelter tarp"] = { unit: "tarp", qty: (items["Shelter tarp"]?.qty ?? 0) + 1 };
      }
      items["WASH kit"] = { unit: "kit", qty: (items["WASH kit"]?.qty ?? 0) + 1 };
      items["Hygiene kit"] = { unit: "kit", qty: (items["Hygiene kit"]?.qty ?? 0) + 1 };
      items["Food ration"] = { unit: "ration-days", qty: (items["Food ration"]?.qty ?? 0) + a.size * 3 };
    }
    return items;
  }, [state.assessments]);

  const tierOf = useCallback(
    (hh: string) => state.vulns.find((v) => v.hh === hh)?.tier ?? "STANDARD",
    [state.vulns]
  );

  /* ── step actions ── */

  const actIncident = () =>
    append(1, "incident", {
      name: "Cyclone MERENSA (simulated)",
      coords: { lat: 21.4, lon: 91.9 },
      windKph: 140,
      landfall: "04:20 local, day 1",
      wardsExposed: WARDS,
      residentsExposed: 38000,
      fictional: true,
    }, "Incident recorded as the first event of the simulated session.");

  const actOrg = () =>
    append(2, "org", {
      name: orgName.trim() || "Untitled response cell (SIM)",
      workspace: "Bandar Nayabad — Ward operations (simulated)",
      teams: ["Field Team A", "Warehouse Cell"],
      fictional: true,
    }, "Response organization established (simulated).");

  const nextUnassessed = households.find(
    (h) => !state.assessments.some((a) => a.hh === h.hh)
  );

  const actAssess = () => {
    if (!nextUnassessed) return;
    const a = nextUnassessed;
    append(3, "assessment", { ...a }, `Assessment recorded for ${a.hh} (${a.family} household).`);
  };

  const actRegister = () => {
    const unregistered = state.assessments.filter(
      (a) => !state.registrations.some((r) => r.hh === a.hh)
    );
    if (!sessionId || unregistered.length === 0) return;
    setBusy(true);
    setVerify(null);
    (async () => {
      try {
        const res = await fetch("/api/demo", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            action: "append",
            sessionId,
            events: unregistered.map((a) => ({
              step: 4,
              kind: "registration",
              payload: JSON.stringify({ hh: a.hh, members: a.size, ward: a.ward }),
            })),
          }),
        });
        const data = await res.json();
        if (data?.ok) {
          setEvents((prev) => [...prev, ...(data.events as DemoEventRow[])]);
          setAnnounce(`${unregistered.length} households registered as simulated beneficiaries.`);
        }
      } catch {
        setAnnounce("Sandbox storage unreachable — action not recorded.");
      } finally {
        safe(() => setBusy(false));
      }
    })();
  };

  const actVulnerability = () =>
    append(5, "vulnerability", {
      scored: state.assessments.map((a) => ({
        hh: a.hh,
        score: vulnerabilityScore(a),
        tier: vulnerabilityTier(vulnerabilityScore(a)),
      })),
      formula: "3×(children<5) + 2×(elders60+) + 2×(disability) + 2×(pregnant) + displaced + shelter-damaged, capped at 12",
    }, "Vulnerability scores computed from assessment answers and recorded.");

  const actStock = () =>
    append(6, "stock", {
      warehouse: "Bandar Nayabad W-1 (simulated)",
      lines: [
        { item: "Shelter tarp", unit: "tarp", qty: 8 },
        { item: "WASH kit", unit: "kit", qty: 14 },
        { item: "Hygiene kit", unit: "kit", qty: 12 },
        { item: "Food ration", unit: "ration-days", qty: 240 },
      ],
    }, "Warehouse stock recorded (simulated).");

  const actProcurement = () => {
    const lines: ProcurementLine[] = [];
    for (const [item, need] of Object.entries(needs)) {
      const have = state.stockLines?.find((s) => s.item === item)?.qty ?? 0;
      if (need.qty > have) {
        lines.push({ item, unit: need.unit, qty: need.qty - have });
      }
    }
    if (lines.length === 0) {
      setAnnounce("No shortfall — procurement request not needed in this session.");
      return;
    }
    append(7, "procurement", {
      ref: "PR-SIM-001",
      lines,
      justification: "Computed shortfall between assessed needs and recorded warehouse stock.",
    }, `Procurement request PR-SIM-001 created for ${lines.length} line items (pending approval).`);
  };

  const actApproval = () => {
    if (!state.procurement) return;
    append(7, "approval", {
      ref: state.procurement.ref,
      approvedBy: "Response Cell Lead (simulated)",
      note: "Approval recorded as its own event — workflow actions join the ledger.",
    }, `Procurement request ${state.procurement.ref} approved.`);
  };

  /* With a small assessed population the computed shortfall can be zero.
     The honest move is not to fake a request — it is to record the
     evaluation itself, which completes the step with a real event. */
  const actSkipProcurement = () =>
    append(7, "procurement_skip", {
      reason: "Computed shortfall is zero — assessed needs are fully covered by recorded warehouse stock.",
      evaluatedBy: "Response Cell Lead (simulated)",
    }, "No shortfall found — the evaluation has been recorded and the step completed.");

  const actPlan = () => {
    if (!state.stockLines) return;
    const remaining: Record<string, number> = {};
    for (const s of state.stockLines) remaining[s.item] = s.qty;
    const order = { HIGH: 0, ELEVATED: 1, STANDARD: 2 } as const;
    const hhs = [...state.registrations].sort((a, b) => {
      const ta = order[tierOf(a.hh) as keyof typeof order];
      const tb = order[tierOf(b.hh) as keyof typeof order];
      return ta - tb || a.hh.localeCompare(b.hh);
    });
    const lines: PlanLine[] = [];
    const approvedShortfall = new Map(
      (state.procurement?.status === "approved" ? state.procurement.lines : []).map((l) => [l.item, l.qty])
    );
    for (const r of hhs) {
      const a = state.assessments.find((x) => x.hh === r.hh);
      if (!a) continue;
      const hhNeeds: { item: string; unit: string; qty: number }[] = [];
      if (a.shelterDamaged) hhNeeds.push({ item: "Shelter tarp", unit: "tarp", qty: 1 });
      hhNeeds.push({ item: "WASH kit", unit: "kit", qty: 1 });
      hhNeeds.push({ item: "Hygiene kit", unit: "kit", qty: 1 });
      hhNeeds.push({ item: "Food ration", unit: "ration-days", qty: a.size * 3 });
      for (const need of hhNeeds) {
        const fromStock = Math.min(need.qty, remaining[need.item] ?? 0);
        remaining[need.item] = (remaining[need.item] ?? 0) - fromStock;
        if (fromStock > 0) lines.push({ hh: r.hh, item: need.item, unit: need.unit, qty: fromStock, source: "warehouse" });
        const shortfall = need.qty - fromStock;
        if (shortfall > 0) {
          const backed = approvedShortfall.get(need.item) ?? 0;
          const covered = Math.min(shortfall, backed);
          if (covered > 0) {
            approvedShortfall.set(need.item, backed - covered);
            lines.push({ hh: r.hh, item: need.item, unit: need.unit, qty: covered, source: "procurement-backed" });
          }
          const unfilled = shortfall - covered;
          if (unfilled > 0) lines.push({ hh: r.hh, item: need.item, unit: need.unit, qty: unfilled, source: "unfilled" });
        }
      }
    }
    append(8, "plan", { ref: "DP-SIM-001", lines }, `Distribution plan DP-SIM-001 generated with ${lines.length} plan lines.`);
  };

  const actDelivery = () => {
    if (!state.plan) return;
    const delivered = state.plan.lines
      .filter((l) => l.source === "warehouse")
      .map((l) => ({ hh: l.hh, item: l.item, qty: l.qty }));
    const undelivered = state.plan.lines
      .filter((l) => l.source !== "warehouse")
      .map((l) => ({
        hh: l.hh,
        item: l.item,
        qty: l.qty,
        reason: l.source === "procurement-backed"
          ? "awaiting procurement-backed delivery"
          : "unfilled — no stock, no approved procurement",
      }));
    const after = state.stockLines?.map((s) => ({
      item: s.item,
      qty: Math.max(0, s.qty - delivered.filter((d) => d.item === s.item).reduce((acc, d) => acc + d.qty, 0)),
    }));
    append(9, "delivery", { ref: "DLV-SIM-001", delivered, undelivered, warehouseLinesAfter: after },
      `Delivery run DLV-SIM-001 recorded: ${delivered.length} lines delivered, ${undelivered.length} pending.`);
  };

  const actFeedback = () => {
    if (state.feedback.length > 0) return;
    const rows: FeedbackRow[] = [
      { ref: "FB-SIM-001", hh: "SB-03", type: "Distribution complaint", status: "open" },
      { ref: "FB-SIM-002", hh: "SB-07", type: "Access barrier", status: "open" },
      { ref: "FB-SIM-003", hh: "SB-11", type: "Positive feedback", status: "open" },
    ];
    append(10, "feedback", { items: rows },
      "3 simulated feedback items recorded against registered households.");
  };

  const actResolve = () => {
    const open = state.feedback.find((f) => f.status === "open" && f.type === "Distribution complaint");
    if (!open) return;
    append(10, "feedback_resolution", {
      closes: open.ref,
      outcome: "Replacement tarp scheduled on next delivery run; handling team notified. (simulated)",
    }, `Feedback ${open.ref} resolved — the loop is closed.`);
  };

  const actIndicator = () => {
    const totalMembers = state.registrations.reduce((acc, r) => acc + r.members, 0);
    const high = state.vulns.filter((v) => v.tier === "HIGH").length;
    const elevated = state.vulns.filter((v) => v.tier === "ELEVATED").length;
    const deliveredQty = state.delivery?.delivered.reduce((acc, d) => acc + d.qty, 0) ?? 0;
    const planQty = state.plan?.lines.reduce((acc, l) => acc + l.qty, 0) ?? 0;
    const resolved = state.feedback.filter((f) => f.status === "resolved").length;
    const metrics = [
      { key: "assessed", label: "Households assessed", value: String(state.assessments.length) },
      { key: "registered", label: "Households registered", value: `${state.registrations.length} (${totalMembers} people)` },
      { key: "vuln_high", label: "HIGH vulnerability", value: String(high) },
      { key: "vuln_elev", label: "ELEVATED vulnerability", value: String(elevated) },
      { key: "delivered", label: "Plan lines delivered", value: planQty ? `${Math.round((deliveredQty / planQty) * 100)}% (${deliveredQty}/${planQty} units)` : "0" },
      { key: "procurement", label: "Procurement status", value: state.procurement ? state.procurement.status : "none" },
      { key: "feedback", label: "Feedback resolved / open", value: `${resolved} / ${state.feedback.length - resolved}` },
    ];
    append(11, "indicator", { computedAt: new Date().toISOString(), metrics },
      "Indicator snapshot computed from the session ledger and recorded.");
  };

  const actReport = () => {
    const span = (kind: string) => {
      const seqs = state.seqByKind[kind] ?? [];
      return seqs.length ? (seqs.length > 1 ? `events #${Math.min(...seqs)}–#${Math.max(...seqs)}` : `event #${seqs[0]}`) : "—";
    };
    const totalMembers = state.registrations.reduce((acc, r) => acc + r.members, 0);
    const deliveredQty = state.delivery?.delivered.reduce((acc, d) => acc + d.qty, 0) ?? 0;
    const pendingQty = state.delivery?.undelivered.reduce((acc, d) => acc + d.qty, 0) ?? 0;
    const high = state.vulns.filter((v) => v.tier === "HIGH").length;
    const text = [
      "SIMULATED DONOR REPORT — every figure below traces to sandbox event numbers.",
      `Scenario: Cyclone MERENSA (fictional) · Bandar Nayabad, Republic of Sevrana (fictional).`,
      `Response organization: ${state.org?.name ?? "—"} (${span("org")}).`,
      `Field assessments: ${state.assessments.length} households across 3 wards (${span("assessment")}).`,
      `Beneficiaries: ${state.registrations.length} households / ${totalMembers} people registered (${span("registration")}).`,
      `Vulnerability: ${high} HIGH-tier households identified (${span("vulnerability")}).`,
      state.procurement
        ? `Procurement: ${state.procurement.ref} — ${state.procurement.lines.map((l) => `${l.qty} ${l.unit} ${l.item}`).join(", ")} — ${state.procurement.status} (${span("procurement")}).`
        : "Procurement: none raised.",
      state.plan ? `Distribution plan: DP-SIM-001 with ${state.plan.lines.length} lines (${span("plan")}).` : "",
      state.delivery
        ? `Deliveries: ${deliveredQty} units delivered; ${pendingQty} units pending (${span("delivery")}).`
        : "",
      `Community feedback: ${state.feedback.length} items, ${state.feedback.filter((f) => f.status === "resolved").length} resolved (${span("feedback")}).`,
      `Every number in this report derives from validated session events. Chain integrity verifiable in step 13.`,
      `All records are SIMULATED. This is a demonstration of source-derived reporting, not a real report.`,
    ].filter(Boolean).join("\n");
    append(12, "report", { ref: `RPT-${sessionId?.slice(-8).toUpperCase()}`, text },
      "Donor report generated from the session ledger.");
  };

  const actVerify = useCallback(async () => {
    if (!sessionId) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/demo?session=${encodeURIComponent(sessionId)}&verify=1`, { cache: "no-store" });
      const data = await res.json();
      if (data?.ok) {
        setVerify(data.verification);
        setAnnounce(
          data.verification?.intact
            ? `Integrity verified: ${data.verification.events} events, hash chain intact.`
            : `Integrity FAILURE at event #${data.verification?.brokenAtSeq ?? "?"} — see the audit panel.`
        );
      }
    } catch {
      setAnnounce("Verification unreachable — sandbox storage down.");
    } finally {
      setBusy(false);
    }
  }, [sessionId]);

  /* ── render ── */

  if (loading) {
    return (
      <div className="card mt-12 flex items-center gap-4" role="status" aria-live="polite">
        <span className="h-2 w-2 animate-pulse rounded-full bg-brass" aria-hidden="true" />
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-mute">
          Opening sandbox session…
        </span>
      </div>
    );
  }

  if (storageError || !sessionId) {
    return (
      <div className="card mt-12 border-clay" role="alert">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-clay">Sandbox unavailable</p>
        <p className="mt-3 text-sm leading-relaxed text-ink/75">
          The sandbox persists simulated sessions to the shared program database, which is not
          reachable right now ({storageError}). No simulated records will be invented to fill the
          gap — the sandbox stays honestly empty until the database answers. Try reloading, or run
          the init script (bun run turso:init).
        </p>
      </div>
    );
  }

  const done = (n: number) => state.doneSteps.has(n);
  const isDone = (n: number) => done(n);
  const current = activeStep;

  return (
    <div className="mt-12">
      {/* screen-reader announcements */}
      <p aria-live="polite" className="sr-only">{announce}</p>

      {/* sim watermark banner */}
      <div className="border border-brass bg-brass/10 px-4 py-3" role="note">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-brass">
          Simulation sandbox — session {sessionId.slice(0, 14)}… — every record on this page is
          fictional and flagged simulated. Nothing here touches production data.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* step rail */}
        <nav aria-label="Sandbox steps" className="scroll-list lg:max-h-[720px] lg:overflow-y-auto">
          <ol className="flex gap-2 overflow-x-auto lg:flex-col lg:gap-1 lg:overflow-visible">
            {STEPS.map((s) => {
              const isCurrent = s.n === current && !isDone(s.n);
              return (
                <li key={s.n} className="shrink-0 lg:shrink">
                  <span
                    aria-current={isCurrent ? "step" : undefined}
                    className={`flex items-center gap-3 px-3 py-2 lg:border-l-2 ${
                      isDone(s.n)
                        ? "border-sage text-ink/80"
                        : isCurrent
                          ? "border-brass text-ink"
                          : "border-transparent text-mute"
                    }`}
                  >
                    <span
                      className={`font-mono text-[10px] tracking-[0.14em] ${
                        isDone(s.n) ? "text-sage" : isCurrent ? "text-brass" : "text-mute"
                      }`}
                    >
                      {isDone(s.n) ? "✓" : String(s.n).padStart(2, "0")}
                    </span>
                    <span className="text-[12px] font-semibold whitespace-nowrap lg:whitespace-normal">{s.title}</span>
                  </span>
                </li>
              );
            })}
          </ol>
          <div className="mt-4 hidden lg:block">
            <button onClick={reset} disabled={busy} className="btn btn-ghost w-full justify-center">
              Reset sandbox
            </button>
          </div>
        </nav>

        {/* active panel */}
        <section aria-label={`Step ${current}: ${STEPS[current - 1].title}`} className="card relative overflow-hidden">
          {/* diagonal watermark */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.04]">
            <div className="absolute -rotate-12 whitespace-nowrap font-mono text-[64px] font-extrabold uppercase tracking-[0.3em] text-ink top-1/2 -translate-y-1/2 -left-10">
              simulated data · simulated data · simulated
            </div>
          </div>

          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b hairline pb-4">
              <p className="eyebrow">
                Step {String(current).padStart(2, "0")} · {STEPS[current - 1].title}
              </p>
              <span className="chip chip-planned">SIM</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ink/75">{STEPS[current - 1].blurb}</p>

            <div className="mt-6">{renderPanel(current)}</div>

            <div className="mt-6 border-t hairline pt-4 lg:hidden">
              <button onClick={reset} disabled={busy} className="btn btn-ghost w-full justify-center">
                Reset sandbox
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );

  /* ── per-step panels (defined inside the component for closure access) ── */
  function renderPanel(n: number) {
    switch (n) {
      case 1:
        return (
          <div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="border hairline p-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-mute">Simulated cyclone</p>
                <p className="mt-2 font-sans text-lg font-extrabold">Cyclone MERENSA</p>
                <dl className="mt-3 space-y-1.5 text-[13px] text-ink/75">
                  <div className="flex justify-between"><dt>Sustained wind</dt><dd className="font-mono">140 km/h</dd></div>
                  <div className="flex justify-between"><dt>Landfall</dt><dd className="font-mono">04:20 local</dd></div>
                  <div className="flex justify-between"><dt>Position</dt><dd className="font-mono">21.4°N, 91.9°E (fictional)</dd></div>
                </dl>
              </div>
              <div className="border hairline p-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-mute">Exposed wards (fictional)</p>
                <ul className="mt-2 space-y-1.5 text-[13px] text-ink/75">
                  {WARDS.map((w) => <li key={w} className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-clay" aria-hidden="true" />{w}</li>)}
                </ul>
                <p className="mt-3 font-mono text-[11px] text-mute">~38,000 residents in flood-exposed wards — simulated estimate.</p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button onClick={actIncident} disabled={busy} className="btn btn-primary">
                Acknowledge incident &amp; open response
              </button>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                appends event · kind=incident
              </span>
            </div>
          </div>
        );

      case 2:
        return (
          <div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="org-name" className="label">Response organization (fictional)</label>
                <input
                  id="org-name"
                  className="input"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  maxLength={80}
                />
              </div>
              <div className="border hairline p-4 text-[13px] text-ink/75">
                <p><span className="font-mono text-[10px] uppercase tracking-[0.16em] text-mute">Workspace · </span>Bandar Nayabad — Ward operations (simulated)</p>
                <p className="mt-2"><span className="font-mono text-[10px] uppercase tracking-[0.16em] text-mute">Teams · </span>Field Team A · Warehouse Cell</p>
              </div>
            </div>
            <div className="mt-6">
              <button onClick={actOrg} disabled={busy || isDone(2)} className="btn btn-primary">
                Establish response organization
              </button>
            </div>
          </div>
        );

      case 3: {
        const a = nextUnassessed;
        return (
          <div>
            <div className="flex flex-wrap items-center gap-4">
              <button onClick={actAssess} disabled={busy || !a} className="btn btn-primary">
                {a ? `Submit assessment — ${a.hh} (${a.family})` : "All households assessed"}
              </button>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                {state.assessments.length}/14 recorded · each submission appends an event
              </span>
            </div>
            {state.assessments.length > 0 && (
              <div className="scroll-list mt-5 max-h-72 overflow-y-auto border hairline">
                <table className="w-full text-[12.5px]">
                  <caption className="sr-only">Simulated household assessments</caption>
                  <thead className="sticky top-0 bg-ivory-2">
                    <tr className="font-mono text-[9px] uppercase tracking-[0.16em] text-mute">
                      <th scope="col" className="px-3 py-2 text-left">HH</th>
                      <th scope="col" className="px-3 py-2 text-left">Ward</th>
                      <th scope="col" className="px-3 py-2 text-right">Size</th>
                      <th scope="col" className="px-3 py-2 text-right">&lt;5</th>
                      <th scope="col" className="px-3 py-2 text-right">60+</th>
                      <th scope="col" className="px-3 py-2 text-center">Displaced</th>
                      <th scope="col" className="px-3 py-2 text-center">Shelter dmg</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.assessments.map((a2) => (
                      <tr key={a2.hh} className="border-t hairline text-ink/80">
                        <td className="px-3 py-2 font-mono">{a2.hh} <span className="chip chip-planned chip-mini ml-1">SIM</span></td>
                        <td className="px-3 py-2">{a2.ward}</td>
                        <td className="px-3 py-2 text-right font-mono">{a2.size}</td>
                        <td className="px-3 py-2 text-right font-mono">{a2.childrenUnder5}</td>
                        <td className="px-3 py-2 text-right font-mono">{a2.elders60}</td>
                        <td className="px-3 py-2 text-center">{a2.displaced ? "yes" : "no"}</td>
                        <td className="px-3 py-2 text-center">{a2.shelterDamaged ? "yes" : "no"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      }

      case 4: {
        const unregistered = state.assessments.filter((a) => !state.registrations.some((r) => r.hh === a.hh));
        return (
          <div>
            <div className="flex flex-wrap items-center gap-4">
              <button onClick={actRegister} disabled={busy || unregistered.length === 0} className="btn btn-primary">
                Register {unregistered.length} assessed household{unregistered.length === 1 ? "" : "s"}
              </button>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                one registration event per household
              </span>
            </div>
            {state.registrations.length > 0 && (
              <div className="scroll-list mt-5 max-h-72 overflow-y-auto border hairline">
                <table className="w-full text-[12.5px]">
                  <caption className="sr-only">Simulated beneficiary registrations</caption>
                  <thead className="sticky top-0 bg-ivory-2">
                    <tr className="font-mono text-[9px] uppercase tracking-[0.16em] text-mute">
                      <th scope="col" className="px-3 py-2 text-left">Beneficiary HH</th>
                      <th scope="col" className="px-3 py-2 text-right">Members</th>
                      <th scope="col" className="px-3 py-2 text-left">Ward</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.registrations.map((r) => (
                      <tr key={r.hh} className="border-t hairline text-ink/80">
                        <td className="px-3 py-2 font-mono">{r.hh} <span className="chip chip-planned chip-mini ml-1">SIM</span></td>
                        <td className="px-3 py-2 text-right font-mono">{r.members}</td>
                        <td className="px-3 py-2">{r.ward}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      }

      case 5: {
        return (
          <div>
            <div className="flex flex-wrap items-center gap-4">
              <button onClick={actVulnerability} disabled={busy || isDone(5) || state.assessments.length === 0} className="btn btn-primary">
                Run vulnerability scoring
              </button>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                derived from assessment answers · not hand-entered
              </span>
            </div>
            {state.vulns.length > 0 && (
              <div className="scroll-list mt-5 max-h-72 overflow-y-auto border hairline">
                <table className="w-full text-[12.5px]">
                  <caption className="sr-only">Computed vulnerability scores</caption>
                  <thead className="sticky top-0 bg-ivory-2">
                    <tr className="font-mono text-[9px] uppercase tracking-[0.16em] text-mute">
                      <th scope="col" className="px-3 py-2 text-left">HH</th>
                      <th scope="col" className="px-3 py-2 text-right">Score</th>
                      <th scope="col" className="px-3 py-2 text-left">Tier</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...state.vulns].sort((x, y) => y.score - x.score).map((v) => (
                      <tr key={v.hh} className="border-t hairline text-ink/80">
                        <td className="px-3 py-2 font-mono">{v.hh}</td>
                        <td className="px-3 py-2 text-right font-mono">{v.score}</td>
                        <td className="px-3 py-2">
                          <span className={`font-mono text-[9px] uppercase tracking-[0.18em] ${
                            v.tier === "HIGH" ? "text-clay" : v.tier === "ELEVATED" ? "text-brass" : "text-mute"
                          }`}>{v.tier}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      }

      case 6:
        return (
          <div>
            <button onClick={actStock} disabled={busy || isDone(6)} className="btn btn-primary">
              Record warehouse stock
            </button>
            {state.stockLines && (
              <div className="mt-5 border hairline">
                <table className="w-full text-[12.5px]">
                  <caption className="sr-only">Simulated warehouse stock</caption>
                  <thead>
                    <tr className="font-mono text-[9px] uppercase tracking-[0.16em] text-mute bg-ivory-2">
                      <th scope="col" className="px-3 py-2 text-left">Item</th>
                      <th scope="col" className="px-3 py-2 text-right">Qty</th>
                      <th scope="col" className="px-3 py-2 text-left">Unit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.stockLines.map((s) => (
                      <tr key={s.item} className="border-t hairline text-ink/80">
                        <td className="px-3 py-2">{s.item}</td>
                        <td className="px-3 py-2 text-right font-mono">{s.qty}</td>
                        <td className="px-3 py-2 font-mono text-mute">{s.unit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="border-t hairline px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
                  {state.warehouse} — deliberately scarce on tarps &amp; hygiene kits so the
                  procurement step has a real shortfall to catch.
                </p>
              </div>
            )}
          </div>
        );

      case 7:
        return (
          <div>
            <div className="flex flex-wrap items-center gap-4">
              <button onClick={actProcurement} disabled={busy || !state.stockLines || isDone(7)} className="btn btn-primary">
                Create procurement request from computed shortfall
              </button>
              {state.procurement?.status === "pending" && (
                <button onClick={actApproval} disabled={busy} className="btn btn-ghost">
                  Approve PR-SIM-001
                </button>
              )}
              {!isDone(7) && !state.procurement && (
                <button onClick={actSkipProcurement} disabled={busy} className="btn btn-ghost">
                  Record evaluation — no shortfall
                </button>
              )}
            </div>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
              shortfall is computed live from assessed needs vs recorded stock — a zero shortfall is
              recorded as an evaluation, never faked as a request
            </p>
            {state.procurement && (
              <div className="mt-5 border hairline p-4">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink">{state.procurement.ref}</p>
                  <span className={`font-mono text-[9px] uppercase tracking-[0.2em] ${
                    state.procurement.status === "approved" ? "text-sage" : "text-brass"
                  }`}>{state.procurement.status}</span>
                </div>
                <ul className="mt-3 space-y-1 text-[13px] text-ink/75">
                  {state.procurement.lines.map((l) => (
                    <li key={l.item} className="flex justify-between">
                      <span>{l.item} <span className="chip chip-planned chip-mini ml-1">SIM</span></span>
                      <span className="font-mono">{l.qty} {l.unit}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[12px] italic text-mute">{state.procurement.justification}</p>
              </div>
            )}
          </div>
        );

      case 8:
        return (
          <div>
            <button onClick={actPlan} disabled={busy || !state.stockLines || isDone(8)} className="btn btn-primary">
              Generate distribution plan (HIGH tier first)
            </button>
            {state.plan && (
              <div className="scroll-list mt-5 max-h-80 overflow-y-auto border hairline">
                <table className="w-full text-[12.5px]">
                  <caption className="sr-only">Simulated distribution plan</caption>
                  <thead className="sticky top-0 bg-ivory-2">
                    <tr className="font-mono text-[9px] uppercase tracking-[0.16em] text-mute">
                      <th scope="col" className="px-3 py-2 text-left">HH</th>
                      <th scope="col" className="px-3 py-2 text-left">Item</th>
                      <th scope="col" className="px-3 py-2 text-right">Qty</th>
                      <th scope="col" className="px-3 py-2 text-left">Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.plan.lines.map((l, i) => (
                      <tr key={`${l.hh}-${l.item}-${i}`} className="border-t hairline text-ink/80">
                        <td className="px-3 py-2 font-mono">{l.hh}</td>
                        <td className="px-3 py-2">{l.item}</td>
                        <td className="px-3 py-2 text-right font-mono">{l.qty} {l.unit}</td>
                        <td className="px-3 py-2">
                          <span className={`font-mono text-[9px] uppercase tracking-[0.14em] ${
                            l.source === "warehouse" ? "text-moss" : l.source === "procurement-backed" ? "text-brass" : "text-clay"
                          }`}>{l.source}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );

      case 9:
        return (
          <div>
            <button onClick={actDelivery} disabled={busy || !state.plan || isDone(9)} className="btn btn-primary">
              Record delivery run
            </button>
            {state.delivery && (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="border hairline p-4">
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-moss">Delivered</p>
                  <ul className="mt-2 space-y-1 text-[12.5px] text-ink/75">
                    {state.delivery.delivered.map((d, i) => (
                      <li key={i} className="flex justify-between"><span>{d.hh} · {d.item}</span><span className="font-mono">{d.qty}</span></li>
                    ))}
                  </ul>
                </div>
                <div className="border hairline p-4">
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-brass">Pending (visible, never hidden)</p>
                  <ul className="mt-2 space-y-1 text-[12.5px] text-ink/75">
                    {state.delivery.undelivered.map((d, i) => (
                      <li key={i} className="flex justify-between gap-2">
                        <span>{d.hh} · {d.item}</span>
                        <span className="font-mono text-right text-[11px] text-mute">{d.reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        );

      case 10:
        return (
          <div>
            <div className="flex flex-wrap items-center gap-4">
              <button onClick={actFeedback} disabled={busy || state.feedback.length > 0} className="btn btn-primary">
                Submit community feedback (3 items)
              </button>
              {state.feedback.some((f) => f.status === "open" && f.type === "Distribution complaint") && (
                <button onClick={actResolve} disabled={busy} className="btn btn-ghost">
                  Resolve FB-SIM-001 (closed loop)
                </button>
              )}
            </div>
            {state.feedback.length > 0 && (
              <ul className="mt-5 space-y-2">
                {state.feedback.map((f) => (
                  <li key={f.ref} className="flex flex-wrap items-center justify-between gap-2 border hairline px-4 py-3 text-[13px]">
                    <span className="font-mono">{f.ref} · {f.hh} <span className="chip chip-planned chip-mini ml-1">SIM</span></span>
                    <span className="text-ink/75">{f.type}</span>
                    <span className={`font-mono text-[9px] uppercase tracking-[0.18em] ${f.status === "resolved" ? "text-sage" : "text-brass"}`}>
                      {f.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );

      case 11:
        return (
          <div>
            <button onClick={actIndicator} disabled={busy || isDone(11) || state.registrations.length === 0} className="btn btn-primary">
              Record indicator snapshot
            </button>
            {state.indicators && (
              <dl className="mt-5 grid gap-px border hairline bg-ink/10 sm:grid-cols-2">
                {state.indicators.metrics.map((m) => (
                  <div key={m.key} className="bg-white p-4">
                    <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-mute">{m.label}</dt>
                    <dd className="mt-1 font-sans text-lg font-extrabold">{m.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-mute">
              every metric computed from this session&apos;s events — nothing hand-typed
            </p>
          </div>
        );

      case 12:
        return (
          <div>
            <button onClick={actReport} disabled={busy || isDone(12) || !state.delivery} className="btn btn-primary">
              Generate donor report from the ledger
            </button>
            {state.report && (
              <pre className="scroll-list mt-5 max-h-96 overflow-y-auto border hairline bg-ink p-4 font-mono text-[11.5px] leading-relaxed text-ivory/90 whitespace-pre-wrap">
                {state.report.text}
              </pre>
            )}
          </div>
        );

      case 13:
        return (
          <div>
            <div className="flex flex-wrap items-center gap-4">
              <button onClick={actVerify} disabled={busy || events.length === 0} className="btn btn-primary">
                Verify integrity chain ({events.length} events)
              </button>
              {verify && (
                <span
                  className={`font-mono text-[10px] uppercase tracking-[0.18em] ${verify.intact ? "text-sage" : "text-clay"}`}
                  role="status"
                >
                  {verify.intact
                    ? `chain intact — ${verify.events} events verified`
                    : `CHAIN BROKEN at event #${verify.brokenAtSeq}`}
                </span>
              )}
            </div>
            <div className="scroll-list mt-5 max-h-96 overflow-y-auto border hairline">
              <table className="w-full text-[11.5px]">
                <caption className="sr-only">Simulated session event ledger</caption>
                <thead className="sticky top-0 bg-ivory-2">
                  <tr className="font-mono text-[9px] uppercase tracking-[0.16em] text-mute">
                    <th scope="col" className="px-3 py-2 text-right">#</th>
                    <th scope="col" className="px-3 py-2 text-left">Kind</th>
                    <th scope="col" className="px-3 py-2 text-left">Recorded (UTC)</th>
                    <th scope="col" className="px-3 py-2 text-left">← prev</th>
                    <th scope="col" className="px-3 py-2 text-left">hash</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((e) => (
                    <tr key={e.id} className="border-t hairline text-ink/80">
                      <td className="px-3 py-2 text-right font-mono">{e.seq}</td>
                      <td className="px-3 py-2 font-mono">{e.kind} <span className="chip chip-planned chip-mini ml-1">SIM</span></td>
                      <td className="px-3 py-2 font-mono text-mute">{utc(e.createdAt)}</td>
                      <td className="px-3 py-2 font-mono text-mute">{(e.prevHash ?? "").slice(0, 8) || "genesis"}</td>
                      <td className="px-3 py-2 font-mono">{e.hash.slice(0, 12)}…</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      default:
        return null;
    }
  }
}
