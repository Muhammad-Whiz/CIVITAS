/**
 * Generic CMS section loading skeleton — shown while the section's
 * server component (which usually runs 1-5 D1 queries) is resolving.
 * Prevents ERR_QUIC_PROTOCOL_ERROR / blank screen during SSR.
 */
export default function SectionLoading() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="mb-2 h-3 w-20 animate-pulse rounded bg-white/[0.06]" />
        <div className="h-8 w-56 animate-pulse rounded bg-white/[0.04]" />
      </div>
      <div className="mb-6 h-12 w-full animate-pulse rounded-lg border border-amber-500/10 bg-white/[0.03]" />
      <div className="space-y-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="h-14 animate-pulse rounded-lg border border-amber-500/10 bg-white/[0.03]"
            style={{ animationDelay: `${i * 60}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
