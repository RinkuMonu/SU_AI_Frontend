"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Shirt,
  Heart,
  Dumbbell,
  Utensils,
  Plane,
  Headphones,
  BookOpen,
  TrendingUp,
  MoreHorizontal,
  ArrowRight,
  ArrowLeft,
  Check,
  Loader2,
  X,
} from "lucide-react";

interface Step3NicheProps {
  selectedNiches: string[];
  customNiche?: string;
  isSaving?: boolean;
  onUpdate: (fields: { niches: string[]; customNiche?: string }) => void;
  onNext: () => void;
  onBack: () => void;
}

interface NicheOption {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NICHE_OPTIONS: NicheOption[] = [
  { id: "Fashion & Style", title: "Fashion & Style", subtitle: "Apparel, OOTD & styling", icon: Shirt },
  { id: "Beauty & Skincare", title: "Beauty & Skincare", subtitle: "Makeup, routines & glow", icon: Heart },
  { id: "Fitness & Health", title: "Fitness & Health", subtitle: "Workouts, wellness & nutrition", icon: Dumbbell },
  { id: "Food & Recipes", title: "Food & Recipes", subtitle: "Cooking, cafes & food reviews", icon: Utensils },
  { id: "Travel & Lifestyle", title: "Travel & Lifestyle", subtitle: "Destinations, vlogs & daily life", icon: Plane },
  { id: "Tech & Gadgets", title: "Tech & Gadgets", subtitle: "Reviews, unboxings & AI tools", icon: Headphones },
  { id: "Education & Learning", title: "Education & Learning", subtitle: "Tutorials, courses & career tips", icon: BookOpen },
  { id: "Business & Finance", title: "Business & Finance", subtitle: "Startups, investing & growth", icon: TrendingUp },
  { id: "Other", title: "Other", subtitle: "Add your own custom category", icon: MoreHorizontal },
];

export const Step3Niche: React.FC<Step3NicheProps> = ({
  selectedNiches,
  customNiche = "",
  isSaving = false,
  onUpdate,
  onNext,
  onBack,
}) => {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isTypingCustom, setIsTypingCustom] = useState(
    selectedNiches.includes("Other") || !!customNiche
  );

  const toggleNiche = (id: string) => {
    setErrorMsg(null);
    let next: string[];
    if (selectedNiches.includes(id)) {
      // allow deselect if more than 1 selected
      if (selectedNiches.length === 1) {
        setErrorMsg("Please select at least one niche that best fits your content.");
        return;
      }
      next = selectedNiches.filter((n) => n !== id);
      if (id === "Other") {
        setIsTypingCustom(false);
      }
    } else {
      next = [...selectedNiches, id];
      if (id === "Other") {
        setIsTypingCustom(true);
      }
    }
    onUpdate({ niches: next });
  };

  const handleContinue = () => {
    if (selectedNiches.length === 0) {
      setErrorMsg("Please select at least one niche to continue.");
      return;
    }
    if (selectedNiches.includes("Other") && !customNiche.trim()) {
      setErrorMsg("Please specify your custom niche for 'Other'.");
      return;
    }
    setErrorMsg(null);
    onNext();
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-5 py-1 pb-4 animate-in fade-in duration-300">
      {/* Header */}
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-400/25 text-[11px] font-normal uppercase tracking-wider text-purple-300">
          <Sparkles className="w-3 h-3 text-pink-400" /> Content Categories
        </span>
        <h2 className="text-2xl sm:text-3xl font-normal text-white tracking-tight">
          Choose Your{" "}
          <span
            style={{ backgroundImage: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
            className="inline-block bg-clip-text text-transparent"
          >
            Niche
          </span>
        </h2>
        <p className="text-xs sm:text-sm font-normal text-slate-400">
          Select the category that best fits your content. (You can choose multiple)
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-normal text-center">
          {errorMsg}
        </div>
      )}

      {/* 3x3 Grid of 9 Larger Niche Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {NICHE_OPTIONS.map((item) => {
          const isSelected = selectedNiches.includes(item.id);
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleNiche(item.id)}
              className={`relative overflow-hidden flex flex-col items-center justify-center min-h-[112px] sm:min-h-[144px] p-4 sm:p-5 rounded-2xl border transition-all duration-300 text-center group cursor-pointer hover:-translate-y-1 ${
                isSelected
                  ? "bg-gradient-to-br from-[#161b3d] via-[#0e1533] to-[#1a1030] border-purple-400/70"
                  : "bg-gradient-to-br from-[#101836]/90 via-[#0B132B]/90 to-[#090f24]/95 hover:from-[#141f45] hover:to-[#0d1633] border-white/10 hover:border-purple-400/35"
              }`}
            >
              {/* Subtle Top Brand Hairline */}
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

              {/* Check indicator if selected */}
              <div
                className={`absolute top-3.5 right-3.5 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200 ${
                  isSelected
                    ? "bg-gradient-to-r from-[#7d36fa] via-[#be32ff] to-[#f0449b] text-white scale-100"
                    : "border border-white/15 bg-white/[0.03] text-transparent scale-90 group-hover:border-white/30"
                }`}
              >
                <Check className="w-3.5 h-3.5 stroke-[2.2]" />
              </div>

              {/* Icon Container */}
              <div
                className={`relative z-10 w-12 h-12 rounded-2xl flex items-center justify-center mb-3 transition-all duration-300 group-hover:scale-105 ${
                  isSelected
                    ? "bg-gradient-to-br from-[#7d36fa] via-[#be32ff] to-[#f0449b] text-white"
                    : "bg-[#121e46] border border-white/10 text-slate-300 group-hover:text-white group-hover:border-purple-400/30"
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>

              {/* Title */}
              <span
                className={`relative z-10 text-sm sm:text-base font-normal tracking-tight transition-colors ${
                  isSelected ? "text-white" : "text-slate-200 group-hover:text-white"
                }`}
              >
                {item.title}
              </span>

              {/* Concise Subtitle */}
              <span className="relative z-10 mt-1 text-xs font-normal text-slate-400 group-hover:text-slate-300 transition-colors">
                {item.subtitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* Custom Niche Input if "Other" is active */}
      {isTypingCustom && selectedNiches.includes("Other") && (
        <div className="p-4 sm:p-5 rounded-2xl bg-[#0B132B]/95 border border-purple-400/35 space-y-2 animate-in fade-in duration-200">
          <label className="text-xs font-normal text-slate-300 block">
            Specify your custom niche / category:
          </label>
          <div className="relative">
            <Sparkles className="w-4 h-4 text-[#BE32FF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={customNiche}
              onChange={(e) => onUpdate({ niches: selectedNiches, customNiche: e.target.value })}
              placeholder="e.g. Anime Cosplay, Web3, Stand-up Comedy..."
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#071023] border border-white/10 text-sm font-normal text-white placeholder:text-slate-500 focus:outline-none focus:border-[#BE32FF]"
            />
          </div>
        </div>
      )}

      {/* Selected tags preview */}
      <div className="flex flex-wrap items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#0B132B]/70 border border-white/10 text-xs font-normal">
        <span className="text-slate-400 font-normal">
          Selected ({selectedNiches.length}):
        </span>
        {selectedNiches.map((n) => (
          <span
            key={n}
            className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full bg-purple-500/15 border border-purple-400/35 text-purple-200 font-normal"
          >
            <span>{n === "Other" && customNiche.trim() ? customNiche : n}</span>
            <button
              type="button"
              onClick={() => toggleNiche(n)}
              aria-label={`Remove ${n}`}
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

