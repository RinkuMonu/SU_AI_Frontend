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
 * Displays the platform demo reel inside an in-page modal without redirecting users to Instagram.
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
      <DialogContent className="w-[calc(100vw-2rem)] max-w-[400px] sm:max-w-[420px] p-0 overflow-hidden bg-[#120d24] border border-purple-500/30 rounded-3xl shadow-[0_25px_70px_-15px_rgba(190,50,255,0.4)] text-white gap-0">
        <DialogHeader className="px-5 py-3.5 pr-12 border-b border-white/10 bg-[#181130] flex-row items-center gap-2.5 space-y-0 text-left">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#fc9a5d] via-[#f0449b] to-[#be32ff] flex items-center justify-center shrink-0 shadow-md">
            <PlayCircle className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <DialogTitle className="text-sm font-semibold text-white leading-tight">
              DhandaGrow AI Demo
            </DialogTitle>
            <DialogDescription className="text-[11px] text-neutral-400 truncate mt-0.5">
              Watch how DhandaGrow grows your business with AI
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="relative w-full h-[540px] sm:h-[600px] max-h-[78vh] bg-black flex items-center justify-center">
          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[#0e0b1a] z-10 pointer-events-none">
              <Loader2 className="w-7 h-7 animate-spin text-[#f0449b]" />
              <span className="text-xs text-neutral-400">Loading demo video...</span>
            </div>
          )}

          {open && (
            <iframe
              src={embedUrl}
              title="DhandaGrow AI Demo Video"
              onLoad={() => setIsLoading(false)}
              className="w-full h-full border-0 bg-black"
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
              allowFullScreen
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
