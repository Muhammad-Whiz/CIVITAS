import { PageHero, SectionHead } from "@/components/kit";
import { ContactForm } from "@/components/contact-form";

export const metadata = { title: "Contact — collaborate, advise, contribute" };

const PATHS = [
  { t: "Humanitarian practitioners", d: "Field coordinators, MEAL officers, protection specialists and logisticians willing to stress-test our assumptions in structured interviews.", a: "Join the research panel" },
  { t: "Advisors & reviewers", d: "Data-protection lawyers, security engineers and humanitarian data-responsibility experts willing to review designs before they become code.", a: "Offer a review hour" },
  { t: "Pilot organizations", d: "NGOs preparing for Phase 3 field pilots — one distribution cycle, real constraints, honest feedback.", a: "Register interest" },
  { t: "Engineers & contributors", d: "Open-source contributors for the protocol, adapters and documentation as phases open.", a: "Contribute" },
];

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="S. Contact"
        title={<>Build the foundation <em className="font-display font-normal italic text-sage">with</em> the sector, not just for it.</>}
        lede="Phase Zero is research-first by design. The most valuable contribution right now is knowledge: field experience, security review and institutional memory."
      />
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.01" sub="Collaboration paths" title="Four ways to help." />
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {PATHS.map((p) => (
            <div key={p.t} className="border hairline bg-white/60 p-7">
              <h3 className="font-sans text-[15px] font-extrabold uppercase tracking-[0.05em]">{p.t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/70">{p.d}</p>
              <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-brass">{p.a}</p>
            </div>
          ))}
        </div>

        {/* message form */}
        <div id="message" className="mt-16 border-t hairline pt-12">
          <SectionHead n="S.02" sub="Write to us" title="One inbox, read by the founder." />
          <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
            The form below stores your message in the shared program database. If you prefer, the direct
            email channel is listed right after — same person, same attention.
          </p>
          <div className="mt-10 max-w-3xl">
            <ContactForm />
          </div>
        </div>

        {/* direct channels */}
        <div className="mt-16 border-t hairline pt-12">
          <SectionHead n="S.03" sub="Direct channels" title="Email, directly." />
          <div className="mt-10 flex flex-col items-start gap-8">
            <a
              href="mailto:MWhiz@tutanota.com"
              className="font-sans text-3xl font-extrabold tracking-[-0.01em] underline decoration-brass decoration-2 underline-offset-8 transition-colors hover:text-clay sm:text-5xl"
            >
              MWhiz@tutanota.com
            </a>
            <div className="flex flex-wrap gap-3">
              <a href="https://muhammadwhiz.vercel.app" target="_blank" rel="noreferrer" className="chip chip-rd">
                Founder portfolio ↗
              </a>
              <span className="chip chip-planned">Replies when a message deserves thought</span>
            </div>
          </div>
        </div>

        <div className="mt-16 border hairline bg-ink p-8 text-ivory">
          <p className="eyebrow">Attribution</p>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ivory/75">
            Humanity OS is an independent initiative founded by MuhammadWhiz — Founder / Creator. It is not
            a registered organization, it claims no partnerships, and it represents no institution other
            than itself. The public record of the founder&apos;s work lives at
            muhammadwhiz.vercel.app.
          </p>
        </div>
      </section>
    </>
  );
}
