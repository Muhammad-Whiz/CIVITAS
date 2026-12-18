/**
 * CIVITAS autopilot service
 * Runs the mechanical improvement pipeline every 57 minutes:
 *   real-data city expansion -> git push (append-only) -> Vercel deploy.
 * Creative/UI work is handled by the scheduled AI agent cycles; this service
 * guarantees the data pipeline never stops.
 *
 * Port 3031 (internal health endpoint only).
 */
const CYCLE_MS = 57 * 60 * 1000; // 57 minutes
const PORT = 3031;

// --hot reload guard: never register duplicate timers
const g = globalThis as any;
if (g.__civitasAutopilotBooted) {
  console.log("[autopilot] already booted — skipping duplicate boot");
} else {
  g.__civitasAutopilotBooted = true;

  let running = false;
  let lastRun: { started: string; finished?: string; ok?: boolean; expand?: string; sync?: string } | null = null;

  function spawnStep(script: string): { exit: number; out: string } {
    const proc = Bun.spawnSync(["bun", "run", script], { cwd: import.meta.dir, stdout: "pipe", stderr: "pipe" });
    return { exit: proc.exitCode ?? 1, out: (proc.stdout?.toString() || "") + (proc.stderr?.toString() || "") };
  }

  function runCycle() {
    if (running) {
      console.log("[autopilot] cycle already running — skipping tick");
      return;
    }
    running = true;
    const started = new Date().toISOString();
    console.log(`[autopilot] cycle starting ${started}`);
    const exp = spawnStep("scripts/expand-cities.ts");
    // sync-push-deploy runs regardless of expand result (pushes whatever is ready)
    const syn = spawnStep("scripts/sync-push-deploy.ts");
    lastRun = {
      started,
      finished: new Date().toISOString(),
      ok: syn.exit === 0,
      expand: `exit=${exp.exit} ${exp.out.slice(-400)}`,
      sync: `exit=${syn.exit} ${syn.out.slice(-400)}`,
    };
    console.log(`[autopilot] expand ${lastRun.expand}`);
    console.log(`[autopilot] sync   ${lastRun.sync}`);
    running = false;
  }

  // health endpoint
  Bun.serve({
    port: PORT,
    fetch() {
      return new Response(
        JSON.stringify({
          service: "civitas-autopilot",
          intervalMinutes: 57,
          running,
          lastRun,
          status: running ? "cycle-in-progress" : lastRun ? (lastRun.ok ? "healthy" : "last-cycle-sync-failed") : "no-cycle-yet",
        }),
        { headers: { "content-type": "application/json" } }
      );
    },
  });

  // first cycle shortly after boot, then every 57 minutes
  setTimeout(runCycle, 20_000);
  setInterval(runCycle, CYCLE_MS);
  console.log(`[autopilot] started — cycle every 57 min, health on :${PORT}`);
}
