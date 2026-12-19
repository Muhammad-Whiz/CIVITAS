import { PageHero, SectionHead } from "@/components/kit";

export const metadata = { title: "The Humane Manifesto" };

const COMMITMENTS = [
  { t: "The field comes first", d: "Technology that only works in headquarters is not humanitarian technology. Field workers on low-cost devices in weak connectivity are the first user, and the design bow is drawn around them." },
  { t: "Dignity over extraction", d: "People who receive assistance are participants, not data points. Consent is granular and revocable. Nobody is ever scored in secret. Biometrics, where ever considered, are optional, legally justified and consent-governed — never a condition of receiving help." },
  { t: "Radical transparency about ourselves", d: "We will publish what is real, label what is planned, watermark what is simulated, and admit what we do not know. No fabricated statistics, partnerships or certifications — ever." },
  { t: "Local ownership", d: "Localization is not a checkbox. A free Community Core, public schemas and a credible exit path exist so that ownership can genuinely stay with local organizations." },
  { t: "Privacy as protection", d: "Data about displaced people, children and survivors can kill if leaked. Sensitivity classification, minimization and aggregation thresholds are defaults, not settings." },
  { t: "Open protocol", d: "Interoperability with IATI, HXL, HDX, ODK and DHIS2 is a commitment, and the Humanity OS schemas themselves will be public. Exit must always be possible." },
  { t: "Human judgment over machine decisions", d: "AI may assist evidence gathering and drafting. It never decides who deserves food, shelter, medical care or protection." },
];

export default function Page() {
  return (
    <>
      <PageHero
        eyebrow="S. The humane manifesto"
        title={<>Why humanitarian technology must put <em className="font-display font-normal italic text-sage">people</em> first.</>}
        lede="This manifesto is the constitution of the initiative. Every architectural decision, every module and every line of future code is measured against it."
      />
      <section className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 sm:py-28">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <SectionHead n="S.01" sub="Commitments" title="Seven commitments." />
          </div>
          <div className="lg:col-span-9 space-y-10">
            {COMMITMENTS.map((c, i) => (
              <article key={c.t} className="border-t hairline pt-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-brass">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h2 className="mt-2 font-sans text-2xl font-extrabold tracking-[-0.01em]">{c.t}</h2>
                <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-ink/75">{c.d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-ink text-ivory">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-8 py-20 text-center">
          <p className="eyebrow">The one-sentence test</p>
          <p className="mx-auto mt-6 max-w-4xl font-display text-2xl leading-snug sm:text-4xl">
            “If a feature would not help a field worker, a caseworker or a community member treated with
            dignity, it is not in Humanity OS.”
          </p>
          <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.24em] text-ivory/50">
            Humanity OS — Research &amp; Development · Coming soon
          </p>
        </div>
      </section>
    </>
  );
}
