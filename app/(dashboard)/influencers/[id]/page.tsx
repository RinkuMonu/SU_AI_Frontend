"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ExternalLink,
  Globe,
  MapPin,
  MessageSquare,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  BarChart3,
  FolderGit2,
  AlertCircle,
  Loader2,
  Clock,
  Copy,
  Check,
  Download,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import influencerService, {
  Campaign,
  InfluencerProfile,
} from "@/services/influencer.service";
import { chatService } from "@/services/chat.service";
import {
  CollaborationRequestModal,
  TargetCreatorSummary,
} from "@/components/influencers/CollaborationRequestModal";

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

const formatCompactNumber = (num?: number) => {
  if (!num || num <= 0) return "";
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
};

export default function InfluencerProfileDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [creator, setCreator] = useState<InfluencerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isShortlisted, setIsShortlisted] = useState(false);
  const [shortlistBusy, setShortlistBusy] = useState(false);
  const [openingChat, setOpeningChat] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const [existingCampaigns, setExistingCampaigns] = useState<Campaign[]>([]);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyMediaKit = () => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  useEffect(() => {
    let active = true;
    const loadCreator = async () => {
      setLoading(true);
      setError(null);
      try {
        const [profileRes, shortlistRes, campaignsRes] = await Promise.allSettled([
          influencerService.getInfluencerPublicProfile(decodeURIComponent(id)),
          influencerService.getShortlist(),
          influencerService.getCampaigns(),
        ]);

        if (!active) return;

        if (profileRes.status === "fulfilled" && profileRes.value.data) {
          setCreator(profileRes.value.data);
        } else {
          setError("Influencer profile could not be found in the marketplace directory.");
        }

        if (shortlistRes.status === "fulfilled" && Array.isArray(shortlistRes.value.data)) {
          const decoded = decodeURIComponent(id);
          const matched = shortlistRes.value.data.some(
            (s) => s.id === decoded || s.user_id === decoded || s.username === decoded
          );
          setIsShortlisted(matched);
        }

        if (campaignsRes.status === "fulfilled" && Array.isArray(campaignsRes.value.data)) {
          setExistingCampaigns(campaignsRes.value.data);
        }
      } catch (err: unknown) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load creator profile."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadCreator();
    return () => {
      active = false;
    };
  }, [id]);

  const handleToggleShortlist = async () => {
    const targetId = creator?.user_id || creator?.id || id;
    setShortlistBusy(true);
    try {
      await influencerService.toggleShortlist(targetId);
      setIsShortlisted((prev) => !prev);
    } catch {
      // Surface failure quietly without mutating saved state falsely
    } finally {
      setShortlistBusy(false);
    }
  };

  const handleStartChat = async () => {
    const targetUserId = creator?.user_id || creator?.id;
    if (!targetUserId) return;
    setOpeningChat(true);
    setChatError(null);
    try {
      const conv = await chatService.createOrGetConversation({
        target_user_id: targetUserId,
      });
      router.push(`/messages?conversationId=${encodeURIComponent(conv.id)}`);
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data
        ?.detail;
      setChatError(detail || "Unable to open conversation with this creator yet.");
    } finally {
      setOpeningChat(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-9 w-44 rounded-xl bg-white/5" />
        <div className="h-64 rounded-3xl bg-[#0e101c] border border-white/10" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-56 lg:col-span-2 rounded-2xl bg-[#0e101c] border border-white/10" />
          <div className="h-56 rounded-2xl bg-[#0e101c] border border-white/10" />
        </div>
      </div>
    );
  }

  if (error || !creator) {
    return (
      <div className="space-y-4">
        <Link href="/influencers">
          <Button
            variant="outline"
            size="sm"
            className="border-white/10 bg-white/5 text-slate-200 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            Back to Influencers
          </Button>
        </Link>
        <Card className="bg-[#0e101c] border-white/10 rounded-2xl p-10 text-center">
          <AlertCircle className="w-10 h-10 text-amber-400 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-white">Creator Profile Unavailable</h2>
          <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">
            {error || "This creator profile could not be retrieved from the server."}
          </p>
          <Link href="/influencers" className="inline-block mt-5">
            <Button className="bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-white border-0">
              Browse Discover Influencers
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  const displayName =
    creator.fullName ||
    creator.full_name ||
    (creator.username ? creator.username.replace(/^@+/, "") : "Creator");
  const cleanUsername = (creator.username || "").replace(/^@+/, "");
  const bannerUrl = resolveMediaUrl(
    creator.cover_image || creator.coverImageUrl || creator.banner_image
  );
  const avatarUrl = resolveMediaUrl(
    creator.profile_image || creator.profileImageUrl || creator.avatar_url
  );
  const isVerified = Boolean(
    (creator as { is_verified?: boolean }).is_verified === true ||
      String((creator as { verification_status?: string }).verification_status || "").toUpperCase() ===
        "VERIFIED"
  );

  const niches: string[] = Array.isArray(creator.niches) && creator.niches.length > 0
    ? creator.niches.filter(Boolean)
    : [creator.primary_niche, creator.category].filter((v): v is string => Boolean(v));

  const followers = Number(creator.follower_count ?? creator.followers ?? 0);
  const engagement = Number(creator.engagement_rate ?? 0);
  const expectedRate = Number(creator.expectedPricePerPost ?? creator.expected_rate ?? 0);
  const portfolioItems = Array.isArray(creator.portfolio) ? creator.portfolio : [];

  const socialChannels = [
    {
      key: "instagram",
      label: "Instagram",
      url: creator.instagram_url,
      connected:
        Boolean(creator.instagram_url) ||
        Boolean(creator.connected_platforms?.includes("instagram")),
      verified: Boolean(creator.social_accounts?.instagram?.is_verified),
    },
    {
      key: "youtube",
      label: "YouTube",
      url: creator.youtube_url,
      connected:
        Boolean(creator.youtube_url) ||
        Boolean(creator.connected_platforms?.includes("youtube")),
      verified: Boolean(creator.social_accounts?.youtube?.is_verified),
    },
    {
      key: "facebook",
      label: "Facebook",
      url: creator.facebook_url,
      connected:
        Boolean(creator.facebook_url) ||
        Boolean(creator.connected_platforms?.includes("facebook")),
      verified: Boolean(creator.social_accounts?.facebook?.is_verified),
    },
    {
      key: "linkedin",
      label: "LinkedIn",
      url: creator.linkedin_url,
      connected:
        Boolean(creator.linkedin_url) ||
        Boolean(creator.connected_platforms?.includes("linkedin")),
      verified: Boolean(creator.social_accounts?.linkedin?.is_verified),
    },
  ].filter((c) => c.connected || c.url);

  const modalCreator: TargetCreatorSummary = {
    id: creator.id || id,
    user_id: creator.user_id || creator.id || id,
    fullName: displayName,
    username: cleanUsername || "creator",
    profile_image: avatarUrl,
    niche: niches[0],
    expectedPricePerPost: expectedRate > 0 ? expectedRate : undefined,
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/influencers">
          <Button
            variant="outline"
            size="sm"
            className="border-white/10 bg-white/5 text-slate-200 hover:text-white rounded-xl"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            Back to Discover Influencers
          </Button>
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyMediaKit}
            className="rounded-xl border-white/15 bg-[#121424] text-slate-200 hover:text-white hover:bg-white/10"
          >
            {copiedLink ? (
              <Check className="w-4 h-4 mr-1.5 text-emerald-400" />
            ) : (
              <Copy className="w-4 h-4 mr-1.5" />
            )}
            {copiedLink ? "Link Copied!" : "Copy Media Kit Link"}
          </Button>
          <Button
            size="sm"
            onClick={() => typeof window !== "undefined" && window.print()}
            className="rounded-xl bg-gradient-to-r from-[#ff7e5f] via-[#ec4899] to-[#a855f7] text-white font-semibold border-0 shadow-lg shadow-pink-500/20 hover:opacity-95"
          >
            <Download className="w-4 h-4 mr-1.5" />
            Download Portfolio
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={shortlistBusy}
            onClick={handleToggleShortlist}
            className={`rounded-xl border-white/10 ${
              isShortlisted
                ? "bg-pink-500/15 text-pink-300 border-pink-500/30"
                : "bg-white/5 text-slate-200 hover:text-white"
            }`}
          >
            <Bookmark
              className={`w-4 h-4 mr-1.5 ${isShortlisted ? "fill-pink-400" : ""}`}
            />
            {isShortlisted ? "Saved" : "Save Creator"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={openingChat}
            onClick={handleStartChat}
            className="rounded-xl border-white/10 bg-white/5 text-slate-200 hover:text-white"
          >
            {openingChat ? (
              <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
            ) : (
              <MessageSquare className="w-4 h-4 mr-1.5" />
            )}
            Message
          </Button>
          <Button
            size="sm"
            onClick={() => setInviteOpen(true)}
            className="rounded-xl bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-white font-semibold border-0 shadow-[0_0_20px_rgba(190,50,255,0.3)]"
          >
            <Send className="w-4 h-4 mr-1.5" />
            Invite to Collaborate
          </Button>
        </div>
      </div>

      {chatError && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{chatError}</span>
        </div>
      )}

      {/* Hero Profile Card */}
      <div
        className="relative rounded-3xl overflow-hidden shadow-2xl border border-purple-500/30 p-6 sm:p-8 lg:p-10"
        style={{
          background:
            "linear-gradient(135deg, #270959 0%, #4b1282 48%, #340b6b 100%)",
        }}
      >
        {/* Subtle decorative glow */}
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-pink-500/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 left-1/3 w-80 h-80 rounded-full bg-purple-400/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:gap-8">
          {/* Left: Avatar + Creator Info */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-6 min-w-0">
            {/* Circular Avatar with Pink/Purple Ring + Verified Badge */}
            <div className="relative shrink-0 self-start sm:self-center">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full p-[3px] bg-gradient-to-tr from-[#ff7e5f] via-[#ec4899] to-[#a855f7] shadow-xl">
                <div className="w-full h-full rounded-full bg-[#16192a] overflow-hidden flex items-center justify-center">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={displayName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-3xl font-bold text-white">
                      {displayName.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
              </div>
              {isVerified && (
                <span
                  title="Verified Creator"
                  className="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-[#38bdf8] border-2 border-[#2e0b66] flex items-center justify-center shadow-md"
                >
                  <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                </span>
              )}
            </div>

            {/* Creator Details */}
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
                  {displayName}
                </h1>
                {isVerified && (
                  <span className="w-6 h-6 rounded-full border-2 border-[#38bdf8] flex items-center justify-center text-[#38bdf8]">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                )}
              </div>

              <p className="text-sm sm:text-base font-semibold text-white/95">
                {niches.length > 0
                  ? `${niches.slice(0, 2).join(" & ")} Creator  |  Influencer`
                  : "Digital Creator  |  Influencer"}
              </p>

              <p className="text-xs sm:text-sm italic text-purple-200/85 line-clamp-2 max-w-xl">
                {creator.bio ||
                  (niches.length > 0
                    ? niches.slice(0, 3).join(" • ")
                    : "Trendy Content • Brand Storytelling • Lifestyle Inspiration")}
              </p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-purple-100/90 pt-0.5">
                {creator.location && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#38bdf8] shrink-0" />
                    {creator.location}
                  </span>
                )}
                {creator.location && followers > 0 && (
                  <span className="text-purple-300/60">•</span>
                )}
                {followers > 0 && (
                  <span className="font-medium">
                    {formatCompactNumber(followers)}+ Community
                  </span>
                )}
              </div>

              {/* Niche Pills */}
              {niches.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {niches.map((niche) => (
                    <span
                      key={niche}
                      className="px-3.5 py-1 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white/90 text-xs font-medium transition-colors"
                    >
                      {niche}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Creator Mantra Glass Card */}
          <div className="lg:w-72 xl:w-80 shrink-0 rounded-2xl bg-white/[0.08] backdrop-blur-md border border-white/15 p-5 sm:p-6 text-center shadow-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold uppercase tracking-wider text-purple-100 mb-3">
              <Sparkles className="w-3 h-3 text-pink-300" />
              Creator Mantra
            </div>
            <p className="text-xl sm:text-2xl font-serif italic font-semibold text-white leading-snug">
              Dream Big,
              <span className="block bg-gradient-to-r from-[#ff9a5a] via-[#f472b6] to-[#c084fc] bg-clip-text text-transparent">
                Create More <span className="text-pink-400 not-italic">♥</span>
              </span>
            </p>
            <p className="text-xs text-purple-200/80 mt-2.5">
              Crafting stories that inspire &amp; convert
            </p>
          </div>
        </div>
      </div>

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Bio */}
          <Card className="bg-[#0e101c] border-white/10 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-base font-bold text-white">
                About Creator
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {creator.bio ? (
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                  {creator.bio}
                </p>
              ) : (
                <p className="text-xs text-slate-500 italic">
                  This creator has not added a public bio yet.
                </p>
              )}

              {Array.isArray(creator.languages) && creator.languages.length > 0 && (
                <div className="pt-3 border-t border-white/5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <Globe className="w-3.5 h-3.5 text-slate-400" />
                  <span>Content Languages:</span>
                  <span className="text-slate-200 font-medium">
                    {creator.languages.join(", ")}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Portfolio & Work Samples */}
          <Card className="bg-[#0e101c] border-white/10 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-base font-bold text-white flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-[#ec4899]" />
                Portfolio &amp; Work Samples
              </CardTitle>
            </CardHeader>
            <CardContent>
              {portfolioItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] p-8 text-center">
                  <FolderGit2 className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                  <p className="text-xs font-medium text-slate-300">
                    No public portfolio samples uploaded yet
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    You can message this creator or send a collaboration brief to request sample links.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {portfolioItems.map((item, idx) => {
                    const mediaSrc = resolveMediaUrl(
                      item.video_url || item.image_url || item.media_url || item.url || item.thumbnail_url
                    );
                    const isVideo =
                      String(item.media_type || item.type || "").toLowerCase() === "video" ||
                      /\.(mp4|mov|webm)(\?|$)/i.test(mediaSrc);
                    const thumb = resolveMediaUrl(
                      item.thumbnail_url || item.image_url || item.media_url || item.url
                    );
                    const sampleUrl = resolveMediaUrl(item.post_url || item.url || item.media_url || item.link);
                    return (
                      <div
                        key={item.id || idx}
                        className="rounded-xl bg-[#151828] border border-white/10 overflow-hidden flex flex-col justify-between"
                      >
                        {mediaSrc && isVideo ? (
                          <div className="h-40 w-full bg-black/50 overflow-hidden">
                            <video
                              src={mediaSrc}
                              controls
                              preload="metadata"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : thumb ? (
                          <div className="h-40 w-full bg-black/40 overflow-hidden">
                            <img
                              src={thumb}
                              alt={item.title || `Work sample ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : null}
                        <div className="p-3.5 space-y-1.5">
                          <h4 className="text-xs font-bold text-white line-clamp-1">
                            {item.title || item.platform || `Work Sample ${idx + 1}`}
                          </h4>
                          {(item.description || item.caption) && (
                            <p className="text-[11px] text-slate-400 line-clamp-2">
                              {item.description || item.caption}
                            </p>
                          )}
                          {sampleUrl && (
                            <a
                              href={sampleUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-[#d877ff] hover:underline pt-1"
                            >
                              View Sample <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Sidebar: Social Verification & Available Audience Metrics */}
        <div className="space-y-6">
          <Card className="bg-[#0e101c] border-white/10 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-base font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-[#be32ff]" />
                Audience &amp; Availability
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {followers > 0 || engagement > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {followers > 0 && (
                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                      <div className="text-[11px] text-slate-400">Followers</div>
                      <div className="text-lg font-bold text-white mt-0.5">
                        {formatCompactNumber(followers)}
                      </div>
                    </div>
                  )}
                  {engagement > 0 && (
                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                      <div className="text-[11px] text-slate-400 flex items-center gap-1">
                        <BarChart3 className="w-3 h-3" /> Engagement
                      </div>
                      <div className="text-lg font-bold text-emerald-300 mt-0.5">
                        {engagement.toFixed(1)}%
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-xs text-slate-400">
                  Verified audience reach statistics will appear here once synced by the creator.
                </div>
              )}

              {expectedRate > 0 && (
                <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between">
                  <span className="text-xs text-slate-400">Indicative Rate / Post</span>
                  <span className="text-sm font-bold text-white">
                    ₹{expectedRate.toLocaleString("en-IN")}
                  </span>
                </div>
              )}

              {creator.gender && (
                <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                  <span>Creator Profile</span>
                  <span className="text-slate-200">{creator.gender}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-[#0e101c] border-white/10 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-base font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Connected Social Accounts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {socialChannels.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No public social channels linked yet.
                </p>
              ) : (
                socialChannels.map((ch) => (
                    <div
                      key={ch.key}
                      className="flex items-center justify-between p-3 rounded-xl bg-[#151828] border border-white/10"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Globe className="w-4 h-4 text-slate-200 shrink-0" />
                        <span className="text-xs font-semibold text-white truncate">
                          {ch.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge
                          className={
                            ch.verified || isVerified
                              ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30 text-[10px]"
                              : "bg-white/5 text-slate-300 border-white/10 text-[10px]"
                          }
                        >
                          {ch.verified || isVerified ? "Verified" : "Connected"}
                        </Badge>
                        {ch.url && (
                          <a
                            href={ch.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-400 hover:text-white"
                            aria-label={`Open ${ch.label}`}
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <CollaborationRequestModal
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        creator={modalCreator}
        existingCampaigns={existingCampaigns}
        onSuccess={(created) => {
          setExistingCampaigns((prev) => [created, ...prev]);
        }}
      />
    </div>
  );
}

