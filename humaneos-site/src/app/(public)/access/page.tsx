import { PageHero, SectionHead } from "@/components/kit";
import { AccessForm } from "@/components/access-form";

export const metadata = { title: "Access — intended pricing & early-access interest" };

const TIERS = [
  { t: "Free Community Core", tag: "Intent", d: "Free operational infrastructure for eligible grassroots and local NGOs: registration, forms, offline sync, inventory basics, incidents and feedback. Capped and metered per organization so the promise stays sustainable." },
  { t: "Institutional", tag: "Intent", d: "For international NGOs and UN-class organizations: multi-workspace governance, donor compliance tooling, regional data residency options, IATI and HXL emission, priority support." },
  { t: "Enterprise / sovereign", tag: "Intent", d: "Single-tenant deployments, local-server profiles, organization-controlled keys and custom integrations for governments and large federations." },
];

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="S. Access"
        title={<>The access model we <em className="font-display font-normal italic text-sage">intend</em> — stated before it exists.</>}
        lede="Humanity OS is at research and development. Nothing below is for sale today; this is the economic philosophy we are committing to publicly, so it can be judged before we build on it."
      />
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <SectionHead n="S.01" sub="Intended tiers" title="Free where the sector needs it most." />
        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {TIERS.map((t) => (
            <div key={t.t} className="border hairline bg-white/60 p-8">
              <div className="flex items-center justify-between">
                <h3 className="font-sans text-[15px] font-extrabold uppercase tracking-[0.05em]">{t.t}</h3>
                <span className="chip chip-planned">{t.tag}</span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-ink/70">{t.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-12 border hairline border-clay/40 bg-white/50 p-8">
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-clay">Honesty clause</p>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/75">
            The free tier is a structural cost commitment, not a marketing trial. Infrastructure multiplies
            by organization, not by user, so the Community Core will be metered and capped by policy — and
            the cost model behind that decision is a tracked roadmap task before launch.
          </p>
        </div>
      </section>

      {/* early-access interest form */}
      <section id="early-access" className="bg-ivory-2">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
          <SectionHead n="S.02" sub="Early-access interest" title="Register interest — honestly." />
          <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink/75">
            Registering below records your interest in the shared program database. It does not create an
            account, provision a workspace, or put you on a product you cannot use yet. When access opens
            in phases, registered organizations are contacted first — in registration order, with no
            invented urgency.
          </p>
          <div className="mt-12 max-w-3xl">
            <AccessForm />
          </div>
        </div>
      </section>
    </>
  );
}
