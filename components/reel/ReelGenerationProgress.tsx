"use client";

import { useEffect, useMemo, useState } from "react";
import { reelService } from "@/services/reel.service";
import { ReelJobStatus } from "@/types/reel";
import {
  AudioLines,
  Check,
  CheckCircle2,
  Clapperboard,
  Clock,
  Loader2,
  Mic,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Video,
} from "lucide-react";

interface StepConfig {
  key: string;
  label: string;
  optional?: boolean;
  Icon: typeof Sparkles;
}

const PIPELINE_STEPS: StepConfig[] = [
  { key: "Understanding Prompt", label: "Understanding your brief", Icon: Sparkles },
  { key: "Planning Scenes", label: "Storyboarding scenes", Icon: Clapperboard },
  { key: "Generating AI Videos", label: "Creating AI visuals", Icon: Video },
  { key: "Generating Voices", label: "Generating AI voiceover", Icon: Mic },
  {
    key: "Synchronizing Lip-Sync",
    label: "Syncing character speech",
    optional: true,
    Icon: AudioLines,
  },
  { key: "Composing Audio", label: "Mixing voice & music", Icon: AudioLines },
  {
    key: "Applying FFmpeg Effects",
    label: "Polishing video & transitions",
    Icon: SlidersHorizontal,
  },
  { key: "Final Quality Check", label: "Final quality check", Icon: ShieldCheck },
  { key: "Completed", label: "Reel ready", Icon: CheckCircle2 },
];

function formatStageSubtitle(rawStage?: string): string {
  const s = (rawStage || "").trim();
  if (!s) return "Setting up your reel production pipeline...";
  return s
    .replace(/Applying FFmpeg Effects,\s*transitions\s*&\s*1080x1920 render/gi, "Polishing transitions & HD render...")
    .replace(/Applying FFmpeg Effects/gi, "Polishing video & transitions")
    .replace(/\bffprobe\b/gi, "quality check")
    .replace(/\bFFmpeg\b/gi, "video engine");
}

function formatElapsed(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

interface ReelGenerationProgressProps {
  jobId: string;
  aspectRatio?: "9:16" | "1:1" | "16:9";
  onComplete: (status: ReelJobStatus) => void;
  onError: (error: string) => void;
}

export function ReelGenerationProgress({
  jobId,
  aspectRatio = "9:16",
  onComplete,
  onError,
}: ReelGenerationProgressProps) {
  const [status, setStatus] = useState<ReelJobStatus | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    setElapsedSeconds(0);
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [jobId]);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    const pollStatus = async () => {
      try {
        const data = await reelService.getReelStatus(jobId);
        setStatus(data);

        if (data.status === "completed") {
          clearInterval(interval);
          onComplete(data);
        } else if (data.status === "failed") {
          clearInterval(interval);
          onError(data.message || data.stage || "Reel generation failed.");
        }
      } catch (err: any) {
        console.warn("Transient reel status poll error:", err?.message);
      }
    };

    pollStatus();
    interval = setInterval(pollStatus, 1800);

    return () => clearInterval(interval);
  }, [jobId, onComplete, onError]);

  const progress = Math.min(100, Math.max(0, Math.round(status?.progress ?? 0)));
  const currentStep = status?.pipeline_step || "Understanding Prompt";
  const completedSet = useMemo(
    () => new Set(status?.completed_steps ?? []),
    [status?.completed_steps]
  );

  // Compute the visible steps cleanly so skipped optional stages (like Lip-Sync) never show as broken dots
  const visibleSteps = useMemo(() => {
    const lipSyncNeeded =
      completedSet.has("Synchronizing Lip-Sync") ||
      currentStep === "Synchronizing Lip-Sync" ||
      Number(status?.execution_validation?.lipsync_scenes_required || 0) > 0;

    return PIPELINE_STEPS.filter((step) => !step.optional || lipSyncNeeded);
  }, [completedSet, currentStep, status?.execution_validation]);

  const activeIdx = useMemo(() => {
    const directIdx = visibleSteps.findIndex((s) => s.key === currentStep);
    let highestDoneIdx = -1;
    visibleSteps.forEach((s, idx) => {
      if (completedSet.has(s.key)) highestDoneIdx = idx;
    });
    if (directIdx >= 0) return Math.max(directIdx, highestDoneIdx);
    return Math.max(0, highestDoneIdx);
  }, [visibleSteps, currentStep, completedSet]);

  const stageSubtitle = formatStageSubtitle(status?.stage);
  const aspectClass =
    aspectRatio === "1:1"
      ? "max-w-[400px]"
      : aspectRatio === "16:9"
        ? "max-w-full"
        : "max-w-[380px]";

  return (
    <div className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-[#0d1123]/95 p-4 sm:p-5 flex flex-col items-center justify-center shadow-xl">
      <div
        role="status"
        aria-live="polite"
        className={`w-full ${aspectClass} rounded-2xl border border-slate-200/90 dark:border-white/12 bg-slate-50/70 dark:bg-[#130d26] overflow-hidden shadow-inner`}
      >
        {/* Top Brand Gradient Accent */}
        <div className="h-1 w-full bg-gradient-to-r from-[#8b5cf6] via-[#d946ef] to-[#fc9a5d]" />

        <div className="p-5 sm:p-6 space-y-5">
          {/* Header: Icon + Title + Elapsed Time */}
          <div className="flex flex-col items-center text-center">
            <div className="relative mb-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#8b5cf6] via-[#c026d3] to-[#ec4899] p-[1.5px] shadow-lg shadow-purple-500/25">
                <div className="w-full h-full rounded-[14px] bg-white dark:bg-[#140d26] flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-purple-600 dark:text-fuchsia-400 animate-pulse motion-reduce:animate-none" />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                Creating your reel
              </h3>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-200/75 dark:bg-white/10 text-slate-600 dark:text-slate-300 tabular-nums">
                <Clock className="w-3 h-3" />
                {formatElapsed(elapsedSeconds)}
              </span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 max-w-[300px]">
              {stageSubtitle}
            </p>
          </div>

          {/* Native Progress Bar + Percentage */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-600 dark:text-slate-300">
                {visibleSteps[activeIdx]?.label || "Preparing..."}
              </span>
              <span className="text-purple-600 dark:text-fuchsia-400 tabular-nums">
                {progress}%
              </span>
            </div>
            <progress
              value={progress}
              max={100}
              aria-label="Reel generation progress"
              className="reel-progress-bar block w-full h-2"
            />
          </div>

          {/* Clean Timeline Checklist */}
          <div className="space-y-1.5 pt-1">
            {visibleSteps.map((step, idx) => {
              const isExplicitDone = completedSet.has(step.key);
              const isImplicitlyPassed = idx < activeIdx && currentStep !== step.key;
              const isDone = isExplicitDone || isImplicitlyPassed;
              const isCurrent = !isDone && (currentStep === step.key || idx === activeIdx);
              const StepIcon = step.Icon;

              return (
                <div
                  key={step.key}
                  className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs transition-all duration-200 ${
                    isCurrent
                      ? "bg-purple-500/12 dark:bg-purple-500/20 text-purple-950 dark:text-white border border-purple-400/45 shadow-sm font-semibold"
                      : isDone
                        ? "text-emerald-700 dark:text-emerald-300/95 bg-emerald-500/[0.06] dark:bg-emerald-500/[0.08]"
                        : "text-slate-400 dark:text-slate-500"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        isDone
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : isCurrent
                            ? "bg-gradient-to-br from-[#8b5cf6] to-[#ec4899] text-white shadow-sm"
                            : "bg-slate-200/80 dark:bg-white/10 text-slate-400 dark:text-slate-500"
                      }`}
                    >
                      {isDone ? (
                        <Check className="w-3 h-3 stroke-[2.5]" />
                      ) : isCurrent ? (
                        <Loader2 className="w-3 h-3 animate-spin motion-reduce:animate-none" />
                      ) : (
                        <StepIcon className="w-3 h-3" />
                      )}
                    </span>
                    <span className="truncate">{step.label}</span>
                  </div>

                  {isCurrent && (
                    <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-purple-600 dark:text-fuchsia-300">
                      In progress
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
