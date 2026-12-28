'use client';

import React, { useState, useRef, useEffect } from 'react';
import { generatePost } from '@/services/content.service';
import { socialService } from '@/services/social.service';
import { PromptImagePinPicker, PinnedPromptImage } from '@/components/ai/PromptImagePinPicker';
import { resolveImageUrl } from '@/lib/imageUtils';
import {
  Wand2,
  Sparkles,
  Lightbulb,
  Crop,
  Square,
  Smartphone,
  Monitor,
  ArrowRight,
  RotateCcw,
  RefreshCw,
  Download,
  Pencil,
  History,
  X,
  Trash2,
  Loader2,
  AlertCircle,
  Copy,
  Check,
  Send,
  Share2,
  CheckCircle2,
} from 'lucide-react';

interface PostHistoryItem {
  id: string;
  prompt: string;
  aspectRatio: '1:1' | '9:16' | '16:9';
  imageUrl: string;
  headline?: string;
  caption?: string;
  hashtags?: string[];
  createdAt: string;
}

const HISTORY_KEY = 'dhandagrow_ai_post_history';
const LEGACY_MOCK_URL = 'photo-1523381210434-271e8be1f52b';

const RATIOS = [
  { id: '1:1', label: 'Square', sub: '(1:1)', icon: Square },
  { id: '9:16', label: 'Story', sub: '(9:16)', icon: Smartphone },
  { id: '16:9', label: 'Landscape', sub: '(16:9)', icon: Monitor },
] as const;

export default function AiPostMakerPage() {
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState<string>('Modern');
  const [aspectRatio, setAspectRatio] = useState<'1:1' | '9:16' | '16:9'>('1:1');
  const [pinnedImages, setPinnedImages] = useState<PinnedPromptImage[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPost, setGeneratedPost] = useState<string | null>(null);
  const [generatedContentId, setGeneratedContentId] = useState<string | null>(null);
  const [generatedMeta, setGeneratedMeta] = useState<{
    headline?: string;
    caption?: string;
    hashtags?: string[];
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [publishingPlatform, setPublishingPlatform] = useState<'instagram' | 'facebook' | null>(null);
  const [publishSuccess, setPublishSuccess] = useState<string | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [history, setHistory] = useState<PostHistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const promptRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const cleaned = parsed.filter(
            (item: PostHistoryItem) => item?.imageUrl && !item.imageUrl.includes(LEGACY_MOCK_URL)
          );
          setHistory(cleaned);
          if (cleaned.length !== parsed.length) {
            localStorage.setItem(HISTORY_KEY, JSON.stringify(cleaned));
          }
        }
      }
    } catch {}
  }, []);

  const handleExample = () => {
    setPrompt('Create a stylish post for new summer collection with a 20% discount and modern typography.');
  };

  const handleReset = () => {
    setPrompt('');
    setPinnedImages([]);
    setSelectedStyle('Modern');
    setAspectRatio('1:1');
    setGeneratedPost(null);
    setGeneratedContentId(null);
    setGeneratedMeta(null);
    setErrorMsg(null);
    setPublishSuccess(null);
    setPublishError(null);
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const typedPrompt = prompt.trim();
    const activePrompt =
      typedPrompt ||
      (pinnedImages.length > 0
        ? 'Create a high-converting luxury social media commercial post showcasing the pinned product image.'
        : '');
    if (!activePrompt) {
      setErrorMsg('Please enter a prompt or pin an image describing the post you want to generate.');
      promptRef.current?.focus();
      return;
    }

    setIsGenerating(true);
    setErrorMsg(null);

    try {
      const pinnedUrls = pinnedImages.map((p) => p.url).filter(Boolean);
      const pinnedBrand = pinnedImages.find((p) => p.brandKitId);
      const res = await generatePost({
        product_id: '',
        product_name: pinnedBrand?.brandName || undefined,
        category: pinnedBrand?.brandCategory || undefined,
        platform: 'instagram',
        objective: 'brand_awareness',
        content_type: 'post',
        language: 'auto',
        aspect_ratio: aspectRatio,
        use_brand_kit: Boolean(pinnedBrand?.brandKitId),
        brand_kit_id: pinnedBrand?.brandKitId || undefined,
        brand_name: pinnedBrand?.brandName || undefined,
        brand_colors: pinnedBrand?.brandColors || undefined,
        brand_font: pinnedBrand?.brandFont || undefined,
        brand_tone: pinnedBrand?.brandTone || undefined,
        logo_url: pinnedBrand?.brandLogoUrl || undefined,
        reference_images: pinnedUrls,
        product_images: pinnedUrls,
        additional_instruction:
          pinnedBrand?.brandDescription && typedPrompt.length < 60
            ? `${activePrompt} (Brand context: ${pinnedBrand.brandDescription})`
            : activePrompt,
      });

      const resolvedUrl = resolveImageUrl(res?.image_url, activePrompt);
      const savedId = res?.id || res?._id || null;
      setGeneratedPost(resolvedUrl);
      setGeneratedContentId(savedId);
      setPublishSuccess(null);
      setPublishError(null);
      setGeneratedMeta({
        headline: res?.headline,
        caption: res?.caption,
        hashtags: Array.isArray(res?.hashtags) ? res.hashtags : [],
      });

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('credit-update'));
      }

      const newItem: PostHistoryItem = {
        id: res?.id || res?._id || Date.now().toString(),
        prompt: activePrompt,
        aspectRatio,
        imageUrl: resolvedUrl,
        headline: res?.headline,
        caption: res?.caption,
        hashtags: Array.isArray(res?.hashtags) ? res.hashtags : [],
        createdAt: new Date().toLocaleString(),
      };
      setHistory((prev) => {
        const updated = [newItem, ...prev.filter((h) => h.id !== newItem.id)].slice(0, 20);
        try { localStorage.setItem(HISTORY_KEY, JSON.stringify(updated)); } catch {}
        return updated;
      });
    } catch (err: any) {
      if (err?.response?.status === 402 && typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('insufficient-credits', { detail: { action: 'ai_post' } }));
      }
      const detail = err?.response?.data?.detail || err?.message || 'Failed to generate AI post. Please try again.';
      setErrorMsg(typeof detail === 'string' ? detail : JSON.stringify(detail));
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePublish = async (platform: 'instagram' | 'facebook') => {
    if (!generatedContentId || publishingPlatform) return;
    setPublishingPlatform(platform);
    setPublishSuccess(null);
    setPublishError(null);
    try {
      if (platform === 'instagram') {
        await socialService.publishToInstagram(generatedContentId);
        setPublishSuccess('Published to Instagram successfully!');
      } else {
        await socialService.publishToFacebook(generatedContentId);
        setPublishSuccess('Published to Facebook successfully!');
      }
    } catch (err: any) {
      const detail = err?.response?.data?.detail || err?.message || `Failed to publish to ${platform}.`;
      setPublishError(typeof detail === 'string' ? detail : JSON.stringify(detail));
    } finally {
      setPublishingPlatform(null);
    }
  };

  const handleCopyCaption = async () => {
    if (!generatedMeta) return;
    const tags = (generatedMeta.hashtags || []).join(' ');
    const fullText = [generatedMeta.headline, generatedMeta.caption, tags].filter(Boolean).join('\n\n');
    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 2000);
    } catch {}
  };

  const handleDownload = async () => {
    if (!generatedPost) return;
    try {
      const response = await fetch(generatedPost);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const blob = await response.blob();
      if (blob.type && !blob.type.startsWith('image/')) {
        throw new Error(`Invalid content type: ${blob.type}`);
      }
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = 'ai-generated-post.jpg';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch {
      const link = document.createElement('a');
      link.href = generatedPost;
      link.download = 'ai-generated-post.jpg';
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column */}
        <form onSubmit={handleGenerate} className="lg:col-span-7 space-y-5">
          {/* Header Banner */}
          <div className="rounded-3xl bg-white/90 dark:bg-[#0f172a]/90 backdrop-blur-xl border border-purple-200/70 dark:border-purple-500/25 p-4 sm:p-5 shadow-lg shadow-purple-500/5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#8b5cf6] to-[#d946ef] flex items-center justify-center text-white shadow-lg shadow-purple-500/30 shrink-0">
                <Wand2 className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  AI Post Maker
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Turn your ideas into stunning social media posts with AI
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsHistoryOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-purple-50 dark:bg-purple-500/15 hover:bg-purple-100 dark:hover:bg-purple-500/25 border border-purple-200 dark:border-purple-500/30 text-purple-700 dark:text-purple-200 text-xs font-semibold hover:-translate-y-0.5 hover:scale-[1.03] active:scale-95 transition-all duration-300 cursor-pointer shrink-0"
            >
              <History className="w-3.5 h-3.5" />
              <span>History{history.length > 0 ? ` (${history.length})` : ''}</span>
            </button>
          </div>

          {/* Main Controls Card */}
          <div className="rounded-3xl bg-white/90 dark:bg-[#0f172a]/90 backdrop-blur-xl border border-purple-200/70 dark:border-purple-500/25 p-5 sm:p-6 shadow-lg shadow-purple-500/5 space-y-6">
            {/* Enter Your Prompt */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <Pencil className="w-4 h-4 text-purple-500" />
                  <span>Enter Your Prompt</span>
                </div>
                <button
                  type="button"
                  onClick={handleExample}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 dark:bg-purple-500/15 hover:bg-purple-100 dark:hover:bg-purple-500/25 border border-purple-200 dark:border-purple-500/30 text-purple-700 dark:text-purple-200 text-xs font-medium transition-all hover:scale-105 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-purple-500" />
                  <span>Example</span>
                </button>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-white/[0.03] p-4 space-y-2 focus-within:border-purple-500 transition-colors">
                <textarea
                  ref={promptRef}
                  value={prompt}
                  onChange={(e) => {
                    setPrompt(e.target.value.slice(0, 2000));
                    if (errorMsg) setErrorMsg(null);
                  }}
                  rows={5}
                  maxLength={2000}
                  placeholder="Pin a Brand photo or upload below, then write your prompt in Hindi, Hinglish, or English..."
                  className="w-full bg-transparent text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none resize-none"
                />
                <div className="pt-2 border-t border-slate-200/70 dark:border-white/10">
                  <PromptImagePinPicker
                    pinnedImages={pinnedImages}
                    onChange={setPinnedImages}
                    maxImages={5}
                    disabled={isGenerating}
                    helperText="Pin up to 5 Brand or uploaded photos • Hindi/Hinglish/English"
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                  <span className="flex items-center gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                    Get creative with product, offers or festival themes!
                  </span>
                  <span>{prompt.length} / 2000</span>
                </div>
              </div>
            </div>

            {/* Aspect Ratio */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Crop className="w-4 h-4 text-purple-500" />
                <span>Aspect Ratio</span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {RATIOS.map((r) => {
                  const Icon = r.icon;
                  const isActive = aspectRatio === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setAspectRatio(r.id)}
                      className={`rounded-2xl px-3 py-2.5 border flex items-center justify-center gap-2 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                        isActive
                          ? 'border-purple-500 bg-purple-50/80 dark:bg-purple-500/15 text-purple-700 dark:text-purple-200 shadow-sm'
                          : 'border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] text-slate-600 dark:text-slate-300 hover:border-purple-300'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <div className="text-left leading-tight">
                        <div className="text-xs font-semibold">{r.label}</div>
                        <div className="text-[10px] opacity-75">{r.sub}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-2xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-xs sm:text-sm text-red-600 dark:text-red-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Bottom CTA Row */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={isGenerating}
              style={{ background: 'linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)' }}
              className="flex-1 h-12 rounded-full hover:brightness-110 hover:-translate-y-0.5 hover:scale-[1.02] hover:shadow-xl hover:shadow-[#be32ff]/40 active:scale-[0.98] text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-[#be32ff]/25 transition-all duration-300 cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating Post...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Post</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="h-12 px-5 rounded-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-white/10 hover:border-purple-400/50 hover:-translate-y-0.5 hover:scale-[1.03] active:scale-95 transition-all duration-300 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </form>

        {/* Right Column: Your Generated Post */}
        <div className="lg:col-span-5 rounded-3xl bg-white/90 dark:bg-[#0f172a]/90 backdrop-blur-xl border border-purple-200/70 dark:border-purple-500/25 p-5 shadow-lg shadow-purple-500/5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <Sparkles className="w-4 h-4 text-purple-500" />
              <span>Your Generated Post</span>
            </div>
            <button
              type="button"
              onClick={() => promptRef.current?.focus()}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors cursor-pointer"
            >
              <Pencil className="w-3 h-3" />
              <span>Edit</span>
            </button>
          </div>

          {/* Preview Canvas matching exact selected Aspect Ratio */}
          <div
            className={`relative rounded-2xl overflow-hidden bg-gradient-to-br from-purple-100 via-white to-indigo-100 dark:from-slate-900 dark:via-purple-950/50 dark:to-slate-900 border border-purple-200/50 dark:border-white/10 flex items-center justify-center ${
              aspectRatio === '9:16'
                ? 'aspect-[9/16] max-w-[300px] mx-auto'
                : aspectRatio === '16:9'
                ? 'aspect-video w-full'
                : 'aspect-square w-full'
            }`}
          >
            {isGenerating ? (
              <div className="text-center space-y-2">
                <Loader2 className="w-8 h-8 text-purple-500 animate-spin mx-auto" />
                <p className="text-xs text-slate-500 dark:text-slate-300">Creating your {selectedStyle} post...</p>
              </div>
            ) : generatedPost ? (
              <img src={generatedPost} alt="Generated Post" className="w-full h-full object-cover" />
            ) : (
              <div className="text-center p-6 space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/15 text-purple-500 flex items-center justify-center mx-auto">
                  <Sparkles className="w-6 h-6" />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-300">
                  Enter a prompt and click <strong>Generate Post</strong> to preview your {aspectRatio} design
                </p>
              </div>
            )}
          </div>

          {/* Generated Copy Preview */}
          {(generatedMeta?.headline || generatedMeta?.caption) && !isGenerating && (
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.03] p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                  {generatedMeta.headline || 'Generated Post Copy'}
                </span>
                <button
                  type="button"
                  onClick={handleCopyCaption}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-500/15 text-purple-700 dark:text-purple-200 text-[11px] font-medium cursor-pointer shrink-0"
                >
                  {copiedCaption ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedCaption ? 'Copied' : 'Copy Text'}</span>
                </button>
              </div>
              {generatedMeta.caption && (
                <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-line line-clamp-4">
                  {generatedMeta.caption}
                </p>
              )}
              {generatedMeta.hashtags && generatedMeta.hashtags.length > 0 && (
                <p className="text-[11px] text-purple-600 dark:text-purple-300 line-clamp-2">
                  {generatedMeta.hashtags.join(' ')}
                </p>
              )}
            </div>
          )}

          {/* Regenerate & Download */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => handleGenerate()}
              className="h-10 rounded-full border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-slate-50 dark:hover:bg-white/10 hover:border-purple-400/50 hover:-translate-y-0.5 hover:scale-[1.03] active:scale-95 transition-all duration-300 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Regenerate</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              style={{ background: 'linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)' }}
              className="h-10 rounded-full text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-[#be32ff]/25 hover:brightness-110 hover:-translate-y-0.5 hover:scale-[1.03] hover:shadow-lg hover:shadow-[#be32ff]/40 active:scale-95 transition-all duration-300 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
          </div>

          {/* Publish to Social Platforms */}
          {generatedPost && generatedContentId && (
            <div className="space-y-2.5 pt-1">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={publishingPlatform !== null}
                  onClick={() => handlePublish('instagram')}
                  className="h-10 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-pink-500/20 hover:brightness-110 active:scale-95 disabled:opacity-60 transition-all duration-200 cursor-pointer"
                >
                  {publishingPlatform === 'instagram' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>{publishingPlatform === 'instagram' ? 'Publishing...' : 'Publish Instagram'}</span>
                </button>
                <button
                  type="button"
                  disabled={publishingPlatform !== null}
                  onClick={() => handlePublish('facebook')}
                  className="h-10 rounded-full bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-[#1877F2]/25 active:scale-95 disabled:opacity-60 transition-all duration-200 cursor-pointer"
                >
                  {publishingPlatform === 'facebook' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Share2 className="w-3.5 h-3.5" />
                  )}
                  <span>{publishingPlatform === 'facebook' ? 'Publishing...' : 'Publish Facebook'}</span>
                </button>
              </div>
              {publishSuccess && (
                <div className="flex items-center gap-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 text-xs text-emerald-600 dark:text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{publishSuccess}</span>
                </div>
              )}
              {publishError && (
                <div className="flex items-center gap-2 rounded-2xl bg-red-500/10 border border-red-500/30 px-3 py-2 text-xs text-red-600 dark:text-red-300">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{publishError}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* History Modal */}
      {isHistoryOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-3xl bg-white dark:bg-[#0f172a] border border-purple-200 dark:border-purple-500/30 p-5 sm:p-6 shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                <History className="w-5 h-5 text-purple-500" />
                <span>Generated Post History</span>
              </div>
              <button
                type="button"
                onClick={() => setIsHistoryOpen(false)}
                className="p-2 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-700 dark:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              data-lenis-prevent
              className="overflow-y-auto overscroll-contain space-y-3 pr-1 flex-1 custom-scrollbar"
            >
              {history.length === 0 ? (
                <div className="text-center py-10 text-xs sm:text-sm text-slate-400">
                  No posts generated yet. Create your first post to see it here!
                </div>
              ) : (
                history.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] hover:border-purple-400/50 transition-colors"
                  >
                    <img
                      src={item.imageUrl}
                      alt="History post"
                      className="w-16 h-16 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-xs font-medium text-slate-800 dark:text-slate-100 line-clamp-2">
                        {item.prompt}
                      </p>
                      <div className="text-[10px] text-slate-400">
                        {item.aspectRatio} • {item.createdAt}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setPrompt(item.prompt);
                          setAspectRatio(item.aspectRatio);
                          setGeneratedPost(item.imageUrl);
                          setGeneratedContentId(/^[a-f0-9]{24}$/i.test(item.id) ? item.id : null);
                          setPublishSuccess(null);
                          setPublishError(null);
                          setGeneratedMeta({
                            headline: item.headline,
                            caption: item.caption,
                            hashtags: item.hashtags,
                          });
                          setIsHistoryOpen(false);
                        }}
                        className="px-3 py-1.5 rounded-full bg-purple-600 hover:bg-purple-500 text-white text-[11px] font-semibold cursor-pointer"
                      >
                        Load
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setHistory((prev) => {
                            const updated = prev.filter((h) => h.id !== item.id);
                            try { localStorage.setItem(HISTORY_KEY, JSON.stringify(updated)); } catch {}
                            return updated;
                          });
                        }}
                        aria-label="Delete history item"
                        className="p-1.5 rounded-full text-slate-400 hover:text-red-500 hover:bg-red-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
