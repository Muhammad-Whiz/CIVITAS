/** Route-level skeleton for the Exam Controller portal. */
export default function ExamControllerLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading exam controller portal">
      <div className="cms-frame h-40 animate-pulse p-6" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="cms-frame h-36 animate-pulse p-6" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="cms-frame h-80 animate-pulse p-6" />
        <div className="cms-frame h-80 animate-pulse p-6" />
      </div>
    </div>
  );
}
