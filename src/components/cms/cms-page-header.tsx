"use client";

/**
 * Pine Hills CMS - page header with eyebrow + title + actions slot.
 */
import type { ReactNode } from "react";
import { FadeIn } from "@/components/cms/cms-motion";

export function CmsPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <FadeIn>
      <div className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 flex-1">
          <p className="cms-eyebrow">{eyebrow}</p>
          <h1 className="cms-display-tight mt-1 text-2xl text-[#F8F6F0] sm:text-3xl">{title}</h1>
          {description ? (
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#9A958C]">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex shrink-0 items-center gap-2">{actions}</div>
        ) : null}
      </div>
    </FadeIn>
  );
}
