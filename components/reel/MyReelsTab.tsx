"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { reelService } from "@/services/reel.service";
import { Reel } from "@/types/reel";
import { getBaseUrl } from "@/lib/api";
import {
  Plus,
  Play,
  Download,
  Trash2,
  Loader2,
  Film,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
} from "lucide-react";

interface MyReelsTabProps {
  onCreateNew: () => void;
  refreshTrigger?: number;
}

type StatusFilter = "all" | "completed" | "processing" | "failed";

const PROCESSING_STATUSES = new Set([
  "queued",
  "processing",
  "planning",
  "generating_script",
  "generating_voice",
  "generating_video",
  "composing",
]);

function normalizeStatus(status?: string): "completed" | "processing" | "failed" {
  const s = (status || "").toLowerCase();
  if (s === "completed") return "completed";
  if (s === "failed" || s === "error") return "failed";
  if (PROCESSING_STATUSES.has(s)) return "processing";
  return "processing";
}

function formatDuration(seconds?: number): string {
  if (!seconds || seconds <= 0) return "--:--";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatRelativeDate(dateStr?: string): string {
  if (!dateStr) return "Recently";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "Recently";

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((startOfToday.getTime() - startOfDate.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function resolveMediaUrl(url?: string): string {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  return `${getBaseUrl()}${url.startsWith("/") ? "" : "/"}${url}`;
}

function isImageUrl(url?: string): boolean {
  if (!url) return false;
  const clean = url.split("?")[0].toLowerCase();
  return !clean.endsWith(".mp4") && !clean.endsWith(".mov") && !clean.endsWith(".webm") && !clean.endsWith(".mkv");
}

function getReelTitle(reel: Reel): string {
  const anyReel = reel as Reel & {
    product_name?: string;
    prompt?: string;
    custom_prompt?: string;
  };
  return (
    reel.script?.title ||
    anyReel.product_name ||
    anyReel.custom_prompt ||
    anyReel.prompt ||
    reel.caption ||
    "AI Generated Reel"
  );
}

export function MyReelsTab({ onCreateNew, refreshTrigger = 0 }: MyReelsTabProps) {
  const [reels, setReels] = useState<Reel[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [previewReel, setPreviewReel] = useState<Reel | null>(null);
  const [failedThumbs, setFailedThumbs] = useState<Record<string, boolean>>({});

  const fetchReels = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await reelService.getReels();
      setReels(Array.isArray(res?.data) ? res.data : []);
    } catch {
      if (!silent) setReels([]);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReels(false);
  }, [fetchReels, refreshTrigger]);

  // Auto-poll when any reel is still processing
  useEffect(() => {
    const hasProcessing = reels.some((r) => normalizeStatus(r.status) === "processing");
    if (!hasProcessing) return;

    const timer = setInterval(() => {
      fetchReels(true);
    }, 8000);
    return () => clearInterval(timer);
  }, [reels, fetchReels]);

  const stats = useMemo(() => {
    let completed = 0;
    let processing = 0;
    let failed = 0;
    for (const r of reels) {
      const s = normalizeStatus(r.status);
      if (s === "completed") completed++;
      else if (s === "processing") processing++;
      else failed++;
    }
    return { total: reels.length, completed, processing, failed };
  }, [reels]);

  const filteredReels = useMemo(() => {
    if (filter === "all") return reels;
    return reels.filter((r) => normalizeStatus(r.status) === filter);
  }, [reels, filter]);

  const handleDelete = async (reelId: string) => {
    setDeletingId(reelId);
    try {
      await reelService.deleteReel(reelId);
      setReels((prev) => prev.filter((r) => r._id !== reelId));
      if (previewReel?._id === reelId) setPreviewReel(null);
    } catch {
      // Keep item if delete fails
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
            My Reels
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Manage all your AI-generated videos
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#8b5cf6] via-[#c026d3] to-[#ec4899] text-white text-xs sm:text-sm font-semibold shadow-[0_6px_20px_rgba(168,85,247,0.3)] hover:opacity-95 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Create Reel
        </button>
      </div>

      {/* 3 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0d1123]/90 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Reels</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{stats.total}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/20 flex items-center justify-center text-purple-500 dark:text-purple-300">
            <Film className="w-5 h-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0d1123]/90 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Completed</p>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
              {stats.completed}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center text-emerald-500 dark:text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0d1123]/90 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Processing</p>
            <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
              {stats.processing}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/20 flex items-center justify-center text-amber-500 dark:text-amber-400">
            <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: "all", label: "All" },
            { key: "completed", label: "Completed" },
            { key: "processing", label: "Processing" },
            { key: "failed", label: "Failed" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              filter === tab.key
                ? "bg-purple-600 text-white shadow-sm"
                : "bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:bg-slate-200/70 dark:hover:bg-white/10"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Reels Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-[#0d1123]/60 overflow-hidden animate-pulse"
            >
              <div className="aspect-[9/16] bg-slate-200 dark:bg-white/5" />
              <div className="p-3.5 space-y-2">
                <div className="h-4 w-3/4 bg-slate-200 dark:bg-white/10 rounded" />
                <div className="h-3 w-1/2 bg-slate-200 dark:bg-white/10 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredReels.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-white/15 bg-white/50 dark:bg-[#0d1123]/50 py-14 px-6 text-center">
          <Film className="w-10 h-10 text-purple-400 mx-auto mb-3 opacity-80" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            {filter === "all" ? "No reels yet" : `No ${filter} reels`}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            {filter === "all"
              ? "Enter a prompt in Create Reel to generate your first ready-to-use 9:16 video."
              : "Try switching the filter or create a new reel."}
          </p>
          {filter === "all" && (
            <button
              type="button"
              onClick={onCreateNew}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold hover:bg-purple-500 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Create Your First Reel
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredReels.map((reel) => {
            const normStatus = normalizeStatus(reel.status);
            const videoSrc = resolveMediaUrl(reel.video_url);
            const thumbSrc = resolveMediaUrl(reel.thumbnail_url);
            const title = getReelTitle(reel);
            const durationText =
              normStatus === "processing" ? "--:--" : formatDuration(reel.duration);

            return (
              <div
                key={reel._id}
                className="group rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0d1123]/90 overflow-hidden shadow-md hover:border-purple-500/40 transition-all flex flex-col"
              >
                {/* 9:16 Media Thumbnail */}
                <div
                  onClick={() => {
                    if (normStatus === "completed" && videoSrc) setPreviewReel(reel);
                  }}
                  className={`relative aspect-[9/16] bg-slate-900 overflow-hidden ${
                    normStatus === "completed" && videoSrc ? "cursor-pointer" : ""
                  }`}
                >
                  {normStatus === "completed" && thumbSrc && isImageUrl(thumbSrc) && !failedThumbs[reel._id] ? (
                    <img
                      src={thumbSrc}
                      alt={title}
                      onError={() =>
                        setFailedThumbs((prev) => ({ ...prev, [reel._id]: true }))
                      }
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : normStatus === "completed" && videoSrc ? (
                    <video
                      src={`${videoSrc}#t=0.5`}
                      muted
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#14102b] to-[#0a0818] text-slate-300 p-4 text-center">
                      {normStatus === "processing" ? (
                        <>
                          <Loader2 className="w-8 h-8 text-purple-400 animate-spin mb-2" />
                          <span className="text-xs font-medium text-purple-200">
                            Generating reel...
                          </span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-8 h-8 text-red-400 mb-2" />
                          <span className="text-xs font-medium text-red-300">
                            Generation failed
                          </span>
                        </>
                      )}
                    </div>
                  )}

                  {/* Duration Badge */}
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-sm text-[11px] font-mono font-semibold text-white">
                    {durationText}
                  </span>

                  {/* Center Play Overlay for Completed */}
                  {normStatus === "completed" && videoSrc && (
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-lg">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Details */}
                <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-1">
                      {title}
                    </h3>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          normStatus === "completed"
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                            : normStatus === "processing"
                              ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                              : "bg-red-500/15 text-red-600 dark:text-red-400"
                        }`}
                      >
                        {normStatus === "completed"
                          ? "Completed"
                          : normStatus === "processing"
                            ? "Processing"
                            : "Failed"}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatRelativeDate(reel.created_at)}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-white/5">
                    {normStatus === "completed" && videoSrc ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewReel(reel)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-300 text-xs font-medium hover:bg-purple-500/20 transition-colors cursor-pointer"
                        >
                          <Play className="w-3 h-3" />
                          Play
                        </button>
                        <a
                          href={videoSrc}
                          download={`reel-${reel._id}.mp4`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
                        >
                          <Download className="w-3 h-3" />
                        </a>
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400">
                        {normStatus === "processing" ? "In progress..." : "Unavailable"}
                      </span>
                    )}

                    <button
                      type="button"
                      disabled={deletingId === reel._id}
                      onClick={() => handleDelete(reel._id)}
                      title="Delete reel"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {deletingId === reel._id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Video Preview Modal */}
      {previewReel && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewReel(null)}
        >
          <div
            className="relative w-full max-w-sm rounded-3xl bg-[#0d1123] border border-white/15 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <p className="text-sm font-semibold text-white truncate pr-4">
                {getReelTitle(previewReel)}
              </p>
              <button
                type="button"
                onClick={() => setPreviewReel(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="aspect-[9/16] bg-black">
              <video
                src={resolveMediaUrl(previewReel.video_url)}
                controls
                autoPlay
                playsInline
                className="w-full h-full object-contain"
              />
            </div>

            <div className="p-3 flex items-center justify-end gap-2 border-t border-white/10">
              <a
                href={resolveMediaUrl(previewReel.video_url)}
                download={`reel-${previewReel._id}.mp4`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#8b5cf6] to-[#ec4899] text-white text-xs font-semibold hover:opacity-95"
              >
                <Download className="w-3.5 h-3.5" />
                Download Reel
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
