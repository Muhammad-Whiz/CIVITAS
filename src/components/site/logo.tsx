import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";

export function Logo({ dark = false, className }: { dark?: boolean; className?: string }) {
  return (
    <Link href="/" aria-label="Pine Hills INAHS - Home" className={cn("group flex items-center gap-3", className)}>
      <span className="relative block h-11 w-11 shrink-0 transition-transform duration-500 group-hover:rotate-[8deg]">
        <Image
          src="/real-assets/logo.png"
          alt="Pine Hills INAHS logo"
          fill
          sizes="44px"
          className="object-contain drop-shadow-sm"
          priority
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[17px] font-bold tracking-tight",
            dark ? "text-white" : "text-foreground"
          )}
        >
          Pine Hills
        </span>
        <span
          className={cn(
            "font-mono-label mt-1 text-[9px] tracking-[0.22em]",
            dark ? "text-white/60" : "text-muted-foreground"
          )}
        >
          INAHS · Abbottabad
        </span>
      </span>
    </Link>
  );
}
