import Image from "next/image";
import { cn } from "@/lib/utils";
import { SCHOOL } from "@/lib/school-content";

/**
 * Pine Hills School & College logo - uses the real crest PNG.
 * Static (no client JS). Just the crest + the school name in Playfair Display.
 */
export function SchoolLogo({
  className,
  variant = "dark",
  showWordmark = true,
  size = 40,
}: {
  className?: string;
  variant?: "dark" | "light";
  showWordmark?: boolean;
  size?: number;
}) {
  const name = variant === "dark" ? "#1A1A1A" : "#F8F6F0";
  const sub = variant === "dark" ? "#6B6B6B" : "rgba(248,246,240,0.65)";

  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <span
        className="relative inline-flex items-center justify-center"
        style={{ width: size, height: size }}
        aria-hidden
      >
        <Image
          src="/real-assets/logo.png"
          alt=""
          width={size}
          height={size}
          className="h-full w-full object-contain"
          priority={false}
        />
      </span>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className="school-display text-[19px] leading-[1.1]"
            style={{ color: name }}
          >
            Pine Hills
          </span>
          <span
            className="school-accent mt-1.5"
            style={{ color: sub, fontSize: "9px", letterSpacing: "0.22em" }}
          >
            School &amp; College
          </span>
        </span>
      )}
    </span>
  );
}

export { SCHOOL };
