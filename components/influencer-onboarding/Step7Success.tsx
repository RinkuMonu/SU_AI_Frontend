"use client";

import React, { useState } from "react";
import {
  Check,
  Handshake,
  PlaySquare,
  TrendingUp,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Loader2,
  X,
  PartyPopper,
} from "lucide-react";

interface Step7SuccessProps {
  creatorName: string;
  onGoToDashboard: () => void | Promise<void>;
}

export const Step7Success: React.FC<Step7SuccessProps> = ({
  creatorName,
  onGoToDashboard,
}) => {
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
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
    <div className="w-full max-w-3xl mx-auto py-4 pb-8 space-y-7 text-center animate-in fade-in duration-500">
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
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 pt-1">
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
              className="group relative overflow-hidden bg-gradient-to-br from-[#101836]/90 via-[#0B132B]/90 to-[#090f24]/95 backdrop-blur-xl border border-white/10 hover:border-purple-400/35 rounded-2xl p-5 sm:p-6 flex flex-col items-center justify-center text-center transition-all duration-300 hover:-translate-y-1"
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
      <div className="relative z-50 pt-2">
        <button
          type="button"
          onClick={() => setShowSuccessPopup(true)}
          style={{ background: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
          className="group w-full sm:w-auto px-9 py-3.5 rounded-full text-white font-normal text-sm border border-white/20 flex items-center justify-center gap-2.5 mx-auto cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <span>Go to Creator Dashboard</span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </button>
      </div>

      {/* Signup Successful Popup Modal */}
      {showSuccessPopup && (
        <div
          className="fixed inset-0 z-[9999] bg-[#040817]/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => !isRedirecting && setShowSuccessPopup(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="signup-success-title"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-3xl bg-gradient-to-br from-[#121a3a] via-[#0B132B] to-[#110c24] border border-white/15 p-6 sm:p-8 text-center shadow-[0_28px_70px_rgba(0,0,0,0.65)] animate-in zoom-in-95 duration-300"
          >
            {/* Top 4-stop brand gradient hairline */}
            <div
              className="absolute inset-x-0 top-0 h-[2.5px]"
              style={{ background: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
            />

            {/* Soft internal corner radial highlights */}
            <div className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full bg-purple-500/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-16 -left-16 w-44 h-44 rounded-full bg-pink-500/10 blur-3xl" />

            {/* Close icon */}
            <button
              type="button"
              disabled={isRedirecting}
              onClick={() => setShowSuccessPopup(false)}
              aria-label="Close popup"
              className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Decorative celebratory emblem */}
            <div className="relative z-10 flex justify-center pt-1 mb-5">
              <div className="relative flex items-center justify-center">
                <div className="absolute -inset-2.5 rounded-full border border-emerald-400/25 animate-pulse" />
                <span className="pointer-events-none absolute -top-1 -left-3 w-2 h-2 rounded-full bg-[#fc9a5d]" />
                <span className="pointer-events-none absolute top-2 -right-4 w-1.5 h-1.5 rounded-full bg-[#be32ff]" />
                <span className="pointer-events-none absolute -bottom-1 left-0 w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <div
                  style={{ background: "linear-gradient(135deg, #7d36fa 0%, #be32ff 35%, #f0449b 70%, #fc9a5d 100%)" }}
                  className="w-20 h-20 rounded-full p-[2px]"
                >
                  <div className="w-full h-full rounded-full bg-[#0B132B] flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-emerald-500/20 via-purple-500/20 to-pink-500/20 border border-emerald-400/35 flex items-center justify-center">
                      <PartyPopper className="w-7 h-7 text-emerald-300" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Badge */}
            <div className="relative z-10 mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-[11px] font-normal uppercase tracking-wider text-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Onboarding Complete
              </span>
            </div>

            {/* Title & Subtitle */}
            <h3
              id="signup-success-title"
              className="relative z-10 text-2xl sm:text-3xl font-normal text-white tracking-tight"
            >
              Sign Up{" "}
              <span
                style={{ backgroundImage: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
                className="inline-block bg-clip-text text-transparent"
              >
                Successful!
              </span>
            </h3>

            <p className="relative z-10 mt-2.5 text-xs sm:text-sm font-normal text-slate-300 leading-relaxed">
              {creatorName ? `Congratulations, ${creatorName}! ` : "Congratulations! "}
              Your DhandaGrow creator profile is now live and ready for brand collaborations.
            </p>

            {/* Unlocked highlights */}
            <div className="relative z-10 mt-5 space-y-2 text-left">
              {[
                "Creator profile & niche preferences saved",
                "AI Reels, Scripts & Brand Hub unlocked",
                "Ready to explore paid brand campaigns",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#071023]/75 border border-white/[0.07] text-xs font-normal text-slate-200"
                >
                  <span className="w-5 h-5 rounded-full bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 text-emerald-400" />
                  </span>
                  <span>{item}</span>
                </div>
              ))}
            </div>

            {/* Action CTA */}
            <div className="relative z-10 mt-6">
              <button
                type="button"
                disabled={isRedirecting}
                onClick={handleOpenDashboard}
                style={{ background: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
                className="group w-full px-7 py-3.5 rounded-full text-white font-normal text-sm border border-white/20 flex items-center justify-center gap-2 cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isRedirecting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Opening Creator Dashboard...</span>
                  </>
                ) : (
                  <>
                    <span>Open Creator Dashboard</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

