"use client";

import { useEffect, useState } from "react";
import { reelService } from "@/services/reel.service";
import { ReelJobStatus } from "@/types/reel";
import { Sparkles } from "lucide-react";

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
        clearInterval(interval);
        onError(err.message || "Failed to check status.");
      }
    };

    pollStatus();
    interval = setInterval(pollStatus, 3000);

    return () => clearInterval(interval);
  }, [jobId, onComplete, onError]);

  const progress = Math.min(100, Math.max(5, status?.progress ?? 8));
  const aspectClass =
    aspectRatio === "1:1"
      ? "max-w-[340px] aspect-square"
      : aspectRatio === "16:9"
        ? "max-w-full aspect-video"
        : "max-w-[270px] aspect-[9/16]";

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0d1123]/90 p-5 flex flex-col items-center justify-center shadow-xl">
      <div className={`w-full ${aspectClass} rounded-2xl border border-purple-500/25 bg-gradient-to-b from-[#13102b] via-[#0b0f22] to-[#070b18] p-6 flex flex-col items-center justify-center text-center relative overflow-hidden`}>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-purple-600/10 via-transparent to-pink-600/10 animate-pulse" />

        <div className="relative z-10 w-14 h-14 rounded-2xl bg-gradient-to-br from-[#8b5cf6] to-[#ec4899] p-[1px] shadow-[0_8px_24px_rgba(168,85,247,0.35)] mb-5">
          <div className="w-full h-full rounded-[15px] bg-[#0b0f22] flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-fuchsia-400 animate-pulse" />
          </div>
        </div>

        <p className="relative z-10 text-base font-semibold text-white">
          Creating your reel...
        </p>
        <p className="relative z-10 text-xs text-slate-400 mt-1.5">
          {progress}% complete · Usually takes ~1 min
        </p>

        <div className="relative z-10 w-full mt-6 h-2 rounded-full bg-white/10 overflow-hidden">
          <div
            style={{ width: `${progress}%` }}
            className="h-full rounded-full bg-gradient-to-r from-[#8b5cf6] via-[#d946ef] to-[#ec4899] transition-all duration-700 ease-out"
          />
        </div>
      </div>
    </div>
  );
}
