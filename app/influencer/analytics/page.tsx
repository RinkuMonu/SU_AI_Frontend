"use client";

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { 
  BarChart3, 
  BarChart2,
  TrendingUp, 
  Users, 
  Eye, 
  Heart, 
  Share2, 
  Sparkles, 
  Star,
  Bell, 
  Calendar,
  ArrowRight,
  ChevronDown,
  Info,
  Play,
  MessageCircle,
  Send,
  Video,
  CheckCheck,
  MessageSquare,
  Briefcase
} from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider';
import { useSiteTheme } from '@/components/theme/SiteThemeToggle';
import influencerService from '@/services/influencer.service';

type Timeframe = '7D' | '30D' | '90D' | '1Y';

export default function InfluencerAnalyticsPage() {
  const { user } = useAuth();
  const { siteDark } = useSiteTheme();
  const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>('30D');
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);
  const [selectedDateRange, setSelectedDateRange] = useState('Last 30 Days');

  const notificationRef = useRef<HTMLDivElement>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [serverNotifications, setServerNotifications] = useState<any[]>([]);
  const [readNotificationIds, setReadNotificationIds] = useState<Record<string, boolean>>({});
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [topPortfolioItem, setTopPortfolioItem] = useState<any>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowNotifications(false);
    };
    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [showNotifications]);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      setNotificationsLoading(true);
      try {
        const [notifRes, analyticsRes, portfolioRes] = await Promise.allSettled([
          influencerService.getNotifications(1, 15),
          influencerService.getAnalytics(),
          influencerService.getMyPortfolio(),
        ]);
        if (!active) return;
        if (notifRes.status === 'fulfilled' && Array.isArray(notifRes.value?.notifications)) {
          setServerNotifications(notifRes.value.notifications);
          const serverReads: Record<string, boolean> = {};
          for (const n of notifRes.value.notifications) {
            if (n.is_read) serverReads[`srv-${n.id}`] = true;
          }
          setReadNotificationIds((prev) => ({ ...prev, ...serverReads }));
        }
        if (analyticsRes.status === 'fulfilled' && analyticsRes.value?.data) {
          setAnalyticsData(analyticsRes.value.data);
        }
        if (portfolioRes.status === 'fulfilled' && Array.isArray(portfolioRes.value?.items) && portfolioRes.value.items.length > 0) {
          const sorted = [...portfolioRes.value.items].sort(
            (a: any, b: any) => Number(b.views_count || b.likes_count || 0) - Number(a.views_count || a.likes_count || 0)
          );
          setTopPortfolioItem(sorted[0]);
        }
      } catch {
        // Silently handle fetch failure
      } finally {
        if (active) setNotificationsLoading(false);
      }
    };
    void loadData();
    return () => {
      active = false;
    };
  }, []);

  const notifications = useMemo(() => {
    return serverNotifications.map((sn) => {
      const lowerType = (sn.type || '').toLowerCase();
      return {
        id: `srv-${sn.id}`,
        title: sn.title || 'Marketplace Notification',
        description: sn.message || '',
        timestamp: sn.created_at || '',
        href:
          sn.action_url ||
          (lowerType.includes('chat') || lowerType.includes('message')
            ? '/influencer/chats'
            : lowerType.includes('collab') || lowerType.includes('offer')
            ? '/influencer/opportunities'
            : '/influencer/notifications'),
        type:
          lowerType.includes('chat') || lowerType.includes('message')
            ? 'message'
            : lowerType.includes('offer') || lowerType.includes('invite')
            ? 'offer'
            : 'collaboration',
      };
    });
  }, [serverNotifications]);

  const unreadNotificationCount = useMemo(
    () => notifications.filter((n) => !readNotificationIds[n.id]).length,
    [notifications, readNotificationIds]
  );

  const markNotificationRead = (id: string) => {
    setReadNotificationIds((prev) => ({ ...prev, [id]: true }));
    if (id.startsWith('srv-')) {
      const rawId = id.slice(4);
      influencerService.markNotificationRead(rawId).catch(() => {});
    }
  };

  const markAllNotificationsRead = () => {
    const updated: Record<string, boolean> = { ...readNotificationIds };
    for (const n of notifications) {
      updated[n.id] = true;
    }
    setReadNotificationIds(updated);
    influencerService.markAllNotificationsRead().catch(() => {});
  };

  const formatRelativeTime = (iso?: string) => {
    if (!iso) return 'Just now';
    const diffMs = Date.now() - new Date(iso).getTime();
    if (Number.isNaN(diffMs) || diffMs < 60000) return 'Just now';
    const mins = Math.floor(diffMs / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  };

  const dateRangeOptions = [
    'Last 7 Days',
    'Last 30 Days',
    'Last 90 Days',
    'Year to Date',
    'All Time'
  ];

  const totalFollowersVal = Number(analyticsData?.social_engagement?.total_followers ?? 0);
  const avgEngagementVal = Number(analyticsData?.social_engagement?.engagement_rate ?? 0);
  const profileViewsVal = Number(analyticsData?.profile_views ?? 0);
  const totalEarningsVal = Number(analyticsData?.collaboration_performance?.total_earnings ?? 0);
  const activeCollabsVal = Number(analyticsData?.collaboration_performance?.active_collaborations ?? 0);
  const completedCollabsVal = Number(analyticsData?.collaboration_performance?.completed_collaborations ?? 0);
  const connectedPlatsVal = Number(analyticsData?.social_engagement?.connected_platforms_count ?? 0);

  // 4 Top Stats driven by live backend analytics
  const statCards = [
    {
      id: 'followers',
      label: 'Total Followers',
      value: totalFollowersVal.toLocaleString('en-IN'),
      growth: `${connectedPlatsVal} connected platform${connectedPlatsVal === 1 ? '' : 's'}`,
      growthColor: 'text-[#38bdf8]',
      icon: Users,
      cardBg: 'bg-gradient-to-b from-[#2a0e54] via-[#1a0b36] to-[#0e0f19]',
      border: 'border-purple-500/30 hover:border-purple-500/60 shadow-purple-950/40',
      iconBg: 'bg-gradient-to-tr from-[#6b21a8] to-[#a855f7]',
      iconShadow: 'shadow-lg shadow-purple-500/30',
      waveColor: '#be32ff',
      wavePath: 'M 0,25 C 20,32 35,14 55,22 C 75,30 90,8 110,18 C 122,26 130,10 140,4',
    },
    {
      id: 'engagement',
      label: 'Avg Engagement Rate',
      value: `${avgEngagementVal.toFixed(1)}%`,
      growth: analyticsData?.audience_insights?.has_verified_metrics ? 'Verified creator metrics' : 'Connect social for live rate',
      growthColor: 'text-emerald-400',
      icon: Heart,
      cardBg: 'bg-gradient-to-b from-[#0c3666] via-[#092244] to-[#0e0f19]',
      border: 'border-cyan-500/30 hover:border-cyan-500/60 shadow-cyan-950/40',
      iconBg: 'bg-gradient-to-tr from-[#0284c7] to-[#38bdf8]',
      iconShadow: 'shadow-lg shadow-cyan-500/30',
      waveColor: '#00d2ff',
      wavePath: 'M 0,28 C 22,20 38,32 58,16 C 78,28 92,12 112,24 C 124,14 132,8 140,6',
    },
    {
      id: 'reach',
      label: 'Profile & Portfolio Views',
      value: (profileViewsVal + Number(analyticsData?.portfolio_views ?? 0)).toLocaleString('en-IN'),
      growth: `${analyticsData?.portfolio_count ?? 0} portfolio items`,
      growthColor: 'text-emerald-400',
      icon: BarChart2,
      cardBg: 'bg-gradient-to-b from-[#552e0c] via-[#381d07] to-[#0e0f19]',
      border: 'border-amber-500/30 hover:border-amber-500/60 shadow-amber-950/40',
      iconBg: 'bg-gradient-to-tr from-[#b45309] to-[#fbbf24]',
      iconShadow: 'shadow-lg shadow-amber-500/30',
      waveColor: '#f59e0b',
      wavePath: 'M 0,24 C 20,30 35,16 55,24 C 75,32 90,14 110,22 C 122,28 130,14 140,8',
    },
    {
      id: 'monthlyReach',
      label: 'Total Deal Earnings',
      value: `₹${totalEarningsVal.toLocaleString('en-IN')}`,
      growth: `${completedCollabsVal} completed • ${activeCollabsVal} active`,
      growthColor: 'text-emerald-400',
      icon: Eye,
      cardBg: 'bg-gradient-to-b from-[#0b4832] via-[#082e20] to-[#0e0f19]',
      border: 'border-emerald-500/30 hover:border-emerald-500/60 shadow-emerald-950/40',
      iconBg: 'bg-gradient-to-tr from-[#047857] to-[#34d399]',
      iconShadow: 'shadow-lg shadow-emerald-500/30',
      waveColor: '#10b981',
      wavePath: 'M 0,28 C 20,22 38,30 58,18 C 78,26 92,10 112,20 C 124,12 132,6 140,4',
    },
  ];

  // Activities timeline from live notifications
  const recentActivities = (notifications.length > 0
    ? notifications.slice(0, 4).map((n) => ({
        id: n.id,
        text: n.title,
        time: formatRelativeTime(n.timestamp),
      }))
    : [{ id: 'empty', text: 'No recent activity yet', time: 'Live' }]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-4 w-full min-w-0 overflow-x-hidden font-sans antialiased text-white">
      
      {/* Dynamic Keyframes for Neon Curves & Pulses */}
      <style>{`
        @keyframes laserFlowAnalytics {
          0% {
            stroke-dashoffset: 260;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }
        @keyframes chartLaserStream {
          0% {
            stroke-dashoffset: 650;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }
        @keyframes areaBreatheAnalytics {
          0%, 100% {
            opacity: 0.6;
          }
          50% {
            opacity: 0.95;
          }
        }
      `}</style>

      {/* ========================================================
          TOP HEADER BANNER (Matching Image 2)
         ======================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-medium text-white tracking-tight flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-[#be32ff] drop-shadow-[0_0_8px_#be32ff]" />
            <span>
              Influencer{" "}
              <span
                style={{
                  backgroundImage: "linear-gradient(90deg, #f0449b 0%, #be32ff 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
                className="inline-block bg-clip-text text-transparent"
              >
                Analytics
              </span>
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 font-normal mt-0.5">
            Track your performance, grow your audience and unlock new opportunities
          </p>
        </div>

        {/* Right Action Controls: Date Range Dropdown + Notification Bell */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Date Range Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setDateDropdownOpen(!dateDropdownOpen)}
              className="h-9 px-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-neutral-300 hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-neutral-400" />
              <span>{selectedDateRange}</span>
              <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
            </button>

            {dateDropdownOpen && (
              <div className="absolute right-0 top-full mt-1.5 z-40 w-44 rounded-xl bg-[#141523] border border-white/10 shadow-2xl py-1 backdrop-blur-md">
                {dateRangeOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => { setSelectedDateRange(opt); setDateDropdownOpen(false); }}
                    className={`w-full text-left px-3.5 py-1.5 text-xs transition-colors cursor-pointer ${
                      selectedDateRange === opt ? 'text-[#be32ff] bg-purple-500/10 font-medium' : 'text-neutral-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notification Bell + Interactive Dropdown Panel */}
          <div className="relative" ref={notificationRef}>
            <button 
              type="button"
              onClick={() => setShowNotifications((prev) => !prev)}
              aria-expanded={showNotifications}
              aria-haspopup="true"
              aria-label="Notifications"
              className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-neutral-300 hover:text-white relative transition-colors cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationCount > 0 && (
                <span
                  aria-label={`${unreadNotificationCount} unread notifications`}
                  className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#f0449b] text-white text-[9px] font-medium flex items-center justify-center shadow-md"
                >
                  {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div
                role="region"
                aria-label="Notifications panel"
                className="absolute right-0 mt-2 w-80 sm:w-96 max-w-[calc(100vw-2rem)] rounded-2xl bg-[#0e0f19] border border-white/15 shadow-2xl shadow-black/70 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150"
              >
                <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 bg-white/[0.02]">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-[#f0449b]" />
                    <h3 className="text-xs font-semibold text-white">Notifications</h3>
                    {unreadNotificationCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#f0449b]/20 text-[#f0449b] border border-[#f0449b]/30 text-[10px] font-medium">
                        {unreadNotificationCount} new
                      </span>
                    )}
                  </div>
                  {notifications.length > 0 && unreadNotificationCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-[11px] text-purple-300 hover:text-white font-medium flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <CheckCheck className="w-3 h-3" />
                      <span>Mark all read</span>
                    </button>
                  )}
                </div>

                <div data-lenis-prevent className="max-h-80 overflow-y-auto overscroll-contain divide-y divide-white/5 custom-scrollbar">
                  {notificationsLoading ? (
                    <div className="p-4 space-y-3">
                      {[1, 2, 3].map((idx) => (
                        <div key={idx} className="flex items-start gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-white/10 animate-pulse shrink-0" />
                          <div className="flex-1 space-y-1.5">
                            <div className="h-3 w-3/4 rounded bg-white/10 animate-pulse" />
                            <div className="h-2.5 w-full rounded bg-white/5 animate-pulse" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="py-8 px-4 text-center space-y-1.5">
                      <Bell className="w-7 h-7 text-neutral-600 mx-auto" />
                      <p className="text-xs font-medium text-white">All caught up</p>
                      <p className="text-[11px] text-neutral-400">
                        No new notifications right now. Collaboration offers and updates will show here.
                      </p>
                    </div>
                  ) : (
                    notifications.map((notif) => {
                      const isRead = Boolean(readNotificationIds[notif.id]);
                      return (
                        <Link
                          key={notif.id}
                          href={notif.href}
                          onClick={() => {
                            markNotificationRead(notif.id);
                            setShowNotifications(false);
                          }}
                          className={`flex items-start gap-3 p-3.5 hover:bg-white/[0.04] transition-colors ${
                            isRead ? 'opacity-70' : 'bg-purple-500/[0.04]'
                          }`}
                        >
                          <div className="w-7 h-7 rounded-lg bg-purple-500/15 border border-purple-500/30 flex items-center justify-center shrink-0 mt-0.5">
                            {notif.type === 'message' ? (
                              <MessageSquare className="w-3.5 h-3.5 text-[#be32ff]" />
                            ) : notif.type === 'offer' ? (
                              <Sparkles className="w-3.5 h-3.5 text-[#f0449b]" />
                            ) : (
                              <Briefcase className="w-3.5 h-3.5 text-emerald-400" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-medium text-white truncate">{notif.title}</p>
                              {!isRead && <span className="w-2 h-2 rounded-full bg-[#f0449b] shrink-0" />}
                            </div>
                            <p className="text-[11px] text-neutral-400 line-clamp-2">{notif.description}</p>
                            <span className="text-[10px] text-neutral-500 block pt-0.5">
                              {formatRelativeTime(notif.timestamp)}
                            </span>
                          </div>
                        </Link>
                      );
                    })
                  )}
                </div>

                <div className="px-4 py-2.5 border-t border-white/10 bg-white/[0.02] flex items-center justify-between">
                  <Link
                    href="/influencer/notifications"
                    onClick={() => setShowNotifications(false)}
                    className="text-[11px] text-purple-300 hover:text-white font-medium transition-colors"
                  >
                    View all notifications
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================
          4 TOP METRIC CARDS (Matching Image 2 - Glowing Liquid Waves)
         ======================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className={`p-4 sm:p-5 rounded-2xl ${card.cardBg} border ${card.border} transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[125px] group cursor-default`}
            >
              {/* Top Row: Squircle Icon + Label */}
              <div className="flex items-center gap-3 relative z-10">
                <div className={`w-10 h-10 rounded-2xl ${card.iconBg} ${card.iconShadow} flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform`}>
                  <Icon className="w-4 h-4 stroke-[2.2]" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs text-neutral-300 font-medium leading-snug block">
                    {card.label}
                  </span>
                  <span className="text-2xl font-medium text-white tracking-tight leading-tight block mt-0.5">
                    {card.value}
                  </span>
                </div>
              </div>

              {/* Bottom Row: Growth indicator & Neon Flowing Sparkline */}
              <div className="flex items-end justify-between pt-3 relative z-10">
                <span className={`text-[11px] ${card.growthColor} font-medium flex items-center gap-1 shrink-0`}>
                  <span>&uarr;</span> {card.growth}
                </span>

                {/* Animated Glowing Dual-Layer Wave Line */}
                <div className="w-24 sm:w-28 h-8 -mb-1 shrink-0">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 140 36" fill="none">
                    {/* Layer 1: Glow shadow */}
                    <path
                      d={card.wavePath}
                      stroke={card.waveColor}
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="opacity-40 blur-[3px]"
                    />
                    {/* Layer 2: Sharp Line */}
                    <path
                      d={card.wavePath}
                      stroke={card.waveColor}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Layer 3: Running White Laser Pulse */}
                    <path
                      d={card.wavePath}
                      stroke="#ffffff"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="36 140"
                      style={{
                        animation: 'laserFlowAnalytics 2.2s linear infinite',
                        filter: `drop-shadow(0 0 6px ${card.waveColor})`
                      }}
                    />
                  </svg>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ========================================================
          MIDDLE ROW (Left: Performance Overview Chart | Right: Top Performing Content)
         ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Column (8 cols): Performance Overview Chart Card (Exact Replica of dc4be9b9.jpg) */}
        <div className="lg:col-span-8 p-5 sm:p-6 rounded-2xl bg-[#0e0c1b] border border-white/10 shadow-2xl space-y-4">
          
          {/* Header Row: Title + Timeframe Capsule */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Title with 3-bar icon and info circle */}
            <div className="flex items-center gap-2.5">
              {/* 3-bar glowing chart icon matching dc4be9b9.jpg */}
              <div className="flex items-end gap-1 p-0.5">
                <div className="w-1.5 h-3.5 rounded-full bg-[#be32ff] shadow-[0_0_6px_#be32ff]" />
                <div className="w-1.5 h-5 rounded-full bg-[#be32ff] shadow-[0_0_8px_#be32ff]" />
                <div className="w-1.5 h-4 rounded-full bg-[#be32ff] shadow-[0_0_6px_#be32ff]" />
              </div>
              <h2 className="text-base sm:text-lg font-medium text-white flex items-center gap-2">
                <span>Performance Overview</span>
                <span className="w-4 h-4 rounded-full border border-neutral-500/70 text-neutral-400 flex items-center justify-center text-[10px] font-normal leading-none cursor-pointer hover:text-white hover:border-neutral-300 transition-colors" title="Performance metrics over time">
                  i
                </span>
              </h2>
            </div>

            {/* Timeframe Capsule: 7D, 30D, 90D, 1Y */}
            <div className="flex items-center p-1 rounded-full bg-[#181528] border border-white/10 text-xs shadow-inner">
              {(['7D', '30D', '90D', '1Y'] as Timeframe[]).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setSelectedTimeframe(tf)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    selectedTimeframe === tf
                      ? 'bg-gradient-to-r from-[#7c3aed] to-[#9333ea] text-white shadow-md shadow-purple-500/30'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          {/* Legend Row (Directly below header - matching dc4be9b9.jpg) */}
          <div className="flex items-center justify-center gap-5 sm:gap-7 pt-1 text-xs text-neutral-200">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#be32ff] shadow-[0_0_6px_#be32ff]" />
              <span className="text-neutral-300">Followers</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#f43f5e] shadow-[0_0_6px_#f43f5e]" />
              <span className="text-neutral-300">Reach</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00d2ff] shadow-[0_0_6px_#00d2ff]" />
              <span className="text-neutral-300">Engagement Rate</span>
            </span>
          </div>

          {/* Dynamic SVG Multi-Line Chart driven by live backend analyticsData.monthly_growth */}
          {(() => {
            const rawSeries: any[] = Array.isArray(analyticsData?.monthly_growth) ? analyticsData.monthly_growth : [];
            const sliceCount = selectedTimeframe === '7D' ? 3 : selectedTimeframe === '30D' ? 4 : selectedTimeframe === '90D' ? 5 : 6;
            const series = rawSeries.length > 0
              ? rawSeries.slice(-sliceCount)
              : [
                  { month: 'Start', followers: 0, engagement: 0, earnings: 0 },
                  { month: 'Current', followers: totalFollowersVal, engagement: avgEngagementVal, earnings: totalEarningsVal },
                ];
            const ptsCount = Math.max(2, series.length);
            const xStart = 65;
            const xEnd = 625;
            const yTop = 45;
            const yBot = 205;
            const ySpan = yBot - yTop;

            const folVals = series.map((s) => Number(s.followers ?? totalFollowersVal ?? 0));
            const reachVals = series.map((s) => Number(s.earnings ?? s.reach ?? (Number(s.followers ?? 0) * (Number(s.engagement ?? avgEngagementVal) / 100))));
            const engVals = series.map((s) => Number(s.engagement ?? avgEngagementVal ?? 0));

            const maxPrimary = Math.max(10, ...folVals, ...reachVals);
            const fmtAxis = (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}K` : String(Math.round(v)));
            const toX = (idx: number) => xStart + ((xEnd - xStart) * idx) / Math.max(1, ptsCount - 1);
            const toYPrimary = (val: number) => yBot - (Math.min(Math.max(0, val), maxPrimary) / maxPrimary) * ySpan;
            const maxEng = Math.max(10, ...engVals);
            const toYEng = (val: number) => yBot - (Math.min(Math.max(0, val), maxEng) / maxEng) * ySpan;

            const buildLine = (vals: number[], yFn: (v: number) => number) =>
              vals.map((v, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)},${yFn(v).toFixed(1)}`).join(' ');

            const folPath = buildLine(folVals, toYPrimary);
            const folArea = `${folPath} L ${toX(ptsCount - 1).toFixed(1)},${yBot} L ${toX(0).toFixed(1)},${yBot} Z`;
            const reachPath = buildLine(reachVals, toYPrimary);
            const reachArea = `${reachPath} L ${toX(ptsCount - 1).toFixed(1)},${yBot} L ${toX(0).toFixed(1)},${yBot} Z`;
            const engPath = buildLine(engVals, toYEng);

            const lastIdx = ptsCount - 1;
            const lastX = toX(lastIdx);
            const lastFolY = toYPrimary(folVals[lastIdx]);
            const lastReachY = toYPrimary(reachVals[lastIdx]);
            const lastEngY = toYEng(engVals[lastIdx]);

            return (
              <div className="w-full pt-1">
                <svg className="w-full h-56 sm:h-64 overflow-visible" viewBox="0 0 650 250" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="analyticsPurpleArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#be32ff" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#be32ff" stopOpacity="0.0" />
                    </linearGradient>
                    <linearGradient id="analyticsPinkArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
                    const y = yTop + ySpan * frac;
                    const labelVal = maxPrimary * (1 - frac);
                    return (
                      <React.Fragment key={idx}>
                        <line x1="50" y1={y} x2="635" y2={y} stroke={siteDark ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.08)'} strokeWidth="1" />
                        <text x="42" y={y + 4} textAnchor="end" fill={siteDark ? 'rgba(255,255,255,0.45)' : 'rgba(71,85,105,0.8)'} fontSize="11" fontFamily="var(--font-sora), 'Sora', sans-serif">
                          {fmtAxis(labelVal)}
                        </text>
                      </React.Fragment>
                    );
                  })}

                  {series.map((_, idx) => (
                    <line key={idx} x1={toX(idx)} y1={yTop} x2={toX(idx)} y2={yBot} stroke={siteDark ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.05)'} strokeWidth="1" />
                  ))}

                  <path d={folArea} fill="url(#analyticsPurpleArea)" style={{ animation: 'areaBreatheAnalytics 3.5s ease-in-out infinite' }} />
                  <path d={reachArea} fill="url(#analyticsPinkArea)" className="opacity-70" />

                  <path d={folPath} fill="none" stroke="#be32ff" strokeWidth="6" strokeLinecap="round" className="opacity-40 blur-[3px]" />
                  <path d={folPath} fill="none" stroke="#be32ff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />

                  <path d={reachPath} fill="none" stroke="#f43f5e" strokeWidth="5" strokeLinecap="round" className="opacity-40 blur-[3px]" />
                  <path d={reachPath} fill="none" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

                  <path d={engPath} fill="none" stroke="#00d2ff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />

                  {series.map((pt, idx) => (
                    <React.Fragment key={idx}>
                      <circle cx={toX(idx)} cy={toYPrimary(folVals[idx])} r="3.5" fill="#be32ff" stroke="#ffffff" strokeWidth="1" />
                      <circle cx={toX(idx)} cy={toYPrimary(reachVals[idx])} r="3.5" fill="#f43f5e" stroke="#ffffff" strokeWidth="1" />
                      <circle cx={toX(idx)} cy={toYEng(engVals[idx])} r="3" fill="#00d2ff" stroke="#ffffff" strokeWidth="1" />
                      <text
                        x={toX(idx)}
                        y="228"
                        textAnchor="middle"
                        fill={idx === lastIdx ? (siteDark ? 'rgba(255,255,255,0.9)' : '#0f172a') : (siteDark ? 'rgba(255,255,255,0.5)' : 'rgba(71,85,105,0.85)')}
                        fontSize="11"
                        fontWeight={idx === lastIdx ? '600' : '400'}
                        fontFamily="var(--font-sora), 'Sora', sans-serif"
                      >
                        {pt.month || `M${idx + 1}`}
                      </text>
                    </React.Fragment>
                  ))}

                  <circle cx={lastX} cy={lastFolY} r="6.5" fill="#be32ff" stroke="#ffffff" strokeWidth="2.5" className="filter drop-shadow-[0_0_10px_#be32ff]" />
                  <circle cx={lastX} cy={lastReachY} r="6" fill="#f43f5e" stroke="#ffffff" strokeWidth="2" className="filter drop-shadow-[0_0_8px_#f43f5e]" />
                  <circle cx={lastX} cy={lastEngY} r="6" fill="#00d2ff" stroke="#ffffff" strokeWidth="2" className="filter drop-shadow-[0_0_8px_#00d2ff]" />
                </svg>
              </div>
            );
          })()}
        </div>

        {/* Right Column (4 cols): Top Performing Content Card */}
        <div className="lg:col-span-4 p-5 sm:p-6 rounded-2xl bg-[#0e0f19] border border-white/10 shadow-xl space-y-4 flex flex-col justify-between">
          
          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/5">
              <div className="flex items-center gap-2 min-w-0">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
                <h2 className="text-sm sm:text-base font-medium text-white">
                  Top Performing Content
                </h2>
              </div>
              <Link
                href="/influencer/portfolio"
                className="text-xs font-medium text-[#be32ff] hover:text-[#d87aff] flex items-center gap-1 transition-colors shrink-0 whitespace-nowrap"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {topPortfolioItem ? (
              <div className="flex items-start gap-3">
                <div className="relative w-24 sm:w-28 aspect-[4/5] rounded-2xl overflow-hidden bg-black/40 shrink-0 border border-white/10 shadow-lg group">
                  <img
                    src={topPortfolioItem.media_url || topPortfolioItem.thumbnail_url || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80'}
                    alt={topPortfolioItem.title || 'Top Portfolio Item'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-[10px] font-medium text-white flex items-center gap-1">
                    <Eye className="w-3 h-3 text-neutral-300" />
                    <span>{Number(topPortfolioItem.views_count || 0).toLocaleString('en-IN')}</span>
                  </span>
                </div>

                <div className="min-w-0 space-y-2 flex-1">
                  <div>
                    <h3 className="text-sm font-medium text-white line-clamp-2 leading-snug">
                      {topPortfolioItem.title || topPortfolioItem.caption || 'Featured Creator Work'}
                    </h3>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-medium border border-emerald-500/30">
                      {topPortfolioItem.platform || 'Portfolio'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-neutral-300 pt-1">
                    <span className="flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
                      <span>{Number(topPortfolioItem.likes_count || 0).toLocaleString('en-IN')}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="w-3.5 h-3.5 text-[#38bdf8]" />
                      <span>{Number(topPortfolioItem.comments_count || 0).toLocaleString('en-IN')}</span>
                    </span>
                  </div>

                  <p className="text-[10px] text-neutral-400 pt-1">
                    Synced from Portfolio
                  </p>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center space-y-2 rounded-2xl bg-white/[0.02] border border-white/5 px-3">
                <p className="text-xs font-medium text-neutral-200">No portfolio content uploaded yet</p>
                <p className="text-[11px] text-neutral-400">
                  Add portfolio posts or deliverables to track your top-performing work here.
                </p>
              </div>
            )}
          </div>

          {/* View Details Button */}
          <Link
            href="/influencer/portfolio"
            className="w-full py-2 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-purple-500/30 text-xs font-medium text-white text-center flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Open Portfolio</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#be32ff]" />
          </Link>

        </div>

      </div>

      {/* ========================================================
          BOTTOM ROW (3 Columns: Audience Insights | Growth Summary | Recent Activities)
         ======================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
        
        {/* Card 1 (4 cols): Audience Insights (Donut Chart) */}
        <div className="lg:col-span-4 p-5 sm:p-6 rounded-2xl bg-[#0e0f19] border border-white/10 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#be32ff]" />
              <h2 className="text-sm font-medium text-white">Audience Insights</h2>
            </div>
            <Link href="/influencer/profile" className="text-xs font-medium text-[#be32ff] hover:text-[#d87aff] flex items-center gap-1 transition-colors">
              <span>View Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {(() => {
            const demog = analyticsData?.audience_insights?.demographics || {};
            const hasVerified = Boolean(analyticsData?.audience_insights?.has_verified_metrics);
            const femalePct = Number(demog.female ?? 0);
            const malePct = Number(demog.male ?? 0);
            const otherPct = Math.max(0, 100 - femalePct - malePct);
            const circumference = 2 * Math.PI * 38; // ~238.76
            const femaleArc = hasVerified ? (femalePct / 100) * circumference : 0;
            const maleArc = hasVerified ? (malePct / 100) * circumference : 0;
            return (
              <div className="flex items-center justify-between gap-4 pt-1">
                <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="38" stroke={siteDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.08)'} strokeWidth="12" fill="none" />
                    {hasVerified && maleArc > 0 && (
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        stroke="#00d2ff"
                        strokeWidth="12"
                        strokeDasharray={`${maleArc} ${circumference - maleArc}`}
                        strokeDashoffset={-femaleArc}
                        fill="none"
                        strokeLinecap="round"
                      />
                    )}
                    {hasVerified && femaleArc > 0 && (
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        stroke="#f0449b"
                        strokeWidth="12"
                        strokeDasharray={`${femaleArc} ${circumference - femaleArc}`}
                        strokeDashoffset="0"
                        fill="none"
                        strokeLinecap="round"
                      />
                    )}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-base font-medium text-white leading-tight">
                      {hasVerified ? `${femalePct}%` : '—'}
                    </span>
                    <span className="text-[10px] text-neutral-400">
                      {hasVerified ? 'Female' : 'No Sync'}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 flex-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-neutral-300">
                      <span className="w-2 h-2 rounded-full bg-[#f0449b]" />
                      <span>Female</span>
                    </span>
                    <span className="font-medium text-white">{hasVerified ? `${femalePct}%` : '—'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-neutral-300">
                      <span className="w-2 h-2 rounded-full bg-[#00d2ff]" />
                      <span>Male</span>
                    </span>
                    <span className="font-medium text-white">{hasVerified ? `${malePct}%` : '—'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-neutral-300">
                      <span className="w-2 h-2 rounded-full bg-[#be32ff]" />
                      <span>Others</span>
                    </span>
                    <span className="font-medium text-white">{hasVerified ? `${otherPct}%` : '—'}</span>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Card 2 (4 cols): Growth Summary */}
        <div className="lg:col-span-4 p-5 sm:p-6 rounded-2xl bg-[#0e0f19] border border-white/10 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-white/5">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#f0449b]" />
              <h2 className="text-sm font-medium text-white">Performance Summary</h2>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-[#be32ff] flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-medium text-white leading-tight">{totalFollowersVal.toLocaleString('en-IN')}</p>
                <p className="text-[11px] text-neutral-400 truncate">Followers</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-pink-500/10 text-pink-400 flex items-center justify-center shrink-0">
                <Heart className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-medium text-white leading-tight">{avgEngagementVal.toFixed(1)}%</p>
                <p className="text-[11px] text-neutral-400 truncate">Engagement</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center shrink-0">
                <Eye className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-medium text-white leading-tight">{(profileViewsVal + Number(analyticsData?.portfolio_views ?? 0)).toLocaleString('en-IN')}</p>
                <p className="text-[11px] text-neutral-400 truncate">Total Views</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                <Share2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-medium text-white leading-tight">{completedCollabsVal} / {completedCollabsVal + activeCollabsVal}</p>
                <p className="text-[11px] text-neutral-400 truncate">Deals Done</p>
              </div>
            </div>
          </div>
        </div>

        {/* Card 3 (4 cols): Recent Activities */}
        <div className="lg:col-span-4 p-5 sm:p-6 rounded-2xl bg-[#0e0f19] border border-white/10 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-pink-400" />
              <h2 className="text-sm font-medium text-white">Recent Activities</h2>
            </div>
          </div>

          <div className="space-y-3 pt-1 relative">
            {/* Timeline line */}
            <div className="absolute top-2 bottom-2 left-2 w-[1.5px] bg-purple-500/30" />

            {recentActivities.map((act) => (
              <div key={act.id} className="flex items-center justify-between pl-6 relative text-xs">
                {/* Purple glowing beacon dot */}
                <div className="absolute left-1 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#be32ff] border-2 border-[#0e0f19] shadow-sm shadow-purple-500/50" />
                <span className="text-neutral-200 truncate pr-2">{act.text}</span>
                <span className="text-[10px] text-neutral-400 shrink-0">{act.time}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
