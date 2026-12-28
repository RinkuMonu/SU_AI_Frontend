"use client";

import { useEffect, useState } from "react";
import { reelService } from "@/services/reel.service";
import { ReelJobStatus } from "@/types/reel";
import { Check, Loader2, Sparkles } from "lucide-react";

const PIPELINE_STEPS = [
  "Understanding Prompt",
  "Planning Scenes",
  "Generating AI Videos",
  "Generating Voices",
  "Synchronizing Lip-Sync",
  "Composing Audio",
  "Applying FFmpeg Effects",
  "Final Quality Check",
  "Completed",
] as const;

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

  const progress = Math.min(100, Math.max(0, status?.progress ?? 0));
  const currentStep = status?.pipeline_step || "Understanding Prompt";
  const completedSet = new Set(status?.completed_steps ?? []);
  const aspectClass =
    aspectRatio === "1:1"
      ? "max-w-[360px] min-h-[380px]"
      : aspectRatio === "16:9"
        ? "max-w-full min-h-[340px]"
        : "max-w-[320px] min-h-[460px]";

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0d1123]/90 p-5 flex flex-col items-center justify-center shadow-xl">
      <div className={`w-full ${aspectClass} rounded-2xl border border-purple-500/25 bg-gradient-to-b from-[#13102b] via-[#0b0f22] to-[#070b18] p-5 flex flex-col items-center justify-between text-center relative overflow-hidden`}>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-purple-600/10 via-transparent to-pink-600/10 animate-pulse" />

        <div className="relative z-10 w-full flex flex-col items-center">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#8b5cf6] to-[#ec4899] p-[1px] shadow-[0_8px_24px_rgba(168,85,247,0.35)] mb-3">
            <div className="w-full h-full rounded-[15px] bg-[#0b0f22] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-fuchsia-400 animate-pulse" />
            </div>
          </div>

          <p className="text-sm font-semibold text-white">
            Creating your reel...
          </p>
          <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
            {progress}% · {status?.stage || "Connecting to generation pipeline..."}
          </p>

          <div className="w-full mt-3.5 h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              style={{ width: `${progress}%` }}
              className="h-full rounded-full bg-gradient-to-r from-[#8b5cf6] via-[#d946ef] to-[#ec4899] transition-all duration-500 ease-out"
            />
          </div>
        </div>

        <div className="relative z-10 w-full mt-4 space-y-1.5 text-left">
          {PIPELINE_STEPS.map((step) => {
            const isDone = completedSet.has(step);
            const isCurrent = !isDone && currentStep === step;
            return (
              <div
                key={step}
                className={`flex items-center gap-2 px-2.5 py-1 rounded-lg text-[11px] transition-colors ${
                  isCurrent
                    ? "bg-purple-500/20 text-white border border-purple-400/30 font-medium"
                    : isDone
                      ? "text-emerald-300/90"
                      : "text-slate-500"
                }`}
              >
                <span className="w-3.5 h-3.5 flex items-center justify-center shrink-0">
                  {isDone ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : isCurrent ? (
                    <Loader2 className="w-3.5 h-3.5 text-fuchsia-400 animate-spin" />
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
                  )}
                </span>
                <span className="truncate">{step}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
