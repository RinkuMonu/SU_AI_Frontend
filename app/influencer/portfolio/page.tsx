"use client";

import React, { useState, useEffect } from 'react';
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
  MessageCircle,
  Zap,
  Trophy,
  Star,
  Crown,
  Rocket,
  Handshake,
  Edit3,
  ChevronDown,
  ArrowUpRight,
  Loader2
} from 'lucide-react';
import influencerService, { InfluencerProfile } from '@/services/influencer.service';
import { creatorOnboardingService } from '@/services/creator-onboarding.service';
import { useAuth } from '@/components/auth/AuthProvider';
import { generatePortfolioPdf } from '@/lib/portfolio-pdf';
import { useSiteTheme } from '@/components/theme/SiteThemeToggle';

export default function InfluencerPortfolioPage() {
  const { user } = useAuth();
  const { siteDark } = useSiteTheme();
  const isLight = !siteDark;
  const [profile, setProfile] = useState<InfluencerProfile | null>(null);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const [timeframe, setTimeframe] = useState('Last 6 Months');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [portfolioItems, setPortfolioItems] = useState<any[]>([]);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const timeframeOptions = ['Last 30 Days', 'Last 3 Months', 'Last 6 Months', 'Year to Date'];

  useEffect(() => {
    Promise.allSettled([
      influencerService.getMyProfile(),
      influencerService.getMyPortfolio(),
      influencerService.getAnalytics(),
    ]).then(([profRes, portRes, anaRes]) => {
      if (profRes.status === 'fulfilled' && profRes.value?.success && profRes.value.data) {
        setProfile(profRes.value.data);
      } else {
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
              engagement_rate: 0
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
    }).catch(() => {});
  }, [user]);

  const fullName = profile?.fullName || profile?.full_name || user?.name || 'Creator';
  const username = profile?.username?.replace(/^@/, '') || 'creator';
  const location = profile?.location || 'India';
  const rawAvatar =
    profile?.profile_image ||
    (profile as any)?.avatar ||
    (profile as any)?.avatar_url ||
    user?.avatar ||
    (user as any)?.profile_image ||
    (user as any)?.avatar_url ||
    '';
  const avatarUrl = (() => {
    if (!rawAvatar || typeof rawAvatar !== 'string') return '';
    const trimmed = rawAvatar.trim();
    if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return '';
    if (trimmed.startsWith('data:') || trimmed.startsWith('blob:') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      return trimmed;
    }
    const base = (process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');
    return `${base}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
  })();
  const showAvatarImg = Boolean(avatarUrl && failedAvatarUrl !== avatarUrl);

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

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
  const connectedCount = Number(analyticsData?.social_engagement?.connected_platforms_count ?? 0);

  // 4 Top Stats driven by real MongoDB profile & analytics
  const statCards = [
    {
      id: 'followers',
      label: 'Total Followers',
      value: fmtCount(liveFollowers),
      growth: `${connectedCount} social linked`,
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
      primaryWave: 'M 2,30 C 18,34 30,14 48,24 C 64,34 78,8 94,22 C 106,32 114,14 120,4',
      secondaryWave: 'M 2,34 C 18,24 30,32 48,16 C 64,24 78,16 94,28 C 106,18 114,8 120,10',
    },
    {
      id: 'engagement',
      label: 'Avg Engagement',
      value: `${liveEngagement.toFixed(2)}%`,
      growth: liveEngagement > 0 ? 'Live creator rate' : 'Add metrics in Profile',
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
      primaryWave: 'M 2,28 C 16,36 32,12 48,22 C 64,32 78,8 92,20 C 104,28 112,12 120,4',
      secondaryWave: 'M 2,32 C 16,24 32,34 48,16 C 64,24 78,14 92,28 C 104,18 112,10 120,8',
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
      primaryWave: 'M 2,30 C 14,32 26,14 40,24 C 54,32 66,10 80,22 C 94,32 108,12 120,4',
      secondaryWave: 'M 2,34 C 14,24 26,30 40,16 C 54,26 66,18 80,30 C 94,18 108,10 120,8',
    },
    {
      id: 'deals',
      label: 'Completed Deals',
      value: String(liveDeals),
      growth: `${Number(analyticsData?.collaboration_performance?.active_collaborations ?? 0)} active deals`,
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
      primaryWave: 'M 2,28 C 18,34 32,14 48,24 C 64,32 78,10 94,20 C 106,28 114,12 120,4',
      secondaryWave: 'M 2,32 C 18,22 32,32 48,16 C 64,24 78,14 94,28 C 106,18 114,10 120,8',
    },
  ];

  // Recent Posts showcase from MongoDB creator_portfolio (real items only)
  const recentPosts = portfolioItems.slice(0, 4).map((p, idx) => ({
    id: String(p.id || p._id || idx),
    title: p.title || p.caption || `Portfolio Deliverable ${idx + 1}`,
    image: p.media_url || p.thumbnail_url || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80',
    likes: String(p.likes_count || p.views_count || '0'),
    comments: String(p.comments_count || '0'),
  }));

  // Skills list derived from creator niches/category
  const profileNiches: string[] = Array.isArray((profile as any)?.niches) && (profile as any).niches.length > 0
    ? (profile as any).niches
    : (profile?.category ? [profile.category] : []);
  const skills = profileNiches.length > 0
    ? profileNiches
    : ['Content Creation', 'Brand Collaboration', 'Video Reels'];

  // Verified profile achievements based on real metrics
  const achievements = [
    {
      id: '1',
      title: connectedCount > 0 ? 'Connected' : 'Creator',
      subtitle: `${connectedCount} Social${connectedCount === 1 ? '' : 's'}`,
      icon: Star,
      color: 'text-[#be32ff]',
      border: 'border-[#be32ff]/30',
      bg: 'bg-[#be32ff]/10',
    },
    {
      id: '2',
      title: fmtCount(liveFollowers),
      subtitle: 'Followers',
      icon: Crown,
      color: 'text-[#fbbf24]',
      border: 'border-[#fbbf24]/30',
      bg: 'bg-[#fbbf24]/10',
    },
    {
      id: '3',
      title: `${liveDeals} Deals`,
      subtitle: 'Completed',
      icon: Rocket,
      color: 'text-[#10b981]',
      border: 'border-[#10b981]/30',
      bg: 'bg-[#10b981]/10',
    },
  ];

  const handleDownloadPortfolio = async () => {
    if (downloading) return;
    try {
      setDownloading(true);
      await generatePortfolioPdf({
        fullName,
        username,
        location,
        category: profile?.category || 'Fashion & Lifestyle',
        statCards: statCards.map((s) => ({
          label: s.label,
          value: s.value,
          growth: s.growth,
        })),
        skills,
        achievements: achievements.map((a) => ({
          title: a.title,
          subtitle: a.subtitle,
        })),
        recentPosts: recentPosts.map((p) => ({
          title: p.title,
          likes: p.likes,
          comments: p.comments,
        })),
      });
    } catch (err) {
      console.error('Failed to generate portfolio PDF:', err);
      if (typeof window !== 'undefined') window.print();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6 font-sans pb-1 max-w-7xl mx-auto w-full">
      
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

      {/* ========================================================
          HERO BANNER (Exact Replica of Image 1)
         ======================================================== */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-[#2a0e54] via-[#1b0a3b] to-[#450e63] p-6 sm:p-8 shadow-2xl">
        {/* Ambient abstract wave lighting */}
        <div className="absolute top-0 right-0 w-[30rem] h-[30rem] bg-[#be32ff]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[24rem] h-[24rem] bg-[#f0449b]/15 rounded-full blur-3xl pointer-events-none" />

        {/* Subtle decorative background wave line */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" viewBox="0 0 1200 300">
          <path d="M0,150 C300,280 600,20 900,180 C1050,260 1150,140 1200,160 L1200,300 L0,300 Z" fill="url(#waveGrad)" />
          <defs>
            <linearGradient id="waveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#be32ff" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#f0449b" stopOpacity="0.2" />
            </linearGradient>
          </defs>
        </svg>

        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
          {/* Left Details: Avatar + Bio info */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left flex-1 min-w-0">
            {/* Glowing Avatar */}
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
              <div className="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-[#38bdf8] text-white flex items-center justify-center border-2 border-[#1b0a3b] shadow-md">
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              </div>
            </div>

            {/* Content Details */}
            <div className="space-y-2.5 sm:space-y-3 min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-medium text-white tracking-normal">
                  {fullName}
                </h1>
                <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-[#38bdf8] shrink-0 fill-[#38bdf8]/20" />
              </div>

              <p className="text-sm sm:text-base text-neutral-200 font-medium tracking-wide">
                Fashion & Lifestyle Creator &nbsp;|&nbsp; Influencer
              </p>

              <p className="text-xs sm:text-sm text-neutral-300 italic tracking-wide">
                Trendy Fashion &bull; Beauty Tips &bull; Lifestyle Inspiration
              </p>

              <div className="flex items-center justify-center sm:justify-start gap-3 text-xs sm:text-sm text-neutral-300 pt-0.5">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#38bdf8] shrink-0" />
                  <span>{location}</span>
                </span>
                <span className="text-white/40">&bull;</span>
                <span className="text-neutral-300">250K+ Community</span>
              </div>

              {/* Tag Pills (Wrap cleanly on mobile, single row on larger screens) */}
              <div className="flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 pt-2 flex-wrap w-full">
                {['Fashion', 'Beauty', 'Lifestyle', 'Travel', 'Self Care'].map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 sm:px-3 py-1 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-[11px] sm:text-xs font-medium text-neutral-200 transition-all shrink-0 whitespace-nowrap shadow-xs cursor-default select-none"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Side: Attractive Creator Slogan Card (Photo Removed) */}
          <div className="hidden lg:flex items-center shrink-0 relative pr-1">
            <div className="relative overflow-hidden rounded-2xl bg-white/[0.05] border border-white/15 backdrop-blur-xl px-4 py-3.5 shadow-2xl text-right select-none min-w-[200px]">
              <div
                className="absolute inset-x-0 top-0 h-[2px]"
                style={{ background: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
              />
              <div className="pointer-events-none absolute -top-10 -right-10 w-28 h-28 rounded-full bg-pink-500/20 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-10 -left-10 w-24 h-24 rounded-full bg-purple-500/15 blur-2xl" />

              <div className="relative z-10 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-normal uppercase tracking-wider text-purple-200 mb-2.5">
                <Sparkles className="w-3 h-3 text-[#f0449b]" />
                <span>Creator Mantra</span>
              </div>

              <div className="relative z-10 space-y-0.5">
                <span className="block text-xl xl:text-2xl font-serif italic text-white leading-tight tracking-wide">
                  Dream Big,
                </span>
                <span className="flex items-center justify-end gap-1.5 text-xl xl:text-2xl font-serif italic leading-tight tracking-wide">
                  <span
                    style={{ backgroundImage: "linear-gradient(90deg, #fc9a5d 0%, #f0449b 45%, #be32ff 85%, #7d36fa 100%)" }}
                    className="inline-block bg-clip-text text-transparent"
                  >
                    Create More
                  </span>
                  <Heart className="w-4 h-4 text-[#f0449b] fill-[#f0449b] shrink-0" />
                </span>
              </div>

              <p className="relative z-10 mt-2 text-[11px] font-normal text-purple-200/75 tracking-wide">
                Crafting stories that inspire &amp; convert
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          4 STATS CARDS (Exact Replica of Image 1 - Animated Glowing Cards)
         ======================================================== */}
      <style>{`
        @keyframes laserFlowAnim {
          0% {
            stroke-dashoffset: 240;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }
        @keyframes waveUndulatePrimary {
          0%, 100% {
            transform: translateY(0px) scaleY(1);
          }
          50% {
            transform: translateY(-3.5px) scaleY(1.18);
          }
        }
        @keyframes waveUndulateSecondary {
          0%, 100% {
            transform: translateY(0px) scaleY(1.08);
          }
          50% {
            transform: translateY(3px) scaleY(0.92);
          }
        }
        @keyframes flareBeaconPulse {
          0%, 100% {
            opacity: 0.65;
            transform: scaleX(1);
          }
          50% {
            opacity: 1;
            transform: scaleX(1.35);
          }
        }
        @keyframes chartLaserFollowers {
          0% {
            stroke-dashoffset: 650;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }
        @keyframes chartLaserReach {
          0% {
            stroke-dashoffset: 650;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }
        @keyframes chartLaserEngagement {
          0% {
            stroke-dashoffset: 650;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }
        @keyframes chartAreaGlow {
          0%, 100% {
            opacity: 0.65;
          }
          50% {
            opacity: 1;
          }
        }
        @keyframes verticalGuideShimmer {
          0%, 100% {
            opacity: 0.25;
            stroke-dashoffset: 0;
          }
          50% {
            opacity: 0.85;
            stroke-dashoffset: 8;
          }
        }
      `}</style>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className={`p-4 sm:p-5 rounded-2xl ${card.cardBg} border ${card.border} transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-2xl relative overflow-hidden flex flex-col justify-between group min-h-[120px] cursor-default`}
            >
              {/* Top border glowing pinpoint lens flare (Exact Image 1 signature light) */}
              <div 
                className={`absolute top-0 ${card.flarePos} w-16 h-[2.5px] ${card.flareColor} rounded-full z-20`} 
                style={{ animation: 'flareBeaconPulse 2.8s ease-in-out infinite' }}
              />
              <div 
                className={`absolute -top-3 ${card.flarePos} w-20 h-8 ${card.flareGlow} blur-lg pointer-events-none opacity-85`} 
                style={{ animation: 'flareBeaconPulse 2.8s ease-in-out infinite' }}
              />

              {/* Corner Ambient Glowing Backlights with Pulse Animation */}
              <div className={`absolute -top-10 -left-10 w-28 h-28 rounded-full ${card.glowBg} blur-2xl pointer-events-none animate-pulse`} />
              <div className={`absolute -bottom-8 -right-8 w-24 h-24 rounded-full ${card.glowBg} blur-2xl pointer-events-none opacity-60 group-hover:opacity-100 transition-opacity`} />

              {/* Main Info Row: Glowing Squircle Icon + Text Data */}
              <div className="flex items-center gap-3.5 relative z-10">
                {/* Glowing Icon Container with Hover Bounce & Scale */}
                <div className={`w-12 h-12 rounded-2xl ${card.iconBg} ${card.iconShadow} flex items-center justify-center shrink-0 text-white transition-all duration-300 group-hover:scale-110 group-hover:-rotate-3`}>
                  <Icon className="w-5 h-5 stroke-[2.2] drop-shadow-md" />
                </div>

                {/* Details */}
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-neutral-300 font-medium truncate">
                    {card.label}
                  </p>
                  <p className="text-2xl sm:text-[26px] font-medium text-white tracking-tight leading-tight mt-0.5 group-hover:text-white/95 transition-colors">
                    {card.value}
                  </p>
                </div>
              </div>

              {/* Bottom Row: Growth indicator & Active Animated Neon Sparkline */}
              <div className="flex items-end justify-between pt-2.5 mt-1 relative z-10 gap-1.5">
                <span className="text-[11px] text-emerald-400 font-medium flex items-center gap-0.5 shrink-0 pb-0.5 group-hover:translate-x-0.5 transition-transform">
                  <span className="text-xs font-bold group-hover:-translate-y-0.5 transition-transform duration-200">&uarr;</span> {card.growth}
                </span>

                {/* Animated Glowing Dual-Layer Neon Wavy Line */}
                <div className="relative w-24 sm:w-28 h-9 -mb-1 shrink-0 group-hover:scale-105 transition-transform duration-300">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 120 38" fill="none">
                    {/* Layer 1: Ambient background wave (dimmer, smoother secondary wave matching Image 1) */}
                    <path
                      d={card.secondaryWave}
                      stroke={card.waveColor}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="opacity-30"
                      style={{
                        animation: 'waveUndulateSecondary 3.8s ease-in-out infinite',
                        transformOrigin: 'bottom right'
                      }}
                    />

                    {/* Layer 2: Glowing blur shadow of primary wave */}
                    <path
                      d={card.primaryWave}
                      stroke={card.waveColor}
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="opacity-50 blur-[3.5px]"
                      style={{
                        animation: 'waveUndulatePrimary 3s ease-in-out infinite',
                        transformOrigin: 'bottom right'
                      }}
                    />

                    {/* Layer 3: Main crisp neon wave line */}
                    <path
                      d={card.primaryWave}
                      stroke={card.waveColor}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="opacity-90"
                      style={{
                        animation: 'waveUndulatePrimary 3s ease-in-out infinite',
                        transformOrigin: 'bottom right'
                      }}
                    />

                    {/* Layer 4: Running Electric White Laser Pulse (visibly flowing along the wave!) */}
                    <path
                      d={card.primaryWave}
                      stroke="#ffffff"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="36 140"
                      style={{
                        animation: 'laserFlowAnim 2.2s linear infinite, waveUndulatePrimary 3s ease-in-out infinite',
                        transformOrigin: 'bottom right',
                        filter: `drop-shadow(0 0 6px ${card.waveColor})`
                      }}
                    />
                  </svg>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* ========================================================
          MAIN CONTENT 2-COLUMN GRID (Left: Performance + Posts | Right: Skills + Achievements + Collab)
         ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* LEFT COLUMN (approx 65% width) */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-5">
          
          {/* Performance Overview Card */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#0e0f19] border border-white/10 shadow-lg space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-white/5">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#38bdf8]" />
                <h2 className="text-sm sm:text-base font-medium text-white">
                  Performance Overview
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Timeframe Dropdown */}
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
                    <div className="absolute right-0 top-full mt-1.5 z-50 w-36 rounded-xl bg-[#141523] border border-white/10 shadow-2xl py-1 backdrop-blur-md">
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
                              : 'text-neutral-300 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Graph Legend */}
                <div className="flex items-center gap-2.5 text-[11px] text-neutral-400">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#be32ff]" />
                    <span>Followers</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#00d2ff]" />
                    <span>Reach</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#10b981]" />
                    <span>Engagement</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Dynamic SVG Multi-Line Chart driven by live backend analyticsData */}
            {(() => {
              const rawSeries: any[] = Array.isArray(analyticsData?.monthly_growth) ? analyticsData.monthly_growth : [];
              const series = rawSeries.length > 0
                ? rawSeries.slice(-6)
                : [
                    { month: 'Start', followers: 0, earnings: 0, engagement: 0 },
                    { month: 'Live', followers: liveFollowers, earnings: Number(analyticsData?.collaboration_performance?.total_earnings ?? 0), engagement: liveEngagement },
                  ];
              const ptsCount = Math.max(2, series.length);
              const xStart = 60;
              const xEnd = 570;
              const yTop = 30;
              const yBot = 180;
              const ySpan = yBot - yTop;

              const folVals = series.map((s) => Number(s.followers ?? liveFollowers ?? 0));
              const reachVals = series.map((s) => Number(s.earnings ?? (Number(s.followers ?? 0) * (Number(s.engagement ?? liveEngagement) / 100))));
              const engVals = series.map((s) => Number(s.engagement ?? liveEngagement ?? 0));

              const maxPrimary = Math.max(10, ...folVals, ...reachVals);
              const maxEng = Math.max(10, ...engVals);
              const fmtAxis = (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}K` : String(Math.round(v)));
              const toX = (idx: number) => xStart + ((xEnd - xStart) * idx) / Math.max(1, ptsCount - 1);
              const toYPrimary = (val: number) => yBot - (Math.min(Math.max(0, val), maxPrimary) / maxPrimary) * ySpan;
              const toYEng = (val: number) => yBot - (Math.min(Math.max(0, val), maxEng) / maxEng) * ySpan;

              const buildLine = (vals: number[], yFn: (v: number) => number) =>
                vals.map((v, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${yFn(v).toFixed(1)}`).join(' ');

              const folPath = buildLine(folVals, toYPrimary);
              const folArea = `${folPath} L${toX(ptsCount - 1).toFixed(1)},${yBot} L${toX(0).toFixed(1)},${yBot} Z`;
              const reachPath = buildLine(reachVals, toYPrimary);
              const engPath = buildLine(engVals, toYEng);
              const lastIdx = ptsCount - 1;
              const lastX = toX(lastIdx);

              return (
                <div className="w-full pt-2">
                  <svg className="w-full h-52 sm:h-64 overflow-visible" viewBox="0 0 600 220" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="purpleGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#be32ff" stopOpacity="0.32" />
                        <stop offset="100%" stopColor="#be32ff" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {[0, 0.33, 0.66, 1].map((frac, idx) => {
                      const y = yTop + ySpan * frac;
                      return (
                        <React.Fragment key={idx}>
                          <line x1="40" y1={y} x2="590" y2={y} stroke={isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.07)'} strokeDasharray={idx < 3 ? '4 4' : undefined} />
                          <text x="32" y={y + 4} textAnchor="end" fill={isLight ? '#64748b' : 'rgba(255,255,255,0.4)'} fontSize="10">
                            {fmtAxis(maxPrimary * (1 - frac))}
                          </text>
                        </React.Fragment>
                      );
                    })}

                    <line x1={lastX} y1="25" x2={lastX} y2={yBot} stroke="#be32ff" strokeWidth="1.5" strokeDasharray="4 4" style={{ animation: 'verticalGuideShimmer 2.4s ease-in-out infinite' }} />
                    <path d={folArea} fill="url(#purpleGrad)" style={{ animation: 'chartAreaGlow 3.5s ease-in-out infinite' }} />

                    <path d={folPath} fill="none" stroke="#be32ff" strokeWidth="6" strokeLinecap="round" className="opacity-45 blur-[3px]" />
                    <path d={folPath} fill="none" stroke="#be32ff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

                    <path d={reachPath} fill="none" stroke="#00d2ff" strokeWidth="5" strokeLinecap="round" className="opacity-40 blur-[3px]" />
                    <path d={reachPath} fill="none" stroke="#00d2ff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />

                    <path d={engPath} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

                    {series.map((pt, idx) => (
                      <React.Fragment key={idx}>
                        <circle cx={toX(idx)} cy={toYPrimary(folVals[idx])} r="4" fill="#be32ff" stroke="#0e0f19" strokeWidth="2" />
                        <circle cx={toX(idx)} cy={toYPrimary(reachVals[idx])} r="3.5" fill="#00d2ff" stroke="#0e0f19" strokeWidth="1.5" />
                        <circle cx={toX(idx)} cy={toYEng(engVals[idx])} r="3.5" fill="#10b981" stroke="#0e0f19" strokeWidth="1.5" />
                        <text
                          x={toX(idx)}
                          y="205"
                          textAnchor="middle"
                          fill={idx === lastIdx ? (isLight ? '#0f172a' : 'rgba(255,255,255,0.9)') : (isLight ? '#64748b' : 'rgba(255,255,255,0.4)')}
                          fontSize="10"
                          fontWeight={idx === lastIdx ? '600' : '400'}
                        >
                          {pt.month || `M${idx + 1}`}
                        </text>
                      </React.Fragment>
                    ))}
                  </svg>
                </div>
              );
            })()}
          </div>

          {/* Recent Posts Card */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#0e0f19] border border-white/10 shadow-lg space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-[#f0449b]" />
                <h2 className="text-sm sm:text-base font-medium text-white">
                  Recent Posts
                </h2>
              </div>
              <Link
                href="/influencer/analytics"
                className="text-xs font-medium text-[#be32ff] hover:text-[#d87aff] flex items-center gap-1 transition-colors"
              >
                <span>Analytics</span>
                <span>&rarr;</span>
              </Link>
            </div>

            {/* 4 Cards Grid or Empty State */}
            {recentPosts.length === 0 ? (
              <div className="py-8 px-4 rounded-xl border border-white/5 bg-white/[0.02] text-center space-y-2">
                <p className="text-xs font-medium text-neutral-200">No portfolio posts added yet</p>
                <p className="text-[11px] text-neutral-400">
                  Showcase your best campaign deliverables or add portfolio work from your collaborations.
                </p>
              </div>
            ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {recentPosts.map((post) => (
                <div
                  key={post.id}
                  className="rounded-xl overflow-hidden relative group border border-white/5 bg-black/40 aspect-[4/5]"
                >
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />

                  {/* Likes and Comments Overlay */}
                  <div className={`absolute bottom-2 left-2 right-2 flex items-center justify-between text-[10px] font-medium ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    <span className={`flex items-center gap-1 backdrop-blur-md px-1.5 py-0.5 rounded-md ${isLight ? 'bg-white/95 text-slate-900 border border-slate-200/80 shadow-xs' : 'bg-black/50 text-white'}`}>
                      <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
                      <span className={isLight ? 'text-slate-900 font-semibold' : ''}>{post.likes}</span>
                    </span>
                    <span className={`flex items-center gap-1 backdrop-blur-md px-1.5 py-0.5 rounded-md ${isLight ? 'bg-white/95 text-slate-900 border border-slate-200/80 shadow-xs' : 'bg-black/50 text-white'}`}>
                      <MessageCircle className={`w-3 h-3 ${isLight ? 'text-sky-600' : 'text-[#38bdf8]'}`} />
                      <span className={isLight ? 'text-slate-900 font-semibold' : ''}>{post.comments}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN (approx 35% width) */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-5">
          
          {/* My Skills Card */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#0e0f19] border border-white/10 shadow-lg space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-[#38bdf8]" />
                <h2 className="text-sm sm:text-base font-medium text-white">
                  My Skills
                </h2>
              </div>
              <Link
                href="/influencer/profile"
                className="text-xs font-medium text-neutral-400 hover:text-white flex items-center gap-1 transition-colors"
              >
                <Edit3 className="w-3 h-3" />
                <span>Edit</span>
              </Link>
            </div>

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
          </div>

          {/* Achievements Card */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#0e0f19] border border-white/10 shadow-lg space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#fbbf24]" />
                <h2 className="text-sm sm:text-base font-medium text-white">
                  Achievements
                </h2>
              </div>
              <Link
                href="/influencer/collaborations"
                className="text-xs font-medium text-neutral-400 hover:text-white flex items-center gap-1 transition-colors"
              >
                <span>View All</span>
                <span>&rarr;</span>
              </Link>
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
                    <span className="text-xs font-medium text-white leading-tight">
                      {ach.title}
                    </span>
                    <span className="text-[10px] text-neutral-400 leading-none">
                      {ach.subtitle}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Let's Collaborate! Card (Image 1 replica) */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-[#6b1cb0] via-[#8c1ea8] to-[#e6358e] text-white shadow-xl shadow-purple-500/20 relative overflow-hidden flex flex-col justify-between space-y-5">
            {/* Ambient decorative glow and icon */}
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
                  Work together for amazing brand campaigns and creative projects.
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

    </div>
  );
}
