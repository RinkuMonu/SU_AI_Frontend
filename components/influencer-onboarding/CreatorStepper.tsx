"use client";

import React from "react";
import { ArrowLeft, Check, LogOut } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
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
  const steps = [1, 2, 3, 4, 5, 6, 7];

  return (
    <div className={`w-full ${currentStep === 1 ? "pb-0" : "pb-4"}`}>
      {/* Top Header Row matching Option / Reference */}
      <div className={`flex items-center justify-between ${currentStep === 1 ? "pb-1 mb-1" : "pb-4 mb-5"}`}>
        <div className="flex items-center gap-3">
          {currentStep >= 1 && currentStep <= 6 && onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label={currentStep === 1 ? "Go back to role selection" : "Go back to previous step"}
              title={currentStep === 1 ? "Back to Role Selection" : "Back"}
              className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 border border-white/15 hover:border-purple-400/50 text-slate-200 hover:text-white flex items-center justify-center transition-all duration-200 cursor-pointer hover:-translate-x-0.5 active:scale-95 shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <Logo size="default" variant="horizontal" theme="dark" />
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {currentStep === 1 ? (
            <span className="px-4 py-1.5 rounded-full text-xs font-medium uppercase tracking-wider bg-gradient-to-r from-[#6D28D9] to-[#9333EA] text-white border border-purple-400/30 shadow-[0_0_20px_rgba(147,51,234,0.35)]">
              Creator Onboarding
            </span>
          ) : currentStep <= 6 ? (
            <span className="text-xs sm:text-sm font-semibold text-slate-300">
              Step <span className="text-white font-bold">{currentStep}</span> of 7
            </span>
          ) : (
            <span className="px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              Account Ready
            </span>
          )}

          <button
            type="button"
            onClick={logout}
            className="group relative overflow-hidden flex items-center justify-center gap-2 px-5 sm:px-6 py-2 rounded-full bg-gradient-to-r from-slate-900/90 via-[#1f1235]/90 to-rose-950/75 hover:from-rose-600/30 hover:via-pink-600/25 hover:to-purple-600/30 backdrop-blur-md border border-rose-400/35 hover:border-rose-400/75 text-xs sm:text-sm font-medium tracking-wide text-slate-100 hover:text-white shadow-[0_4px_18px_rgba(244,63,94,0.18)] hover:shadow-[0_6px_26px_rgba(244,63,94,0.4)] transition-all duration-300 cursor-pointer whitespace-nowrap hover:scale-[1.03] active:scale-[0.98]"
            title="Log out and return to mobile login"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/15 to-transparent" />
            <span className="relative z-10 w-5 h-5 rounded-full bg-rose-500/20 border border-rose-400/30 flex items-center justify-center text-rose-300 group-hover:text-rose-200 group-hover:bg-rose-500/35 transition-colors">
              <LogOut className="w-3 h-3 shrink-0" />
            </span>
            <span className="relative z-10">Log Out</span>
          </button>
        </div>
      </div>

      {/* 7-Step Horizontal Stepper (shown for steps 2 to 6) */}
      {currentStep >= 2 && currentStep <= 6 && (
        <div className="relative max-w-xl mx-auto px-4 mb-6">
          {/* Background track */}
          <div className="absolute top-1/2 -translate-y-1/2 left-8 right-8 h-[2px] bg-white/10 -z-0" />

          {/* Active progress track */}
          <div
            className="absolute top-1/2 -translate-y-1/2 left-8 h-[2px] bg-gradient-to-r from-[#A855F7] to-[#EC4899] shadow-[0_0_12px_rgba(236,72,153,0.55)] transition-all duration-300 -z-0"
            style={{ width: `calc(${((currentStep - 1) / (steps.length - 1)) * 100}% * 0.85)` }}
          />

          {/* Circles */}
          <div className="flex items-center justify-between relative z-10">
            {steps.map((s) => {
              const isCompleted = s < currentStep;
              const isCurrent = s === currentStep;
              const isClickable = canNavigateToStep ? canNavigateToStep(s) : s < currentStep;

              return (
                <button
                  key={s}
                  type="button"
                  disabled={!isClickable}
                  onClick={() => onStepClick && isClickable && onStepClick(s)}
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-200 ${
                    isCurrent
                      ? "bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white shadow-[0_0_15px_rgba(236,72,153,0.6)] ring-2 ring-[#EC4899]/40 scale-110"
                      : isCompleted
                      ? "bg-gradient-to-r from-[#7C3AED] to-[#A855F7] text-white shadow-sm"
                      : "bg-[#0E1838] text-slate-400 border border-white/15"
                  } ${isClickable ? "cursor-pointer hover:scale-105" : "cursor-default"}`}
                >
                  {isCompleted ? (
                    <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                  ) : (
                    <span>{s}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
