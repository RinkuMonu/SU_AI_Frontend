export function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading content"
      className="w-full space-y-6 animate-in fade-in duration-200"
    >
      {/* Top Header Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl skeleton-shimmer shrink-0" />
          <div className="space-y-2">
            <div className="h-5 w-44 sm:w-56 rounded-md skeleton-shimmer" />
            <div className="h-3 w-64 sm:w-80 rounded-md skeleton-shimmer" />
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-28 rounded-xl skeleton-shimmer" />
          <div className="h-9 w-32 rounded-xl skeleton-shimmer" />
        </div>
      </div>

      {/* Stat Cards Row Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="h-3 w-20 rounded skeleton-shimmer" />
              <div className="w-8 h-8 rounded-lg skeleton-shimmer" />
            </div>
            <div className="h-7 w-16 rounded-md skeleton-shimmer" />
            <div className="h-2.5 w-28 rounded skeleton-shimmer" />
          </div>
        ))}
      </div>

      {/* List / Card Rows Skeleton (matching shimmer layout) */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-4 sm:p-6 space-y-5">
        {[0, 1, 2].map((row) => (
          <div
            key={row}
            className={`flex flex-col md:flex-row md:items-center gap-4 sm:gap-5 ${
              row > 0 ? "pt-5 border-t border-slate-100 dark:border-white/5" : ""
            }`}
          >
            {/* Left Thumbnail */}
            <div className="w-24 h-20 sm:w-28 sm:h-24 rounded-xl skeleton-shimmer shrink-0" />

            {/* Middle Multi-line Bars */}
            <div className="flex-1 min-w-0 space-y-2.5">
              <div className="h-3.5 w-full max-w-md rounded skeleton-shimmer" />
              <div className="h-6 w-3/4 max-w-sm rounded-md skeleton-shimmer" />
              <div className="h-3 w-full max-w-lg rounded skeleton-shimmer" />
              <div className="h-3 w-5/6 max-w-md rounded skeleton-shimmer" />
            </div>

            {/* Right Meta Column */}
            <div className="w-full md:w-36 shrink-0 space-y-2">
              <div className="h-3 w-16 rounded skeleton-shimmer" />
              <div className="h-3.5 w-full rounded skeleton-shimmer" />
              <div className="h-3.5 w-4/5 rounded skeleton-shimmer" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
