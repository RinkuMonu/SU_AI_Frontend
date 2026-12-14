'use client';

import React, { useState, useRef, useEffect } from 'react';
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
} from 'lucide-react';

interface PostHistoryItem {
  id: string;
  prompt: string;
  aspectRatio: '1:1' | '9:16' | '16:9';
  imageUrl: string;
  createdAt: string;
}

const HISTORY_KEY = 'dhandagrow_ai_post_history';

const RATIOS = [
  { id: '1:1', label: 'Square', sub: '(1:1)', icon: Square },
  { id: '9:16', label: 'Story', sub: '(9:16)', icon: Smartphone },
  { id: '16:9', label: 'Landscape', sub: '(16:9)', icon: Monitor },
] as const;

export default function AiPostMakerPage() {
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState<string>('Modern');
  const [aspectRatio, setAspectRatio] = useState<'1:1' | '9:16' | '16:9'>('1:1');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPost, setGeneratedPost] = useState<string | null>(null);
  const [history, setHistory] = useState<PostHistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const promptRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      if (saved) setHistory(JSON.parse(saved));
    } catch {}
  }, []);

  const handleExample = () => {
    setPrompt('Create a stylish post for new summer collection with a 20% discount and modern typography.');
  };

  const handleReset = () => {
    setPrompt('');
    setSelectedStyle('Modern');
    setAspectRatio('1:1');
    setGeneratedPost(null);
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const activePrompt =
      prompt.trim() || 'Create a stylish post for new summer collection with a 20% discount and modern typography.';
    if (!prompt.trim()) {
      setPrompt(activePrompt);
    }
    setIsGenerating(true);
    setTimeout(() => {
      const url = 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=900&q=80';
      setGeneratedPost(url);
      setIsGenerating(false);
      const newItem: PostHistoryItem = {
        id: Date.now().toString(),
        prompt: activePrompt,
        aspectRatio,
        imageUrl: url,
        createdAt: new Date().toLocaleString(),
      };
      setHistory((prev) => {
        const updated = [newItem, ...prev].slice(0, 20);
        try { localStorage.setItem(HISTORY_KEY, JSON.stringify(updated)); } catch {}
        return updated;
      });
    }, 1000);
  };

  const handleDownload = async () => {
    if (!generatedPost) return;
    try {
      const response = await fetch(generatedPost);
      const blob = await response.blob();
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
                  onChange={(e) => setPrompt(e.target.value.slice(0, 500))}
                  rows={5}
                  placeholder="e.g. Create a stylish post for new summer collection with a 20% discount..."
                  className="w-full bg-transparent text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none resize-none"
                />
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                  <span className="flex items-center gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                    Get creative with product, offers or festival themes!
                  </span>
                  <span>{prompt.length} / 500</span>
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

          {/* Preview Canvas */}
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-gradient-to-br from-purple-100 via-white to-indigo-100 dark:from-slate-900 dark:via-purple-950/50 dark:to-slate-900 border border-purple-200/50 dark:border-white/10 flex items-center justify-center">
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

            <div className="overflow-y-auto space-y-3 pr-1 flex-1">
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
