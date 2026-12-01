"use client";

import React, { useState, useEffect } from "react";
import { Loader2, PlayCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface DemoVideoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  embedUrl?: string;
}

const DEFAULT_DEMO_EMBED_URL = "https://www.instagram.com/reel/DfzJaBsy-PA/embed/";

/**
 * Opens only the demo video in a widescreen desktop theater modal without redirecting to Instagram.
 */
export function DemoVideoModal({
  open,
  onOpenChange,
  embedUrl = DEFAULT_DEMO_EMBED_URL,
}: DemoVideoModalProps) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (open) {
      setIsLoading(true);
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[94vw] max-w-4xl max-h-[92vh] p-0 overflow-hidden bg-[#0c0818] border border-purple-500/30 rounded-2xl sm:rounded-3xl shadow-[0_25px_90px_-15px_rgba(190,50,255,0.45)] text-white gap-0">
        {/* Compact Cinema Modal Header */}
        <DialogHeader className="px-5 py-3.5 pr-12 border-b border-white/10 bg-[#140e27] flex-row items-center gap-2.5 space-y-0 text-left">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#fc9a5d] via-[#f0449b] to-[#be32ff] flex items-center justify-center shrink-0 shadow-md">
            <PlayCircle className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <DialogTitle className="text-sm sm:text-base font-medium text-white leading-tight">
              DhandaGrow AI Demo
            </DialogTitle>
            <DialogDescription className="text-[11px] text-neutral-400 truncate mt-0.5">
              Watch how DhandaGrow grows your business with AI
            </DialogDescription>
          </div>
        </DialogHeader>

        {/* Full-Width Desktop Cinema Stage (Video Only, No Scrollbar) */}
        <div className="relative w-full h-[535px] sm:h-[575px] max-h-[82vh] bg-[#05030a] flex items-center justify-center overflow-hidden px-4 py-4">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(190,50,255,0.2),transparent_65%)] pointer-events-none" />

          <div className="relative w-[316px] h-[505px] sm:h-[534px] max-h-full rounded-2xl overflow-hidden border border-white/15 bg-black shadow-[0_0_50px_rgba(0,0,0,0.9)] z-10 shrink-0">
            {isLoading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[#0e0b1a] z-20 pointer-events-none">
                <Loader2 className="w-7 h-7 animate-spin text-[#f0449b]" />
                <span className="text-xs text-neutral-400">Loading demo video...</span>
              </div>
            )}

            {open && (
              <div
                className="origin-top-left"
                style={{
                  width: "380px",
                  height: "790px",
                  marginTop: "-47px",
                  transform: "scale(0.832)",
                }}
              >
                <iframe
                  src={embedUrl}
                  title="DhandaGrow AI Demo Video"
                  onLoad={() => setIsLoading(false)}
                  scrolling="no"
                  className="w-full h-full border-0 bg-black overflow-hidden"
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
