"use client";

import { cn } from "@/lib/utils";

type Partner = {
  name: string;
  logo: string;
};

/* Real partner / accreditation logos (downloaded to /public/real-assets/partners) */
const PARTNERS: Partner[] = [
  { name: "KMU Affiliated", logo: "/real-assets/partners/kmu-logo.png" },
  { name: "PNC Registered", logo: "/real-assets/partners/pnc-logo.png" },
  { name: "PHC Recognized", logo: "/real-assets/partners/phc-logo.png" },
  { name: "HERA KP", logo: "/real-assets/partners/hera-logo.png" },
  { name: "DHQ Teaching Hospital", logo: "/real-assets/partners/dhq-logo.png" },
  { name: "IDC Clinical Partner", logo: "/real-assets/partners/idc-logo.png" },
  { name: "SKMCH & RC", logo: "/real-assets/partners/skmch-logo.png" },
];

/**
 * Trust marquee - signature infinite ticker.
 * Deep slate backdrop, real partner logos, monochrome→color on hover,
 * side fade masks, pause-on-hover. Uses the existing `animate-marquee`
 * keyframe (marquee-x → translateX(-50%)) with a 30s linear duration override.
 */
export function TrustMarquee({ dark = false }: { dark?: boolean }) {
  const row = [...PARTNERS, ...PARTNERS]; /* duplicate for seamless loop */

  return (
    <div
      aria-label="Accreditations and partners"
      className={cn(
        "group relative overflow-hidden border-y border-amber-500/20 bg-slate-950/95 py-6 backdrop-blur-xl",
        dark && "bg-slate-950"
      )}
    >
      {/* Edge fade masks - items dissolve into the slate backdrop at each side */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-slate-950 to-transparent sm:w-40"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-slate-950 to-transparent sm:w-40"
        aria-hidden
      />

      {/* Ticker track - duplicated items translate -50% for a seamless loop */}
      <div
        className="flex w-max items-center gap-10 animate-marquee motion-safe:group-hover:[animation-play-state:paused]"
        style={{ animationDuration: "30s" }}
      >
        {row.map((p, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap">
            <span className="group/item flex items-center gap-3 transition-all duration-300">
              <img
                src={p.logo}
                alt={`${p.name} logo`}
                width={40}
                height={40}
                loading="lazy"
                className="h-10 w-10 rounded-md object-contain grayscale opacity-70 transition-all duration-300 group-hover/item:grayscale-0 group-hover/item:opacity-100 group-hover/item:-translate-y-0.5 group-hover/item:shadow-[0_4px_20px_rgba(245,158,11,0.1)]"
              />
              <span className="font-semibold tracking-wider text-xs text-slate-300 transition-colors duration-300 group-hover/item:text-white">
                {p.name}
              </span>
            </span>
            <span className="text-amber-500" aria-hidden>
              &bull;
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
