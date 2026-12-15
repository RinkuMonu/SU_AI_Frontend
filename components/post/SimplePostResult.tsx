"use client";

import { useState } from "react";
import { GeneratedPost } from "@/types/content";
import { resolveImageUrl } from "@/lib/imageUtils";
import { socialService } from "@/services/social.service";
import { PostAspectRatio } from "@/components/post/SimplePostPrompt";
import {
  Download,
  Send,
  Copy,
  Check,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Plus,
} from "lucide-react";

interface SimplePostResultProps {
  post: GeneratedPost;
  aspectRatio?: PostAspectRatio;
  onRegenerate?: () => void;
  onNewPost?: () => void;
  isRegenerating?: boolean;
}

export function SimplePostPreview({
  post,
  aspectRatio = "1:1",
  onRegenerate,
  onNewPost,
  isRegenerating = false,
}: SimplePostResultProps) {
  const rawImg = post.image_url || post.media_url || "";
  const imgSrc = resolveImageUrl(rawImg);

  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishing, setPublishing] = useState<"instagram" | "facebook" | "linkedin" | null>(null);
  const [publishMsg, setPublishMsg] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const aspectClass =
    aspectRatio === "4:5"
      ? "max-w-[300px] aspect-[4/5]"
      : aspectRatio === "16:9"
        ? "max-w-full aspect-video"
        : "max-w-[340px] aspect-square";

  const handlePublish = async (platform: "instagram" | "facebook" | "linkedin") => {
    const contentId = post.id || (post as any)._id;
    setPublishing(platform);
    setPublishMsg(null);
    try {
      if (!contentId) throw new Error("Post ID not found.");
      if (platform === "instagram") {
        await socialService.publishToInstagram(contentId);
      } else if (platform === "facebook") {
        await socialService.publishToFacebook(contentId);
      } else {
        await socialService.publishToLinkedin(contentId);
      }
      setShowPublishModal(false);
      setPublishMsg({
        type: "success",
        text: `Published post to ${platform.charAt(0).toUpperCase() + platform.slice(1)}!`,
      });
    } catch (err: any) {
      setPublishMsg({
        type: "error",
        text: err?.response?.data?.detail || err?.message || `Failed to publish to ${platform}`,
      });
    } finally {
      setPublishing(null);
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0d1123]/90 p-5 shadow-xl space-y-4">
      <div
        className={`mx-auto w-full ${aspectClass} rounded-2xl overflow-hidden bg-slate-900 border border-white/10 shadow-lg flex items-center justify-center`}
      >
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={post.headline || "Generated Post"}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="p-6 text-center text-xs text-slate-400">
            Image preview unavailable
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {imgSrc && (
          <a
            href={imgSrc}
            download={`post-${post.id || "image"}.png`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-w-[110px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-white text-xs font-semibold hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Download
          </a>
        )}

        {onRegenerate && (
          <button
            type="button"
            disabled={isRegenerating}
            onClick={onRegenerate}
            className="flex-1 min-w-[110px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-white text-xs font-semibold hover:bg-slate-200 dark:hover:bg-white/10 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isRegenerating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RotateCcw className="w-3.5 h-3.5" />
            )}
            Regenerate
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            setPublishMsg(null);
            setShowPublishModal(true);
          }}
          className="flex-1 min-w-[110px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#8b5cf6] via-[#c026d3] to-[#ec4899] text-white text-xs font-semibold shadow-[0_6px_20px_rgba(168,85,247,0.3)] hover:opacity-95 transition-all cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          Publish Post
        </button>

        {onNewPost && (
          <button
            type="button"
            onClick={onNewPost}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 text-xs font-medium hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Post
          </button>
        )}
      </div>

      {publishMsg && (
        <div
          className={`rounded-xl px-3 py-2 text-xs font-medium flex items-center gap-2 ${
            publishMsg.type === "success"
              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
              : "bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/20"
          }`}
        >
          {publishMsg.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{publishMsg.text}</span>
        </div>
      )}

      {/* Compact Publish Modal */}
      {showPublishModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowPublishModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#0d1123] border border-slate-200 dark:border-white/15 p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Publish Post
              </h3>
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {publishMsg?.type === "error" && (
              <p className="text-xs text-red-500 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
                {publishMsg.text}
              </p>
            )}

            <div className="space-y-2.5">
              {(["instagram", "facebook", "linkedin"] as const).map((plat) => (
                <button
                  key={plat}
                  type="button"
                  disabled={publishing !== null}
                  onClick={() => handlePublish(plat)}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] hover:border-purple-500/40 text-sm font-semibold text-slate-800 dark:text-white transition-colors disabled:opacity-50 cursor-pointer capitalize"
                >
                  <span>Publish to {plat}</span>
                  {publishing === plat && <Loader2 className="w-4 h-4 animate-spin text-purple-400" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function SimplePostCaption({ post }: { post: GeneratedPost }) {
  const [copied, setCopied] = useState(false);

  const caption = post.caption || "";
  const hashtags = (post.hashtags || []).map((h) => (h.startsWith("#") ? h : `#${h}`));

  if (!caption && hashtags.length === 0) return null;

  const fullText = [caption, hashtags.join(" ")].filter(Boolean).join("\n\n");

  const handleCopy = () => {
    navigator.clipboard?.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0d1123]/90 p-5 shadow-xl space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          Caption &amp; Hashtags
        </h3>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs font-semibold text-purple-600 dark:text-purple-300 hover:bg-purple-500/20 transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied" : "Copy All"}
        </button>
      </div>

      {caption && (
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed">
          {caption}
        </p>
      )}

      {hashtags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {hashtags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.06] text-[11px] font-medium text-purple-600 dark:text-purple-300"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
