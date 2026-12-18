/**
 * PageHeading - header for the dedicated portal sub-pages.
 * Pure presentational (no hooks) so it renders on the server without cost.
 */
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function PageHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <Link
        href="/portal/dashboard"
        className="group inline-flex min-h-11 w-fit items-center gap-1.5 font-mono-label text-[10px] text-muted-foreground transition-colors hover:text-gold"
      >
        <ArrowLeft className="h-3 w-3 transition-transform duration-300 group-hover:-translate-x-0.5" aria-hidden />
        Dashboard
      </Link>
      <p className="font-mono-label text-[10px] text-gold">{eyebrow}</p>
      <h1 className="display-tight text-[26px] text-foreground sm:text-[32px]">{title}</h1>
      <p className="max-w-2xl text-[14px] leading-relaxed text-muted-foreground">{description}</p>
    </div>
  );
}
