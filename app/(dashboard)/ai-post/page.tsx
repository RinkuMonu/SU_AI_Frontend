"use client";

import { useState, useEffect } from "react";
import { SimplePostPrompt, PostAspectRatio } from "@/components/post/SimplePostPrompt";
import { SimplePostPreview, SimplePostCaption } from "@/components/post/SimplePostResult";
import { MyPostsTab } from "@/components/post/MyPostsTab";
import {
  postGenerationStore,
  PostGenSnapshot,
} from "@/components/post/postGenerationStore";
import { GeneratePostRequest } from "@/types/content";
import { Sparkles, Image as ImageIcon, LayoutGrid } from "lucide-react";
import { InsufficientCreditsAlert } from "@/components/ui/InsufficientCreditsAlert";

type ActiveTab = "create" | "my-posts";

const INPUTS_STORAGE_KEY = "create_post_inputs_v1";

export default function AIPostPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("create");
  const [prompt, setPrompt] = useState("");
  const [aspectRatio, setAspectRatio] = useState<PostAspectRatio>("1:1");
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const [genState, setGenState] = useState<PostGenSnapshot>(() =>
    postGenerationStore.getSnapshot()
  );
  const [myPostsRefresh, setMyPostsRefresh] = useState(0);

  // Restore user inputs and subscribe to persistent background generation store
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(INPUTS_STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (typeof saved.prompt === "string") setPrompt(saved.prompt);
        if (
          saved.aspectRatio === "1:1" ||
          saved.aspectRatio === "4:5" ||
          saved.aspectRatio === "16:9"
        ) {
          setAspectRatio(saved.aspectRatio);
        }
        if (typeof saved.referenceImage === "string" || saved.referenceImage === null) {
          setReferenceImage(saved.referenceImage ?? null);
        }
      }
    } catch {
      // Ignore storage parse errors
    } finally {
      setHydrated(true);
    }

    setGenState(postGenerationStore.getSnapshot());
    const unsubscribe = postGenerationStore.subscribe((next) => {
      setGenState((prev) => {
        if (prev.status !== "result" && next.status === "result") {
          setMyPostsRefresh((n) => n + 1);
        }
        return next;
      });
    });

    return unsubscribe;
  }, []);

  // Persist user inputs after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(
        INPUTS_STORAGE_KEY,
        JSON.stringify({ prompt, aspectRatio, referenceImage })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [hydrated, prompt, aspectRatio, referenceImage]);

  const isGenerating = genState.status === "generating";

  const handleGenerate = async (request: GeneratePostRequest) => {
    await postGenerationStore.startGeneration(request);
  };

  const handleRegenerate = () => {
    if (!genState.lastRequest || isGenerating) return;
    const cleanPrompt = prompt.trim();
    const updatedRequest: GeneratePostRequest & Record<string, unknown> = {
      ...genState.lastRequest,
      aspect_ratio: aspectRatio,
      reference_images: referenceImage ? [referenceImage] : [],
      ...(cleanPrompt ? { additional_instruction: cleanPrompt } : {}),
    };
    handleGenerate(updatedRequest);
  };

  const handleNewPost = () => {
    setPrompt("");
    setReferenceImage(null);
    postGenerationStore.reset();
    try {
      sessionStorage.removeItem(INPUTS_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const emptyAspectClass =
    aspectRatio === "4:5"
      ? "max-w-[300px] aspect-[4/5]"
      : aspectRatio === "16:9"
        ? "max-w-full aspect-video"
        : "max-w-[340px] aspect-square";

  return (
    <div className="relative mx-auto max-w-7xl px-3 sm:px-6 py-6 min-h-screen transition-colors">
      {/* Subtle Ambient Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-purple-600/10 blur-[140px]" />
        <div className="absolute top-1/3 right-1/6 w-80 h-80 rounded-full bg-fuchsia-600/10 blur-[140px]" />
      </div>

      {/* Top Header + Tab Switcher */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-5">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#8b5cf6] via-[#c026d3] to-[#ec4899] p-[1px] shadow-[0_6px_22px_rgba(168,85,247,0.35)] shrink-0">
            <div className="w-full h-full rounded-[15px] bg-white dark:bg-[#0b1022] flex items-center justify-center">
              <ImageIcon className="w-5 h-5 text-[#a855f7]" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                Create{" "}
                <span className="bg-gradient-to-r from-[#8b5cf6] via-[#d946ef] to-[#f0449b] bg-clip-text text-transparent">
                  Post
                </span>
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-400/30 text-[10px] font-semibold text-purple-600 dark:text-purple-300 tracking-wide">
                <Sparkles className="w-3 h-3 text-fuchsia-400 animate-pulse" />
                AI Studio
              </span>
            </div>
            <p className="mt-1 text-slate-500 dark:text-slate-400 font-normal text-xs sm:text-sm">
              Enter a prompt, click Generate, and get a ready-to-use social post
            </p>
          </div>
        </div>

        {/* Create Post / My Posts Tabs */}
        <div className="inline-flex items-center rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-[#0d1123] p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab("create")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === "create"
                ? "bg-gradient-to-r from-[#8b5cf6] to-[#d946ef] text-white shadow-md"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Create Post
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("my-posts")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              activeTab === "my-posts"
                ? "bg-gradient-to-r from-[#8b5cf6] to-[#d946ef] text-white shadow-md"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            My Posts
          </button>
        </div>
      </div>

      {/* TAB 1: CREATE POST */}
      {activeTab === "create" && (
        <>
          {genState.insufficientCredits && <InsufficientCreditsAlert />}

          {genState.error && (
            <div className="mb-6 rounded-2xl bg-red-500/10 p-4 text-sm text-red-500 dark:text-red-400 border border-red-500/20 flex items-start gap-3 shadow-md">
              <div className="flex-1">
                <strong className="block font-bold mb-0.5">Generation Failed</strong>
                {genState.error}
              </div>
              <button
                type="button"
                onClick={() => postGenerationStore.clearError()}
                className="flex-shrink-0 text-red-400 hover:text-red-600 transition-colors cursor-pointer text-xs font-semibold"
              >
                Dismiss
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Prompt Box + Caption & Hashtags */}
            <div className="lg:col-span-7 space-y-5">
              <SimplePostPrompt
                prompt={prompt}
                onPromptChange={setPrompt}
                aspectRatio={aspectRatio}
                onAspectRatioChange={setAspectRatio}
                referenceImage={referenceImage}
                onReferenceImageChange={setReferenceImage}
                onGenerate={handleGenerate}
                isLoading={isGenerating}
              />

              {genState.status === "result" && genState.result && (
                <SimplePostCaption post={genState.result} />
              )}
            </div>

            {/* Right: Empty / Live Progress Bar / Ready Post Image */}
            <div className="lg:col-span-5">
              {isGenerating ? (
                <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0d1123]/90 p-5 flex flex-col items-center justify-center shadow-xl">
                  <div
                    className={`w-full ${emptyAspectClass} rounded-2xl border border-purple-500/25 bg-gradient-to-b from-[#13102b] via-[#0b0f22] to-[#070b18] p-6 flex flex-col items-center justify-center text-center relative overflow-hidden`}
                  >
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-purple-600/10 via-transparent to-pink-600/10 animate-pulse" />
                    <div className="relative z-10 w-14 h-14 rounded-2xl bg-gradient-to-br from-[#8b5cf6] to-[#ec4899] p-[1px] shadow-[0_8px_24px_rgba(168,85,247,0.35)] mb-4">
                      <div className="w-full h-full rounded-[15px] bg-[#0b0f22] flex items-center justify-center">
                        <Sparkles className="w-6 h-6 text-fuchsia-400 animate-pulse" />
                      </div>
                    </div>
                    <p className="relative z-10 text-base font-semibold text-white">
                      Creating your post...
                    </p>
                    <p className="relative z-10 text-xs text-slate-400 mt-1.5">
                      {genState.progress}% complete · Usually takes ~20–30s
                    </p>
                    <div className="relative z-10 w-full mt-6 h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        style={{ width: `${genState.progress}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-[#8b5cf6] via-[#d946ef] to-[#ec4899] transition-all duration-700 ease-out"
                      />
                    </div>
                  </div>
                </div>
              ) : genState.status === "result" && genState.result ? (
                <SimplePostPreview
                  post={genState.result}
                  aspectRatio={aspectRatio}
                  onRegenerate={genState.lastRequest ? handleRegenerate : undefined}
                  onNewPost={handleNewPost}
                  isRegenerating={isGenerating}
                />
              ) : (
                <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-[#0d1123]/80 p-5 flex flex-col items-center justify-center">
                  <div
                    className={`w-full ${emptyAspectClass} rounded-2xl border border-dashed border-slate-300 dark:border-white/15 bg-slate-50/70 dark:bg-[#070b18]/90 flex flex-col items-center justify-center p-6 text-center transition-all`}
                  >
                    <div className="w-12 h-12 rounded-2xl bg-purple-500/15 border border-purple-500/20 flex items-center justify-center mb-3">
                      <ImageIcon className="w-6 h-6 text-purple-500 dark:text-purple-400" />
                    </div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-white">
                      Ready-to-Use {aspectRatio} Post
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                      Write your prompt on the left and click Generate Post. Your image &amp; caption will appear here.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* TAB 2: MY POSTS */}
      {activeTab === "my-posts" && (
        <MyPostsTab
          refreshTrigger={myPostsRefresh}
          onCreateNew={() => {
            setActiveTab("create");
          }}
        />
      )}
    </div>
  );
}
