"use client";

import React from "react";
import { ArrowRight, Sparkles, Video, TrendingUp, Gem } from "lucide-react";

interface Step1WelcomeProps {
  onNext: () => void;
}

export const Step1Welcome: React.FC<Step1WelcomeProps> = ({ onNext }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start py-0 animate-in fade-in duration-300">
      {/* Left Column: Headline, Value Propositions, CTA */}
      <div className="lg:col-span-7 space-y-5">
        <div className="space-y-2.5">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-normal text-white tracking-tight leading-[1.15]">
            Become a{" "}
            <span className="bg-gradient-to-r from-[#BE32FF] via-[#F0449B] to-[#FC9A5D] bg-clip-text text-transparent block">
              DhandaGrow Creator
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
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
              className={`group relative overflow-hidden p-3.5 rounded-2xl bg-gradient-to-r from-[#0B132B] via-[#0E1733] to-[#0B132B] border border-white/10 transition-all duration-300 ease-out flex items-center gap-3.5 cursor-pointer hover:-translate-y-1 hover:translate-x-1 animate-in fade-in slide-in-from-left-4 ${delay} ${borderHover}`}
            >
              <div className={`absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r ${bar} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
              <div className={`absolute -right-8 -top-8 w-24 h-24 rounded-full blur-2xl opacity-0 group-hover:opacity-70 transition-opacity duration-300 pointer-events-none ${glow}`} />
              <div className={`relative z-10 w-10 h-10 rounded-xl bg-gradient-to-br border flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 ${accent}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="relative z-10 flex-1 min-w-0">
                <h3 className="text-sm font-medium text-white group-hover:text-fuchsia-200 transition-colors duration-200">
                  {title}
                </h3>
                <p className="text-xs text-slate-400 group-hover:text-slate-300 transition-colors duration-200">
                  {description}
                </p>
              </div>
              <ArrowRight className="relative z-10 w-4 h-4 text-slate-500 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-pink-400 transition-all duration-300 shrink-0 hidden sm:block" />
            </div>
          ))}
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <button
            type="button"
            onClick={onNext}
            className="group relative overflow-hidden w-full sm:w-auto px-9 py-3.5 rounded-full bg-gradient-to-r from-[#A855F7] via-[#EC4899] to-[#F0449B] text-white font-medium text-sm shadow-[0_0_25px_rgba(236,72,153,0.45)] hover:shadow-[0_0_38px_rgba(236,72,153,0.75)] transition-all duration-300 flex items-center justify-center gap-2.5 cursor-pointer hover:scale-[1.04] active:scale-[0.98]"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
            <span className="relative z-10">Get Started</span>
            <ArrowRight className="relative z-10 w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
          </button>
        </div>
      </div>

      {/* Right Column: Hero Visual with Floating Social Badges */}
      <div className="lg:col-span-5 relative flex items-center justify-center">
        {/* Glow backdrop */}
        <div className="absolute w-72 h-72 sm:w-80 sm:h-80 bg-gradient-to-tr from-[#BE32FF]/30 to-[#F0449B]/30 rounded-full blur-[70px] pointer-events-none" />

        {/* Creator Frame */}
        <div className="relative w-full max-w-sm aspect-[4/5] rounded-3xl overflow-hidden border border-white/15 bg-gradient-to-b from-[#131E42] to-[#0B132B] shadow-2xl p-2">
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80"
            alt="DhandaGrow Creator"
            className="w-full h-full object-cover rounded-2xl"
          />

          {/* Floating Instagram Badge */}
          <div className="absolute top-6 left-4 bg-black/75 backdrop-blur-md border border-white/15 rounded-2xl p-2.5 shadow-xl flex items-center gap-2 animate-bounce duration-1000">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white text-xs font-medium shadow">
              IG
            </div>
            <div className="pr-1 text-left">
              <span className="text-[10px] text-slate-400 block font-medium">Instagram</span>
              <span className="text-xs font-medium text-white leading-none">120K reach</span>
            </div>
          </div>

          {/* Floating YouTube Badge */}
          <div className="absolute top-1/3 -right-2 bg-black/75 backdrop-blur-md border border-white/15 rounded-2xl p-2.5 shadow-xl flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-red-600 flex items-center justify-center text-white text-xs font-medium shadow">
              YT
            </div>
            <div className="pr-1 text-left">
              <span className="text-[10px] text-slate-400 block font-medium">YouTube</span>
              <span className="text-xs font-medium text-white leading-none">45K Subs</span>
            </div>
          </div>

          {/* Floating TikTok/Shorts Badge */}
          <div className="absolute bottom-8 right-6 bg-black/75 backdrop-blur-md border border-white/15 rounded-2xl p-2.5 shadow-xl flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#25F4EE]/20 border border-[#FE2C55]/40 flex items-center justify-center text-[#25F4EE] text-xs font-medium shadow">
              TT
            </div>
            <div className="pr-1 text-left">
              <span className="text-[10px] text-slate-400 block font-medium">Shorts</span>
              <span className="text-xs font-medium text-white leading-none">Viral Reels</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

