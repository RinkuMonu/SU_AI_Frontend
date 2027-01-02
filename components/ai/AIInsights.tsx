"use client";

import { FileText } from "lucide-react";
import { Insight } from "@/types/insights";
import { useRouter } from "next/navigation";

interface AIInsightsProps {
  insights: Insight[];
}

export function AIInsights({ insights }: AIInsightsProps) {
  const router = useRouter();

  const currentInsight: Insight = insights && insights.length > 0 ? insights[0] : {
    _id: "rec-default",
    title: "AI Recommendation",
    description: "Lorem ipsum dolor sit amet consectetur adipiscing elit do eiusmod tempor incididunt.",
    priority: "High",
    recommendedAction: "Take action now to improve your marketing score.",
    actionType: "Create Reel",
    actionTarget: "reel",
  };

  const handleAction = () => {
    if (currentInsight.actionTarget?.startsWith("/")) {
      router.push(currentInsight.actionTarget);
    } else if (currentInsight.actionType === "Create Reel" || currentInsight.actionTarget === "reel") {
      router.push("/create/reel");
    } else if (currentInsight.actionType === "Create Post") {
      router.push("/ai-post");
    } else {
      router.push("/analytics");
    }
  };

  return (
    <div className="w-full h-full flex flex-col justify-between space-y-4">
      {/* Top Card matching Reference Image 2 */}
      <div className="group/card flex flex-col gap-3.5 p-4 sm:p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-purple-500/20 shadow-sm transition-all duration-300">
        {/* Row 1: Icon + Title */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center shrink-0 transition-transform duration-300 group-hover/card:scale-110 group-hover/card:-rotate-6">
            <FileText className="w-4 h-4 text-orange-400" />
          </div>
          <h4 className="text-base sm:text-lg font-normal text-white tracking-tight">
            {currentInsight.title || "AI Recommendation"}
          </h4>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-300 leading-relaxed">
          {currentInsight.description || "Lorem ipsum dolor sit amet consectetur adipiscing elit do eiusmod tempor incididunt."}
        </p>

        {/* Recommendation Box */}
        <div className="p-3 rounded-xl bg-surface/80 border border-purple-500/20 text-xs text-slate-300 leading-relaxed">
          <span className="text-[#be32ff] font-semibold">Recommendation:</span>{" "}
          <span>{currentInsight.recommendedAction || "Take action now to improve your marketing score."}</span>
        </div>

        {/* Action Button: Gradient Pill matching Reference Image 2 */}
        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={handleAction}
            className="group relative overflow-hidden px-5 py-2 sm:px-6 sm:py-2.5 rounded-full bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] via-[#be32ff] to-[#7d36fa] hover:brightness-110 hover:-translate-y-0.5 active:scale-95 text-white text-xs sm:text-sm font-medium shadow-[0_4px_16px_rgba(240,68,155,0.35)] hover:shadow-[0_8px_26px_rgba(240,68,155,0.55)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] cursor-pointer"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 insight-btn-shimmer bg-gradient-to-r from-transparent via-white/25 to-transparent"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent"
            />
            <span className="relative z-10">{currentInsight.actionType || "Create Reel"}</span>
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes insightBtnShimmer {
          0% {
            transform: translateX(-120%);
          }
          45%,
          100% {
            transform: translateX(120%);
          }
        }
        .insight-btn-shimmer {
          animation: insightBtnShimmer 3.6s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
