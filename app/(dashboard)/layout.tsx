"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { normalizeRole } from "@/lib/role-routing";
import teamService from "@/services/team.service";
import { Sidebar } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";
import { OnboardingProvider } from "@/components/onboarding/OnboardingProvider";
import { Loader2 } from "lucide-react";
import { SidebarProvider } from "@/components/layout/SidebarContext";
import { AutomaticBrandKitModal } from "@/components/brand/AutomaticBrandKitModal";
import { AutomaticSocialConnectivityModal } from "@/components/social/AutomaticSocialConnectivityModal";
import { AutomaticPlansModal } from "@/components/plans/AutomaticPlansModal";
import { DashboardSkeleton } from "@/components/ui/DashboardSkeleton";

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

function isBusinessDashboardRoute(path: string | null | undefined): boolean {
  if (!path) return false;
  return DASHBOARD_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`)
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isTeamMember, setIsTeamMember] = useState(false);
  const [workspaceLoaded, setWorkspaceLoaded] = useState(false);
  const [isRouteTransitioning, setIsRouteTransitioning] = useState(false);
  const [targetRoute, setTargetRoute] = useState<string | null>(null);
  const routeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const routeDelayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isRestrictedForEmployee =
    pathname.startsWith("/subscription") || pathname.startsWith("/brand");

  useEffect(() => {
    setIsRouteTransitioning(false);
    setTargetRoute(null);
    if (routeDelayTimerRef.current) {
      clearTimeout(routeDelayTimerRef.current);
      routeDelayTimerRef.current = null;
    }
    if (routeTimerRef.current) {
      clearTimeout(routeTimerRef.current);
      routeTimerRef.current = null;
    }
  }, [pathname]);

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
        if (nextUrl.pathname === window.location.pathname) return;
        if (!isBusinessDashboardRoute(nextUrl.pathname)) return;
        setTargetRoute(nextUrl.pathname);
        if (routeDelayTimerRef.current) clearTimeout(routeDelayTimerRef.current);
        if (routeTimerRef.current) clearTimeout(routeTimerRef.current);
        // Only show skeleton if route transition takes longer than 160ms (prefetched routes switch immediately)
        routeDelayTimerRef.current = setTimeout(() => setIsRouteTransitioning(true), 160);
        routeTimerRef.current = setTimeout(() => setIsRouteTransitioning(false), 1500);
      } catch {
        // Ignore malformed URLs
      }
    };
    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      if (routeDelayTimerRef.current) clearTimeout(routeDelayTimerRef.current);
      if (routeTimerRef.current) clearTimeout(routeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    teamService.getWorkspace().then((ws) => {
      if (active) {
        setIsTeamMember(Boolean(ws?.is_team_member));
        setWorkspaceLoaded(true);
      }
    }).catch(() => {
      if (active) setWorkspaceLoaded(true);
    });
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    if (workspaceLoaded && isTeamMember && isRestrictedForEmployee) {
      router.replace("/team");
    }
  }, [workspaceLoaded, isTeamMember, isRestrictedForEmployee, router]);

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      if (typeof window !== "undefined") {
        sessionStorage.setItem("auth_redirect_after", window.location.pathname + window.location.search);
      }
      router.replace("/login/user");
      return;
    }
    const normRole = normalizeRole(user.role);
    if (!normRole) {
      router.replace("/select-role");
      return;
    }
    if (normRole === "influencer") {
      router.replace(user.onboardingCompleted ? "/influencer" : "/onboarding/influencer");
    }
  }, [user, isLoading, router]);

  const normRole = normalizeRole(user?.role);

  // While checking auth or redirecting role-less / influencer users, do not mount business dashboard APIs
  if (isLoading) {
    return (
      <div className="portal-shell portal-business h-screen w-full flex flex-col items-center justify-center bg-[#090b14] text-white">
        <Loader2 className="w-8 h-8 animate-spin text-[#f0449b] mb-3" />
        <p className="text-sm text-slate-400">Verifying session...</p>
      </div>
    );
  }

  if (!user || !normRole || normRole === "influencer") {
    return (
      <div className="portal-shell portal-business h-screen w-full flex flex-col items-center justify-center bg-[#090b14] text-white">
        <Loader2 className="w-8 h-8 animate-spin text-[#f0449b] mb-3" />
        <p className="text-sm text-slate-400">{!user ? "Redirecting to login..." : "Redirecting to your workspace..."}</p>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="portal-shell portal-business h-[100dvh] flex overflow-hidden bg-[#071023]">
        <Sidebar />
        <div className="flex flex-col flex-1 w-0 min-w-0 overflow-hidden">
          <Navbar />
          <main
            data-lenis-prevent
            className="flex-1 relative overflow-y-auto overflow-x-hidden focus:outline-none custom-scrollbar overscroll-contain scroll-smooth"
          >
            <div className="py-3 min-[375px]:py-4 sm:py-6 min-[1920px]:py-8 pb-10 px-2.5 min-[375px]:px-4 min-[430px]:px-5 sm:px-6 lg:px-8 min-[1440px]:px-10 min-[1920px]:px-12 max-w-[1600px] min-[1440px]:max-w-[1760px] 2xl:max-w-[1920px] min-[1920px]:max-w-[2360px] mx-auto w-full min-w-0">
              <OnboardingProvider>
                {isRouteTransitioning || (isRestrictedForEmployee && (!workspaceLoaded || isTeamMember)) ? (
                  <DashboardSkeleton route={targetRoute || pathname} />
                ) : null}
                <div
                  className={
                    isRouteTransitioning || (isRestrictedForEmployee && (!workspaceLoaded || isTeamMember))
                      ? "hidden"
                      : undefined
                  }
                >
                  {isRestrictedForEmployee && (!workspaceLoaded || isTeamMember) ? null : children}
                </div>
              </OnboardingProvider>
            </div>
          </main>
        </div>

        {/* Automatic Onboarding Modals for Businessman (hidden for Employees) */}
        {!isTeamMember && (
          <>
            <AutomaticBrandKitModal />
            <AutomaticSocialConnectivityModal />
            <AutomaticPlansModal />
          </>
        )}
      </div>
    </SidebarProvider>
  );
}
