/**
 * Loading skeleton for /cms/students/new.
 */
export default function NewStudentLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-3 w-24 animate-pulse rounded bg-white/[0.05]" />
        <div className="h-8 w-1/3 animate-pulse rounded bg-white/[0.05]" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-white/[0.05]" />
      </div>
      <div className="mx-auto h-[480px] w-full max-w-3xl animate-pulse rounded-2xl border border-amber-500/10 bg-white/[0.03]" />
    </div>
  );
}
