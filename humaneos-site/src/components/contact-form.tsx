"use client";

import { useState } from "react";

/* Contact form → POST /api/contact (JSON). Subject is a fixed enum;
   messages land in the shared program database with source
   “humanity-os”. Includes an off-screen honeypot field. */

type State = "idle" | "submitting" | "stored" | "accepted-unstored" | "error";

const SUBJECTS = [
  { v: "partnership", label: "Partnership" },
  { v: "pilot", label: "Field pilot (Phase 3)" },
  { v: "research", label: "Research / domain expertise" },
  { v: "advisory", label: "Advisory / security review" },
  { v: "other", label: "Other" },
];

const inputBase =
  "w-full border border-ink/20 bg-white px-3 py-2.5 text-[14px] text-ink placeholder:text-mute/70 focus:border-sage focus:outline-2 focus:outline-offset-1 focus:outline-sage";

export function ContactForm() {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setState("submitting");
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          subject: data.get("subject"),
          message: data.get("message"),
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
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-moss">Message received</p>
        <p className="mt-3 text-[15px] leading-relaxed text-ink/80">
          Your message is stored in the program database and will be read by the founder. One honest
          expectation: this is a research-stage initiative, so replies come when a message deserves
          thought, not within a support SLA that does not exist yet.
        </p>
        {state === "accepted-unstored" ? (
          <p className="mt-3 text-sm leading-relaxed text-clay">
            Note: the request was accepted but could not be stored right now. Please retry, or email
            directly — the address is listed on this page.
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="border hairline bg-white/70 p-6 sm:p-8" noValidate={false}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="ct-name" className="label">Name *</label>
          <input id="ct-name" name="name" type="text" required minLength={2} maxLength={80} autoComplete="name" className={inputBase} />
        </div>
        <div>
          <label htmlFor="ct-email" className="label">Email *</label>
          <input id="ct-email" name="email" type="email" required maxLength={254} autoComplete="email" className={inputBase} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="ct-subject" className="label">Subject *</label>
          <select id="ct-subject" name="subject" required className={inputBase} defaultValue="">
            <option value="" disabled>— Select —</option>
            {SUBJECTS.map((s) => (
              <option key={s.v} value={s.v}>{s.label}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="ct-message" className="label">Message * <span className="normal-case tracking-normal">(20–4000 characters)</span></label>
          <textarea id="ct-message" name="message" rows={6} required minLength={20} maxLength={4000} className={inputBase} placeholder="Context, constraints, and what you would want to stress-test or build." />
        </div>

        {/* honeypot — off-screen, tab-unreachable; bots that fill it are silently ignored */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label htmlFor="ct-organization_website">Organization website</label>
          <input id="ct-organization_website" name="organization_website" type="text" tabIndex={-1} autoComplete="off" />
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
          {state === "submitting" ? "Sending…" : "Send message"}
        </button>
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-mute">
          JSON only · stored in the shared program database · source “humanity-os”
        </p>
      </div>
    </form>
  );
}
