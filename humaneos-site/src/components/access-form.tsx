"use client";

import { useState } from "react";

/* Early-access signup form → POST /api/access (JSON).
   Honest microcopy throughout: nothing is live; registering records
   interest only. Includes an off-screen honeypot field. */

type State = "idle" | "submitting" | "stored" | "accepted-unstored" | "error";

const ROLES = [
  { v: "ngo", label: "NGO / local organization" },
  { v: "un-agency", label: "UN agency" },
  { v: "donor", label: "Donor / funding body" },
  { v: "field-ops", label: "Field operations" },
  { v: "researcher", label: "Researcher" },
  { v: "developer", label: "Developer / contributor" },
  { v: "other", label: "Other" },
];

const inputBase =
  "w-full border border-ink/20 bg-white px-3 py-2.5 text-[14px] text-ink placeholder:text-mute/70 focus:border-sage focus:outline-2 focus:outline-offset-1 focus:outline-sage";

export function AccessForm() {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setState("submitting");
    setError(null);
    try {
      const res = await fetch("/api/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          org: data.get("org") || undefined,
          role: data.get("role") || undefined,
          interest: data.get("interest") || undefined,
          organization_website: data.get("organization_website"),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; stored?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setState("error");
        setError(json.error ?? `Request failed (HTTP ${res.status}).`);
        return;
      }
      setState(json.stored ? "stored" : "accepted-unstored");
      form.reset();
    } catch {
      setState("error");
      setError("Network error — please try again, or email us directly.");
    }
  }

  if (state === "stored" || state === "accepted-unstored") {
    return (
      <div role="status" className="border hairline border-moss/40 bg-white/70 p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-moss">Interest recorded</p>
        <p className="mt-3 text-[15px] leading-relaxed text-ink/80">
          Thank you — your interest is registered. To be precise about what just happened: a row was stored
          in the program database, and nothing else. No account exists, no product is provisioned, and
          nothing is live. Early access opens in phases, and registered organizations are contacted first.
        </p>
        {state === "accepted-unstored" ? (
          <p className="mt-3 text-sm leading-relaxed text-clay">
            Note: the request was accepted but could not be stored right now. If you want a guaranteed
            record, email us directly.
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="border hairline bg-white/70 p-6 sm:p-8" noValidate={false}>
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-clay">
        Early access opens in phases. Nothing is live yet — registering records interest only.
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="acc-name" className="label">Name *</label>
          <input id="acc-name" name="name" type="text" required minLength={2} maxLength={80} autoComplete="name" className={inputBase} />
        </div>
        <div>
          <label htmlFor="acc-email" className="label">Email *</label>
          <input id="acc-email" name="email" type="email" required maxLength={254} autoComplete="email" className={inputBase} />
        </div>
        <div>
          <label htmlFor="acc-org" className="label">Organization <span className="normal-case tracking-normal">(optional)</span></label>
          <input id="acc-org" name="org" type="text" maxLength={120} autoComplete="organization" className={inputBase} />
        </div>
        <div>
          <label htmlFor="acc-role" className="label">Role <span className="normal-case tracking-normal">(optional)</span></label>
          <select id="acc-role" name="role" className={inputBase} defaultValue="">
            <option value="">— Select —</option>
            {ROLES.map((r) => (
              <option key={r.v} value={r.v}>{r.label}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="acc-interest" className="label">What would you want first? <span className="normal-case tracking-normal">(optional, ≤400)</span></label>
          <textarea id="acc-interest" name="interest" rows={4} maxLength={400} className={inputBase} placeholder="Which module or workflow matters most to your organization?" />
        </div>

        {/* honeypot — off-screen, tab-unreachable; bots that fill it are silently ignored */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label htmlFor="acc-organization_website">Organization website</label>
          <input id="acc-organization_website" name="organization_website" type="text" tabIndex={-1} autoComplete="off" />
        </div>
      </div>

      {state === "error" && error ? (
        <p role="alert" className="mt-5 border-l-2 border-clay bg-clay/5 px-4 py-3 text-sm text-clay">
          {error}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={state === "submitting"}
          className="btn btn-primary disabled:cursor-wait disabled:opacity-60"
        >
          {state === "submitting" ? "Registering…" : "Register interest"}
        </button>
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-mute">
          Stored in the shared program database · source “humanity-os”
        </p>
      </div>
    </form>
  );
}
