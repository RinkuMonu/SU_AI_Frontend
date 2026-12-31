"use client";

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Download,
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  MapPin,
  Users,
  Heart,
  Copy,
  Check,
  Play,
  BarChart3,
  Camera,
  Zap,
  Trophy,
  Star,
  Crown,
  Rocket,
  Handshake,
  Edit3,
  ChevronDown,
  Loader2,
  Plus,
  Trash2,
  Upload,
  ExternalLink,
  X,
  RefreshCw,
} from 'lucide-react';
import influencerService, { InfluencerProfile } from '@/services/influencer.service';
import { creatorOnboardingService } from '@/services/creator-onboarding.service';
import { useAuth } from '@/components/auth/AuthProvider';
import { generatePortfolioPdf } from '@/lib/portfolio-pdf';
import { useSiteTheme } from '@/components/theme/SiteThemeToggle';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

const PRESET_SKILL_OPTIONS = [
  'Fashion & Style',
  'Beauty & Skincare',
  'Travel & Lifestyle',
  'Tech & Gadgets',
  'Education & Learning',
  'Fitness & Wellness',
  'Food & Dining',
  'Finance & Business',
  'UGC & Product Demos',
  'Reels & Short Video',
];

const resolveMediaUrl = (url?: string | null) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return '';
  if (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://')
  ) {
    return trimmed;
  }
  const base = (process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');
  return `${base}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

const buildDynamicSparkline = (values: number[]): string => {
  const pts = values.length >= 2 ? values : [0, values[0] || 0];
  const maxVal = Math.max(...pts, 0);
  const w = 116;
  const top = 6;
  const bottom = 32;
  if (maxVal <= 0) {
    return `M 2,${bottom} L ${w},${bottom}`;
  }
  return pts
    .map((val, idx) => {
      const x = 2 + (w * idx) / Math.max(1, pts.length - 1);
      const y = bottom - (Math.max(0, val) / maxVal) * (bottom - top);
      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
};

export default function InfluencerPortfolioPage() {
  const { user } = useAuth();
  const { siteDark } = useSiteTheme();
  const isLight = !siteDark;

  const [profile, setProfile] = useState<InfluencerProfile | null>(null);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const [timeframe, setTimeframe] = useState<'Last 30 Days' | 'Last 3 Months' | 'Last 6 Months' | 'Year to Date'>('Last 6 Months');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [portfolioItems, setPortfolioItems] = useState<any[]>([]);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Add Portfolio Sample Modal
  const [addSampleOpen, setAddSampleOpen] = useState(false);
  const [sampleTitle, setSampleTitle] = useState('');
  const [samplePlatform, setSamplePlatform] = useState('Instagram');
  const [sampleDesc, setSampleDesc] = useState('');
  const [sampleUrl, setSampleUrl] = useState('');
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [savingSample, setSavingSample] = useState(false);
  const [sampleError, setSampleError] = useState<string | null>(null);

  // Edit Skills Modal
  const [editSkillsOpen, setEditSkillsOpen] = useState(false);
  const [draftSkills, setDraftSkills] = useState<string[]>([]);
  const [customSkillInput, setCustomSkillInput] = useState('');
  const [savingSkills, setSavingSkills] = useState(false);

  // Achievements Modal
  const [achievementsOpen, setAchievementsOpen] = useState(false);

  const timeframeOptions: Array<'Last 30 Days' | 'Last 3 Months' | 'Last 6 Months' | 'Year to Date'> = [
    'Last 30 Days',
    'Last 3 Months',
    'Last 6 Months',
    'Year to Date',
  ];

  const loadAll = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const [profRes, portRes, anaRes] = await Promise.allSettled([
        influencerService.getMyProfile(),
        influencerService.getMyPortfolio(),
        influencerService.getAnalytics(),
      ]);
      if (profRes.status === 'fulfilled' && profRes.value?.success && profRes.value.data) {
        setProfile(profRes.value.data);
      } else if (!profile) {
        creatorOnboardingService.loadOnboardingData(user).then((local) => {
          if (local) {
            setProfile({
              fullName: local.fullName,
              username: local.username,
              bio: local.bio,
              location: local.location,
              category: local.niches?.[0],
              niches: local.niches,
              follower_count: 0,
              engagement_rate: 0,
            } as any);
          }
        }).catch(() => {});
      }
      if (portRes.status === 'fulfilled' && portRes.value?.success && Array.isArray(portRes.value.items)) {
        setPortfolioItems(portRes.value.items);
      }
      if (anaRes.status === 'fulfilled' && anaRes.value?.data) {
        setAnalyticsData(anaRes.value.data);
      }
    } finally {
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    void loadAll(false);
  }, [loadAll]);

  const fullName = profile?.fullName || profile?.full_name || user?.name || 'Creator';
  const username = (profile?.username || (user as any)?.username || 'creator').replace(/^@/, '');
  const location = profile?.location || 'India';
  const rawAvatar =
    profile?.profile_image ||
    (profile as any)?.avatar ||
    (profile as any)?.avatar_url ||
    user?.avatar ||
    (user as any)?.profile_image ||
    (user as any)?.avatar_url ||
    '';
  const avatarUrl = resolveMediaUrl(rawAvatar);
  const showAvatarImg = Boolean(avatarUrl && failedAvatarUrl !== avatarUrl);

  const fmtCount = (n: number) => {
    if (!Number.isFinite(n) || n <= 0) return '0';
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
    return n.toLocaleString('en-IN');
  };

  const liveFollowers = Number(analyticsData?.social_engagement?.total_followers ?? profile?.follower_count ?? 0);
  const liveEngagement = Number(analyticsData?.social_engagement?.engagement_rate ?? profile?.engagement_rate ?? 0);
  const liveViews = Number((analyticsData?.profile_views ?? 0) + (analyticsData?.portfolio_views ?? 0));
  const liveDeals = Number(analyticsData?.collaboration_performance?.completed_collaborations ?? 0);
  const activeDeals = Number(analyticsData?.collaboration_performance?.active_collaborations ?? 0);
  const activeDealValue = Number(analyticsData?.collaboration_performance?.active_deal_value ?? 0);
  const totalEarnings = Number(analyticsData?.collaboration_performance?.total_earnings ?? 0);
  const connectedCount = Number(analyticsData?.social_engagement?.connected_platforms_count ?? 0);
  const completionPct = Number(analyticsData?.audience_insights?.completion_percentage ?? (profile as any)?.profile_completion ?? 0);
  const avgRating = Number(analyticsData?.audience_insights?.average_rating ?? 0);
  const totalReviews = Number(analyticsData?.audience_insights?.total_reviews ?? 0);
  const isVerifiedCreator =
    String(analyticsData?.audience_insights?.verification_status || (profile as any)?.verification_status || '').toUpperCase() === 'VERIFIED' ||
    Boolean((profile as any)?.is_verified);

  const profileNiches: string[] =
    Array.isArray((profile as any)?.niches) && (profile as any).niches.length > 0
      ? (profile as any).niches
      : profile?.primary_niche || profile?.category
        ? [String(profile?.primary_niche || profile?.category)]
        : [];
  const primaryNicheLabel =
    String((profile as any)?.primary_niche || profile?.category || profileNiches[0] || 'Digital Content');
  const creatorBio =
    String(profile?.bio || '').trim() ||
    (profileNiches.length > 0
      ? `Creating engaging ${profileNiches.slice(0, 3).join(' • ')} content`
      : 'Digital creator ready for brand collaborations.');

  const monthlySeries: any[] = Array.isArray(analyticsData?.monthly_growth)
    ? analyticsData.monthly_growth
    : [];

  const followerSpark = buildDynamicSparkline(
    monthlySeries.slice(-6).map((m) => Number(m.followers ?? 0))
  );
  const engagementSpark = buildDynamicSparkline(
    monthlySeries.slice(-6).map((m) => Number(m.engagement ?? 0))
  );
  const portfolioSpark = buildDynamicSparkline(
    monthlySeries.slice(-6).map((m) => Number(m.portfolio_items ?? 0))
  );
  const dealsSpark = buildDynamicSparkline(
    monthlySeries.slice(-6).map((m) => Number(m.collaborations ?? 0) + (Number(m.active_deal_value ?? 0) > 0 ? 1 : 0))
  );

  const statCards = [
    {
      id: 'followers',
      label: 'Total Followers',
      value: fmtCount(liveFollowers),
      growth: connectedCount > 0 ? `${connectedCount} social linked` : 'Connect social in Profile',
      icon: Users,
      cardBg: 'bg-gradient-to-b from-[#1b1233] via-[#0f0d1e] to-[#0a0a14]',
      border: 'border-[#8b5cf6]/35 hover:border-[#8b5cf6]/70 shadow-purple-950/40',
      iconBg: 'bg-gradient-to-tr from-[#581c87] via-[#7c3aed] to-[#a855f7]',
      iconShadow: 'shadow-lg shadow-purple-500/40 ring-1 ring-purple-400/30',
      waveColor: '#be32ff',
      glowBg: 'bg-purple-500/20',
      flarePos: 'right-[24%]',
      flareColor: 'bg-[#e9d5ff] shadow-[0_0_14px_3px_#a855f7]',
      flareGlow: 'bg-[#a855f7]/40',
      sparkPath: followerSpark,
    },
    {
      id: 'engagement',
      label: 'Avg Engagement',
      value: `${liveEngagement.toFixed(2)}%`,
      growth: liveEngagement > 0 ? 'Live creator rate' : 'Sync socials or edit Profile',
      icon: Heart,
      cardBg: 'bg-gradient-to-b from-[#2a1027] via-[#140b17] to-[#0a0a14]',
      border: 'border-[#ec4899]/35 hover:border-[#ec4899]/70 shadow-pink-950/40',
      iconBg: 'bg-gradient-to-tr from-[#9d174d] via-[#db2777] to-[#f43f5e]',
      iconShadow: 'shadow-lg shadow-pink-500/40 ring-1 ring-pink-400/30',
      waveColor: '#f43f5e',
      glowBg: 'bg-pink-500/20',
      flarePos: 'right-[22%]',
      flareColor: 'bg-[#fbcfe8] shadow-[0_0_14px_3px_#ec4899]',
      flareGlow: 'bg-[#ec4899]/40',
      sparkPath: engagementSpark,
    },
    {
      id: 'reach',
      label: 'Portfolio Views',
      value: fmtCount(liveViews),
      growth: `${portfolioItems.length} portfolio item${portfolioItems.length === 1 ? '' : 's'}`,
      icon: Play,
      cardBg: 'bg-gradient-to-b from-[#092233] via-[#08131e] to-[#0a0a14]',
      border: 'border-[#06b6d4]/35 hover:border-[#06b6d4]/70 shadow-cyan-950/40',
      iconBg: 'bg-gradient-to-tr from-[#0e7490] via-[#06b6d4] to-[#38bdf8]',
      iconShadow: 'shadow-lg shadow-cyan-500/40 ring-1 ring-cyan-400/30',
      waveColor: '#00d2ff',
      glowBg: 'bg-cyan-500/20',
      flarePos: 'right-[26%]',
      flareColor: 'bg-[#cffafe] shadow-[0_0_14px_3px_#06b6d4]',
      flareGlow: 'bg-[#06b6d4]/40',
      sparkPath: portfolioSpark,
    },
    {
      id: 'deals',
      label: liveDeals > 0 ? 'Completed Deals' : 'Active Pipeline',
      value: liveDeals > 0 ? String(liveDeals) : activeDeals > 0 ? `₹${fmtCount(activeDealValue)}` : '0',
      growth:
        liveDeals > 0
          ? `${activeDeals} active • ₹${fmtCount(totalEarnings)} earned`
          : `${activeDeals} active deal${activeDeals === 1 ? '' : 's'}`,
      icon: Star,
      cardBg: 'bg-gradient-to-b from-[#261c0d] via-[#141009] to-[#0a0a14]',
      border: 'border-[#f59e0b]/35 hover:border-[#f59e0b]/70 shadow-amber-950/40',
      iconBg: 'bg-gradient-to-tr from-[#b45309] via-[#d97706] to-[#fbbf24]',
      iconShadow: 'shadow-lg shadow-amber-500/40 ring-1 ring-amber-400/30',
      waveColor: '#fbbf24',
      glowBg: 'bg-amber-500/20',
      flarePos: 'right-[20%]',
      flareColor: 'bg-[#fef3c7] shadow-[0_0_14px_3px_#f59e0b]',
      flareGlow: 'bg-[#f59e0b]/40',
      sparkPath: dealsSpark,
    },
  ];

  // Dynamic Chart Series based on selected timeframe
  const chartSeries: any[] = (() => {
    if (timeframe === 'Last 30 Days') {
      const weekly = Array.isArray(analyticsData?.weekly_growth) ? analyticsData.weekly_growth : [];
      if (weekly.length > 0) return weekly;
      return monthlySeries.slice(-2);
    }
    if (timeframe === 'Last 3 Months') return monthlySeries.slice(-3);
    if (timeframe === 'Year to Date') return monthlySeries.slice(-12);
    return monthlySeries.slice(-6);
  })();

  const recentPosts = portfolioItems.slice(0, 8).map((p, idx) => ({
    id: String(p.id || p._id || idx),
    title: p.title || p.caption || `Work Sample ${idx + 1}`,
    description: p.description || p.caption || '',
    platform: p.platform || 'Instagram',
    mediaType: String(p.media_type || p.type || 'image').toLowerCase(),
    mediaUrl: resolveMediaUrl(p.url || p.media_url || p.image_url || p.thumbnail_url),
    createdAt: p.created_at,
  }));

  const skills = profileNiches;

  const achievements = [
    {
      id: '1',
      title: connectedCount > 0 ? `${connectedCount} Linked` : 'Not Linked',
      subtitle: 'Socials',
      icon: Star,
      color: 'text-[#be32ff]',
      border: 'border-[#be32ff]/30',
      bg: 'bg-[#be32ff]/10',
    },
    {
      id: '2',
      title: liveFollowers > 0 ? fmtCount(liveFollowers) : `${completionPct}%`,
      subtitle: liveFollowers > 0 ? 'Followers' : 'Profile Score',
      icon: Crown,
      color: 'text-[#fbbf24]',
      border: 'border-[#fbbf24]/30',
      bg: 'bg-[#fbbf24]/10',
    },
    {
      id: '3',
      title: liveDeals > 0 ? `${liveDeals} Done` : `${activeDeals} Active`,
      subtitle: avgRating > 0 ? `${avgRating.toFixed(1)}★ (${totalReviews})` : 'Collaborations',
      icon: Rocket,
      color: 'text-[#10b981]',
      border: 'border-[#10b981]/30',
      bg: 'bg-[#10b981]/10',
    },
  ];

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadPortfolio = async () => {
    if (downloading) return;
    try {
      setDownloading(true);
      await generatePortfolioPdf({
        fullName,
        username,
        location,
        category: primaryNicheLabel,
        statCards: statCards.map((s) => ({
          label: s.label,
          value: s.value,
          growth: s.growth,
        })),
        skills: skills.length > 0 ? skills : ['Content Creation'],
        achievements: achievements.map((a) => ({
          title: a.title,
          subtitle: a.subtitle,
        })),
        recentPosts: recentPosts.map((p) => ({
          title: p.title,
          likes: p.platform,
          comments: p.mediaType,
        })),
      });
    } catch (err) {
      console.error('Failed to generate portfolio PDF:', err);
      if (typeof window !== 'undefined') window.print();
    } finally {
      setDownloading(false);
    }
  };

  const handleUploadSampleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingMedia(true);
    setSampleError(null);
    try {
      const uploaded = await influencerService.uploadPortfolioMedia(file);
      if (uploaded?.url) {
        setSampleUrl(uploaded.url);
        if (!sampleTitle.trim()) {
          setSampleTitle(file.name.replace(/\.[^/.]+$/, ''));
        }
      }
    } catch (err: any) {
      setSampleError(err?.response?.data?.detail || 'Failed to upload media file.');
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleSaveSample = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sampleTitle.trim() && !sampleUrl.trim()) {
      setSampleError('Please provide a title or media URL.');
      return;
    }
    setSavingSample(true);
    setSampleError(null);
    try {
      await influencerService.addPortfolioItem({
        title: sampleTitle.trim() || 'Work Sample',
        description: sampleDesc.trim(),
        platform: samplePlatform,
        url: sampleUrl.trim(),
        media_url: sampleUrl.trim(),
      });
      setSampleTitle('');
      setSampleDesc('');
      setSampleUrl('');
      setAddSampleOpen(false);
      await loadAll(false);
    } catch (err: any) {
      setSampleError(err?.response?.data?.detail || 'Failed to save portfolio sample.');
    } finally {
      setSavingSample(false);
    }
  };

  const handleDeleteSample = async (itemId: string) => {
    try {
      await influencerService.deletePortfolioItem(itemId);
      setPortfolioItems((prev) => prev.filter((p) => String(p.id || p._id) !== itemId));
      void loadAll(false);
    } catch {
      // keep existing state on error
    }
  };

  const openSkillsModal = () => {
    setDraftSkills([...profileNiches]);
    setCustomSkillInput('');
    setEditSkillsOpen(true);
  };

  const toggleDraftSkill = (skill: string) => {
    setDraftSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleSaveSkills = async () => {
    setSavingSkills(true);
    try {
      const cleaned = Array.from(new Set(draftSkills.map((s) => s.trim()).filter(Boolean))).slice(0, 10);
      await influencerService.updateMyProfile({
        niches: cleaned,
        ...(cleaned[0] ? { primary_niche: cleaned[0] } : {}),
      } as any);
      setEditSkillsOpen(false);
      await loadAll(false);
    } finally {
      setSavingSkills(false);
    }
  };

  return (
    <div className="space-y-6 font-sans pb-4 max-w-7xl mx-auto w-full">
      {/* Top Navigation & Header Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/influencer"
          className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={refreshing}
            onClick={() => void loadAll(true)}
            className="h-9 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-neutral-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-[#be32ff]' : ''}`} />
            <span>{refreshing ? 'Syncing...' : 'Refresh'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="h-9 px-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-neutral-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Media Kit Link</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadPortfolio}
            className="h-9 px-4 rounded-xl bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] hover:opacity-90 disabled:opacity-75 text-white text-xs font-medium flex items-center gap-1.5 shadow-md shadow-purple-500/20 transition-all cursor-pointer"
          >
            {downloading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Downloading...</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Download Portfolio</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* HERO BANNER */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-[#2a0e54] via-[#1b0a3b] to-[#450e63] p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-[30rem] h-[30rem] bg-[#be32ff]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[24rem] h-[24rem] bg-[#f0449b]/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left flex-1 min-w-0">
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 bg-gradient-to-tr from-[#38bdf8] via-[#be32ff] to-[#f0449b] shadow-xl shadow-purple-500/30 shrink-0">
              <div className="w-full h-full rounded-full bg-[#0b0c13] overflow-hidden flex items-center justify-center">
                {showAvatarImg ? (
                  <img
                    src={avatarUrl}
                    alt={fullName}
                    className="w-full h-full object-cover"
                    onError={() => setFailedAvatarUrl(avatarUrl)}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-tr from-[#fc9a5d] via-[#f0449b] to-[#be32ff] flex items-center justify-center text-3xl sm:text-4xl font-bold text-white select-none">
                    {fullName.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              {isVerifiedCreator && (
                <div
                  title="Verified Creator"
                  className="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-[#38bdf8] text-white flex items-center justify-center border-2 border-[#1b0a3b] shadow-md"
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              )}
            </div>

            <div className="space-y-2.5 sm:space-y-3 min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-medium text-white tracking-normal">
                  {fullName}
                </h1>
                {isVerifiedCreator && (
                  <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-[#38bdf8] shrink-0 fill-[#38bdf8]/20" />
                )}
              </div>

              <p className="text-sm sm:text-base text-neutral-200 font-medium tracking-wide">
                {primaryNicheLabel} Creator &nbsp;|&nbsp; @{username}
              </p>

              <p className="text-xs sm:text-sm text-neutral-300 italic tracking-wide">
                {creatorBio}
              </p>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs sm:text-sm text-neutral-300 pt-0.5">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#38bdf8] shrink-0" />
                  <span>{location}</span>
                </span>
                <span className="text-white/40">&bull;</span>
                <span className="text-neutral-300">
                  {liveFollowers > 0 ? `${fmtCount(liveFollowers)} Community` : `${completionPct}% Profile Complete`}
                </span>
                {activeDeals > 0 && (
                  <>
                    <span className="text-white/40">&bull;</span>
                    <span className="text-emerald-300 font-medium">{activeDeals} Active Collaboration{activeDeals === 1 ? '' : 's'}</span>
                  </>
                )}
              </div>

              <div className="flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 pt-2 flex-wrap w-full">
                {profileNiches.length > 0 ? (
                  profileNiches.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 sm:px-3 py-1 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-[11px] sm:text-xs font-medium text-neutral-200 transition-all shrink-0 whitespace-nowrap shadow-xs cursor-default select-none"
                    >
                      {tag}
                    </span>
                  ))
                ) : (
                  <button
                    type="button"
                    onClick={openSkillsModal}
                    className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs text-purple-200 cursor-pointer"
                  >
                    + Add Content Niches
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Side: Live Creator Summary Card */}
          <div className="hidden lg:flex items-center shrink-0 relative pr-1">
            <div className="relative overflow-hidden rounded-2xl bg-white/[0.06] border border-white/15 backdrop-blur-xl px-5 py-4 shadow-2xl text-right select-none min-w-[220px]">
              <div
                className="absolute inset-x-0 top-0 h-[2px]"
                style={{ background: 'linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)' }}
              />
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] uppercase tracking-wider text-purple-200 mb-2">
                <Sparkles className="w-3 h-3 text-[#f0449b]" />
                <span>Live Media Kit</span>
              </div>
              <div className="text-xl font-semibold text-white">
                {activeDealValue > 0 ? `₹${activeDealValue.toLocaleString('en-IN')}` : `${completionPct}% Ready`}
              </div>
              <p className="text-[11px] text-purple-200/80 mt-1">
                {activeDealValue > 0
                  ? `${activeDeals} active deal pipeline`
                  : `${portfolioItems.length} work sample${portfolioItems.length === 1 ? '' : 's'} published`}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4 DYNAMIC STAT CARDS */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className={`p-4 sm:p-5 rounded-2xl ${card.cardBg} border ${card.border} transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-2xl relative overflow-hidden flex flex-col justify-between group min-h-[120px] cursor-default`}
            >
              <div className={`absolute top-0 ${card.flarePos} w-16 h-[2.5px] ${card.flareColor} rounded-full z-20`} />
              <div className={`absolute -top-3 ${card.flarePos} w-20 h-8 ${card.flareGlow} blur-lg pointer-events-none opacity-85`} />

              <div className="flex items-center gap-3.5 relative z-10">
                <div className={`w-12 h-12 rounded-2xl ${card.iconBg} ${card.iconShadow} flex items-center justify-center shrink-0 text-white`}>
                  <Icon className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-neutral-300 font-medium truncate">{card.label}</p>
                  <p className="text-2xl sm:text-[26px] font-medium text-white tracking-tight leading-tight mt-0.5">{card.value}</p>
                </div>
              </div>

              <div className="flex items-end justify-between pt-2.5 mt-1 relative z-10 gap-1.5">
                <span className="text-[11px] text-emerald-400 font-medium truncate pb-0.5">
                  &uarr; {card.growth}
                </span>

                <div className="relative w-24 sm:w-28 h-9 -mb-1 shrink-0">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 120 38" fill="none">
                    <path
                      d={card.sparkPath}
                      stroke={card.waveColor}
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="opacity-35 blur-[3px]"
                    />
                    <path
                      d={card.sparkPath}
                      stroke={card.waveColor}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="opacity-95"
                    />
                  </svg>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* MAIN CONTENT 2-COLUMN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-5">
          {/* Performance Overview Card */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#0e0f19] border border-white/10 shadow-lg space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-white/5">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#38bdf8]" />
                <h2 className="text-sm sm:text-base font-medium text-white">Performance Overview</h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-neutral-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>{timeframe}</span>
                    <ChevronDown className={`w-3.5 h-3.5 text-neutral-400 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isDropdownOpen && (
                    <div
                      className={`absolute right-0 top-full mt-1.5 z-50 w-40 rounded-xl border shadow-2xl py-1 ${
                        isLight
                          ? 'bg-white border-slate-200 text-slate-800'
                          : 'bg-[#141523] border-white/10 text-neutral-300'
                      }`}
                    >
                      {timeframeOptions.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setTimeframe(opt);
                            setIsDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3 py-1.5 text-xs transition-colors cursor-pointer ${
                            timeframe === opt
                              ? 'text-[#be32ff] bg-purple-500/10 font-medium'
                              : isLight
                                ? 'hover:bg-slate-100 text-slate-700'
                                : 'hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Honest Dynamic Legend */}
                <div className="flex items-center gap-2.5 text-[11px] text-neutral-400">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#be32ff]" />
                    <span>{liveFollowers > 0 ? 'Followers (K)' : 'Deal Value (₹K)'}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#00d2ff]" />
                    <span>Collaborations</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#10b981]" />
                    <span>Portfolio Posts</span>
                  </span>
                </div>
              </div>
            </div>

            {(() => {
              const pts =
                chartSeries.length >= 2
                  ? chartSeries
                  : [
                      { month: 'Prev', label: 'Previous', collaborations: 0, active_deal_value: 0, earnings: 0, portfolio_items: 0, followers: 0 },
                      { month: 'Live', label: 'Current', collaborations: activeDeals + liveDeals, active_deal_value: activeDealValue, earnings: totalEarnings, portfolio_items: portfolioItems.length, followers: liveFollowers },
                    ];
              const ptsCount = pts.length;
              const xStart = 60;
              const xEnd = 570;
              const yTop = 30;
              const yBot = 180;
              const ySpan = yBot - yTop;

              const primaryVals = pts.map((s) =>
                liveFollowers > 0
                  ? Number(s.followers ?? 0) / 1000
                  : Number(s.active_deal_value ?? s.earnings ?? 0) / 1000
              );
              const collabVals = pts.map((s) => Number(s.collaborations ?? 0));
              const portVals = pts.map((s) => Number(s.portfolio_items ?? 0));

              const maxPrimary = Math.max(5, ...primaryVals);
              const maxCount = Math.max(5, ...collabVals, ...portVals);
              const toX = (idx: number) => xStart + ((xEnd - xStart) * idx) / Math.max(1, ptsCount - 1);
              const toYPrimary = (val: number) => yBot - (Math.min(Math.max(0, val), maxPrimary) / maxPrimary) * ySpan;
              const toYCount = (val: number) => yBot - (Math.min(Math.max(0, val), maxCount) / maxCount) * ySpan;

              const buildLine = (vals: number[], yFn: (v: number) => number) =>
                vals.map((v, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${yFn(v).toFixed(1)}`).join(' ');

              const primPath = buildLine(primaryVals, toYPrimary);
              const primArea = `${primPath} L${toX(ptsCount - 1).toFixed(1)},${yBot} L${toX(0).toFixed(1)},${yBot} Z`;
              const colPath = buildLine(collabVals, toYCount);
              const portPath = buildLine(portVals, toYCount);
              const activePtIdx = hoveredIdx !== null && hoveredIdx < ptsCount ? hoveredIdx : ptsCount - 1;
              const activePt = pts[activePtIdx];

              return (
                <div className="w-full pt-2 space-y-2">
                  <svg className="w-full h-52 sm:h-64 overflow-visible" viewBox="0 0 600 220" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="purpleGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#be32ff" stopOpacity="0.32" />
                        <stop offset="100%" stopColor="#be32ff" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {[0, 0.33, 0.66, 1].map((frac, idx) => {
                      const y = yTop + ySpan * frac;
                      const labelVal = Math.round(maxPrimary * (1 - frac));
                      return (
                        <React.Fragment key={idx}>
                          <line
                            x1="44"
                            y1={y}
                            x2="585"
                            y2={y}
                            stroke={isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.07)'}
                            strokeDasharray={idx < 3 ? '4 4' : undefined}
                          />
                          <text
                            x="38"
                            y={y + 4}
                            textAnchor="end"
                            fill={isLight ? '#64748b' : 'rgba(255,255,255,0.45)'}
                            fontSize="10"
                          >
                            {liveFollowers > 0 ? `${labelVal}K` : `₹${labelVal}K`}
                          </text>
                        </React.Fragment>
                      );
                    })}

                    <line
                      x1={toX(activePtIdx)}
                      y1="25"
                      x2={toX(activePtIdx)}
                      y2={yBot}
                      stroke="#be32ff"
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                    />
                    <path d={primArea} fill="url(#purpleGrad)" />
                    <path d={primPath} fill="none" stroke="#be32ff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    <path d={colPath} fill="none" stroke="#00d2ff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                    <path d={portPath} fill="none" stroke="#10b981" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />

                    {pts.map((pt, idx) => (
                      <g
                        key={idx}
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onMouseLeave={() => setHoveredIdx(null)}
                        className="cursor-pointer"
                      >
                        <rect x={toX(idx) - 18} y={yTop} width="36" height={ySpan + 24} fill="transparent" />
                        <circle cx={toX(idx)} cy={toYPrimary(primaryVals[idx])} r={activePtIdx === idx ? 5.5 : 4} fill="#be32ff" stroke={isLight ? '#ffffff' : '#0e0f19'} strokeWidth="2" />
                        <circle cx={toX(idx)} cy={toYCount(collabVals[idx])} r="3.5" fill="#00d2ff" stroke={isLight ? '#ffffff' : '#0e0f19'} strokeWidth="1.5" />
                        <circle cx={toX(idx)} cy={toYCount(portVals[idx])} r="3.5" fill="#10b981" stroke={isLight ? '#ffffff' : '#0e0f19'} strokeWidth="1.5" />
                        <text
                          x={toX(idx)}
                          y="205"
                          textAnchor="middle"
                          fill={idx === activePtIdx ? (isLight ? '#0f172a' : '#ffffff') : (isLight ? '#64748b' : 'rgba(255,255,255,0.45)')}
                          fontSize="10"
                          fontWeight={idx === activePtIdx ? '600' : '400'}
                        >
                          {pt.month || pt.label}
                        </text>
                      </g>
                    ))}
                  </svg>

                  {/* Live Data Summary Strip for Active Point */}
                  {activePt && (
                    <div className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl border text-[11px] ${isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : 'bg-white/[0.03] border-white/10 text-neutral-300'}`}>
                      <span className="font-semibold">{activePt.label || activePt.month}</span>
                      <div className="flex flex-wrap items-center gap-4">
                        <span>Deal Value: <strong className="text-[#be32ff]">₹{Number(activePt.active_deal_value ?? 0).toLocaleString('en-IN')}</strong></span>
                        <span>Collaborations: <strong className="text-[#00d2ff]">{Number(activePt.collaborations ?? 0)}</strong></span>
                        <span>Portfolio Items: <strong className="text-emerald-400">{Number(activePt.portfolio_items ?? 0)}</strong></span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Recent Posts / Portfolio Showcase Card */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#0e0f19] border border-white/10 shadow-lg space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-[#f0449b]" />
                <h2 className="text-sm sm:text-base font-medium text-white">Portfolio Work Samples ({portfolioItems.length})</h2>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setAddSampleOpen(true)}
                  className="px-3 py-1 rounded-lg bg-[#be32ff]/20 hover:bg-[#be32ff]/30 border border-[#be32ff]/40 text-xs font-medium text-[#d87aff] flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Sample
                </button>
                <Link
                  href="/influencer/analytics"
                  className="text-xs font-medium text-[#be32ff] hover:text-[#d87aff] flex items-center gap-1 transition-colors"
                >
                  <span>Analytics</span>
                  <span>&rarr;</span>
                </Link>
              </div>
            </div>

            {recentPosts.length === 0 ? (
              <div className="py-8 px-4 rounded-xl border border-white/5 bg-white/[0.02] text-center space-y-2.5">
                <p className="text-xs font-medium text-neutral-200">No portfolio work samples added yet</p>
                <p className="text-[11px] text-neutral-400">
                  Upload your reels, brand posts, or paste campaign links so businesses can inspect your best work.
                </p>
                <button
                  type="button"
                  onClick={() => setAddSampleOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-white text-xs font-medium cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add First Sample
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {recentPosts.map((post) => (
                  <div
                    key={post.id}
                    className="rounded-xl overflow-hidden relative group border border-white/10 bg-[#141522] aspect-[4/5] flex flex-col justify-between"
                  >
                    {post.mediaUrl ? (
                      post.mediaType === 'video' ? (
                        <video
                          src={post.mediaUrl}
                          className="w-full h-full object-cover"
                          muted
                          playsInline
                        />
                      ) : (
                        <img
                          src={post.mediaUrl}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-purple-900/40 to-pink-900/40 p-3 flex items-center justify-center text-center">
                        <span className="text-xs font-medium text-white line-clamp-3">{post.title}</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />

                    <button
                      type="button"
                      onClick={() => void handleDeleteSample(post.id)}
                      title="Delete work sample"
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 hover:bg-rose-600 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>

                    <div className="absolute bottom-2 left-2 right-2 space-y-1">
                      <p className="text-[11px] font-medium text-white truncate">{post.title}</p>
                      <div className="flex items-center justify-between text-[10px] text-neutral-300">
                        <span className="px-1.5 py-0.5 rounded bg-black/50">{post.platform}</span>
                        {post.mediaUrl && (
                          <a
                            href={post.mediaUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1 rounded bg-black/50 hover:text-white"
                            title="Open media"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-5">
          {/* My Skills Card */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#0e0f19] border border-white/10 shadow-lg space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-[#38bdf8]" />
                <h2 className="text-sm sm:text-base font-medium text-white">My Skills</h2>
              </div>
              <button
                type="button"
                onClick={openSkillsModal}
                className="text-xs font-medium text-neutral-400 hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Edit3 className="w-3 h-3" />
                <span>Edit</span>
              </button>
            </div>

            {skills.length === 0 ? (
              <p className="text-xs text-neutral-400">No skills selected yet. Click Edit to add your niches.</p>
            ) : (
              <div className="flex flex-wrap gap-2 pt-1">
                {skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-neutral-300 transition-colors"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Achievements Card */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#0e0f19] border border-white/10 shadow-lg space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#fbbf24]" />
                <h2 className="text-sm sm:text-base font-medium text-white">Achievements</h2>
              </div>
              <button
                type="button"
                onClick={() => setAchievementsOpen(true)}
                className="text-xs font-medium text-neutral-400 hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span>View All</span>
                <span>&rarr;</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-1 text-center">
              {achievements.map((ach) => {
                const Icon = ach.icon;
                return (
                  <div
                    key={ach.id}
                    className={`p-3 rounded-2xl ${ach.bg} border ${ach.border} flex flex-col items-center justify-center space-y-1.5 hover:scale-105 transition-transform`}
                  >
                    <Icon className={`w-5 h-5 ${ach.color}`} />
                    <span className="text-xs font-medium text-white leading-tight">{ach.title}</span>
                    <span className="text-[10px] text-neutral-400 leading-none">{ach.subtitle}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Let's Collaborate! Card */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-[#6b1cb0] via-[#8c1ea8] to-[#e6358e] text-white shadow-xl shadow-purple-500/20 relative overflow-hidden flex flex-col justify-between space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/20 shadow-md">
                <Handshake className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-white flex items-center gap-1.5">
                  <span>Let&apos;s Collaborate!</span>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                </h3>
                <p className="text-xs text-white/85 leading-relaxed mt-1">
                  Connect directly with hiring brands for active collaborations or explore new opportunities.
                </p>
              </div>
            </div>

            <Link
              href="/influencer/chats"
              className="w-full py-2.5 px-4 rounded-full bg-white hover:bg-neutral-100 !text-neutral-900 hover:!text-neutral-900 text-xs font-semibold text-center flex items-center justify-center gap-1.5 shadow-lg transition-transform active:scale-95 cursor-pointer"
            >
              <span className="!text-neutral-900">Connect Now</span>
              <span className="!text-neutral-900">&rarr;</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ADD PORTFOLIO SAMPLE MODAL */}
      <Dialog open={addSampleOpen} onOpenChange={setAddSampleOpen}>
        <DialogContent className={`max-w-md border rounded-2xl p-6 ${isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-[#0e0f19] border-white/10 text-white'}`}>
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">Add Portfolio Work Sample</DialogTitle>
            <DialogDescription className="text-xs text-neutral-400">
              Upload an image/reel video or paste a published campaign link.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveSample} className="space-y-3 mt-2">
            {sampleError && (
              <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-400">
                {sampleError}
              </div>
            )}
            <div>
              <label className="text-xs font-medium block mb-1">Title *</label>
              <input
                type="text"
                value={sampleTitle}
                onChange={(e) => setSampleTitle(e.target.value)}
                placeholder="e.g. Summer Fashion Lookbook Reel"
                className={`w-full h-10 px-3 rounded-xl border text-xs ${isLight ? 'bg-slate-50 border-slate-200 text-slate-900' : 'bg-white/5 border-white/10 text-white'}`}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-medium block mb-1">Platform</label>
                <select
                  value={samplePlatform}
                  onChange={(e) => setSamplePlatform(e.target.value)}
                  className={`w-full h-10 px-3 rounded-xl border text-xs ${isLight ? 'bg-slate-50 border-slate-200 text-slate-900' : 'bg-[#141523] border-white/10 text-white'}`}
                >
                  <option value="Instagram">Instagram</option>
                  <option value="YouTube">YouTube</option>
                  <option value="Facebook">Facebook</option>
                  <option value="LinkedIn">LinkedIn</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium block mb-1">Upload File</label>
                <label className="h-10 px-3 rounded-xl border border-[#be32ff]/40 bg-[#be32ff]/10 text-xs font-medium text-[#be32ff] flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#be32ff]/20">
                  {uploadingMedia ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                  <span>{uploadingMedia ? 'Uploading...' : 'Choose Media'}</span>
                  <input type="file" accept="image/*,video/*" onChange={handleUploadSampleFile} className="hidden" />
                </label>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium block mb-1">Media / Post URL</label>
              <input
                type="text"
                value={sampleUrl}
                onChange={(e) => setSampleUrl(e.target.value)}
                placeholder="https://... or uploaded file URL"
                className={`w-full h-10 px-3 rounded-xl border text-xs ${isLight ? 'bg-slate-50 border-slate-200 text-slate-900' : 'bg-white/5 border-white/10 text-white'}`}
              />
            </div>
            <div>
              <label className="text-xs font-medium block mb-1">Caption / Results</label>
              <textarea
                rows={3}
                value={sampleDesc}
                onChange={(e) => setSampleDesc(e.target.value)}
                placeholder="Brief context or campaign performance..."
                className={`w-full p-3 rounded-xl border text-xs ${isLight ? 'bg-slate-50 border-slate-200 text-slate-900' : 'bg-white/5 border-white/10 text-white'}`}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddSampleOpen(false)}
                className="px-4 py-2 rounded-xl border border-white/10 text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingSample || uploadingMedia}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-white text-xs font-medium cursor-pointer disabled:opacity-50"
              >
                {savingSample ? 'Saving...' : 'Save Sample'}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* EDIT SKILLS MODAL */}
      <Dialog open={editSkillsOpen} onOpenChange={setEditSkillsOpen}>
        <DialogContent className={`max-w-md border rounded-2xl p-6 ${isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-[#0e0f19] border-white/10 text-white'}`}>
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">Edit Creator Skills &amp; Niches</DialogTitle>
            <DialogDescription className="text-xs text-neutral-400">
              Select your core content categories saved directly to your Creator Profile.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="flex flex-wrap gap-2">
              {PRESET_SKILL_OPTIONS.map((opt) => {
                const selected = draftSkills.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleDraftSkill(opt)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#be32ff] text-white border-transparent'
                        : isLight
                          ? 'bg-slate-100 text-slate-700 border-slate-200'
                          : 'bg-white/5 text-neutral-300 border-white/10'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={customSkillInput}
                onChange={(e) => setCustomSkillInput(e.target.value)}
                placeholder="Add custom skill..."
                className={`flex-1 h-9 px-3 rounded-xl border text-xs ${isLight ? 'bg-slate-50 border-slate-200 text-slate-900' : 'bg-white/5 border-white/10 text-white'}`}
              />
              <button
                type="button"
                onClick={() => {
                  const v = customSkillInput.trim();
                  if (v && !draftSkills.includes(v)) {
                    setDraftSkills((prev) => [...prev, v]);
                    setCustomSkillInput('');
                  }
                }}
                className="px-3 rounded-xl bg-white/10 text-xs font-medium cursor-pointer"
              >
                Add
              </button>
            </div>
            {draftSkills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {draftSkills.map((sk) => (
                  <span key={sk} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#be32ff]/15 text-[#be32ff] text-[11px] font-medium">
                    {sk}
                    <button type="button" onClick={() => toggleDraftSkill(sk)} className="cursor-pointer">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditSkillsOpen(false)}
                className="px-4 py-2 rounded-xl border border-white/10 text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingSkills}
                onClick={() => void handleSaveSkills()}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-white text-xs font-medium cursor-pointer disabled:opacity-50"
              >
                {savingSkills ? 'Saving...' : 'Save Skills'}
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ACHIEVEMENTS BREAKDOWN MODAL */}
      <Dialog open={achievementsOpen} onOpenChange={setAchievementsOpen}>
        <DialogContent className={`max-w-md border rounded-2xl p-6 ${isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-[#0e0f19] border-white/10 text-white'}`}>
          <DialogHeader>
            <DialogTitle className="text-base font-semibold flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#fbbf24]" /> Creator Milestones &amp; Stats
            </DialogTitle>
            <DialogDescription className="text-xs text-neutral-400">
              Live progress calculated from your DhandhaGrow profile, socials, and collaborations.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2.5 mt-2 text-xs">
            {[
              { label: 'Profile Completion', val: `${completionPct}%` },
              { label: 'Connected Social Platforms', val: `${connectedCount}` },
              { label: 'Active Collaborations', val: `${activeDeals} (₹${activeDealValue.toLocaleString('en-IN')})` },
              { label: 'Completed Collaborations', val: `${liveDeals}` },
              { label: 'Total Verified Earnings', val: `₹${totalEarnings.toLocaleString('en-IN')}` },
              { label: 'Published Work Samples', val: `${portfolioItems.length}` },
              { label: 'Creator Rating', val: totalReviews > 0 ? `${avgRating.toFixed(1)} / 5 (${totalReviews} reviews)` : 'No reviews yet' },
            ].map((row) => (
              <div key={row.label} className={`flex items-center justify-between p-3 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/[0.03] border-white/10'}`}>
                <span className="text-neutral-400">{row.label}</span>
                <span className="font-semibold">{row.val}</span>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
