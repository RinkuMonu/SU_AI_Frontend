"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Loader2,
  AlertCircle,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { authService } from "@/services/auth.service";
import {
  normalizeRole,
  getDashboardRouteForRole,
} from "@/lib/role-routing";
import { creatorOnboardingService } from "@/services/creator-onboarding.service";
import { SiteThemeToggle } from "@/components/theme/SiteThemeToggle";

type SelectedRole = "businessman" | "influencer" | null;

// Storefront Icon matching reference
const StoreIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
    <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
    <path d="M2 7h20" />
    <path d="M9 12a3 3 0 0 1-6 0" />
    <path d="M15 12a3 3 0 0 1-6 0" />
    <path d="M21 12a3 3 0 0 1-6 0" />
  </svg>
);

// Creator viewfinder smile icon matching reference
const CreatorIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className}>
    <path
      d="M5 8.5V6a1 1 0 0 1 1-1h2.5"
      stroke="#F0449B"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M15.5 5H18a1 1 0 0 1 1 1v2.5"
      stroke="#FC9A5D"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M19 15.5V18a1 1 0 0 1-1 1h-2.5"
      stroke="#BE32FF"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M8.5 19H6a1 1 0 0 1-1-1v-2.5"
      stroke="#F0449B"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle
      cx="12"
      cy="12"
      r="4.8"
      fill="#F0449B"
      fillOpacity="0.2"
      stroke="#F0449B"
      strokeWidth="1.5"
    />
    <circle cx="10.4" cy="10.8" r="0.75" fill="#FFFFFF" />
    <circle cx="13.6" cy="10.8" r="0.75" fill="#FFFFFF" />
    <path
      d="M10 13.2c.5.8 1.3 1.2 2 1.2s1.5-.4 2-1.2"
      stroke="#FFFFFF"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </svg>
);

interface RoleOption {
  id: "businessman" | "influencer";
  title: string;
  badge: string;
  badgeStyle: string;
  description: string;
  features: string[];
  icon: React.ElementType;
  iconBoxStyle: string;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    id: "businessman",
    title: "Business / Businessman",
    badge: "Merchant",
    badgeStyle: "bg-pink-100 text-pink-700 border border-pink-300 [.dark_&]:bg-[#701a75]/40 [.dark_&]:text-[#f472b6] [.dark_&]:border-[#f472b6]/30",
    description:
      "For shop owners, companies and D2C brands looking to automate marketing, publish multi-platform ads, manage customer reviews, and boost sales.",
    features: [
      "Business identity, brand kit & logo",
      "Local area & target demographics",
      "AI ad generator & multi-channel posts",
    ],
    icon: StoreIcon,
    iconBoxStyle: "bg-pink-100 border border-pink-300 text-pink-700 [.dark_&]:bg-white/5 [.dark_&]:border-white/10 [.dark_&]:text-white/90",
  },
  {
    id: "influencer",
    title: "Influencer / Creator",
    badge: "Influencer",
    badgeStyle: "bg-purple-100 text-purple-700 border border-purple-300 [.dark_&]:bg-[#4c1d95]/40 [.dark_&]:text-[#c084fc] [.dark_&]:border-[#c084fc]/30",
    description:
      "For content creators, public figures and social influencers looking to grow follower reach, collaborate with top brands and monetize sponsorships.",
    features: [
      "Brand collaboration & sponsorship media kit",
      "Viral reel scripts & trending audio hooks",
      "Multi-platform audience analytics & growth",
    ],
    icon: CreatorIcon,
    iconBoxStyle: "bg-purple-100 border border-purple-300 text-purple-700 [.dark_&]:bg-purple-950/60 [.dark_&]:border-purple-500/20 [.dark_&]:text-purple-300",
  },
];

export default function SelectRolePage() {
  const router = useRouter();
  const { user, isLoading, updateUser, logout } = useAuth();

  const [selectedRole, setSelectedRole] = useState<SelectedRole>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Protection: direct unauthenticated visitors to login first
  useEffect(() => {
    if (!isLoading && !user) {
      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
      if (!token) {
        router.replace("/login/user");
      }
    }
  }, [user, isLoading, router]);

  // Pre-select current role if already set, or check stored preference, without forcing redirect away
  useEffect(() => {
    if (user && user.role) {
      const norm = normalizeRole(user.role);
      if (norm === "businessman" || norm === "influencer") {
        setSelectedRole(norm);
      }
    } else if (typeof window !== "undefined") {
      const searchParams = new URLSearchParams(window.location.search);
      const queryRole = searchParams.get("role") || sessionStorage.getItem("selected_role") || localStorage.getItem("selected_role");
      const norm = normalizeRole(queryRole);
      if (norm === "businessman" || norm === "influencer") {
        setSelectedRole(norm);
      }
    }
  }, [user]);

  const handleCardClick = (roleId: "businessman" | "influencer") => {
    setSelectedRole(roleId);
    if (errorMessage) setErrorMessage(null);
  };

  const handleKeyDown = (
    e: React.KeyboardEvent,
    roleId: "businessman" | "influencer"
  ) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleCardClick(roleId);
    }
  };

  const handleContinue = async () => {
    if (!selectedRole || isSubmitting) return;

    // Protection: Unauthenticated visitors must login first
    if (!user) {
      if (typeof window !== "undefined") {
        sessionStorage.setItem("selected_role", selectedRole);
        localStorage.setItem("selected_role", selectedRole);
      }
      router.replace("/login/user");
      return;
    }

    const isCompleted = Boolean(
      user?.onboardingCompleted === true ||
      (user as any)?.onboarding_completed === true ||
      (user as any)?.is_completed === true ||
      (user as any)?.businessName ||
      (user as any)?.business_name ||
      (user as any)?.onboarding_status === "completed"
    );

    // Authenticated user selecting/updating their role
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const updatedUser = await authService.selectRole(selectedRole);
      if (updatedUser) {
        updateUser(updatedUser);
      }
      if (typeof window !== "undefined") {
        sessionStorage.setItem("selected_role", selectedRole);
        localStorage.setItem("selected_role", selectedRole);
        sessionStorage.setItem("signup_role", selectedRole);
        sessionStorage.removeItem("onboarding_step");
        sessionStorage.removeItem("show_onboarding_plan");
      }
      const authoritativeRole = updatedUser?.role || selectedRole;
      if (authoritativeRole === "businessman") {
        if (isCompleted || updatedUser?.businessName || (user as any)?.businessName) {
          router.replace(getDashboardRouteForRole(authoritativeRole));
        } else {
          router.replace("/onboarding");
        }
      } else if (authoritativeRole === "influencer") {
        // Clear any stale local flags so creator always sees authoritative state
        if (typeof window !== "undefined") {
          localStorage.removeItem("creator_onboarding_completed");
        }
        try {
          const onbStatus = await creatorOnboardingService.getInfluencerOnboardingStatus();
          if (onbStatus.isCompleted) {
            try {
              if (typeof window !== "undefined") {
                sessionStorage.setItem("dhandagrow_creator_login_snackbar", "1");
                localStorage.removeItem(`dhandagrow_creator_login_snackbar_dismissed_${updatedUser?.id || (user as any)?.id || "default"}`);
              }
            } catch (_) {}
            router.replace("/influencer");
          } else {
            creatorOnboardingService.clearLocalDraft(updatedUser?.id || (user as any)?.id);
            router.replace("/onboarding/influencer");
          }
        } catch (statusErr) {
          console.warn("Could not check influencer onboarding status, routing to onboarding:", statusErr);
          creatorOnboardingService.clearLocalDraft(updatedUser?.id || (user as any)?.id);
          router.replace("/onboarding/influencer");
        }
      } else {
        router.replace(getDashboardRouteForRole(authoritativeRole));
      }
    } catch (err: any) {
      setIsSubmitting(false);
      const msg = err?.message || err?.response?.data?.detail || "Failed to save your selected role to the server. Please try again.";
      setErrorMessage(typeof msg === "string" ? msg : JSON.stringify(msg));
    }
  };

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 2) {
      router.back();
    } else if (user && user.role) {
      router.push(getDashboardRouteForRole(user.role));
    } else {
      router.push("/");
    }
  };

  const hasToken = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
  if (isLoading && !hasToken && !user) {
    return (
      <div className="portal-shell portal-auth min-h-screen flex items-center justify-center bg-[#090A15] text-white">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-brand-purple" />
          <p className="text-sm text-text-muted">Loading your session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="portal-shell portal-auth h-[100dvh] overflow-x-hidden overflow-y-auto relative bg-[#090A15] text-white flex flex-col justify-between selection:bg-brand-purple selection:text-white">
      {/* Background radial gradient glow effects matching the reference design */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-[#6B21A8]/25 via-[#BE32FF]/10 to-transparent blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-0 right-1/4 w-[450px] h-[300px] bg-gradient-to-tl from-[#F0449B]/15 via-[#FC9A5D]/10 to-transparent blur-[100px] pointer-events-none -z-10" />

      {/* Main Content Container */}
      <main className="w-full max-w-5xl lg:max-w-6xl mx-auto px-4 sm:px-8 pt-4 pb-8 sm:py-6 flex-1 flex flex-col justify-between">
        {/* Top Header Bar - Clean navigation, no sign in / sign up buttons */}
        <header className="flex items-center justify-between mb-2 sm:mb-4 shrink-0">
          <button
            type="button"
            onClick={handleBack}
            className="w-11 h-11 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 active:scale-95 flex items-center justify-center text-white/80 hover:text-white transition-all focus:outline-none focus:ring-2 focus:ring-brand-purple/50 cursor-pointer"
            aria-label="Go back"
            title="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <SiteThemeToggle />
            {user && !user.id?.startsWith("user_") && (
              <>
                <span className="text-xs text-text-muted hidden sm:inline">
                  Signed in as{" "}
                  <span className="text-white font-medium">
                    {user.name || user.phone || "User"}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="text-xs text-text-muted hover:text-red-400 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-red-500/10 border border-white/10 transition-colors cursor-pointer"
                  title="Switch Account"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </>
            )}
          </div>
        </header>

        {/* Title and Subtitle */}
        <div className="mb-4 sm:mb-6 space-y-1.5 shrink-0">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white leading-tight">
            How will you use{" "}
            <span className="bg-gradient-to-r from-[#BE32FF] via-[#F0449B] to-[#FC9A5D] bg-clip-text text-transparent">
              DhandhaGrow AI?
            </span>
          </h1>
          <p className="text-xs sm:text-sm md:text-base text-slate-300/80 leading-relaxed max-w-xl">
            We will customize your onboarding stepper and features accordingly.
          </p>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-sm flex items-start gap-3 animate-in fade-in"
          >
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-medium text-red-200">Unable to save role</p>
              <p className="mt-0.5 text-xs text-red-300/90">{errorMessage}</p>
            </div>
          </div>
        )}

        {/* Role Cards Grid: 2 columns on desktop with generous gap & no empty blank space */}
        <div
          role="radiogroup"
          aria-label="How will you use DhandhaGrow AI?"
          className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 lg:gap-10 my-auto items-stretch"
        >
          {ROLE_OPTIONS.map((option) => {
            const isSelected = selectedRole === option.id;
            const IconComponent = option.icon;

            return (
              <div
                key={option.id}
                role="radio"
                aria-checked={isSelected}
                tabIndex={0}
                onClick={() => handleCardClick(option.id)}
                onKeyDown={(e) => handleKeyDown(e, option.id)}
                className={`group relative rounded-2xl cursor-pointer transition-all duration-300 flex flex-col h-full focus:outline-none focus:ring-2 focus:ring-brand-purple ${isSelected
                    ? "p-[1.8px] bg-gradient-to-r from-[#BE32FF] via-[#F0449B] to-[#FC9A5D] shadow-[0_0_35px_rgba(190,50,255,0.32)] scale-[1.01]"
                    : "border border-white/10 hover:border-white/20 bg-[#0E1022]/90 hover:bg-[#12152c] hover:scale-[1.005]"
                  }`}
              >
                {/* Inner Card Body */}
                <div
                  className={`h-full flex-1 rounded-[15px] p-4 sm:p-6 flex flex-col justify-between transition-colors ${isSelected ? "bg-[#111327]" : "bg-transparent"
                    }`}
                >
                  <div className="space-y-2.5 sm:space-y-3">
                    {/* Top Row: Icon + Title + Pill Badge */}
                    <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3">
                      <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                        <div
                          className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${option.iconBoxStyle}`}
                        >
                          {option.id === "businessman" ? (
                            <StoreIcon className="w-5 h-5 sm:w-6 sm:h-6" />
                          ) : (
                            <CreatorIcon className="w-5 h-5 sm:w-6 sm:h-6" />
                          )}
                        </div>
                        <h2 className="text-base sm:text-lg font-bold text-white tracking-tight leading-snug">
                          {option.title}
                        </h2>
                      </div>

                      {/* Role Pill Badge */}
                      <span
                        className={`text-[11px] sm:text-xs font-medium px-2.5 sm:px-3 py-1 rounded-full shrink-0 ${option.badgeStyle}`}
                      >
                        {option.badge}
                      </span>
                    </div>

                    {/* Role Description */}
                    <p className="text-xs sm:text-sm text-slate-300/85 leading-relaxed">
                      {option.description}
                    </p>

                    {/* Green Bullet Points */}
                    <ul className="space-y-1.5 pt-1">
                      {option.features.map((feature, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200"
                        >
                          <span className="w-2 h-2 rounded-full bg-[#10b981] shrink-0 mt-1.5 shadow-[0_0_8px_#10b981]" />
                          <span className="leading-snug">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Selection Indicator Footer */}
                  <div className="pt-3 mt-2 flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      {isSelected ? "Role Selected" : "Click to select"}
                    </span>
                    <div
                      className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${isSelected
                          ? "bg-gradient-to-r from-[#BE32FF] to-[#F0449B] border-transparent text-white"
                          : "border-white/20 group-hover:border-white/40"
                        }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Continue Button */}
        <div className="w-full flex flex-col items-center mt-6 sm:mt-8 pb-4 sm:pb-2">
          <button
            type="button"
            onClick={handleContinue}
            disabled={!selectedRole || isSubmitting}
            className={`w-full sm:max-w-md h-12 sm:h-13 rounded-full font-semibold text-base flex items-center justify-center gap-2.5 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-brand-purple/40 ${!selectedRole || isSubmitting
              ? "bg-gradient-to-r from-purple-900/40 via-pink-900/30 to-orange-950/40 text-white/40 cursor-not-allowed border border-white/5"
              : "bg-gradient-to-r from-[#7d36fa] via-[#be32ff] via-[#f0449b] to-[#fc9a5d] shadow-lg shadow-[#be32ff]/25 text-white shadow-[0_0_30px_rgba(236,72,153,0.4)] hover:shadow-[0_0_40px_rgba(236,72,153,0.6)] hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
              }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Saving your role...</span>
              </>
            ) : (
              <>
                <span>Continue</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>

          {!selectedRole && (
            <p className="text-xs text-text-muted mt-3">
              Please choose a role above to proceed to your dashboard.
            </p>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="hidden">
        DhandhaGrow AI &copy; {new Date().getFullYear()} &bull; Onboarding Stepper
      </footer>
    </div>
  );
}
