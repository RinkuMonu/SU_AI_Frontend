"use client";

import React, { useEffect, useRef, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { PlayCircle, Volume2, VolumeX, X } from "lucide-react";
import {
  Dialog,
  DialogPortal,
  DialogOverlay,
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
 * Full-screen desktop cinema modal that plays the demo video with audio across the full viewport.
 */
export function DemoVideoModal({
  open,
  onOpenChange,
  videoSrc = DEFAULT_DEMO_VIDEO_SRC,
}: DemoVideoModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const bgVideoRef = useRef<HTMLVideoElement | null>(null);
  const [isMutedFallback, setIsMutedFallback] = useState(false);

  useEffect(() => {
    if (!open) {
      setIsMutedFallback(false);
      return;
    }

    const timer = window.setTimeout(() => {
      const video = videoRef.current;
      const bgVideo = bgVideoRef.current;
      if (!video) return;

      video.muted = false;
      video.volume = 1;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          video.muted = true;
          setIsMutedFallback(true);
          video.play().catch(() => {});
        });
      }
      if (bgVideo) {
        bgVideo.currentTime = video.currentTime;
        bgVideo.play().catch(() => {});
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

  const syncBackgroundPlay = () => {
    const video = videoRef.current;
    const bgVideo = bgVideoRef.current;
    if (!video || !bgVideo) return;
    if (Math.abs(bgVideo.currentTime - video.currentTime) > 0.3) {
      bgVideo.currentTime = video.currentTime;
    }
    bgVideo.play().catch(() => {});
  };

  const syncBackgroundPause = () => {
    bgVideoRef.current?.pause();
  };

  const syncBackgroundSeek = () => {
    const video = videoRef.current;
    const bgVideo = bgVideoRef.current;
    if (!video || !bgVideo) return;
    bgVideo.currentTime = video.currentTime;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className="bg-black/95 backdrop-blur-md" />
        <DialogPrimitive.Content className="fixed inset-0 z-50 flex flex-col w-screen h-screen bg-[#070410] text-white outline-none animate-in fade-in duration-200">
          {/* Fullscreen Top Header Bar */}
          <div className="shrink-0 px-5 sm:px-8 py-3.5 border-b border-white/10 bg-[#0d081c]/95 backdrop-blur-md flex items-center justify-between gap-4 z-20">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#fc9a5d] via-[#f0449b] to-[#be32ff] flex items-center justify-center shrink-0 shadow-md">
                <PlayCircle className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <DialogTitle className="text-sm sm:text-base font-medium text-white leading-tight">
                  DhandaGrow AI Demo
                </DialogTitle>
                <DialogDescription className="text-[11px] sm:text-xs text-neutral-400 truncate mt-0.5">
                  Watch how DhandaGrow grows your business with AI
                </DialogDescription>
              </div>
            </div>

            <DialogPrimitive.Close
              aria-label="Close demo video"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-medium text-white transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
              <span className="hidden sm:inline">Close</span>
            </DialogPrimitive.Close>
          </div>

          {/* Fullscreen Video Stage */}
          <div className="relative flex-1 min-h-0 w-full bg-[#05030a] flex items-center justify-center overflow-hidden">
            {/* Synced Blurred Fullscreen Ambient Backdrop (eliminates harsh black bars) */}
            {open && (
              <video
                ref={bgVideoRef}
                src={videoSrc}
                muted
                playsInline
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover blur-[64px] scale-125 opacity-60 saturate-150 pointer-events-none select-none"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/45 pointer-events-none" />

            {/* Crisp Main Video with Full Desktop Controls & Audio */}
            {open && (
              <video
                ref={videoRef}
                src={videoSrc}
                controls
                autoPlay
                playsInline
                preload="auto"
                onPlay={syncBackgroundPlay}
                onPause={syncBackgroundPause}
                onSeeked={syncBackgroundSeek}
                onVolumeChange={(e) => {
                  const v = e.currentTarget;
                  if (!v.muted && v.volume > 0) {
                    setIsMutedFallback(false);
                  }
                }}
                className="relative z-10 w-full h-full max-h-full object-contain focus:outline-none drop-shadow-[0_0_50px_rgba(0,0,0,0.85)]"
              />
            )}

            {isMutedFallback && (
              <button
                type="button"
                onClick={handleUnmute}
                className="absolute top-5 left-5 z-20 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-black/80 hover:bg-black border border-white/20 text-white text-xs font-medium backdrop-blur-md shadow-lg cursor-pointer transition-all"
              >
                <VolumeX className="w-4 h-4 text-[#fc9a5d]" />
                <span>Click to Enable Audio</span>
                <Volume2 className="w-3.5 h-3.5 text-[#f0449b]" />
              </button>
            )}
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
