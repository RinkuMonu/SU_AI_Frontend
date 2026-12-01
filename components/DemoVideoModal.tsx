"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Loader2,
  PlayCircle,
  Sparkles,
  ArrowRight,
  PenTool,
  Lightbulb,
  Camera,
  Share2,
} from "lucide-react";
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

const DEMO_HIGHLIGHTS = [
  {
    icon: PenTool,
    title: "Daily AI Content",
    desc: "Generate engaging posts, captions, and reels effortlessly.",
  },
  {
    icon: Lightbulb,
    title: "Fresh Business Ideas",
    desc: "Smart marketing angles tailored to your niche.",
  },
  {
    icon: Camera,
    title: "Studio Product Photos",
    desc: "Create studio-grade product visuals in seconds.",
  },
  {
    icon: Share2,
    title: "Social Media Management",
    desc: "Schedule and automate multi-platform publishing.",
  },
];

/**
 * Displays the platform demo reel in a wide web-style theater modal without redirecting away.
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
      <DialogContent className="w-[94vw] max-w-4xl max-h-[92vh] overflow-y-auto md:overflow-hidden p-0 bg-[#120d24] border border-purple-500/30 rounded-3xl shadow-[0_25px_80px_-15px_rgba(190,50,255,0.45)] text-white gap-0">
        <div className="grid grid-cols-1 md:grid-cols-12 w-full">
          {/* Left Stage: Centered Cinema Video Player (Web framing, no scrollbar) */}
          <div className="md:col-span-6 relative bg-[#070510] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
            {/* Ambient purple/pink backdrop glow */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(190,50,255,0.22),transparent_70%)] pointer-events-none" />

            {/* Scaled container eliminates vertical scrollbars while preserving full controls */}
            <div className="relative w-[310px] h-[510px] rounded-2xl overflow-hidden border border-white/15 bg-black shadow-2xl z-10 shrink-0">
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
                    width: "375px",
                    height: "620px",
                    transform: "scale(0.826)",
                  }}
                >
                  <iframe
                    src={embedUrl}
                    title="DhandaGrow AI Demo Video"
                    onLoad={() => setIsLoading(false)}
                    scrolling="no"
                    className="w-full h-full border-0 bg-white overflow-hidden"
                    allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
              )}
            </div>
          </div>

          {/* Right Panel: Web Desktop Walkthrough Details & CTA */}
          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between bg-gradient-to-br from-[#181132] via-[#120d24] to-[#0c0819] border-t md:border-t-0 md:border-l border-white/10">
            <div className="space-y-5">
              <DialogHeader className="text-left space-y-2 pr-6">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-[#fc9a5d] text-[11px] font-medium w-fit">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Product Walkthrough</span>
                </div>

                <DialogTitle className="text-xl sm:text-2xl font-semibold text-white tracking-tight flex items-center gap-2">
                  <PlayCircle className="w-5 h-5 text-[#f0449b] shrink-0" />
                  <span>DhandaGrow AI Demo</span>
                </DialogTitle>

                <DialogDescription className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                  See how modern businesses create content, design studio visuals, and automate social growth from one AI workspace.
                </DialogDescription>
              </DialogHeader>

              {/* Feature Highlights Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {DEMO_HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1"
                    >
                      <div className="flex items-center gap-2 text-xs font-medium text-white">
                        <Icon className="w-3.5 h-3.5 text-[#fc9a5d] shrink-0" />
                        <span>{item.title}</span>
                      </div>
                      <p className="text-[11px] text-neutral-400 leading-snug">
                        {item.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-white/10 flex flex-col sm:flex-row items-center gap-3">
              <Link
                href="/download"
                onClick={() => onOpenChange(false)}
                className="w-full sm:flex-1 h-11 px-6 rounded-full bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] hover:opacity-95 text-white text-xs sm:text-sm font-medium shadow-lg shadow-pink-500/20 flex items-center justify-center gap-2 transition-all"
              >
                <span>Get Started Free</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="w-full sm:w-auto h-11 px-5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-neutral-300 hover:text-white transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
