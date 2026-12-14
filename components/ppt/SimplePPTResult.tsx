"use client";

import { useState } from "react";
import { getBaseUrl } from "@/lib/api";
import { PPTGenerationResponse } from "@/components/ppt/pptGenerationStore";
import { Download, Plus, ChevronLeft, ChevronRight } from "lucide-react";

interface SimplePPTResultProps {
  result: PPTGenerationResponse;
  onNewPPT: () => void;
}

function resolvePPTUrl(path?: string): string {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${getBaseUrl()}${path.startsWith("/") ? "" : "/"}${path}`;
}

export function SimplePPTResult({ result, onNewPPT }: SimplePPTResultProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const slides = result.previews || [];
  const activeSlide = slides[slideIdx];

  const downloadHref = resolvePPTUrl(
    result.download_url || `/api/v1/ppt/${encodeURIComponent(result.presentation_id)}/download?format=pptx`
  );

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0d1123]/90 p-5 shadow-xl space-y-4">
      {/* Slide Preview */}
      <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-white/10 aspect-video flex items-center justify-center">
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
              onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black disabled:opacity-30 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={slideIdx === slides.length - 1}
              onClick={() => setSlideIdx((i) => Math.min(slides.length - 1, i + 1))}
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

      {/* Actions: Download PPTX + New PPT (No Regenerate) */}
      <div className="flex flex-wrap items-center gap-2.5">
        <a
          href={downloadHref}
          download={result.filename || "presentation.pptx"}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#8b5cf6] via-[#c026d3] to-[#ec4899] text-white text-xs sm:text-sm font-semibold shadow-[0_6px_20px_rgba(168,85,247,0.3)] hover:opacity-95 transition-all"
        >
          <Download className="w-4 h-4" />
          Download PPTX
        </a>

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
