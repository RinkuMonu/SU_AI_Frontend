"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import teamService from "@/services/team.service";
import { Sidebar } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";
import { OnboardingProvider } from "@/components/onboarding/OnboardingProvider";
import { Loader2 } from "lucide-react";
import { SidebarProvider } from "@/components/layout/SidebarContext";
import { AutomaticBrandKitModal } from "@/components/brand/AutomaticBrandKitModal";
import { AutomaticSocialConnectivityModal } from "@/components/social/AutomaticSocialConnectivityModal";
import { AutomaticPlansModal } from "@/components/plans/AutomaticPlansModal";
import { DashboardPageBanner } from "@/components/layout/DashboardPageBanner";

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
  const isRestrictedForEmployee =
    pathname.startsWith("/subscription") || pathname.startsWith("/brand");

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
    if (!isLoading && !user) {
      if (typeof window !== "undefined") {
        sessionStorage.setItem("auth_redirect_after", window.location.pathname + window.location.search);
      }
      router.replace("/login/user");
    }
  }, [user, isLoading, router]);

  // While checking auth, do not render dashboard content
  if (isLoading) {
    return (
      <div className="portal-shell portal-business h-screen w-full flex flex-col items-center justify-center bg-[#090b14] text-white">
        <Loader2 className="w-8 h-8 animate-spin text-[#f0449b] mb-3" />
        <p className="text-sm text-slate-400">Verifying session...</p>
      </div>
    );
  }

  // If not authenticated, block dashboard access completely and redirect
  if (!user) {
    return (
      <div className="portal-shell portal-business h-screen w-full flex flex-col items-center justify-center bg-[#090b14] text-white">
        <Loader2 className="w-8 h-8 animate-spin text-[#f0449b] mb-3" />
        <p className="text-sm text-slate-400">Redirecting to login...</p>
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
            <div className="py-4 sm:py-6 pb-10 px-3 min-[375px]:px-4 sm:px-6 lg:px-8 max-w-[1600px] 2xl:max-w-[1840px] min-[1920px]:max-w-[2160px] mx-auto w-full">
              <OnboardingProvider>
                <DashboardPageBanner />
                {isRestrictedForEmployee && (!workspaceLoaded || isTeamMember) ? (
                  <div className="min-h-[320px] flex flex-col items-center justify-center text-slate-400 gap-2">
                    <Loader2 className="w-6 h-6 animate-spin text-purple-400" />
                    <span className="text-xs">Checking workspace permissions...</span>
                  </div>
                ) : (
                  children
                )}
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
