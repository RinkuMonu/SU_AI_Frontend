"use client";

import { useRef, useState } from "react";
import { GeneratePostRequest } from "@/types/content";
import api from "@/lib/api";
import { resolveImageUrl } from "@/lib/imageUtils";
import {
  Sparkles,
  Loader2,
  Square,
  Smartphone,
  Monitor,
  ImagePlus,
  X,
} from "lucide-react";

export type PostAspectRatio = "1:1" | "4:5" | "16:9";

interface SimplePostPromptProps {
  prompt: string;
  onPromptChange: (value: string) => void;
  aspectRatio: PostAspectRatio;
  onAspectRatioChange: (ratio: PostAspectRatio) => void;
  referenceImage: string | null;
  onReferenceImageChange: (url: string | null) => void;
  onGenerate: (request: GeneratePostRequest) => Promise<void> | void;
  isLoading: boolean;
}

const RATIO_OPTIONS: { value: PostAspectRatio; label: string }[] = [
  { value: "1:1", label: "1:1" },
  { value: "4:5", label: "4:5" },
  { value: "16:9", label: "16:9" },
];

export function SimplePostPrompt({
  prompt,
  onPromptChange,
  aspectRatio,
  onAspectRatioChange,
  referenceImage,
  onReferenceImageChange,
  onGenerate,
  isLoading,
}: SimplePostPromptProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const canSubmit = prompt.trim().length >= 3 && !isLoading && !uploading;

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.post("/api/v1/content/upload-image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (res.data?.image_url) {
        onReferenceImageChange(res.data.image_url);
        return;
      }
    } catch {
      // Fallback to local DataURL
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        onReferenceImageChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPrompt = prompt.trim();
    if (!cleanPrompt || isLoading) return;

    const payload: GeneratePostRequest & Record<string, unknown> = {
      product_id: "",
      platform: "instagram",
      objective: "engagement",
      language: "English",
      tone: "Professional",
      content_type: "post",
      aspect_ratio: aspectRatio,
      additional_instruction: cleanPrompt,
      reference_images: referenceImage ? [referenceImage] : [],
      use_brand_kit: false,
      generate_captions: true,
      generate_hashtags: true,
    };

    await onGenerate(payload);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0d1123]/90 backdrop-blur-xl p-5 sm:p-6 shadow-xl space-y-5"
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="post-prompt-input"
            className="text-sm font-semibold text-slate-900 dark:text-white"
          >
            Describe your post
          </label>
          <span className="text-[11px] text-slate-400">{prompt.length}/2000</span>
        </div>

        <textarea
          id="post-prompt-input"
          rows={6}
          maxLength={2000}
          value={prompt}
          onChange={(e) => onPromptChange(e.target.value)}
          placeholder="Describe the post you want to create... e.g. Minimalist festive sale poster for our luxury skincare serum with golden warm lighting"
          className="w-full resize-none rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#070b18] px-4 py-3.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 transition-all"
        />
      </div>

      {/* Optional Reference Photo Preview */}
      {referenceImage && (
        <div className="inline-flex items-center gap-2.5 rounded-xl border border-purple-500/30 bg-purple-500/10 px-2.5 py-1.5">
          <img
            src={resolveImageUrl(referenceImage)}
            alt="Reference"
            className="w-8 h-8 rounded-lg object-cover"
          />
          <span className="text-xs font-medium text-purple-600 dark:text-purple-200">
            Photo attached
          </span>
          <button
            type="button"
            onClick={() => onReferenceImageChange(null)}
            className="p-0.5 rounded-md text-purple-400 hover:text-red-400 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Compact Optional Controls */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-1">
          {RATIO_OPTIONS.map((opt) => {
            const Icon =
              opt.value === "1:1" ? Square : opt.value === "4:5" ? Smartphone : Monitor;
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

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoUpload}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
        >
          {uploading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <ImagePlus className="w-3.5 h-3.5" />
          )}
          {uploading ? "Uploading..." : "Add Photo (Optional)"}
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
            Creating Post...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            Generate Post
          </>
        )}
      </button>
    </form>
  );
}
