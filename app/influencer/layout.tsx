"use client";

import React, { useState, useEffect, useSyncExternalStore, useRef, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  Briefcase, 
  Handshake, 
  MessageSquare, 
  FolderGit2, 
  Sparkles, 
  BarChart3, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  ShieldCheck,
  ArrowLeft,
  CheckCircle2,
  Search,
  Bell,
  CheckCheck,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider';
import influencerService, { InfluencerProfile, InfluencerDashboardData } from '@/services/influencer.service';
import marketplaceService, { HiringRequest } from '@/services/marketplace.service';
import { chatService } from '@/services/chat.service';
import { influencerSocialService } from '@/services/influencer-social.service';
import { creatorOnboardingService } from '@/services/creator-onboarding.service';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number | string | null;
}

const resolveAvatarUrl = (url?: string | null) => {
  if (!url || typeof url !== 'string' || url === 'null' || url === 'undefined') return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
  const cleanBase = backendUrl.replace(/\/+$/, '');
  return `${cleanBase}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

const emptySubscribe = () => () => {};

interface LayoutUserExtras {
  id?: string;
  _id?: string;
  firstName?: string;
  username?: string;
  profileImageUrl?: string;
  image?: string;
}

interface LayoutNotification {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  href: string;
  type: 'offer' | 'collaboration' | 'message';
}

const ROUTE_HEADER_META: Array<{ match: string; title: string; subtitle: string; exact?: boolean }> = [
  { match: '/influencer', exact: true, title: 'Creator Dashboard', subtitle: 'Manage collaborations, opportunities, and notifications' },
  { match: '/influencer/opportunities', title: 'Opportunities', subtitle: 'Explore local businesses and collaboration briefs' },
  { match: '/influencer/collaborations', title: 'My Collaborations', subtitle: 'Track active brand deals, milestones, and deliverables' },
  { match: '/influencer/chats', title: 'Chats', subtitle: 'Direct conversations with brands and partners' },
  { match: '/influencer/portfolio', title: 'Portfolio', subtitle: 'Showcase your best reels, campaigns, and creator stats' },
  { match: '/influencer/ai-studio', title: 'AI Content Studio', subtitle: 'Generate viral scripts, hooks, and captions with AI' },
  { match: '/influencer/analytics', title: 'Analytics', subtitle: 'Monitor reach, engagement, and audience growth' },
  { match: '/influencer/profile', title: 'Profile & Settings', subtitle: 'Manage your creator profile, handle, and preferences' },
  { match: '/influencer/notifications', title: 'Notifications', subtitle: 'Stay updated with brand offers, deliverables, and chats' },
  { match: '/influencer/earnings', title: 'Earnings & Payouts', subtitle: 'Track milestone payouts and campaign earnings' },
  { match: '/influencer/social-accounts', title: 'Social Accounts', subtitle: 'Connect and verify your social media channels' },
  { match: '/influencer/brand-offers', title: 'Brand Offers', subtitle: 'Review incoming brand invitations and campaign pitches' },
  { match: '/influencer/agreements', title: 'Agreements', subtitle: 'Review and sign creator collaboration agreements' },
];

const formatRelativeNotifTime = (ts?: string) => {
  if (!ts) return 'Recently';
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return 'Recently';
  const diffMin = Math.floor((Date.now() - date.getTime()) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

export default function InfluencerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, user } = useAuth();
  const userExtras = user as (typeof user & LayoutUserExtras) | null;
  const userId = userExtras?.id || userExtras?._id;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [profile, setProfile] = useState<InfluencerProfile | null>(null);
  const [dashboardData, setDashboardData] = useState<InfluencerDashboardData | null>(null);
  const [hiringRequests, setHiringRequests] = useState<HiringRequest[]>([]);
  const [unreadChatCount, setUnreadChatCount] = useState<number>(0);
  const [isVerified, setIsVerified] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const [snackbarVariant, setSnackbarVariant] = useState<'signup' | 'login' | null>(null);
  const [snackbarBarActive, setSnackbarBarActive] = useState(false);
  const [headerSearchQuery, setHeaderSearchQuery] = useState('');
  const [showHeaderSearch, setShowHeaderSearch] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [readNotificationIds, setReadNotificationIds] = useState<Record<string, boolean>>({});
  const contentWrapperRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  // Sync Lenis scroll dimensions whenever dashboard content loads or changes height
  useEffect(() => {
    if (typeof window === 'undefined' || !contentWrapperRef.current) return;
    const el = contentWrapperRef.current;
    const resizeLenis = () => {
      const lenis = (window as any).__lenis || (window as any).lenis;
      if (lenis && typeof lenis.resize === 'function') {
        lenis.resize();
      }
    };
    resizeLenis();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => resizeLenis());
    observer.observe(el);
    return () => observer.disconnect();
  }, [pathname]);

  const signupDismissKey = `dhandagrow_creator_signup_snackbar_dismissed_${userId || 'default'}`;
  const loginDismissKey = `dhandagrow_creator_login_snackbar_dismissed_${userId || 'default'}`;

  const handleDismissSnackbar = React.useCallback(() => {
    setSnackbarVariant((current) => {
      try {
        if (typeof window !== 'undefined') {
          sessionStorage.removeItem('dhandagrow_creator_signup_snackbar');
          sessionStorage.removeItem('dhandagrow_creator_login_snackbar');
          if (current === 'signup') {
            localStorage.setItem(signupDismissKey, '1');
            localStorage.setItem(loginDismissKey, '1');
          } else if (current === 'login') {
            localStorage.setItem(loginDismissKey, '1');
          }
        }
      } catch {}
      return null;
    });
    setSnackbarBarActive(false);
  }, [signupDismissKey, loginDismissKey]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const fromOnboarding = sessionStorage.getItem('dhandagrow_creator_signup_snackbar') === '1';
      const fromLogin = sessionStorage.getItem('dhandagrow_creator_login_snackbar') === '1';
      const loginDismissed = localStorage.getItem(loginDismissKey) === '1';
      if (fromOnboarding) {
        setSnackbarVariant('signup');
      } else if (fromLogin || !loginDismissed) {
        setSnackbarVariant('login');
      }
    } catch {}
  }, [pathname, signupDismissKey, loginDismissKey]);

  useEffect(() => {
    if (!snackbarVariant) {
      setSnackbarBarActive(false);
      return;
    }

    const startTimer = window.setTimeout(() => {
      setSnackbarBarActive(true);
    }, 40);

    const closeTimer = window.setTimeout(() => {
      handleDismissSnackbar();
    }, 4500);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(closeTimer);
    };
  }, [snackbarVariant, handleDismissSnackbar]);

  useEffect(() => {
    // Instant fallback from local onboarding cache if available
    try {
      creatorOnboardingService.loadOnboardingData(user).then((local) => {
        if (local?.fullName) {
          setProfile((prev) => prev || ({
            fullName: local.fullName,
            full_name: local.fullName,
            username: local.username,
            profile_image: local.profileImage
          } as InfluencerProfile));
        }
      }).catch(() => {});
    } catch {}

    influencerService.getMyProfile().then((res) => {
      if (res?.success && res.data) {
        setProfile(res.data);
      }
    }).catch(() => {});

    // Load social verification status & real dashboard unread chat count
    influencerSocialService.getStatus().then((s) => {
      setIsVerified(Boolean(s && s.total_verified > 0));
    }).catch(() => setIsVerified(false));

    influencerService.getDashboard().then((res) => {
      if (res?.success && res.data) {
        setDashboardData(res.data);
        if (typeof res.data.unread_chat_count === 'number') {
          setUnreadChatCount(res.data.unread_chat_count);
        }
      }
    }).catch(() => {
      chatService.getTotalUnreadCount(userId).then((count) => {
        setUnreadChatCount(count || 0);
      }).catch(() => {});
    });

    marketplaceService.getMyHiringRequests().then((res) => {
      if (Array.isArray(res)) {
        setHiringRequests(res);
      } else if (res && Array.isArray((res as any).data)) {
        setHiringRequests((res as any).data);
      }
    }).catch(() => {});
  }, [user, userId, pathname]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const savedReads = localStorage.getItem(`creator_read_notifications_${userId || 'guest'}`);
      if (savedReads) {
        const parsed = JSON.parse(savedReads);
        if (parsed && typeof parsed === 'object') setReadNotificationIds(parsed);
      }
    } catch {}
  }, [userId]);

  useEffect(() => {
    if (!showNotifications) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowNotifications(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [showNotifications]);

  const notifications = useMemo<LayoutNotification[]>(() => {
    const items: LayoutNotification[] = [];

    for (const hr of hiringRequests) {
      items.push({
        id: `hr-${hr.id || hr.hiring_request_id}`,
        title: `Campaign Offer: ${hr.campaign_name || 'Collaboration'}`,
        description: `${hr.business_name || 'Business'} • Status: ${String(hr.status || 'Pending').replace(/_/g, ' ')}`,
        timestamp: hr.updated_at || hr.created_at || '',
        href: '/influencer/brand-offers',
        type: 'offer',
      });
    }

    if (dashboardData?.recent_activity?.length) {
      for (const act of dashboardData.recent_activity) {
        items.push({
          id: `act-${act.id}`,
          title: act.title,
          description: act.description,
          timestamp: act.timestamp,
          href: '/influencer/collaborations',
          type: 'collaboration',
        });
      }
    }

    if (unreadChatCount > 0) {
      items.push({
        id: `unread-chats-${unreadChatCount}`,
        title: `${unreadChatCount} Unread Chat Message${unreadChatCount === 1 ? '' : 's'}`,
        description: 'You have unread brand messages awaiting your reply.',
        timestamp: new Date().toISOString(),
        href: '/influencer/chats',
        type: 'message',
      });
    }

    items.sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime());
    return items.slice(0, 10);
  }, [hiringRequests, dashboardData, unreadChatCount]);

  const unreadNotificationCount = useMemo(
    () => notifications.filter((n) => !readNotificationIds[n.id]).length,
    [notifications, readNotificationIds]
  );

  const markNotificationRead = (id: string) => {
    setReadNotificationIds((prev) => {
      const updated = { ...prev, [id]: true };
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`creator_read_notifications_${userId || 'guest'}`, JSON.stringify(updated));
        } catch {}
      }
      return updated;
    });
  };

  const markAllNotificationsRead = () => {
    const updated: Record<string, boolean> = { ...readNotificationIds };
    for (const n of notifications) {
      updated[n.id] = true;
    }
    setReadNotificationIds(updated);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(`creator_read_notifications_${userId || 'guest'}`, JSON.stringify(updated));
      } catch {}
    }
  };

  const handleHeaderSearchChange = (value: string) => {
    setHeaderSearchQuery(value);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('influencer-header-search', { detail: value }));
    }
  };

  const activeHeaderMeta = useMemo(() => {
    const matched = ROUTE_HEADER_META.find((item) =>
      item.exact ? pathname === item.match : pathname?.startsWith(item.match)
    );
    return matched || ROUTE_HEADER_META[0];
  }, [pathname]);

  // STRICT 8 NAVIGATION ITEMS SPECIFIED BY REQUIREMENT B
  const navigationItems: NavItem[] = [
    { name: 'Dashboard', href: '/influencer', icon: LayoutDashboard },
    { name: 'Opportunities', href: '/influencer/opportunities', icon: Briefcase },
    { name: 'My Collaborations', href: '/influencer/collaborations', icon: Handshake },
    { name: 'Chats', href: '/influencer/chats', icon: MessageSquare, badge: unreadChatCount },
    { name: 'Portfolio', href: '/influencer/portfolio', icon: FolderGit2 },
    { name: 'AI Content Studio', href: '/influencer/ai-studio', icon: Sparkles },
    { name: 'Analytics', href: '/influencer/analytics', icon: BarChart3 },
    { name: 'Profile & Settings', href: '/influencer/profile', icon: Settings },
  ];

  const cleanFullName = profile?.fullName || profile?.full_name || (user?.fullName && !user.fullName.startsWith('User ') ? user.fullName : (user?.name && !user.name.startsWith('User ') ? user.name : ''));
  const displayName = mounted ? (cleanFullName || userExtras?.firstName || 'Creator') : 'Creator';
  const cleanUsername = profile?.username || userExtras?.username;
  const displaySubtitle = mounted ? (cleanUsername ? `@${cleanUsername.replace(/^@/, '')}` : (user?.email || user?.phone || user?.phone_number || 'Creator Partner')) : 'Creator Partner';
  const rawAvatar = profile?.profile_image || userExtras?.profileImageUrl || userExtras?.image;
  const resolvedSidebarAvatar = resolveAvatarUrl(rawAvatar);
  const avatarError = Boolean(resolvedSidebarAvatar && failedAvatarUrl === resolvedSidebarAvatar);
  const userInitial = displayName.charAt(0).toUpperCase();
  const isChats = pathname?.startsWith('/influencer/chats');
  const isPortfolio = pathname === '/influencer/portfolio';

  const handleCreatorLogout = () => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(loginDismissKey);
        localStorage.removeItem('dhandagrow_creator_login_snackbar_dismissed_default');
      }
    } catch {}
    logout();
  };

  const renderSignupSnackbar = (wrapperClassName: string) => {
    if (!snackbarVariant) return null;
    const isSignup = snackbarVariant === 'signup';
    return (
      <div
        role="status"
        aria-live="polite"
        className={`relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0e241f] via-[#0b132b] to-[#141028] border border-emerald-400/40 px-3.5 py-3 shadow-[0_14px_38px_rgba(0,0,0,0.65)] backdrop-blur-xl animate-in fade-in slide-in-from-bottom-3 duration-300 ${wrapperClassName}`}
      >
        <div className="flex items-start gap-2.5 pb-1">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center shrink-0 mt-0.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-normal text-white leading-tight">
              {isSignup ? 'Sign Up Successful!' : 'Login Successful!'}
            </p>
            <p className="text-[11px] font-normal text-slate-300 mt-0.5 leading-snug">
              {isSignup ? 'Welcome to your Creator Dashboard.' : 'Welcome back to your Creator Dashboard.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleDismissSnackbar}
            aria-label="Dismiss notification"
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Animated bottom progress line: shrinks from blue to green then auto-closes */}
        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/10 overflow-hidden">
          <div
            style={{
              width: snackbarBarActive ? '0%' : '100%',
              backgroundColor: snackbarBarActive ? '#22c55e' : '#3b82f6',
              transition: 'width 4450ms linear, background-color 4450ms linear',
            }}
            className="h-full rounded-full"
          />
        </div>
      </div>
    );
  };

  return (
    <div className={`min-h-screen bg-[#08090d] text-white antialiased selection:bg-[#be32ff]/30 relative ${isChats ? 'h-[100dvh] overflow-hidden md:h-auto md:overflow-visible' : ''}`}>
      {/* Mobile Top Header */}
      <header className="md:hidden flex items-center justify-between px-4 h-16 border-b border-white/10 bg-[#0d0e15]/95 backdrop-blur-md sticky top-0 z-40 shrink-0">
        <Link href="/influencer" className="flex items-center gap-2">
          <img
            src="/images/dhandagrow-text-logo.png"
            alt="DhandaGrow AI"
            className="h-7 w-auto max-w-[150px] object-contain select-none"
          />
          <span className="text-[10px] font-bold text-[#f0449b] px-1.5 py-0.5 rounded-md bg-[#f0449b]/10 border border-[#f0449b]/20">
            Creator Hub
          </span>
        </Link>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl bg-white/5 border border-white/10 text-neutral-300 hover:text-white"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Desktop Fixed Sidebar */}
      <aside className="w-64 border-r border-white/10 bg-[#0b0c13] flex-col hidden md:flex fixed top-0 left-0 h-full z-30 shadow-2xl">
        {/* Brand Header */}
        <div className="h-20 flex items-center justify-between px-5 border-b border-white/10 bg-gradient-to-b from-white/[0.02] to-transparent">
          <Link href="/influencer" className="flex flex-col justify-center min-w-0 group">
            <img
              src="/images/dhandagrow-text-logo.png"
              alt="DhandaGrow AI"
              className="h-8 w-auto max-w-[195px] object-contain select-none group-hover:opacity-90 transition-opacity"
            />
            <span className="text-[10px] font-semibold text-neutral-400 tracking-wider pl-0.5 mt-0.5">
              Creator Hub
            </span>
          </Link>
        </div>

        {/* Navigation Items (8 Essential Items Only) */}
        <div className="flex-1 overflow-y-auto py-5 px-3 space-y-1.5 custom-scrollbar">
          {navigationItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/influencer' && pathname?.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center justify-between px-4 py-2.5 rounded-xl transition-all duration-200 text-[13px] font-medium tracking-[0.035em] group ${
                  isActive
                    ? "bg-gradient-to-r from-[#BE32FF] to-[#EC4899] text-white shadow-[0_0_20px_rgba(190,50,255,0.4)]"
                    : "text-neutral-300 hover:text-white hover:bg-white/[0.05]"
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? "text-white" : "text-neutral-400 group-hover:text-white"
                  }`} />
                  <span className="truncate tracking-[0.035em]">{item.name}</span>
                </div>
                {item.badge !== undefined && item.badge !== null && Number(item.badge) > 0 && (
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                    isActive 
                      ? "bg-white text-[#be32ff] shadow" 
                      : "bg-[#f0449b] text-white shadow-[0_0_10px_rgba(240,68,155,0.5)]"
                  }`}>
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}

          {/* Switch to Business Hub (Single clean secondary link) */}
          <div className="pt-4 mt-4 border-t border-white/5">
            <Link
              href="/dashboard"
              className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium tracking-[0.035em] text-neutral-400 hover:text-white hover:bg-white/[0.04] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-neutral-500" />
              <span className="tracking-[0.035em]">Switch to Brand App</span>
            </Link>
          </div>
        </div>

        {/* Bottom Side-Panel Signup Successful Snackbar */}
        {renderSignupSnackbar('mx-3 mb-2.5')}

        {/* Creator Identity & Logout */}
        <div className="p-3 border-t border-white/10 bg-[#07080d]/90 space-y-2">
          <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/[0.03] border border-white/5">
            <div 
              suppressHydrationWarning 
              className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#fc9a5d] via-[#f0449b] to-[#be32ff] p-0.5 shadow-md shrink-0 overflow-hidden"
            >
              <div className="w-full h-full bg-[#0b0c13] rounded-[9px] flex items-center justify-center overflow-hidden">
                {!avatarError && resolvedSidebarAvatar ? (
                  <img 
                    src={resolvedSidebarAvatar} 
                    alt={displayName} 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (!target.dataset.triedLocalhost && rawAvatar && rawAvatar.startsWith('/')) {
                        target.dataset.triedLocalhost = 'true';
                        target.src = `http://localhost:8000${rawAvatar}`;
                      } else {
                        setFailedAvatarUrl(resolvedSidebarAvatar);
                      }
                    }}
                  />
                ) : (
                  <span className="font-bold text-white text-xs">{userInitial}</span>
                )}
              </div>
            </div>
            <div className="overflow-hidden flex-1 min-w-0">
              <div className="flex items-center gap-1">
                <p suppressHydrationWarning className="text-xs font-bold text-white truncate">{displayName}</p>
                {isVerified && <span title="Verified Creator" className="shrink-0"><ShieldCheck className="w-3 h-3 text-emerald-400" /></span>}
              </div>
              <p suppressHydrationWarning className="text-[10px] text-neutral-400 truncate">{displaySubtitle}</p>
            </div>
          </div>
          <button
            onClick={handleCreatorLogout}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-400/80 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex">
          <div className="w-72 bg-[#0b0c13] h-full border-r border-white/10 flex flex-col p-4 animate-in slide-in-from-left duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <Link href="/influencer" className="flex flex-col justify-center">
                <img
                  src="/images/dhandagrow-text-logo.png"
                  alt="DhandaGrow AI"
                  className="h-7 w-auto max-w-[160px] object-contain select-none"
                />
                <span className="text-[10px] font-semibold text-neutral-400 tracking-wider pl-0.5 mt-0.5">
                  Creator Hub
                </span>
              </Link>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg bg-white/5 text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 py-4 space-y-2 overflow-y-auto custom-scrollbar">
              {navigationItems.map((item) => {
                const isActive = pathname === item.href || (item.href !== '/influencer' && pathname?.startsWith(item.href));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-[13px] font-medium tracking-[0.035em] ${
                      isActive
                        ? "bg-gradient-to-r from-[#BE32FF] to-[#EC4899] text-white shadow-md"
                        : "text-neutral-300 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <Icon className="w-4 h-4 text-white" />
                      <span className="tracking-[0.035em]">{item.name}</span>
                    </div>
                    {item.badge !== undefined && item.badge !== null && Number(item.badge) > 0 && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white text-[#be32ff]">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
            <div className="pt-3 border-t border-white/10">
              <button
                onClick={() => { setMobileMenuOpen(false); handleCreatorLogout(); }}
                className="w-full flex items-center justify-center gap-2 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 rounded-lg"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div
        ref={contentWrapperRef}
        className={`w-full md:pl-64 flex flex-col bg-[#08090d] min-w-0 ${isChats ? 'h-[calc(100dvh-4rem)] md:h-auto md:min-h-screen overflow-hidden md:overflow-x-clip' : 'min-h-screen overflow-x-clip'}`}
      >
        <main className={`flex-1 w-full max-w-7xl mx-auto min-w-0 flex flex-col ${isChats ? 'p-0 sm:p-5 md:p-6 h-full' : isPortfolio ? 'p-3 sm:p-5 md:p-6 pb-1 sm:pb-2' : 'p-3 sm:p-5 md:p-6'}`}>
          {/* Global Creator Dashboard Header across all sidebar screens */}
          <header
            className={`relative z-30 flex items-center justify-between gap-3 px-4 sm:px-5 py-3 rounded-2xl bg-[#0e0f19]/90 border border-white/10 backdrop-blur-xl shadow-lg shrink-0 ${
              isChats ? 'mx-3 mt-3 sm:mx-0 sm:mt-0 mb-4' : 'mb-5 sm:mb-6'
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-gradient-to-r from-[#be32ff] to-[#f0449b] shrink-0" />
                <h2 className="text-sm sm:text-base font-medium text-white tracking-tight truncate">
                  {activeHeaderMeta.title}
                </h2>
              </div>
              <p className="text-[11px] text-neutral-400 font-normal truncate hidden sm:block pl-4">
                {activeHeaderMeta.subtitle}
              </p>
            </div>

            {/* Right Header Icons: Search, Notification Bell, Profile Avatar */}
            <div className="flex items-center gap-2.5 shrink-0">
              {/* Expandable Search */}
              <div className="relative flex items-center">
                {showHeaderSearch ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (pathname !== '/influencer' && pathname !== '/influencer/opportunities') {
                        router.push('/influencer/opportunities');
                      }
                    }}
                    className="relative animate-in fade-in duration-200"
                  >
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <input
                      type="text"
                      value={headerSearchQuery}
                      onChange={(e) => handleHeaderSearchChange(e.target.value)}
                      placeholder="Search opportunities..."
                      aria-label="Search opportunities"
                      className="w-36 sm:w-52 h-9 pl-8 pr-7 rounded-full bg-black/70 border border-white/20 text-xs text-white placeholder:text-neutral-400 focus:outline-none focus:border-[#be32ff] backdrop-blur-md"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setShowHeaderSearch(false);
                        handleHeaderSearchChange('');
                      }}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowHeaderSearch(true)}
                    className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-neutral-300 hover:text-white transition-colors cursor-pointer shrink-0"
                    title="Search opportunities"
                    aria-label="Search opportunities"
                  >
                    <Search className="w-4 h-4" />
                  </button>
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
                  className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-neutral-300 hover:text-white transition-colors relative shrink-0 cursor-pointer"
                  title="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadNotificationCount > 0 && (
                    <span
                      aria-label={`${unreadNotificationCount} unread notifications`}
                      className="min-w-[16px] h-4 px-1 rounded-full bg-[#f0449b] text-[9px] font-semibold text-white flex items-center justify-center absolute -top-1 -right-1 ring-2 ring-[#0e0f19]"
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

                    <div className="max-h-80 overflow-y-auto divide-y divide-white/5 custom-scrollbar">
                      {notifications.length === 0 ? (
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
                                  {formatRelativeNotifTime(notif.timestamp)}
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
                        className="text-[11px] font-medium text-[#be32ff] hover:text-[#d87aff] flex items-center gap-1 transition-colors"
                      >
                        <span>View all notifications</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setShowNotifications(false)}
                        className="text-[11px] text-neutral-400 hover:text-white cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Avatar Thumbnail */}
              <Link
                href="/influencer/profile"
                className="w-9 h-9 rounded-full p-0.5 bg-gradient-to-tr from-[#fc9a5d] via-[#f0449b] to-[#be32ff] shadow-md shrink-0 cursor-pointer hover:scale-105 transition-transform"
                title="Edit Profile"
              >
                <div className="w-full h-full rounded-full bg-[#0b0c13] overflow-hidden flex items-center justify-center">
                  {!avatarError && resolvedSidebarAvatar ? (
                    <img
                      src={resolvedSidebarAvatar}
                      alt={displayName}
                      className="w-full h-full object-cover"
                      onError={() => setFailedAvatarUrl(resolvedSidebarAvatar)}
                    />
                  ) : (
                    <span className="text-xs font-semibold text-white">{userInitial}</span>
                  )}
                </div>
              </Link>
            </div>
          </header>
          {children}
        </main>
      </div>

      {/* Mobile Bottom-Left Signup Successful Snackbar */}
      {renderSignupSnackbar('md:hidden fixed bottom-4 left-4 right-4 z-50')}
    </div>
  );
}
