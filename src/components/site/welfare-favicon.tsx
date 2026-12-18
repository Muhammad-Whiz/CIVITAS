"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { welfareFaviconUrl } from "@/lib/welfare-links";

/**
 * Resource logo with graceful degradation.
 * Loads the Google S2 favicon for a domain; if the image fails to load
 * (offline favicon, blocked request, missing asset) it falls back to an
 * animated-in letter tile on brand-green — so no broken images ever render.
 */
export function WelfareFavicon({
  domain,
  name,
  size = "md",
  className,
}: {
  domain: string;
  name: string;
  size?: "md" | "lg";
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const letter = name.replace(/[^a-zA-Z]/g, "").charAt(0).toUpperCase() || "•";
  const box = size === "lg" ? "h-20 w-20 rounded-2xl" : "h-14 w-14 rounded-xl";
  const img = size === "lg" ? "h-12 w-12" : "h-8 w-8";

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden border border-foreground/[0.06] bg-white shadow-sm",
        box,
        className
      )}
    >
      {failed ? (
        <span
          className={cn(
            "grid h-full w-full place-items-center bg-pine font-display font-bold text-white",
            size === "lg" ? "text-3xl" : "text-lg"
          )}
        >
          {letter}
        </span>
      ) : (
        <img
          src={welfareFaviconUrl(domain)}
          alt=""
          width={128}
          height={128}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className={cn("object-contain p-1", img)}
        />
      )}
    </span>
  );
}
