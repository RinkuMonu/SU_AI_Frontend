"use client";

import React, { useEffect, useRef, useState } from "react";
import { PlayCircle, Volume2, VolumeX } from "lucide-react";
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
  videoSrc?: string;
}

const DEFAULT_DEMO_VIDEO_SRC = "/videos/dhandagrow-demo.mp4";

/**
 * Displays the platform demo video with audio inside a desktop widescreen cinema modal.
 */
export function DemoVideoModal({
  open,
  onOpenChange,
  videoSrc = DEFAULT_DEMO_VIDEO_SRC,
}: DemoVideoModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isMutedFallback, setIsMutedFallback] = useState(false);

  useEffect(() => {
    if (!open) {
      setIsMutedFallback(false);
      return;
    }

    const timer = window.setTimeout(() => {
      const video = videoRef.current;
      if (!video) return;

      video.muted = false;
      video.volume = 1;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Fall back to muted autoplay if browser blocks sound without direct media gesture
          video.muted = true;
          setIsMutedFallback(true);
          video.play().catch(() => {});
        });
      }
    }, 60);

    return () => window.clearTimeout(timer);
  }, [open, videoSrc]);

  const handleUnmute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    video.volume = 1;
    setIsMutedFallback(false);
    video.play().catch(() => {});
  };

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

        {/* Desktop Widescreen Cinema Video Stage */}
        <div className="relative w-full aspect-video max-h-[80vh] bg-black flex items-center justify-center overflow-hidden">
          {open && (
            <video
              ref={videoRef}
              src={videoSrc}
              controls
              autoPlay
              playsInline
              preload="auto"
              onVolumeChange={(e) => {
                const v = e.currentTarget;
                if (!v.muted && v.volume > 0) {
                  setIsMutedFallback(false);
                }
              }}
              className="w-full h-full object-contain bg-black focus:outline-none"
            />
          )}

          {isMutedFallback && (
            <button
              type="button"
              onClick={handleUnmute}
              className="absolute top-4 left-4 z-20 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-black/75 hover:bg-black/90 border border-white/20 text-white text-xs font-medium backdrop-blur-md shadow-lg cursor-pointer transition-all"
            >
              <VolumeX className="w-4 h-4 text-[#fc9a5d]" />
              <span>Click to Enable Audio</span>
              <Volume2 className="w-3.5 h-3.5 text-[#f0449b]" />
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
