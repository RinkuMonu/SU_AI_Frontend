"use client";
import { useState, useEffect, useCallback } from "react";
import { History, X } from "lucide-react";
import { getBaseUrl } from "@/lib/api";
import { usePublishPermission } from "@/hooks/usePublishPermission";
import { DashboardSkeleton } from "@/components/ui/DashboardSkeleton";
import FestivalReelPlayer from "@/components/festivals/FestivalReelPlayer";
import festivalService, {
  FestivalCampaign,
  UpcomingFestival,
  FestivalAsset,
} from "@/services/festival.service";


const FESTIVAL_IMAGE_MAP: Record<string, string> = {
  "makar sankranti": "/images/festivals/makar_sankranti.png",
  "republic day": "/images/festivals/republic_day.png",
  "holi": "/images/festivals/holi.png",
  "eid ul-fitr": "/images/festivals/eid.png",
  "eid": "/images/festivals/eid.png",
  "ram navami": "/images/festivals/navratri.png",
  "akshaya tritiya": "/images/festivals/dhanteras.png",
  "independence day": "/images/festivals/republic_day.png",
  "raksha bandhan": "/images/festivals/rakhi.png",
  "janmashtami": "/images/festivals/navratri.png",
  "onam": "/images/festivals/onam.png",
  "gandhi jayanti": "/images/festivals/gandhi_ji.png",
  "navratri": "/images/festivals/navratri.png",
  "dussehra": "/images/festivals/navratri.png",
  "dhanteras": "/images/festivals/dhanteras.png",
  "diwali": "/images/festivals/diwali.png",
  "bhai dooj": "/images/festivals/rakhi.png",
  "christmas": "/images/festivals/christmas.png",
  "new year": "/images/festivals/new_year.png",
};

function getFestivalImage(name: string): string {
  const lower = (name || "").toLowerCase().trim();
  for (const [key, url] of Object.entries(FESTIVAL_IMAGE_MAP)) {
    if (lower.includes(key)) {
      return url;
    }
  }
  return "/images/festivals/diwali.png";
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function typeLabel(type: string) {
  const map: Record<string, string> = {
    post: "📸 Post",
    reel: "🎬 Reel",
    ad: "📢 Ad",
    social: "📱 Social Campaign",
  };
  return map[type] ?? type;
}

function platformColor(platform: string) {
  const map: Record<string, string> = {
    instagram: "#E1306C",
    facebook: "#1877F2",
    social: "#BE32FF",
    meta: "#0082FB",
  };
  return map[platform] ?? "#888";
}

// ─── Asset Card ───────────────────────────────────────────────────────────────

function AssetCard({ asset }: { asset: FestivalAsset }) {
  const c = asset.content;
  return (
    <div
      style={{
        background: "rgba(255,255,255,0.05)",
        borderRadius: 12,
        padding: "14px 16px",
        marginBottom: 10,
        borderLeft: `3px solid ${platformColor(asset.platform)}`,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: "#fff" }}>
          {typeLabel(asset.type)}
        </span>
        <span
          style={{
            fontSize: 11,
            background: platformColor(asset.platform) + "33",
            color: platformColor(asset.platform),
            borderRadius: 20,
            padding: "2px 8px",
            fontWeight: 600,
          }}
        >
          {asset.platform} · Day {asset.day}
        </span>
      </div>
      {c.headline && (
        <div style={{ fontWeight: 700, color: "#fff", fontSize: 14, marginBottom: 4 }}>
          {c.headline}
        </div>
      )}
      {c.hook && (
        <div style={{ fontWeight: 700, color: "#FFD700", fontSize: 14, marginBottom: 4 }}>
          🎣 {c.hook}
        </div>
      )}
      {c.body && (
        <div style={{ color: "#bbb", fontSize: 12, lineHeight: 1.5 }}>{c.body}</div>
      )}
      {c.script && (
        <div style={{ color: "#bbb", fontSize: 12, lineHeight: 1.5 }}>{c.script}</div>
      )}
      {c.message && (
        <div style={{ color: "#bbb", fontSize: 12, lineHeight: 1.5 }}>{c.message}</div>
      )}
      {c.primary_text && (
        <div style={{ color: "#bbb", fontSize: 12, lineHeight: 1.5 }}>{c.primary_text}</div>
      )}
      {c.cta && (
        <div
          style={{
            marginTop: 6,
            fontSize: 11,
            color: "#fff",
            background: "#7C3AED",
            display: "inline-block",
            borderRadius: 20,
            padding: "2px 10px",
          }}
        >
          {c.cta}
        </div>
      )}
      {asset.scheduled_date && (
        <div style={{ marginTop: 6, fontSize: 11, color: "#777" }}>
          📅 {asset.scheduled_date}
        </div>
      )}
    </div>
  );
}

// ─── Campaign Detail Modal ─────────────────────────────────────────────────────

const getFestivalPrompt = (festivalName: string) => {
  const name = festivalName.toLowerCase();
  if (name.includes("new year")) return "New Year celebration with festive fireworks, golden lights, champagne/celebration mood, joyful new beginnings";
  if (name.includes("holi")) return "Holi festival celebration with vibrant colors, gulal, and water splashes";
  if (name.includes("diwali") || name.includes("deepavali")) return "Diwali festival celebration with bright fireworks, crackers, diyas, and beautiful rangoli";
  if (name.includes("republic") || name.includes("independence")) return "Indian national holiday celebration with tricolor flag, patriotic theme, and diverse culture";
  if (name.includes("eid")) return "Eid celebration with crescent moon, mosque silhouettes, and festive feast";
  if (name.includes("christmas")) return "Christmas celebration with decorated tree, snow, presents, and warm lights";
  if (name.includes("navratri") || name.includes("dussehra")) return "Navratri or Dussehra celebration with garba dance, vibrant traditional clothes, and festive lights";
  if (name.includes("ganesh") || name.includes("ganpati")) return "Ganesh Chaturthi celebration with beautiful lord Ganesha idol, modaks, and festive decorations";
  return `${festivalName} beautiful festive celebration, high quality, aesthetic`;
};

function CampaignModal({
  campaign,
  onClose,
  onApprove,
  onDelete,
  onRegenerate,
  onUpdateCampaign,
  onNotify,
  loading,
}: {
  campaign: FestivalCampaign;
  onClose: () => void;
  onApprove: (id: string) => void;
  onDelete: (id: string) => void;
  onRegenerate: (campaign: FestivalCampaign) => void;
  onUpdateCampaign: (updated: FestivalCampaign) => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
  loading: boolean;
}) {
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [generatingImg, setGeneratingImg] = useState(false);
  const [generatingVid, setGeneratingVid] = useState(false);
  const [editingMode, setEditingMode] = useState<"none" | "reel" | "post">("none");
  const [editDraft, setEditDraft] = useState<{ title: string; caption: string; cta: string }>({ title: "", caption: "", cta: "" });
  const [savingDraft, setSavingDraft] = useState(false);

  const reel = campaign.assets?.find(a => a.type === "reel")?.content;
  const post = campaign.assets?.find(a => a.type === "post")?.content;
  const festivalContent = campaign.assets?.find(a => a.type === "content")?.content;

  const startEdit = (kind: "reel" | "post") => {
    const src = kind === "reel" ? reel : post;
    setEditDraft({
      title: (kind === "reel" ? src?.title : src?.headline || src?.title) || "",
      caption: src?.caption || "",
      cta: src?.cta || "",
    });
    setEditingMode(kind);
  };

  const handleSaveEdit = async (kind: "reel" | "post") => {
    setSavingDraft(true);
    try {
      const editsPayload =
        kind === "reel"
          ? { asset_type: "reel", title: editDraft.title, caption: editDraft.caption, cta: editDraft.cta }
          : { asset_type: "post", headline: editDraft.title, caption: editDraft.caption, cta: editDraft.cta };
      const res = await festivalService.saveDraft(campaign.id, { edits: editsPayload });
      if (res?.data) {
        onUpdateCampaign(res.data);
      }
      setEditingMode("none");
      onNotify("Changes saved to draft!");
    } catch (err: any) {
      onNotify(err?.response?.data?.detail || "Failed to save draft.", "error");
    } finally {
      setSavingDraft(false);
    }
  };

  const handleGenerateImage = async () => {
    setGeneratingImg(true);
    try {
      const res = await festivalService.generateAssetImage(campaign.id, post?.image_prompt, "post");
      if (res?.data) {
        onUpdateCampaign(res.data);
        onNotify("New Runway festival image generated!");
      } else {
        onNotify("Could not generate image.", "error");
      }
    } catch (err: any) {
      onNotify(err?.response?.data?.detail || "Image generation failed.", "error");
    } finally {
      setGeneratingImg(false);
    }
  };

  const handleGenerateVideo = async () => {
    setGeneratingVid(true);
    try {
      const res = await festivalService.generateAssetVideo(campaign.id);
      if (res?.data && res?.video_url) {
        onUpdateCampaign(res.data);
        onNotify("Runway 9:16 AI Reel video generated!");
      } else {
        onNotify("Runway video could not be generated right now.", "error");
      }
    } catch (err: any) {
      onNotify(err?.response?.data?.detail || "Reel video generation failed.", "error");
    } finally {
      setGeneratingVid(false);
    }
  };

  const { canPublish } = usePublishPermission();
  const [publishingKey, setPublishingKey] = useState<string | null>(null);

  const handlePublishAsset = async (assetType: 'reel' | 'post', platform: 'facebook' | 'instagram') => {
    const key = `${assetType}-${platform}`;
    if (publishingKey) return;
    setPublishingKey(key);
    try {
      const r = await festivalService.publishContent(campaign.id, {
        asset_type: assetType,
        platforms: [platform],
      });
      onNotify(r?.message || `Published to ${platform}!`);
    } catch (e: any) {
      onNotify(e?.response?.data?.detail || `Failed to publish to ${platform}.`, 'error');
    } finally {
      setPublishingKey(null);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text || "");
    onNotify(`${label} copied!`);
  };

  const resolveAssetUrl = (url: string) => {
    if (!url) return "";
    if (url.includes("ngrok") && /\/(uploads|media|assets|static)\//.test(url)) {
      return url.replace(/^https?:\/\/[^/]+/, "");
    }
    if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:") || url.startsWith("blob:")) {
      return url;
    }
    if (url.startsWith("/uploads/")) {
      return `${getBaseUrl()}${url}`;
    }
    return url;
  };

  const handleDownloadMedia = async (url: string, filename: string) => {
    try {
      const res = await fetch(resolveAssetUrl(url));
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objUrl);
    } catch {
      onNotify("Failed to download media.", "error");
    }
  };

  const formatTags = (tags: any) =>
    Array.isArray(tags)
      ? tags.map((h: string) => (String(h).startsWith("#") ? h : `#${h}`)).join(" ")
      : String(tags || "");

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.7)",
        zIndex: 999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
    >
      <div
        className="bg-white dark:bg-[#1a1a2e] rounded-[20px] w-full max-w-[800px] max-h-[90vh] overflow-hidden flex flex-col border border-slate-200 dark:border-white/10 shadow-2xl"
      >
        <div
          className="px-6 py-5 border-b border-slate-200 dark:border-white/10 flex justify-between items-center bg-gradient-to-br from-[#7C3AED]/15 to-[#EC4899]/15 dark:from-[#7C3AED]/20 dark:to-[#EC4899]/20"
        >
          <h2 className="m-0 text-xl font-bold text-slate-900 dark:text-white">
            {campaign.festival_emoji} ✨ {campaign.festival_name.toUpperCase()} CONTENT
          </h2>
          <button
            onClick={onClose}
            className="bg-slate-200/80 hover:bg-slate-300 text-slate-800 dark:bg-white/10 dark:hover:bg-white/20 dark:text-white border-0 rounded-lg px-3 py-1.5 cursor-pointer font-semibold transition-colors"
          >
            ✕
          </button>
        </div>

        
        <div
          data-lenis-prevent
          className="custom-scrollbar overflow-y-auto overscroll-contain flex-1 px-4 sm:px-6 py-5 text-slate-700 dark:text-slate-200 text-sm whitespace-pre-wrap leading-relaxed"
        >
          {campaign.media_status === "generating" && (
            <div className="mb-4 px-3.5 py-2.5 rounded-[10px] bg-purple-50 border border-purple-200 text-purple-900 dark:bg-[#7C3AED]/20 dark:border-[#7C3AED]/40 dark:text-[#E9D5FF] text-[13px] font-semibold">
              ⏳ Create Reel pipeline is generating your 9:16 {campaign.festival_name} video &amp; caption — preview will auto-refresh once ready...
            </div>
          )}
          {reel && (
            <div style={{ marginBottom: 32 }}>
              <div className="flex justify-between items-center border-b border-slate-200 dark:border-[#444] pb-2.5 mb-4">
                <h3 className="text-slate-900 dark:text-white text-lg m-0 flex items-center gap-2 font-semibold">
                  🎬 INSTAGRAM REEL •{" "}
                  {reel.video_url
                    ? "VIDEO READY"
                    : campaign.media_status === "failed"
                      ? "MOTION PREVIEW"
                      : "GENERATING REEL"}
                </h3>
                <span
                  style={{
                    fontSize: 12,
                    background: reel.video_url
                      ? "rgba(16,185,129,0.18)"
                      : campaign.media_status === "failed"
                        ? "rgba(245,158,11,0.18)"
                        : "rgba(236,72,153,0.2)",
                    color: reel.video_url
                      ? "#34D399"
                      : campaign.media_status === "failed"
                        ? "#F59E0B"
                        : "#EC4899",
                    border: `1px solid ${
                      reel.video_url
                        ? "rgba(16,185,129,0.4)"
                        : campaign.media_status === "failed"
                          ? "rgba(245,158,11,0.4)"
                          : "rgba(236,72,153,0.4)"
                    }`,
                    padding: "3px 8px",
                    borderRadius: 12,
                    fontWeight: 600,
                  }}
                >
                  {reel.video_url
                    ? "✨ 9:16 Reel Ready"
                    : campaign.media_status === "failed"
                      ? "AI Video Credits Low"
                      : "Generating..."}
                </span>
              </div>

              {/* Clean 2-column Create Reel style: 9:16 Video Player (Left) + Caption & Actions (Right) */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 24, alignItems: "start" }}>
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <FestivalReelPlayer
                    festivalName={campaign.festival_name}
                    festivalEmoji={campaign.festival_emoji}
                    imageUrl={reel.image_url || getFestivalImage(campaign.festival_name)}
                    videoUrl={reel.video_url}
                    title={reel.title || `${campaign.festival_name} Reel`}
                    music={reel.music}
                    duration={reel.duration}
                    scenes={[]}
                  />
                </div>

                <div className="flex flex-col gap-3.5">
                  <div className="bg-slate-50 dark:bg-white/[0.04] p-4 rounded-xl border border-slate-200 dark:border-white/10 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        Caption &amp; Hashtags
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyToClipboard(
                            [reel.caption, formatTags(reel.hashtags)].filter(Boolean).join("\n\n"),
                            "Reel caption & hashtags"
                          )
                        }
                        className="px-2.5 py-1 rounded-lg bg-purple-500/10 border border-purple-500/20 text-xs font-semibold text-purple-700 dark:text-purple-300 hover:bg-purple-500/20 cursor-pointer"
                      >
                        Copy All
                      </button>
                    </div>
                    <p className="m-0 text-[13px] text-slate-700 dark:text-[#ddd] whitespace-pre-line leading-relaxed">
                      {reel.caption}
                    </p>
                    {reel.hashtags && (
                      <p className="m-0 text-xs text-pink-600 dark:text-[#EC4899] font-medium">
                        {formatTags(reel.hashtags)}
                      </p>
                    )}
                  </div>

                  {/* Action Buttons right below Caption on Right Side */}
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <button
                      onClick={() => onRegenerate(campaign)}
                      disabled={loading}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 dark:bg-white/10 dark:hover:bg-white/20 dark:text-white dark:border-transparent cursor-pointer text-[13px] font-semibold transition-colors disabled:opacity-60 disabled:cursor-wait"
                    >
                      {loading && <span className="w-3.5 h-3.5 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />}
                      <span>{loading ? "Regenerating..." : "Regenerate"}</span>
                    </button>
                    {reel.video_url && (
                      <button
                        type="button"
                        onClick={() => handleDownloadMedia(reel.video_url!, `${campaign.festival_name.toLowerCase().replace(/\s+/g, "_")}_reel.mp4`)}
                        className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 dark:bg-white/10 dark:hover:bg-white/20 dark:text-white dark:border-transparent cursor-pointer text-[13px] font-semibold transition-colors"
                      >
                        ⬇ Download MP4
                      </button>
                    )}
                    <button onClick={() => editingMode === "reel" ? setEditingMode("none") : startEdit("reel")} className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 dark:bg-white/10 dark:hover:bg-white/20 dark:text-white dark:border-transparent cursor-pointer text-[13px] font-semibold transition-colors">
                      {editingMode === "reel" ? "Cancel Edit" : "Edit"}
                    </button>
                    <button
                      disabled={!canPublish}
                      title={!canPublish ? "Draft-Only mode: Ask your Business Owner to enable publishing permission" : undefined}
                      onClick={async () => { try { const r = await festivalService.scheduleContent(campaign.id); onNotify(r?.message || 'Content scheduled!'); } catch(e: any) { onNotify(e?.response?.data?.detail || 'Schedule failed.', 'error'); } }}
                      className="px-3.5 py-2 rounded-lg bg-[#EC4899] hover:bg-[#db2777] text-white text-[13px] font-semibold border-0 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Schedule
                    </button>
                    <button
                      disabled={!canPublish || publishingKey !== null}
                      title={!canPublish ? "Draft-Only mode: Ask your Business Owner to enable publishing permission" : undefined}
                      onClick={() => handlePublishAsset('reel', 'instagram')}
                      className="px-3.5 py-2 rounded-lg bg-gradient-to-r from-[#EC4899] to-[#F59E0B] text-white text-[13px] font-semibold border-0 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {publishingKey === 'reel-instagram' ? 'Publishing...' : 'Publish Instagram'}
                    </button>
                    <button
                      disabled={!canPublish || publishingKey !== null}
                      title={!canPublish ? "Draft-Only mode: Ask your Business Owner to enable publishing permission" : undefined}
                      onClick={() => handlePublishAsset('reel', 'facebook')}
                      className="px-3.5 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-[13px] font-semibold border-0 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {publishingKey === 'reel-facebook' ? 'Publishing...' : 'Publish Facebook'}
                    </button>
                  </div>
                </div>
              </div>
              {editingMode === "reel" && (
                <div className="mt-3.5 p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.06] border border-slate-200 dark:border-white/15 flex flex-col gap-2.5">
                  <input value={editDraft.title} onChange={(e) => setEditDraft(d => ({ ...d, title: e.target.value }))} placeholder="Reel Title" className="px-2.5 py-2 rounded-lg bg-white text-slate-900 border border-slate-300 dark:bg-[#0f0f1a] dark:text-white dark:border-white/15" />
                  <textarea value={editDraft.caption} onChange={(e) => setEditDraft(d => ({ ...d, caption: e.target.value }))} rows={3} placeholder="Reel Caption" className="px-2.5 py-2 rounded-lg bg-white text-slate-900 border border-slate-300 dark:bg-[#0f0f1a] dark:text-white dark:border-white/15" />
                  <input value={editDraft.cta} onChange={(e) => setEditDraft(d => ({ ...d, cta: e.target.value }))} placeholder="Call To Action" className="px-2.5 py-2 rounded-lg bg-white text-slate-900 border border-slate-300 dark:bg-[#0f0f1a] dark:text-white dark:border-white/15" />
                  <button onClick={() => handleSaveEdit("reel")} disabled={savingDraft} style={{ alignSelf: 'flex-start', padding: '8px 16px', background: '#7C3AED', borderRadius: 8, color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
                    {savingDraft ? "Saving..." : "Save Reel Edits"}
                  </button>
                </div>
              )}
            </div>
          )}

          {post && (
            <div style={{ marginBottom: 30 }}>
              <h3 className="text-slate-900 dark:text-white text-lg border-b border-slate-200 dark:border-[#444] pb-2 mt-0 font-semibold">📱 INSTAGRAM POST</h3>
              <div style={{ marginBottom: 16, marginTop: 12 }}>
                <img src={resolveAssetUrl(post.image_url || getFestivalImage(campaign.festival_name))} alt="Post Image" className="w-full max-w-[400px] max-h-[400px] object-cover rounded-xl border border-slate-200 dark:border-white/10" />
              </div>

              <p className="text-slate-900 dark:text-white"><b>Headline:</b> {post.headline || post.title}</p>
              <div className="bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 p-3.5 rounded-lg mt-2.5 text-slate-700 dark:text-slate-200">
                <p className="m-0 mb-2.5"><b className="text-slate-900 dark:text-white">Caption:</b><br/>{post.caption}</p>
                <p className="m-0 mb-2.5"><b className="text-slate-900 dark:text-white">Hashtags:</b><br/>{Array.isArray(post.hashtags) ? post.hashtags.join(' ') : post.hashtags}</p>
                <p className="m-0"><b className="text-slate-900 dark:text-white">CTA:</b> {post.cta}</p>
              </div>
              
              <div style={{ marginTop: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  onClick={() => onRegenerate(campaign)}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 dark:bg-white/10 dark:hover:bg-white/20 dark:text-white dark:border-transparent cursor-pointer font-medium transition-colors disabled:opacity-60 disabled:cursor-wait"
                >
                  {loading && <span className="w-3.5 h-3.5 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />}
                  <span>{loading ? "Regenerating..." : "Regenerate"}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    copyToClipboard(
                      [post.headline || post.title, post.caption, formatTags(post.hashtags)].filter(Boolean).join("\n\n"),
                      "Post caption & hashtags"
                    )
                  }
                  className="px-3 py-1.5 rounded-md bg-purple-500/10 hover:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/20 cursor-pointer font-medium transition-colors"
                >
                  Copy Caption
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleDownloadMedia(
                      post.image_url || getFestivalImage(campaign.festival_name),
                      `${campaign.festival_name.toLowerCase().replace(/\s+/g, "_")}_post.png`
                    )
                  }
                  className="px-3 py-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 dark:bg-white/10 dark:hover:bg-white/20 dark:text-white dark:border-transparent cursor-pointer font-medium transition-colors"
                >
                  ⬇ Download Image
                </button>
                <button onClick={() => editingMode === "post" ? setEditingMode("none") : startEdit("post")} className="px-3 py-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 dark:bg-white/10 dark:hover:bg-white/20 dark:text-white dark:border-transparent cursor-pointer font-medium transition-colors">
                  {editingMode === "post" ? "Cancel Edit" : "Edit"}
                </button>
                <button
                  disabled={!canPublish}
                  title={!canPublish ? "Draft-Only mode: Ask your Business Owner to enable publishing permission" : undefined}
                  onClick={async () => { try { const r = await festivalService.scheduleContent(campaign.id); onNotify(r?.message || 'Content scheduled!'); } catch(e: any) { onNotify(e?.response?.data?.detail || 'Schedule failed.', 'error'); } }}
                  className="px-3 py-1.5 rounded-md bg-[#EC4899] hover:bg-[#db2777] text-white font-semibold border-0 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  Schedule
                </button>
                <button
                  disabled={!canPublish || publishingKey !== null}
                  title={!canPublish ? "Draft-Only mode: Ask your Business Owner to enable publishing permission" : undefined}
                  onClick={() => handlePublishAsset('post', 'instagram')}
                  className="px-3 py-1.5 rounded-md bg-gradient-to-r from-[#EC4899] to-[#F59E0B] text-white font-semibold border-0 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {publishingKey === 'post-instagram' ? 'Publishing...' : 'Publish Instagram'}
                </button>
                <button
                  disabled={!canPublish || publishingKey !== null}
                  title={!canPublish ? "Draft-Only mode: Ask your Business Owner to enable publishing permission" : undefined}
                  onClick={() => handlePublishAsset('post', 'facebook')}
                  className="px-3 py-1.5 rounded-md bg-[#1877F2] hover:bg-[#166FE5] text-white font-semibold border-0 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {publishingKey === 'post-facebook' ? 'Publishing...' : 'Publish Facebook'}
                </button>
              </div>
              {editingMode === "post" && (
                <div className="mt-3.5 p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.06] border border-slate-200 dark:border-white/15 flex flex-col gap-2.5">
                  <input value={editDraft.title} onChange={(e) => setEditDraft(d => ({ ...d, title: e.target.value }))} placeholder="Post Headline" className="px-2.5 py-2 rounded-lg bg-white text-slate-900 border border-slate-300 dark:bg-[#0f0f1a] dark:text-white dark:border-white/15" />
                  <textarea value={editDraft.caption} onChange={(e) => setEditDraft(d => ({ ...d, caption: e.target.value }))} rows={3} placeholder="Post Caption" className="px-2.5 py-2 rounded-lg bg-white text-slate-900 border border-slate-300 dark:bg-[#0f0f1a] dark:text-white dark:border-white/15" />
                  <input value={editDraft.cta} onChange={(e) => setEditDraft(d => ({ ...d, cta: e.target.value }))} placeholder="Call To Action" className="px-2.5 py-2 rounded-lg bg-white text-slate-900 border border-slate-300 dark:bg-[#0f0f1a] dark:text-white dark:border-white/15" />
                  <button onClick={() => handleSaveEdit("post")} disabled={savingDraft} style={{ alignSelf: 'flex-start', padding: '8px 16px', background: '#7C3AED', borderRadius: 8, color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
                    {savingDraft ? "Saving..." : "Save Post Edits"}
                  </button>
                </div>
              )}
            </div>
          )}

          {festivalContent && (
            <div style={{ marginBottom: 30 }}>
              <h3 className="text-slate-900 dark:text-white text-lg border-b border-slate-200 dark:border-[#444] pb-2 mt-0 font-semibold">✨ FESTIVAL CONTENT</h3>
              <div className="bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 p-4 rounded-lg text-slate-700 dark:text-slate-200">
                 {festivalContent.reel && (
                   <div style={{ marginBottom: 20 }}>
                     <h4 style={{ color: "#7C3AED", margin: "0 0 8px 0" }}>Reel Content Idea</h4>
                     <p><b className="text-slate-900 dark:text-white">Title:</b> {festivalContent.reel.title || festivalContent.reel.concept}</p>
                     <p><b className="text-slate-900 dark:text-white">Caption:</b><br/>{festivalContent.reel.caption}</p>
                     <p><b className="text-slate-900 dark:text-white">Hashtags:</b><br/>{Array.isArray(festivalContent.reel.hashtags) ? festivalContent.reel.hashtags.join(' ') : festivalContent.reel.hashtags}</p>
                   </div>
                 )}
                 {festivalContent.post && (
                   <div>
                     <h4 style={{ color: "#EC4899", margin: "0 0 8px 0" }}>Post Content Idea</h4>
                     <p><b className="text-slate-900 dark:text-white">Headline:</b> {festivalContent.post.headline || festivalContent.post.concept}</p>
                     <p><b className="text-slate-900 dark:text-white">Caption:</b><br/>{festivalContent.post.caption}</p>
                     <p><b className="text-slate-900 dark:text-white">Hashtags:</b><br/>{Array.isArray(festivalContent.post.hashtags) ? festivalContent.post.hashtags.join(' ') : festivalContent.post.hashtags}</p>
                   </div>
                 )}
                 {!festivalContent.reel && !festivalContent.post && (
                   <pre style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", margin: 0 }}>
                     {typeof festivalContent === 'string' ? festivalContent : JSON.stringify(festivalContent, null, 2)}
                   </pre>
                 )}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function FestivalsPage() {
  const [upcomingFestivals, setUpcomingFestivals] = useState<UpcomingFestival[]>([]);
  const [campaigns, setCampaigns] = useState<FestivalCampaign[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [selected, setSelected] = useState<FestivalCampaign | null>(null);
  const [generating, setGenerating] = useState<string | null>(null);
  const [actioning, setActioning] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [loading, setLoading] = useState(true);
  const [menuOpenFor, setMenuOpenFor] = useState<string | null>(null);

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await festivalService.getUpcoming();
      setUpcomingFestivals(data.upcoming_festivals);
      setCampaigns(data.campaigns);
    } catch {
      showToast("Failed to load festivals", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Poll selected campaign automatically while async Runway media generation is in progress
  useEffect(() => {
    if (!selected?.id || selected.media_status !== "generating") return;
    const timer = setInterval(async () => {
      try {
        const fresh = await festivalService.getCampaign(selected.id);
        if (fresh) {
          setSelected(fresh);
          setCampaigns((prev) => prev.map((c) => (c.id === fresh.id ? fresh : c)));
          if (fresh.media_status === "completed") {
            clearInterval(timer);
            showToast(`🎬 ${fresh.festival_name} AI video & visual ready!`);
          }
        }
      } catch {
        // Ignore transient poll errors
      }
    }, 4000);
    return () => clearInterval(timer);
  }, [selected?.id, selected?.media_status]);

  
  const handleGenerate = async (festivalName: string, type: "reel" | "post" | "all" = "all") => {
    setGenerating(festivalName);
    try {
      let campaign;
      if (type === "reel") {
        campaign = await festivalService.generateReel(festivalName);
      } else if (type === "post") {
        campaign = await festivalService.generatePost(festivalName);
      } else {
        campaign = await festivalService.generateAllContent(festivalName);
      }
      
      if (campaign) {
        let assets: FestivalAsset[] = [];
        if (Array.isArray(campaign.assets) && campaign.assets.length > 0) {
          assets = campaign.assets;
        } else if (campaign.generated_content) {
          if (campaign.generated_content.reel) {
            assets.push({
              id: "reel_1",
              type: "reel",
              platform: "instagram",
              content: {
                ...campaign.generated_content.reel,
                image_url: campaign.generated_content.reel.image_url || getFestivalImage(festivalName),
              },
            });
          }
          if (campaign.generated_content.post) {
            assets.push({
              id: "post_1",
              type: "post",
              platform: "instagram",
              content: {
                ...campaign.generated_content.post,
                image_url: campaign.generated_content.post.image_url || getFestivalImage(festivalName),
              },
            });
          }
        }

        const mappedCampaign = {
          ...campaign,
          assets: assets.length > 0 ? assets : (campaign.assets || [])
        };
        setCampaigns((prev) => [mappedCampaign, ...prev]);
        setSelected(mappedCampaign);
        showToast(`🎉 ${festivalName} content generated with AI!`);
      } else {
        showToast("AI generation failed, please try again.", "error");
      }
    } catch (err: any) {
      const status = err?.response?.status;
      const detail = err?.response?.data?.detail;
      const detailText =
        typeof detail === "string"
          ? detail
          : detail?.message || err?.message || "";
      if (
        status === 402 ||
        detailText.toLowerCase().includes("insufficient_credits") ||
        detailText.toLowerCase().includes("credit")
      ) {
        showToast(
          "Insufficient credits! Please upgrade your plan or top up credits.",
          "error"
        );
      } else {
        showToast(detailText || "Generation failed.", "error");
      }
    } finally {
      setGenerating(null);
    }
  };
;

  const handleApprove = async (campaignId: string) => {
    setActioning(true);
    try {
      const res = await festivalService.approveCampaign(campaignId);
      showToast(res.message || "Campaign scheduled!");
      setCampaigns((prev) =>
        prev.map((c) => (c.id === campaignId ? { ...c, status: "approved" } : c))
      );
      if (selected?.id === campaignId) setSelected((s) => s ? { ...s, status: "approved" } : null);
    } catch {
      showToast("Approval failed.", "error");
    } finally {
      setActioning(false);
    }
  };

  const handleDelete = async (campaignId: string) => {
    setActioning(true);
    try {
      await festivalService.deleteCampaign(campaignId);
      setCampaigns((prev) => prev.filter((c) => c.id !== campaignId));
      setSelected(null);
      showToast("Campaign deleted.");
    } catch {
      showToast("Delete failed.", "error");
    } finally {
      setActioning(false);
    }
  };

  const handleRegenerate = async (campaign: FestivalCampaign) => {
    setActioning(true);
    setGenerating(campaign.festival_name);
    try {
      const cType = (campaign as any).content_type || (
        campaign.assets?.some((a) => a.type === "reel") && campaign.assets?.some((a) => a.type === "post")
          ? "all"
          : campaign.assets?.some((a) => a.type === "reel")
            ? "reel"
            : "post"
      );
      await festivalService.deleteCampaign(campaign.id);
      setCampaigns((prev) => prev.filter((c) => c.id !== campaign.id));

      const newCampaign =
        cType === "reel"
          ? await festivalService.generateReel(campaign.festival_name)
          : cType === "post"
            ? await festivalService.generatePost(campaign.festival_name)
            : await festivalService.generateAllContent(campaign.festival_name);

      if (newCampaign) {
        setCampaigns((prev) => [newCampaign, ...prev]);
        setSelected(newCampaign);
        showToast(`🎉 ${campaign.festival_name} regenerated!`);
      } else {
        setSelected(null);
        showToast("Regeneration failed.", "error");
      }
    } catch {
      showToast("Regeneration failed.", "error");
    } finally {
      setActioning(false);
      setGenerating(null);
    }
  };

  const getCampaignForFestival = (name: string, date: string) =>
    campaigns.find((c) => c.festival_name === name && c.festival_date === date) ?? null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0f0f1a] px-6 py-7 transition-colors">
      {/* Toast */}
      {toast && (
        <div
          style={{
            position: "fixed",
            top: 20,
            right: 20,
            zIndex: 9999,
            padding: "12px 20px",
            borderRadius: 10,
            background: toast.type === "success" ? "#22C55E" : "#EF4444",
            color: "#fff",
            fontWeight: 600,
            fontSize: 14,
            boxShadow: "0 8px 30px rgba(0,0,0,0.4)",
          }}
        >
          {toast.msg}
        </div>
      )}

      {/* Modal */}
      {selected && (
        <CampaignModal
          campaign={selected}
          onClose={() => setSelected(null)}
          onApprove={handleApprove}
          onDelete={handleDelete}
          onRegenerate={handleRegenerate}
          onUpdateCampaign={(updated) => {
            setSelected(updated);
            setCampaigns((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
          }}
          onNotify={showToast}
          loading={actioning}
        />
      )}

      {/* Hero */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="m-0 text-[28px] font-normal text-slate-900 dark:text-white">
            🎉 Indian Festival Engine
          </h1>
          <p className="text-slate-500 dark:text-[#888] mt-1.5 mb-0 text-sm">
            AI detects upcoming festivals and generates complete 10-day marketing campaigns for your business.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setHistoryOpen(true)}
          className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-full bg-white dark:bg-white/10 hover:bg-purple-50 dark:hover:bg-white/15 border border-purple-200/80 dark:border-purple-500/30 text-xs sm:text-sm font-medium text-slate-800 dark:text-white shadow-xs transition-all cursor-pointer shrink-0"
        >
          <History className="w-4 h-4 !text-[#7d36fa] dark:!text-purple-400" />
          <span>History{campaigns.length > 0 ? ` (${campaigns.length})` : ""}</span>
        </button>
      </div>

      {/* History Modal (Your Festival Campaigns) */}
      {historyOpen && (
        <div
          onClick={() => setHistoryOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[80vh] flex flex-col rounded-2xl bg-white dark:bg-[#0e1526] border border-slate-200 dark:border-white/15 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-300">
                  <History className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    Your Festival Campaigns
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Click any campaign to view, edit, or publish
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                aria-label="Close history"
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-2.5">
              {campaigns.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  No festival campaigns generated yet.
                </div>
              ) : (
                campaigns.map((c, i) => (
                  <div
                    key={c.id + "-" + i}
                    onClick={() => {
                      setHistoryOpen(false);
                      setSelected(c);
                    }}
                    className="bg-slate-50/70 dark:bg-white/5 hover:bg-purple-50 dark:hover:bg-[#7C3AED]/15 border border-slate-200 dark:border-white/10 rounded-[14px] px-[18px] py-3.5 flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ fontSize: 24 }}>{c.festival_emoji || "🎉"}</span>
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white text-[15px]">
                          {c.festival_name}
                        </div>
                        <div className="text-slate-500 dark:text-[#888] text-xs">
                          {c.assets?.length || 0} assets · {c.festival_date}
                        </div>
                      </div>
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        padding: "4px 10px",
                        borderRadius: 20,
                        background:
                          c.status === "approved"
                            ? "rgba(34,197,94,0.15)"
                            : "rgba(249,115,22,0.15)",
                        color: c.status === "approved" ? "#22C55E" : "#F97316",
                        border: `1px solid ${c.status === "approved" ? "#22C55E44" : "#F9731644"}`,
                      }}
                    >
                      {c.status === "approved" ? "✅ Approved" : "📝 Draft"}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <DashboardSkeleton route="/festivals" />
      ) : (
        <>
          {/* Upcoming festivals grid */}
          <h2 className="text-slate-900 dark:text-white text-base font-bold mb-3.5">
            📅 Upcoming Festivals
          </h2>
          {upcomingFestivals.length === 0 ? (
            <div
              style={{
                background: "rgba(255,255,255,0.04)",
                borderRadius: 14,
                padding: "28px",
                textAlign: "center",
                color: "#666",
                marginBottom: 32,
              }}
            >
              No major Indian festivals found for this year. Check back soon!
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))",
                gap: 14,
                marginBottom: 36,
              }}
            >
              {upcomingFestivals.map((f, i) => {
                const existing = getCampaignForFestival(f.name, f.date);
                const isGenerating = generating === f.name;
                
                const bgImageUrl = getFestivalImage(f.name);

                return (
                  <div
                    key={f.name + f.date + "-" + i}
                    className="aspect-[16/9] sm:aspect-auto sm:min-h-[180px]"
                    style={{
                      position: "relative",
                      backgroundColor: "#1a1a2e", // fallback color
                      borderRadius: 16,
                      padding: "10px 12px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "flex-end",
                      gap: 6,
                      overflow: "hidden",
                      border: existing ? "2px solid #7C3AED" : "1px solid rgba(255,255,255,0.08)",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                    }}
                  >
                    {/* Background Image using img tag instead of CSS background to ensure it loads */}
                    <img 
                      src={bgImageUrl} 
                      alt={f.name}
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        objectPosition: "center",
                        zIndex: 0,
                        opacity: 0.8
                      }}
                    />

                    <div style={{
                      position: "absolute",
                      inset: 0,
                      background: "linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.5) 60%, rgba(0,0,0,0.1) 100%)",
                      zIndex: 1
                    }} />
                    
                    <div style={{ position: "relative", zIndex: 2 }}>
                      <div style={{ fontWeight: 800, color: "#fff", fontSize: 18, textShadow: "0 2px 4px rgba(0,0,0,0.8)" }}>
                        {f.name}
                      </div>
                      <div style={{ fontSize: 12, color: "#ccc", fontWeight: 500, marginBottom: 12, textShadow: "0 1px 3px rgba(0,0,0,0.8)" }}>
                        {f.date} · {f.days_left === 0 ? "🔴 Today!" : `${f.days_left} days away`}
                      </div>
                      {existing ? (
                        <button
                          onClick={() => setSelected(existing)}
                          style={{
                            width: "100%",
                            padding: "8px",
                            background: "linear-gradient(135deg, #7c3aed, #9333ea)",
                            border: "none",
                            borderRadius: 8,
                            color: "#fff",
                            fontWeight: 600,
                            fontSize: 12,
                            cursor: "pointer",
                            transition: "all 0.2s"
                          }}
                        >
                          {existing.status === "approved" ? "✅ Approved" : "📋 View Content"}
                        </button>
                      ) : (
                        <div style={{ position: "relative" }}>
                          <button
                            onClick={() => setMenuOpenFor(menuOpenFor === f.name ? null : f.name)}
                            disabled={isGenerating}
                            style={{
                              width: "100%",
                              padding: "8px",
                              background: isGenerating
                                ? "rgba(255,255,255,0.2)"
                                : "linear-gradient(135deg, #7c3aed, #ec4899)",
                              border: "none",
                              borderRadius: 8,
                              color: "#fff",
                              fontWeight: 600,
                              fontSize: 12,
                              cursor: isGenerating ? "not-allowed" : "pointer",
                              transition: "all 0.2s"
                            }}
                          >
                            {isGenerating ? "✨ Generating..." : "✨ Generate Content"}
                          </button>
                          
                          {menuOpenFor === f.name && !isGenerating && (
                            <div className="absolute bottom-full left-0 right-0 mb-2 bg-white dark:bg-[#1a1a2e] border border-slate-200 dark:border-white/10 rounded-lg overflow-hidden shadow-xl z-10">
                              <button
                                onClick={() => { handleGenerate(f.name, "reel"); setMenuOpenFor(null); }}
                                className="w-full p-2.5 bg-transparent hover:bg-purple-50 dark:hover:bg-white/10 border-0 border-b border-slate-100 dark:border-white/5 text-slate-800 dark:text-white text-left cursor-pointer text-[13px] font-medium transition-colors"
                              >
                                🎬 Generate Reel
                              </button>
                              <button
                                onClick={() => { handleGenerate(f.name, "post"); setMenuOpenFor(null); }}
                                className="w-full p-2.5 bg-transparent hover:bg-purple-50 dark:hover:bg-white/10 border-0 border-b border-slate-100 dark:border-white/5 text-slate-800 dark:text-white text-left cursor-pointer text-[13px] font-medium transition-colors"
                              >
                                📱 Generate Post
                              </button>
                              <button
                                onClick={() => { handleGenerate(f.name, "all"); setMenuOpenFor(null); }}
                                className="w-full p-2.5 bg-transparent hover:bg-purple-50 dark:hover:bg-white/10 border-0 text-slate-800 dark:text-white text-left cursor-pointer text-[13px] font-medium transition-colors"
                              >
                                ✨ Generate All Content
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
