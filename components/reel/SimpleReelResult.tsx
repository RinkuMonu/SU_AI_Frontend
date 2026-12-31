"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ReelJobStatus } from "@/types/reel";
import { getBaseUrl } from "@/lib/api";
import { socialService, SocialPlatformStatusItem } from "@/services/social.service";
import { usePublishPermission } from "@/hooks/usePublishPermission";
import {
  Download,
  Send,
  Copy,
  Check,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Plus,
  Share2,
  ChevronRight,
  ExternalLink,
  Settings2,
  Smartphone,
  Square,
  Monitor,
} from "lucide-react";

interface SimpleReelResultProps {
  result: ReelJobStatus;
  aspectRatio?: "9:16" | "1:1" | "16:9";
  onAspectRatioChange?: (ratio: "9:16" | "1:1" | "16:9") => void;
  isReframing?: boolean;
  onRegenerate?: () => void;
  onNewReel?: () => void;
  isRegenerating?: boolean;
}

function resolveMediaUrl(url?: string): string {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  return `${getBaseUrl()}${url.startsWith("/") ? "" : "/"}${url}`;
}

type SocialPlatform = "instagram" | "facebook" | "linkedin";

const InstagramBrandIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const FacebookBrandIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const LinkedinBrandIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

const PUBLISH_PLATFORMS: Array<{
  id: SocialPlatform;
  name: string;
  subtitle: string;
  iconBg: string;
  Icon: ({ className }: { className?: string }) => React.JSX.Element;
}> = [
  {
    id: "instagram",
    name: "Instagram",
    subtitle: "Share as an Instagram Reel",
    iconBg: "bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white shadow-pink-500/20",
    Icon: InstagramBrandIcon,
  },
  {
    id: "facebook",
    name: "Facebook",
    subtitle: "Post to your Facebook Page",
    iconBg: "bg-[#1877F2] text-white shadow-blue-500/20",
    Icon: FacebookBrandIcon,
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    subtitle: "Share as a LinkedIn Video",
    iconBg: "bg-[#0A66C2] text-white shadow-sky-600/20",
    Icon: LinkedinBrandIcon,
  },
];

export function SimpleReelPlayer({
  result,
  aspectRatio = "9:16",
  onAspectRatioChange,
  isReframing = false,
  onRegenerate,
  onNewReel,
  isRegenerating = false,
}: SimpleReelResultProps) {
  const videoSrc = resolveMediaUrl(result.video_url);
  const aspectClass =
    aspectRatio === "1:1"
      ? "max-w-[340px] aspect-square"
      : aspectRatio === "16:9"
        ? "max-w-full aspect-video"
        : "max-w-[270px] aspect-[9/16]";
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishing, setPublishing] = useState<SocialPlatform | null>(null);
  const [publishMsg, setPublishMsg] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );
  const [platformStatus, setPlatformStatus] = useState<
    Record<SocialPlatform, SocialPlatformStatusItem> | null
  >(null);
  const [loadingPlatforms, setLoadingPlatforms] = useState(false);
  const publishDialogRef = useRef<HTMLDialogElement>(null);

  const { canPublish } = usePublishPermission();

  useEffect(() => {
    const dialog = publishDialogRef.current;
    if (!dialog) return;

    if (showPublishModal) {
      if (!dialog.open) {
        dialog.showModal();
      }
      setLoadingPlatforms(true);
      socialService
        .getPlatforms()
        .then((res) => {
          if (res?.platforms) {
            setPlatformStatus(res.platforms);
          }
        })
        .catch(() => {})
        .finally(() => setLoadingPlatforms(false));
    } else if (dialog.open) {
      dialog.close();
    }
  }, [showPublishModal]);

  useEffect(() => {
    const dialog = publishDialogRef.current;
    if (!dialog) return;

    // Fallback light-dismiss for browsers without native closedby support
    if ("closedBy" in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const handlePublish = async (platform: SocialPlatform) => {
    const reelId = result.job_id || (result as any)._id || (result as any).id;
    setPublishing(platform);
    setPublishMsg(null);
    try {
      if (!reelId) throw new Error("Reel ID not found.");
      if (platform === "instagram") {
        await socialService.publishToInstagram(reelId);
      } else if (platform === "facebook") {
        await socialService.publishToFacebook(reelId);
      } else {
        await socialService.publishToLinkedin(reelId);
      }
      setShowPublishModal(false);
      setPublishMsg({
        type: "success",
        text: `Published reel to ${platform.charAt(0).toUpperCase() + platform.slice(1)}!`,
      });
    } catch (err: any) {
      setPublishMsg({
        type: "error",
        text: err?.response?.data?.detail || err?.message || `Failed to publish to ${platform}`,
      });
    } finally {
      setPublishing(null);
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0d1123]/90 p-5 shadow-xl space-y-4">
      {onAspectRatioChange && (
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Frame Format
          </span>
          <div
            role="group"
            aria-label="Switch reel aspect ratio"
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] p-1"
          >
            {(
              [
                { value: "9:16", label: "Story 9:16", Icon: Smartphone },
                { value: "1:1", label: "Square 1:1", Icon: Square },
                { value: "16:9", label: "16:9", Icon: Monitor },
              ] as const
            ).map(({ value, label, Icon }) => (
              <button
                key={value}
                type="button"
                disabled={isReframing || isRegenerating}
                aria-pressed={aspectRatio === value}
                onClick={() => onAspectRatioChange(value)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                  aspectRatio === value
                    ? "bg-purple-600 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10"
                }`}
              >
                <Icon className="w-3 h-3" />
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Clean Video Player */}
      <div className={`relative mx-auto w-full ${aspectClass} rounded-2xl overflow-hidden bg-black border border-white/10 shadow-lg transition-all duration-300`}>
        {videoSrc ? (
          <video
            key={videoSrc}
            src={videoSrc}
            controls
            autoPlay
            loop
            playsInline
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-slate-400 p-4 text-center">
            Video URL unavailable
          </div>
        )}

        {isReframing && (
          <div
            role="status"
            aria-live="polite"
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-slate-950/75 backdrop-blur-sm p-4 text-center"
          >
            <progress aria-label="Adjusting video frame" className="loading-spinner" />
            <p className="text-xs font-semibold text-white">
              Adjusting video to {aspectRatio} frame...
            </p>
          </div>
        )}
      </div>

      {(result.provider_status === "quota_exhausted_fallback" ||
        (result.provider_error || "").toLowerCase().includes("credit")) && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-700 dark:text-amber-300 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Runway AI credits are currently exhausted on the connected Runway API account, so this video was built with multi-scene AI image fallback instead of live Runway motion animation. Top up Runway credits to restore full AI video animation.
          </span>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {videoSrc && (
          <a
            href={videoSrc}
            download={`reel-${result.job_id || "video"}.mp4`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-w-[110px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-white text-xs font-semibold hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Download HD
          </a>
        )}

        {onRegenerate && (
          <button
            type="button"
            disabled={isRegenerating}
            onClick={onRegenerate}
            className="flex-1 min-w-[110px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-white text-xs font-semibold hover:bg-slate-200 dark:hover:bg-white/10 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isRegenerating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RotateCcw className="w-3.5 h-3.5" />
            )}
            Regenerate
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            setPublishMsg(null);
            setShowPublishModal(true);
          }}
          className="flex-1 min-w-[110px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#8b5cf6] via-[#c026d3] to-[#ec4899] text-white text-xs font-semibold shadow-[0_6px_20px_rgba(168,85,247,0.3)] hover:opacity-95 transition-all cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          Publish Reel
        </button>

        {onNewReel && (
          <button
            type="button"
            onClick={onNewReel}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 text-xs font-medium hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Reel
          </button>
        )}
      </div>

      {publishMsg && (
        <div
          className={`rounded-xl px-3 py-2 text-xs font-medium flex items-center gap-2 ${
            publishMsg.type === "success"
              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
              : "bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/20"
          }`}
        >
          {publishMsg.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{publishMsg.text}</span>
        </div>
      )}

      {/* Modern Publish Reel Modal */}
      <dialog
        ref={publishDialogRef}
        aria-labelledby="publish-reel-dialog-title"
        onClose={() => setShowPublishModal(false)}
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-auto w-[calc(100%-2rem)] max-w-[440px] rounded-3xl border-0 bg-transparent p-0 text-left shadow-none outline-none backdrop:bg-slate-950/65 backdrop:backdrop-blur-md"
      >
        <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 dark:border-white/15 bg-white dark:bg-[#140d26] text-slate-900 dark:text-white shadow-[0_24px_70px_-15px_rgba(15,23,42,0.35)] dark:shadow-[0_24px_70px_-15px_rgba(0,0,0,0.75)]">
          {/* Top Brand Accent Bar */}
          <div className="h-1 w-full bg-gradient-to-r from-[#8b5cf6] via-[#d946ef] to-[#fc9a5d]" />

          <div className="p-6 space-y-5">
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#8b5cf6] via-[#c026d3] to-[#ec4899] text-white shadow-lg shadow-purple-500/25 flex items-center justify-center shrink-0">
                  <Share2 className="w-5 h-5" />
                </div>
                <div>
                  <h2
                    id="publish-reel-dialog-title"
                    className="text-lg font-bold tracking-tight text-slate-900 dark:text-white"
                  >
                    Publish Reel
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Select a connected social channel to publish now
                  </p>
                </div>
              </div>

              <button
                type="button"
                autoFocus
                aria-label="Close publish dialog"
                onClick={() => setShowPublishModal(false)}
                className="p-2 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Connection / Error Alert */}
            {publishMsg?.type === "error" && (
              <div className="rounded-2xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/90 dark:bg-rose-500/10 p-3.5 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 mt-0.5">
                  <AlertCircle className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                  <p className="text-xs font-medium leading-relaxed text-rose-700 dark:text-rose-200">
                    {publishMsg.text}
                  </p>
                  {publishMsg.text.toLowerCase().includes("connect") && (
                    <Link
                      href="/social-platforms"
                      onClick={() => setShowPublishModal(false)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white px-2.5 py-1.5 text-[11px] font-semibold shadow-sm transition-colors"
                    >
                      Connect Account
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* Platform Cards */}
            <div className="space-y-2.5">
              {PUBLISH_PLATFORMS.map(({ id, name, subtitle, iconBg, Icon }) => {
                const status = platformStatus?.[id];
                const isConnected = Boolean(status?.connected && !status?.reauthorization_required);
                const isCurrentPublishing = publishing === id;

                return (
                    <button
                    key={id}
                    type="button"
                    disabled={publishing !== null || !canPublish}
                    title={!canPublish ? "Draft-Only mode: Ask your Business Owner to enable publishing permission" : undefined}
                    onClick={() => handlePublish(id)}
                    className="group w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/75 dark:bg-white/[0.04] hover:bg-white dark:hover:bg-white/[0.08] hover:border-purple-400/60 dark:hover:border-purple-400/40 hover:shadow-md hover:shadow-purple-500/10 transition-all duration-200 text-left disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-md transition-transform duration-200 group-hover:scale-105 ${iconBg}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-slate-900 dark:text-white">
                            {name}
                          </span>
                          {!loadingPlatforms && platformStatus && (
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                isConnected
                                  ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25"
                                  : "bg-slate-200/80 dark:bg-white/10 text-slate-600 dark:text-slate-300"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  isConnected ? "bg-emerald-500" : "bg-slate-400"
                                }`}
                              />
                              {isConnected ? "Connected" : "Not connected"}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {isConnected && status?.account_name
                            ? status.account_name
                            : subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-1.5">
                      {isCurrentPublishing ? (
                        <Loader2 className="w-4 h-4 animate-spin text-purple-600 dark:text-purple-400" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600 dark:group-hover:text-purple-400 group-hover:translate-x-0.5 transition-all" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Footer */}
            <div className="pt-2 border-t border-slate-100 dark:border-white/10 flex items-center justify-between gap-3">
              <Link
                href="/social-platforms"
                onClick={() => setShowPublishModal(false)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-purple-600 dark:text-purple-300 hover:text-purple-700 dark:hover:text-purple-200 transition-colors"
              >
                <Settings2 className="w-3.5 h-3.5" />
                Manage Social Platforms
              </Link>
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                className="px-3.5 py-1.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}

export function SimpleCaptionCard({ result }: SimpleReelResultProps) {
  const [copied, setCopied] = useState(false);

  const caption = result.caption || result.script?.caption || "";
  const hashtags = (result.hashtags || result.script?.hashtags || []).map((h) =>
    h.startsWith("#") ? h : `#${h}`
  );

  if (!caption && hashtags.length === 0) return null;

  const fullText = [caption, hashtags.join(" ")].filter(Boolean).join("\n\n");

  const handleCopy = () => {
    navigator.clipboard?.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0d1123]/90 p-5 shadow-xl space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          Caption &amp; Hashtags
        </h3>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs font-semibold text-purple-600 dark:text-purple-300 hover:bg-purple-500/20 transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied" : "Copy All"}
        </button>
      </div>

      {caption && (
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed">
          {caption}
        </p>
      )}

      {hashtags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {hashtags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.06] text-[11px] font-medium text-purple-600 dark:text-purple-300"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
