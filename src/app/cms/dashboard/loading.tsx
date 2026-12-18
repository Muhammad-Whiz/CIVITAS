/**
 * Dashboard loading skeleton — shown while the dashboard's 11 D1
 * queries + chart renders are resolving. Gives the Worker more time
 * to respond before the browser shows ERR_QUIC_PROTOCOL_ERROR.
 *
 * Matches the dashboard's actual layout (sidebar + KPI cards + charts +
 * table) so the transition from loading → loaded is visually seamless.
 */

export default function DashboardLoading() {
  return (
    <div className="p-8">
      {/* Page header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <div className="mb-2 h-4 w-24 animate-pulse rounded bg-white/[0.06]" />
          <div className="h-8 w-48 animate-pulse rounded bg-white/[0.04]" />
        </div>
        <div className="h-10 w-32 animate-pulse rounded-lg bg-amber-500/10" />
      </div>

      {/* KPI cards row */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-32 animate-pulse rounded-2xl border border-amber-500/10 bg-white/[0.03] p-4"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="mb-3 h-3 w-16 animate-pulse rounded bg-white/[0.06]" />
            <div className="mb-3 h-7 w-20 animate-pulse rounded bg-amber-500/10" />
            <div className="h-3 w-12 animate-pulse rounded bg-white/[0.04]" />
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="h-80 animate-pulse rounded-2xl border border-amber-500/10 bg-white/[0.03] p-6">
          <div className="mb-4 h-4 w-32 animate-pulse rounded bg-white/[0.06]" />
          <div className="h-56 w-full animate-pulse rounded bg-white/[0.04]" />
        </div>
        <div className="h-80 animate-pulse rounded-2xl border border-amber-500/10 bg-white/[0.03] p-6">
          <div className="mb-4 h-4 w-32 animate-pulse rounded bg-white/[0.06]" />
          <div className="mx-auto h-56 w-56 animate-pulse rounded-full bg-white/[0.04]" />
        </div>
      </div>

      {/* Kanban + Recent + Quick Actions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="h-72 animate-pulse rounded-2xl border border-amber-500/10 bg-white/[0.03] p-6" />
        <div className="h-72 animate-pulse rounded-2xl border border-amber-500/10 bg-white/[0.03] p-6" />
        <div className="h-72 animate-pulse rounded-2xl border border-amber-500/10 bg-white/[0.03] p-6" />
      </div>

      {/* Bottom row */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="h-64 animate-pulse rounded-2xl border border-amber-500/10 bg-white/[0.03]" />
        <div className="h-64 animate-pulse rounded-2xl border border-amber-500/10 bg-white/[0.03]" />
      </div>
    </div>
  );
}
