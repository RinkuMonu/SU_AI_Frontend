"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { contentService } from "@/services/content.service";
import { GeneratedContent } from "@/types/content";
import { resolveImageUrl } from "@/lib/imageUtils";
import {
  Plus,
  Download,
  Trash2,
  Loader2,
  Image as ImageIcon,
  CheckCircle2,
  FileText,
  Copy,
  Check,
  X,
  Eye,
} from "lucide-react";

interface MyPostsTabProps {
  onCreateNew: () => void;
  refreshTrigger?: number;
}

type StatusFilter = "all" | "ready" | "published";

function formatRelativeDate(dateStr?: string): string {
  if (!dateStr) return "Recently";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "Recently";

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round(
    (startOfToday.getTime() - startOfDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function MyPostsTab({ onCreateNew, refreshTrigger = 0 }: MyPostsTabProps) {
  const [posts, setPosts] = useState<GeneratedContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [previewPost, setPreviewPost] = useState<GeneratedContent | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await contentService.getContents();
      const items = Array.isArray(res?.data) ? res.data : [];
      // Filter out reel-only items if any share the collection, and sort newest first
      const postItems = items
        .filter((item) => (item.type || "").toLowerCase() !== "reel")
        .sort((a, b) => {
          const aTime = new Date(a.createdAt || a.created_at || a.updatedAt || a.updated_at || 0).getTime() || 0;
          const bTime = new Date(b.createdAt || b.created_at || b.updatedAt || b.updated_at || 0).getTime() || 0;
          return bTime - aTime;
        });
      setPosts(postItems);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts, refreshTrigger]);

  const stats = useMemo(() => {
    const published = posts.filter(
      (p) => (p.status || "").toLowerCase() === "published"
    ).length;
    const ready = posts.length - published;
    return { total: posts.length, ready, published };
  }, [posts]);

  const filteredPosts = useMemo(() => {
    if (filter === "all") return posts;
    if (filter === "published") {
      return posts.filter((p) => (p.status || "").toLowerCase() === "published");
    }
    return posts.filter((p) => (p.status || "").toLowerCase() !== "published");
  }, [posts, filter]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await contentService.deleteContent(id);
      setPosts((prev) => prev.filter((p) => p._id !== id));
      if (previewPost?._id === id) setPreviewPost(null);
    } catch {
      // Keep item if delete fails
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopyCaption = (post: GeneratedContent) => {
    const tags = (post.hashtags || [])
      .map((h) => (h.startsWith("#") ? h : `#${h}`))
      .join(" ");
    const full = [post.caption, tags].filter(Boolean).join("\n\n");
    navigator.clipboard?.writeText(full);
    setCopiedId(post._id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
            My Posts
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Manage all your AI-generated posts
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#8b5cf6] via-[#c026d3] to-[#ec4899] text-white text-xs sm:text-sm font-semibold shadow-[0_6px_20px_rgba(168,85,247,0.3)] hover:opacity-95 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Create Post
        </button>
      </div>

      {/* 3 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0d1123]/90 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Posts</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{stats.total}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/20 flex items-center justify-center text-purple-500 dark:text-purple-300">
            <ImageIcon className="w-5 h-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0d1123]/90 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Ready</p>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
              {stats.ready}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center text-emerald-500 dark:text-emerald-400">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0d1123]/90 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Published</p>
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">
              {stats.published}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-fuchsia-500/15 border border-fuchsia-500/20 flex items-center justify-center text-fuchsia-500 dark:text-fuchsia-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: "all", label: "All" },
            { key: "ready", label: "Ready" },
            { key: "published", label: "Published" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              filter === tab.key
                ? "bg-purple-600 text-white shadow-sm"
                : "bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:bg-slate-200/70 dark:hover:bg-white/10"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Posts Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white/60 dark:bg-[#0d1123]/60 overflow-hidden animate-pulse"
            >
              <div className="aspect-square bg-slate-200 dark:bg-white/5" />
              <div className="p-3.5 space-y-2">
                <div className="h-4 w-3/4 bg-slate-200 dark:bg-white/10 rounded" />
                <div className="h-3 w-1/2 bg-slate-200 dark:bg-white/10 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-white/15 bg-white/50 dark:bg-[#0d1123]/50 py-14 px-6 text-center">
          <ImageIcon className="w-10 h-10 text-purple-400 mx-auto mb-3 opacity-80" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            No posts yet
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            Enter a prompt in Create Post to generate your first ready-to-use social post.
          </p>
          <button
            type="button"
            onClick={onCreateNew}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold hover:bg-purple-500 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Your First Post
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredPosts.map((post) => {
            const rawImg = post.image_url || post.imageUrl || post.media_url || "";
            const imgSrc = resolveImageUrl(rawImg);
            const title = post.title || post.headline || post.caption || "AI Generated Post";
            const isPublished = (post.status || "").toLowerCase() === "published";

            return (
              <div
                key={post._id}
                className="group rounded-2xl border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#0d1123]/90 overflow-hidden shadow-md hover:border-purple-500/40 transition-all flex flex-col"
              >
                <div
                  onClick={() => setPreviewPost(post)}
                  className="relative aspect-square bg-slate-900 overflow-hidden cursor-pointer"
                >
                  {imgSrc && !failedImages[post._id] ? (
                    <img
                      src={imgSrc}
                      alt={title}
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [post._id]: true }))
                      }
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#14102b] to-[#0a0818] text-slate-400 p-4 text-center">
                      <ImageIcon className="w-8 h-8 text-purple-400/70 mb-2" />
                      <span className="text-xs line-clamp-2">{title}</span>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-10 h-10 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-lg">
                      <Eye className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-1">
                      {title}
                    </h3>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          isPublished
                            ? "bg-purple-500/15 text-purple-600 dark:text-purple-300"
                            : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        }`}
                      >
                        {isPublished ? "Published" : "Ready"}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatRelativeDate(post.createdAt || post.created_at)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-white/5">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopyCaption(post)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-300 text-xs font-medium hover:bg-purple-500/20 transition-colors cursor-pointer"
                      >
                        {copiedId === post._id ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        {copiedId === post._id ? "Copied" : "Copy"}
                      </button>

                      {imgSrc && (
                        <a
                          href={imgSrc}
                          download={`post-${post._id}.png`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
                        >
                          <Download className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={deletingId === post._id}
                      onClick={() => handleDelete(post._id)}
                      title="Delete post"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {deletingId === post._id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Preview Modal */}
      {previewPost && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewPost(null)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl bg-[#0d1123] border border-white/15 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <p className="text-sm font-semibold text-white truncate pr-4">
                {previewPost.title || previewPost.headline || "Generated Post"}
              </p>
              <button
                type="button"
                onClick={() => setPreviewPost(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {resolveImageUrl(
              previewPost.image_url || previewPost.imageUrl || previewPost.media_url || ""
            ) && (
              <div className="aspect-square bg-black">
                <img
                  src={resolveImageUrl(
                    previewPost.image_url || previewPost.imageUrl || previewPost.media_url || ""
                  )}
                  alt={previewPost.title || "Post"}
                  className="w-full h-full object-contain"
                />
              </div>
            )}

            {previewPost.caption && (
              <div className="p-4 max-h-36 overflow-y-auto text-xs text-slate-300 border-t border-white/10 whitespace-pre-line">
                {previewPost.caption}
              </div>
            )}

            <div className="p-3 flex items-center justify-end gap-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => handleCopyCaption(previewPost)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/15 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy Caption
              </button>
              {resolveImageUrl(
                previewPost.image_url || previewPost.imageUrl || previewPost.media_url || ""
              ) && (
                <a
                  href={resolveImageUrl(
                    previewPost.image_url || previewPost.imageUrl || previewPost.media_url || ""
                  )}
                  download={`post-${previewPost._id}.png`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#8b5cf6] to-[#ec4899] text-white text-xs font-semibold hover:opacity-95"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
