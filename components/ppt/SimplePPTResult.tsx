"use client";

import { useEffect, useState } from "react";
import { getBaseUrl } from "@/lib/api";
import {
  PPTGenerationResponse,
  pptGenerationStore,
} from "@/components/ppt/pptGenerationStore";
import {
  Download,
  FileText,
  Plus,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Save,
  X,
  Loader2,
  Palette,
} from "lucide-react";

interface SimplePPTResultProps {
  result: PPTGenerationResponse;
  onNewPPT: () => void;
}

const THEME_CHOICES = [
  "Deep Midnight",
  "Sunset Glow",
  "Emerald Growth",
  "Royal Amethyst",
  "Minimalist Slate",
  "Minimal Light",
];

const STYLE_CHOICES = [
  "Modern Gradient",
  "Minimalist Clean",
  "Executive Corporate",
  "Bold Creative",
];

function resolvePPTUrl(path?: string): string {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${getBaseUrl()}${path.startsWith("/") ? "" : "/"}${path}`;
}

export function SimplePPTResult({ result, onNewPPT }: SimplePPTResultProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [downloadingFormat, setDownloadingFormat] = useState<"pptx" | "pdf" | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // 0-cost Theme / Style switcher
  const [selectedTheme, setSelectedTheme] = useState(
    result.request?.design_theme || "Deep Midnight"
  );
  const [selectedStyle, setSelectedStyle] = useState(
    result.request?.layout_style || "Modern Gradient"
  );
  const [applyingDesign, setApplyingDesign] = useState(false);

  // Full inline slide editor state
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editSubtitle, setEditSubtitle] = useState("");
  const [editBullets, setEditBullets] = useState("");
  const [editLeftHeading, setEditLeftHeading] = useState("");
  const [editLeftPoints, setEditLeftPoints] = useState("");
  const [editRightHeading, setEditRightHeading] = useState("");
  const [editRightPoints, setEditRightPoints] = useState("");
  const [editStats, setEditStats] = useState<{ label: string; value: string; detail: string }[]>([]);
  const [editTimeline, setEditTimeline] = useState<{ phase: string; title: string; description: string }[]>([]);
  const [editTableHeaders, setEditTableHeaders] = useState<string[]>([]);
  const [editTableRows, setEditTableRows] = useState<string[][]>([]);

  const slides = result.previews || [];
  const activeSlide = slides[slideIdx];
  const slideContextObj = result.context?.slides?.[slideIdx] || activeSlide?.content;
  const activeLayout = slideContextObj?.layout || activeSlide?.layout || "bullets";

  useEffect(() => {
    setSelectedTheme(result.request?.design_theme || "Deep Midnight");
    setSelectedStyle(result.request?.layout_style || "Modern Gradient");
  }, [result.presentation_id, result.request?.design_theme, result.request?.layout_style]);

  useEffect(() => {
    if (slideIdx >= slides.length && slides.length > 0) {
      setSlideIdx(slides.length - 1);
    }
  }, [slides.length, slideIdx]);

  const designChanged =
    selectedTheme !== (result.request?.design_theme || "Deep Midnight") ||
    selectedStyle !== (result.request?.layout_style || "Modern Gradient");

  const handleApplyDesign = async () => {
    if (!result.context || !result.request) return;
    setApplyingDesign(true);
    setActionError(null);
    try {
      await pptGenerationStore.rebuildPresentation(
        result.presentation_id,
        {
          ...result.request,
          design_theme: selectedTheme,
          layout_style: selectedStyle,
        },
        result.context
      );
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      setActionError(
        typeof detail === "string"
          ? detail
          : detail?.message || err?.message || "Failed to apply design."
      );
    } finally {
      setApplyingDesign(false);
    }
  };

  const openEditor = () => {
    setActionError(null);
    setEditTitle(slideContextObj?.title || activeSlide?.title || "");
    setEditSubtitle(slideContextObj?.subtitle || activeSlide?.subtitle || "");
    setEditBullets(
      Array.isArray(slideContextObj?.bullets) ? slideContextObj.bullets.join("\n") : ""
    );
    setEditLeftHeading(slideContextObj?.left_heading || "");
    setEditLeftPoints(
      Array.isArray(slideContextObj?.left_points) ? slideContextObj.left_points.join("\n") : ""
    );
    setEditRightHeading(slideContextObj?.right_heading || "");
    setEditRightPoints(
      Array.isArray(slideContextObj?.right_points) ? slideContextObj.right_points.join("\n") : ""
    );
    setEditStats(
      Array.isArray(slideContextObj?.stats)
        ? slideContextObj.stats.map((st: any) => ({
            label: st.label || "",
            value: st.value || "",
            detail: st.detail || "",
          }))
        : []
    );
    setEditTimeline(
      Array.isArray(slideContextObj?.timeline)
        ? slideContextObj.timeline.map((tm: any) => ({
            phase: tm.phase || "",
            title: tm.title || "",
            description: tm.description || "",
          }))
        : []
    );
    setEditTableHeaders(
      Array.isArray(slideContextObj?.table?.headers) ? [...slideContextObj.table.headers] : []
    );
    setEditTableRows(
      Array.isArray(slideContextObj?.table?.rows)
        ? slideContextObj.table.rows.map((r: any) => (Array.isArray(r) ? [...r] : []))
        : []
    );
    setIsEditing(true);
  };

  const handleSaveSlide = async () => {
    if (!result.context?.slides || !result.request) {
      setActionError("This presentation cannot be edited inline.");
      return;
    }
    const cleanTitle = editTitle.trim();
    if (!cleanTitle) {
      setActionError("Slide title cannot be empty.");
      return;
    }

    setSaving(true);
    setActionError(null);
    try {
      const updatedSlides = result.context.slides.map((s: any, idx: number) => {
        if (idx !== slideIdx) return s;
        const nextSlide: any = {
          ...s,
          title: cleanTitle,
          subtitle: editSubtitle.trim(),
        };

        if (activeLayout === "two_column") {
          nextSlide.left_heading = editLeftHeading.trim();
          nextSlide.left_points = editLeftPoints
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean);
          nextSlide.right_heading = editRightHeading.trim();
          nextSlide.right_points = editRightPoints
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean);
        } else if (activeLayout === "stats") {
          nextSlide.stats = editStats
            .filter((st) => st.label.trim() && st.value.trim())
            .map((st) => ({
              label: st.label.trim(),
              value: st.value.trim(),
              detail: st.detail.trim(),
            }));
          nextSlide.bullets = editBullets
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean);
        } else if (activeLayout === "timeline") {
          nextSlide.timeline = editTimeline
            .filter((tm) => tm.title.trim())
            .map((tm) => ({
              phase: tm.phase.trim() || "Phase",
              title: tm.title.trim(),
              description: tm.description.trim(),
            }));
        } else if (activeLayout === "table" && s.table) {
          nextSlide.table = {
            headers: editTableHeaders.map((h) => h.trim() || "Column"),
            rows: editTableRows.map((row) => row.map((c) => c.trim() || "-")),
          };
        } else {
          nextSlide.bullets = editBullets
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean);
        }
        return nextSlide;
      });

      const updatedContext = {
        ...result.context,
        deck_title:
          slideIdx === 0 ? cleanTitle : result.context.deck_title || cleanTitle,
        slides: updatedSlides,
      };

      await pptGenerationStore.rebuildPresentation(
        result.presentation_id,
        result.request,
        updatedContext
      );
      setIsEditing(false);
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      setActionError(
        typeof detail === "string"
          ? detail
          : detail?.message || err?.message || "Failed to rebuild slide."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = async (format: "pptx" | "pdf") => {
    setDownloadingFormat(format);
    setActionError(null);
    try {
      const rawPath =
        format === "pdf"
          ? result.pdf_url ||
            `/api/v1/ppt/${encodeURIComponent(result.presentation_id)}/download?format=pdf`
          : `/api/v1/ppt/${encodeURIComponent(result.presentation_id)}/download?format=pptx`;
      const url = resolvePPTUrl(rawPath);
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`Download failed (${res.status})`);
      }
      const blob = await res.blob();
      const baseName = (result.filename || "presentation.pptx").replace(/\.(pptx|pdf)$/i, "");
      const outName = `${baseName}.${format}`;
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = outName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (err: any) {
      setActionError(err?.message || `Failed to download ${format.toUpperCase()}.`);
    } finally {
      setDownloadingFormat(null);
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0d1123]/90 p-5 shadow-xl space-y-4">
      {/* Slide Header Meta */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
            {result.context?.deck_title || result.filename || "Generated Presentation"}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {result.request?.presentation_type || "Presentation"} ·{" "}
            {result.request?.design_theme || "Auto"} · {slides.length} slides
          </p>
        </div>

        {!isEditing && activeSlide && result.context?.slides && result.request && (
          <button
            type="button"
            onClick={openEditor}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-purple-500/10 hover:text-purple-700 dark:hover:text-purple-300 hover:border-purple-500/40 transition-colors cursor-pointer shrink-0"
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit Slide
          </button>
        )}
      </div>

      {/* Fallback Notice (shown only if live LLM failed) */}
      {(result.llm_provider === "fallback-template" || result.llm_notice) && (
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-800 dark:text-amber-200">
          {result.llm_notice ||
            "Live AI generation fell back to a structured template for this deck."}
        </div>
      )}

      {/* Slide Preview */}
      <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-200/40 dark:border-white/10 aspect-video flex items-center justify-center">
        {activeSlide?.image_url ? (
          <img
            src={resolvePPTUrl(activeSlide.image_url)}
            alt={activeSlide.title || `Slide ${slideIdx + 1}`}
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="p-6 text-center text-xs text-slate-400">
            Slide preview ready in PPTX
          </div>
        )}

        {slides.length > 1 && (
          <>
            <button
              type="button"
              disabled={slideIdx === 0}
              onClick={() => {
                setIsEditing(false);
                setSlideIdx((i) => Math.max(0, i - 1));
              }}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black disabled:opacity-30 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={slideIdx === slides.length - 1}
              onClick={() => {
                setIsEditing(false);
                setSlideIdx((i) => Math.min(slides.length - 1, i + 1));
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black disabled:opacity-30 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-black/75 text-[11px] font-semibold text-white">
              {slideIdx + 1} / {slides.length}
            </span>
          </>
        )}
      </div>

      {/* 0-Cost Theme & Style Switcher */}
      {result.context?.slides && result.request && !isEditing && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.03] px-3 py-2.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            <Palette className="w-3.5 h-3.5 text-purple-500" />
            Quick Style:
          </span>
          <select
            value={selectedTheme}
            onChange={(e) => setSelectedTheme(e.target.value)}
            className="rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0d1123] px-2.5 py-1 text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
          >
            {THEME_CHOICES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <select
            value={selectedStyle}
            onChange={(e) => setSelectedStyle(e.target.value)}
            className="rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0d1123] px-2.5 py-1 text-xs text-slate-800 dark:text-slate-100 focus:outline-none"
          >
            {STYLE_CHOICES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {designChanged && (
            <button
              type="button"
              disabled={applyingDesign}
              onClick={handleApplyDesign}
              className="ml-auto inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-purple-600 text-white text-xs font-semibold hover:bg-purple-500 disabled:opacity-50 cursor-pointer"
            >
              {applyingDesign ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
              {applyingDesign ? "Applying..." : "Apply Design"}
            </button>
          )}
        </div>
      )}

      {/* Inline Error Banner */}
      {actionError && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-300">
          {actionError}
        </div>
      )}

      {/* Full Inline Slide Editor */}
      {isEditing && (
        <div className="rounded-2xl border border-purple-500/30 bg-slate-50 dark:bg-[#070b18] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-purple-700 dark:text-purple-300">
              Editing Slide {slideIdx + 1} ({activeLayout})
            </span>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
              Title
            </label>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0d1123] px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/40"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
              Subtitle
            </label>
            <input
              type="text"
              value={editSubtitle}
              onChange={(e) => setEditSubtitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0d1123] px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/40"
            />
          </div>

          {activeLayout === "two_column" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Left Heading
                </label>
                <input
                  type="text"
                  value={editLeftHeading}
                  onChange={(e) => setEditLeftHeading(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0d1123] px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                />
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Left Points (one per line)
                </label>
                <textarea
                  rows={3}
                  value={editLeftPoints}
                  onChange={(e) => setEditLeftPoints(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0d1123] px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Right Heading
                </label>
                <input
                  type="text"
                  value={editRightHeading}
                  onChange={(e) => setEditRightHeading(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0d1123] px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                />
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Right Points (one per line)
                </label>
                <textarea
                  rows={3}
                  value={editRightPoints}
                  onChange={(e) => setEditRightPoints(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0d1123] px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>
          ) : activeLayout === "stats" ? (
            <div className="space-y-2">
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                Stat Cards
              </label>
              {editStats.map((st, idx) => (
                <div key={idx} className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Value"
                    value={st.value}
                    onChange={(e) =>
                      setEditStats((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, value: e.target.value } : item))
                      )
                    }
                    className="rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0d1123] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="Label"
                    value={st.label}
                    onChange={(e) =>
                      setEditStats((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item))
                      )
                    }
                    className="rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0d1123] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="Detail"
                    value={st.detail}
                    onChange={(e) =>
                      setEditStats((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, detail: e.target.value } : item))
                      )
                    }
                    className="rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0d1123] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              ))}
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block pt-1">
                Key Takeaways (one per line)
              </label>
              <textarea
                rows={2}
                value={editBullets}
                onChange={(e) => setEditBullets(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0d1123] px-3 py-1.5 text-xs text-slate-900 dark:text-white"
              />
            </div>
          ) : activeLayout === "timeline" ? (
            <div className="space-y-2">
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                Timeline Steps
              </label>
              {editTimeline.map((tm, idx) => (
                <div key={idx} className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Phase"
                    value={tm.phase}
                    onChange={(e) =>
                      setEditTimeline((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, phase: e.target.value } : item))
                      )
                    }
                    className="rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0d1123] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="Step title"
                    value={tm.title}
                    onChange={(e) =>
                      setEditTimeline((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item))
                      )
                    }
                    className="rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0d1123] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="Description"
                    value={tm.description}
                    onChange={(e) =>
                      setEditTimeline((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, description: e.target.value } : item
                        )
                      )
                    }
                    className="rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0d1123] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              ))}
            </div>
          ) : activeLayout === "table" && editTableHeaders.length > 0 ? (
            <div className="space-y-2 overflow-x-auto">
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                Table Cells
              </label>
              <div
                className="grid gap-1.5"
                style={{ gridTemplateColumns: `repeat(${editTableHeaders.length}, minmax(80px, 1fr))` }}
              >
                {editTableHeaders.map((h, cIdx) => (
                  <input
                    key={`h-${cIdx}`}
                    type="text"
                    value={h}
                    onChange={(e) =>
                      setEditTableHeaders((prev) =>
                        prev.map((item, i) => (i === cIdx ? e.target.value : item))
                      )
                    }
                    className="rounded-lg border border-purple-500/30 bg-purple-500/10 px-2 py-1 text-xs font-semibold text-slate-900 dark:text-white"
                  />
                ))}
                {editTableRows.map((row, rIdx) =>
                  row.map((cell, cIdx) => (
                    <input
                      key={`r-${rIdx}-${cIdx}`}
                      type="text"
                      value={cell}
                      onChange={(e) =>
                        setEditTableRows((prev) =>
                          prev.map((r, ri) =>
                            ri === rIdx ? r.map((v, ci) => (ci === cIdx ? e.target.value : v)) : r
                          )
                        )
                      }
                      className="rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0d1123] px-2 py-1 text-xs text-slate-900 dark:text-white"
                    />
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                Bullet Points (one per line)
              </label>
              <textarea
                rows={4}
                value={editBullets}
                onChange={(e) => setEditBullets(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0d1123] px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/40 resize-y"
              />
            </div>
          )}

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => setIsEditing(false)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveSlide}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#8b5cf6] to-[#ec4899] text-white text-xs font-semibold shadow hover:opacity-95 cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              {saving ? "Rebuilding..." : "Save & Rebuild Slide"}
            </button>
          </div>
        </div>
      )}

      {/* Actions: Download PPTX + Download PDF + New PPT */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          disabled={downloadingFormat !== null}
          onClick={() => handleDownload("pptx")}
          className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#8b5cf6] via-[#c026d3] to-[#ec4899] text-white text-xs sm:text-sm font-semibold shadow-[0_6px_20px_rgba(168,85,247,0.3)] hover:opacity-95 disabled:opacity-60 transition-all cursor-pointer"
        >
          {downloadingFormat === "pptx" ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          Download PPTX
        </button>

        <button
          type="button"
          disabled={downloadingFormat !== null}
          onClick={() => handleDownload("pdf")}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-purple-500/35 bg-purple-500/10 text-purple-700 dark:text-purple-200 text-xs sm:text-sm font-semibold hover:bg-purple-500/20 disabled:opacity-60 transition-colors cursor-pointer"
        >
          {downloadingFormat === "pdf" ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <FileText className="w-4 h-4" />
          )}
          Download PDF
        </button>

        <button
          type="button"
          onClick={onNewPPT}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold hover:bg-slate-200 dark:hover:bg-white/10 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New PPT
        </button>
      </div>
    </div>
  );
}
