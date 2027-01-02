'use client';

import React, { useState, useRef, useEffect } from 'react';
import { generatePost, reframePost } from '@/services/content.service';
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
  ChevronDown,
  ShieldCheck,
  Palette,
  Send,
  Share2,
  CheckCircle2,
} from 'lucide-react';
import type { GeneratedPost } from '@/types/content';

interface PostHistoryItem {
  id: string;
  prompt: string;
  aspectRatio: '1:1' | '9:16' | '16:9';
  imageUrl: string;
  headline?: string;
  caption?: string;
  hashtags?: string[];
  creativeBrief?: GeneratedPost['creative_brief'];
  qualityEvaluation?: GeneratedPost['quality_evaluation'];
  createdAt: string;
}

const LOADING_PHASES = [
  'Understanding your intent & key details...',
  'Planning creative direction & composition...',
  'Designing high-impact visual & copy...',
  'Running visual quality check...',
];

function formatIntentLabel(raw?: string): string {
  if (!raw) return 'Smart Post';
  return raw
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

const normalizeHistoryImageUrl = (rawUrl?: string): string => {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  if (rawUrl.includes('ngrok') && /\/(uploads|media|assets|static)\//.test(rawUrl)) {
    return rawUrl.replace(/^https?:\/\/[^/]+/, '');
  }
  return rawUrl;
};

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
  const [isReframing, setIsReframing] = useState(false);
  const [generatedPost, setGeneratedPost] = useState<string | null>(null);
  const [basePostImage, setBasePostImage] = useState<string | null>(null);
  const [currentPostId, setCurrentPostId] = useState<string | null>(null);
  const [ratioVariants, setRatioVariants] = useState<Partial<Record<'1:1' | '9:16' | '16:9', string>>>({});
  const [generatedContentId, setGeneratedContentId] = useState<string | null>(null);
  const [generatedMeta, setGeneratedMeta] = useState<{
    headline?: string;
    caption?: string;
    hashtags?: string[];
    creativeBrief?: GeneratedPost['creative_brief'];
    qualityEvaluation?: GeneratedPost['quality_evaluation'];
  } | null>(null);
  const [showStrategy, setShowStrategy] = useState(false);
  const [loadingPhaseIdx, setLoadingPhaseIdx] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [publishingPlatform, setPublishingPlatform] = useState<'instagram' | 'facebook' | null>(null);
  const [publishSuccess, setPublishSuccess] = useState<string | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [isEditingCaption, setIsEditingCaption] = useState(false);
  const [draftHeadline, setDraftHeadline] = useState('');
  const [draftCaption, setDraftCaption] = useState('');
  const [draftHashtags, setDraftHashtags] = useState('');
  const [history, setHistory] = useState<PostHistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const promptRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          let changed = false;
          const cleaned = parsed
            .filter((item: PostHistoryItem) => item?.imageUrl && !item.imageUrl.includes(LEGACY_MOCK_URL))
            .map((item: PostHistoryItem) => {
              const normalized = normalizeHistoryImageUrl(item.imageUrl);
              if (normalized !== item.imageUrl) changed = true;
              return { ...item, imageUrl: normalized };
            });
          setHistory(cleaned);
          if (changed || cleaned.length !== parsed.length) {
            localStorage.setItem(HISTORY_KEY, JSON.stringify(cleaned));
          }
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!isGenerating) {
      setLoadingPhaseIdx(0);
      return;
    }
    const timer = setInterval(() => {
      setLoadingPhaseIdx((prev) => (prev < LOADING_PHASES.length - 1 ? prev + 1 : prev));
    }, 3200);
    return () => clearInterval(timer);
  }, [isGenerating]);

  const handleExample = () => {
    setPrompt('Create an orange juice product advertisement for $10. Add attractive details to make it look professional.');
  };

  const handleReset = () => {
    setPrompt('');
    setPinnedImages([]);
    setSelectedStyle('Modern');
    setAspectRatio('1:1');
    setGeneratedPost(null);
    setBasePostImage(null);
    setCurrentPostId(null);
    setRatioVariants({});
    setGeneratedContentId(null);
    setGeneratedMeta(null);
    setShowStrategy(false);
    setErrorMsg(null);
    setPublishSuccess(null);
    setPublishError(null);
  };

  const handleAspectRatioSelect = async (nextRatio: '1:1' | '9:16' | '16:9') => {
    if (nextRatio === aspectRatio) return;
    setAspectRatio(nextRatio);

    // If a post is already generated, adapt it to the new angle within < 5s (instant if cached)
    if (!generatedPost || isGenerating) return;

    const cached = ratioVariants[nextRatio];
    if (cached) {
      setGeneratedPost(cached);
      return;
    }

    const sourceUrl = basePostImage || generatedPost;
    setIsReframing(true);
    setErrorMsg(null);
    try {
      const reframed = await reframePost({
        image_url: sourceUrl,
        target_aspect_ratio: nextRatio,
        content_id: currentPostId || undefined,
      });
      const reframedUrl = resolveImageUrl(reframed?.image_url || sourceUrl, prompt);
      setRatioVariants((prev) => ({ ...prev, [nextRatio]: reframedUrl }));
      setGeneratedPost(reframedUrl);
      if (currentPostId) {
        setHistory((prev) => {
          const updated = prev.map((item) =>
            item.id === currentPostId ? { ...item, aspectRatio: nextRatio, imageUrl: reframedUrl } : item
          );
          try { localStorage.setItem(HISTORY_KEY, JSON.stringify(updated)); } catch {}
          return updated;
        });
      }
    } catch {
      // Non-fatal fallback: preview canvas CSS already reflects selected ratio cleanly
    } finally {
      setIsReframing(false);
    }
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const typedPrompt = prompt.trim();
    const activePrompt =
      typedPrompt ||
      (pinnedImages.length > 0
        ? 'Create a scroll-stopping, authentic social media post showcasing the pinned image in a cohesive aesthetic setting.'
        : '');
    if (!activePrompt) {
      setErrorMsg('Please enter a prompt or pin an image describing the post you want to generate.');
      promptRef.current?.focus();
      return;
    }

    setIsGenerating(true);
    setShowStrategy(false);
    setErrorMsg(null);

    try {
      const pinnedUrls = pinnedImages.map((p) => p.url).filter(Boolean);
      const pinnedBrand = pinnedImages.find((p) => p.brandKitId);
      const res = await generatePost({
        product_id: '',
        product_name: pinnedBrand?.brandName || undefined,
        category: pinnedBrand?.brandCategory || undefined,
        platform: 'instagram',
        objective: 'auto',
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
      const postId = savedId || Date.now().toString();
      setGeneratedPost(resolvedUrl);
      setBasePostImage(resolvedUrl);
      setCurrentPostId(postId);
      setRatioVariants({ [aspectRatio]: resolvedUrl });
      setGeneratedContentId(savedId);
      setPublishSuccess(null);
      setPublishError(null);
      setGeneratedMeta({
        headline: res?.headline,
        caption: res?.caption,
        hashtags: Array.isArray(res?.hashtags) ? res.hashtags : [],
        creativeBrief: res?.creative_brief,
        qualityEvaluation: res?.quality_evaluation,
      });

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('credit-update'));
      }

      const newItem: PostHistoryItem = {
        id: postId,
        prompt: activePrompt,
        aspectRatio,
        imageUrl: resolvedUrl,
        headline: res?.headline,
        caption: res?.caption,
        hashtags: Array.isArray(res?.hashtags) ? res.hashtags : [],
        creativeBrief: res?.creative_brief,
        qualityEvaluation: res?.quality_evaluation,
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
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column */}
        <form onSubmit={handleGenerate} className="xl:col-span-7 space-y-5">
          {/* Header Banner */}
          <div className="rounded-3xl bg-white/90 dark:bg-[#0f172a]/90 backdrop-blur-xl border border-purple-200/70 dark:border-purple-500/25 p-4 sm:p-5 shadow-lg shadow-purple-500/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#8b5cf6] to-[#d946ef] flex items-center justify-center text-white shadow-lg shadow-purple-500/30 shrink-0">
                <Wand2 className="w-6 h-6" />
              </div>
              <div className="min-w-0">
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
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-purple-50 dark:bg-purple-500/15 hover:bg-purple-100 dark:hover:bg-purple-500/25 border border-purple-200 dark:border-purple-500/30 text-purple-700 dark:text-purple-200 text-xs font-semibold hover:-translate-y-0.5 hover:scale-[1.03] active:scale-95 transition-all duration-300 cursor-pointer shrink-0 whitespace-nowrap self-start sm:self-auto"
            >
              <History className="w-3.5 h-3.5 shrink-0" />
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
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 pt-1">
                  <span className="flex items-center gap-1.5 min-w-0">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span className="truncate sm:whitespace-normal">Get creative with product, offers or festival themes!</span>
                  </span>
                  <span className="shrink-0 whitespace-nowrap">{prompt.length} / 2000</span>
                </div>
              </div>
            </div>

            {/* Aspect Ratio */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Crop className="w-4 h-4 text-purple-500" />
                <span>Aspect Ratio</span>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {RATIOS.map((r) => {
                  const Icon = r.icon;
                  const isActive = aspectRatio === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      disabled={isGenerating || isReframing}
                      onClick={() => handleAspectRatioSelect(r.id)}
                      className={`rounded-2xl px-1.5 sm:px-3 py-2.5 border flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer disabled:opacity-60 min-w-0 ${
                        isActive
                          ? 'border-purple-500 bg-purple-50/80 dark:bg-purple-500/15 text-purple-700 dark:text-purple-200 shadow-sm'
                          : 'border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] text-slate-600 dark:text-slate-300 hover:border-purple-300'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <div className="text-center sm:text-left leading-tight min-w-0 max-w-full">
                        <div className="text-[11px] sm:text-xs font-semibold truncate">{r.label}</div>
                        <div className="text-[10px] opacity-75 truncate">{r.sub}</div>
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
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="submit"
              disabled={isGenerating}
              style={{ background: 'linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)' }}
              className="sm:flex-1 h-12 px-5 rounded-full hover:brightness-110 hover:-translate-y-0.5 hover:scale-[1.02] hover:shadow-xl hover:shadow-[#be32ff]/40 active:scale-[0.98] text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-[#be32ff]/25 transition-all duration-300 cursor-pointer whitespace-nowrap"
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
              className="h-12 px-5 rounded-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-slate-50 dark:hover:bg-white/10 hover:border-purple-400/50 hover:-translate-y-0.5 hover:scale-[1.03] active:scale-95 transition-all duration-300 cursor-pointer shrink-0 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </form>

        {/* Right Column: Your Generated Post */}
        <div className="xl:col-span-5 rounded-3xl bg-white/90 dark:bg-[#0f172a]/90 backdrop-blur-xl border border-purple-200/70 dark:border-purple-500/25 p-5 shadow-lg shadow-purple-500/5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <Sparkles className="w-4 h-4 text-purple-500" />
              <span>Your Generated Post</span>
            </div>
            <button
              type="button"
              onClick={() => {
                if (generatedMeta || generatedPost) {
                  setDraftHeadline(generatedMeta?.headline || '');
                  setDraftCaption(generatedMeta?.caption || '');
                  setDraftHashtags((generatedMeta?.hashtags || []).join(' '));
                  setIsEditingCaption((prev) => !prev);
                } else {
                  promptRef.current?.focus();
                }
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                isEditingCaption
                  ? 'bg-purple-600 text-white hover:bg-purple-700'
                  : 'bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Pencil className="w-3 h-3" />
              <span>{isEditingCaption ? 'Editing' : 'Edit'}</span>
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
              <div className="text-center space-y-2 px-4">
                <Loader2 className="w-8 h-8 text-purple-500 animate-spin mx-auto" />
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {LOADING_PHASES[loadingPhaseIdx]}
                </p>
              </div>
            ) : generatedPost ? (
              <>
                <img src={generatedPost} alt="Generated Post" className="w-full h-full object-cover" />
                {isReframing && (
                  <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm flex flex-col items-center justify-center gap-2 text-white">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span className="text-xs font-medium">Adjusting to {aspectRatio}...</span>
                  </div>
                )}
              </>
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

          {/* Generated Copy Preview / Inline Editor */}
          {(generatedMeta?.headline || generatedMeta?.caption || isEditingCaption) && !isGenerating && (
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.03] p-3.5 space-y-2.5">
              {isEditingCaption ? (
                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Headline
                    </label>
                    <input
                      type="text"
                      value={draftHeadline}
                      onChange={(e) => setDraftHeadline(e.target.value)}
                      placeholder="Post headline..."
                      className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-[#090d1a] border border-slate-200 dark:border-white/15 text-xs text-slate-900 dark:text-white focus:border-purple-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Caption
                    </label>
                    <textarea
                      rows={4}
                      value={draftCaption}
                      onChange={(e) => setDraftCaption(e.target.value)}
                      placeholder="Write or edit your post caption..."
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#090d1a] border border-slate-200 dark:border-white/15 text-xs text-slate-900 dark:text-white leading-relaxed focus:border-purple-500 outline-none resize-y"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Hashtags
                    </label>
                    <input
                      type="text"
                      value={draftHashtags}
                      onChange={(e) => setDraftHashtags(e.target.value)}
                      placeholder="#HappyBirthday #Celebration"
                      className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-[#090d1a] border border-slate-200 dark:border-white/15 text-xs text-purple-600 dark:text-purple-300 focus:border-purple-500 outline-none"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsEditingCaption(false)}
                      className="px-3 py-1.5 rounded-full bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-300/80 dark:hover:bg-white/15 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const parsedTags = draftHashtags
                          .split(/\s+/)
                          .map((t) => t.trim())
                          .filter(Boolean);
                        setGeneratedMeta((prev) => ({
                          ...(prev || {}),
                          headline: draftHeadline.trim() || prev?.headline,
                          caption: draftCaption,
                          hashtags: parsedTags,
                        }));
                        setIsEditingCaption(false);
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      Save Caption
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                      {generatedMeta?.headline || 'Generated Post Copy'}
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
                  {generatedMeta?.caption && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-line line-clamp-4">
                      {generatedMeta.caption}
                    </p>
                  )}
                  {generatedMeta?.hashtags && generatedMeta.hashtags.length > 0 && (
                    <p className="text-[11px] text-purple-600 dark:text-purple-300 line-clamp-2">
                      {generatedMeta.hashtags.join(' ')}
                    </p>
                  )}
                </>
              )}

              {generatedMeta && (generatedMeta.creativeBrief || generatedMeta.qualityEvaluation) && (
                <div className="pt-2 border-t border-slate-200/70 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => setShowStrategy((prev) => !prev)}
                    className="w-full flex items-center justify-between text-[11px] font-semibold text-purple-700 dark:text-purple-300 hover:text-purple-600 cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                      <span>
                        AI Creative Strategy
                        {generatedMeta.qualityEvaluation?.evaluated && generatedMeta.qualityEvaluation?.score
                          ? ` • QA ${generatedMeta.qualityEvaluation.score}/100`
                          : ''}
                      </span>
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${showStrategy ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {showStrategy && (
                    <div className="mt-2.5 space-y-2 text-[11px] text-slate-600 dark:text-slate-300">
                      {generatedMeta.creativeBrief?.intent_type && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-200 font-medium">
                            {formatIntentLabel(generatedMeta.creativeBrief.intent_type)}
                          </span>
                          {generatedMeta.creativeBrief.category && (
                            <span className="px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-white/10 text-slate-700 dark:text-slate-200">
                              {generatedMeta.creativeBrief.category}
                            </span>
                          )}
                          {generatedMeta.qualityEvaluation?.evaluated && (
                            <span
                              className={`px-2 py-0.5 rounded-full font-medium ${
                                generatedMeta.qualityEvaluation.passed
                                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                                  : 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
                              }`}
                            >
                              {generatedMeta.qualityEvaluation.passed ? 'Quality Verified' : 'Needs Review'}
                            </span>
                          )}
                        </div>
                      )}

                      {generatedMeta.creativeBrief?.creative_direction_summary && (
                        <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                          {generatedMeta.creativeBrief.creative_direction_summary}
                        </p>
                      )}

                      {Array.isArray(generatedMeta.creativeBrief?.color_palette) &&
                        generatedMeta.creativeBrief.color_palette.length > 0 && (
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <Palette className="w-3 h-3 text-purple-500 shrink-0" />
                            <span className="text-[10px] text-slate-400">Palette:</span>
                            {generatedMeta.creativeBrief.color_palette.slice(0, 4).map((clr, idx) => (
                              <span
                                key={`${clr}-${idx}`}
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[10px]"
                              >
                                {/^#[0-9A-Fa-f]{3,8}$/.test(clr.trim()) && (
                                  <span
                                    className="w-2.5 h-2.5 rounded-full border border-black/10"
                                    style={{ backgroundColor: clr.trim() }}
                                  />
                                )}
                                <span>{clr}</span>
                              </span>
                            ))}
                          </div>
                        )}

                      {generatedMeta.creativeBrief?.ai_assumptions?.assumptions_note && (
                        <p className="text-[10px] text-slate-400 italic">
                          {generatedMeta.creativeBrief.ai_assumptions.assumptions_note}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Regenerate & Download */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => handleGenerate()}
              className="h-10 px-3 rounded-full border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-slate-50 dark:hover:bg-white/10 hover:border-purple-400/50 hover:-translate-y-0.5 hover:scale-[1.03] active:scale-95 transition-all duration-300 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0" />
              <span>Regenerate</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              style={{ background: 'linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)' }}
              className="h-10 px-3 rounded-full text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-[#be32ff]/25 hover:brightness-110 hover:-translate-y-0.5 hover:scale-[1.03] hover:shadow-lg hover:shadow-[#be32ff]/40 active:scale-95 transition-all duration-300 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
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
        <div
          onClick={() => setIsHistoryOpen(false)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0f172a] border border-purple-200/80 dark:border-purple-500/30 p-4 sm:p-6 shadow-2xl flex flex-col gap-4 max-h-[88vh] sm:max-h-[85vh]"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-white/10">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0">
                  <History className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                    Generated Post History
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {history.length} saved {history.length === 1 ? 'post' : 'posts'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsHistoryOpen(false)}
                aria-label="Close history modal"
                className="p-2 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-700 dark:text-white transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              data-lenis-prevent
              className="overflow-y-auto overscroll-contain space-y-2.5 sm:space-y-3 pr-1.5 flex-1 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 dark:[&::-webkit-scrollbar-thumb]:bg-white/15"
            >
              {history.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-12 px-4 gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
                    <History className="w-5 h-5 text-purple-500" />
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xs">
                    No posts generated yet. Create your first post to see it here!
                  </p>
                </div>
              ) : (
                history.map((item) => (
                  <div
                    key={item.id}
                    className="group flex flex-col sm:flex-row sm:items-center gap-3 p-3 sm:p-3.5 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.03] hover:bg-white dark:hover:bg-white/[0.06] hover:border-purple-400/50 hover:shadow-md hover:shadow-purple-500/5 transition-all"
                  >
                    <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0">
                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-purple-500/10 border border-slate-200/80 dark:border-white/10 shadow-sm shrink-0 overflow-hidden flex items-center justify-center">
                        <img
                          src={normalizeHistoryImageUrl(item.imageUrl)}
                          alt="History post"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <p className="text-xs sm:text-[13px] font-medium text-slate-800 dark:text-slate-100 line-clamp-2 leading-snug">
                          {item.prompt}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-600 dark:text-purple-300 font-semibold text-[10px]">
                            {item.aspectRatio}
                          </span>
                          <span className="truncate">{item.createdAt}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/70 dark:border-white/10 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setPrompt(item.prompt);
                          setAspectRatio(item.aspectRatio);
                          setGeneratedPost(item.imageUrl);
                          setBasePostImage(item.imageUrl);
                          setCurrentPostId(item.id);
                          setRatioVariants({ [item.aspectRatio]: item.imageUrl });
                          setGeneratedContentId(/^[a-f0-9]{24}$/i.test(item.id) ? item.id : null);
                          setPublishSuccess(null);
                          setPublishError(null);
                          setGeneratedMeta({
                            headline: item.headline,
                            caption: item.caption,
                            hashtags: item.hashtags,
                            creativeBrief: item.creativeBrief,
                            qualityEvaluation: item.qualityEvaluation,
                          });
                          setIsHistoryOpen(false);
                        }}
                        style={{ background: 'linear-gradient(90deg, #7d36fa 0%, #be32ff 50%, #f0449b 100%)' }}
                        className="flex-1 sm:flex-none px-4 py-1.5 rounded-full text-white text-xs font-semibold shadow-sm shadow-purple-500/20 hover:brightness-110 active:scale-95 transition-all cursor-pointer text-center"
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
                        className="w-8 h-8 rounded-full border border-slate-200/80 dark:border-white/10 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-500/10 hover:border-red-500/30 transition-colors cursor-pointer shrink-0"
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
