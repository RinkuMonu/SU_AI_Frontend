"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { CreatorStepper } from "./CreatorStepper";
import { Step1Welcome } from "./Step1Welcome";
import { Step2Profile } from "./Step2Profile";
import { Step3Niche } from "./Step3Niche";
import { Step4Social } from "./Step4Social";
import { Step5Goals } from "./Step5Goals";
import { Step6Review } from "./Step6Review";
import { Step7Success } from "./Step7Success";
import {
  CreatorOnboardingData,
  INITIAL_ONBOARDING_DATA,
} from "./types";
import { creatorOnboardingService } from "@/services/creator-onboarding.service";
import { useAuth } from "@/components/auth/AuthProvider";
import { normalizeRole } from "@/lib/role-routing";
import { Loader2, AlertCircle } from "lucide-react";

export const CreatorOnboardingContainer: React.FC = () => {
  const router = useRouter();
  const { user, isLoading: isAuthLoading, refreshUser } = useAuth();
  const userId = user?.id || (user as any)?._id || (user as any)?.userId;

  const [data, setData] = useState<CreatorOnboardingData>(INITIAL_ONBOARDING_DATA);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Authoritative initialization directly from backend
  useEffect(() => {
    let isMounted = true;

    async function initialize() {
      if (!user) {
        router.replace("/login/user");
        return;
      }
      const normRole = normalizeRole(user.role);
      if (!normRole) {
        router.replace("/select-role");
        return;
      }
      if (normRole === "businessman" || normRole === "admin") {
        router.replace("/dashboard");
        return;
      }
      try {
        const loaded = await creatorOnboardingService.loadOnboardingData(user);
        if (!isMounted) return;

        // If the backend confirms onboarding is ALREADY completed, route to Influencer Dashboard immediately
        if (loaded.isCompleted) {
          try {
            if (typeof window !== "undefined") {
              sessionStorage.setItem("dhandagrow_creator_login_snackbar", "1");
              localStorage.removeItem(`dhandagrow_creator_login_snackbar_dismissed_${userId || "default"}`);
            }
          } catch (_) {}
          router.replace("/influencer");
          return;
        }

        // New user starts at Screen 1; In-progress user resumes at their saved screen (1-6)
        setData(loaded);
        setIsInitializing(false);
      } catch (_) {
        if (isMounted) {
          setIsInitializing(false);
        }
      }
    }

    if (!isAuthLoading) {
      initialize();
    }

    return () => {
      isMounted = false;
    };
  }, [user, isAuthLoading, router]);

  // Form field update helper
  const handleUpdate = useCallback((partial: Partial<CreatorOnboardingData>) => {
    setData((prev) => {
      const next = { ...prev, ...partial };
      creatorOnboardingService.saveLocalDraft(next, userId);
      return next;
    });
  }, [userId]);

  // Navigate directly to previous step
  const handleGoToStep = useCallback((stepNumber: number) => {
    setSaveError(null);
    setData((prev) => {
      const next = { ...prev, step: stepNumber };
      creatorOnboardingService.saveLocalDraft(next, userId);
      return next;
    });
  }, [userId]);

  // Back button helper
  const handleBackStep = useCallback(() => {
    setSaveError(null);
    setData((prev) => {
      const prevStep = Math.max(prev.step - 1, 1);
      const next = { ...prev, step: prevStep };
      creatorOnboardingService.saveLocalDraft(next, userId);
      return next;
    });
  }, [userId]);

  // Step 1 -> Step 2
  const handleStep1Next = useCallback(async () => {
    if (isSaving) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      const nextStep = 2;
      setData((prev) => ({ ...prev, step: nextStep }));
      await creatorOnboardingService.saveProgressStep(nextStep, userId);
    } catch (_) {
      // Progress sync is best-effort for Step 1 welcome transition
    } finally {
      setIsSaving(false);
    }
  }, [isSaving, userId]);

  // Step 2 Profile -> Step 3
  const handleStep2Next = useCallback(async () => {
    if (isSaving) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      await creatorOnboardingService.saveProfileStep(data, userId);
      const nextStep = 3;
      setData((prev) => ({ ...prev, step: nextStep }));
      await creatorOnboardingService.saveProgressStep(nextStep, userId);
    } catch (err: any) {
      setSaveError(err?.message || "Failed to save profile details. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }, [data, isSaving, userId]);

  // Step 3 Niche -> Step 4
  const handleStep3Next = useCallback(async () => {
    if (isSaving) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      await creatorOnboardingService.saveNichesStep(data, userId);
      const nextStep = 4;
      setData((prev) => ({ ...prev, step: nextStep }));
      await creatorOnboardingService.saveProgressStep(nextStep, userId);
    } catch (err: any) {
      setSaveError(err?.message || "Failed to save niche preferences. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }, [data, isSaving, userId]);

  // Step 4 Social -> Step 5
  const handleStep4Next = useCallback(async () => {
    if (isSaving) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      await creatorOnboardingService.saveSocialAccountsStep(data, userId);
      const nextStep = 5;
      setData((prev) => ({ ...prev, step: nextStep }));
      await creatorOnboardingService.saveProgressStep(nextStep, userId);
    } catch (err: any) {
      setSaveError(err?.message || "Failed to save social platforms.");
    } finally {
      setIsSaving(false);
    }
  }, [data, isSaving, userId]);

  // Step 5 Goals -> Step 6
  const handleStep5Next = useCallback(async () => {
    if (isSaving) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      await creatorOnboardingService.saveGoalsStep(data, userId);
      const nextStep = 6;
      setData((prev) => ({ ...prev, step: nextStep }));
      await creatorOnboardingService.saveProgressStep(nextStep, userId);
    } catch (err: any) {
      setSaveError(err?.message || "Failed to save creator goals.");
    } finally {
      setIsSaving(false);
    }
  }, [data, isSaving, userId]);

  // Final review submission on Step 6
  const handleSubmitReview = async () => {
    setSaveError(null);
    const res = await creatorOnboardingService.completeOnboarding(data, userId);
    if (res.success) {
      try {
        if (typeof window !== "undefined") {
          sessionStorage.setItem("dhandagrow_creator_signup_snackbar", "1");
          localStorage.removeItem(`dhandagrow_creator_signup_snackbar_dismissed_${userId || "default"}`);
          localStorage.setItem(`dhandagrow_creator_login_snackbar_dismissed_${userId || "default"}`, "1");
        }
      } catch (_) {}
      // ONLY now upon verified backend completion, advance to Step 7 Celebration!
      setData((prev) => ({
        ...prev,
        step: 7,
        isCompleted: true,
        completedAt: new Date().toISOString(),
      }));
    }
  };

  const handleGoToDashboard = async () => {
    try {
      await refreshUser();
    } catch (_) {}
    try {
      if (typeof window !== "undefined") {
        sessionStorage.setItem("dhandagrow_creator_signup_snackbar", "1");
        localStorage.removeItem(`dhandagrow_creator_signup_snackbar_dismissed_${userId || "default"}`);
        localStorage.setItem(`dhandagrow_creator_login_snackbar_dismissed_${userId || "default"}`, "1");
      }
    } catch (_) {}
    router.replace("/influencer");
  };

  const currentStep = data.step;
  const containerRef = useRef<HTMLDivElement>(null);

  // Reset scroll to top on step transitions & notify Lenis immediately
  useEffect(() => {
    if (isAuthLoading || isInitializing) return;
    if (typeof window === "undefined") return;
    const lenis = (window as any).__lenis || (window as any).lenis;
    if (lenis) {
      if (typeof lenis.resize === "function") lenis.resize();
      if (typeof lenis.scrollTo === "function") {
        lenis.scrollTo(0, { immediate: true });
      }
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [currentStep, isAuthLoading, isInitializing]);

  // Keep Lenis scroll bounds accurate whenever step content resizes (e.g. toggling custom niche input)
  useEffect(() => {
    if (typeof window === "undefined" || !containerRef.current) return;
    const el = containerRef.current;
    const resizeLenis = () => {
      const lenis = (window as any).__lenis || (window as any).lenis;
      if (lenis && typeof lenis.resize === "function") {
        lenis.resize();
      }
    };
    resizeLenis();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => resizeLenis());
    observer.observe(el);
    return () => observer.disconnect();
  }, [currentStep, isAuthLoading, isInitializing]);

  if (isAuthLoading || isInitializing) {
    return (
      <div className="portal-shell portal-onboarding min-h-screen bg-slate-50 dark:bg-[#071023] flex items-center justify-center text-slate-900 dark:text-white">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#BE32FF]" />
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Loading Creator Onboarding...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="portal-shell portal-onboarding min-h-screen relative overflow-x-clip bg-slate-50 dark:bg-[#071023] text-slate-900 dark:text-white flex flex-col justify-between selection:bg-[#BE32FF] selection:text-white"
    >
      {currentStep === 1 ? (
        <>
          {/* Full-bleed Studio Hero Background matching reference */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
            <img
              src="/images/creator-onboarding-studio.jpg"
              alt=""
              aria-hidden="true"
              className="h-full w-full object-cover object-[75%_center] sm:object-right opacity-25 dark:opacity-90"
            />
            {/* Seamless gradient blend on the left & top/bottom for both light & dark modes */}
            <div className="absolute inset-0 bg-slate-50/75 dark:bg-[#071023]/70 sm:bg-transparent sm:dark:bg-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-50 via-slate-50/92 via-[46%] to-slate-50/15 dark:from-[#071023] dark:via-[#071023]/90 dark:via-[44%] dark:to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-b from-slate-50/80 via-transparent to-slate-50/75 dark:from-[#071023]/75 dark:via-transparent dark:to-[#071023]/70" />
          </div>
        </>
      ) : (
        <>
          {/* Background ambient gradient glow matching design */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-gradient-to-b from-[#6B21A8]/20 via-[#BE32FF]/10 to-transparent blur-[140px] pointer-events-none -z-10" />
          <div className="absolute bottom-0 right-1/4 w-[500px] h-[300px] bg-gradient-to-tl from-[#EC4899]/15 via-[#A855F7]/10 to-transparent blur-[120px] pointer-events-none -z-10" />
        </>
      )}

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-7xl px-4 sm:px-10 lg:px-14 py-4 sm:py-5 mx-auto flex-1 flex flex-col overflow-x-hidden">
        <div className="flex justify-end mb-2">
        </div>
        {/* Top Header & Horizontal Progress Tracker */}
        <CreatorStepper
          currentStep={currentStep}
          onBack={currentStep === 1 ? () => router.push("/select-role") : handleBackStep}
          onStepClick={(s) => {
            if (s < currentStep) {
              handleGoToStep(s);
            }
          }}
        />

        {/* Global Save Error Banner */}
        {saveError && (
          <div className="max-w-xl mx-auto w-full my-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span className="flex-1">{saveError}</span>
            <button
              type="button"
              onClick={() => setSaveError(null)}
              className="text-rose-400 hover:text-white text-xs font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* Step Component Content */}
        <main className={`relative z-20 flex-1 flex flex-col ${currentStep === 1 ? "justify-start pt-0 pb-10" : "justify-start pt-1 pb-14"}`}>
          {currentStep === 1 && (
            <Step1Welcome onNext={handleStep1Next} isSaving={isSaving} />
          )}

          {currentStep === 2 && (
            <Step2Profile
              fullName={data.fullName}
              username={data.username}
              profileImage={data.profileImage}
              bio={data.bio}
              location={data.location}
              gender={data.gender}
              isSaving={isSaving}
              onUpdate={handleUpdate}
              onNext={handleStep2Next}
              onBack={handleBackStep}
            />
          )}

          {currentStep === 3 && (
            <Step3Niche
              selectedNiches={data.niches}
              customNiche={data.customNiche}
              isSaving={isSaving}
              onUpdate={handleUpdate}
              onNext={handleStep3Next}
              onBack={handleBackStep}
            />
          )}

          {currentStep === 4 && (
            <Step4Social
              socialAccounts={data.socialAccounts}
              isSaving={isSaving}
              onUpdate={handleUpdate}
              onNext={handleStep4Next}
              onBack={handleBackStep}
            />
          )}

          {currentStep === 5 && (
            <Step5Goals
              selectedGoals={data.goals}
              isSaving={isSaving}
              onUpdate={handleUpdate}
              onNext={handleStep5Next}
              onBack={handleBackStep}
            />
          )}

          {currentStep === 6 && (
            <Step6Review
              data={data}
              onEditStep={handleGoToStep}
              onSubmit={handleSubmitReview}
              onBack={handleBackStep}
            />
          )}

          {currentStep === 7 && (
            <Step7Success
              creatorName={data.fullName}
              onGoToDashboard={handleGoToDashboard}
            />
          )}

          {/* Bottom-visible Save Error notice right below step content so it's never hidden above scroll */}
          {saveError && (
            <div className="max-w-2xl mx-auto w-full mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span className="flex-1">{saveError}</span>
              <button
                type="button"
                onClick={() => setSaveError(null)}
                className="text-rose-400 hover:text-white text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Subtle bottom decorative purple-pink wavy accent bar */}
      <div className="pointer-events-none h-1 w-full bg-gradient-to-r from-transparent via-[#BE32FF]/40 to-transparent opacity-60" />
    </div>
  );
};
