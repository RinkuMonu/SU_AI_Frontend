"use client";

import { useState, useCallback, useEffect } from "react";
import { SimpleReelPrompt, AspectRatioOption } from "@/components/reel/SimpleReelPrompt";
import { MyReelsTab } from "@/components/reel/MyReelsTab";
import { ReelGenerationProgress } from "@/components/reel/ReelGenerationProgress";
import { SimpleReelPlayer, SimpleCaptionCard } from "@/components/reel/SimpleReelResult";
import { reelService } from "@/services/reel.service";
import { GenerateReelRequest, ReelJobStatus } from "@/types/reel";
import { Sparkles, Video, Film } from "lucide-react";
import { InsufficientCreditsAlert } from "@/components/ui/InsufficientCreditsAlert";

type PageState = "form" | "generating" | "result";
type ActiveTab = "create" | "my-reels";

const STUDIO_STORAGE_KEY = "create_reel_studio_state_v1";

export default function CreateReelPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("create");
  const [prompt, setPrompt] = useState("");
  const [aspectRatio, setAspectRatio] = useState<AspectRatioOption>("9:16");
  const [pageState, setPageState] = useState<PageState>("form");
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [completedResult, setCompletedResult] = useState<ReelJobStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasInsufficientCredits, setHasInsufficientCredits] = useState(false);
  const [myReelsRefresh, setMyReelsRefresh] = useState(0);
  const [lastRequest, setLastRequest] = useState<GenerateReelRequest | null>(null);
  const [baseVideoUrl, setBaseVideoUrl] = useState<string | null>(null);
  const [ratioVariants, setRatioVariants] = useState<Partial<Record<AspectRatioOption, string>>>({});
  const [isReframing, setIsReframing] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Restore state on mount so navigating away and returning keeps the prompt/reel
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STUDIO_STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (typeof saved.prompt === "string") setPrompt(saved.prompt);
        if (saved.aspectRatio === "9:16" || saved.aspectRatio === "1:1" || saved.aspectRatio === "16:9") {
          setAspectRatio(saved.aspectRatio);
        }
        if (saved.lastRequest) setLastRequest(saved.lastRequest);
        if (typeof saved.baseVideoUrl === "string") setBaseVideoUrl(saved.baseVideoUrl);
        if (saved.ratioVariants && typeof saved.ratioVariants === "object") {
          setRatioVariants(saved.ratioVariants);
        }
        if (saved.pageState === "generating" && saved.activeJobId) {
          setActiveJobId(saved.activeJobId);
          setPageState("generating");
        } else if (saved.pageState === "result" && saved.completedResult) {
          setCompletedResult(saved.completedResult);
          setPageState("result");
        }
      }
    } catch {
      // Ignore storage parse errors
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist studio state whenever it changes after initial hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(
        STUDIO_STORAGE_KEY,
        JSON.stringify({
          prompt,
          aspectRatio,
          pageState,
          activeJobId,
          completedResult,
          lastRequest,
          baseVideoUrl,
          ratioVariants,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [hydrated, prompt, aspectRatio, pageState, activeJobId, completedResult, lastRequest, baseVideoUrl, ratioVariants]);

  const handleGenerate = async (request: GenerateReelRequest) => {
    setLastRequest(request);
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
        setError(
          err?.response?.data?.detail ||
            err.message ||
            "An error occurred while connecting to the API."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleJobComplete = useCallback((status: ReelJobStatus) => {
    setActiveJobId(null);
    setCompletedResult(status);
    const ratio = (status.aspect_ratio === "1:1" || status.aspect_ratio === "16:9" ? status.aspect_ratio : "9:16") as AspectRatioOption;
    setAspectRatio(ratio);
    if (status.video_url) {
      setBaseVideoUrl(status.video_url);
      setRatioVariants({ [ratio]: status.video_url });
    } else {
      setBaseVideoUrl(null);
      setRatioVariants({});
    }
    setPageState("result");
    setMyReelsRefresh((n) => n + 1);
    window.dispatchEvent(new Event("credit-update"));
  }, []);

  const handleAspectRatioSelect = async (nextRatio: AspectRatioOption) => {
    if (nextRatio === aspectRatio) return;
    setAspectRatio(nextRatio);

    if (pageState !== "result" || !completedResult?.video_url || isLoading) {
      return;
    }

    const cached = ratioVariants[nextRatio];
    if (cached) {
      setCompletedResult((prev) => (prev ? { ...prev, video_url: cached, aspect_ratio: nextRatio } : prev));
      return;
    }

    const sourceUrl = baseVideoUrl || completedResult.video_url;
    setIsReframing(true);
    setError(null);
    try {
      const reframed = await reelService.reframeReel({
        video_url: sourceUrl,
        target_aspect_ratio: nextRatio,
        job_id: completedResult.job_id,
      });
      if (reframed?.video_url) {
        setRatioVariants((prev) => ({ ...prev, [nextRatio]: reframed.video_url }));
        setCompletedResult((prev) =>
          prev ? { ...prev, video_url: reframed.video_url, aspect_ratio: nextRatio } : prev
        );
      }
    } catch (err: any) {
      setError(err?.response?.data?.detail || err?.message || "Failed to adjust reel frame.");
    } finally {
      setIsReframing(false);
    }
  };

  const handleJobError = useCallback((errMsg: string) => {
    setActiveJobId(null);
    setError(errMsg);
    setPageState("form");
  }, []);

  const handleReset = () => {
    setActiveJobId(null);
    setCompletedResult(null);
    setBaseVideoUrl(null);
    setRatioVariants({});
    setIsReframing(false);
    setError(null);
    setHasInsufficientCredits(false);
    setPageState("form");
  };

  const handleNewReel = () => {
    setPrompt("");
    setLastRequest(null);
    handleReset();
    try {
      sessionStorage.removeItem(STUDIO_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleRegenerate = () => {
    if (!lastRequest || isLoading) return;
    const cleanPrompt = prompt.trim();
    const updatedRequest: GenerateReelRequest = cleanPrompt
      ? {
          ...lastRequest,
          prompt: cleanPrompt,
          custom_prompt: cleanPrompt,
          product_name: cleanPrompt.slice(0, 60),
          product_description: cleanPrompt,
          aspect_ratio: aspectRatio,
        }
      : {
          ...lastRequest,
          aspect_ratio: aspectRatio,
        };
    handleGenerate(updatedRequest);
  };

  return (
    <div className="relative mx-auto max-w-7xl px-3 sm:px-6 py-6 min-h-screen transition-colors">
      {/* Subtle Ambient Header Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-purple-600/10 blur-[140px]" />
        <div className="absolute top-1/3 right-1/6 w-80 h-80 rounded-full bg-fuchsia-600/10 blur-[140px]" />
      </div>

      {/* Top Header + Tab Switcher */}
      <div className="mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-5">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#8b5cf6] via-[#c026d3] to-[#ec4899] p-[1px] shadow-[0_6px_22px_rgba(168,85,247,0.35)] shrink-0">
            <div className="w-full h-full rounded-[15px] bg-white dark:bg-[#0b1022] flex items-center justify-center">
              <Video className="w-5 h-5 text-[#a855f7]" />
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl min-[375px]:text-2xl sm:text-3xl min-[1920px]:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">
                Create{" "}
                <span className="bg-gradient-to-r from-[#8b5cf6] via-[#d946ef] to-[#f0449b] bg-clip-text text-transparent">
                  Reel
                </span>
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-400/30 text-[10px] font-semibold text-purple-600 dark:text-purple-300 tracking-wide whitespace-nowrap shrink-0">
                <Sparkles className="w-3 h-3 text-fuchsia-400 animate-pulse" />
                AI Studio
              </span>
            </div>
            <p className="mt-1 text-slate-500 dark:text-slate-400 font-normal text-xs sm:text-sm">
              Enter a prompt, click Generate, and get a ready-to-use 9:16 reel
            </p>
          </div>
        </div>

        {/* Create Reel / My Reels Tabs */}
        <div className="inline-flex items-center rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-[#0d1123] p-1 w-full sm:w-auto self-start lg:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("create")}
            className={`flex-1 sm:flex-initial justify-center inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === "create"
                ? "bg-gradient-to-r from-[#8b5cf6] to-[#d946ef] !text-white shadow-md"
                : "text-slate-600 dark:text-slate-300 hover:text-purple-700 dark:hover:text-white"
            }`}
          >
            <Sparkles className={`w-4 h-4 shrink-0 ${activeTab === "create" ? "!text-white" : "text-[#8b5cf6] dark:text-purple-400"}`} />
            Create Reel
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("my-reels")}
            className={`flex-1 sm:flex-initial justify-center inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === "my-reels"
                ? "bg-gradient-to-r from-[#8b5cf6] to-[#d946ef] !text-white shadow-md"
                : "text-slate-600 dark:text-slate-300 hover:text-purple-700 dark:hover:text-white"
            }`}
          >
            <Film className={`w-4 h-4 shrink-0 ${activeTab === "my-reels" ? "!text-white" : "text-[#8b5cf6] dark:text-purple-400"}`} />
            My Reels
          </button>
        </div>
      </div>

      {/* TAB 1: CREATE REEL */}
      {activeTab === "create" && (
        <>
          {hasInsufficientCredits && <InsufficientCreditsAlert />}

          {error && (
            <div className="mb-6 rounded-2xl bg-red-500/10 p-4 text-sm text-red-500 dark:text-red-400 border border-red-500/20 flex items-start gap-3 shadow-md">
              <div className="flex-1">
                <strong className="block font-bold mb-0.5">Generation Failed</strong>
                {error}
              </div>
              <button
                type="button"
                onClick={() => setError(null)}
                className="flex-shrink-0 text-red-400 hover:text-red-600 transition-colors cursor-pointer text-xs font-semibold"
              >
                Dismiss
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: Prompt Box + Caption & Hashtags (when ready) */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              <SimpleReelPrompt
                prompt={prompt}
                onPromptChange={setPrompt}
                aspectRatio={aspectRatio}
                onAspectRatioChange={handleAspectRatioSelect}
                onGenerate={handleGenerate}
                isLoading={isLoading || pageState === "generating"}
              />
              {pageState === "result" && completedResult && (
                <SimpleCaptionCard result={completedResult} />
              )}
            </div>

            {/* Right: Dynamic Empty / Live Progress / Ready Video Player */}
            <div className="lg:col-span-5 flex flex-col">
              {pageState === "generating" && activeJobId ? (
                <div className="space-y-4">
                  <ReelGenerationProgress
                    jobId={activeJobId}
                    aspectRatio={aspectRatio}
                    onComplete={handleJobComplete}
                    onError={handleJobError}
                  />
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-red-500 transition-colors underline underline-offset-4 cursor-pointer"
                    >
                      Cancel &amp; Start Over
                    </button>
                  </div>
                </div>
              ) : pageState === "result" && completedResult ? (
                <SimpleReelPlayer
                  result={completedResult}
                  aspectRatio={aspectRatio}
                  onAspectRatioChange={handleAspectRatioSelect}
                  isReframing={isReframing}
                  onRegenerate={lastRequest ? handleRegenerate : undefined}
                  onNewReel={handleNewReel}
                  isRegenerating={isLoading}
                />
              ) : (
                <div className="h-full rounded-3xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-[#0d1123]/80 p-5 flex flex-col items-center justify-center">
                  <div
                    className={`w-full ${
                      aspectRatio === "1:1"
                        ? "max-w-[340px] aspect-square"
                        : aspectRatio === "16:9"
                          ? "max-w-full aspect-video"
                          : "max-w-[270px] aspect-[9/16]"
                    } rounded-2xl border border-dashed border-slate-300 dark:border-white/15 bg-slate-50/70 dark:bg-[#070b18]/90 flex flex-col items-center justify-center p-6 text-center transition-all`}
                  >
                    <div className="w-12 h-12 rounded-2xl bg-purple-500/15 border border-purple-500/20 flex items-center justify-center mb-3">
                      <Video className="w-6 h-6 text-purple-500 dark:text-purple-400" />
                    </div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-white">
                      Ready-to-Use {aspectRatio} Reel
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                      Write your prompt on the left and click Generate Reel. Your video will appear here.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* TAB 2: MY REELS */}
      {activeTab === "my-reels" && (
        <MyReelsTab
          refreshTrigger={myReelsRefresh}
          onCreateNew={() => {
            setActiveTab("create");
            setPageState("form");
          }}
        />
      )}
    </div>
  );
}
