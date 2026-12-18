/** Route-level skeleton for the Principal portal. */
export default function PrincipalLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading principal portal">
      <div className="cms-frame h-40 animate-pulse p-6" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="cms-frame h-32 animate-pulse p-5" />
        ))}
      </div>
      <div className="cms-frame h-72 animate-pulse p-6" />
    </div>
  );
}
