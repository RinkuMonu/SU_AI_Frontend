"use client";

import { useEffect, useState, useCallback } from "react";
import api, { getBaseUrl } from "@/lib/api";
import { PPTGenerationResponse } from "@/components/ppt/pptGenerationStore";
import {
  Plus,
  Download,
  Trash2,
  Loader2,
  Presentation,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  FileText,
} from "lucide-react";

interface PresentationSummary {
  presentation_id: string;
  deck_title: string;
  filename: string;
  slide_count: number;
  design_theme: string;
  created_at: string;
  download_url: string;
  preview_url: string;
}

interface MyPPTsTabProps {
  onCreateNew: () => void;
  refreshTrigger?: number;
}

function resolvePPTUrl(path?: string): string {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${getBaseUrl()}${path.startsWith("/") ? "" : "/"}${path}`;
}

function formatRelativeDate(dateStr?: string): string {
  if (!dateStr) return "Recently";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "Recently";
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round(
    (startToday.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function MyPPTsTab({ onCreateNew, refreshTrigger = 0 }: MyPPTsTabProps) {
  const [items, setItems] = useState<PresentationSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [previewDeck, setPreviewDeck] = useState<PPTGenerationResponse | null>(null);
  const [previewSlideIdx, setPreviewSlideIdx] = useState(0);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<PresentationSummary[]>("/api/v1/ppt/history?limit=30");
      const list = Array.isArray(res.data) ? res.data : [];
      list.sort(
        (a, b) =>
          (new Date(b.created_at).getTime() || 0) -
          (new Date(a.created_at).getTime() || 0)
      );
      setItems(list);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory, refreshTrigger]);

  const handlePreview = async (id: string) => {
    try {
      const res = await api.get<PPTGenerationResponse>(
        `/api/v1/ppt/${encodeURIComponent(id)}/preview`
      );
      setPreviewDeck(res.data);
      setPreviewSlideIdx(0);
    } catch {
      // Ignore preview load failure
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await api.delete(`/api/v1/ppt/${encodeURIComponent(id)}`);
      setItems((prev) => prev.filter((item) => item.presentation_id !== id));
      if (previewDeck?.presentation_id === id) setPreviewDeck(null);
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
            My PPTs
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Manage all your AI-generated presentations
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#8b5cf6] via-[#c026d3] to-[#ec4899] text-white text-xs sm:text-sm font-semibold shadow-[0_6px_20px_rgba(168,85,247,0.3)] hover:opacity-95 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Create PPT
        </button>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-[#0d1123]/60 overflow-hidden animate-pulse"
            >
              <div className="aspect-video bg-slate-200 dark:bg-white/5" />
              <div className="p-4 space-y-2">
                <div className="h-4 w-3/4 bg-slate-200 dark:bg-white/10 rounded" />
                <div className="h-3 w-1/2 bg-slate-200 dark:bg-white/10 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-white/15 bg-white/50 dark:bg-[#0d1123]/50 py-14 px-6 text-center">
          <Presentation className="w-10 h-10 text-purple-400 mx-auto mb-3 opacity-80" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            No presentations yet
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            Enter a prompt in Create PPT to generate your first ready-to-use presentation.
          </p>
          <button
            type="button"
            onClick={onCreateNew}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold hover:bg-purple-500 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Your First PPT
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => {
            const cacheTag = encodeURIComponent(item.created_at || "");
            const firstSlideImg = resolvePPTUrl(
              `/api/v1/ppt/${encodeURIComponent(item.presentation_id)}/slides/1.png${cacheTag ? `?t=${cacheTag}` : ""}`
            );
            const downloadHref = resolvePPTUrl(item.download_url);

            return (
              <div
                key={item.presentation_id}
                className="group rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0d1123]/90 overflow-hidden shadow-md hover:border-purple-500/40 transition-all flex flex-col"
              >
                <div
                  onClick={() => handlePreview(item.presentation_id)}
                  className="relative aspect-video bg-slate-900 overflow-hidden cursor-pointer"
                >
                  <img
                    src={firstSlideImg}
                    alt={item.deck_title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/70 text-[11px] font-semibold text-white">
                    {item.slide_count} Slides
                  </span>
                  <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-10 h-10 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-lg">
                      <Eye className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-1">
                      {item.deck_title}
                    </h3>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-purple-500/15 text-purple-600 dark:text-purple-300">
                        {item.design_theme}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatRelativeDate(item.created_at)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-white/5">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handlePreview(item.presentation_id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-300 text-xs font-medium hover:bg-purple-500/20 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        Preview
                      </button>
                      <a
                        href={downloadHref}
                        download={item.filename}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
                      >
                        <Download className="w-3 h-3" />
                      </a>
                    </div>

                    <button
                      type="button"
                      disabled={deletingId === item.presentation_id}
                      onClick={() => handleDelete(item.presentation_id)}
                      title="Delete presentation"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {deletingId === item.presentation_id ? (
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

      {/* Slide Preview Modal */}
      {previewDeck && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewDeck(null)}
        >
          <div
            className="relative w-full max-w-2xl rounded-3xl bg-white dark:bg-[#0d1123] border border-slate-200 dark:border-white/15 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-white/10">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate pr-4">
                {previewDeck.context?.deck_title || previewDeck.filename}
              </p>
              <button
                type="button"
                onClick={() => setPreviewDeck(null)}
                className="p-1 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative aspect-video bg-black flex items-center justify-center">
              {previewDeck.previews?.[previewSlideIdx]?.image_url && (
                <img
                  src={resolvePPTUrl(
                    `${previewDeck.previews[previewSlideIdx].image_url}${
                      previewDeck.previews[previewSlideIdx].image_url.includes("?") ? "&" : "?"
                    }t=${encodeURIComponent(previewDeck.created_at || "")}`
                  )}
                  alt={`Slide ${previewSlideIdx + 1}`}
                  className="w-full h-full object-contain"
                />
              )}
              {(previewDeck.previews?.length || 0) > 1 && (
                <>
                  <button
                    type="button"
                    disabled={previewSlideIdx === 0}
                    onClick={() => setPreviewSlideIdx((i) => Math.max(0, i - 1))}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={previewSlideIdx === previewDeck.previews.length - 1}
                    onClick={() =>
                      setPreviewSlideIdx((i) =>
                        Math.min(previewDeck.previews.length - 1, i + 1)
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <span className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-full bg-black/75 text-[11px] font-semibold text-white">
                    {previewSlideIdx + 1} / {previewDeck.previews.length}
                  </span>
                </>
              )}
            </div>

            <div className="p-3 flex items-center justify-end gap-2 border-t border-slate-200 dark:border-white/10">
              <a
                href={resolvePPTUrl(
                  `/api/v1/ppt/${encodeURIComponent(
                    previewDeck.presentation_id
                  )}/download?format=pdf`
                )}
                download={(previewDeck.filename || "presentation.pptx").replace(/\.pptx$/i, ".pdf")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-purple-500/35 bg-purple-500/10 text-purple-700 dark:text-purple-200 text-xs font-semibold hover:bg-purple-500/20"
              >
                <FileText className="w-3.5 h-3.5" />
                Download PDF
              </a>
              <a
                href={resolvePPTUrl(
                  previewDeck.download_url ||
                    `/api/v1/ppt/${encodeURIComponent(
                      previewDeck.presentation_id
                    )}/download?format=pptx`
                )}
                download={previewDeck.filename}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#8b5cf6] to-[#ec4899] text-white text-xs font-semibold hover:opacity-95"
              >
                <Download className="w-3.5 h-3.5" />
                Download PPTX
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
