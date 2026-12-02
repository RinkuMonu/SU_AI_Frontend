"use client";

import React from "react";
import {
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Info,
  Link as LinkIcon,
  Sparkles,
  Loader2,
} from "lucide-react";
import { SocialAccountItem } from "./types";
import { InstagramIcon, FacebookIcon, LinkedInIcon } from "@/components/social/SocialIcons";

interface Step4SocialProps {
  socialAccounts: SocialAccountItem[];
  isSaving?: boolean;
  onUpdate: (fields: { socialAccounts: SocialAccountItem[] }) => void;
  onNext: () => void;
  onBack: () => void;
}

interface PlatformMeta {
  platform: SocialAccountItem["platform"];
  name: string;
  placeholder: string;
  iconSvg: React.ReactNode;
  urlPrefix: string;
  description: string;
}

const PLATFORMS: PlatformMeta[] = [
  {
    platform: "instagram",
    name: "Instagram",
    placeholder: "your_instagram_handle",
    urlPrefix: "https://instagram.com/",
    description: "Reels, Posts & Audience Metrics",
    iconSvg: <InstagramIcon className="w-5 h-5" />,
  },
  {
    platform: "facebook",
    name: "Facebook",
    placeholder: "your_facebook_page",
    urlPrefix: "https://facebook.com/",
    description: "Creator Page & Audience Reach",
    iconSvg: <FacebookIcon className="w-5 h-5" />,
  },
  {
    platform: "linkedin",
    name: "LinkedIn",
    placeholder: "your_linkedin_profile",
    urlPrefix: "https://linkedin.com/in/",
    description: "Professional Brand Deals & Thought Leadership",
    iconSvg: <LinkedInIcon className="w-5 h-5" />,
  },
];

export const Step4Social: React.FC<Step4SocialProps> = ({
  socialAccounts,
  isSaving = false,
  onUpdate,
  onNext,
  onBack,
}) => {
  const getAccount = (platformName: SocialAccountItem["platform"]): SocialAccountItem => {
    const existing = socialAccounts.find((a) => a.platform === platformName);
    return (
      existing || {
        platform: platformName,
        handle: "",
        url: "",
        connected: false,
        isVerified: false,
      }
    );
  };

  const updateAccount = (
    platformName: SocialAccountItem["platform"],
    updates: Partial<SocialAccountItem>
  ) => {
    const exists = socialAccounts.some((a) => a.platform === platformName);
    let next: SocialAccountItem[];
    if (exists) {
      next = socialAccounts.map((a) =>
        a.platform === platformName ? { ...a, ...updates } : a
      );
    } else {
      next = [
        ...socialAccounts,
        {
          platform: platformName,
          handle: "",
          url: "",
          connected: false,
          isVerified: false,
          ...updates,
        },
      ];
    }
    onUpdate({ socialAccounts: next });
  };

  const handleToggle = (platformName: SocialAccountItem["platform"]) => {
    const current = getAccount(platformName);
    const newConnected = !current.connected;
    updateAccount(platformName, {
      connected: newConnected,
    });
  };

  const handleHandleChange = (
    platformName: SocialAccountItem["platform"],
    rawHandle: string,
    prefix: string
  ) => {
    const clean = rawHandle.replace(/^@/, "").trim();
    updateAccount(platformName, {
      handle: clean,
      url: clean ? `${prefix}${clean}` : "",
      connected: clean.length > 0 ? true : getAccount(platformName).connected,
      isVerified: false, // Never mark verified purely based on manually entered text
    });
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 py-2 pb-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-400/25 text-[11px] font-normal uppercase tracking-wider text-purple-300">
          <Sparkles className="w-3 h-3 text-pink-400" /> Social Presence
        </span>
        <h2 className="text-2xl sm:text-3xl font-normal text-white tracking-tight">
          Connect Your{" "}
          <span
            style={{ backgroundImage: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
            className="inline-block bg-clip-text text-transparent"
          >
            Social Platforms
          </span>
        </h2>
        <p className="text-xs sm:text-sm font-normal text-slate-400">
          Link your accounts to showcase your reach and engagement (Optional).
        </p>
      </div>

      {/* Non-Mandatory Informational Banner */}
      <div className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-r from-[#101836]/90 via-[#0B132B]/90 to-[#141132]/90 backdrop-blur-xl border border-purple-400/25 flex items-start gap-3.5 text-xs font-normal text-slate-300">
        <div
          className="absolute inset-y-0 left-0 w-[3px]"
          style={{ background: "linear-gradient(180deg, #7d36fa 0%, #be32ff 50%, #f0449b 100%)" }}
        />
        <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-400/25 flex items-center justify-center shrink-0 mt-0.5">
          <Info className="w-4 h-4 text-purple-300" />
        </div>
        <p className="leading-relaxed font-normal">
          <span className="text-white font-normal">Optional Step:</span> Social account connection is not mandatory during onboarding. You will be prompted to connect and officially verify your accounts upon entering your Creator Dashboard.
        </p>
      </div>

      {/* Social Platforms Stack (Instagram, Facebook, LinkedIn ONLY) */}
      <div className="space-y-4">
        {PLATFORMS.map((p) => {
          const account = getAccount(p.platform);
          const isConnected = account.connected;

          return (
            <div
              key={p.platform}
              className={`group relative overflow-hidden p-4 sm:p-5 rounded-2xl border backdrop-blur-xl transition-all duration-300 ${
                isConnected
                  ? "bg-gradient-to-br from-[#161b3d]/95 via-[#0e1533]/95 to-[#1a1030]/95 border-purple-400/60"
                  : "bg-gradient-to-br from-[#101836]/90 via-[#0B132B]/90 to-[#090f24]/95 border-white/10 hover:border-purple-400/35"
              }`}
            >
              {/* Subtle top hairline on connected / hover */}
              <div
                className={`absolute inset-x-0 top-0 h-[2px] transition-opacity duration-300 ${
                  isConnected ? "opacity-100" : "opacity-0 group-hover:opacity-60"
                }`}
                style={{ background: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
              />

              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {/* Left: Icon & Platform Info */}
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border transition-transform duration-300 group-hover:scale-105 ${
                      isConnected
                        ? "bg-[#152048] border-purple-400/40"
                        : "bg-[#121e46]/90 border-white/10"
                    }`}
                  >
                    {p.iconSvg}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm sm:text-base font-normal text-white tracking-tight">
                        {p.name}
                      </h3>
                      {isConnected && (
                        <span className="px-2 py-0.5 rounded-full bg-purple-500/15 border border-purple-400/30 text-[10px] font-normal text-purple-200">
                          Added
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-normal text-slate-400 truncate mt-0.5">
                      {account.handle ? (
                        <span className="text-slate-300 font-mono">@{account.handle}</span>
                      ) : (
                        p.description
                      )}
                    </p>
                  </div>
                </div>

                {/* Right: Username Input & Toggle Switch */}
                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <div className="relative flex-1 sm:flex-initial">
                    <span className="text-xs text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                      @
                    </span>
                    <input
                      type="text"
                      value={account.handle}
                      onChange={(e) =>
                        handleHandleChange(p.platform, e.target.value, p.urlPrefix)
                      }
                      placeholder={p.placeholder}
                      className="w-full sm:w-48 h-10 pl-7 pr-3 rounded-xl bg-[#071023]/90 border border-white/10 hover:border-white/20 text-xs font-normal text-white placeholder:text-slate-500 focus:outline-none focus:border-[#BE32FF] transition-all font-mono"
                    />
                  </div>

                  {/* Toggle Switch */}
                  <button
                    type="button"
                    onClick={() => handleToggle(p.platform)}
                    aria-label={`Toggle ${p.name}`}
                    style={
                      isConnected
                        ? { background: "linear-gradient(90deg, #7d36fa 0%, #be32ff 50%, #f0449b 100%)" }
                        : undefined
                    }
                    className={`w-11 h-6 rounded-full transition-colors relative p-0.5 cursor-pointer shrink-0 ${
                      isConnected ? "" : "bg-slate-700/70"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        isConnected ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Status Note: Never claim verified on manual inputs */}
              {account.handle && (
                <div className="relative z-10 mt-3 pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-normal text-slate-400">
                  <span className="flex items-center gap-1.5 truncate">
                    <LinkIcon className="w-3 h-3 text-[#BE32FF] shrink-0" />
                    <span className="truncate">{account.url || "Handle configured"}</span>
                  </span>
                  <span className="text-amber-300/90 font-normal shrink-0">
                    OAuth verification pending
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Safety Notice */}
      <div className="p-4 rounded-2xl bg-[#0B132B]/75 backdrop-blur-xl border border-emerald-400/20 flex items-center gap-3.5 text-xs font-normal text-slate-300">
        <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-400/25 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
        </div>
        <p className="leading-relaxed font-normal">
          Official OAuth verification ensures your follower metrics and genuine reach are highlighted to verified brands.
        </p>
      </div>

      {/* Footer Navigation */}
      <div className="relative z-50 flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-2.5 rounded-full bg-[#0E1838]/90 hover:bg-[#16234D] border border-white/15 text-slate-300 hover:text-white text-xs sm:text-sm font-normal flex items-center gap-2 cursor-pointer transition-all hover:-translate-x-0.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-4">
          <button
            type="button"
            disabled={isSaving}
            onClick={onNext}
            className="text-xs font-normal text-slate-400 hover:text-white underline underline-offset-4 cursor-pointer transition-colors disabled:opacity-50"
          >
            Skip for now
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={onNext}
            style={{ background: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
            className="group px-8 py-3 rounded-full text-white font-normal text-xs sm:text-sm border border-white/20 flex items-center gap-2 cursor-pointer transition-all disabled:opacity-60 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98]"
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
    </div>
  );
};
