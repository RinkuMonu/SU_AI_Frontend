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
  const timeframeOptions = ['Last 30 Days', 'Last 3 Months', 'Last 6 Months', 'Year to Date'];

  useEffect(() => {
    influencerService.getMyProfile().then(res => {
      if (res?.success && res.data) {
        setProfile(res.data);
      } else {
        creatorOnboardingService.loadOnboardingData(user).then((local) => {
          if (local) {
            setProfile({
              fullName: local.fullName,
              username: local.username,
              bio: local.bio,
              location: local.location,
              category: local.niches?.[0],
              follower_count: 85000,
              engagement_rate: 4.8
            } as any);
          }
        }).catch(() => {});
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

  // 4 Top Stats with custom theme and animated dual-layer wavy sparklines matching Image 1
  const statCards = [
    {
      id: 'followers',
      label: 'Total Followers',
      value: '85.4K',
      growth: '+12% vs last month',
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
      value: '4.82%',
      growth: '+2.3% vs last month',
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
      label: 'Monthly Reach',
      value: '320K',
      growth: '+84% vs last month',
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
      value: '28',
      growth: '100% success rate',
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

  // Recent Posts showcase matching Image 1
  const recentPosts = [
    {
      id: '1',
      title: 'Aesthetic Linen & Denim Edit',
      image: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=600&q=80',
      likes: '12.5K',
      comments: '842',
    },
    {
      id: '2',
      title: 'Botanical Radiance Skincare Routine',
      image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80',
      likes: '18.7K',
      comments: '1.1K',
    },
    {
      id: '3',
      title: 'Parisian Trench Lookbook',
      image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80',
      likes: '22.3K',
      comments: '1.4K',
    },
    {
      id: '4',
      title: 'Heritage Travel Diaries: Seville',
      image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=600&q=80',
      likes: '15.8K',
      comments: '921',
    },
  ];

  // Skills list matching Image 1
  const skills = [
    'Fashion & Beauty',
    'Content Creation',
    'Social Media Growth',
    'Video Editing',
    'Trend Analysis',
    'Brand Collaboration',
  ];

  // Achievements list matching Image 1
  const achievements = [
    {
      id: '1',
      title: 'Top Creator',
      subtitle: '2025',
      icon: Star,
      color: 'text-[#be32ff]',
      border: 'border-[#be32ff]/30',
      bg: 'bg-[#be32ff]/10',
    },
    {
      id: '2',
      title: '100K+',
      subtitle: 'Followers',
      icon: Crown,
      color: 'text-[#fbbf24]',
      border: 'border-[#fbbf24]/30',
      bg: 'bg-[#fbbf24]/10',
    },
    {
      id: '3',
      title: 'Top Performer',
      subtitle: 'Q3 2025',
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

            {/* Glowing SVG Multi-Line Chart with Live Animated Lasers & Pulsing Points */}
            <div className="w-full pt-2">
              <svg className="w-full h-52 sm:h-64 overflow-visible" viewBox="0 0 600 220" preserveAspectRatio="none">
                <defs>
                  {/* Gradients for glow */}
                  <linearGradient id="purpleGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#be32ff" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#be32ff" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="reachGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00d2ff" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#00d2ff" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Dashed Horizontal Grid Lines */}
                <line x1="40" y1="30" x2="590" y2="30" stroke={isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.07)'} strokeDasharray="4 4" />
                <line x1="40" y1="80" x2="590" y2="80" stroke={isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.07)'} strokeDasharray="4 4" />
                <line x1="40" y1="130" x2="590" y2="130" stroke={isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.07)'} strokeDasharray="4 4" />
                <line x1="40" y1="180" x2="590" y2="180" stroke={isLight ? 'rgba(15,23,42,0.12)' : 'rgba(255,255,255,0.07)'} />

                {/* Y-axis Labels */}
                <text x="32" y="34" textAnchor="end" fill={isLight ? '#64748b' : 'rgba(255,255,255,0.4)'} fontSize="10">150K</text>
                <text x="32" y="84" textAnchor="end" fill={isLight ? '#64748b' : 'rgba(255,255,255,0.4)'} fontSize="10">100K</text>
                <text x="32" y="134" textAnchor="end" fill={isLight ? '#64748b' : 'rgba(255,255,255,0.4)'} fontSize="10">50K</text>
                <text x="32" y="184" textAnchor="end" fill={isLight ? '#64748b' : 'rgba(255,255,255,0.4)'} fontSize="10">0K</text>

                {/* Vertical Active Beacon Guide Line at November */}
                <line
                  x1="570"
                  y1="25"
                  x2="570"
                  y2="180"
                  stroke="#be32ff"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  style={{ animation: 'verticalGuideShimmer 2.4s ease-in-out infinite' }}
                />

                {/* Area Fills with breathing glow */}
                <path
                  d="M60,140 C140,80 220,110 320,130 C420,150 500,100 570,95 L570,180 L60,180 Z"
                  fill="url(#purpleGrad)"
                  style={{ animation: 'chartAreaGlow 3.5s ease-in-out infinite' }}
                />

                {/* ================= Line 1: Followers (Purple) ================= */}
                {/* 1. Blur Glow Layer */}
                <path
                  d="M60,140 C140,80 220,110 320,130 C420,150 500,100 570,95"
                  fill="none"
                  stroke="#be32ff"
                  strokeWidth="6"
                  strokeLinecap="round"
                  className="opacity-45 blur-[3px]"
                />
                {/* 2. Base Solid Line */}
                <path
                  d="M60,140 C140,80 220,110 320,130 C420,150 500,100 570,95"
                  fill="none"
                  stroke="#be32ff"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                {/* 3. Flowing Electric Neon Laser Pulse */}
                <path
                  d="M60,140 C140,80 220,110 320,130 C420,150 500,100 570,95"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray="50 550"
                  style={{
                    animation: 'chartLaserFollowers 2.8s linear infinite',
                    filter: 'drop-shadow(0 0 8px #be32ff)'
                  }}
                />

                {/* ================= Line 2: Reach (Cyan) ================= */}
                {/* 1. Blur Glow Layer */}
                <path
                  d="M60,110 C150,135 240,115 340,145 C440,175 510,130 570,120"
                  fill="none"
                  stroke="#00d2ff"
                  strokeWidth="6"
                  strokeLinecap="round"
                  className="opacity-40 blur-[3px]"
                />
                {/* 2. Base Solid Line */}
                <path
                  d="M60,110 C150,135 240,115 340,145 C440,175 510,130 570,120"
                  fill="none"
                  stroke="#00d2ff"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                {/* 3. Flowing Electric Neon Laser Pulse */}
                <path
                  d="M60,110 C150,135 240,115 340,145 C440,175 510,130 570,120"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray="45 550"
                  style={{
                    animation: 'chartLaserReach 3.2s linear infinite',
                    animationDelay: '0.6s',
                    filter: 'drop-shadow(0 0 8px #00d2ff)'
                  }}
                />

                {/* ================= Line 3: Engagement (Emerald) ================= */}
                {/* 1. Blur Glow Layer */}
                <path
                  d="M60,165 C150,150 240,160 340,152 C440,145 510,155 570,148"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="5"
                  strokeLinecap="round"
                  className="opacity-40 blur-[3px]"
                />
                {/* 2. Base Solid Line */}
                <path
                  d="M60,165 C150,150 240,160 340,152 C440,145 510,155 570,148"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                {/* 3. Flowing Electric Neon Laser Pulse */}
                <path
                  d="M60,165 C150,150 240,160 340,152 C440,145 510,155 570,148"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="40 550"
                  style={{
                    animation: 'chartLaserEngagement 2.6s linear infinite',
                    animationDelay: '1.2s',
                    filter: 'drop-shadow(0 0 7px #10b981)'
                  }}
                />

                {/* Intermediate Plot Circles on Followers Line */}
                <circle cx="60" cy="140" r="4" fill="#be32ff" stroke="#0e0f19" strokeWidth="2" className="transition-transform hover:scale-125" />
                <circle cx="170" cy="98" r="4" fill="#be32ff" stroke="#0e0f19" strokeWidth="2" className="transition-transform hover:scale-125" />
                <circle cx="280" cy="120" r="4" fill="#be32ff" stroke="#0e0f19" strokeWidth="2" className="transition-transform hover:scale-125" />
                <circle cx="390" cy="142" r="4" fill="#be32ff" stroke="#0e0f19" strokeWidth="2" className="transition-transform hover:scale-125" />
                <circle cx="500" cy="100" r="4" fill="#be32ff" stroke="#0e0f19" strokeWidth="2" className="transition-transform hover:scale-125" />

                {/* November Endpoint: Expanding Animated Radar Ripple Waves */}
                {/* Followers Ripple 1 */}
                <circle cx="570" cy="95" r="5" fill="none" stroke="#be32ff" strokeWidth="2">
                  <animate attributeName="r" values="5;24" dur="2.2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.9;0" dur="2.2s" repeatCount="indefinite" />
                </circle>
                {/* Followers Ripple 2 */}
                <circle cx="570" cy="95" r="5" fill="none" stroke="#ffffff" strokeWidth="1.5">
                  <animate attributeName="r" values="5;24" dur="2.2s" begin="0.7s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.8;0" dur="2.2s" begin="0.7s" repeatCount="indefinite" />
                </circle>

                {/* Reach Ripple */}
                <circle cx="570" cy="120" r="4" fill="none" stroke="#00d2ff" strokeWidth="2">
                  <animate attributeName="r" values="4;18" dur="2.5s" begin="0.3s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.85;0" dur="2.5s" begin="0.3s" repeatCount="indefinite" />
                </circle>

                {/* Engagement Ripple */}
                <circle cx="570" cy="148" r="4" fill="none" stroke="#10b981" strokeWidth="2">
                  <animate attributeName="r" values="4;16" dur="2.7s" begin="0.9s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.85;0" dur="2.7s" begin="0.9s" repeatCount="indefinite" />
                </circle>

                {/* November Center Solid Endpoints with Glowing Outer Rings */}
                <circle cx="570" cy="95" r="5.5" fill="#be32ff" stroke="#ffffff" strokeWidth="2.5" className="filter drop-shadow-[0_0_8px_#be32ff]" />
                <circle cx="570" cy="120" r="4" fill="#00d2ff" stroke="#0e0f19" strokeWidth="2" className="filter drop-shadow-[0_0_6px_#00d2ff]" />
                <circle cx="570" cy="148" r="4" fill="#10b981" stroke="#0e0f19" strokeWidth="2" className="filter drop-shadow-[0_0_6px_#10b981]" />

                {/* X-axis Labels */}
                <text x="60" y="205" textAnchor="middle" fill={isLight ? '#64748b' : 'rgba(255,255,255,0.4)'} fontSize="10">Jun</text>
                <text x="165" y="205" textAnchor="middle" fill={isLight ? '#64748b' : 'rgba(255,255,255,0.4)'} fontSize="10">Jul</text>
                <text x="270" y="205" textAnchor="middle" fill={isLight ? '#64748b' : 'rgba(255,255,255,0.4)'} fontSize="10">Aug</text>
                <text x="375" y="205" textAnchor="middle" fill={isLight ? '#64748b' : 'rgba(255,255,255,0.4)'} fontSize="10">Sep</text>
                <text x="480" y="205" textAnchor="middle" fill={isLight ? '#64748b' : 'rgba(255,255,255,0.4)'} fontSize="10">Oct</text>
                <text x="570" y="205" textAnchor="middle" fill={isLight ? '#0f172a' : 'rgba(255,255,255,0.9)'} fontSize="10" fontWeight="600">Nov</text>
              </svg>
            </div>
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
              <button
                type="button"
                className="text-xs font-medium text-[#be32ff] hover:text-[#d87aff] flex items-center gap-1 transition-colors"
              >
                <span>View All</span>
                <span>&rarr;</span>
              </button>
            </div>

            {/* 4 Cards Grid */}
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
              <button
                type="button"
                className="text-xs font-medium text-neutral-400 hover:text-white flex items-center gap-1 transition-colors"
              >
                <Edit3 className="w-3 h-3" />
                <span>Edit</span>
              </button>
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
              <button
                type="button"
                className="text-xs font-medium text-neutral-400 hover:text-white flex items-center gap-1 transition-colors"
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
