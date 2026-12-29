"use client";

import React from "react";
import { ArrowRight, Video, TrendingUp, Gem, Handshake, Play, Wallet, Loader2 } from "lucide-react";

interface Step1WelcomeProps {
  onNext: () => void;
  isSaving?: boolean;
}

export const Step1Welcome: React.FC<Step1WelcomeProps> = ({ onNext, isSaving = false }) => {
  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-2 sm:py-4 lg:min-h-[calc(100vh-115px)] animate-in fade-in duration-300">
      {/* Left Column: Headline, Value Propositions, CTA */}
      <div className="lg:col-span-6 w-full max-w-xl space-y-4 sm:space-y-5">
        <div className="space-y-2 sm:space-y-2.5">
          <h1 className="text-2xl sm:text-4xl lg:text-[46px] font-normal text-slate-900 dark:text-white tracking-tight leading-[1.15]">
            Become a{" "}
            <span className="block">
              <span
                style={{ backgroundImage: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
                className="inline-block bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(240,68,155,0.28)]"
              >
                DhandaGrow Creator
              </span>
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-md">
            Collaborate with top brands, create engaging content, and grow your influence with AI.
          </p>
        </div>

        {/* 3 Value Propositions matching reference */}
        <div className="space-y-3 pt-1">
          {[
            {
              title: "Get Brand Collaborations",
              description: "Unlock paid sponsorships, product gifting, and long-term brand ambassador deals.",
              Icon: Gem,
              accent: "from-[#A855F7]/25 to-[#EC4899]/25 text-[#EC4899] border-[#EC4899]/30 group-hover:shadow-[0_0_20px_rgba(236,72,153,0.35)]",
              glow: "bg-fuchsia-500/20",
              borderHover: "hover:border-fuchsia-400/45 hover:shadow-[0_12px_30px_rgba(190,50,255,0.18)]",
              bar: "from-[#BE32FF] via-[#F0449B] to-[#FC9A5D]",
              delay: "delay-75",
            },
            {
              title: "Create Reels with AI Tools",
              description: "Generate viral Hindi/English scripts, trending audio hooks, and high-converting captions.",
              Icon: Video,
              accent: "from-[#EC4899]/25 to-[#FC9A5D]/25 text-[#F0449B] border-[#F0449B]/30 group-hover:shadow-[0_0_20px_rgba(240,68,155,0.35)]",
              glow: "bg-pink-500/20",
              borderHover: "hover:border-pink-400/45 hover:shadow-[0_12px_30px_rgba(240,68,155,0.18)]",
              bar: "from-[#F0449B] via-[#FC9A5D] to-[#BE32FF]",
              delay: "delay-150",
            },
            {
              title: "Track Earnings & Growth",
              description: "Unified creator dashboard with automated milestone payouts and audience metrics.",
              Icon: TrendingUp,
              accent: "from-[#7D36FA]/25 to-[#BE32FF]/25 text-[#C084FC] border-[#A855F7]/30 group-hover:shadow-[0_0_20px_rgba(168,85,247,0.35)]",
              glow: "bg-violet-500/20",
              borderHover: "hover:border-violet-400/45 hover:shadow-[0_12px_30px_rgba(139,92,246,0.18)]",
              bar: "from-[#7D36FA] via-[#BE32FF] to-[#F0449B]",
              delay: "delay-200",
            },
          ].map(({ title, description, Icon, accent, glow, borderHover, bar, delay }) => (
            <div
              key={title}
              className={`group relative overflow-hidden p-3.5 rounded-2xl bg-[#0B132B]/80 backdrop-blur-md border border-white/10 transition-all duration-300 ease-out flex items-center gap-3.5 cursor-pointer hover:-translate-y-1 hover:translate-x-1 animate-in fade-in slide-in-from-left-4 ${delay} ${borderHover}`}
            >
              <div className={`absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r ${bar} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
              <div className={`absolute -right-8 -top-8 w-24 h-24 rounded-full blur-2xl opacity-0 group-hover:opacity-70 transition-opacity duration-300 pointer-events-none ${glow}`} />
              <div className={`relative z-10 w-10 h-10 rounded-xl bg-gradient-to-br border flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 ${accent}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="relative z-10 flex-1 min-w-0">
                <h3 className="text-sm font-medium text-slate-900 dark:text-white group-hover:text-purple-700 dark:group-hover:text-fuchsia-200 transition-colors duration-200">
                  {title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-300 transition-colors duration-200">
                  {description}
                </p>
              </div>
              <ArrowRight className="relative z-10 w-4 h-4 text-slate-500 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-pink-400 transition-all duration-300 shrink-0 hidden sm:block" />
            </div>
          ))}
        </div>

        {/* Action Button */}
        <div className="relative z-50 pt-2 px-2 sm:px-0">
          <button
            type="button"
            disabled={isSaving}
            onClick={onNext}
            style={{ background: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
            className="group relative overflow-hidden w-full sm:w-auto px-10 py-3.5 rounded-full text-white font-medium text-sm border border-white/20 transition-all duration-300 flex items-center justify-center gap-2.5 cursor-pointer hover:scale-[1.02] hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
            {isSaving ? (
              <>
                <Loader2 className="relative z-10 w-4 h-4 animate-spin" />
                <span className="relative z-10">Starting...</span>
              </>
            ) : (
              <>
                <span className="relative z-10">Get Started</span>
                <ArrowRight className="relative z-10 w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Right Column: Floating Glass Metrics over Studio Background */}
      <div className="hidden lg:block lg:col-span-6 relative h-[480px] xl:h-[520px] select-none">
        {/* Top Floating Card: Brand Collaboration */}
        <div className="group absolute top-4 left-6 xl:left-10 bg-slate-900/65 hover:bg-slate-900/85 backdrop-blur-xl border border-indigo-400/30 hover:border-indigo-400/60 rounded-2xl px-4 py-3 shadow-[0_14px_35px_rgba(0,0,0,0.45)] flex items-center gap-3.5 transition-all duration-300 hover:-translate-y-1.5 animate-in fade-in slide-in-from-top-4 delay-100">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500/30 to-indigo-500/30 border border-blue-400/40 flex items-center justify-center text-blue-300 shadow-inner group-hover:scale-110 transition-transform">
            <Handshake className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-200 mb-1">Brand Collaboration</p>
            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-medium text-white bg-gradient-to-r from-[#7D36FA] to-[#C026D3] shadow-sm">
              New Campaign <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        </div>

        {/* Top-Right Floating Card: Creator Earnings */}
        <div className="group absolute top-20 right-2 xl:right-4 bg-slate-900/65 hover:bg-slate-900/85 backdrop-blur-xl border border-amber-400/30 hover:border-amber-400/55 rounded-2xl px-4 py-3 shadow-[0_14px_35px_rgba(0,0,0,0.45)] flex items-center gap-3 transition-all duration-300 hover:-translate-y-1.5 animate-in fade-in slide-in-from-right-4 delay-150">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/25 to-orange-500/25 border border-amber-400/40 flex items-center justify-center text-amber-300 group-hover:scale-110 transition-transform">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-normal text-slate-300">Creator Earnings</p>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-medium text-white">₹25,000</span>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
          </div>
        </div>

        {/* Mid-Left Floating Card: Reel Performance */}
        <div className="group absolute top-[44%] -left-2 xl:left-0 bg-slate-900/70 hover:bg-slate-900/85 backdrop-blur-xl border border-blue-400/35 hover:border-blue-400/65 rounded-2xl px-4 py-3 shadow-[0_18px_40px_rgba(0,0,0,0.5)] flex items-center gap-3.5 transition-all duration-300 hover:-translate-y-1.5 animate-in fade-in slide-in-from-bottom-4 delay-200">
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-sky-500/35 to-blue-600/35 border border-sky-400/50 flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform">
            <Play className="w-5 h-5 fill-white ml-0.5" />
          </div>
          <div>
            <p className="text-xs font-normal text-slate-300">Reel Performance</p>
            <div className="flex items-center gap-2">
              <span className="text-lg font-medium text-white tracking-tight">125K Views</span>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
          </div>
        </div>

        {/* Floating Social Icons */}
        <div className="absolute bottom-24 left-8 flex items-center gap-3 animate-in fade-in duration-500 delay-300">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 flex items-center justify-center text-white shadow-[0_10px_25px_rgba(236,72,153,0.45)] hover:scale-110 transition-transform">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg>
          </div>
          <div className="w-10 h-10 rounded-xl bg-red-600/95 flex items-center justify-center text-white shadow-[0_10px_25px_rgba(220,38,38,0.45)] hover:scale-110 transition-transform">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12a31.2 31.2 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.2 31.2 0 0 0 24 12a31.2 31.2 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

