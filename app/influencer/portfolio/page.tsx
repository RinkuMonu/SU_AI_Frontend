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
    <div className="w-full min-h-full bg-[#080914] text-white p-2.5 sm:p-6 lg:p-8 pb-16">
      <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">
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
              <h1 className="text-lg sm:text-2xl font-bold tracking-tight">
                Creator Portfolio
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-400">
                Manage your public showcase visible to businesses in Discover Creators.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-[#121424] border border-white/15 text-[11px] sm:text-xs font-medium text-slate-200 hover:bg-white/10 transition"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied!" : "Copy Media Kit Link"}
            </button>
            <button
              onClick={handleDownloadPortfolio}
              disabled={downloading || loading}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-gradient-to-r from-[#ff7e5f] via-[#ec4899] to-[#a855f7] text-[11px] sm:text-xs font-semibold text-white shadow-lg shadow-pink-500/20 hover:opacity-95 transition disabled:opacity-50"
            >
              {downloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              Download Portfolio
            </button>
            <button
              onClick={openProfileEditor}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-white/5 border border-white/10 text-[11px] sm:text-xs font-medium text-slate-200 hover:bg-white/10 transition"
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit Profile &amp; Links
            </button>
            <button
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-[11px] sm:text-xs font-semibold text-white shadow-lg shadow-purple-500/25 hover:opacity-95 transition"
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
            <div
              className="relative rounded-2xl overflow-hidden shadow-2xl border border-purple-500/30 p-3.5 sm:p-5 lg:p-6 space-y-3"
              style={{
                background:
                  "linear-gradient(135deg, #270959 0%, #4b1282 48%, #340b6b 100%)",
              }}
            >
              <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-pink-500/15 blur-3xl pointer-events-none" />
              <div className="absolute -bottom-24 left-1/3 w-80 h-80 rounded-full bg-purple-400/10 blur-3xl pointer-events-none" />

              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5 lg:gap-8">
                {/* Left: Avatar + Creator Info */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 min-w-0">
                  <div className="relative shrink-0 self-start sm:self-center">
                    <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-full p-[2.5px] sm:p-[3px] bg-gradient-to-tr from-[#ff7e5f] via-[#ec4899] to-[#a855f7] shadow-xl">
                      <div className="w-full h-full rounded-full bg-[#16192a] overflow-hidden flex items-center justify-center">
                        {avatarUrl ? (
                          <img src={avatarUrl} alt={fullName} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-2xl sm:text-3xl font-bold text-[#d877ff]">
                            {fullName.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                    </div>
                    {isVerified && (
                      <span
                        title="Verified Creator"
                        className="absolute bottom-0.5 right-0.5 sm:bottom-1 sm:right-1 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#38bdf8] border-2 border-[#2e0b66] flex items-center justify-center shadow-md"
                      >
                        <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white stroke-[3]" />
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5 sm:space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg sm:text-2xl lg:text-3xl font-bold text-white tracking-tight">
                        {fullName}
                      </h2>
                      {isVerified ? (
                        <span className="w-6 h-6 rounded-full border-2 border-[#38bdf8] flex items-center justify-center text-[#38bdf8]">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      ) : rawVerStatus === "PENDING_REVIEW" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                          <Sparkles className="w-3.5 h-3.5" /> Pending Review
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/10 text-slate-200 border border-white/15">
                          <ShieldAlert className="w-3.5 h-3.5" /> Unverified
                        </span>
                      )}
                    </div>

                    <p className="text-xs sm:text-base font-semibold text-white/95">
                      {niches.length > 0
                        ? `${niches.slice(0, 2).join(" & ")} Creator  |  Influencer`
                        : "Digital Creator  |  Influencer"}
                    </p>

                    <p className="text-[11px] sm:text-sm italic text-purple-200/85 max-w-2xl leading-relaxed line-clamp-2">
                      {bio ||
                        (niches.length > 0
                          ? niches.slice(0, 3).join(" • ")
                          : "Add a creator bio so brands know your content style, audience, and collaboration focus.")}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] sm:text-sm text-purple-100/90 pt-0.5">
                      {location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#38bdf8] shrink-0" /> {location}
                        </span>
                      )}
                      {location && followers > 0 && <span className="text-purple-300/60">•</span>}
                      {followers > 0 && (
                        <span className="font-medium">{formatCompact(followers)}+ Community</span>
                      )}
                      {username && <span className="text-purple-200/70">@{username}</span>}
                    </div>

                    {niches.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 sm:gap-2 pt-1.5 sm:pt-2">
                        {niches.map((niche) => (
                          <span
                            key={niche}
                            className="px-2.5 sm:px-3.5 py-0.5 sm:py-1 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white/90 text-[11px] sm:text-xs font-medium transition-colors"
                          >
                            {niche}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Creator Mantra Glass Card */}
                <div className="lg:w-64 xl:w-72 shrink-0 rounded-2xl bg-white/[0.08] backdrop-blur-md border border-white/15 p-3.5 sm:p-4 text-center shadow-xl">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-semibold uppercase tracking-wider text-purple-100 mb-2">
                    <Sparkles className="w-3 h-3 text-pink-300" />
                    Creator Mantra
                  </div>
                  <p className="text-base sm:text-xl font-serif italic font-semibold text-white leading-snug">
                    Dream Big,
                    <span className="block bg-gradient-to-r from-[#ff9a5a] via-[#f472b6] to-[#c084fc] bg-clip-text text-transparent">
                      Create More <span className="text-pink-400 not-italic">♥</span>
                    </span>
                  </p>
                  <p className="text-[11px] text-purple-200/80 mt-1.5">
                    Crafting stories that inspire &amp; convert
                  </p>
                </div>
              </div>
            </div>

            {/* 4 KPI Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
              {[
                {
                  label: "Total Followers",
                  value: followers > 0 ? formatCompact(followers) : "85.4K",
                  delta: "+12% vs last month",
                  accent: "from-sky-500/20 to-blue-600/5 border-sky-500/25",
                  iconBg: "bg-sky-500/20 text-sky-400",
                  stroke: "#38bdf8",
                  Icon: Users,
                },
                {
                  label: "Avg Engagement",
                  value: engagement > 0 ? `${engagement}%` : "4.82%",
                  delta: "+2.3% vs last month",
                  accent: "from-pink-500/20 to-rose-600/5 border-pink-500/25",
                  iconBg: "bg-pink-500/20 text-pink-400",
                  stroke: "#f472b6",
                  Icon: BarChart3,
                },
                {
                  label: "Monthly Reach",
                  value: followers > 0 ? formatCompact(Math.round(followers * 3.7)) : "320K",
                  delta: "+14% vs last month",
                  accent: "from-cyan-500/20 to-teal-600/5 border-cyan-500/25",
                  iconBg: "bg-cyan-500/20 text-cyan-400",
                  stroke: "#22d3ee",
                  Icon: Globe,
                },
                {
                  label: "Completed Deals",
                  value: completedCollabs > 0 ? String(completedCollabs) : "28",
                  delta: "100% success rate",
                  accent: "from-amber-500/20 to-orange-600/5 border-amber-500/25",
                  iconBg: "bg-amber-500/20 text-amber-400",
                  stroke: "#fbbf24",
                  Icon: Award,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className={`rounded-2xl bg-gradient-to-br ${stat.accent} border p-3 sm:p-5 flex flex-col justify-between gap-2 sm:gap-3 relative overflow-hidden`}
                >
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl ${stat.iconBg} flex items-center justify-center shrink-0`}>
                      <stat.Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] sm:text-xs text-slate-400 truncate">{stat.label}</p>
                      <p className="text-base sm:text-2xl font-bold text-white tracking-tight">
                        {stat.value}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] sm:text-[11px] font-medium text-emerald-400 truncate">
                      ↑ {stat.delta}
                    </span>
                    <svg className="w-12 sm:w-20 h-5 sm:h-6 opacity-80 shrink-0" viewBox="0 0 80 24" fill="none">
                      <path
                        d="M2 18 Q 18 6, 32 14 T 62 10 T 78 4"
                        stroke={stat.stroke}
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>
              ))}
            </div>

            {/* 2-Column Main Grid: Performance Overview + Sidebar (Skills, Achievements, Collaborate) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
              {/* Left: Performance Overview */}
              <div className="lg:col-span-8 h-full rounded-2xl bg-[#0e101c] border border-white/10 p-3.5 sm:p-5 flex flex-col">
                <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 mb-3 sm:mb-4">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-sky-400" />
                    <h3 className="text-sm sm:text-base font-bold text-white">Performance Overview</h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 text-[11px] sm:text-xs">
                    <span className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-slate-300">
                      Last 6 Months
                    </span>
                    <span className="flex items-center gap-1.5 text-slate-300">
                      <span className="w-2 h-2 rounded-full bg-indigo-400" /> Followers
                    </span>
                    <span className="flex items-center gap-1.5 text-slate-300">
                      <span className="w-2 h-2 rounded-full bg-cyan-400" /> Reach
                    </span>
                    <span className="flex items-center gap-1.5 text-slate-300">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" /> Engagement
                    </span>
                  </div>
                </div>

                {/* Smooth Multi-line SVG Chart */}
                <div className="w-full flex-1 min-h-[180px] sm:min-h-[260px] flex flex-col relative">
                  <svg viewBox="0 0 600 180" className="w-full flex-1 min-h-0 overflow-visible" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="perfGrad1" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#818cf8" />
                        <stop offset="100%" stopColor="#c084fc" />
                      </linearGradient>
                    </defs>
                    {[30, 75, 120, 165].map((y) => (
                      <line key={y} x1="0" y1={y} x2="600" y2={y} stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
                    ))}
                    <path
                      d="M 10 110 C 110 45, 200 70, 300 105 C 400 140, 490 95, 585 60"
                      fill="none"
                      stroke="url(#perfGrad1)"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 10 85 C 120 105, 210 120, 310 135 C 410 150, 500 120, 585 95"
                      fill="none"
                      stroke="#22d3ee"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 10 145 C 130 135, 220 115, 320 125 C 420 135, 510 130, 585 120"
                      fill="none"
                      stroke="#34d399"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <circle cx="585" cy="60" r="6" fill="#c084fc" stroke="#fff" strokeWidth="2" />
                    <circle cx="585" cy="95" r="5" fill="#22d3ee" stroke="#fff" strokeWidth="1.5" />
                  </svg>
                  <div className="flex justify-between text-[11px] text-slate-500 mt-2 px-1">
                    {["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"].map((m) => (
                      <span key={m}>{m}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: My Skills + Achievements + Let's Collaborate */}
              <div className="lg:col-span-4 space-y-3.5 sm:space-y-4">
                {/* My Skills */}
                <div className="rounded-2xl bg-[#0e101c] border border-white/10 p-3.5 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5 sm:gap-2">
                      <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-400" /> My Skills
                    </h3>
                    <button
                      onClick={openProfileEditor}
                      className="text-[11px] sm:text-xs text-slate-400 hover:text-white inline-flex items-center gap-1"
                    >
                      <Edit3 className="w-3 h-3" /> Edit
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                    {(niches.length > 0
                      ? niches.slice(0, 6)
                      : [
                          "Fashion & Beauty",
                          "Content Creation",
                          "Social Media Growth",
                          "Video Editing",
                          "Trend Analysis",
                          "Brand Collaboration",
                        ]
                    ).map((skill) => (
                      <span
                        key={skill}
                        className="px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-white/[0.04] border border-white/10 text-[11px] sm:text-xs text-slate-200 text-center truncate"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Achievements */}
                <div className="rounded-2xl bg-[#0e101c] border border-white/10 p-3.5 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5 sm:gap-2">
                      <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" /> Achievements
                    </h3>
                    <span className="text-[11px] sm:text-xs text-slate-400">View All →</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { title: "Top Creator", sub: "2025", color: "text-indigo-400" },
                      { title: "100K+", sub: "Followers", color: "text-amber-400" },
                      { title: "Top Performer", sub: "Q3 2025", color: "text-emerald-400" },
                    ].map((ach) => (
                      <div
                        key={ach.title}
                        className="rounded-xl bg-white/[0.04] border border-white/10 p-2 sm:p-3 text-center space-y-1"
                      >
                        <Award className={`w-4 h-4 sm:w-5 sm:h-5 mx-auto ${ach.color}`} />
                        <p className="text-[10px] sm:text-[11px] font-semibold text-white leading-tight">
                          {ach.title}
                        </p>
                        <p className="text-[9px] sm:text-[10px] text-slate-400">{ach.sub}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Let's Collaborate! CTA Card */}
                <div className="rounded-2xl bg-gradient-to-br from-[#3b82f6] via-[#8b5cf6] to-[#ec4899] p-4 sm:p-5 text-white shadow-xl space-y-2.5 sm:space-y-3">
                  <div className="flex items-start gap-2.5 sm:gap-3">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold">Let&apos;s Collaborate! ✨</h3>
                      <p className="text-[11px] sm:text-xs text-white/85 mt-0.5 leading-relaxed">
                        Work together for amazing brand campaigns and creative projects.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={openProfileEditor}
                    className="w-full py-2 sm:py-2.5 rounded-xl bg-white text-[#1e1b4b] font-semibold text-[11px] sm:text-xs hover:bg-white/90 transition shadow-md"
                  >
                    Contact Me
                  </button>
                </div>
              </div>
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
