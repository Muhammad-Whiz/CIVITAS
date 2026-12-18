/**
 * Loading skeleton for /cms/students/[id].
 */
export default function StudentDetailLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-3 w-24 animate-pulse rounded bg-white/[0.05]" />
        <div className="h-8 w-1/3 animate-pulse rounded bg-white/[0.05]" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-white/[0.05]" />
      </div>
      <div className="h-32 w-full animate-pulse rounded-2xl border border-amber-500/10 bg-white/[0.03]" />
      <div className="h-12 w-1/2 animate-pulse rounded-lg bg-white/[0.03]" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-48 animate-pulse rounded-2xl border border-amber-500/10 bg-white/[0.03]"
          />
        ))}
      </div>
    </div>
  );
}
