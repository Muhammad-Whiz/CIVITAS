/**
 * CMS loading skeleton — shown by Next.js while the CMS layout's
 * server component (which fetches top-bar notifications + recent
 * applications) is resolving. Prevents a blank screen during SSR
 * and gives the Worker more time to respond before the browser
 * shows ERR_QUIC_PROTOCOL_ERROR.
 */

export default function CmsLoading() {
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F8F6F0] antialiased">
      {/* Sidebar skeleton */}
      <div className="fixed inset-y-0 left-0 w-64 border-r border-amber-500/10 bg-[#0F0F0F] p-4">
        <div className="mb-6 h-8 w-3/4 animate-pulse rounded-lg bg-white/[0.04]" />
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="size-4 animate-pulse rounded bg-amber-500/10" />
              <div className="h-4 flex-1 animate-pulse rounded bg-white/[0.04]" />
            </div>
          ))}
          <div className="my-3 h-px bg-amber-500/10" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="size-4 animate-pulse rounded bg-amber-500/10" />
              <div className="h-4 flex-1 animate-pulse rounded bg-white/[0.04]" />
            </div>
          ))}
          <div className="my-3 h-px bg-amber-500/10" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="size-4 animate-pulse rounded bg-amber-500/10" />
              <div className="h-4 flex-1 animate-pulse rounded bg-white/[0.04]" />
            </div>
          ))}
        </div>
      </div>

      {/* Main content skeleton */}
      <div className="ml-64 p-8">
        {/* Page header */}
        <div className="mb-8 h-10 w-1/3 animate-pulse rounded bg-white/[0.04]" />
        {/* KPI cards */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-amber-500/10 bg-white/[0.03]"
            />
          ))}
        </div>
        {/* Chart placeholders */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="h-72 animate-pulse rounded-2xl border border-amber-500/10 bg-white/[0.03]" />
          <div className="h-72 animate-pulse rounded-2xl border border-amber-500/10 bg-white/[0.03]" />
        </div>
        {/* Table placeholder */}
        <div className="mt-4 h-64 animate-pulse rounded-2xl border border-amber-500/10 bg-white/[0.03]" />
      </div>
    </div>
  );
}
