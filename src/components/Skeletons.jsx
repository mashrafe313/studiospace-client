export function StudioGridSkeleton({ count = 6 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading studios">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card bg-base-100 border border-base-300 overflow-hidden">
          <div className="skeleton h-52 w-full rounded-none" />
          <div className="p-5 space-y-3">
            <div className="skeleton h-5 w-3/4" />
            <div className="skeleton h-4 w-1/2" />
            <div className="flex justify-between items-center pt-2">
              <div className="skeleton h-7 w-20" />
              <div className="skeleton h-9 w-28" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageSpinner({ label = "Loading…" }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <span className="loading loading-spinner loading-lg text-primary" />
      <p className="opacity-70">{label}</p>
    </div>
  );
}
