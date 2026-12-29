"use client";

import React from "react";
import { ArrowLeft, Check, LogOut } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { SiteThemeToggle, useSiteTheme } from "@/components/theme/SiteThemeToggle";
import { Logo } from "@/components/ui/Logo";

interface CreatorStepperProps {
  currentStep: number; // 1 to 7
  onStepClick?: (step: number) => void;
  canNavigateToStep?: (step: number) => boolean;
  onBack?: () => void;
}

export const CreatorStepper: React.FC<CreatorStepperProps> = ({
  currentStep,
  onStepClick,
  canNavigateToStep,
  onBack,
}) => {
  const { logout } = useAuth();
  const { siteDark } = useSiteTheme();
  const steps = [1, 2, 3, 4, 5, 6, 7];

  return (
    <div className={`relative z-30 w-full ${currentStep === 1 ? "pb-0" : "pb-4"}`}>
      {/* Top Header Row matching Option / Reference */}
      <div className={`relative z-30 flex items-center justify-between gap-2 ${currentStep === 1 ? "pb-1 mb-1" : "pb-3 mb-4"}`}>
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label={currentStep === 1 ? "Go back to role selection" : "Go back to previous step"}
              title={currentStep === 1 ? "Back to Role Selection" : "Back"}
              className="relative z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/85 dark:bg-white/5 hover:bg-white dark:hover:bg-white/15 border border-slate-300/90 dark:border-white/15 hover:border-purple-500/50 text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-all duration-200 cursor-pointer hover:-translate-x-0.5 active:scale-95 shrink-0 shadow-xs dark:shadow-none"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <Logo size="default" variant="horizontal" theme={siteDark ? "dark" : "light"} />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {currentStep === 1 ? (
            <span className="hidden sm:inline-flex px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-[10px] sm:text-xs font-medium uppercase tracking-wider bg-gradient-to-r from-[#6D28D9] to-[#9333EA] !text-white border border-purple-400/30 whitespace-nowrap shadow-sm">
              Creator Onboarding
            </span>
          ) : currentStep <= 6 ? (
            <span className="px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-white/85 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[11px] sm:text-sm font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
              Step <span className="text-slate-900 dark:text-white font-semibold">{currentStep}</span> of 7
            </span>
          ) : (
            <span className="px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-medium uppercase tracking-wider bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 dark:border-emerald-500/40 whitespace-nowrap">
              Account Ready
            </span>
          )}

          <button
            type="button"
            onClick={logout}
            className="group relative overflow-hidden flex items-center justify-center gap-2 px-2.5 sm:px-6 py-1.5 sm:py-2 rounded-full bg-white/90 dark:bg-gradient-to-r dark:from-slate-900/90 dark:via-[#1f1235]/90 dark:to-rose-950/75 hover:bg-rose-50 dark:hover:from-rose-600/30 dark:hover:via-pink-600/25 dark:hover:to-purple-600/30 backdrop-blur-md border border-rose-300 dark:border-rose-400/35 hover:border-rose-400 dark:hover:border-rose-400/75 text-xs sm:text-sm font-medium tracking-wide text-rose-700 dark:text-slate-100 hover:text-rose-800 dark:hover:text-white transition-all duration-300 cursor-pointer whitespace-nowrap hover:scale-[1.03] active:scale-[0.98] shadow-xs dark:shadow-none"
            title="Log out and return to mobile login"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/15 to-transparent" />
            <span className="relative z-10 w-5 h-5 rounded-full bg-rose-500/15 dark:bg-rose-500/20 border border-rose-400/40 dark:border-rose-400/30 flex items-center justify-center text-rose-600 dark:text-rose-300 group-hover:text-rose-700 dark:group-hover:text-rose-200 group-hover:bg-rose-500/25 dark:group-hover:bg-rose-500/35 transition-colors">
              <LogOut className="w-3 h-3 shrink-0" />
            </span>
            <span className="relative z-10 hidden sm:inline">Log Out</span>
          </button>
          <SiteThemeToggle />
        </div>
      </div>

      {/* 7-Step Horizontal Stepper (shown for steps 2 to 6) */}
      {currentStep >= 2 && currentStep <= 6 && (
        <div className="relative z-20 max-w-2xl mx-auto mb-5 px-5 py-3 rounded-2xl bg-white/90 dark:bg-[#0B132B]/75 backdrop-blur-xl border border-slate-200 dark:border-white/10 shadow-lg dark:shadow-xl">
          <div className="relative">
            {/* Background track */}
            <div className="pointer-events-none absolute top-4 left-5 right-5 h-[2px] bg-slate-200 dark:bg-white/10 rounded-full -z-0" />

            {/* Active progress track */}
            <div
              className="pointer-events-none absolute top-4 left-5 h-[2px] rounded-full transition-all duration-500 -z-0"
              style={{
                width: `calc(${((currentStep - 1) / (steps.length - 1)) * 100}% * 0.9)`,
                background: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)",
              }}
            />

            {/* Step Nodes + Labels */}
            <div className="flex items-start justify-between relative z-10">
              {[
                { num: 1, label: "Intro" },
                { num: 2, label: "Profile" },
                { num: 3, label: "Niche" },
                { num: 4, label: "Socials" },
                { num: 5, label: "Goals" },
                { num: 6, label: "Review" },
                { num: 7, label: "Ready" },
              ].map(({ num: s, label }) => {
                const isCompleted = s < currentStep;
                const isCurrent = s === currentStep;
                const isClickable = canNavigateToStep ? canNavigateToStep(s) : s < currentStep;

                return (
                  <div key={s} className="flex flex-col items-center gap-1.5 min-w-[36px] sm:min-w-[52px]">
                    <button
                      type="button"
                      disabled={!isClickable}
                      onClick={() => onStepClick && isClickable && onStepClick(s)}
                      className={`relative w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-all duration-300 ${
                        isCurrent
                          ? "bg-gradient-to-r from-[#A855F7] via-[#EC4899] to-[#FC9A5D] text-white ring-4 ring-[#EC4899]/20 scale-110"
                          : isCompleted
                          ? "bg-gradient-to-r from-[#7C3AED] to-[#A855F7] text-white shadow-sm"
                          : "bg-[#0E1838] text-slate-400 border border-white/15"
                      } ${isClickable ? "cursor-pointer hover:scale-105 hover:border-purple-400/50" : "cursor-default"}`}
                    >
                      {isCurrent && (
                        <span className="pointer-events-none absolute inset-0 rounded-full border border-white/40 animate-ping opacity-25" />
                      )}
                      {isCompleted ? (
                        <Check className="w-3.5 h-3.5 text-white stroke-[2.5]" />
                      ) : (
                        <span>{s}</span>
                      )}
                    </button>
                    <span
                      className={`hidden sm:block text-[10px] font-medium tracking-wide transition-colors ${
                        isCurrent
                          ? "text-pink-300"
                          : isCompleted
                          ? "text-purple-300/90"
                          : "text-slate-500"
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
