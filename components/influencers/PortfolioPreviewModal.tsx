"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  Film,
  FolderGit2,
  Globe,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import influencerService, { InfluencerProfile } from "@/services/influencer.service";

interface PortfolioPreviewModalProps {
  open: boolean;
  onClose: () => void;
  creatorId: string | null;
  initialCreator?: Partial<InfluencerProfile> | null;
  onSendCollaboration: (creator: InfluencerProfile) => void;
}

const resolveMediaUrl = (url?: string | null) => {
  if (!url || typeof url !== "string" || url === "null" || url === "undefined") {
    return "";
  }
  const trimmed = url.trim();
  if (
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  ) {
    return trimmed;
  }
  const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
  const cleanBase = backendUrl.replace(/\/+$/, "");
  return `${cleanBase}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
};

const isVideoSample = (item: any) => {
  const t = String(item?.media_type || item?.type || "").toLowerCase();
  const u = String(item?.video_url || item?.url || item?.media_url || "").toLowerCase();
  return t === "video" || /\.(mp4|mov|webm)(\?|$)/i.test(u);
};

export function PortfolioPreviewModal({
  open,
  onClose,
  creatorId,
  initialCreator,
  onSendCollaboration,
}: PortfolioPreviewModalProps) {
  const [creator, setCreator] = useState<InfluencerProfile | null>(
    (initialCreator as InfluencerProfile) || null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !creatorId) return;
    let active = true;
    setLoading(true);
    setError(null);
    if (initialCreator) {
      setCreator(initialCreator as InfluencerProfile);
    }
    influencerService
      .getInfluencerPublicProfile(creatorId)
      .then((res) => {
        if (!active) return;
        if (res.success && res.data) {
          setCreator(res.data);
        } else if (!initialCreator) {
          setError("Unable to load creator portfolio.");
        }
      })
      .catch(() => {
        if (active && !initialCreator) {
          setError("Failed to fetch creator portfolio.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open, creatorId, initialCreator]);

  if (!open || !creatorId) return null;

  const displayName =
    creator?.full_name || creator?.fullName || creator?.username || "Creator";
  const username = (creator?.username || "").replace(/^@/, "");
  const avatar = resolveMediaUrl(creator?.profile_image);
  const niches: string[] = Array.isArray(creator?.niches) && creator.niches.length > 0
    ? creator.niches
    : [creator?.category || (creator as any)?.niche || ""].filter(Boolean);
  const portfolioItems: any[] = Array.isArray(creator?.portfolio)
    ? creator.portfolio
    : Array.isArray((creator as any)?.portfolio_preview)
    ? (creator as any).portfolio_preview
    : [];

  const verStatus = String(
    (creator as any)?.verification_status ||
      ((creator as any)?.is_verified ? "VERIFIED" : "UNVERIFIED")
  ).toUpperCase();
  const isVerified = verStatus === "VERIFIED";

  const detailHref = `/influencers/${encodeURIComponent(
    creator?.user_id || creator?.id || creatorId
  )}`;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-3xl rounded-2xl bg-[#0e101c] border border-white/15 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 bg-[#121426] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-full bg-white/10 border border-[#be32ff]/40 overflow-hidden flex items-center justify-center shrink-0">
              {avatar ? (
                <img src={avatar} alt={displayName} className="w-full h-full object-cover" />
              ) : (
                <span className="text-lg font-bold text-[#d877ff]">
                  {displayName.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-white truncate">{displayName}</h3>
                {isVerified ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    <ShieldCheck className="w-3 h-3" /> Verified
                  </span>
                ) : verStatus === "PENDING_REVIEW" ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    <Sparkles className="w-3 h-3" /> Pending Review
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/5 text-slate-300 border border-white/15">
                    <ShieldAlert className="w-3 h-3" /> Unverified
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                {username && <span>@{username}</span>}
                {creator?.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#ec4899]" /> {creator.location}
                  </span>
                )}
                {typeof creator?.follower_count === "number" && creator.follower_count > 0 && (
                  <span className="inline-flex items-center gap-1 text-slate-300">
                    <Users className="w-3 h-3 text-[#be32ff]" />
                    {creator.follower_count.toLocaleString()} followers
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div
          data-lenis-prevent
          className="p-6 overflow-y-auto overscroll-contain space-y-5 flex-1 custom-scrollbar"
        >
          {error && (
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-xs text-rose-200">
              {error}
            </div>
          )}

          {loading && portfolioItems.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-400">
              <Loader2 className="w-7 h-7 animate-spin text-[#be32ff]" />
              <span className="text-xs">Loading creator portfolio...</span>
            </div>
          ) : (
            <>
              {creator?.bio && (
                <p className="text-sm text-slate-300 leading-relaxed">{creator.bio}</p>
              )}

              {niches.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {niches.map((n) => (
                    <span
                      key={n}
                      className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-200"
                    >
                      {n}
                    </span>
                  ))}
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <FolderGit2 className="w-4 h-4 text-[#ec4899]" />
                    Portfolio &amp; Work Samples ({portfolioItems.length})
                  </h4>
                  {loading && (
                    <span className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin" /> Syncing...
                    </span>
                  )}
                </div>

                {portfolioItems.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center">
                    <FolderGit2 className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                    <p className="text-xs font-medium text-slate-300">
                      No public portfolio samples uploaded yet
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Send a collaboration request to discuss campaign deliverables directly.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {portfolioItems.map((item, idx) => {
                      const mediaSrc = resolveMediaUrl(
                        item.video_url ||
                          item.image_url ||
                          item.media_url ||
                          item.url ||
                          item.thumbnail_url
                      );
                      const isVideo = isVideoSample(item);
                      const sampleUrl = resolveMediaUrl(item.post_url || item.url || item.media_url || item.link);
                      return (
                        <div
                          key={item.id || idx}
                          className="rounded-xl bg-[#151828] border border-white/10 overflow-hidden flex flex-col justify-between"
                        >
                          <div className="h-40 w-full bg-black/50 flex items-center justify-center overflow-hidden">
                            {mediaSrc && isVideo ? (
                              <video
                                src={mediaSrc}
                                controls
                                preload="metadata"
                                className="w-full h-full object-cover"
                              />
                            ) : mediaSrc &&
                              (item.media_type === "image" ||
                                item.type === "image" ||
                                /\.(png|jpe?g|webp|gif)(\?|$)/i.test(mediaSrc) ||
                                item.thumbnail_url) ? (
                              <img
                                src={resolveMediaUrl(item.thumbnail_url) || mediaSrc}
                                alt={item.title || `Work sample ${idx + 1}`}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="flex flex-col items-center gap-1.5 text-slate-500">
                                {isVideo ? <Film className="w-6 h-6" /> : <ImageIcon className="w-6 h-6" />}
                                <span className="text-[10px] uppercase">
                                  {item.media_type || item.type || "Sample"}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="p-3.5 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <h5 className="text-xs font-bold text-white line-clamp-1">
                                {item.title || item.platform || `Work Sample ${idx + 1}`}
                              </h5>
                              {item.platform && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-slate-300 shrink-0">
                                  {item.platform}
                                </span>
                              )}
                            </div>
                            {(item.description || item.caption) && (
                              <p className="text-[11px] text-slate-400 line-clamp-2">
                                {item.description || item.caption}
                              </p>
                            )}
                            {sampleUrl && (
                              <a
                                href={sampleUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] text-[#d877ff] hover:underline pt-1"
                              >
                                View Sample <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-white/10 bg-[#121426] flex flex-wrap items-center justify-between gap-3">
          <Link href={detailHref} onClick={onClose}>
            <Button
              variant="outline"
              className="bg-white/5 border-white/10 hover:bg-white/10 text-white text-xs h-9"
            >
              <Globe className="w-3.5 h-3.5 mr-1.5" /> Open Full Profile
            </Button>
          </Link>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              onClick={onClose}
              className="text-slate-300 hover:text-white text-xs h-9"
            >
              Close
            </Button>
            {creator && (
              <Button
                onClick={() => {
                  onClose();
                  onSendCollaboration(creator);
                }}
                className="bg-gradient-to-r from-[#be32ff] to-[#ec4899] hover:opacity-95 text-white font-semibold text-xs h-9 border-0"
              >
                <Send className="w-3.5 h-3.5 mr-1.5" /> Send Collaboration Request
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
