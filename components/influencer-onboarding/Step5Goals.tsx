"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Handshake,
  TrendingUp,
  Zap,
  PlaySquare,
  Check,
  Sparkles,
  Loader2,
  X,
} from "lucide-react";

interface Step5GoalsProps {
  selectedGoals: string[];
  isSaving?: boolean;
  onUpdate: (fields: { goals: string[] }) => void;
  onNext: () => void;
  onBack: () => void;
}

interface GoalOption {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}

const GOAL_OPTIONS: GoalOption[] = [
  {
    id: "Get Brand Collaborations",
    title: "Get Brand Collaborations",
    subtitle: "Work with brands & run campaigns",
    icon: Handshake,
  },
  {
    id: "Grow My Audience",
    title: "Grow My Audience",
    subtitle: "Increase reach & engagement",
    icon: TrendingUp,
  },
  {
    id: "Monetize My Content",
    title: "Monetize My Content",
    subtitle: "Earn through brand deals",
    icon: Zap,
  },
  {
    id: "Create AI-Powered Content",
    title: "Create AI-Powered Content",
    subtitle: "Create reels, posts & ads with AI",
    icon: PlaySquare,
  },
];

export const Step5Goals: React.FC<Step5GoalsProps> = ({
  selectedGoals,
  isSaving = false,
  onUpdate,
  onNext,
  onBack,
}) => {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const toggleGoal = (id: string) => {
    setErrorMsg(null);
    let next: string[];
    if (selectedGoals.includes(id)) {
      if (selectedGoals.length === 1) {
        setErrorMsg("Please select at least one primary goal to continue.");
        return;
      }
      next = selectedGoals.filter((g) => g !== id);
    } else {
      next = [...selectedGoals, id];
    }
    onUpdate({ goals: next });
  };

  const handleContinue = () => {
    if (selectedGoals.length === 0) {
      setErrorMsg("Please choose at least one goal.");
      return;
    }
    setErrorMsg(null);
    onNext();
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 py-2 pb-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-400/25 text-[11px] font-normal uppercase tracking-wider text-purple-300">
          <Sparkles className="w-3 h-3 text-pink-400" /> Creator Objectives
        </span>
        <h2 className="text-2xl sm:text-3xl font-normal text-white tracking-tight">
          Your Goals on{" "}
          <span
            style={{ backgroundImage: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
            className="inline-block bg-clip-text text-transparent"
          >
            DhandaGrow
          </span>
        </h2>
        <p className="text-xs sm:text-sm font-normal text-slate-400">
          Tell us what you want to achieve as a creator. (Select all that apply)
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-normal text-center">
          {errorMsg}
        </div>
      )}

      {/* 2x2 Grid of Goals */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5">
        {GOAL_OPTIONS.map((item) => {
          const isSelected = selectedGoals.includes(item.id);
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleGoal(item.id)}
              className={`relative overflow-hidden flex flex-col items-center justify-center min-h-[136px] sm:min-h-[184px] p-4 sm:p-7 rounded-2xl border backdrop-blur-xl transition-all duration-300 text-center group cursor-pointer hover:-translate-y-1 ${
                isSelected
                  ? "bg-gradient-to-br from-[#161b3d] via-[#0e1533] to-[#1a1030] border-purple-400/70"
                  : "bg-gradient-to-br from-[#101836]/90 via-[#0B132B]/90 to-[#090f24]/95 hover:from-[#141f45] hover:to-[#0d1633] border-white/10 hover:border-purple-400/35"
              }`}
            >
              {/* Top Brand Hairline */}
              <div
                className={`absolute inset-x-0 top-0 h-[2px] transition-opacity duration-300 ${
                  isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-60"
                }`}
                style={{ background: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
              />

              {/* Soft inner ambient corner tint for selected card */}
              {isSelected && (
                <div className="pointer-events-none absolute -top-10 -right-10 w-28 h-28 rounded-full bg-purple-500/15 blur-2xl" />
              )}

              {/* Checkmark Badge */}
              <div
                className={`absolute top-3.5 right-3.5 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200 ${
                  isSelected
                    ? "bg-gradient-to-r from-[#7d36fa] via-[#be32ff] to-[#f0449b] text-white scale-100"
                    : "border border-white/15 bg-white/[0.03] text-transparent scale-90 group-hover:border-white/30"
                }`}
              >
                <Check className="w-3.5 h-3.5 stroke-[2.2]" />
              </div>

              {/* Icon */}
              <div
                className={`relative z-10 w-14 h-14 rounded-2xl flex items-center justify-center mb-3.5 transition-all duration-300 group-hover:scale-105 ${
                  isSelected
                    ? "bg-gradient-to-br from-[#7d36fa] via-[#be32ff] to-[#f0449b] text-white"
                    : "bg-[#121e46] border border-white/10 text-slate-300 group-hover:text-white group-hover:border-purple-400/30"
                }`}
              >
                <Icon className="w-6 h-6" />
              </div>

              {/* Title & Subtitle */}
              <h3 className="relative z-10 text-sm sm:text-base font-normal text-white mb-1 tracking-tight">
                {item.title}
              </h3>
              <p className="relative z-10 text-xs font-normal text-slate-400 group-hover:text-slate-300 transition-colors">
                {item.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected Goals Preview Strip */}
      <div className="flex flex-wrap items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#0B132B]/70 border border-white/10 text-xs font-normal">
        <span className="text-slate-400 font-normal">
          Selected ({selectedGoals.length}):
        </span>
        {selectedGoals.map((goal) => (
          <span
            key={goal}
            className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full bg-purple-500/15 border border-purple-400/35 text-purple-200 font-normal"
          >
            <span>{goal}</span>
            <button
              type="button"
              onClick={() => toggleGoal(goal)}
              aria-label={`Remove ${goal}`}
              className="w-4 h-4 rounded-full hover:bg-purple-400/25 flex items-center justify-center text-purple-300 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
      </div>

      {/* Footer Navigation */}
      <div className="relative z-50 flex items-center justify-between gap-3 pt-2 pb-4 sm:pb-0">
        <button
          type="button"
          onClick={onBack}
          className="px-5 sm:px-6 py-2.5 rounded-full bg-[#0E1838]/90 hover:bg-[#16234D] border border-white/15 text-slate-300 hover:text-white text-xs sm:text-sm font-normal flex items-center gap-2 cursor-pointer transition-all hover:-translate-x-0.5 shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <button
          type="button"
          disabled={isSaving}
          onClick={handleContinue}
          style={{ background: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
          className="group px-6 sm:px-8 py-2.5 sm:py-3 rounded-full text-white font-normal text-xs sm:text-sm border border-white/20 flex items-center gap-2 cursor-pointer transition-all disabled:opacity-60 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98] shrink-0"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <span>Continue</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

