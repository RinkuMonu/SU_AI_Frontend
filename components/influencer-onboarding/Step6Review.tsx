"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  Check,
  Edit2,
  User,
  Tag,
  Share2,
  Target,
  MapPin,
  Sparkles,
  Loader2,
} from "lucide-react";
import { CreatorOnboardingData } from "./types";

interface Step6ReviewProps {
  data: CreatorOnboardingData;
  onEditStep: (stepNumber: number) => void;
  onSubmit: () => Promise<void>;
  onBack: () => void;
}

export const Step6Review: React.FC<Step6ReviewProps> = ({
  data,
  onEditStep,
  onSubmit,
  onBack,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await onSubmit();
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.detail ||
          err?.message ||
          "Failed to save your creator profile. Please try again."
      );
      setIsSubmitting(false);
    }
  };

  const connectedPlatforms = data.socialAccounts.filter((a) => a.connected);

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 py-2 pb-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-400/25 text-[11px] font-normal uppercase tracking-wider text-purple-300">
          <Sparkles className="w-3 h-3 text-pink-400" /> Final Confirmation
        </span>
        <h2 className="text-2xl sm:text-3xl font-normal text-white tracking-tight">
          Review Your{" "}
          <span
            style={{ backgroundImage: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
            className="inline-block bg-clip-text text-transparent"
          >
            Details
          </span>
        </h2>
        <p className="text-xs sm:text-sm font-normal text-slate-400">
          Confirm your creator profile and preferences before launching.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-normal text-center">
          {errorMsg}
        </div>
      )}

      {/* Main Review Card */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#101836]/95 via-[#0B132B]/95 to-[#090f24]/95 backdrop-blur-xl border border-white/15 rounded-3xl p-5 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.45)] space-y-5">
        <div
          className="absolute inset-x-0 top-0 h-[2px]"
          style={{ background: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
        />
        <div className="pointer-events-none absolute -top-14 -right-14 w-44 h-44 rounded-full bg-purple-500/10 blur-3xl" />

        {/* Creator Identity Header */}
        <div className="relative z-10 flex items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="flex items-center gap-4 min-w-0">
            {/* Avatar thumbnail */}
            <div className="w-16 h-16 rounded-full p-[3px] bg-gradient-to-tr from-[#7d36fa] via-[#f0449b] to-[#fc9a5d] shrink-0">
              <div className="w-full h-full rounded-full overflow-hidden bg-[#0E1838] flex items-center justify-center">
                {data.profileImage ? (
                  <img
                    src={data.profileImage}
                    alt={data.fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-7 h-7 text-slate-400" />
                )}
              </div>
            </div>

            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-normal text-white leading-tight truncate">
                {data.fullName || "Creator Name"}
              </h3>
              <p className="text-xs font-mono text-purple-300 font-normal mt-0.5 truncate">
                @{data.username.replace(/^@/, "") || "username"}
              </p>
              {data.bio && (
                <p className="text-xs font-normal text-slate-400 mt-1 line-clamp-1">
                  {data.bio}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onEditStep(2)}
            className="px-3.5 py-1.5 rounded-full bg-[#0E1838]/90 hover:bg-[#16234D] border border-white/15 text-slate-300 hover:text-white text-xs font-normal flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <Edit2 className="w-3.5 h-3.5 text-[#BE32FF]" />
            <span>Edit</span>
          </button>
        </div>

        {/* Detailed Tiles */}
        <div className="relative z-10 space-y-3 text-xs sm:text-sm font-normal">
          {/* Niche */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-5 p-3.5 rounded-2xl bg-[#071023]/70 border border-white/[0.08] hover:border-white/15 transition-colors">
            <div className="flex items-center gap-2.5 text-slate-400 shrink-0">
              <div className="w-7 h-7 rounded-lg bg-purple-500/10 border border-purple-400/20 flex items-center justify-center">
                <Tag className="w-3.5 h-3.5 text-[#A855F7]" />
              </div>
              <span className="font-normal">Niche</span>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-2.5 flex-1">
              <div className="flex flex-wrap gap-1.5 sm:justify-end">
                {data.niches.map((n) => (
                  <span
                    key={n}
                    className="px-2.5 py-1 rounded-full bg-purple-500/15 border border-purple-400/30 text-purple-200 text-xs font-normal"
                  >
                    {n === "Other" && data.customNiche ? data.customNiche : n}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onEditStep(3)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer shrink-0"
                aria-label="Edit Niche"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Platforms */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-5 p-3.5 rounded-2xl bg-[#071023]/70 border border-white/[0.08] hover:border-white/15 transition-colors">
            <div className="flex items-center gap-2.5 text-slate-400 shrink-0">
              <div className="w-7 h-7 rounded-lg bg-pink-500/10 border border-pink-400/20 flex items-center justify-center">
                <Share2 className="w-3.5 h-3.5 text-[#EC4899]" />
              </div>
              <span className="font-normal">Platforms</span>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-2.5 flex-1">
              {connectedPlatforms.length > 0 ? (
                <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                  {connectedPlatforms.map((p) => (
                    <span
                      key={p.platform}
                      className="px-2.5 py-1 rounded-full bg-[#0E1838] border border-white/10 text-xs font-normal text-white capitalize flex items-center gap-1.5"
                    >
                      <span className="text-[10px] text-emerald-400">●</span>
                      <span>
                        {p.handle ? `${p.platform}: @${p.handle}` : p.platform}
                      </span>
                      {p.isVerified ? (
                        <span className="text-[10px] text-emerald-400 font-normal">(Verified)</span>
                      ) : (
                        <span className="text-[10px] text-emerald-300/90 font-normal">(Connected)</span>
                      )}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-slate-400 text-xs font-normal">
                  None linked (can link on dashboard)
                </span>
              )}
              <button
                type="button"
                onClick={() => onEditStep(4)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer shrink-0"
                aria-label="Edit Platforms"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Primary Goals */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-5 p-3.5 rounded-2xl bg-[#071023]/70 border border-white/[0.08] hover:border-white/15 transition-colors">
            <div className="flex items-center gap-2.5 text-slate-400 shrink-0">
              <div className="w-7 h-7 rounded-lg bg-purple-500/10 border border-purple-400/20 flex items-center justify-center">
                <Target className="w-3.5 h-3.5 text-[#A855F7]" />
              </div>
              <span className="font-normal">Primary Goals</span>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-2.5 flex-1">
              <div className="flex flex-wrap gap-1.5 sm:justify-end">
                {(data.goals.length > 0 ? data.goals : ["Get Brand Collaborations"]).map((goal) => (
                  <span
                    key={goal}
                    className="px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10 text-slate-200 text-xs font-normal"
                  >
                    {goal}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onEditStep(5)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer shrink-0"
                aria-label="Edit Goals"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Location & Gender 2-column compact tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#071023]/70 border border-white/[0.08]">
              <div className="flex items-center gap-2.5 text-slate-400 shrink-0">
                <div className="w-7 h-7 rounded-lg bg-pink-500/10 border border-pink-400/20 flex items-center justify-center">
                  <MapPin className="w-3.5 h-3.5 text-[#EC4899]" />
                </div>
                <span className="font-normal">Location</span>
              </div>
              <span className="text-white font-normal text-xs sm:text-sm truncate">
                {data.location}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#071023]/70 border border-white/[0.08]">
              <div className="flex items-center gap-2.5 text-slate-400 shrink-0">
                <div className="w-7 h-7 rounded-lg bg-purple-500/10 border border-purple-400/20 flex items-center justify-center">
                  <User className="w-3.5 h-3.5 text-[#A855F7]" />
                </div>
                <span className="font-normal">Gender</span>
              </div>
              <span className="text-white font-normal text-xs sm:text-sm truncate">
                {data.gender}
              </span>
            </div>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-normal text-center">
          {errorMsg}
        </div>
      )}

      {/* Footer Navigation */}
      <div className="relative z-50 flex items-center justify-between pt-2">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={onBack}
          className="px-6 py-2.5 rounded-full bg-[#0E1838]/90 hover:bg-[#16234D] border border-white/15 text-slate-300 hover:text-white text-xs sm:text-sm font-normal flex items-center gap-2 cursor-pointer transition-all hover:-translate-x-0.5 disabled:opacity-50"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <button
          type="button"
          disabled={isSubmitting}
          onClick={handleSubmit}
          style={{ background: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
          className="group px-8 py-3 rounded-full text-white font-normal text-xs sm:text-sm border border-white/20 flex items-center gap-2 cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Creating Account...</span>
            </>
          ) : (
            <>
              <span>Create Creator Account</span>
              <Check className="w-4 h-4 stroke-[2.2]" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

