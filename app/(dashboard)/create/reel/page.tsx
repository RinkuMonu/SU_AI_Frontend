"use client";

import { useState, useCallback } from "react";
import { ReelMakerForm } from "@/components/reel/ReelMakerForm";
import { ReelGenerationProgress } from "@/components/reel/ReelGenerationProgress";
import { ReelResult } from "@/components/reel/ReelResult";
import { reelService } from "@/services/reel.service";
import { GenerateReelRequest, ReelJobStatus } from "@/types/reel";
import { Sparkles, Sun, Moon, Video } from "lucide-react";
import { InsufficientCreditsAlert } from "@/components/ui/InsufficientCreditsAlert";
import { useTheme } from "@/components/theme/ThemeProvider";

type PageState = "form" | "generating" | "result";

export default function CreateReelPage() {
  const [pageState, setPageState] = useState<PageState>("form");
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [completedResult, setCompletedResult] = useState<ReelJobStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasInsufficientCredits, setHasInsufficientCredits] = useState(false);

  const { theme, toggleTheme } = useTheme();

  const handleGenerate = async (request: GenerateReelRequest) => {
    setIsLoading(true);
    setError(null);
    setHasInsufficientCredits(false);
    try {
      const response = await reelService.generateReel(request);
      if (response.success && response.job_id) {
        setActiveJobId(response.job_id);
        setPageState("generating");
      } else {
        setError(response.message || "Failed to start generation job.");
      }
    } catch (err: any) {
      if (err?.response?.status === 402 || err?.message?.toLowerCase().includes("credit")) {
        setHasInsufficientCredits(true);
      } else {
        setError(err?.response?.data?.detail || err.message || "An error occurred while connecting to the API.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleJobComplete = useCallback((status: ReelJobStatus) => {
    setActiveJobId(null);
    setCompletedResult(status);
    setPageState("result");
    window.dispatchEvent(new Event("credit-update"));
  }, []);

  const handleJobError = useCallback((errMsg: string) => {
    setActiveJobId(null);
    setError(errMsg);
    setPageState("form");
  }, []);

  const handleReset = () => {
    setActiveJobId(null);
    setCompletedResult(null);
    setError(null);
    setHasInsufficientCredits(false);
    setPageState("form");
  };

  return (
    <div className="relative mx-auto max-w-7xl px-3 sm:px-6 py-6 min-h-screen transition-colors">
      {/* Subtle Ambient Header Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-purple-600/10 blur-[140px]" />
        <div className="absolute top-1/3 right-1/6 w-80 h-80 rounded-full bg-fuchsia-600/10 blur-[140px]" />
      </div>

      {/* ──────────────────────────────────────────────
          Top Header: Animated Studio Title & Theme Switcher
         ────────────────────────────────────────────── */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-5 animate-in fade-in slide-in-from-top-2 duration-300">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#8b5cf6] via-[#c026d3] to-[#ec4899] p-[1px] shadow-[0_6px_22px_rgba(168,85,247,0.35)] shrink-0">
            <div className="w-full h-full rounded-[15px] bg-white dark:bg-[#0b1022] flex items-center justify-center">
              <Video className="w-5 h-5 text-[#a855f7]" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                Create{" "}
                <span className="bg-gradient-to-r from-[#8b5cf6] via-[#d946ef] to-[#f0449b] bg-clip-text text-transparent">
                  Reel
                </span>
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-400/30 text-[10px] font-semibold text-purple-300 tracking-wide">
                <Sparkles className="w-3 h-3 text-fuchsia-400 animate-pulse" />
                AI Studio
              </span>
            </div>
            <p className="mt-1 text-slate-500 dark:text-slate-400 font-normal text-xs sm:text-sm flex items-center gap-1.5">
              <span>Turn your product into a captivating reel with AI</span>
            </p>
          </div>
        </div>

        {/* Theme Switcher Toggle (Light / Dark) */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={toggleTheme}
            className="group relative overflow-hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0f1428]/90 backdrop-blur-md text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-purple-500/15 hover:border-purple-400/45 text-xs font-medium shadow-sm hover:shadow-[0_6px_18px_rgba(168,85,247,0.2)] hover:-translate-y-0.5 active:scale-95 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] cursor-pointer"
            title="Toggle Light or Dark Theme"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/15 to-transparent"
            />
            {theme === "light" ? (
              <>
                <Sun className="relative z-10 w-4 h-4 text-amber-500 transition-transform duration-300 group-hover:rotate-45" />
                <span className="relative z-10">Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="relative z-10 w-4 h-4 text-purple-400 transition-transform duration-300 group-hover:-rotate-12" />
                <span className="relative z-10">Dark Mode</span>
              </>
            )}
          </button>
        </div>
      </div>

      {hasInsufficientCredits && <InsufficientCreditsAlert />}

      {/* Error Banner */}
      {error && (
        <div className="mb-6 rounded-2xl bg-red-500/10 p-4 text-sm text-red-500 dark:text-red-400 border border-red-500/20 flex items-start gap-3 shadow-md">
          <svg className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div className="flex-1">
            <strong className="block font-bold mb-0.5">Generation Failed</strong>
            {error}
          </div>
          <button
            type="button"
            onClick={() => setError(null)}
            className="flex-shrink-0 text-red-400 hover:text-red-600 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* FORM STATE */}
      {pageState === "form" && (
        <ReelMakerForm onGenerate={handleGenerate} isLoading={isLoading} />
      )}

      {/* GENERATING STATE */}
      {pageState === "generating" && activeJobId && (
        <div className="max-w-2xl mx-auto py-8">
          <ReelGenerationProgress
            jobId={activeJobId}
            onComplete={handleJobComplete}
            onError={handleJobError}
          />
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-red-500 transition-colors underline underline-offset-4 cursor-pointer"
            >
              Cancel &amp; Start Over
            </button>
          </div>
        </div>
      )}

      {/* RESULT STATE */}
      {pageState === "result" && completedResult && (
        <div className="py-2">
          <ReelResult result={completedResult} onReset={handleReset} />
        </div>
      )}
    </div>
  );
}
