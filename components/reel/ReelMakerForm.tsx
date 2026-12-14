'use client';

import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  Wand2,
  Mic,
  Smartphone,
  Clock,
  ShieldCheck,
  Sparkles,
  ChevronRight,
  Play,
  Pause,
  Download,
  RefreshCw,
  Pencil,
  X,
  Info,
} from 'lucide-react';
import { GenerateReelRequest } from '@/types/reel';

interface ReelMakerFormProps {
  onSubmit: (request: GenerateReelRequest) => void;
  isLoading?: boolean;
}

export function ReelMakerForm({ onSubmit, isLoading = false }: ReelMakerFormProps) {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '16:9' | '1:1'>('9:16');
  const [duration, setDuration] = useState<number>(30);
  const [useBrandKit, setUseBrandKit] = useState(true);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const promptRef = useRef<HTMLTextAreaElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      if (typeof e.target?.result === 'string') {
        setImagePreview(e.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleTryExample = () => {
    setPrompt(
      "Create a cinematic product reel for my men's fashion brand, highlight product features, and end with a shopping CTA."
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() && !imagePreview) return;
    onSubmit({
      prompt: prompt.trim() || 'Create an engaging marketing reel for this product.',
      aspect_ratio: aspectRatio,
      duration,
      use_brand_kit: useBrandKit,
      ...(imagePreview ? { image_url: imagePreview } : {}),
    } as GenerateReelRequest);
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Form Controls */}
      <div className="lg:col-span-8 rounded-3xl bg-white/90 dark:bg-[#0f172a]/90 backdrop-blur-xl border border-purple-200/70 dark:border-purple-500/25 p-5 sm:p-7 shadow-[0_20px_60px_rgba(109,40,217,0.10)] space-y-6">
        {/* Step 1: Upload Product Image */}
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-full bg-purple-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
              1
            </span>
            <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
              Upload Product Image <span className="text-slate-400 font-normal">(Optional)</span>
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            {/* Drag & Drop Zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`flex-1 rounded-2xl border-2 border-dashed p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 ${
                isDragging
                  ? 'border-purple-500 bg-purple-50/80 dark:bg-purple-950/30'
                  : 'border-purple-300/80 dark:border-purple-500/30 bg-purple-50/40 dark:bg-white/[0.02] hover:border-purple-500 hover:bg-purple-50/70 dark:hover:bg-purple-950/20'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
              />
              <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                Drag &amp; drop your product image here
              </p>
              <span className="text-[11px] text-slate-400 my-1">or</span>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-semibold shadow-md shadow-purple-500/25 hover:scale-105 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-purple-500/40 transition-all duration-300">
                <UploadCloud className="w-3.5 h-3.5" />
                Browse Image
              </span>
              <span className="text-[10px] text-slate-400 mt-2">Supports: PNG, JPG, WEBP</span>
            </div>

            {/* Uploaded Thumbnail Preview */}
            {imagePreview && (
              <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border border-purple-200 dark:border-purple-500/30 bg-slate-100 dark:bg-slate-800 shrink-0 shadow-md self-center">
                <img src={imagePreview} alt="Product" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setImagePreview(null);
                  }}
                  aria-label="Remove image"
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white/90 text-slate-700 hover:bg-red-500 hover:text-white flex items-center justify-center shadow transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Step 2: Describe Your Reel */}
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-full bg-purple-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
              2
            </span>
            <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
              Describe Your Reel
            </h2>
          </div>

          <div className="rounded-2xl border border-purple-200/80 dark:border-purple-500/25 bg-purple-50/30 dark:bg-white/[0.03] p-4 space-y-3 focus-within:border-purple-500 transition-colors">
            <div className="flex items-start gap-2.5">
              <Wand2 className="w-4 h-4 text-purple-500 mt-1 shrink-0" />
              <textarea
                ref={promptRef}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value.slice(0, 1000))}
                rows={3}
                placeholder="Describe the reel you want to create. Example: Create a cinematic product reel for my men's fashion brand, highlight product features, and end with a shopping CTA."
                className="w-full bg-transparent text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none resize-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-purple-200/50 dark:border-white/10">
              <button
                type="button"
                onClick={handleTryExample}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-100/80 dark:bg-purple-500/20 hover:bg-purple-200/80 dark:hover:bg-purple-500/35 hover:scale-[1.03] hover:-translate-y-0.5 hover:shadow-md hover:shadow-purple-500/20 text-purple-700 dark:text-purple-200 text-[11px] font-medium transition-all duration-300 cursor-pointer"
              >
                <Sparkles className="w-3 h-3 text-amber-500" />
                <span>Try Example: Trending fashion reel for men&apos;s T-shirt</span>
                <ChevronRight className="w-3 h-3" />
              </button>

              <div className="flex items-center gap-2 text-[11px] text-slate-400 ml-auto">
                <span>{prompt.length} / 1000</span>
                <button
                  type="button"
                  onClick={() => {
                    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
                    if (SpeechRec) {
                      const rec = new SpeechRec();
                      rec.lang = 'en-US';
                      rec.onresult = (ev: any) => {
                        const transcript = ev.results?.[0]?.[0]?.transcript;
                        if (transcript) {
                          setPrompt((prev) => (prev ? `${prev} ${transcript}` : transcript).slice(0, 1000));
                        }
                      };
                      rec.start();
                    } else {
                      promptRef.current?.focus();
                    }
                  }}
                  aria-label="Voice input"
                  title="Voice input"
                  className="w-7 h-7 rounded-full bg-purple-100 dark:bg-purple-500/20 hover:bg-purple-200 dark:hover:bg-purple-500/30 text-purple-600 dark:text-purple-300 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Mic className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Step 3: Compact Settings Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Aspect Ratio */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] px-3.5 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-purple-500 shrink-0" />
              <div>
                <div className="text-[10px] text-slate-400">Aspect Ratio</div>
                <select
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value as '9:16' | '16:9' | '1:1')}
                  className="text-xs font-semibold text-slate-800 dark:text-white bg-transparent focus:outline-none cursor-pointer"
                >
                  <option value="9:16" className="dark:bg-slate-900">9:16</option>
                  <option value="16:9" className="dark:bg-slate-900">16:9</option>
                  <option value="1:1" className="dark:bg-slate-900">1:1</option>
                </select>
              </div>
            </div>
          </div>

          {/* Duration */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] px-3.5 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-500 shrink-0" />
              <div>
                <div className="text-[10px] text-slate-400">Duration</div>
                <select
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="text-xs font-semibold text-slate-800 dark:text-white bg-transparent focus:outline-none cursor-pointer"
                >
                  <option value={15} className="dark:bg-slate-900">15 Sec</option>
                  <option value={30} className="dark:bg-slate-900">30 Sec</option>
                  <option value={60} className="dark:bg-slate-900">60 Sec</option>
                </select>
              </div>
            </div>
          </div>

          {/* Brand Kit */}
          <div
            onClick={() => setUseBrandKit(!useBrandKit)}
            className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] px-3.5 py-2.5 flex items-center justify-between cursor-pointer select-none"
          >
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-purple-500 shrink-0" />
              <span className="text-xs font-semibold text-slate-800 dark:text-white">Brand Kit</span>
            </div>
            <div
              className={`w-10 h-5 rounded-full p-0.5 flex items-center transition-colors ${
                useBrandKit ? 'bg-purple-600 justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
              }`}
            >
              <div className="w-4 h-4 rounded-full bg-white shadow" />
            </div>
          </div>
        </div>

        {/* Generate CTA */}
        <div className="space-y-2">
          <button
            type="submit"
            disabled={isLoading || (!prompt.trim() && !imagePreview)}
            className="w-full h-12 rounded-full bg-gradient-to-r from-[#6366f1] via-[#a855f7] to-[#ec4899] hover:brightness-110 hover:-translate-y-0.5 hover:scale-[1.01] hover:shadow-xl hover:shadow-purple-500/45 active:scale-[0.99] text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-purple-500/30 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isLoading ? 'Generating Reel...' : 'Generate My Reel'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
          <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-purple-500" />
            <span>AI will create your reel based on your prompt and uploaded image.</span>
          </p>
        </div>
      </div>

      {/* Right Column: Preview */}
      <div className="lg:col-span-4 rounded-3xl bg-white/90 dark:bg-[#0f172a]/90 backdrop-blur-xl border border-purple-200/70 dark:border-purple-500/25 p-5 shadow-[0_20px_60px_rgba(109,40,217,0.10)] space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold text-slate-900 dark:text-white">
            <span>Preview</span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 text-[11px] font-semibold">
            {aspectRatio}
          </span>
        </div>

        {/* 9:16 Preview Box */}
        <div className="relative aspect-[9/14] rounded-2xl overflow-hidden bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 border border-purple-200/40 dark:border-white/10 flex items-center justify-center group">
          {imagePreview ? (
            <>
              <img
                src={imagePreview}
                alt="Reel Preview"
                className={`w-full h-full object-cover transition-transform duration-1000 ${
                  isPreviewPlaying ? 'scale-105' : 'scale-100'
                }`}
              />
              <button
                type="button"
                onClick={() => setIsPreviewPlaying((prev) => !prev)}
                aria-label={isPreviewPlaying ? 'Pause preview' : 'Play preview'}
                className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/30 transition-colors cursor-pointer"
              >
                <span className="w-14 h-14 rounded-full bg-black/55 backdrop-blur-md border border-white/25 flex items-center justify-center text-white shadow-xl hover:scale-110 active:scale-95 transition-transform duration-200">
                  {isPreviewPlaying ? (
                    <Pause className="w-6 h-6 fill-white" />
                  ) : (
                    <Play className="w-6 h-6 fill-white ml-0.5" />
                  )}
                </span>
              </button>
            </>
          ) : (
            <div className="text-center p-6 space-y-2">
              <button
                type="button"
                onClick={() => setIsPreviewPlaying((prev) => !prev)}
                aria-label={isPreviewPlaying ? 'Pause preview' : 'Play preview'}
                className="w-14 h-14 rounded-full bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center mx-auto text-white hover:scale-110 active:scale-95 transition-transform cursor-pointer"
              >
                {isPreviewPlaying ? (
                  <Pause className="w-6 h-6 fill-white" />
                ) : (
                  <Play className="w-6 h-6 fill-white ml-0.5" />
                )}
              </button>
              <p className="text-xs text-slate-300">
                Your AI-generated {duration}s reel preview will appear here
              </p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={!imagePreview}
            onClick={() => {
              if (!imagePreview) return;
              const link = document.createElement('a');
              link.href = imagePreview;
              link.download = 'reel-preview.png';
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }}
            className="h-9 rounded-full bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-200 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-purple-200/80 dark:hover:bg-purple-500/35 hover:-translate-y-0.5 hover:scale-[1.03] hover:shadow-md hover:shadow-purple-500/25 active:scale-95 transition-all duration-300 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>
          <button
            type="submit"
            disabled={isLoading || (!prompt.trim() && !imagePreview)}
            className="h-9 rounded-full border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-slate-50 dark:hover:bg-white/10 hover:border-purple-400/50 hover:-translate-y-0.5 hover:scale-[1.03] hover:shadow-md active:scale-95 transition-all duration-300 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Regenerate</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            promptRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            promptRef.current?.focus();
          }}
          className="w-full h-9 rounded-full border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-slate-50 dark:hover:bg-white/10 hover:border-purple-400/50 hover:-translate-y-0.5 hover:scale-[1.02] hover:shadow-md active:scale-95 transition-all duration-300 cursor-pointer"
        >
          <Pencil className="w-3.5 h-3.5" />
          <span>Edit Prompt</span>
        </button>
      </div>
    </form>
  );
}
