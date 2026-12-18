"use client";

import { useState } from "react";
import { Check, Facebook, Link2, Twitter } from "lucide-react";
import { toast } from "@/hooks/use-toast";

/**
 * ArticleShare - three glass pills for social sharing.
 * Facebook / X (Twitter) open share intents in a new tab; the Copy Link
 * pill uses the async Clipboard API and shows a 2s confirmation state.
 *
 * Rendered twice on the article page (top + bottom of the body), so the
 * component is keyed by its position via the `label` prop when needed.
 */
export function ArticleShare({
  title,
  url,
  dark = false,
}: {
  title: string;
  url: string;
  dark?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const fbShare = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  const twShare = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;

  const pillBase =
    "inline-flex min-h-9 items-center gap-2 rounded-full border px-4 py-2 text-[12px] font-semibold transition-all duration-300";

  const pillVariant = dark
    ? "border-white/20 bg-white/5 text-white/85 backdrop-blur-md hover:border-amber-400/50 hover:bg-white/15 hover:text-white"
    : "border-border bg-background text-foreground hover:border-gold hover:bg-gold hover:text-ink";

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast({
        title: "Link copied",
        description: "The article link is in your clipboard.",
      });
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({
        title: "Couldn't copy automatically",
        description: "Please copy the URL from the address bar.",
      });
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <a
        href={fbShare}
        target="_blank"
        rel="noreferrer"
        aria-label={`Share “${title}” on Facebook`}
        className={`${pillBase} ${pillVariant}`}
      >
        <Facebook className="h-4 w-4" aria-hidden />
        Facebook
      </a>
      <a
        href={twShare}
        target="_blank"
        rel="noreferrer"
        aria-label={`Share “${title}” on X (Twitter)`}
        className={`${pillBase} ${pillVariant}`}
      >
        <Twitter className="h-4 w-4" aria-hidden />
        Twitter
      </a>
      <button
        type="button"
        onClick={onCopy}
        aria-label="Copy article link"
        className={`${pillBase} ${pillVariant}`}
      >
        {copied ? (
          <Check className="h-4 w-4 text-emerald-500" aria-hidden />
        ) : (
          <Link2 className="h-4 w-4" aria-hidden />
        )}
        {copied ? "Copied" : "Copy Link"}
      </button>
    </div>
  );
}
