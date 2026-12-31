"use client";

import React, { useState, useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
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
  Headphones,
  Wallet,
  Star,
  Target,
  FileText,
  Loader2,
  Search,
  ArrowRight,
  Bell
} from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider';
import { normalizeRole } from '@/lib/role-routing';
import influencerService, { InfluencerProfile } from '@/services/influencer.service';
import { chatService } from '@/services/chat.service';
import { influencerSocialService } from '@/services/influencer-social.service';
import { creatorOnboardingService } from '@/services/creator-onboarding.service';
import api from '@/lib/api';
import { OnboardingPaymentGate } from '@/components/influencer/OnboardingPaymentGate';
import { SiteThemeToggle, useSiteTheme } from '@/components/theme/SiteThemeToggle';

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

const CREATOR_SEARCH_KEYWORDS: Record<string, string> = {
  '/influencer': 'home overview dashboard creator hub stats summary',
  '/influencer/opportunities': 'opportunities discover brands requests invites apply pitch',
  '/influencer/collaborations': 'my collaborations active deals campaigns deliverables upload',
  '/influencer/brand-offers': 'offers agreements contracts sign pdf bilateral',
  '/influencer/chats': 'chats messages inbox dms brand conversations',
  '/influencer/portfolio': 'portfolio media kit work samples pdf showcase',
  '/influencer/ai-studio': 'ai content studio reel script captions hooks hashtags ideas',
  '/influencer/analytics': 'analytics insights growth reach engagement followers views',
  '/influencer/matching': 'smart business matching ai brand match recommendations',
  '/influencer/reviews': 'reviews reputation ratings feedback testimonials score',
  '/influencer/earnings': 'earnings payments payout wallet bank upi transactions',
  '/influencer/support': 'support help ticket contact issue',
  '/influencer/profile': 'profile edit bio niches social connect instagram settings',
  '/influencer/settings': 'settings account preferences notifications security',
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

export default function InfluencerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, user, isLoading } = useAuth();
  const { siteDark } = useSiteTheme();
  const userExtras = user as (typeof user & LayoutUserExtras) | null;
  const userId = userExtras?.id || userExtras?._id;
  const normRole = normalizeRole(user?.role);
  const canAccessInfluencer = Boolean(user && (normRole === 'influencer' || normRole === 'admin'));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [profile, setProfile] = useState<InfluencerProfile | null>(null);
  const [unreadChatCount, setUnreadChatCount] = useState<number>(0);
  const [needsOnboardingPayment, setNeedsOnboardingPayment] = useState(false);
  const [checkingPayment, setCheckingPayment] = useState(true);

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('auth_redirect_after', window.location.pathname + window.location.search);
      }
      router.replace('/login/user');
      return;
    }
    if (!normRole) {
      router.replace('/select-role');
      return;
    }
    if (normRole !== 'influencer' && normRole !== 'admin') {
      router.replace('/dashboard');
    }
  }, [user, normRole, isLoading, router]);

  useEffect(() => {
    if (isLoading || !canAccessInfluencer || !userId) {
      setCheckingPayment(false);
      return;
    }
    setCheckingPayment(true);
    api.get('/api/v1/influencer/onboarding/payment-status')
      .then((res) => {
        if (res.data?.required === true && res.data?.has_dashboard_access === false) {
          setNeedsOnboardingPayment(true);
        } else {
          setNeedsOnboardingPayment(false);
        }
      })
      .catch(() => {})
      .finally(() => setCheckingPayment(false));
  }, [userId, isLoading, canAccessInfluencer]);
  const [isVerified, setIsVerified] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);

  // Global Creator Hub Search State (matches Business Panel Navbar)
  const [hubSearchQuery, setHubSearchQuery] = useState('');
  const [showHubSearchDropdown, setShowHubSearchDropdown] = useState(false);
  const [activeHubSearchIdx, setActiveHubSearchIdx] = useState(0);
  const hubSearchContainerRef = useRef<HTMLDivElement>(null);
  const hubSearchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (hubSearchContainerRef.current && !hubSearchContainerRef.current.contains(event.target as Node)) {
        setShowHubSearchDropdown(false);
      }
    };
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setShowHubSearchDropdown(true);
        setTimeout(() => hubSearchInputRef.current?.focus(), 20);
      } else if (event.key === 'Escape') {
        setShowHubSearchDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleShortcut);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleShortcut);
    };
  }, []);

  useEffect(() => {
    if (isLoading || !canAccessInfluencer) return;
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
      if (res?.success && res.data && typeof res.data.unread_chat_count === 'number') {
        setUnreadChatCount(res.data.unread_chat_count);
      }
    }).catch(() => {
      chatService.getTotalUnreadCount(userId).then((count) => {
        setUnreadChatCount(count || 0);
      }).catch(() => {});
    });
  }, [user, userId, isLoading, canAccessInfluencer, pathname]);

  useEffect(() => {
    if (!canAccessInfluencer || !userId) return;
    const onFocus = () => {
      chatService.getTotalUnreadCount(userId).then((count) => {
        setUnreadChatCount(count || 0);
      }).catch(() => {});
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [canAccessInfluencer, userId]);

  // STRICT NAVIGATION ITEMS
  const navigationItems: NavItem[] = useMemo(() => [
    { name: 'Dashboard', href: '/influencer', icon: LayoutDashboard },
    { name: 'Opportunities', href: '/influencer/opportunities', icon: Briefcase },
    { name: 'My Collaborations', href: '/influencer/collaborations', icon: Handshake },
    { name: 'Offers & Agreements', href: '/influencer/brand-offers', icon: FileText },
    { name: 'Chats', href: '/influencer/chats', icon: MessageSquare, badge: unreadChatCount },
    { name: 'Portfolio', href: '/influencer/portfolio', icon: FolderGit2 },
    { name: 'AI Content Studio', href: '/influencer/ai-studio', icon: Sparkles },
    { name: 'Analytics', href: '/influencer/analytics', icon: BarChart3 },
    { name: 'Smart Business Matching', href: '/influencer/matching', icon: Target },
    { name: 'Reviews & Reputation', href: '/influencer/reviews', icon: Star },
    { name: 'Earnings & Payments', href: '/influencer/earnings', icon: Wallet },
    { name: 'Support', href: '/influencer/support', icon: Headphones },
    { name: 'Profile & Settings', href: '/influencer/profile', icon: Settings },
  ], [unreadChatCount]);

  const hubSearchResults = useMemo(() => {
    const allItems = [
      ...navigationItems,
      { name: 'Notifications', href: '/influencer/notifications', icon: Bell },
      { name: 'Account Settings', href: '/influencer/settings', icon: Settings },
    ];
    const q = hubSearchQuery.trim().toLowerCase();
    if (!q) {
      return allItems;
    }
    return allItems.filter((item) => {
      const hay = `${item.name} ${item.href} ${CREATOR_SEARCH_KEYWORDS[item.href] || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [hubSearchQuery, navigationItems]);

  const handleSelectHubSearch = (href: string) => {
    setShowHubSearchDropdown(false);
    setHubSearchQuery('');
    router.push(href);
  };

  const cleanFullName = profile?.fullName || profile?.full_name || (user?.fullName && !user.fullName.startsWith('User ') ? user.fullName : (user?.name && !user.name.startsWith('User ') ? user.name : ''));
  const displayName = mounted ? (cleanFullName || userExtras?.firstName || 'Creator') : 'Creator';
  const cleanUsername = profile?.username || userExtras?.username;
  const displaySubtitle = mounted ? (cleanUsername ? `@${cleanUsername.replace(/^@/, '')}` : (user?.email || user?.phone || user?.phone_number || 'Creator Partner')) : 'Creator Partner';
  const rawAvatar =
    profile?.profile_image ||
    (profile as { avatar?: string; profile_image_url?: string } | null)?.avatar ||
    (profile as { profile_image_url?: string } | null)?.profile_image_url ||
    userExtras?.profileImageUrl ||
    userExtras?.image ||
    (userExtras as { avatar?: string; picture?: string; photoURL?: string; profile_image_url?: string } | null)?.avatar ||
    (userExtras as { picture?: string } | null)?.picture ||
    (userExtras as { photoURL?: string } | null)?.photoURL ||
    (userExtras as { profile_image_url?: string } | null)?.profile_image_url;
  const resolvedSidebarAvatar = resolveAvatarUrl(rawAvatar);
  const avatarError = Boolean(resolvedSidebarAvatar && failedAvatarUrl === resolvedSidebarAvatar);
  const userInitial = displayName.charAt(0).toUpperCase();
  const isChats = pathname?.startsWith('/influencer/chats');
  const isPortfolio = pathname === '/influencer/portfolio';

  const logoSrc = siteDark ? '/images/dhandagrow-text-logo.png' : '/images/logo-horizontal-light.png';

  if (isLoading || !canAccessInfluencer) {
    return (
      <div className="portal-shell portal-influencer h-screen w-full flex flex-col items-center justify-center bg-[#08090d] text-white">
        <Loader2 className="w-8 h-8 animate-spin text-[#be32ff] mb-3" />
        <p className="text-sm text-neutral-400">
          {isLoading ? 'Verifying session...' : !user ? 'Redirecting to login...' : 'Redirecting to your workspace...'}
        </p>
      </div>
    );
  }

  return (
    <div className={`portal-shell portal-influencer min-h-screen bg-[#08090d] text-white antialiased selection:bg-[#be32ff]/30 relative ${isChats ? 'h-[100dvh] overflow-hidden md:h-auto md:overflow-visible' : ''}`}>
      {/* Mobile Top Header */}
      <header className="md:hidden flex items-center justify-between px-4 h-16 border-b border-white/10 bg-[#0d0e15]/95 backdrop-blur-md sticky top-0 z-40 shrink-0">
        <Link href="/influencer" className="flex items-center gap-2 min-w-0">
          <img
            src={logoSrc}
            alt="DhandaGrow AI"
            className="h-7 w-auto max-w-[140px] object-contain select-none"
          />
          <span className="text-[10px] font-bold text-[#f0449b] px-1.5 py-0.5 rounded-md bg-[#f0449b]/10 border border-[#f0449b]/20 shrink-0">
            Creator Hub
          </span>
        </Link>
        <div className="flex items-center gap-2 shrink-0">
          <SiteThemeToggle />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-neutral-300 hover:text-white"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Desktop Fixed Sidebar */}
      <aside className="w-64 border-r border-white/10 bg-[#0b0c13] flex-col hidden md:flex fixed top-0 left-0 h-full z-30 shadow-2xl">
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/10 bg-gradient-to-b from-white/[0.02] to-transparent">
          <Link href="/influencer" className="flex flex-col justify-center min-w-0 group">
            <img
              src={logoSrc}
              alt="DhandaGrow AI"
              className="h-7 w-auto max-w-[185px] object-contain select-none group-hover:opacity-90 transition-opacity"
            />
            <span className="text-[10px] font-semibold text-neutral-400 tracking-wider pl-0.5 mt-0.5">
              Creator Hub
            </span>
          </Link>
        </div>

        {/* Navigation Items (8 Essential Items Only) */}
        <div data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain py-5 px-3 space-y-1.5 custom-scrollbar">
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
        </div>

        {/* Creator Identity & Logout */}
        <div className="p-3 pb-14 border-t border-white/10 bg-[#07080d]/90 space-y-2">
          <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/[0.03] border border-white/5">
            <div 
              suppressHydrationWarning 
              className="w-9 h-9 aspect-square rounded-full bg-gradient-to-tr from-[#fc9a5d] via-[#f0449b] to-[#be32ff] p-[2px] shadow-md shrink-0 overflow-hidden"
            >
              <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center bg-slate-900">
                {!avatarError && resolvedSidebarAvatar ? (
                  <img 
                    src={resolvedSidebarAvatar} 
                    alt={displayName} 
                    className="w-full h-full block rounded-full object-cover object-center"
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
            onClick={() => logout()}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400/80 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div data-lenis-prevent className="md:hidden fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex">
          <div className="w-72 bg-[#0b0c13] h-full border-r border-white/10 flex flex-col p-4 animate-in slide-in-from-left duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <Link href="/influencer" className="flex flex-col justify-center">
                <img
                  src={logoSrc}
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
            <div data-lenis-prevent className="flex-1 py-4 space-y-2 overflow-y-auto overscroll-contain custom-scrollbar">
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
                      <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-neutral-400"}`} />
                      <span className="tracking-[0.035em]">{item.name}</span>
                    </div>
                    {item.badge !== undefined && item.badge !== null && Number(item.badge) > 0 && (
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        isActive ? "bg-white text-[#be32ff]" : "bg-[#f0449b] text-white"
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
            <div className="pt-3 border-t border-white/10">
              <button
                onClick={() => { setMobileMenuOpen(false); logout(); }}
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
      <div className={`w-full md:pl-64 flex flex-col bg-[#08090d] min-w-0 ${isChats ? 'h-[calc(100dvh-4rem)] md:h-auto md:min-h-screen overflow-hidden md:overflow-x-clip' : 'min-h-screen overflow-x-clip'}`}>
        {/* Desktop Top Navbar Bar with Creator Hub Search & Theme Toggle */}
        <header className="hidden md:flex h-16 shrink-0 items-center justify-between gap-4 px-6 border-b border-white/10 bg-[#0b0c13]/90 backdrop-blur-xl sticky top-0 z-30">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div className="flex items-center gap-2.5 shrink-0">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Creator Hub
              </span>
              {isVerified && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                  <ShieldCheck className="w-3 h-3" />
                  Verified Creator
                </span>
              )}
            </div>

            {/* Creator Hub Global Search Bar */}
            <div ref={hubSearchContainerRef} className="relative flex-1 max-w-xl min-w-0">
              <div className="relative flex items-center">
                <Search className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none shrink-0" />
                <input
                  ref={hubSearchInputRef}
                  type="text"
                  value={hubSearchQuery}
                  onFocus={() => setShowHubSearchDropdown(true)}
                  onChange={(e) => {
                    setHubSearchQuery(e.target.value);
                    setActiveHubSearchIdx(0);
                    setShowHubSearchDropdown(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setShowHubSearchDropdown(true);
                      setActiveHubSearchIdx((prev) =>
                        hubSearchResults.length > 0 ? (prev + 1) % hubSearchResults.length : 0
                      );
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      setShowHubSearchDropdown(true);
                      setActiveHubSearchIdx((prev) =>
                        hubSearchResults.length > 0
                          ? (prev - 1 + hubSearchResults.length) % hubSearchResults.length
                          : 0
                      );
                    } else if (e.key === 'Enter' && hubSearchResults.length > 0) {
                      e.preventDefault();
                      const chosen = hubSearchResults[activeHubSearchIdx] || hubSearchResults[0];
                      handleSelectHubSearch(chosen.href);
                    } else if (e.key === 'Escape') {
                      setShowHubSearchDropdown(false);
                    }
                  }}
                  placeholder="Search collaborations, opportunities, chats, studio..."
                  aria-label="Search Creator Hub pages"
                  className={`w-full h-9 pl-9 pr-16 rounded-xl border text-xs focus:outline-none focus:border-[#be32ff] transition-all ${
                    !siteDark
                      ? 'bg-slate-100/90 border-slate-200 text-slate-900 placeholder:text-slate-500'
                      : 'bg-white/[0.04] border-white/10 text-white placeholder:text-slate-500'
                  }`}
                />
                {hubSearchQuery ? (
                  <button
                    type="button"
                    onClick={() => {
                      setHubSearchQuery('');
                      setActiveHubSearchIdx(0);
                      hubSearchInputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                    className="absolute right-2 p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <kbd
                    className={`hidden lg:inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-mono absolute right-2.5 pointer-events-none ${
                      !siteDark
                        ? 'bg-white border-slate-200 text-slate-500'
                        : 'bg-white/[0.06] border-white/10 text-slate-400'
                    }`}
                  >
                    Ctrl K
                  </kbd>
                )}
              </div>

              {showHubSearchDropdown && (
                <div
                  className={`absolute left-0 right-0 top-[calc(100%+8px)] rounded-2xl border overflow-hidden z-50 animate-in fade-in slide-in-from-top-1 duration-150 ${
                    !siteDark
                      ? 'bg-white border-slate-200 shadow-xl text-slate-900'
                      : 'bg-[#0d1123] border-white/15 shadow-2xl text-white'
                  }`}
                >
                  <div
                    className={`px-3.5 py-2 border-b flex items-center justify-between text-[11px] ${
                      !siteDark ? 'border-slate-100 text-slate-500' : 'border-white/10 text-slate-400'
                    }`}
                  >
                    <span>
                      {hubSearchQuery.trim()
                        ? `${hubSearchResults.length} result${hubSearchResults.length === 1 ? '' : 's'}`
                        : 'Quick Jump — Creator Hub'}
                    </span>
                    <span className="text-[10px]">↑↓ navigate • Enter open</span>
                  </div>

                  {hubSearchResults.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-slate-400">
                      No matching Creator Hub pages found for &ldquo;{hubSearchQuery}&rdquo;.
                    </div>
                  ) : (
                    <div
                      data-lenis-prevent
                      className="max-h-80 overflow-y-auto py-1.5 custom-scrollbar overscroll-contain"
                    >
                      {hubSearchResults.map((item, idx) => {
                        const isSelected = idx === activeHubSearchIdx;
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.href}
                            type="button"
                            onMouseEnter={() => setActiveHubSearchIdx(idx)}
                            onClick={() => handleSelectHubSearch(item.href)}
                            className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                              isSelected
                                ? !siteDark
                                  ? 'bg-purple-50 text-slate-900'
                                  : 'bg-purple-500/15 text-white'
                                : !siteDark
                                  ? 'hover:bg-slate-50 text-slate-700'
                                  : 'hover:bg-white/5 text-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <Icon className="w-4 h-4 text-[#be32ff] shrink-0" />
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-semibold truncate">{item.name}</span>
                                  <span
                                    className={`text-[10px] px-1.5 py-0.5 rounded-full border shrink-0 ${
                                      !siteDark
                                        ? 'bg-slate-100 border-slate-200 text-slate-600'
                                        : 'bg-white/[0.06] border-white/10 text-slate-300'
                                    }`}
                                  >
                                    Creator Hub
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-400 truncate mt-0.5">{item.href}</p>
                              </div>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <SiteThemeToggle />
          </div>
        </header>

        <main className={`flex-1 w-full max-w-7xl mx-auto min-w-0 flex flex-col ${isChats ? 'p-0 sm:p-5 md:p-6 h-full' : isPortfolio ? 'p-3 sm:p-5 md:p-6 pb-1 sm:pb-2' : 'p-3 sm:p-5 md:p-6'}`}>
          {checkingPayment ? (
            <div className="min-h-[60vh] flex items-center justify-center">
              <Loader2 className="w-7 h-7 animate-spin text-purple-400" />
            </div>
          ) : needsOnboardingPayment ? (
            <OnboardingPaymentGate onSuccess={() => setNeedsOnboardingPayment(false)} />
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
