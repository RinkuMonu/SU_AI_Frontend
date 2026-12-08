"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  BarChart3,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Film,
  FolderGit2,
  Globe,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import influencerService, {
  InfluencerDashboardData,
  InfluencerProfile,
} from "@/services/influencer.service";
import { useAuth } from "@/components/auth/AuthProvider";
import { generatePortfolioPdf } from "@/lib/portfolio-pdf";

interface PortfolioItem {
  id: string;
  title: string;
  description?: string;
  caption?: string;
  category?: string;
  platform?: string;
  type?: string;
  media_type?: string;
  url?: string;
  media_url?: string;
  image_url?: string | null;
  video_url?: string | null;
  thumbnail_url?: string | null;
  created_at?: string;
}

const resolveMediaUrl = (url?: string | null) => {
  if (!url || typeof url !== "string" || url === "null" || url === "undefined") {
    return "";
  }
  const trimmed = url.trim();
  if (
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  ) {
    return trimmed;
  }
  const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
  const cleanBase = backendUrl.replace(/\/+$/, "");
  return `${cleanBase}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
};

const isVideoMedia = (item: PortfolioItem) => {
  const t = String(item.media_type || item.type || "").toLowerCase();
  const u = String(item.video_url || item.url || item.media_url || "").toLowerCase();
  return t === "video" || /\.(mp4|mov|webm)(\?|$)/i.test(u);
};

const formatCompact = (num?: number | null) => {
  if (!num || num <= 0) return "0";
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
};

const PLATFORM_OPTIONS = ["Instagram", "YouTube", "Facebook", "LinkedIn", "Website", "Other"];
const MEDIA_TYPE_OPTIONS = [
  { value: "image", label: "Image" },
  { value: "video", label: "Video" },
  { value: "reel", label: "Reel / Short" },
  { value: "post", label: "Post / Case Study" },
];

export default function InfluencerPortfolioPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<InfluencerProfile | null>(null);
  const [dashboard, setDashboard] = useState<InfluencerDashboardData | null>(null);
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  // Add / Edit Portfolio Item Modal
  const [sampleModalOpen, setSampleModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PortfolioItem | null>(null);
  const [sampleTitle, setSampleTitle] = useState("");
  const [sampleDescription, setSampleDescription] = useState("");
  const [sampleCategory, setSampleCategory] = useState("");
  const [samplePlatform, setSamplePlatform] = useState("Instagram");
  const [sampleMediaType, setSampleMediaType] = useState("image");
  const [sampleUrl, setSampleUrl] = useState("");
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [savingSample, setSavingSample] = useState(false);
  const [sampleError, setSampleError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Edit Profile & Social Links Modal
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [editFullName, setEditFullName] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editNichesText, setEditNichesText] = useState("");
  const [editInstagram, setEditInstagram] = useState("");
  const [editYoutube, setEditYoutube] = useState("");
  const [editFacebook, setEditFacebook] = useState("");
  const [editLinkedin, setEditLinkedin] = useState("");
  const [editWebsite, setEditWebsite] = useState("");

  const loadPortfolioData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [profRes, portRes, dashRes] = await Promise.allSettled([
        influencerService.getMyProfile(),
        influencerService.getMyPortfolio(),
        influencerService.getDashboard(),
      ]);

      if (profRes.status === "fulfilled" && profRes.value?.data) {
        setProfile(profRes.value.data);
        if (
          portRes.status !== "fulfilled" &&
          Array.isArray(profRes.value.data.portfolio)
        ) {
          setItems(profRes.value.data.portfolio);
        }
      } else if (profRes.status === "rejected") {
        setError("Unable to load your creator profile.");
      }

      if (portRes.status === "fulfilled") {
        setItems(portRes.value.items || []);
      }
      if (dashRes.status === "fulfilled" && dashRes.value?.data) {
        setDashboard(dashRes.value.data);
      }
    } catch {
      setError("Failed to load portfolio data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPortfolioData();
  }, [loadPortfolioData]);

  const fullName =
    profile?.full_name || profile?.fullName || user?.name || "Creator Profile";
  const username = (profile?.username || "").replace(/^@/, "");
  const location = profile?.location || "";
  const bio = profile?.bio || "";
  const avatarUrl = resolveMediaUrl(profile?.profile_image);
  const niches: string[] = Array.isArray(profile?.niches) && profile.niches.length > 0
    ? profile.niches
    : profile?.category
      ? [profile.category]
      : [];

  const rawVerStatus = String(
    (profile as any)?.verification_status ||
    dashboard?.profile?.verification_status ||
    ((profile as any)?.is_verified ? "VERIFIED" : "UNVERIFIED")
  ).toUpperCase();
  const isVerified = rawVerStatus === "VERIFIED";

  const completionPct =
    (profile as any)?.completion_percentage ??
    (dashboard?.profile as any)?.completion_percentage ??
    0;

  const followers =
    profile?.follower_count ??
    (dashboard as any)?.performance?.total_followers ??
    0;
  const engagement =
    profile?.engagement_rate ??
    (dashboard as any)?.performance?.engagement_rate ??
    0;
  const completedCollabs =
    (dashboard as any)?.statistics?.completed_collaborations ?? 0;

  const socialAccounts = (profile?.social_accounts || {}) as Record<
    string,
    { url?: string; handle?: string; username?: string } | undefined
  >;
  const socialLinks = [
    {
      label: "Instagram",
      url: profile?.instagram_url || socialAccounts?.instagram?.url || "",
    },
    {
      label: "YouTube",
      url: profile?.youtube_url || socialAccounts?.youtube?.url || "",
    },
    {
      label: "Facebook",
      url: profile?.facebook_url || socialAccounts?.facebook?.url || "",
    },
    {
      label: "LinkedIn",
      url: profile?.linkedin_url || socialAccounts?.linkedin?.url || "",
    },
    {
      label: "Website",
      url: (profile as any)?.website_url || "",
    },
  ].filter((s) => Boolean(s.url && s.url.trim()));

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadPortfolio = async () => {
    setDownloading(true);
    try {
      await generatePortfolioPdf({
        fullName,
        username: username || "creator",
        location: location || "India",
        category: niches[0] || "Creator",
        statCards: [
          { label: "Total Followers", value: formatCompact(followers), growth: followers > 0 ? "Connected" : "Not connected" },
          { label: "Engagement Rate", value: engagement ? `${engagement}%` : "N/A", growth: "Verified metrics" },
          { label: "Work Samples", value: String(items.length), growth: "Portfolio items" },
          { label: "Completed Deals", value: String(completedCollabs), growth: "Collaborations" },
        ],
        recentPosts: items.slice(0, 6).map((it) => ({
          title: it.title,
          likes: it.platform || "Portfolio",
          comments: it.media_type || it.type || "post",
        })),
        skills: niches,
        achievements: [],
      });
    } catch (err) {
      console.error("Failed to generate portfolio PDF:", err);
    } finally {
      setDownloading(false);
    }
  };

  const openAddModal = () => {
    setEditingItem(null);
    setSampleTitle("");
    setSampleDescription("");
    setSampleCategory(niches[0] || "");
    setSamplePlatform("Instagram");
    setSampleMediaType("image");
    setSampleUrl("");
    setSampleError(null);
    setSampleModalOpen(true);
  };

  const openEditModal = (item: PortfolioItem) => {
    setEditingItem(item);
    setSampleTitle(item.title || "");
    setSampleDescription(item.description || item.caption || "");
    setSampleCategory(item.category || "");
    setSamplePlatform(item.platform || "Instagram");
    setSampleMediaType(item.media_type || item.type || "image");
    setSampleUrl(item.url || item.media_url || item.image_url || item.video_url || "");
    setSampleError(null);
    setSampleModalOpen(true);
  };

  const handleMediaFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMedia(true);
    setSampleError(null);
    try {
      const res = await influencerService.uploadPortfolioMedia(file);
      if (res.success && (res.url || res.media_url)) {
        setSampleUrl(res.url || res.media_url);
        setSampleMediaType(res.media_type || "image");
        if (!sampleTitle.trim()) {
          setSampleTitle(file.name.replace(/\.[^.]+$/, ""));
        }
      }
    } catch (err: any) {
      setSampleError(err?.response?.data?.detail || "Failed to upload media file.");
    } finally {
      setUploadingMedia(false);
      e.target.value = "";
    }
  };

  const handleSaveSample = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sampleTitle.trim() && !sampleUrl.trim()) {
      setSampleError("Please provide a title or upload/link media.");
      return;
    }
    setSavingSample(true);
    setSampleError(null);
    try {
      const payload = {
        title: sampleTitle.trim() || "Work Sample",
        description: sampleDescription.trim(),
        caption: sampleDescription.trim(),
        category: sampleCategory.trim(),
        platform: samplePlatform,
        media_type: sampleMediaType,
        type: sampleMediaType,
        url: sampleUrl.trim(),
        media_url: sampleUrl.trim(),
      };
      if (editingItem) {
        const res = await influencerService.updatePortfolioItem(editingItem.id, payload);
        if (res?.item) {
          setItems((prev) => prev.map((it) => (it.id === editingItem.id ? res.item : it)));
        }
      } else {
        const res = await influencerService.addPortfolioItem(payload);
        if (res?.item) {
          setItems((prev) => [...prev, res.item]);
        }
      }
      setSampleModalOpen(false);
      await loadPortfolioData();
    } catch (err: any) {
      setSampleError(err?.response?.data?.detail || "Could not save portfolio sample.");
    } finally {
      setSavingSample(false);
    }
  };

  const handleDeleteSample = async (itemId: string) => {
    setDeletingId(itemId);
    setError(null);
    try {
      await influencerService.deletePortfolioItem(itemId);
      setItems((prev) => prev.filter((it) => it.id !== itemId));
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Failed to delete portfolio item.");
    } finally {
      setDeletingId(null);
    }
  };

  const openProfileEditor = () => {
    setEditFullName(profile?.full_name || profile?.fullName || user?.name || "");
    setEditBio(profile?.bio || "");
    setEditLocation(profile?.location || "");
    setEditNichesText(niches.join(", "));
    setEditInstagram(profile?.instagram_url || socialAccounts?.instagram?.url || "");
    setEditYoutube(profile?.youtube_url || socialAccounts?.youtube?.url || "");
    setEditFacebook(profile?.facebook_url || socialAccounts?.facebook?.url || "");
    setEditLinkedin(profile?.linkedin_url || socialAccounts?.linkedin?.url || "");
    setEditWebsite((profile as any)?.website_url || "");
    setProfileError(null);
    setProfileModalOpen(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileError(null);
    try {
      const parsedNiches = editNichesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      await influencerService.updateMyProfile({
        full_name: editFullName.trim(),
        bio: editBio.trim(),
        location: editLocation.trim(),
        niches: parsedNiches,
        category: parsedNiches[0] || "",
        instagram_url: editInstagram.trim(),
        youtube_url: editYoutube.trim(),
        facebook_url: editFacebook.trim(),
        linkedin_url: editLinkedin.trim(),
        website_url: editWebsite.trim(),
      } as any);
      setProfileModalOpen(false);
      await loadPortfolioData();
    } catch (err: any) {
      setProfileError(err?.response?.data?.detail || "Failed to update profile details.");
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="w-full overflow-x-clip bg-[#080914] text-white p-3 sm:p-6 lg:p-8 pb-12">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/influencer/dashboard"
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition"
            >
              <ArrowLeft className="w-4 h-4" /> Dashboard
            </Link>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                Creator Portfolio
              </h1>
              <p className="text-xs text-slate-400">
                Manage your public showcase visible to businesses in Discover Creators.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-slate-200 hover:bg-white/10 transition"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy Link"}
            </button>
            <button
              onClick={handleDownloadPortfolio}
              disabled={downloading || loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-slate-200 hover:bg-white/10 transition disabled:opacity-50"
            >
              {downloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              Download PDF
            </button>
            <button
              onClick={openProfileEditor}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-slate-200 hover:bg-white/10 transition"
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit Profile &amp; Links
            </button>
            <button
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-xs font-semibold text-white shadow-lg shadow-purple-500/25 hover:opacity-95 transition"
            >
              <Plus className="w-4 h-4" /> Add Work Sample
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-xs text-rose-200 flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => void loadPortfolioData()} className="underline font-semibold ml-3">
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl bg-[#0e101c] border border-white/10 p-16 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#be32ff]" />
            <p className="text-sm text-slate-400">Loading your creator portfolio...</p>
          </div>
        ) : (
          <>
            {/* Creator Hero Card */}
            <div className="rounded-2xl bg-gradient-to-br from-[#16132b] via-[#0e101c] to-[#0a0b14] border border-white/10 p-6 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 rounded-2xl bg-white/10 border border-[#be32ff]/40 overflow-hidden flex items-center justify-center shrink-0">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt={fullName} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl font-bold text-[#d877ff]">
                        {fullName.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-bold text-white">{fullName}</h2>
                      {isVerified ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          <ShieldCheck className="w-3.5 h-3.5" /> Verified
                        </span>
                      ) : rawVerStatus === "PENDING_REVIEW" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                          <Sparkles className="w-3.5 h-3.5" /> Pending Review
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/5 text-slate-300 border border-white/15">
                          <ShieldAlert className="w-3.5 h-3.5" /> Unverified
                        </span>
                      )}
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#be32ff]/15 text-[#e5a8ff] border border-[#be32ff]/30">
                        Profile {completionPct}% Complete
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      {username && <span>@{username}</span>}
                      {location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#ec4899]" /> {location}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
                      {bio || "Add a creator bio so brands know your content style, audience, and collaboration focus."}
                    </p>
                  </div>
                </div>

                {/* Real Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-2 gap-3 shrink-0">
                  <div className="px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10">
                    <div className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Users className="w-3 h-3 text-[#be32ff]" /> Followers
                    </div>
                    <div className="text-base font-bold text-white mt-0.5">
                      {followers > 0 ? formatCompact(followers) : "Not connected"}
                    </div>
                  </div>
                  <div className="px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10">
                    <div className="text-[11px] text-slate-400 flex items-center gap-1">
                      <BarChart3 className="w-3 h-3 text-emerald-400" /> Engagement
                    </div>
                    <div className="text-base font-bold text-white mt-0.5">
                      {engagement > 0 ? `${engagement}%` : "N/A"}
                    </div>
                  </div>
                  <div className="px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10">
                    <div className="text-[11px] text-slate-400 flex items-center gap-1">
                      <FolderGit2 className="w-3 h-3 text-[#ec4899]" /> Samples
                    </div>
                    <div className="text-base font-bold text-white mt-0.5">{items.length}</div>
                  </div>
                  <div className="px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10">
                    <div className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Award className="w-3 h-3 text-amber-400" /> Completed
                    </div>
                    <div className="text-base font-bold text-white mt-0.5">{completedCollabs}</div>
                  </div>
                </div>
              </div>

              {/* Categories & Social Links */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-white/10">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] uppercase tracking-wider text-slate-400 mr-1">
                    Categories:
                  </span>
                  {niches.length > 0 ? (
                    niches.map((n) => (
                      <span
                        key={n}
                        className="text-xs px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-slate-200"
                      >
                        {n}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">No categories added yet</span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {socialLinks.length > 0 ? (
                    socialLinks.map((s) => (
                      <a
                        key={s.label}
                        href={s.url.startsWith("http") ? s.url : `https://${s.url}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-[#be32ff]/10 border border-[#be32ff]/30 text-[#e7b5ff] hover:bg-[#be32ff]/20 transition"
                      >
                        <Globe className="w-3 h-3" /> {s.label} <ArrowUpRight className="w-3 h-3" />
                      </a>
                    ))
                  ) : (
                    <button
                      onClick={openProfileEditor}
                      className="text-xs text-[#d877ff] hover:underline"
                    >
                      + Add social links
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Portfolio Work Samples Grid */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <FolderGit2 className="w-5 h-5 text-[#ec4899]" />
                  Work Samples &amp; Media ({items.length})
                </h3>
              </div>

              {items.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-[#0e101c] p-12 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#be32ff]/15 border border-[#be32ff]/30 flex items-center justify-center mx-auto">
                    <ImageIcon className="w-6 h-6 text-[#d877ff]" />
                  </div>
                  <h4 className="text-base font-semibold text-white">
                    Your portfolio is empty
                  </h4>
                  <p className="text-xs text-slate-400 max-w-md mx-auto">
                    Upload images, videos, reels, or post links to showcase your best brand work to businesses in Discover Creators.
                  </p>
                  <button
                    onClick={openAddModal}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-xs font-semibold text-white"
                  >
                    <Plus className="w-4 h-4" /> Add Your First Work Sample
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {items.map((item) => {
                    const mediaSrc = resolveMediaUrl(
                      item.video_url || item.image_url || item.media_url || item.url || item.thumbnail_url
                    );
                    const isVideo = isVideoMedia(item);
                    const externalHref = resolveMediaUrl(item.url || item.media_url);

                    return (
                      <div
                        key={item.id}
                        className="rounded-2xl bg-[#0e101c] border border-white/10 overflow-hidden flex flex-col justify-between hover:border-[#be32ff]/40 transition"
                      >
                        <div>
                          <div className="h-48 w-full bg-[#070811] relative overflow-hidden flex items-center justify-center">
                            {mediaSrc && isVideo ? (
                              <video
                                src={mediaSrc}
                                controls
                                preload="metadata"
                                className="w-full h-full object-cover"
                              />
                            ) : mediaSrc && (item.media_type === "image" || item.type === "image" || /\.(png|jpe?g|webp|gif)(\?|$)/i.test(mediaSrc) || item.thumbnail_url) ? (
                              <img
                                src={resolveMediaUrl(item.thumbnail_url) || mediaSrc}
                                alt={item.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="flex flex-col items-center gap-2 text-slate-500">
                                {isVideo ? <Film className="w-8 h-8" /> : <ImageIcon className="w-8 h-8" />}
                                <span className="text-[11px] uppercase tracking-wider">
                                  {item.media_type || item.type || "Sample"}
                                </span>
                              </div>
                            )}

                            <div className="absolute top-3 left-3 flex items-center gap-1.5">
                              {item.platform && (
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-black/70 text-white border border-white/15">
                                  {item.platform}
                                </span>
                              )}
                              {item.category && (
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#be32ff]/80 text-white">
                                  {item.category}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="p-4 space-y-2">
                            <h4 className="text-sm font-bold text-white line-clamp-1">
                              {item.title}
                            </h4>
                            {(item.description || item.caption) && (
                              <p className="text-xs text-slate-400 line-clamp-2">
                                {item.description || item.caption}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between gap-2">
                          {externalHref ? (
                            <a
                              href={externalHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-[#d877ff] hover:underline"
                            >
                              Open <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <span className="text-[11px] text-slate-500">Saved sample</span>
                          )}

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openEditModal(item)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
                            >
                              <Edit3 className="w-3 h-3" /> Edit
                            </button>
                            <button
                              onClick={() => void handleDeleteSample(item.id)}
                              disabled={deletingId === item.id}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-xs text-rose-300 transition disabled:opacity-50"
                            >
                              {deletingId === item.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Trash2 className="w-3 h-3" />
                              )}
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Portfolio Sample Modal */}
      {sampleModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#0e101c] border border-white/15 p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">
                {editingItem ? "Edit Work Sample" : "Add Work Sample"}
              </h3>
              <button
                onClick={() => setSampleModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {sampleError && (
              <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-xs text-rose-200">
                {sampleError}
              </div>
            )}

            <form onSubmit={handleSaveSample} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Upload Image or Video (PNG, JPG, WEBP, MP4, MOV, WEBM)
                </label>
                <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-[#be32ff]/40 bg-[#be32ff]/5 hover:bg-[#be32ff]/10 cursor-pointer text-xs text-slate-200 transition">
                  {uploadingMedia ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#d877ff]" /> Uploading media...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 text-[#d877ff]" /> Choose Image or Video File
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/quicktime,video/webm"
                    onChange={handleMediaFileChange}
                    className="hidden"
                    disabled={uploadingMedia}
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  value={sampleTitle}
                  onChange={(e) => setSampleTitle(e.target.value)}
                  placeholder="e.g. Summer Skincare Launch Reel"
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#be32ff]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Media Type
                  </label>
                  <select
                    value={sampleMediaType}
                    onChange={(e) => setSampleMediaType(e.target.value)}
                    className="w-full rounded-xl bg-[#141625] border border-white/10 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#be32ff]"
                  >
                    {MEDIA_TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Platform
                  </label>
                  <select
                    value={samplePlatform}
                    onChange={(e) => setSamplePlatform(e.target.value)}
                    className="w-full rounded-xl bg-[#141625] border border-white/10 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#be32ff]"
                  >
                    {PLATFORM_OPTIONS.map((plat) => (
                      <option key={plat} value={plat}>
                        {plat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Category / Niche
                </label>
                <input
                  type="text"
                  value={sampleCategory}
                  onChange={(e) => setSampleCategory(e.target.value)}
                  placeholder="e.g. Beauty & Skincare"
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#be32ff]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Media or Post URL
                </label>
                <input
                  type="text"
                  value={sampleUrl}
                  onChange={(e) => setSampleUrl(e.target.value)}
                  placeholder="https://... or uploaded file path"
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#be32ff]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Description / Results
                </label>
                <textarea
                  rows={3}
                  value={sampleDescription}
                  onChange={(e) => setSampleDescription(e.target.value)}
                  placeholder="Describe deliverables, campaign objective, or audience response..."
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#be32ff]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSampleModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingSample || uploadingMedia}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-xs font-semibold text-white disabled:opacity-50"
                >
                  {savingSample && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {editingItem ? "Save Changes" : "Add Sample"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Profile & Social Links Modal */}
      {profileModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#0e101c] border border-white/15 p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Edit Profile &amp; Social Links</h3>
              <button
                onClick={() => setProfileModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {profileError && (
              <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-xs text-rose-200">
                {profileError}
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={editFullName}
                    onChange={(e) => setEditFullName(e.target.value)}
                    className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#be32ff]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Location</label>
                  <input
                    type="text"
                    value={editLocation}
                    onChange={(e) => setEditLocation(e.target.value)}
                    placeholder="City, Country"
                    className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#be32ff]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Bio</label>
                <textarea
                  rows={3}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#be32ff]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Categories / Niches (comma-separated)
                </label>
                <input
                  type="text"
                  value={editNichesText}
                  onChange={(e) => setEditNichesText(e.target.value)}
                  placeholder="Fashion & Lifestyle, Beauty & Skincare"
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#be32ff]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Instagram URL</label>
                  <input
                    type="text"
                    value={editInstagram}
                    onChange={(e) => setEditInstagram(e.target.value)}
                    placeholder="https://instagram.com/..."
                    className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#be32ff]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">YouTube URL</label>
                  <input
                    type="text"
                    value={editYoutube}
                    onChange={(e) => setEditYoutube(e.target.value)}
                    placeholder="https://youtube.com/..."
                    className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#be32ff]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Facebook URL</label>
                  <input
                    type="text"
                    value={editFacebook}
                    onChange={(e) => setEditFacebook(e.target.value)}
                    placeholder="https://facebook.com/..."
                    className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#be32ff]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">LinkedIn URL</label>
                  <input
                    type="text"
                    value={editLinkedin}
                    onChange={(e) => setEditLinkedin(e.target.value)}
                    placeholder="https://linkedin.com/in/..."
                    className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#be32ff]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Website URL</label>
                <input
                  type="text"
                  value={editWebsite}
                  onChange={(e) => setEditWebsite(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#be32ff]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-xs font-semibold text-white disabled:opacity-50"
                >
                  {savingProfile && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
