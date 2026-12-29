"use client";

import { useState } from "react";
import { GenerateReelRequest } from "@/types/reel";
import { PromptImagePinPicker, PinnedPromptImage } from "@/components/ai/PromptImagePinPicker";
import { Sparkles, Loader2, Clock, Volume2, VolumeX, Smartphone, Square, Monitor } from "lucide-react";

export type AspectRatioOption = "9:16" | "1:1" | "16:9";

interface SimpleReelPromptProps {
  prompt: string;
  onPromptChange: (value: string) => void;
  aspectRatio: AspectRatioOption;
  onAspectRatioChange: (ratio: AspectRatioOption) => void;
  onGenerate: (request: GenerateReelRequest) => Promise<void> | void;
  isLoading: boolean;
}

const DURATION_OPTIONS = [15, 30, 45] as const;
const RATIO_OPTIONS: { value: AspectRatioOption; label: string }[] = [
  { value: "9:16", label: "9:16" },
  { value: "1:1", label: "1:1" },
  { value: "16:9", label: "16:9" },
];

export function SimpleReelPrompt({
  prompt,
  onPromptChange,
  aspectRatio,
  onAspectRatioChange,
  onGenerate,
  isLoading,
}: SimpleReelPromptProps) {
  const [duration, setDuration] = useState<number>(15);
  const [withVoice, setWithVoice] = useState(true);
  const [pinnedImages, setPinnedImages] = useState<PinnedPromptImage[]>([]);

  const canSubmit = (prompt.trim().length >= 2 || pinnedImages.length > 0) && !isLoading;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const typedPrompt = prompt.trim();
    const pinnedPrimary = pinnedImages[0];
    const pinnedBrand = pinnedImages.find((p) => p.brandKitId);
    const cleanPrompt =
      typedPrompt ||
      (pinnedBrand?.brandName
        ? `Create a high-energy commercial showcase reel for ${pinnedBrand.brandName}`
        : pinnedPrimary
          ? "Create a high-energy commercial showcase reel featuring this product"
          : "");
    if (!cleanPrompt || isLoading) return;

    const enrichedDesc =
      pinnedBrand?.brandDescription && typedPrompt.length < 60
        ? `${cleanPrompt}. Brand identity: ${pinnedBrand.brandDescription}`
        : cleanPrompt;

    const payload: GenerateReelRequest & Record<string, unknown> = {
      creation_mode: pinnedPrimary ? "product_image" : "text_prompt",
      generation_mode: "creative",
      prompt: cleanPrompt,
      custom_prompt: cleanPrompt,
      product_name: pinnedBrand?.brandName
        ? `${pinnedBrand.brandName} Showcase`
        : cleanPrompt.slice(0, 60),
      product_category: pinnedBrand?.brandCategory || undefined,
      product_description: enrichedDesc,
      image_url: pinnedPrimary?.url || undefined,
      product_image_url: pinnedPrimary?.url || undefined,
      product_images: pinnedPrimary ? pinnedImages.map((p) => p.url) : undefined,
      reference_images: pinnedPrimary ? pinnedImages.map((p) => p.url) : undefined,
      objective: "engagement",
      platform: "instagram_reels",
      language: "auto",
      duration,
      aspect_ratio: aspectRatio,
      voiceover_type: withVoice ? "ai" : "none",
      voiceover_mode: withVoice ? "ai" : "none",
      captions_enabled: false,
      use_brand_kit: Boolean(pinnedBrand?.brandKitId || pinnedBrand?.brandName || pinnedBrand?.brandLogoUrl),
      brand_kit_id: pinnedBrand?.brandKitId || undefined,
      brand_name: pinnedBrand?.brandName || undefined,
      brand_category: pinnedBrand?.brandCategory || undefined,
      brand_description: pinnedBrand?.brandDescription || undefined,
      brand_colors: pinnedBrand?.brandColors || undefined,
      brand_font: pinnedBrand?.brandFont || undefined,
      brand_tone: pinnedBrand?.brandTone || undefined,
      logo_url: pinnedBrand?.brandLogoUrl || undefined,
      include_logo: true,
    };

    await onGenerate(payload);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="h-full flex flex-col justify-between rounded-3xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0d1123]/90 backdrop-blur-xl p-5 sm:p-6 shadow-xl gap-5"
    >
      <div className="flex-1 flex flex-col space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="reel-prompt-input"
            className="text-sm font-semibold text-slate-900 dark:text-white"
          >
            Describe your reel
          </label>
          <span className="text-[11px] text-slate-400">
            {prompt.length}/2000
          </span>
        </div>

        <textarea
          id="reel-prompt-input"
          rows={6}
          maxLength={2000}
          value={prompt}
          onChange={(e) => onPromptChange(e.target.value)}
          placeholder="Describe the reel you want to create (Hindi, Hinglish, or English)... e.g. Pin a Brand photo and write 'Diwali luxury offer reel'"
          className="w-full flex-1 min-h-[150px] resize-none rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#070b18] px-4 py-3.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 transition-all"
        />
        <PromptImagePinPicker
          pinnedImages={pinnedImages}
          onChange={setPinnedImages}
          maxImages={5}
          disabled={isLoading}
          helperText="Pin up to 5 Brand or uploaded photos • Hindi/Hinglish/English"
        />
      </div>
      {/* Compact Optional Controls */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-1">
          {RATIO_OPTIONS.map((opt) => {
            const Icon =
              opt.value === "9:16" ? Smartphone : opt.value === "1:1" ? Square : Monitor;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onAspectRatioChange(opt.value)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  aspectRatio === opt.value
                    ? "bg-purple-600 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/10"
                }`}
              >
                <Icon className="w-3 h-3" />
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-1">
          <Clock className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-0.5" />
          {DURATION_OPTIONS.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setDuration(sec)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                duration === sec
                  ? "bg-purple-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/10"
              }`}
            >
              {sec}s
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setWithVoice((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
            withVoice
              ? "bg-fuchsia-500/10 border-fuchsia-500/30 text-fuchsia-600 dark:text-fuchsia-300"
              : "bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400"
          }`}
        >
          {withVoice ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          {withVoice ? "AI Voice On" : "AI Voice Off"}
        </button>
      </div>

      {/* Primary Generate Button */}
      <button
        type="submit"
        disabled={!canSubmit}
        className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#8b5cf6] via-[#c026d3] to-[#ec4899] text-white font-semibold text-sm shadow-[0_8px_28px_rgba(168,85,247,0.35)] hover:opacity-95 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Starting Generation...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            Generate Reel
          </>
        )}
      </button>
    </form>
  );
}
