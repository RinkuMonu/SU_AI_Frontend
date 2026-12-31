"use client";

import { useEffect, useRef, useState } from "react";
import api from "@/lib/api";
import { resolveImageUrl } from "@/lib/imageUtils";
import { PPTGeneratePayload } from "@/components/ppt/pptGenerationStore";
import {
  Sparkles,
  Loader2,
  ImagePlus,
  X,
  Palette,
  Layers,
  Layout,
  Monitor,
  ChevronDown,
  Check,
  Briefcase,
} from "lucide-react";

export interface PPTOptionalSettings {
  presentationType: string;
  theme: string;
  slides: string; // "Auto" | "5" | "8" | "10" | "12" | "15"
  designStyle: string;
  ratio: string;
  includeSpeakerNotes: boolean;
  useBrandKit: boolean;
  mediaUrls: string[];
}

interface SimplePPTPromptProps {
  prompt: string;
  onPromptChange: (value: string) => void;
  settings: PPTOptionalSettings;
  onSettingsChange: (next: PPTOptionalSettings) => void;
  onGenerate: (payload: PPTGeneratePayload) => Promise<void> | void;
  isLoading: boolean;
  isGenerated?: boolean;
}

interface SelectOption {
  value: string;
  label: string;
  dotColor?: string;
}

const PPT_TYPE_OPTIONS: SelectOption[] = [
  { value: "Auto", label: "Auto Detect" },
  { value: "Professional / Corporate", label: "Professional / Corporate" },
  { value: "Education / Academic", label: "Education / Academic" },
  { value: "Startup Pitch Deck", label: "Startup Pitch Deck" },
  { value: "Sales & Marketing", label: "Sales & Marketing" },
  { value: "Training / Workshop", label: "Training / Workshop" },
  { value: "Product Launch", label: "Product Launch" },
  { value: "Research / Case Study", label: "Research / Case Study" },
  { value: "Creative / Portfolio", label: "Creative / Portfolio" },
];

const THEME_OPTIONS: SelectOption[] = [
  { value: "Auto", label: "Auto", dotColor: "linear-gradient(135deg,#8b5cf6,#ec4899)" },
  { value: "Deep Midnight", label: "Deep Midnight", dotColor: "#38bdf8" },
  { value: "Sunset Glow", label: "Sunset Glow", dotColor: "#fb923c" },
  { value: "Emerald Growth", label: "Emerald Growth", dotColor: "#10b981" },
  { value: "Royal Amethyst", label: "Royal Amethyst", dotColor: "#c026d3" },
  { value: "Minimalist Slate", label: "Minimalist Slate", dotColor: "#94a3b8" },
  { value: "Minimal Light", label: "Minimal Light", dotColor: "#f8fafc" },
];

const SLIDES_OPTIONS: SelectOption[] = [
  { value: "Auto", label: "Auto" },
  { value: "5", label: "5 Slides" },
  { value: "8", label: "8 Slides" },
  { value: "10", label: "10 Slides" },
  { value: "12", label: "12 Slides" },
  { value: "15", label: "15 Slides" },
];

const STYLE_OPTIONS: SelectOption[] = [
  { value: "Auto", label: "Auto" },
  { value: "Modern Gradient", label: "Modern Gradient" },
  { value: "Minimalist Clean", label: "Minimalist Clean" },
  { value: "Executive Corporate", label: "Executive Corporate" },
  { value: "Bold Creative", label: "Bold Creative" },
];

const RATIO_OPTIONS: SelectOption[] = [
  { value: "Auto", label: "Auto" },
  { value: "16:9 Widescreen", label: "16:9 Widescreen" },
  { value: "4:3 Standard", label: "4:3 Standard" },
  { value: "9:16 Vertical", label: "9:16 Vertical" },
];

interface CustomSelectProps {
  label: string;
  icon: React.ReactNode;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
}

function CustomSelect({ label, icon, value, options, onChange }: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const selectedOption = options.find((o) => o.value === value) || options[0];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs transition-all cursor-pointer ${
          open
            ? "border-purple-500/60 bg-purple-500/10 ring-2 ring-purple-500/20"
            : "border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] hover:border-purple-500/35"
        }`}
      >
        <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-medium shrink-0">
          {icon}
          {label}
        </span>

        <span className="inline-flex items-center gap-1.5 min-w-0">
          {selectedOption?.dotColor && (
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/20"
              style={{ background: selectedOption.dotColor }}
            />
          )}
          <span className="text-slate-900 dark:text-white font-semibold truncate">
            {selectedOption?.label}
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-200 ${
              open ? "rotate-180 text-purple-400" : ""
            }`}
          />
        </span>
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-full mt-1.5 z-40 rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0d1123] shadow-2xl p-1.5 space-y-0.5 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150">
          {options.map((opt) => {
            const isActive = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "bg-purple-500/20 text-purple-700 dark:text-white font-semibold"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                }`}
              >
                <span className="inline-flex items-center gap-2 truncate">
                  {opt.dotColor && (
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/25"
                      style={{ background: opt.dotColor }}
                    />
                  )}
                  <span className="truncate">{opt.label}</span>
                </span>
                {isActive && <Check className="w-3.5 h-3.5 text-purple-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function SimplePPTPrompt({
  prompt,
  onPromptChange,
  settings,
  onSettingsChange,
  onGenerate,
  isLoading,
  isGenerated = false,
}: SimplePPTPromptProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const canSubmit = prompt.trim().length >= 3 && !isLoading && !uploading && !isGenerated;

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
        onSettingsChange({
          ...settings,
          mediaUrls: [...settings.mediaUrls, res.data.image_url],
        });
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
        onSettingsChange({
          ...settings,
          mediaUrls: [...settings.mediaUrls, reader.result],
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const removeMedia = (idx: number) => {
    onSettingsChange({
      ...settings,
      mediaUrls: settings.mediaUrls.filter((_, i) => i !== idx),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPrompt = prompt.trim();
    if (!cleanPrompt || isLoading || isGenerated) return;

    const parsedSlides =
      settings.slides !== "Auto" ? Number(settings.slides) : null;

    const payload: PPTGeneratePayload = {
      topic: cleanPrompt.slice(0, 180),
      description: cleanPrompt,
      presentation_type: settings.presentationType || "Auto",
      number_of_slides: parsedSlides,
      design_theme: settings.theme,
      layout_style: settings.designStyle,
      aspect_ratio: settings.ratio,
      include_speaker_notes: settings.includeSpeakerNotes,
      include_brand_logo: settings.useBrandKit,
      media_urls: settings.mediaUrls,
      llm_provider: "auto",
    };

    await onGenerate(payload);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0d1123]/90 backdrop-blur-xl p-4 sm:p-6 shadow-xl space-y-5"
    >
      {/* Required Prompt */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="ppt-prompt-input"
            className="text-sm font-semibold text-slate-900 dark:text-white"
          >
            Describe your presentation <span className="text-fuchsia-400">*</span>
          </label>
          <span className="text-[11px] text-slate-400">{prompt.length}/800</span>
        </div>

        <textarea
          id="ppt-prompt-input"
          rows={5}
          maxLength={800}
          value={prompt}
          onChange={(e) => onPromptChange(e.target.value)}
          placeholder="Describe your presentation... e.g. Create an 8-slide deck on Renewable Energy for college students with real-world examples"
          className="w-full resize-none rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#070b18] px-4 py-3.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 transition-all"
        />
      </div>

      {/* Attached Media Chips */}
      {settings.mediaUrls.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {settings.mediaUrls.map((url, idx) => (
            <div
              key={`${url.slice(0, 24)}-${idx}`}
              className="inline-flex items-center gap-2 rounded-xl border border-purple-500/30 bg-purple-500/10 px-2.5 py-1"
            >
              <img src={resolveImageUrl(url)} alt="Media" className="w-6 h-6 rounded object-cover" />
              <span className="text-xs font-medium text-purple-600 dark:text-purple-200">
                Media {idx + 1}
              </span>
              <button
                type="button"
                onClick={() => removeMedia(idx)}
                className="text-purple-400 hover:text-red-400 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* PPT Type Dropdown */}
      <div>
        <CustomSelect
          label="PPT Type"
          icon={<Briefcase className="w-3.5 h-3.5 text-purple-400" />}
          value={settings.presentationType}
          options={PPT_TYPE_OPTIONS}
          onChange={(presentationType) => onSettingsChange({ ...settings, presentationType })}
        />
      </div>

      {/* 4 Custom Styled Optional Dropdowns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <CustomSelect
          label="Theme"
          icon={<Palette className="w-3.5 h-3.5 text-purple-400" />}
          value={settings.theme}
          options={THEME_OPTIONS}
          onChange={(theme) => onSettingsChange({ ...settings, theme })}
        />

        <CustomSelect
          label="Slides"
          icon={<Layers className="w-3.5 h-3.5 text-purple-400" />}
          value={settings.slides}
          options={SLIDES_OPTIONS}
          onChange={(slides) => onSettingsChange({ ...settings, slides })}
        />

        <CustomSelect
          label="Style"
          icon={<Layout className="w-3.5 h-3.5 text-purple-400" />}
          value={settings.designStyle}
          options={STYLE_OPTIONS}
          onChange={(designStyle) => onSettingsChange({ ...settings, designStyle })}
        />

        <CustomSelect
          label="Ratio"
          icon={<Monitor className="w-3.5 h-3.5 text-purple-400" />}
          value={settings.ratio}
          options={RATIO_OPTIONS}
          onChange={(ratio) => onSettingsChange({ ...settings, ratio })}
        />
      </div>

      {/* Add Media + Speaker Notes Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleMediaUpload}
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
          {uploading ? "Uploading..." : "Add Media (Optional)"}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onSettingsChange({
                ...settings,
                useBrandKit: !settings.useBrandKit,
              })
            }
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
              settings.useBrandKit
                ? "border-purple-500/50 bg-purple-500/15 text-purple-700 dark:text-purple-200"
                : "border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                settings.useBrandKit ? "bg-purple-500" : "bg-slate-400"
              }`}
            />
            Brand Kit: {settings.useBrandKit ? "On" : "Off"}
          </button>

          <button
            type="button"
            onClick={() =>
              onSettingsChange({
                ...settings,
                includeSpeakerNotes: !settings.includeSpeakerNotes,
              })
            }
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
              settings.includeSpeakerNotes
                ? "border-purple-500/50 bg-purple-500/15 text-purple-700 dark:text-purple-200"
                : "border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                settings.includeSpeakerNotes ? "bg-purple-500" : "bg-slate-400"
              }`}
            />
            Speaker Notes: {settings.includeSpeakerNotes ? "On" : "Off"}
          </button>
        </div>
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
            Creating PPT...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            Generate PPT
          </>
        )}
      </button>
    </form>
  );
}
