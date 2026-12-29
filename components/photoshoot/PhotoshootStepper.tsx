"use client";

import React from "react";
import { Check, Upload, Wand2, Sparkles, MessageSquareText, Image as ImageIcon } from "lucide-react";

interface PhotoshootStepperProps {
  currentStep: 1 | 2 | 3 | 4 | 5;
  mode?: "avatar" | "product";
  onStepClick: (step: 1 | 2 | 3 | 4 | 5) => void;
  canNavigateToStep: (step: 1 | 2 | 3 | 4 | 5) => boolean;
}

export const PhotoshootStepper: React.FC<PhotoshootStepperProps> = ({
  currentStep,
  mode = "avatar",
  onStepClick,
  canNavigateToStep,
}) => {
  const steps = [
    { step: 1 as const, title: "Upload Product", shortTitle: "Upload", icon: Upload },
    { step: 2 as const, title: "AI Enhancement", shortTitle: "Enhance", icon: Wand2 },
    { 
      step: 3 as const, 
      title: mode === "avatar" ? "Model & Style" : "Choose Style", 
      shortTitle: mode === "avatar" ? "Model" : "Style", 
      icon: Sparkles 
    },
    { step: 4 as const, title: "Instructions", shortTitle: "Prompt", icon: MessageSquareText },
    { step: 5 as const, title: "Final Photos", shortTitle: "Photos", icon: ImageIcon },
  ];

  const progressPercent = ((currentStep - 1) / (steps.length - 1)) * 100;

  return (
    <div 
      className="w-full bg-white dark:bg-[#071023] border border-slate-200 dark:border-[#232738] rounded-3xl px-3 sm:px-6 md:px-10 py-4 sm:py-5 shadow-xl mb-6 relative animate-in fade-in slide-in-from-top-2 duration-500 hover:border-purple-300 dark:hover:border-[#2e3450] hover:shadow-[0_0_30px_rgba(139,92,246,0.08)] transition-all duration-500"
    >
      <div className="relative max-w-4xl mx-auto">
        {/* Continuous inactive track behind circles */}
        <div className="absolute top-[20px] sm:top-[22px] left-5 sm:left-8 md:left-12 right-5 sm:right-8 md:right-12 h-[2px] bg-slate-200 dark:bg-white/10 z-0" />
        
        {/* Active glowing progress track — smooth width transition on step change */}
        <div 
          style={{ 
            width: `calc(${progressPercent}% * 0.88)`,
            background: "linear-gradient(90deg, #7c3aed 0%, #8b5cf6 100%)" 
          }}
          className="absolute top-[20px] sm:top-[22px] left-5 sm:left-8 md:left-12 h-[2px] shadow-[0_0_12px_rgba(139,92,246,0.55)] transition-all duration-700 ease-out z-0"
        />

        {/* Steps */}
        <div className="grid grid-cols-5 gap-1 sm:gap-2 relative z-10">
          {steps.map((s, idx) => {
            const isCompleted = s.step < currentStep;
            const isCurrent = s.step === currentStep;
            const isClickable = canNavigateToStep(s.step);
            const IconComponent = s.icon;

            return (
              <button
                key={s.step}
                type="button"
                disabled={!isClickable}
                onClick={() => onStepClick(s.step)}
                style={{ animationDelay: `${idx * 80}ms` }}
                className={`flex flex-col items-center group transition-all duration-300 focus:outline-none animate-in fade-in slide-in-from-bottom-2 min-w-0 ${
                  isClickable ? "cursor-pointer" : "cursor-not-allowed opacity-60"
                }`}
              >
                {/* Step Circle */}
                <div
                  style={isCurrent ? { backgroundColor: "#8b5cf6", color: "#ffffff" } : undefined}
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center font-normal text-xs transition-all duration-300 z-10 relative ${
                    isCurrent
                      ? "!text-white [&>svg]:!text-white border border-purple-500 shadow-[0_4px_16px_rgba(147,51,234,0.35)] ring-4 ring-purple-500/20 scale-110"
                      : isCompleted
                      ? "bg-purple-100 text-purple-700 border border-purple-300 shadow-sm dark:bg-purple-950/60 dark:text-purple-200 dark:border-[#8b5cf6]/50 group-hover:scale-110 group-hover:shadow-[0_0_18px_rgba(139,92,246,0.4)] group-hover:border-[#8b5cf6]/80"
                      : "bg-purple-100/70 text-purple-700 border border-purple-300 dark:bg-indigo-950/50 dark:text-slate-300 dark:border-[#26314c]/70 group-hover:border-purple-500 group-hover:text-purple-800 dark:group-hover:border-purple-500/50 dark:group-hover:text-purple-300 group-hover:scale-108 group-hover:shadow-[0_0_12px_rgba(139,92,246,0.25)]"
                  }`}
                >
                  {/* Ripple ring for active step */}
                  {isCurrent && (
                    <span className="absolute inset-0 rounded-full border-2 border-[#8b5cf6]/40 animate-ping" style={{ animationDuration: "2s" }} />
                  )}
                  {isCompleted ? (
                    <Check className="w-4 h-4 text-purple-700 dark:text-purple-200 stroke-[3] transition-transform duration-300 group-hover:scale-110" />
                  ) : (
                    <IconComponent
                      color={isCurrent ? "#ffffff" : "currentColor"}
                      strokeWidth={isCurrent ? 2.25 : 2}
                      className={`relative z-10 w-4 h-4 sm:w-[18px] sm:h-[18px] transition-transform duration-300 ${isCurrent ? "" : "group-hover:scale-115 group-hover:rotate-6"}`}
                    />
                  )}
                </div>

                {/* Step Title */}
                <div className="mt-2 text-center w-full px-0.5">
                  <span
                    className={`text-[10px] sm:text-[11px] md:text-xs leading-tight block transition-all duration-300 ${
                      isCurrent
                        ? "text-purple-700 dark:text-white font-medium"
                        : isCompleted
                        ? "text-slate-600 dark:text-slate-300 font-normal group-hover:text-purple-700 dark:group-hover:text-white"
                        : "text-slate-500 dark:text-slate-400 font-normal group-hover:text-purple-700 dark:group-hover:text-slate-200"
                    }`}
                  >
                    <span className="hidden lg:inline">{s.step}. {s.title}</span>
                    <span className="inline lg:hidden">{s.step}. {s.shortTitle}</span>
                  </span>
                  {/* Active indicator dot */}
                  {isCurrent && (
                    <span className="mt-1 mx-auto block w-1.5 h-1.5 rounded-full bg-[#8b5cf6] shadow-[0_0_6px_rgba(139,92,246,0.9)] animate-pulse" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
