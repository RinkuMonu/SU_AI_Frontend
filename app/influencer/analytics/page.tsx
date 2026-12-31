"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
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
  MessageCircle,
  CheckCheck,
  MessageSquare,
  Briefcase,
  RefreshCw,
} from 'lucide-react';
import { useSiteTheme } from '@/components/theme/SiteThemeToggle';
import influencerService from '@/services/influencer.service';
import { parseUtcTimestamp } from '@/services/chat.service';

type Timeframe = '7D' | '30D' | '90D' | '1Y';

const TIMEFRAME_LABELS: Record<Timeframe, string> = {
  '7D': 'Last 7 Days',
  '30D': 'Last 30 Days',
  '90D': 'Last 90 Days',
  '1Y': 'Year to Date',
};

const LABEL_TO_TIMEFRAME: Record<string, Timeframe> = {
  'Last 7 Days': '7D',
  'Last 30 Days': '30D',
  'Last 90 Days': '90D',
  'Year to Date': '1Y',
  'All Time': '1Y',
};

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
  const w = 136;
  const top = 6;
  const bottom = 30;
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

export default function InfluencerAnalyticsPage() {
  const { siteDark } = useSiteTheme();
  const isLight = !siteDark;

  const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>('30D');
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);
  const [selectedDateRange, setSelectedDateRange] = useState('Last 30 Days');

  const notificationRef = useRef<HTMLDivElement>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [serverNotifications, setServerNotifications] = useState<any[]>([]);
  const [readNotificationIds, setReadNotificationIds] = useState<Record<string, boolean>>({});
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [topPortfolioItem, setTopPortfolioItem] = useState<any>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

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

  const loadData = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setNotificationsLoading(true);
    try {
      const [notifRes, analyticsRes, portfolioRes] = await Promise.allSettled([
        influencerService.getNotifications(1, 15),
        influencerService.getAnalytics(),
        influencerService.getMyPortfolio(),
      ]);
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
      if (
        portfolioRes.status === 'fulfilled' &&
        Array.isArray(portfolioRes.value?.items) &&
        portfolioRes.value.items.length > 0
      ) {
        const sorted = [...portfolioRes.value.items].sort(
          (a: any, b: any) =>
            Number(b.views_count || b.likes_count || 0) -
            Number(a.views_count || a.likes_count || 0)
        );
        setTopPortfolioItem(sorted[0]);
      } else {
        setTopPortfolioItem(null);
      }
    } finally {
      setNotificationsLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadData(false);
  }, [loadData]);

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
      influencerService.markNotificationRead(id.slice(4)).catch(() => {});
    }
  };

  const markAllNotificationsRead = () => {
    const updated: Record<string, boolean> = { ...readNotificationIds };
    for (const n of notifications) updated[n.id] = true;
    setReadNotificationIds(updated);
    influencerService.markAllNotificationsRead().catch(() => {});
  };

  const formatRelativeTime = (iso?: string) => {
    if (!iso) return 'Just now';
    const d = parseUtcTimestamp(iso);
    if (!d) return 'Just now';
    const diffMs = Date.now() - d.getTime();
    if (Number.isNaN(diffMs) || diffMs < 60000) return 'Just now';
    const mins = Math.floor(diffMs / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  const totalFollowersVal = Number(analyticsData?.social_engagement?.total_followers ?? 0);
  const avgEngagementVal = Number(analyticsData?.social_engagement?.engagement_rate ?? 0);
  const profileViewsVal = Number(analyticsData?.profile_views ?? 0);
  const portfolioViewsVal = Number(analyticsData?.portfolio_views ?? 0);
  const totalEarningsVal = Number(analyticsData?.collaboration_performance?.total_earnings ?? 0);
  const activeDealValueVal = Number(analyticsData?.collaboration_performance?.active_deal_value ?? 0);
  const activeCollabsVal = Number(analyticsData?.collaboration_performance?.active_collaborations ?? 0);
  const completedCollabsVal = Number(analyticsData?.collaboration_performance?.completed_collaborations ?? 0);
  const requestsVal = Number(analyticsData?.collaboration_performance?.collaboration_requests ?? 0);
  const connectedPlatsVal = Number(analyticsData?.social_engagement?.connected_platforms_count ?? 0);
  const portfolioCountVal = Number(analyticsData?.portfolio_count ?? 0);
  const completionPctVal = Number(analyticsData?.audience_insights?.completion_percentage ?? 0);
  const nichesList: string[] = Array.isArray(analyticsData?.audience_insights?.niches)
    ? analyticsData.audience_insights.niches
    : [];

  const monthlySeries: any[] = Array.isArray(analyticsData?.monthly_growth)
    ? analyticsData.monthly_growth
    : [];
  const weeklySeries: any[] = Array.isArray(analyticsData?.weekly_growth)
    ? analyticsData.weekly_growth
    : [];

  const followerSpark = buildDynamicSparkline(
    monthlySeries.slice(-6).map((m) => Number(m.followers ?? 0))
  );
  const engagementSpark = buildDynamicSparkline(
    monthlySeries.slice(-6).map((m) => Number(m.engagement ?? 0))
  );
  const viewsSpark = buildDynamicSparkline(
    monthlySeries.slice(-6).map((m) => Number(m.portfolio_items ?? 0))
  );
  const dealsSpark = buildDynamicSparkline(
    monthlySeries.slice(-6).map((m) => Number(m.active_deal_value ?? m.earnings ?? 0))
  );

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
      iconStyle: 'bg-[#7c3aed]',
      waveColor: '#be32ff',
      sparkPath: followerSpark,
    },
    {
      id: 'engagement',
      label: 'Avg Engagement Rate',
      value: `${avgEngagementVal.toFixed(1)}%`,
      growth: analyticsData?.audience_insights?.has_verified_metrics
        ? 'Verified creator metrics'
        : 'Connect social for live rate',
      growthColor: 'text-emerald-400',
      icon: Heart,
      cardBg: 'bg-gradient-to-b from-[#0c3666] via-[#092244] to-[#0e0f19]',
      border: 'border-cyan-500/30 hover:border-cyan-500/60 shadow-cyan-950/40',
      iconStyle: 'bg-[#0284c7]',
      waveColor: '#00d2ff',
      sparkPath: engagementSpark,
    },
    {
      id: 'reach',
      label: 'Profile & Portfolio Views',
      value: (profileViewsVal + portfolioViewsVal).toLocaleString('en-IN'),
      growth: `${portfolioCountVal} portfolio item${portfolioCountVal === 1 ? '' : 's'}`,
      growthColor: 'text-emerald-400',
      icon: BarChart2,
      cardBg: 'bg-gradient-to-b from-[#552e0c] via-[#381d07] to-[#0e0f19]',
      border: 'border-amber-500/30 hover:border-amber-500/60 shadow-amber-950/40',
      iconStyle: 'bg-[#d97706]',
      waveColor: '#f59e0b',
      sparkPath: viewsSpark,
    },
    {
      id: 'deals',
      label: totalEarningsVal > 0 || activeDealValueVal === 0 ? 'Total Deal Earnings' : 'Active Deal Pipeline',
      value:
        totalEarningsVal > 0
          ? `₹${totalEarningsVal.toLocaleString('en-IN')}`
          : activeDealValueVal > 0
            ? `₹${activeDealValueVal.toLocaleString('en-IN')}`
            : '₹0',
      growth: `${completedCollabsVal} completed • ${activeCollabsVal} active`,
      growthColor: 'text-emerald-400',
      icon: Eye,
      cardBg: 'bg-gradient-to-b from-[#0b4832] via-[#082e20] to-[#0e0f19]',
      border: 'border-emerald-500/30 hover:border-emerald-500/60 shadow-emerald-950/40',
      iconStyle: 'bg-[#059669]',
      waveColor: '#10b981',
      sparkPath: dealsSpark,
    },
  ];

  const chartSeries = useMemo(() => {
    if (selectedTimeframe === '7D') {
      return weeklySeries.length >= 2 ? weeklySeries.slice(-2) : monthlySeries.slice(-2);
    }
    if (selectedTimeframe === '30D') {
      return weeklySeries.length >= 2 ? weeklySeries : monthlySeries.slice(-4);
    }
    if (selectedTimeframe === '90D') {
      return monthlySeries.slice(-3);
    }
    return monthlySeries.slice(-12);
  }, [selectedTimeframe, monthlySeries, weeklySeries]);

  const recentActivities =
    notifications.length > 0
      ? notifications.slice(0, 4).map((n) => ({
          id: n.id,
          text: n.title,
          time: formatRelativeTime(n.timestamp),
        }))
      : [{ id: 'empty', text: 'No recent activity yet', time: 'Live' }];

  const selectTimeframe = (tf: Timeframe) => {
    setSelectedTimeframe(tf);
    setSelectedDateRange(TIMEFRAME_LABELS[tf]);
    setHoveredIdx(null);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-4 w-full min-w-0 overflow-x-hidden font-sans antialiased text-white">
      {/* TOP HEADER BANNER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className={`text-xl sm:text-2xl font-semibold tracking-tight flex items-center gap-2.5 ${isLight ? 'text-slate-900' : 'text-white'}`}>
            <BarChart3 className="w-6 h-6 text-[#be32ff] shrink-0" />
            <span>
              Influencer{' '}
              <span className={isLight ? 'text-[#9333ea]' : 'text-transparent bg-clip-text bg-gradient-to-r from-[#f0449b] to-[#be32ff]'}>
                Analytics
              </span>
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 font-normal mt-0.5">
            Track live collaborations, deal pipeline, portfolio performance, and audience growth
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={refreshing}
            onClick={() => void loadData(true)}
            className="h-9 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-neutral-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-[#be32ff]' : ''}`} />
            <span className="hidden sm:inline">{refreshing ? 'Syncing...' : 'Refresh'}</span>
          </button>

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
              <div
                className={`absolute right-0 top-full mt-1.5 z-40 w-44 rounded-xl border shadow-2xl py-1 ${
                  isLight
                    ? 'bg-white border-slate-200 text-slate-800'
                    : 'bg-[#141523] border-white/10 text-neutral-300'
                }`}
              >
                {['Last 7 Days', 'Last 30 Days', 'Last 90 Days', 'Year to Date'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setSelectedDateRange(opt);
                      setSelectedTimeframe(LABEL_TO_TIMEFRAME[opt] || '30D');
                      setDateDropdownOpen(false);
                      setHoveredIdx(null);
                    }}
                    className={`w-full text-left px-3.5 py-1.5 text-xs transition-colors cursor-pointer ${
                      selectedDateRange === opt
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
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#f0449b] text-white text-[9px] font-medium flex items-center justify-center shadow-md">
                  {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div
                role="region"
                aria-label="Notifications panel"
                className={`absolute right-0 mt-2 w-80 sm:w-96 max-w-[calc(100vw-2rem)] rounded-2xl border shadow-2xl overflow-hidden z-50 ${
                  isLight
                    ? 'bg-white border-slate-200 text-slate-900'
                    : 'bg-[#0e0f19] border-white/15 text-white'
                }`}
              >
                <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 bg-white/[0.02]">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-[#f0449b]" />
                    <h3 className="text-xs font-semibold">Notifications</h3>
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
                      className="text-[11px] text-[#be32ff] font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCheck className="w-3 h-3" />
                      <span>Mark all read</span>
                    </button>
                  )}
                </div>

                <div data-lenis-prevent className="max-h-80 overflow-y-auto overscroll-contain divide-y divide-white/5 custom-scrollbar">
                  {notificationsLoading ? (
                    <div className="p-4 text-xs text-neutral-400">Loading...</div>
                  ) : notifications.length === 0 ? (
                    <div className="py-8 px-4 text-center space-y-1.5">
                      <Bell className="w-7 h-7 text-neutral-500 mx-auto" />
                      <p className="text-xs font-medium">All caught up</p>
                      <p className="text-[11px] text-neutral-400">No new notifications right now.</p>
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
                          className={`flex items-start gap-3 p-3.5 hover:bg-white/[0.04] transition-colors ${isRead ? 'opacity-70' : ''}`}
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
                            <p className="text-xs font-medium truncate">{notif.title}</p>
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

                <div className="px-4 py-2.5 border-t border-white/10">
                  <Link
                    href="/influencer/notifications"
                    onClick={() => setShowNotifications(false)}
                    className="text-[11px] text-[#be32ff] font-medium"
                  >
                    View all notifications
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4 TOP METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className={`p-4 sm:p-5 rounded-2xl ${card.cardBg} border ${card.border} transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[125px] group cursor-default`}
            >
              <div className="flex items-center gap-3 relative z-10">
                <div className={`w-10 h-10 rounded-2xl ${card.iconStyle} flex items-center justify-center shrink-0 shadow-md`}>
                  <Icon className="w-4 h-4 stroke-[2.2] !text-white" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs text-neutral-300 font-medium truncate block">{card.label}</span>
                  <span className="text-2xl font-medium text-white tracking-tight leading-tight block mt-0.5">{card.value}</span>
                </div>
              </div>

              <div className="flex items-end justify-between pt-3 relative z-10">
                <span className={`text-[11px] ${card.growthColor} font-medium flex items-center gap-1 truncate`}>
                  <span>&uarr;</span> {card.growth}
                </span>

                <div className="w-24 sm:w-28 h-8 -mb-1 shrink-0">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 140 36" fill="none">
                    <path d={card.sparkPath} stroke={card.waveColor} strokeWidth="4.5" strokeLinecap="round" className="opacity-35 blur-[3px]" />
                    <path d={card.sparkPath} stroke={card.waveColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* MIDDLE ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 p-5 sm:p-6 rounded-2xl bg-[#0e0c1b] border border-white/10 shadow-2xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex items-end gap-1 p-0.5">
                <div className="w-1.5 h-3.5 rounded-full bg-[#be32ff]" />
                <div className="w-1.5 h-5 rounded-full bg-[#be32ff]" />
                <div className="w-1.5 h-4 rounded-full bg-[#be32ff]" />
              </div>
              <h2 className="text-base sm:text-lg font-medium text-white">Performance Overview</h2>
            </div>

            <div className="flex items-center p-1 rounded-full bg-[#181528] border border-white/10 text-xs">
              {(['7D', '30D', '90D', '1Y'] as Timeframe[]).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => selectTimeframe(tf)}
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

          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-7 pt-1 text-xs">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#be32ff]" />
              <span className="text-neutral-300">
                {totalFollowersVal > 0 ? 'Followers (K)' : 'Deal Pipeline (₹K)'}
              </span>
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#f43f5e]" />
              <span className="text-neutral-300">Collaborations</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00d2ff]" />
              <span className="text-neutral-300">Portfolio Samples</span>
            </span>
          </div>

          {(() => {
            const pts =
              chartSeries.length >= 2
                ? chartSeries
                : [
                    { month: 'Start', label: 'Start', followers: 0, active_deal_value: 0, collaborations: 0, portfolio_items: 0 },
                    { month: 'Live', label: 'Current', followers: totalFollowersVal, active_deal_value: activeDealValueVal, collaborations: activeCollabsVal + completedCollabsVal, portfolio_items: portfolioCountVal },
                  ];
            const ptsCount = pts.length;
            const xStart = 65;
            const xEnd = 625;
            const yTop = 40;
            const yBot = 200;
            const ySpan = yBot - yTop;

            const primaryVals = pts.map((s) =>
              totalFollowersVal > 0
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
              vals.map((v, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)},${yFn(v).toFixed(1)}`).join(' ');

            const primPath = buildLine(primaryVals, toYPrimary);
            const primArea = `${primPath} L ${toX(ptsCount - 1).toFixed(1)},${yBot} L ${toX(0).toFixed(1)},${yBot} Z`;
            const colPath = buildLine(collabVals, toYCount);
            const portPath = buildLine(portVals, toYCount);

            const activeIdx = hoveredIdx !== null && hoveredIdx < ptsCount ? hoveredIdx : ptsCount - 1;
            const activePt = pts[activeIdx];

            return (
              <div className="w-full pt-1 space-y-2.5">
                <svg className="w-full h-56 sm:h-64 overflow-visible" viewBox="0 0 650 245" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="analyticsPurpleArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#be32ff" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#be32ff" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
                    const y = yTop + ySpan * frac;
                    const labelVal = Math.round(maxPrimary * (1 - frac));
                    return (
                      <React.Fragment key={idx}>
                        <line
                          x1="50"
                          y1={y}
                          x2="635"
                          y2={y}
                          stroke={siteDark ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.08)'}
                        />
                        <text
                          x="44"
                          y={y + 4}
                          textAnchor="end"
                          fill={siteDark ? 'rgba(255,255,255,0.45)' : 'rgba(71,85,105,0.85)'}
                          fontSize="11"
                        >
                          {totalFollowersVal > 0 ? `${labelVal}K` : `₹${labelVal}K`}
                        </text>
                      </React.Fragment>
                    );
                  })}

                  <line
                    x1={toX(activeIdx)}
                    y1={yTop - 5}
                    x2={toX(activeIdx)}
                    y2={yBot}
                    stroke="#be32ff"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                  <path d={primArea} fill="url(#analyticsPurpleArea)" />
                  <path d={primPath} fill="none" stroke="#be32ff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                  <path d={colPath} fill="none" stroke="#f43f5e" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  <path d={portPath} fill="none" stroke="#00d2ff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />

                  {pts.map((pt, idx) => (
                    <g
                      key={idx}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      className="cursor-pointer"
                    >
                      <rect x={toX(idx) - 20} y={yTop} width="40" height={ySpan + 30} fill="transparent" />
                      <circle cx={toX(idx)} cy={toYPrimary(primaryVals[idx])} r={idx === activeIdx ? 5.5 : 3.5} fill="#be32ff" stroke="#ffffff" strokeWidth="1.5" />
                      <circle cx={toX(idx)} cy={toYCount(collabVals[idx])} r="3.5" fill="#f43f5e" stroke="#ffffff" strokeWidth="1" />
                      <circle cx={toX(idx)} cy={toYCount(portVals[idx])} r="3" fill="#00d2ff" stroke="#ffffff" strokeWidth="1" />
                      <text
                        x={toX(idx)}
                        y="224"
                        textAnchor="middle"
                        fill={idx === activeIdx ? (siteDark ? '#ffffff' : '#0f172a') : (siteDark ? 'rgba(255,255,255,0.5)' : 'rgba(71,85,105,0.85)')}
                        fontSize="11"
                        fontWeight={idx === activeIdx ? '600' : '400'}
                      >
                        {pt.month || pt.label}
                      </text>
                    </g>
                  ))}
                </svg>

                {activePt && (
                  <div className={`flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl border text-[11px] ${isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : 'bg-white/[0.03] border-white/10 text-neutral-300'}`}>
                    <span className="font-semibold">{activePt.label || activePt.month}</span>
                    <div className="flex flex-wrap items-center gap-4">
                      <span>Deal Pipeline: <strong className="text-[#be32ff]">₹{Number(activePt.active_deal_value ?? 0).toLocaleString('en-IN')}</strong></span>
                      <span>Collaborations: <strong className="text-[#f43f5e]">{Number(activePt.collaborations ?? 0)}</strong></span>
                      <span>Portfolio Samples: <strong className="text-[#00d2ff]">{Number(activePt.portfolio_items ?? 0)}</strong></span>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </div>

        {/* Top Performing Content Card */}
        <div className="lg:col-span-4 p-5 sm:p-6 rounded-2xl bg-[#0e0f19] border border-white/10 shadow-xl space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/5">
              <div className="flex items-center gap-2 min-w-0">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
                <h2 className="text-sm sm:text-base font-medium text-white truncate">Top Performing Content</h2>
              </div>
              <Link href="/influencer/portfolio" className="text-xs font-medium text-[#be32ff] hover:text-[#d87aff] flex items-center gap-1 shrink-0">
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {topPortfolioItem ? (
              <div className="flex items-start gap-3">
                <div className="relative w-24 sm:w-28 aspect-[4/5] rounded-2xl overflow-hidden bg-black/40 shrink-0 border border-white/10">
                  {resolveMediaUrl(topPortfolioItem.url || topPortfolioItem.media_url || topPortfolioItem.image_url || topPortfolioItem.thumbnail_url) ? (
                    <img
                      src={resolveMediaUrl(topPortfolioItem.url || topPortfolioItem.media_url || topPortfolioItem.image_url || topPortfolioItem.thumbnail_url)}
                      alt={topPortfolioItem.title || 'Top Portfolio Item'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center p-2 text-center text-[11px] text-neutral-300 bg-purple-950/30">
                      {topPortfolioItem.title || 'Sample'}
                    </div>
                  )}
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
                  <p className="text-[11px] text-neutral-400 line-clamp-2">
                    {topPortfolioItem.description || 'Synced live from Portfolio'}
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

          <Link
            href="/influencer/portfolio"
            className="w-full py-2 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-purple-500/30 text-xs font-medium text-white text-center flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>Open Portfolio</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#be32ff]" />
          </Link>
        </div>
      </div>

      {/* BOTTOM ROW */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
        {/* Card 1: Audience & Profile Breakdown */}
        <div className="lg:col-span-4 p-5 sm:p-6 rounded-2xl bg-[#0e0f19] border border-white/10 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#be32ff]" />
              <h2 className="text-sm font-medium text-white">Creator Reach &amp; Focus</h2>
            </div>
            <Link href="/influencer/profile" className="text-xs font-medium text-[#be32ff] hover:text-[#d87aff] flex items-center gap-1">
              <span>Edit Profile</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3 text-xs pt-1">
            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Location</span>
              <span className="font-medium text-white">{analyticsData?.audience_insights?.location || 'Not set'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Profile Score</span>
              <span className="font-medium text-emerald-400">{completionPctVal}% Complete</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Open Brand Pitches</span>
              <span className="font-medium text-[#be32ff]">{requestsVal}</span>
            </div>
            {nichesList.length > 0 && (
              <div className="pt-1 flex flex-wrap gap-1.5">
                {nichesList.slice(0, 4).map((n) => (
                  <span key={n} className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-neutral-300">
                    {n}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Card 2: Performance Summary */}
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
                <p className="text-xs sm:text-sm font-medium text-white leading-tight">{(profileViewsVal + portfolioViewsVal).toLocaleString('en-IN')}</p>
                <p className="text-[11px] text-neutral-400 truncate">Total Views</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                <Share2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-medium text-white leading-tight">
                  {completedCollabsVal} / {completedCollabsVal + activeCollabsVal}
                </p>
                <p className="text-[11px] text-neutral-400 truncate">Deals Done</p>
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Recent Activities */}
        <div className="lg:col-span-4 p-5 sm:p-6 rounded-2xl bg-[#0e0f19] border border-white/10 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-pink-400" />
              <h2 className="text-sm font-medium text-white">Recent Activities</h2>
            </div>
            <Link href="/influencer/notifications" className="text-xs font-medium text-[#be32ff] hover:text-[#d87aff] flex items-center gap-1">
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3 pt-1 relative">
            <div className="absolute top-2 bottom-2 left-2 w-[1.5px] bg-purple-500/30" />
            {recentActivities.map((act) => (
              <div key={act.id} className="flex items-center justify-between pl-6 relative text-xs">
                <div className="absolute left-1 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#be32ff] border-2 border-[#0e0f19]" />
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
