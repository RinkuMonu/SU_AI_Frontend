"use client";

import { usePathname } from "next/navigation";

type SkeletonVariant =
  | "dashboard"
  | "calendar"
  | "chat"
  | "studio"
  | "content-studio"
  | "photoshoot"
  | "fashion-history"
  | "website"
  | "ppt"
  | "festivals"
  | "influencers"
  | "influencers-detail"
  | "grid"
  | "analytics"
  | "reviews"
  | "credits"
  | "plans"
  | "brand"
  | "social"
  | "social-detail"
  | "team"
  | "table"
  | "support"
  | "notifications"
  | "form";

function resolveVariant(route: string): SkeletonVariant {
  if (route.startsWith("/ai-calendar")) return "calendar";
  if (route.startsWith("/brand")) return "brand";
  if (route.startsWith("/notifications")) return "notifications";
  if (route.startsWith("/uni-ai") || route.startsWith("/messages")) return "chat";
  if (route.startsWith("/reviews")) return "reviews";
  if (route.startsWith("/analytics")) return "analytics";
  if (route.startsWith("/subscription/credits")) return "credits";
  if (route.startsWith("/subscription/transactions")) return "table";
  if (route.startsWith("/subscription")) return "plans";
  if (
    route.startsWith("/social-platforms/instagram") ||
    route.startsWith("/social-platforms/facebook") ||
    route.startsWith("/social-platforms/linkedin") ||
    route.startsWith("/social-platforms/whatsapp")
  ) {
    return "social-detail";
  }
  if (route.startsWith("/social-platforms")) return "social";
  if (route.startsWith("/team")) return "team";
  if (route.startsWith("/support")) return "support";
  if (route.startsWith("/content") && !route.startsWith("/content-library")) {
    return "content-studio";
  }
  if (route.startsWith("/fashion-ai/history")) {
    return "fashion-history";
  }
  if (route.startsWith("/ai-photoshoot") || route.startsWith("/fashion-ai")) {
    return "photoshoot";
  }
  if (route.startsWith("/website-builder")) {
    return "website";
  }
  if (route.startsWith("/ppt-maker")) {
    return "ppt";
  }
  if (
    route.startsWith("/create") ||
    route.startsWith("/ai-post") ||
    route.startsWith("/ai-image")
  ) {
    return "studio";
  }
  if (route.startsWith("/festivals")) {
    return "festivals";
  }
  if (route.startsWith("/influencers/")) {
    return "influencers-detail";
  }
  if (route.startsWith("/influencers")) {
    return "influencers";
  }
  if (
    route.startsWith("/content-library") ||
    route.startsWith("/campaigns")
  ) {
    return "grid";
  }
  if (
    route.startsWith("/settings") ||
    route.startsWith("/influencer")
  ) {
    return "form";
  }
  return "dashboard";
}

function HeaderSkeleton() {
  return (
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
  );
}

export function DashboardSkeleton({ route, hasBrands }: { route?: string | null; hasBrands?: boolean }) {
  const currentPathname = usePathname();
  const activeRoute = route || currentPathname || "/dashboard";
  const variant = resolveVariant(activeRoute);
  const resolvedHasBrands =
    hasBrands !== undefined
      ? hasBrands
      : typeof window !== "undefined" && sessionStorage.getItem("dhandagrow_has_brands") === "1";

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading content"
      className="w-full space-y-6 animate-in fade-in duration-200"
    >
      {variant === "calendar" && (
        <>
          {/* Calendar & Plan Content Header */}
          <div className="flex items-center gap-3 pb-2">
            <div className="w-10 h-10 rounded-xl skeleton-shimmer shrink-0" />
            <div className="space-y-2">
              <div className="h-5 w-48 sm:w-56 rounded-md skeleton-shimmer" />
              <div className="h-3 w-56 sm:w-72 rounded-md skeleton-shimmer" />
            </div>
          </div>

          {/* Compact Month Selector Bar (matches collapsed default state) */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-4 flex items-center justify-between gap-3">
            <div className="h-10 w-44 rounded-full skeleton-shimmer" />
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full skeleton-shimmer" />
              <div className="h-8 w-8 rounded-full skeleton-shimmer" />
              <div className="h-8 w-16 rounded-full skeleton-shimmer" />
            </div>
          </div>

          {/* 4-Tab Bar: All | Scheduled | Published | Draft */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-1.5 grid grid-cols-4 gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-9 rounded-xl skeleton-shimmer" />
            ))}
          </div>

          {/* Today's Banner */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl skeleton-shimmer shrink-0" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-48 rounded skeleton-shimmer" />
                <div className="h-3 w-36 rounded skeleton-shimmer" />
              </div>
            </div>
            <div className="w-8 h-8 rounded-full skeleton-shimmer shrink-0" />
          </div>

          {/* Scheduled Content Header + Rows */}
          <div className="flex items-center justify-between">
            <div className="h-5 w-40 rounded skeleton-shimmer" />
            <div className="h-9 w-36 rounded-full skeleton-shimmer" />
          </div>
          <div className="space-y-3">
            {[0, 1].map((i) => (
              <div key={i} className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-4 flex items-center gap-4">
                <div className="w-20 h-20 rounded-xl skeleton-shimmer shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-20 rounded-full skeleton-shimmer" />
                  <div className="h-4 w-48 rounded skeleton-shimmer" />
                  <div className="h-3 w-36 rounded skeleton-shimmer" />
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {variant === "chat" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[65vh]">
          <div className="hidden lg:block lg:col-span-3 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-4 space-y-3">
            <div className="h-10 w-full rounded-xl skeleton-shimmer" />
            <div className="h-4 w-20 rounded skeleton-shimmer mt-4" />
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-9 w-full rounded-xl skeleton-shimmer" />
            ))}
          </div>
          <div className="lg:col-span-9 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-6 flex flex-col justify-between">
            <div className="my-auto flex flex-col items-center space-y-4">
              <div className="h-4 w-32 rounded skeleton-shimmer" />
              <div className="h-8 w-64 sm:w-80 rounded-lg skeleton-shimmer" />
              <div className="flex flex-wrap justify-center gap-2.5 max-w-xl pt-2">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-9 w-44 rounded-full skeleton-shimmer" />
                ))}
              </div>
            </div>
            <div className="h-12 w-full rounded-2xl skeleton-shimmer mt-6" />
          </div>
        </div>
      )}

      {variant === "content-studio" && (
        <>
          <HeaderSkeleton />
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl skeleton-shimmer shrink-0" />
                <div className="space-y-1.5">
                  <div className="h-4 w-44 rounded skeleton-shimmer" />
                  <div className="h-3 w-64 rounded skeleton-shimmer" />
                </div>
              </div>
              <div className="flex gap-2">
                <div className="h-8 w-36 rounded-full skeleton-shimmer" />
                <div className="h-8 w-20 rounded-full skeleton-shimmer" />
              </div>
            </div>

            {/* Brand Kit Card Skeleton */}
            <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full skeleton-shimmer shrink-0" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-48 rounded skeleton-shimmer" />
                    <div className="h-3 w-64 rounded skeleton-shimmer" />
                  </div>
                </div>
                <div className="h-7 w-14 rounded-full skeleton-shimmer" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-14 rounded-xl skeleton-shimmer" />
                ))}
              </div>
            </div>

            {/* Generator Form Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="h-11 rounded-xl skeleton-shimmer" />
              <div className="h-11 rounded-xl skeleton-shimmer" />
            </div>
            <div className="h-24 w-full rounded-xl skeleton-shimmer" />
            <div className="h-11 w-44 rounded-full skeleton-shimmer" />
          </div>
        </>
      )}

      {variant === "photoshoot" && (
        <>
          <HeaderSkeleton />
          {/* 5-Step Circular Stepper Card */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-4 sm:p-5">
            <div className="grid grid-cols-5 gap-2 items-center">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <div className="w-10 h-10 rounded-full skeleton-shimmer" />
                  <div className="h-3 w-16 sm:w-20 rounded skeleton-shimmer" />
                </div>
              ))}
            </div>
          </div>

          {/* 2-Column Workspace: Upload Product Images + Product Category */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Card: 4 Add Image slots + Drag & Drop Box */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 space-y-4">
              <div className="space-y-1.5">
                <div className="h-5 w-44 rounded skeleton-shimmer" />
                <div className="h-3 w-72 max-w-full rounded skeleton-shimmer" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="aspect-square rounded-xl skeleton-shimmer" />
                ))}
              </div>
              <div className="h-36 w-full rounded-2xl skeleton-shimmer" />
            </div>

            {/* Right Card: Category Grid */}
            <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 space-y-4">
              <div className="space-y-1.5">
                <div className="h-5 w-36 rounded skeleton-shimmer" />
                <div className="h-3 w-56 max-w-full rounded skeleton-shimmer" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-14 rounded-xl skeleton-shimmer" />
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {variant === "website" && (
        <>
          {/* Website Builder Top Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl skeleton-shimmer shrink-0" />
              <div className="space-y-1.5">
                <div className="h-5 w-44 rounded-md skeleton-shimmer" />
                <div className="h-3 w-64 rounded-md skeleton-shimmer" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-9 w-24 rounded-xl skeleton-shimmer" />
              <div className="h-9 w-28 rounded-full skeleton-shimmer" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left AI Chat Copilot Panel */}
            <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 flex flex-col justify-between min-h-[420px]">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/5">
                  <div className="h-4 w-32 rounded skeleton-shimmer" />
                  <div className="h-6 w-20 rounded-full skeleton-shimmer" />
                </div>
                <div className="h-16 w-5/6 rounded-2xl skeleton-shimmer" />
                <div className="h-20 w-5/6 ml-auto rounded-2xl skeleton-shimmer" />
                <div className="h-14 w-4/5 rounded-2xl skeleton-shimmer" />
              </div>
              <div className="space-y-2.5 pt-4">
                <div className="h-20 w-full rounded-xl skeleton-shimmer" />
                <div className="h-10 w-full rounded-full skeleton-shimmer" />
              </div>
            </div>

            {/* Right Live Browser Preview Window */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-4 space-y-3">
              <div className="flex items-center justify-between gap-3 pb-2 border-b border-slate-100 dark:border-white/5">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full skeleton-shimmer" />
                  <div className="w-3 h-3 rounded-full skeleton-shimmer" />
                  <div className="w-3 h-3 rounded-full skeleton-shimmer" />
                </div>
                <div className="h-7 w-48 rounded-full skeleton-shimmer" />
                <div className="flex gap-1.5">
                  <div className="w-7 h-7 rounded-lg skeleton-shimmer" />
                  <div className="w-7 h-7 rounded-lg skeleton-shimmer" />
                  <div className="w-7 h-7 rounded-lg skeleton-shimmer" />
                </div>
              </div>
              <div className="h-80 sm:h-96 w-full rounded-xl skeleton-shimmer" />
            </div>
          </div>
        </>
      )}

      {variant === "festivals" && (
        <>
          {/* Indian Festival Engine Hero + History Pill */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
            <div className="space-y-2">
              <div className="h-7 w-56 sm:w-64 rounded-md skeleton-shimmer" />
              <div className="h-3.5 w-72 sm:w-96 max-w-full rounded skeleton-shimmer" />
            </div>
            <div className="h-10 w-28 rounded-full skeleton-shimmer shrink-0" />
          </div>

          {/* Festivals (Year) Subheading */}
          <div className="h-5 w-36 rounded skeleton-shimmer" />

          {/* 3-Column Festival Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-3 space-y-3"
              >
                <div className="h-44 sm:h-48 w-full rounded-xl skeleton-shimmer" />
                <div className="h-9 w-full rounded-xl skeleton-shimmer" />
              </div>
            ))}
          </div>
        </>
      )}

      {variant === "ppt" && (
        <>
          <HeaderSkeleton />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 space-y-4">
              <div className="h-5 w-36 rounded skeleton-shimmer" />
              <div className="h-28 w-full rounded-xl skeleton-shimmer" />
              <div className="grid grid-cols-2 gap-3">
                <div className="h-10 rounded-xl skeleton-shimmer" />
                <div className="h-10 rounded-xl skeleton-shimmer" />
              </div>
              <div className="h-11 w-full rounded-full skeleton-shimmer" />
            </div>
            <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 space-y-3">
              <div className="h-5 w-32 rounded skeleton-shimmer" />
              <div className="aspect-[16/9] w-full rounded-xl skeleton-shimmer" />
              <div className="grid grid-cols-3 gap-2.5">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="aspect-[16/9] rounded-lg skeleton-shimmer" />
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {variant === "studio" && (
        <>
          <HeaderSkeleton />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 space-y-4">
              <div className="h-5 w-40 rounded skeleton-shimmer" />
              <div className="h-28 w-full rounded-xl skeleton-shimmer" />
              <div className="grid grid-cols-2 gap-3">
                <div className="h-10 rounded-xl skeleton-shimmer" />
                <div className="h-10 rounded-xl skeleton-shimmer" />
              </div>
              <div className="h-11 w-full rounded-xl skeleton-shimmer" />
            </div>
            <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 space-y-4">
              <div className="h-5 w-32 rounded skeleton-shimmer" />
              <div className="aspect-[4/5] max-h-80 w-full rounded-2xl skeleton-shimmer" />
            </div>
          </div>
        </>
      )}

      {variant === "brand" && (
        <>
          {/* Your Brand Kits Card (only when user already has saved brands) */}
          {resolvedHasBrands && (
            <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-7 w-36 rounded-full skeleton-shimmer" />
                  <div className="h-3.5 w-48 rounded skeleton-shimmer hidden sm:block" />
                </div>
                <div className="h-9 w-28 rounded-full skeleton-shimmer" />
              </div>
              <div className="flex flex-wrap gap-4">
                <div className="w-full sm:w-64 h-40 rounded-2xl skeleton-shimmer" />
                <div className="w-full sm:w-56 h-40 rounded-2xl skeleton-shimmer" />
              </div>
            </div>
          )}

          {/* Setup Header & Step Pills */}
          <div className="space-y-3">
            <div className="h-5 w-40 rounded-full skeleton-shimmer" />
            <div className="h-7 w-52 rounded-md skeleton-shimmer" />
            <div className="flex flex-wrap gap-2 pt-1">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-9 w-28 rounded-full skeleton-shimmer" />
              ))}
            </div>
          </div>

          {/* Completion Bar */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-4 space-y-2.5">
            <div className="flex justify-between">
              <div className="h-4 w-44 rounded skeleton-shimmer" />
              <div className="h-4 w-36 rounded skeleton-shimmer" />
            </div>
            <div className="h-2.5 w-full rounded-full skeleton-shimmer" />
          </div>

          {/* Form Fields Card */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-11 w-full rounded-xl skeleton-shimmer" />
              ))}
            </div>
          </div>
        </>
      )}

      {variant === "analytics" && (
        <>
          <HeaderSkeleton />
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
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 space-y-4"
              >
                <div className="h-5 w-40 rounded skeleton-shimmer" />
                <div className="h-56 w-full rounded-xl skeleton-shimmer" />
              </div>
            ))}
          </div>
        </>
      )}

      {variant === "plans" && (
        <>
          <HeaderSkeleton />
          <div className="h-24 w-full rounded-2xl skeleton-shimmer" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-6 space-y-4"
              >
                <div className="h-5 w-28 rounded skeleton-shimmer" />
                <div className="h-9 w-32 rounded-lg skeleton-shimmer" />
                <div className="space-y-2.5 pt-2">
                  {[0, 1, 2, 3].map((j) => (
                    <div key={j} className="h-3.5 w-full rounded skeleton-shimmer" />
                  ))}
                </div>
                <div className="h-10 w-full rounded-full skeleton-shimmer mt-4" />
              </div>
            ))}
          </div>
        </>
      )}

      {variant === "grid" && (
        <>
          <HeaderSkeleton />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-4 space-y-3"
              >
                <div className="aspect-[16/10] w-full rounded-xl skeleton-shimmer" />
                <div className="h-5 w-3/4 rounded skeleton-shimmer" />
                <div className="h-3.5 w-1/2 rounded skeleton-shimmer" />
              </div>
            ))}
          </div>
        </>
      )}

      {variant === "influencers" && (
        <>
          <HeaderSkeleton />
          {/* Tabs Bar (Discover Creators | Collaborations | Shortlist | Campaign CRM) */}
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-10 w-36 rounded-xl skeleton-shimmer" />
            ))}
          </div>
          {/* 4-Column Filter Bar Card */}
          <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <div key={i} className="h-10 rounded-lg skeleton-shimmer" />
            ))}
          </div>
          {/* 3-Column Creator Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 space-y-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full skeleton-shimmer shrink-0" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 w-32 rounded skeleton-shimmer" />
                    <div className="h-3 w-24 rounded skeleton-shimmer" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[0, 1, 2].map((j) => (
                    <div key={j} className="h-12 rounded-xl skeleton-shimmer" />
                  ))}
                </div>
                <div className="h-9 w-full rounded-full skeleton-shimmer" />
              </div>
            ))}
          </div>
        </>
      )}

      {variant === "social" && (
        <>
          <HeaderSkeleton />
          {/* Onboarding Requirement Status Banner */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl skeleton-shimmer shrink-0" />
              <div className="space-y-1.5">
                <div className="h-4 w-52 rounded skeleton-shimmer" />
                <div className="h-3 w-72 max-w-full rounded skeleton-shimmer" />
              </div>
            </div>
            <div className="h-9 w-32 rounded-xl skeleton-shimmer hidden sm:block shrink-0" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-2xl skeleton-shimmer" />
                  <div className="h-6 w-24 rounded-full skeleton-shimmer" />
                </div>
                <div className="space-y-2">
                  <div className="h-5 w-28 rounded skeleton-shimmer" />
                  <div className="h-3 w-full rounded skeleton-shimmer" />
                  <div className="h-3 w-4/5 rounded skeleton-shimmer" />
                </div>
                <div className="h-10 w-full rounded-full skeleton-shimmer" />
              </div>
            ))}
          </div>
        </>
      )}

      {variant === "social-detail" && (
        <>
          {/* Platform Header: Back + Icon + Title + Status Pill */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full skeleton-shimmer shrink-0" />
              <div className="w-11 h-11 rounded-2xl skeleton-shimmer shrink-0" />
              <div className="space-y-2">
                <div className="h-5 w-44 sm:w-52 rounded-md skeleton-shimmer" />
                <div className="h-3 w-60 sm:w-72 rounded-md skeleton-shimmer" />
              </div>
            </div>
            <div className="h-8 w-28 rounded-full skeleton-shimmer shrink-0" />
          </div>

          {/* Connection / OAuth Card */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl skeleton-shimmer shrink-0" />
              <div className="space-y-2">
                <div className="h-4 w-44 rounded skeleton-shimmer" />
                <div className="h-3 w-64 max-w-full rounded skeleton-shimmer" />
              </div>
            </div>
            <div className="h-10 w-full sm:w-40 rounded-full skeleton-shimmer shrink-0" />
          </div>

          {/* 2-Column Publish Studio & Feed Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 space-y-4">
              <div className="h-5 w-36 rounded skeleton-shimmer" />
              <div className="h-28 w-full rounded-xl skeleton-shimmer" />
              <div className="h-10 w-40 rounded-full skeleton-shimmer" />
            </div>
            <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 space-y-3">
              <div className="h-5 w-32 rounded skeleton-shimmer" />
              <div className="aspect-[16/10] w-full rounded-xl skeleton-shimmer" />
              <div className="h-3 w-3/4 rounded skeleton-shimmer" />
            </div>
          </div>
        </>
      )}

      {variant === "table" && (
        <>
          <HeaderSkeleton />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-4 space-y-2.5">
                <div className="h-3 w-24 rounded skeleton-shimmer" />
                <div className="h-6 w-20 rounded-md skeleton-shimmer" />
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-4 sm:p-5 space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-2.5 border-b last:border-b-0 border-slate-100 dark:border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg skeleton-shimmer shrink-0" />
                  <div className="space-y-1.5">
                    <div className="h-3.5 w-40 rounded skeleton-shimmer" />
                    <div className="h-3 w-28 rounded skeleton-shimmer" />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-6 w-20 rounded-full skeleton-shimmer" />
                  <div className="h-4 w-16 rounded skeleton-shimmer" />
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {variant === "team" && (
        <>
          <HeaderSkeleton />
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="h-5 w-36 rounded skeleton-shimmer" />
              <div className="h-9 w-32 rounded-full skeleton-shimmer" />
            </div>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between gap-4 pt-3 border-t border-slate-100 dark:border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full skeleton-shimmer shrink-0" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-36 rounded skeleton-shimmer" />
                    <div className="h-3 w-48 rounded skeleton-shimmer" />
                  </div>
                </div>
                <div className="h-7 w-20 rounded-full skeleton-shimmer" />
              </div>
            ))}
          </div>
        </>
      )}

      {variant === "support" && (
        <>
          <HeaderSkeleton />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 space-y-4">
              <div className="h-5 w-36 rounded skeleton-shimmer" />
              <div className="h-11 w-full rounded-xl skeleton-shimmer" />
              <div className="h-11 w-full rounded-xl skeleton-shimmer" />
              <div className="h-28 w-full rounded-xl skeleton-shimmer" />
              <div className="h-10 w-36 rounded-full skeleton-shimmer" />
            </div>
            <div className="lg:col-span-6 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 space-y-3">
              <div className="h-5 w-36 rounded skeleton-shimmer" />
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-20 w-full rounded-xl skeleton-shimmer" />
              ))}
            </div>
          </div>
        </>
      )}

      {variant === "notifications" && (
        <>
          <HeaderSkeleton />
          <div className="space-y-2.5">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-4 flex items-start gap-3.5"
              >
                <div className="w-9 h-9 rounded-xl skeleton-shimmer shrink-0" />
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-center justify-between gap-4">
                    <div className="h-4 w-44 sm:w-60 rounded skeleton-shimmer" />
                    <div className="h-3 w-24 rounded skeleton-shimmer shrink-0" />
                  </div>
                  <div className="h-3 w-full max-w-lg rounded skeleton-shimmer" />
                  <div className="h-3 w-28 rounded skeleton-shimmer" />
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {variant === "form" && (
        <>
          <HeaderSkeleton />
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-9 w-28 rounded-xl skeleton-shimmer" />
            ))}
          </div>
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="space-y-2">
                  <div className="h-3.5 w-28 rounded skeleton-shimmer" />
                  <div className="h-11 w-full rounded-xl skeleton-shimmer" />
                </div>
              ))}
            </div>
            <div className="h-28 w-full rounded-xl skeleton-shimmer" />
            <div className="flex justify-end">
              <div className="h-10 w-36 rounded-full skeleton-shimmer" />
            </div>
          </div>
        </>
      )}

      {variant === "fashion-history" && (
        <>
          <HeaderSkeleton />
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-9 w-28 rounded-xl skeleton-shimmer" />
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <div
                key={i}
                className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 overflow-hidden"
              >
                <div className="aspect-[3/4] w-full skeleton-shimmer" />
                <div className="p-3.5 space-y-2">
                  <div className="h-4 w-3/4 rounded skeleton-shimmer" />
                  <div className="h-3 w-1/2 rounded skeleton-shimmer" />
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {variant === "influencers-detail" && (
        <>
          <div className="h-9 w-40 rounded-xl skeleton-shimmer" />
          <div className="rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl skeleton-shimmer shrink-0" />
                <div className="space-y-2">
                  <div className="h-6 w-44 rounded-md skeleton-shimmer" />
                  <div className="h-3.5 w-32 rounded skeleton-shimmer" />
                </div>
              </div>
              <div className="flex gap-2.5">
                <div className="h-10 w-32 rounded-full skeleton-shimmer" />
                <div className="h-10 w-32 rounded-full skeleton-shimmer" />
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-16 rounded-xl skeleton-shimmer" />
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 h-56 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 space-y-3">
              <div className="h-5 w-36 rounded skeleton-shimmer" />
              <div className="h-3 w-full rounded skeleton-shimmer" />
              <div className="h-3 w-5/6 rounded skeleton-shimmer" />
              <div className="h-24 w-full rounded-xl skeleton-shimmer" />
            </div>
            <div className="h-56 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 space-y-3">
              <div className="h-5 w-32 rounded skeleton-shimmer" />
              <div className="h-10 w-full rounded-xl skeleton-shimmer" />
              <div className="h-10 w-full rounded-xl skeleton-shimmer" />
              <div className="h-10 w-full rounded-full skeleton-shimmer" />
            </div>
          </div>
        </>
      )}

      {variant === "reviews" && (
        <>
          <HeaderSkeleton />
          <div className="space-y-4">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full skeleton-shimmer shrink-0" />
                    <div className="space-y-1.5">
                      <div className="h-4 w-36 rounded skeleton-shimmer" />
                      <div className="h-3 w-24 rounded skeleton-shimmer" />
                    </div>
                  </div>
                  <div className="h-6 w-24 rounded-full skeleton-shimmer" />
                </div>
                <div className="h-3.5 w-full rounded skeleton-shimmer" />
                <div className="h-3.5 w-4/5 rounded skeleton-shimmer" />
              </div>
            ))}
          </div>
        </>
      )}

      {variant === "credits" && (
        <>
          <HeaderSkeleton />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="h-3 w-24 rounded skeleton-shimmer" />
                  <div className="w-8 h-8 rounded-lg skeleton-shimmer" />
                </div>
                <div className="h-7 w-20 rounded-md skeleton-shimmer" />
                <div className="h-2.5 w-32 rounded skeleton-shimmer" />
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 space-y-3">
            <div className="h-5 w-48 rounded skeleton-shimmer" />
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-12 w-full rounded-xl skeleton-shimmer" />
            ))}
          </div>
        </>
      )}

      {variant === "dashboard" && (
        <>
          <HeaderSkeleton />
          {/* 4 KPI Stat Cards */}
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

          {/* Quick Actions 3-card row */}
          <div className="space-y-3">
            <div className="h-6 w-40 rounded-md skeleton-shimmer" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="aspect-[16/9] sm:h-44 rounded-2xl skeleton-shimmer" />
              ))}
            </div>
          </div>

          {/* Bottom 2-column Recent Activity + AI Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
            <div className="lg:col-span-4 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 space-y-4">
              <div className="h-5 w-36 rounded skeleton-shimmer" />
              {[0, 1, 2].map((row) => (
                <div key={row} className="flex items-center gap-3 pt-2">
                  <div className="w-10 h-10 rounded-xl skeleton-shimmer shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-3/4 rounded skeleton-shimmer" />
                    <div className="h-3 w-1/2 rounded skeleton-shimmer" />
                  </div>
                </div>
              ))}
            </div>
            <div className="lg:col-span-3 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 space-y-4">
              <div className="h-5 w-32 rounded skeleton-shimmer" />
              <div className="h-24 w-full rounded-xl skeleton-shimmer" />
              <div className="h-20 w-full rounded-xl skeleton-shimmer" />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
