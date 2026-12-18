"use client";

/**
 * CrestSealBand — the signature seal band (the "MERIT · TRANSPARENCY · TRUST"
 * treatment the admissions page is loved for), made reusable.
 *
 * One band = one page's crest identity: deep silk of the page's own colorway,
 * champagne ribbons, an italic serif decree line, a gradient-clipped headline
 * and the rotating CrestSeal carrying one of the three institutional crests.
 *
 * Crest rotation across the site (exactly one crest per page):
 *   royal  → Home · Campus Life · Recognition · Principal
 *   noir   → Academics · News · Portal · Contact
 *   ivory  → Admissions · About · Welfare · Careers
 *
 * Usage:
 *   <CrestSealBand
 *     crest="royal"
 *     silk="dusk"
 *     kicker="MERIT · TRANSPARENCY · TRUST"
 *     title={<>Recognition that <em>travels.</em></>}
 *     body="Every credential is anchored in an official body."
 *     sealText="RECOGNIZED · VERIFIED · PINE HILLS INAHS · "
 *   />
 */

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AuroraCanvas, type AuroraVariant } from "@/components/site/canvas/aurora-canvas";
import { CrestSeal } from "@/components/site/crest-seal";
import { Reveal } from "@/components/site/reveal";

export function CrestSealBand({
  crest,
  silk = "bordeaux",
  kicker,
  title,
  body,
  sealText,
  cta,
  size = 200,
}: {
  crest: "royal" | "noir" | "ivory";
  silk?: AuroraVariant;
  kicker: string;
  title: React.ReactNode;
  body?: string;
  sealText: string;
  cta?: { label: string; href: string };
  size?: number;
}) {
  return (
    <section className="relative overflow-hidden bg-[#160407] text-white" data-crest-band={crest}>
      <AuroraCanvas variant={silk} speed={0.6} />
      <div className="container-editorial relative z-10 grid items-center gap-12 py-20 lg:grid-cols-[1fr_auto] lg:gap-16 lg:py-24">
        <div className="text-center lg:text-left">
          <Reveal>
            <p className="font-mono-label flex items-center justify-center gap-2.5 text-[#D6AD58] lg:justify-start">
              <span className="inline-block h-px w-8 bg-[#D6AD58]" />
              {kicker}
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="display-tight mt-5 text-[clamp(30px,4.5vw,52px)] leading-[1.05] [&_em]:font-serif-italic [&_span]:bg-gradient-to-r [&_span]:from-[#D6AD58] [&_span]:via-[#f2b705] [&_span]:to-[#D6AD58] [&_span]:bg-clip-text [&_span]:text-transparent">
              {title}
            </h2>
          </Reveal>
          {body && (
            <Reveal delay={0.2}>
              <p className="mx-auto mt-5 max-w-xl text-[16px] leading-relaxed text-white/62 lg:mx-0">
                {body}
              </p>
            </Reveal>
          )}
          {cta && (
            <Reveal delay={0.28}>
              <div className="mt-8 flex justify-center lg:justify-start">
                <Link
                  href={cta.href}
                  className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-[#D6AD58] px-7 text-[14px] font-semibold text-[#1c1508] transition-all duration-300 hover:scale-[1.03] hover:bg-[#f2b705] hover:shadow-[0_14px_40px_rgba(242,183,5,0.35)]"
                >
                  {cta.label}
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </Reveal>
          )}
        </div>
        <Reveal className="mx-auto">
          <CrestSeal crest={crest} size={size} text={sealText} />
        </Reveal>
      </div>
    </section>
  );
}
