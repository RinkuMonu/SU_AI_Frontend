"use client";

import React, { useState } from "react";
import {
  Check,
  Handshake,
  PlaySquare,
  TrendingUp,
  ArrowRight,
  Sparkles,
  Loader2,
} from "lucide-react";

interface Step7SuccessProps {
  creatorName: string;
  onGoToDashboard: () => void | Promise<void>;
}

export const Step7Success: React.FC<Step7SuccessProps> = ({
  creatorName,
  onGoToDashboard,
}) => {
  const [isRedirecting, setIsRedirecting] = useState(false);

  const handleOpenDashboard = async () => {
    if (isRedirecting) return;
    setIsRedirecting(true);
    try {
      await onGoToDashboard();
    } catch (_) {
      setIsRedirecting(false);
    }
  };
  return (
    <div className="w-full max-w-3xl mx-auto py-3 sm:py-4 pb-6 sm:pb-8 space-y-5 sm:space-y-7 text-center animate-in fade-in duration-500">
      {/* Crisp Orbital Success Emblem */}
      <div className="flex flex-col items-center gap-4 pt-1">
        <div className="relative flex items-center justify-center">
          <div className="absolute -inset-2 rounded-[28px] border border-purple-400/25" />
          <div
            style={{ background: "linear-gradient(135deg, #7d36fa 0%, #be32ff 35%, #f0449b 70%, #fc9a5d 100%)" }}
            className="relative w-20 h-20 rounded-3xl flex items-center justify-center border border-white/20 transition-transform duration-300 hover:scale-105"
          >
            <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center">
              <Check className="w-7 h-7 text-white stroke-[2.5]" />
            </div>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-[11px] font-normal uppercase tracking-wider text-emerald-300">
          <Sparkles className="w-3 h-3 text-emerald-400" /> Profile Activated
        </span>
      </div>

      {/* Heading & Subtitle */}
      <div className="space-y-2.5 px-4">
        <h2 className="text-2xl sm:text-4xl font-normal text-white tracking-tight">
          Your Creator Account is{" "}
          <span
            style={{ backgroundImage: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
            className="inline-block bg-clip-text text-transparent"
          >
            Ready!
          </span>
        </h2>
        <p className="text-xs sm:text-sm font-normal text-slate-300 max-w-lg mx-auto leading-relaxed">
          {creatorName ? `Welcome aboard, ${creatorName}! ` : ""}
          Start exploring brand collaborations, create amazing content with AI, and
          grow your influence on DhandaGrow.
        </p>
      </div>

      {/* 3 Horizontal Feature Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-5 pt-1">
        {[
          {
            title: "Find Brand Deals",
            subtitle: "Match with verified campaigns",
            icon: Handshake,
            iconColor: "text-pink-300",
          },
          {
            title: "Create Reels with AI",
            subtitle: "Viral scripts, hooks & captions",
            icon: PlaySquare,
            iconColor: "text-purple-300",
          },
          {
            title: "Track Earnings",
            subtitle: "Live payouts & audience metrics",
            icon: TrendingUp,
            iconColor: "text-amber-300",
          },
        ].map((card) => {
          const CardIcon = card.icon;
          return (
            <div
              key={card.title}
              className="group relative overflow-hidden bg-gradient-to-br from-[#101836]/90 via-[#0B132B]/90 to-[#090f24]/95 backdrop-blur-xl border border-white/10 hover:border-purple-400/35 rounded-2xl p-4 sm:p-6 flex flex-col items-center justify-center text-center transition-all duration-300 hover:-translate-y-1"
            >
              <div
                className="absolute inset-x-0 top-0 h-[2px] opacity-0 group-hover:opacity-80 transition-opacity duration-300"
                style={{ background: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
              />
              <div className="w-12 h-12 rounded-2xl bg-[#121e46] border border-white/10 group-hover:border-purple-400/30 flex items-center justify-center mb-3.5 group-hover:scale-105 transition-transform duration-300">
                <CardIcon className={`w-5 h-5 ${card.iconColor}`} />
              </div>
              <span className="text-sm sm:text-base font-normal text-white tracking-tight">
                {card.title}
              </span>
              <span className="mt-1 text-xs font-normal text-slate-400 group-hover:text-slate-300 transition-colors">
                {card.subtitle}
              </span>
            </div>
          );
        })}
      </div>

      {/* Primary Action Button */}
      <div className="relative z-50 pt-2 px-2 sm:px-0 pb-4 sm:pb-0">
        <button
          type="button"
          disabled={isRedirecting}
          onClick={handleOpenDashboard}
          style={{ background: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
          className="group w-full sm:w-auto px-9 py-3.5 rounded-full text-white font-normal text-sm border border-white/20 flex items-center justify-center gap-2.5 mx-auto cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isRedirecting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Opening Dashboard...</span>
            </>
          ) : (
            <>
              <span>Go to Creator Dashboard</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

