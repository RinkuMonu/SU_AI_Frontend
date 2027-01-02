"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  ExternalLink,
  Info,
  X,
  Sparkles,
  ShieldCheck,
  Check,
} from "lucide-react";
import { InstagramIcon, FacebookIcon, LinkedInIcon } from "./SocialIcons";
import { socialService } from "@/services/social.service";
import { businessService } from "@/services/business.service";
import {
  evaluatePlatformConnections,
  PlatformConnectionState,
  SocialPlatformKey,
  PLATFORM_CONFIGS,
} from "@/lib/social-connectivity";

interface SocialConnectivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinueSuccess?: () => void;
  isModal?: boolean;
}

export function SocialConnectivityModal({
  isOpen,
  onClose,
  onContinueSuccess,
  isModal = true,
}: SocialConnectivityModalProps) {
  const router = useRouter();

  // Platform connection state
  const [connectionState, setConnectionState] = useState<PlatformConnectionState>({
    instagram: false,
    facebook: false,
    linkedin: false,
    connectedCount: 0,
    hasAtLeastOne: false,
  });

  // Loading & status flags
  const [isLoadingStatus, setIsLoadingStatus] = useState<boolean>(true);
  const [activeConnectingPlatform, setActiveConnectingPlatform] = useState<SocialPlatformKey | null>(null);
  const [activeDisconnectingPlatform, setActiveDisconnectingPlatform] = useState<SocialPlatformKey | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);
  const [showRequirementNotice, setShowRequirementNotice] = useState<boolean>(false);

  /**
   * Refreshes the authoritative connection status from the backend.
   */
  const loadStatus = useCallback(async () => {
    setIsLoadingStatus(true);
    setErrorMessage(null);

    try {
      // 1. Try authoritative social onboarding status endpoint
      let statusData: any = null;
      let bizData: any = null;

      const [statusRes, bizRes] = await Promise.allSettled([
        socialService.getOnboardingStatus(),
        businessService.getMyBusiness(),
      ]);

      if (statusRes.status === "fulfilled") {
        statusData = statusRes.value;
      }
      if (bizRes.status === "fulfilled") {
        bizData = bizRes.value;
      }

      const calculated = evaluatePlatformConnections(bizData, statusData);
      setConnectionState(calculated);
    } catch (err: any) {
      console.warn("Could not retrieve social connection status", err);
      // Fallback: check business record directly
      try {
        const biz = await businessService.getMyBusiness();
        const calculated = evaluatePlatformConnections(biz);
        setConnectionState(calculated);
      } catch (fallbackErr: any) {
        setErrorMessage(
          "Unable to load connection status. Please ensure the server is available and click retry."
        );
      }
    } finally {
      setIsLoadingStatus(false);
    }
  }, []);

  // Fetch status on initial mount / when modal opens
  useEffect(() => {
    if (isOpen) {
      loadStatus();
    }
  }, [isOpen, loadStatus]);

  // Check URL query parameters for OAuth returns (e.g., ?instagram_connected=true or ?error=...)
  useEffect(() => {
    if (typeof window === "undefined" || !isOpen) return;

    const params = new URLSearchParams(window.location.search);
    const igConnected = params.get("instagram_connected") === "true";
    const fbConnected = params.get("facebook_connected") === "true";
    const liConnected = params.get("linkedin_connected") === "true";

    const igError = params.get("instagram_error") || params.get("error");
    const fbError = params.get("error_description");
    const liError = params.get("linkedin_error");

    if (igConnected || fbConnected || liConnected) {
      const platformName =
        fbConnected && igConnected
          ? "Facebook & linked Instagram"
          : igConnected
          ? "Instagram"
          : fbConnected
          ? "Facebook"
          : "LinkedIn";
      setSuccessNotice(`${platformName} successfully authorized and connected!`);
      setInfoNotice(null);
      loadStatus();

      // Clean query params from address bar
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (igError || fbError || liError) {
      const errorText = decodeURIComponent(igError || fbError || liError || "Authorization was cancelled or failed.");
      setErrorMessage(`Authorization notice: ${errorText}`);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [isOpen, loadStatus]);

  /**
   * Initiates the OAuth flow for a specific platform.
   */
  const handleConnect = async (platform: SocialPlatformKey) => {
    if (activeConnectingPlatform) return; // Prevent duplicate clicks
    setActiveConnectingPlatform(platform);
    setErrorMessage(null);
    setSuccessNotice(null);
    setInfoNotice(null);
    setShowRequirementNotice(false);

    try {
      const authUrl = await socialService.getConnectUrl(platform);
      if (authUrl) {
        // Navigate safely to provider authorization page
        window.location.href = authUrl;
      } else {
        throw new Error("Authorization URL could not be generated.");
      }
    } catch (err: any) {
      console.error(`Failed to initiate connect for ${platform}`, err);
      const detail =
        err?.response?.data?.detail ||
        err?.message ||
        "";

      const platformName = PLATFORM_CONFIGS[platform]?.name || platform;
      if (
        detail.includes("Could not validate credentials") ||
        detail.includes("404") ||
        detail.includes("Not Found") ||
        detail.includes("not configured")
      ) {
        setErrorMessage(
          `${platformName} OAuth integration is currently unavailable or pending server configuration. Please connect Instagram or try again once server credentials are configured.`
        );
      } else {
        setErrorMessage(
          `Unable to connect to ${platformName}: ${detail || "Provider service temporarily unavailable"}`
        );
      }
      setActiveConnectingPlatform(null);
    }
  };

  /**
   * Disconnects a previously linked account and refreshes authoritative backend status.
   */
  const handleDisconnect = async (platform: SocialPlatformKey) => {
    if (activeDisconnectingPlatform) return;
    setActiveDisconnectingPlatform(platform);
    setErrorMessage(null);
    setSuccessNotice(null);
    const platformName = PLATFORM_CONFIGS[platform]?.name || platform;

    try {
      await socialService.disconnect(platform);
      setSuccessNotice(`${platformName} disconnected successfully.`);
      await loadStatus();
    } catch (err: any) {
      console.error(`Failed to disconnect ${platform}`, err);
      const detail = err?.response?.data?.detail || err?.message || "Failed to disconnect account.";
      setErrorMessage(`Unable to disconnect ${platformName}: ${detail}`);
    } finally {
      setActiveDisconnectingPlatform(null);
    }
  };

  /**
   * Handles the primary Continue button.
   * Enabled only when at least 1 account is connected.
   */
  const handleContinue = async () => {
    if (!connectionState.hasAtLeastOne) {
      setShowRequirementNotice(true);
      return;
    }

    // Authoritative check before advancing
    try {
      setIsLoadingStatus(true);
      let latestBiz: any = null;
      try {
        latestBiz = await businessService.getMyBusiness();
      } catch (_) {}

      let latestStatus: any = null;
      try {
        latestStatus = await socialService.getOnboardingStatus();
      } catch (_) {}

      const latestState = evaluatePlatformConnections(latestBiz, latestStatus);
      if (!latestState.hasAtLeastOne) {
        setShowRequirementNotice(true);
        setIsLoadingStatus(false);
        return;
      }

      // Proceed to Billing & Plans (the next configured step in Business onboarding)
      if (onContinueSuccess) {
        onContinueSuccess();
      } else {
        router.push("/subscription");
      }
    } catch (err) {
      console.error("Error during onboarding continuation", err);
      router.push("/subscription");
    } finally {
      setIsLoadingStatus(false);
    }
  };

  if (!isOpen) return null;

  const content = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="social-modal-title"
      data-lenis-prevent
      className="relative w-full max-w-[calc(100vw-24px)] sm:max-w-[calc(100vw-48px)] lg:max-w-5xl max-h-[90dvh] lg:max-h-none overflow-hidden bg-[#0B0D1C]/95 backdrop-blur-2xl border border-white/15 rounded-3xl shadow-[0_24px_80px_rgba(0,0,0,0.45),0_0_60px_rgba(190,50,255,0.12)] text-white flex flex-col animate-in fade-in zoom-in-95 duration-300"
    >
      {/* Clipped decorative glows so they never trigger horizontal/vertical scrollbars */}
      <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none">
        <div className="absolute inset-x-10 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#f0449b]/70 to-transparent" />
        <div className="absolute -top-28 -left-24 w-72 h-72 bg-[#7d36fa]/18 rounded-full blur-3xl" />
        <div className="absolute -bottom-28 -right-24 w-72 h-72 bg-[#f0449b]/15 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-48 bg-[#fc9a5d]/5 rounded-full blur-3xl" />
      </div>

      {/* Top Header Bar (Pinned, never scrolls out of view) */}
      <div className="flex items-center justify-between gap-2 px-3 sm:px-6 pt-3 pb-2.5 lg:pt-3.5 lg:pb-2.5 border-b border-white/10 relative z-10 shrink-0">
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          <button
            onClick={onClose}
            type="button"
            aria-label="Back / Close"
            className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/[0.06] hover:bg-white/[0.14] active:scale-95 flex items-center justify-center text-white/90 hover:text-white transition-all border border-white/10 shadow-sm cursor-pointer shrink-0"
            title="Decline for now"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-[11px] font-normal uppercase tracking-wider px-2.5 sm:px-3 py-1 rounded-full bg-gradient-to-r from-[#7d36fa]/25 via-[#be32ff]/20 to-[#f0449b]/20 text-purple-200 border border-[#be32ff]/35 shadow-[0_0_16px_rgba(190,50,255,0.18)] whitespace-nowrap shrink-0">
              <Sparkles className="w-3 h-3 text-[#fc9a5d] shrink-0" />
              <span>Social Hub</span>
              <span className="hidden min-[430px]:inline">• Onboarding</span>
            </span>
            <span className="text-xs text-slate-400 font-normal hidden md:inline whitespace-nowrap">
              Step 2 of 3 • Platform Integration
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {isLoadingStatus ? (
            <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] sm:text-xs text-purple-200 font-normal whitespace-nowrap">
              <Loader2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 animate-spin shrink-0" />
              <span className="hidden min-[375px]:inline">Checking...</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[11px] sm:text-xs text-emerald-300 font-normal shadow-[0_0_15px_rgba(16,185,129,0.12)] whitespace-nowrap">
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span>
                {connectionState.connectedCount}/3
                <span className="hidden min-[400px]:inline"> Connected</span>
              </span>
            </div>
          )}

          <button
            onClick={onClose}
            type="button"
            aria-label="Close"
            className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/[0.05] hover:bg-white/[0.14] active:scale-95 flex items-center justify-center text-slate-300 hover:text-white transition-all border border-white/10 cursor-pointer shrink-0"
            title="Dismiss"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>

      {/* Scrollable Inner Body on small screens; no internal scroll on desktop */}
      <div
        data-lenis-prevent
        className="flex-1 min-h-0 overflow-y-auto lg:overflow-y-visible overflow-x-hidden overscroll-contain custom-scrollbar px-4 sm:px-6 py-4 lg:py-3.5 relative z-10"
      >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
        {/* Left Column: Title, Benefits, Progress & Primary Actions */}
        <div className="lg:col-span-5 min-w-0 flex flex-col justify-between space-y-3">
          <div className="space-y-3">
            <div>
              <h2 id="social-modal-title" className="text-2xl sm:text-[26px] lg:text-[28px] font-normal tracking-tight text-white leading-[1.15]">
                Connect Your
                <span className="block mt-0.5 font-normal bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] bg-clip-text text-transparent">
                  Social Media Accounts
                </span>
              </h2>
              <p className="mt-2 text-xs sm:text-[13px] text-slate-300/80 leading-relaxed font-normal">
                Link your business pages and creator channels to automate AI content generation, reel scheduling, and cross-platform publishing from a single workspace.
              </p>
            </div>

            {/* Dynamic Progress Indicator */}
            <div className="p-3 sm:p-3.5 rounded-2xl bg-white/[0.035] backdrop-blur-md border border-white/10 space-y-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
              <div className="flex items-center justify-between text-xs font-normal">
                <span className="text-slate-200 flex items-center gap-1.5 font-normal">
                  <Sparkles className="w-3.5 h-3.5 text-[#f0449b]" /> Connection Progress
                </span>
                <span className="text-[#f0449b] font-normal tabular-nums">
                  {Math.round((connectionState.connectedCount / 3) * 100)}%
                </span>
              </div>
              <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] rounded-full transition-all duration-500 ease-out shadow-[0_0_12px_rgba(240,68,155,0.45)]"
                  style={{ width: `${Math.max(4, (connectionState.connectedCount / 3) * 100)}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-normal">
                <span>{connectionState.connectedCount} connected</span>
                <span>{3 - connectionState.connectedCount} remaining</span>
              </div>
            </div>

            {/* Value Propositions / Why Connect */}
            <div className="space-y-2 text-xs text-slate-300 font-normal">
              <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/[0.025] border border-white/[0.06]">
                <div className="w-5 h-5 rounded-full bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </div>
                <span className="leading-snug font-normal">
                  <span className="text-white">1-Click Auto Publish</span>
                  <span className="text-slate-400"> — Directly dispatch AI Reels, posts, and captions.</span>
                </span>
              </div>
              <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/[0.025] border border-white/[0.06]">
                <div className="w-5 h-5 rounded-full bg-purple-500/15 border border-purple-500/25 text-purple-300 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </div>
                <span className="leading-snug font-normal">
                  <span className="text-white">Unified Meta &amp; LinkedIn Sync</span>
                  <span className="text-slate-400"> — Schedule weeks of content in advance.</span>
                </span>
              </div>
              <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/[0.025] border border-white/[0.06]">
                <div className="w-5 h-5 rounded-full bg-blue-500/15 border border-blue-500/25 text-blue-300 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-3 h-3" />
                </div>
                <span className="leading-snug font-normal">
                  <span className="text-white">Official OAuth 2.0</span>
                  <span className="text-slate-400"> — Safe API connections without storing passwords.</span>
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons on Left Column */}
          <div className="pt-1 space-y-2.5">
            {/* Primary Continue Button */}
            <button
              type="button"
              onClick={handleContinue}
              disabled={!connectionState.hasAtLeastOne && isLoadingStatus}
              aria-label={
                connectionState.hasAtLeastOne
                  ? "Continue to next onboarding step"
                  : "Connect at least one platform to continue"
              }
              className={`w-full h-11 sm:h-12 px-6 rounded-full font-normal text-sm sm:text-base flex items-center justify-center gap-2 transition-all duration-300 ${
                connectionState.hasAtLeastOne
                  ? "bg-gradient-to-r from-[#7d36fa] via-[#be32ff] via-[#f0449b] to-[#fc9a5d] hover:opacity-95 text-white shadow-[0_8px_28px_rgba(190,50,255,0.35)] hover:shadow-[0_10px_34px_rgba(240,68,155,0.45)] active:scale-[0.98] cursor-pointer ring-1 ring-white/20"
                  : "bg-gradient-to-r from-[#7d36fa] via-[#be32ff] via-[#f0449b] to-[#fc9a5d] text-white [&_*]:!text-white hover:opacity-95 cursor-pointer shadow-[0_8px_28px_rgba(190,50,255,0.28)]"
              }`}
            >
              <span>Continue to Plans</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Skip for now */}
            <div className="text-center">
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-normal text-slate-400 hover:text-white transition-colors underline-offset-4 hover:underline cursor-pointer"
              >
                Skip for now (you can connect later from the sidebar)
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Platform Cards and Notifications */}
        <div className="lg:col-span-7 min-w-0 flex flex-col justify-between space-y-2.5">
          <div className="space-y-2.5">
            {/* Guidance / Info Notice */}
            {infoNotice && (
              <div className="p-3 rounded-2xl bg-purple-950/60 border border-purple-500/40 flex items-start gap-2.5 text-xs font-normal text-purple-200 animate-in fade-in">
                <Info className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
                <div className="flex-1 leading-relaxed">{infoNotice}</div>
              </div>
            )}

            {/* Notifications / Error / Success Banners */}
            {successNotice && (
              <div className="p-3 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 flex items-start gap-2.5 text-xs font-normal text-emerald-200 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div className="flex-1">{successNotice}</div>
              </div>
            )}

            {errorMessage && (
              <div className="p-3 rounded-2xl bg-red-950/60 border border-red-500/40 flex items-start justify-between gap-2.5 text-xs font-normal text-red-200 animate-in fade-in">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{errorMessage}</span>
                </div>
                <button
                  onClick={loadStatus}
                  aria-label="Retry status check"
                  className="p-1 text-red-300 hover:text-white shrink-0 cursor-pointer"
                  title="Retry"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {showRequirementNotice && !connectionState.hasAtLeastOne && (
              <div className="p-3 rounded-2xl bg-amber-950/60 border border-amber-500/40 flex items-start gap-2.5 text-xs font-normal text-amber-200 animate-in fade-in">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  Please connect at least one social media account (Instagram, Facebook, or LinkedIn) to continue onboarding.
                </div>
              </div>
            )}

            {/* Platform Cards */}
            <div className="space-y-2.5">
              {/* Card 1: Instagram */}
              <div className={`group p-3.5 sm:p-4 rounded-2xl border backdrop-blur-md transition-all duration-300 ${
                connectionState.instagram
                  ? "bg-gradient-to-r from-purple-950/40 via-pink-950/25 to-[#16102A]/90 border-pink-500/45 shadow-[0_8px_28px_rgba(240,68,155,0.12)]"
                  : "bg-white/[0.035] border-white/10 hover:border-pink-500/40 hover:bg-white/[0.06] hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(240,68,155,0.12)]"
              }`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="shrink-0 drop-shadow-md transition-transform duration-300 group-hover:scale-105">
                      <InstagramIcon className="w-11 h-11 rounded-2xl shadow-md" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-normal text-white text-base">Instagram</span>

                      </div>
                      <p className="text-xs text-slate-300/80 mt-1 leading-relaxed font-normal">
                        Auto-publish Reels, single images, and carousel posts directly to your Instagram Business account.
                      </p>
                      {connectionState.instagram && connectionState.details?.instagram?.name && (
                        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-pink-300 font-normal">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Connected: <span className="text-white">@{connectionState.details.instagram.name}</span></span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-2 justify-end">
                    {connectionState.instagram ? (
                      <>
                        <span className="px-4 py-2 rounded-full text-xs font-normal text-white bg-gradient-to-r from-emerald-600 to-teal-600 shadow-md flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5" />
                          Connected
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDisconnect("instagram")}
                          disabled={activeDisconnectingPlatform === "instagram"}
                          className="px-3.5 py-2 rounded-full text-xs font-normal text-rose-300 hover:text-white bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          title="Disconnect Instagram account"
                        >
                          {activeDisconnectingPlatform === "instagram" && (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          )}
                          <span>Disconnect</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleConnect("instagram")}
                        disabled={activeConnectingPlatform !== null}
                        className="w-full sm:w-auto px-5 py-2.5 rounded-full text-xs font-normal text-white bg-gradient-to-r from-[#FF3377] via-[#D82672] to-[#B0249D] hover:opacity-95 hover:shadow-[0_6px_20px_rgba(240,68,155,0.4)] active:scale-95 disabled:opacity-50 transition-all shadow-md shadow-pink-600/25 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {activeConnectingPlatform === "instagram" ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Connecting...</span>
                          </>
                        ) : (
                          <>
                            <span>Connect Instagram</span>
                            <ExternalLink className="w-3 h-3 opacity-80" />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Card 2: Facebook */}
              <div className={`group p-3.5 sm:p-4 rounded-2xl border backdrop-blur-md transition-all duration-300 ${
                connectionState.facebook
                  ? "bg-gradient-to-r from-blue-950/40 via-indigo-950/25 to-[#16102A]/90 border-blue-500/45 shadow-[0_8px_28px_rgba(37,99,235,0.12)]"
                  : "bg-white/[0.035] border-white/10 hover:border-blue-500/40 hover:bg-white/[0.06] hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(37,99,235,0.12)]"
              }`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="shrink-0 drop-shadow-md transition-transform duration-300 group-hover:scale-105">
                      <FacebookIcon className="w-11 h-11 rounded-2xl shadow-md" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-normal text-white text-base">Facebook</span>

                      </div>
                      <p className="text-xs text-slate-300/80 mt-1 leading-relaxed font-normal">
                        Distribute marketing campaigns, posts, and announcements directly to your connected Facebook Page.
                      </p>
                      {connectionState.facebook && connectionState.details?.facebook?.name && (
                        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-blue-300 font-normal">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Connected Page: <span className="text-white">{connectionState.details.facebook.name}</span></span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-2 justify-end">
                    {connectionState.facebook ? (
                      <>
                        <span className="px-4 py-2 rounded-full text-xs font-normal text-white bg-gradient-to-r from-emerald-600 to-teal-600 shadow-md flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5" />
                          Connected
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDisconnect("facebook")}
                          disabled={activeDisconnectingPlatform === "facebook"}
                          className="px-3.5 py-2 rounded-full text-xs font-normal text-rose-300 hover:text-white bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          title="Disconnect Facebook account"
                        >
                          {activeDisconnectingPlatform === "facebook" && (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          )}
                          <span>Disconnect</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleConnect("facebook")}
                        disabled={activeConnectingPlatform !== null}
                        className="w-full sm:w-auto px-5 py-2.5 rounded-full text-xs font-normal text-white [&_*]:!text-white bg-gradient-to-r from-[#1877F2] to-[#0A58CA] hover:opacity-95 hover:shadow-[0_6px_20px_rgba(24,119,242,0.4)] active:scale-95 disabled:opacity-50 transition-all shadow-md shadow-blue-600/25 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {activeConnectingPlatform === "facebook" ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Connecting...</span>
                          </>
                        ) : (
                          <>
                            <span>Connect Facebook</span>
                            <ExternalLink className="w-3 h-3 opacity-80" />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Card 3: LinkedIn */}
              <div className={`group p-3.5 sm:p-4 rounded-2xl border backdrop-blur-md transition-all duration-300 ${
                connectionState.linkedin
                  ? "bg-gradient-to-r from-cyan-950/40 via-blue-950/25 to-[#16102A]/90 border-cyan-500/45 shadow-[0_8px_28px_rgba(6,182,212,0.12)]"
                  : "bg-white/[0.035] border-white/10 hover:border-cyan-500/40 hover:bg-white/[0.06] hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(6,182,212,0.12)]"
              }`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="shrink-0 drop-shadow-md transition-transform duration-300 group-hover:scale-105">
                      <LinkedInIcon className="w-11 h-11 rounded-2xl shadow-md" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-normal text-white text-base">LinkedIn</span>

                      </div>
                      <p className="text-xs text-slate-300/80 mt-1 leading-relaxed font-normal">
                        Publish professional content, thought leadership, and product launches to your LinkedIn Company Page.
                      </p>
                      {connectionState.linkedin && connectionState.details?.linkedin?.name && (
                        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-cyan-300 font-normal">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Connected: <span className="text-white">{connectionState.details.linkedin.name}</span></span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-2 justify-end">
                    {connectionState.linkedin ? (
                      <>
                        <span className="px-4 py-2 rounded-full text-xs font-normal text-white bg-gradient-to-r from-emerald-600 to-teal-600 shadow-md flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5" />
                          Connected
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDisconnect("linkedin")}
                          disabled={activeDisconnectingPlatform === "linkedin"}
                          className="px-3.5 py-2 rounded-full text-xs font-normal text-rose-300 hover:text-white bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          title="Disconnect LinkedIn account"
                        >
                          {activeDisconnectingPlatform === "linkedin" && (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          )}
                          <span>Disconnect</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleConnect("linkedin")}
                        disabled={activeConnectingPlatform !== null}
                        className="w-full sm:w-auto px-5 py-2.5 rounded-full text-xs font-normal text-white [&_*]:!text-white bg-gradient-to-r from-[#0A66C2] to-[#004182] hover:opacity-95 hover:shadow-[0_6px_20px_rgba(10,102,194,0.4)] active:scale-95 disabled:opacity-50 transition-all shadow-md shadow-cyan-600/25 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {activeConnectingPlatform === "linkedin" ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Connecting...</span>
                          </>
                        ) : (
                          <>
                            <span>Connect LinkedIn</span>
                            <ExternalLink className="w-3 h-3 opacity-80" />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footnote / Trust info */}
          <div className="px-3.5 py-2 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-[11px] font-normal text-slate-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              Official Meta &amp; LinkedIn OAuth 2.0. Passwords are never stored.
            </span>
            <span className="text-slate-400/90">Enterprise Grade Security</span>
          </div>
        </div>
      </div>
      </div>
    </div>
  );

  if (!isModal) {
    return content;
  }

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-slate-950/60 dark:bg-black/80 backdrop-blur-md animate-in fade-in duration-300"
    >
      {content}
    </div>
  );
}
