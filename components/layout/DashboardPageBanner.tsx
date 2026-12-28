"use client";

import { usePathname } from "next/navigation";
import { getPageMeta } from "@/config/pageDescriptions";
import { Sparkles, Info, X, ChevronRight, Compass } from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { isMobileViewport, startDashboardTour } from "@/components/tour/DashboardTour";

const HIDDEN_BANNER_PREFIXES = [
  "/dashboard",
  "/ppt-maker",
  "/brand",
  "/content",
  "/create/reel",
  "/ai-calendar",
  "/ai-post",
  "/ai-photoshoot",
  "/website-builder",
  "/festivals",
  "/influencers",
  "/uni-ai",
  "/social-platforms",
  "/analytics",
  "/subscription",
  "/billing",
  "/support",
  "/settings",
  "/notifications",
  "/team",
];

export function DashboardPageBanner() {
  const pathname = usePathname();
  const [dismissedPages, setDismissedPages] = useState<Record<string, boolean>>({});

  // Reset or check dismissal on path change
  const isDashboard =
    pathname === "/" ||
    HIDDEN_BANNER_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );
  const meta = getPageMeta(pathname);

  // If on main dashboard or dedicated studio pages, skip the generic banner
  if (isDashboard) {
    return null;
  }

  const isDismissed = dismissedPages[meta.path];
  if (isDismissed) {
    return null;
  }

  return (
    <div className="mb-3 sm:mb-5 relative overflow-hidden rounded-xl sm:rounded-2xl border border-purple-500/20 bg-gradient-to-r from-[#0d1326]/95 via-[#130f26]/95 to-[#0b0e1c]/95 p-3 sm:p-4 backdrop-blur-xl shadow-lg animate-in fade-in slide-in-from-top-1 duration-300">
      {/* Subtle top glow line */}
      <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />

      <div className="flex items-start sm:items-center justify-between gap-2 sm:gap-3 relative z-10">
        <div className="flex items-start gap-2.5 sm:gap-3 min-w-0 flex-1">
          <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-300 shrink-0 mt-0.5 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <span className="text-[11px] sm:text-xs font-semibold text-slate-400">
                {meta.category}
              </span>
              <ChevronRight className="w-3 h-3 text-slate-600" />
              <h1 className="text-sm sm:text-base font-bold text-white tracking-tight">
                {meta.name}
              </h1>
              {meta.badge && (
                <span className="px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  {meta.badge}
                </span>
              )}
            </div>
            <p className="text-[11px] sm:text-xs text-slate-300/90 mt-0.5 sm:mt-1 max-w-3xl leading-snug sm:leading-relaxed">
              {meta.shortDescription}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!isMobileViewport() && (
            <Link
              href="/dashboard"
              onClick={() => {
                setTimeout(() => {
                  startDashboardTour();
                }, 400);
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-200 text-xs font-semibold shadow-xs transition-all cursor-pointer"
              title="Go to Dashboard & Start Tour Guide"
            >
              <Compass className="w-3.5 h-3.5 text-purple-400" />
              <span>Dashboard Tour</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setDismissedPages((prev) => ({ ...prev, [meta.path]: true }))}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
            title="Dismiss description banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

