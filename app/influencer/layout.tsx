"use client";

import React, { useState, useEffect, useSyncExternalStore, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider';
import influencerService, { InfluencerProfile } from '@/services/influencer.service';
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

export default function InfluencerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { logout, user } = useAuth();
  const userExtras = user as (typeof user & LayoutUserExtras) | null;
  const userId = userExtras?.id || userExtras?._id;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [profile, setProfile] = useState<InfluencerProfile | null>(null);
  const [unreadChatCount, setUnreadChatCount] = useState<number>(0);
  const [isVerified, setIsVerified] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const [showSignupSnackbar, setShowSignupSnackbar] = useState(false);
  const [snackbarBarActive, setSnackbarBarActive] = useState(false);
  const contentWrapperRef = useRef<HTMLDivElement>(null);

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

  const snackbarDismissKey = `dhandagrow_creator_signup_snackbar_dismissed_${userId || 'default'}`;

  const handleDismissSnackbar = React.useCallback(() => {
    setShowSignupSnackbar(false);
    setSnackbarBarActive(false);
    try {
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('dhandagrow_creator_signup_snackbar');
        localStorage.setItem(snackbarDismissKey, '1');
      }
    } catch {}
  }, [snackbarDismissKey]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const fromOnboarding = sessionStorage.getItem('dhandagrow_creator_signup_snackbar') === '1';
      const dismissed = localStorage.getItem(snackbarDismissKey) === '1';
      if (fromOnboarding || !dismissed) {
        setShowSignupSnackbar(true);
      }
    } catch {}
  }, [pathname, snackbarDismissKey]);

  useEffect(() => {
    if (!showSignupSnackbar) {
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
  }, [showSignupSnackbar, handleDismissSnackbar]);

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
      if (res?.success && res.data && typeof res.data.unread_chat_count === 'number') {
        setUnreadChatCount(res.data.unread_chat_count);
      }
    }).catch(() => {
      chatService.getTotalUnreadCount(userId).then((count) => {
        setUnreadChatCount(count || 0);
      }).catch(() => {});
    });
  }, [user, userId, pathname]);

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

  const renderSignupSnackbar = (wrapperClassName: string) => {
    if (!showSignupSnackbar) return null;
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
              Sign Up Successful!
            </p>
            <p className="text-[11px] font-normal text-slate-300 mt-0.5 leading-snug">
              Welcome to your Creator Dashboard.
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
            onClick={() => logout()}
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
      <div
        ref={contentWrapperRef}
        className={`w-full md:pl-64 flex flex-col bg-[#08090d] min-w-0 ${isChats ? 'h-[calc(100dvh-4rem)] md:h-auto md:min-h-screen overflow-hidden md:overflow-x-clip' : 'min-h-screen overflow-x-clip'}`}
      >
        <main className={`flex-1 w-full max-w-7xl mx-auto min-w-0 flex flex-col ${isChats ? 'p-0 sm:p-5 md:p-6 h-full' : isPortfolio ? 'p-3 sm:p-5 md:p-6 pb-1 sm:pb-2' : 'p-3 sm:p-5 md:p-6'}`}>
          {children}
        </main>
      </div>

      {/* Mobile Bottom-Left Signup Successful Snackbar */}
      {renderSignupSnackbar('md:hidden fixed bottom-4 left-4 right-4 z-50')}
    </div>
  );
}
