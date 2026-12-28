"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const DASHBOARD_PREFIXES = [
  "/dashboard",
  "/ai-calendar",
  "/ai-image",
  "/ai-photoshoot",
  "/ai-post",
  "/analytics",
  "/brand",
  "/campaigns",
  "/content",
  "/content-library",
  "/create",
  "/create-ad",
  "/fashion-ai",
  "/festivals",
  "/influencers",
  "/messages",
  "/notifications",
  "/ppt-maker",
  "/reviews",
  "/settings",
  "/social-platforms",
  "/subscription",
  "/support",
  "/team",
  "/uni-ai",
  "/website-builder",
];

export function isBusinessDashboardRoute(path: string | null | undefined): boolean {
  if (!path) return false;
  return DASHBOARD_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`)
  );
}

function PreloaderOverlay({ visible, mode }: { visible: boolean; mode: "initial" | "route" }) {
  if (!visible) return null;

  if (mode === "route") {
    return (
      <>
        {/* Top gradient progress bar */}
        <div
          aria-hidden="true"
          className="fixed top-0 inset-x-0 z-[9999] h-[3px] bg-transparent pointer-events-none overflow-hidden"
        >
          <div className="h-full w-full bg-gradient-to-r from-[#7c3aed] via-[#ec4899] to-[#fc9a5d] animate-pulse" />
        </div>

        {/* Subtle centered preloader pill/overlay */}
        <div
          role="status"
          aria-live="polite"
          aria-label="Loading page"
          className="fixed inset-0 z-[9998] flex items-center justify-center bg-white/70 dark:bg-[#071023]/75 backdrop-blur-sm transition-opacity duration-200"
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
      </>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading DhandaGrow"
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white dark:bg-[#071023] transition-opacity duration-300"
    >
      <div className="flex flex-col items-center gap-4">
        <div className="relative w-16 h-16 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-[3px] border-purple-100 dark:border-purple-500/20" />
          <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-[#7c3aed] border-r-[#ec4899] animate-spin" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="DhandaGrow" className="w-8 h-8 object-contain rounded-lg" />
        </div>
        <div className="flex flex-col items-center gap-1">
          <span className="text-sm font-semibold tracking-wide bg-gradient-to-r from-[#7c3aed] via-[#ec4899] to-[#fc9a5d] bg-clip-text text-transparent">
            DhandaGrow AI
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Preparing your workspace...
          </span>
        </div>
      </div>
    </div>
  );
}

function GlobalPreloaderInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isDashboard = isBusinessDashboardRoute(pathname);
  const [initialLoading, setInitialLoading] = useState(!isDashboard);
  const [routeLoading, setRouteLoading] = useState(false);
  const routeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevUrlRef = useRef<string>("");

  // Initial page load preloader (disabled on Business Dashboard)
  useEffect(() => {
    if (isDashboard) {
      setInitialLoading(false);
      return;
    }

    const done = () => {
      setTimeout(() => setInitialLoading(false), 250);
    };

    if (document.readyState === "complete") {
      done();
    } else {
      window.addEventListener("load", done, { once: true });
      const fallback = setTimeout(() => setInitialLoading(false), 1200);
      return () => {
        window.removeEventListener("load", done);
        clearTimeout(fallback);
      };
    }
  }, [isDashboard]);

  // Hide route preloader whenever pathname or searchParams finishes changing
  useEffect(() => {
    const currentUrl = `${pathname}?${searchParams?.toString() || ""}`;
    if (prevUrlRef.current && prevUrlRef.current !== currentUrl) {
      setRouteLoading(false);
      if (routeTimerRef.current) {
        clearTimeout(routeTimerRef.current);
        routeTimerRef.current = null;
      }
    }
    prevUrlRef.current = currentUrl;
  }, [pathname, searchParams]);

  // Intercept internal link clicks to trigger route preloader immediately (skip Business Dashboard routes)
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        anchor.target === "_blank" ||
        anchor.hasAttribute("download")
      ) {
        return;
      }

      try {
        const nextUrl = new URL(anchor.href, window.location.origin);
        if (nextUrl.origin !== window.location.origin) return;
        const currentFull = `${window.location.pathname}${window.location.search}`;
        const nextFull = `${nextUrl.pathname}${nextUrl.search}`;
        if (currentFull === nextFull) return;

        // Business dashboard uses shimmer skeletons instead of fullscreen preloader
        if (isBusinessDashboardRoute(nextUrl.pathname)) return;

        setRouteLoading(true);
        if (routeTimerRef.current) clearTimeout(routeTimerRef.current);
        routeTimerRef.current = setTimeout(() => setRouteLoading(false), 6000);
      } catch {
        // Ignore malformed URLs
      }
    };

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      if (routeTimerRef.current) clearTimeout(routeTimerRef.current);
    };
  }, []);

  if (isDashboard) return null;
  if (initialLoading) {
    return <PreloaderOverlay visible mode="initial" />;
  }
  return <PreloaderOverlay visible={routeLoading} mode="route" />;
}

export function GlobalPreloader() {
  return (
    <Suspense fallback={null}>
      <GlobalPreloaderInner />
    </Suspense>
  );
}
