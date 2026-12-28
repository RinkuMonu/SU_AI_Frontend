export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      className="fixed inset-0 z-[9998] flex flex-col items-center justify-center bg-white/80 dark:bg-[#071023]/85 backdrop-blur-sm"
    >
      <div className="flex flex-col items-center gap-3 px-6 py-5 rounded-2xl bg-white dark:bg-[#0e1529] border border-slate-200/80 dark:border-white/10 shadow-xl">
        <div className="relative w-12 h-12 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-purple-200 dark:border-purple-500/20" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#9333ea] border-r-[#ec4899] animate-spin" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="DhandaGrow" className="w-6 h-6 object-contain rounded-md" />
        </div>
        <span className="text-xs font-medium tracking-wide text-slate-600 dark:text-slate-300">
          Loading...
        </span>
      </div>
    </div>
  );
}
