"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  UserCheck,
  UploadCloud,
  Sparkles,
  Loader2,
  Download,
  BookmarkCheck,
  Calendar,
  RefreshCw,
  AlertCircle,
  X,
  CheckCircle2,
  History,
  ArrowLeft,
  Trash2,
} from "lucide-react";
import { VoiceInputButton } from "@/components/ui/VoiceInput";
import { productPhotoshootService } from "@/services/productPhotoshoot.service";
import { usePublishPermission } from "@/hooks/usePublishPermission";

const AVATAR_PRESETS = [
  "Corporate executive headshot in a sharp navy blazer, soft studio lighting",
  "Royal Indian festive look in an embroidered sherwani / silk saree, warm golden bokeh",
  "Modern urban streetwear portrait at golden hour with shallow depth of field",
  "Minimalist clean monochrome studio editorial portrait, crisp lighting",
  "Travel lifestyle portrait at a sunlit European cafe, natural candid smile",
  "Fitness & athletic studio portrait with dramatic rim lighting",
];

const ASPECT_RATIOS = [
  { id: "1:1", title: "1:1", subtitle: "DP / Post" },
  { id: "4:5", title: "4:5", subtitle: "Instagram" },
  { id: "9:16", title: "9:16", subtitle: "Story / Reel" },
];

const STYLE_MODES = [
  { id: "realistic", label: "Realistic" },
  { id: "3d_cartoon", label: "3D Cartoon" },
  { id: "anime", label: "Anime" },
  { id: "cyberpunk", label: "Cyberpunk" },
  { id: "oil_painting", label: "Oil Painting" },
];

interface HistoryItem {
  image_id: string;
  url: string;
  style_applied: string;
  is_saved: boolean;
  created_at: string;
}

export const AIAvatarStudio: React.FC = () => {
  const router = useRouter();
  const { canPublish } = usePublishPermission();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [personFile, setPersonFile] = useState<File | null>(null);
  const [personPreview, setPersonPreview] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [aspectRatio, setAspectRatio] = useState("1:1");
  const [styleMode, setStyleMode] = useState("realistic");
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const [activeView, setActiveView] = useState<"studio" | "history">("studio");
  const [genProgress, setGenProgress] = useState(0);
  const [genStage, setGenStage] = useState("Preparing...");

  const [isRefreshingHistory, setIsRefreshingHistory] = useState(false);

  const loadHistory = async (restoreLatest = false, showSpinner = false) => {
    if (showSpinner) setIsRefreshingHistory(true);
    const start = Date.now();
    try {
      const res = await productPhotoshootService.getStudioHistory("ai_avatar", 30);
      if (res.success && Array.isArray(res.items)) {
        setHistory(res.items);
        if (restoreLatest && res.items.length > 0) {
          const latest = res.items[0];
          setResult((prev) =>
            prev ?? {
              image_id: latest.image_id,
              url: latest.url,
              prompt_used: latest.style_applied,
            }
          );
        }
      }
    } catch (_) {
    } finally {
      if (showSpinner) {
        const elapsed = Date.now() - start;
        if (elapsed < 450) {
          await new Promise((r) => setTimeout(r, 450 - elapsed));
        }
        setIsRefreshingHistory(false);
      }
    }
  };

  useEffect(() => {
    void loadHistory(true);
  }, []);

  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!isGenerating) return;
    setGenProgress(8);
    setGenStage("Analyzing your facial features...");
    const timer = setInterval(() => {
      setGenProgress((prev) => {
        const next = prev < 35 ? prev + 5 : prev < 70 ? prev + 3 : prev < 93 ? prev + 1 : 93;
        if (next >= 25 && next < 55) setGenStage("Locking face identity & applying style...");
        else if (next >= 55 && next < 82) setGenStage("Rendering high-resolution AI Avatar...");
        else if (next >= 82) setGenStage("Finalizing lighting & details...");
        return next;
      });
    }, 550);
    return () => clearInterval(timer);
  }, [isGenerating]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<{ image_id: string; url: string; prompt_used: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setSavedNotice(null);
    if (!file.type.startsWith("image/")) {
      setErrorMsg("Please upload a valid image file (JPG, PNG, or WEBP).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg("Image size must be under 10MB.");
      return;
    }
    if (personPreview) URL.revokeObjectURL(personPreview);
    setPersonFile(file);
    setPersonPreview(URL.createObjectURL(file));
    // Reset previous result when new photo is uploaded
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleClearPhoto = () => {
    if (personPreview) URL.revokeObjectURL(personPreview);
    setPersonFile(null);
    setPersonPreview(null);
    setResult(null);
    setErrorMsg(null);
    setSavedNotice(null);
  };

  const handleGenerate = async () => {
    if (!personFile) {
      setErrorMsg("Please upload your face/selfie photo first.");
      return;
    }
    if (!prompt.trim()) {
      setErrorMsg("Please describe the AI Avatar look you want or choose a preset.");
      return;
    }

    setErrorMsg(null);
    setSavedNotice(null);
    setIsGenerating(true);
    try {
      const res = await productPhotoshootService.generateAvatar({
        personImage: personFile,
        prompt: prompt.trim(),
        aspectRatio,
        styleMode,
      });
      if (res.success && res.url) {
        setGenProgress(100);
        setGenStage("Complete!");
        setResult({
          image_id: res.image_id,
          url: res.url,
          prompt_used: res.prompt_used,
        });
        void loadHistory();
      } else {
        setErrorMsg("Could not generate AI Avatar. Please try again.");
      }
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      setErrorMsg(detail || err?.message || "AI Avatar generation failed.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveToLibrary = async () => {
    if (!result) return;
    setIsSaving(true);
    setSavedNotice(null);
    try {
      await productPhotoshootService.saveToLibrary({
        imageId: result.image_id,
        title: `AI Avatar — ${result.prompt_used.slice(0, 36)}`,
      });
      setSavedNotice("Saved to Content Library!");
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.detail || "Failed to save to Content Library.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSchedulePost = async (imageId: string, label: string) => {
    setIsSaving(true);
    setErrorMsg(null);
    try {
      const res = await productPhotoshootService.saveToLibrary({
        imageId,
        title: `AI Avatar — ${label.slice(0, 36)}`,
      });
      router.push(`/ai-calendar?editContentId=${res.content_id}`);
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.detail || "Failed to open scheduler.");
      setIsSaving(false);
    }
  };

  const handleDeleteHistoryItem = async (imageId: string) => {
    try {
      await productPhotoshootService.deleteImage(imageId);
      setHistory((prev) => prev.filter((item) => item.image_id !== imageId));
      if (result?.image_id === imageId) {
        setResult(null);
      }
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.detail || "Failed to delete image.");
    }
  };

  const downloadUrl = async (url: string, filename: string) => {
    try {
      const resp = await fetch(url, {
        headers: { "ngrok-skip-browser-warning": "true" },
      });
      const blob = await resp.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch (_) {
      window.open(url, "_blank");
    }
  };

  const handleDownload = async () => {
    if (!result) return;
    await downloadUrl(result.url, `ai_avatar_${result.image_id}.jpg`);
  };

  return (
    <div className="space-y-6 pb-16 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-10 h-10 rounded-2xl flex items-center justify-center bg-purple-500/20 text-purple-300 border border-purple-500/40 shrink-0">
            <UserCheck className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-medium text-white">AI Avatar</h1>
              <span className="px-3 py-0.5 rounded-full text-[10px] font-medium uppercase tracking-wider bg-purple-950/80 text-purple-200 border border-purple-500/40 shrink-0">
                FACE-LOCKED
              </span>
            </div>
            <p className="text-xs sm:text-sm text-text-muted mt-0.5">
              Upload your photo and describe the style — generate a realistic AI Avatar matching your exact face.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveView(activeView === "history" ? "studio" : "history")}
          className="self-start sm:self-auto shrink-0 whitespace-nowrap px-4 py-2 rounded-full bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-700 dark:bg-[#081226] dark:border-purple-500/35 dark:hover:border-purple-400 text-xs sm:text-sm dark:text-purple-100 flex items-center gap-2 cursor-pointer transition-all font-medium"
        >
          {activeView === "history" ? (
            <>
              <ArrowLeft className="w-4 h-4 text-purple-600 dark:text-purple-300" /> Back to Studio
            </>
          ) : (
            <>
              <History className="w-4 h-4 text-purple-600 dark:text-purple-300" /> History ({history.length})
            </>
          )}
        </button>
      </div>

      {/* Error Banner */}
      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-950/70 dark:border-rose-500/40 dark:text-rose-200 text-xs sm:text-sm flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button type="button" onClick={() => setErrorMsg(null)} className="text-rose-500 hover:text-rose-700 dark:text-rose-300 dark:hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {activeView === "history" ? (
        <div className="bg-[#081226] border border-white/10 rounded-3xl p-5 sm:p-6 shadow-xl space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-medium text-white">AI Avatar History</h2>
              <p className="text-xs text-slate-400">All previously generated avatars ({history.length})</p>
            </div>
            <button
              type="button"
              disabled={isRefreshingHistory}
              onClick={() => void loadHistory(false, true)}
              className="px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 active:scale-95 border border-white/10 text-xs text-slate-200 flex items-center gap-1.5 cursor-pointer transition-all disabled:opacity-70"
            >
              <RefreshCw className={`w-3.5 h-3.5 transition-transform duration-500 ${isRefreshingHistory ? "animate-spin text-purple-300" : ""}`} />
              <span>{isRefreshingHistory ? "Refreshing..." : "Refresh"}</span>
            </button>
          </div>

          {history.length === 0 ? (
            <div className="py-16 text-center text-slate-400 space-y-2">
              <History className="w-10 h-10 mx-auto text-purple-400/50" />
              <p className="text-sm text-slate-300">No AI Avatars generated yet</p>
              <p className="text-xs text-slate-500">Go back to Studio to create your first avatar.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {history.map((item) => (
                <div
                  key={item.image_id}
                  className="rounded-2xl bg-[#0c1630] border border-white/10 overflow-hidden flex flex-col justify-between group"
                >
                  <div
                    onClick={() => {
                      setResult({
                        image_id: item.image_id,
                        url: item.url,
                        prompt_used: item.style_applied,
                      });
                      setActiveView("studio");
                    }}
                    className="aspect-square bg-black/40 overflow-hidden cursor-pointer"
                  >
                    <img
                      src={item.url}
                      alt={item.style_applied}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-3 space-y-2.5">
                    <p className="text-xs text-white font-medium line-clamp-2">{item.style_applied}</p>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void downloadUrl(item.url, `ai_avatar_${item.image_id}.jpg`)}
                        className="px-2.5 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-white flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Download className="w-3 h-3 text-purple-300 shrink-0" /> Download
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setResult({
                            image_id: item.image_id,
                            url: item.url,
                            prompt_used: item.style_applied,
                          });
                          setActiveView("studio");
                        }}
                        className="flex-1 min-w-0 px-2 h-8 rounded-lg bg-purple-600/25 hover:bg-purple-600/40 border border-purple-500/35 text-[11px] text-purple-100 flex items-center justify-center whitespace-nowrap cursor-pointer"
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteHistoryItem(item.image_id)}
                        className="h-8 w-8 shrink-0 rounded-lg bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 flex items-center justify-center cursor-pointer"
                        title="Delete from history"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
      <>
      {/* Main 1-Screen Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Inputs (6 cols) */}
        <div className="lg:col-span-6 space-y-5 bg-[#081226] border border-white/10 rounded-3xl p-5 sm:p-6 shadow-xl">
          {/* 1. Face Upload */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-white">1. Your Face / Selfie Photo</label>
              {personPreview && (
                <button
                  type="button"
                  onClick={handleClearPhoto}
                  className="text-xs text-rose-400 hover:text-rose-300 cursor-pointer flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" /> Remove
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />

            {personPreview ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="relative rounded-2xl border border-purple-500/40 bg-black/40 overflow-hidden cursor-pointer group h-60 flex items-center justify-center"
              >
                <img src={personPreview} alt="Your selfie" className="h-full w-full object-contain" />
                <div className="absolute inset-0 bg-white/80 backdrop-blur-xs dark:bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="px-4 py-2 rounded-full bg-white text-slate-900 border border-slate-200 shadow-sm dark:bg-white/15 dark:text-white dark:border-white/20 text-xs font-medium">
                    Change Photo
                  </span>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="rounded-2xl border-2 border-dashed border-purple-500/30 hover:border-purple-400 bg-[#0c1630]/60 p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all"
              >
                <UploadCloud className="w-10 h-10 text-purple-400 mb-2" />
                <p className="text-sm text-slate-200 font-medium">Upload a clear front-facing photo</p>
                <p className="text-xs text-slate-400 mt-1">JPG, PNG, WEBP (Max 10MB)</p>
              </div>
            )}
          </div>

          {/* 2. Avatar Prompt */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-white">2. Describe Your Avatar (Prompt)</label>
              <VoiceInputButton onTranscript={(text) => setPrompt((prev) => (prev ? `${prev} ${text}` : text))} />
            </div>
            <div className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={3}
                placeholder="e.g. Studio portrait in a sharp black suit, warm golden lighting, confident smile..."
                className="w-full rounded-2xl bg-[#0c1630] border border-white/15 focus:border-purple-500 outline-none p-3.5 pr-10 text-sm text-white placeholder:text-slate-500 resize-none"
              />
              {prompt && (
                <button
                  type="button"
                  onClick={() => setPrompt("")}
                  aria-label="Clear prompt"
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quick Presets */}
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {AVATAR_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPrompt(preset)}
                  className="text-[11px] px-3 py-1 rounded-full bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-800 dark:bg-purple-950/60 dark:hover:bg-purple-900/70 dark:border-purple-500/30 dark:text-purple-200 font-medium cursor-pointer transition-colors text-left"
                >
                  + {preset.split(",")[0]}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Avatar Style Mode */}
          <div>
            <label className="text-sm font-medium text-white mb-2 block">3. Avatar Style</label>
            <div className="flex flex-wrap gap-2">
              {STYLE_MODES.map((sm) => (
                <button
                  key={sm.id}
                  type="button"
                  onClick={() => setStyleMode(sm.id)}
                  className={`py-1.5 px-3.5 rounded-full border text-xs font-medium cursor-pointer transition-all ${
                    styleMode === sm.id
                      ? "bg-purple-600 border-purple-600 text-white shadow-sm dark:bg-purple-600/40 dark:border-purple-400"
                      : "bg-slate-100 border-slate-200 text-slate-700 hover:border-purple-300 dark:bg-[#0c1630] dark:border-white/10 dark:text-slate-300 dark:hover:border-white/25"
                  }`}
                >
                  {sm.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Aspect Ratio */}
          <div>
            <label className="text-sm font-medium text-white mb-2 block">4. Aspect Ratio</label>
            <div className="grid grid-cols-3 gap-2">
              {ASPECT_RATIOS.map((ar) => (
                <button
                  key={ar.id}
                  type="button"
                  onClick={() => setAspectRatio(ar.id)}
                  className={`py-2.5 px-2 sm:px-3 rounded-xl border text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-0.5 ${
                    aspectRatio === ar.id
                      ? "bg-purple-600 border-purple-600 text-white shadow-sm dark:bg-purple-600/35 dark:border-purple-400"
                      : "bg-slate-100 border-slate-200 text-slate-700 hover:border-purple-300 dark:bg-[#0c1630] dark:border-white/10 dark:text-slate-300 dark:hover:border-white/25"
                  }`}
                >
                  <span className="text-xs sm:text-sm font-semibold leading-tight">{ar.title}</span>
                  <span
                    className={`text-[10px] sm:text-[11px] leading-tight whitespace-nowrap ${
                      aspectRatio === ar.id ? "text-purple-100" : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {ar.subtitle}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Generate CTA */}
          <button
            type="button"
            disabled={isGenerating}
            onClick={handleGenerate}
            style={{ background: "linear-gradient(90deg, #fc9a5d 0%, #f0449b 35%, #be32ff 70%, #7d36fa 100%)" }}
            className="w-full h-12 rounded-full text-white font-medium text-sm flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30 hover:opacity-95 disabled:opacity-60 cursor-pointer transition-all"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Generating AI Avatar...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> Generate AI Avatar
              </>
            )}
          </button>
        </div>

        {/* Right: Output (6 cols) */}
        <div className="lg:col-span-6 bg-[#081226] border border-white/10 rounded-3xl p-5 sm:p-6 shadow-xl min-h-[460px] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-white">Generated AI Avatar</h2>
            {result && (
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerate}
                className="text-xs text-purple-300 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Regenerate
              </button>
            )}
          </div>

          <div className="flex-1 rounded-2xl bg-[#0c1630]/80 border border-white/10 overflow-hidden flex items-center justify-center min-h-[340px]">
            {isGenerating ? (
              <div className="flex flex-col items-center gap-3 p-6 text-center w-full max-w-sm">
                <Loader2 className="w-10 h-10 text-purple-400 animate-spin" />
                <div className="w-full space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-purple-200">{genStage}</span>
                    <span className="text-white tabular-nums">{genProgress}%</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300 ease-out"
                      style={{
                        width: `${genProgress}%`,
                        background: "linear-gradient(90deg, #fc9a5d 0%, #f0449b 40%, #be32ff 100%)",
                      }}
                    />
                  </div>
                </div>
                <p className="text-xs text-slate-400">This usually takes around 15–25 seconds.</p>
              </div>
            ) : result ? (
              <img src={result.url} alt="Generated AI Avatar" className="max-h-[420px] w-full object-contain" />
            ) : (
              <div className="flex flex-col items-center gap-2 p-6 text-center text-slate-400">
                <UserCheck className="w-10 h-10 text-purple-400/50" />
                <p className="text-sm text-slate-300">Your generated AI Avatar will appear here</p>
                <p className="text-xs text-slate-500">Upload a selfie on the left and enter a prompt</p>
              </div>
            )}
          </div>

          {savedNotice && (
            <div className="mt-3 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-950/60 dark:border-emerald-500/40 dark:text-emerald-200 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{savedNotice}</span>
            </div>
          )}

          {result && !isGenerating && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDownload}
                className="h-10 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 dark:bg-[#0e1836] dark:hover:bg-white/10 dark:border-white/15 dark:text-white text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-purple-600 dark:text-purple-300" /> Download
              </button>
              <button
                type="button"
                disabled={isSaving || !canPublish}
                title={!canPublish ? "Draft-Only mode: Ask your Business Owner to enable publishing permission" : undefined}
                onClick={() => void handleSchedulePost(result.image_id, result.prompt_used)}
                className="h-10 rounded-xl bg-purple-600 hover:bg-purple-700 border border-purple-600 text-white dark:bg-purple-600/35 dark:hover:bg-purple-600/50 dark:border-purple-400 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
              >
                {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Calendar className="w-3.5 h-3.5" />}
                Schedule Post
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Recent AI Avatars History */}
      {history.length > 0 && (
        <div className="bg-[#081226] border border-white/10 rounded-3xl p-5 sm:p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-medium text-white">Recent AI Avatars ({history.length})</h2>
            <span className="text-xs text-slate-400">Click any avatar to preview or download</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {history.map((item) => (
              <button
                key={item.image_id}
                type="button"
                onClick={() => {
                  setResult({
                    image_id: item.image_id,
                    url: item.url,
                    prompt_used: item.style_applied,
                  });
                  setSavedNotice(null);
                }}
                className={`group relative aspect-square rounded-2xl overflow-hidden border transition-all cursor-pointer bg-black/40 ${
                  result?.image_id === item.image_id
                    ? "border-purple-400 ring-2 ring-purple-500/40"
                    : "border-white/10 hover:border-purple-400/60"
                }`}
              >
                <img src={item.url} alt={item.style_applied} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-black/85 to-transparent text-left">
                  <p className="text-[10px] text-white truncate">{item.style_applied}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
      </>
      )}
    </div>
  );
};
