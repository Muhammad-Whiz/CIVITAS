# Humanity OS — Public Page Authoring Guide (STRICT)

You are authoring pages for `humaneos-site` — the honest R&D public site for Humanity OS
(a humanitarian operating system, founded by MuhammadWhiz). Read this fully before writing code.

## Non-negotiable honesty rules
1. **Nothing is shipped.** Every capability is PLANNED / RESEARCHING / NOT STARTED. Never present
   a planned capability as available. No fake dashboards, no fake screenshots, no fabricated
   statistics, no fake partners, no fake testimonials, no fake certifications, no fabricated
   customer relationships, no invented impact numbers.
2. Status vocabulary (use verbatim): `NOT STARTED` · `RESEARCHING` · `PLANNED` · `IN PROGRESS` ·
   `BLOCKED` · `IMPLEMENTED` · `TESTED` · `VERIFIED` — for anything real the ONLY honest statuses
   today are NOT STARTED / RESEARCHING / PLANNED (the public site itself is implemented; software modules are not).
3. Every page ends with an "Implementation status" block stating plainly what exists and what does not.
4. The site-wide chips already communicate "Research & Development · Coming soon" — never contradict them.

## Where content truth comes from
Ground every factual claim in the local research corpus (read as needed):
- `/home/z/my-project/docs/research/*.md` (12 research files)
- `/home/z/my-project/docs/strategy/*.md` (vision, architecture, MVP, roadmap phases)
- `/home/z/my-project/docs/decisions/*.md` (7 ADRs)
Do not invent sector statistics. If you need a sector fact, use one already present in those files,
or phrase it qualitatively ("fragmented tooling", "offline work stops at the network edge").

## Project conventions (Next.js 16 App Router, React 19, Tailwind 4)
- Pages are **server components** (no "use client", no hooks, no browser APIs, no framer-motion).
- Each page file: `export const metadata = { title: "…", description: "…" };` (template appends " — Humanity OS").
- File location: `src/app/(public)/<route>/page.tsx`.
- **Do NOT modify any file outside your assigned page directories.** Shared files (nav, sitemap,
  homepage, kit.tsx, globals.css, api routes) are owned by another task. If you think something
  shared must change, list it in your final report instead of editing it.
- TypeScript strict. No unused imports (eslint will fail on them).
- Max content width container: `mx-auto max-w-[88rem] px-5 sm:px-8`; generous `py-20 sm:py-28` section rhythm.
- No external images, no <img>, no icons library. Typographic/monospace aesthetic only.

## Design tokens (Tailwind classes from @theme in globals.css)
Colors: `text-ink`, `bg-ink` (#0e1a14 dark green-black), `bg-ink-2`, `text-ivory`, `bg-ivory`,
`bg-ivory-2`, `text-sage` (#9caf88), `text-moss`, `text-brass` (#a58a67 gold-bronze accent),
`text-clay` (#b4552d rust), `text-mute`. Fonts: `font-display` (Instrument Serif — use for
large em/italic accents), `font-sans` (Manrope), `font-mono` (IBM Plex Mono — eyebrows/labels).
Helpers: `.eyebrow` (mono gold smallcaps label), `.hairline` (border color), `.chip` + `.chip-rd`
(dark chip) + `.chip-soon` (brass outline chip) + `.chip-planned` (grey outline chip),
`.rise rise-1…5` (staggered entrance), `.sweep` (link underline sweep), `.dots` (dot-field bg
for dark heroes), `.card` (white bordered card), `.btn .btn-primary .btn-ghost` (mono pill buttons),
`.scroll-list` (quiet scrollbar for long lists).

## Shared components from `@/components/kit` (import only, never edit)
```tsx
<PageHero eyebrow="HUMANE FIELD · PLANNED MODULE" title={<>…</>} lede="One-two sentence summary." />
// Dark hero with dots bg + R&D/Coming-soon chips automatically included.

<SectionHead n="S.01" sub="The problem" title="…" /> // section header with gold rule

<PlannedCard title="Card title" tag="Planned">Body text…</PlannedCard>
// White card, mono tag right-aligned. tag options: "Planned" | "Researching" | "Open protocol"

<Cta label="Label" href="/route" />           // internal arrow link
<Cta label="Label" href="https://…" external /> // external ↗ link

<StatusStrip /> // already rendered by the (public) layout — do NOT add it yourself.
```

## Required page skeleton (all pages)
```
<PageHero … />
<main>
  S.01 — The problem       (SectionHead + prose + 3–6 PlannedCards)
  S.02 — How it would work (workflow: numbered steps or cards; planned workflow)
  S.03 — Architecture      (offline-first, event-sourced, permissions — as designed intent)
  S.04 — Who it serves     (users/personas)
  S.05 — Integrations      (standards/systems: name + relationship + status chip; all PLANNED)
  S.06 — Implementation status (honest block, see below)
  cross-links (Cta row to related pages)
</main>
```
Use `bg-ink text-ivory` or `bg-ivory-2` for one alternating section per page for rhythm.
Dark sections: keep text `text-ivory/70…75` for body, border-t `border-ivory/10`.

## Implementation-status block pattern (verbatim structure, adapt rows)
```tsx
<section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
  <SectionHead n="S.06" sub="Honest status" title="What exists today." />
  <div className="mt-8 overflow-hidden border hairline">
    <table className="w-full text-sm">
      <tbody>
        {rows.map(r => (
          <tr key={r[0]} className="border-b hairline last:border-b-0">
            <th scope="row" className="w-1/3 bg-ivory-2/60 px-4 py-3 text-left font-mono text-[10px] uppercase tracking-[0.16em] text-mute">{r[0]}</th>
            <td className="px-4 py-3 text-ink/75">{r[1]}</td>
            <td className="w-28 px-4 py-3 font-mono text-[9px] uppercase tracking-[0.18em] text-brass">{r[2]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
</section>
```
Status column values: PLANNED / RESEARCHING / NOT STARTED (except rows that describe this public
site or the shared database, which are IMPLEMENTED — only if factually true for that page).

## Route + content map (you must cover every bullet per page)
See your task assignment message for your exact route list and per-page bullet requirements.
