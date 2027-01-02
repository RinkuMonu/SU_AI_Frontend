"use client";

import { useState, useRef, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from "@/components/auth/AuthProvider";
import { 
  Menu,
  Search,
  Bell, 
  CheckCircle2, 
  Circle, 
  ChevronDown, 
  User as UserIcon, 
  Building2, 
  Settings, 
  LogOut, 
  Sparkles, 
  Phone, 
  Mail,
  ShieldCheck,
  Headphones,
  Compass,
  X,
  ArrowRight,
  Trash2
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { userService } from "@/services/user.service";
import { notificationsService, UserNotificationItem } from "@/services/notifications.service";
import { listBrandKits } from "@/services/brand.service";
import { BrandKit } from "@/types/brand";
import { useSidebar } from "@/components/layout/SidebarContext";
import { navigation } from "@/components/layout/Sidebar";
import { isMobileViewport, startDashboardTour } from "@/components/tour/DashboardTour";
import { sanitizeUserNames } from "@/lib/user-name";
import api from "@/lib/api";
import { SiteThemeToggle } from "@/components/theme/SiteThemeToggle";

interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  category: "Tool / Page" | "Brand Kit" | "Notification";
  keywords?: string;
}

const SEARCH_KEYWORDS_BY_HREF: Record<string, string> = {
  "/dashboard": "home overview summary stats analytics",
  "/brand": "brand kit logo colors fonts tagline palette business identity",
  "/content": "ai content generation caption copy blog post text writer",
  "/create/reel": "video reel short instagram youtube music",
  "/ai-post": "image poster banner graphic social post design",
  "/ai-calendar": "schedule planner content calendar dates posts",
  "/ai-photoshoot/avatar": "ai avatar portrait model photoshoot headshot",
  "/ai-photoshoot/product": "product photography background studio ecommerce",
  "/website-builder": "site landing page web builder html domain",
  "/ppt-maker": "presentation slides deck powerpoint pdf",
  "/festivals": "festival diwali holi eid wish greeting template",
  "/influencers": "creators collaboration campaign marketplace",
  "/uni-ai": "hinglish chat assistant bot agent uni ai",
  "/social-platforms": "connect social media accounts",
  "/social-platforms/instagram": "insta ig reels posts connect",
  "/social-platforms/facebook": "fb page posts connect",
  "/social-platforms/linkedin": "professional network posts connect",
  "/analytics": "insights performance metrics reach engagement growth",
  "/subscription": "plans pricing upgrade pro billing",
  "/subscription/transactions": "payments autopay receipt invoice history cashfree",
  "/subscription/credits": "ai tokens credit usage balance remaining",
  "/support": "help ticket chat issue contact",
  "/notifications": "alerts bell updates messages",
  "/settings": "profile account password theme preferences",
};

export function Navbar() {
  const { user, logout, updateUser } = useAuth();
  const { toggleSidebar } = useSidebar();
  const router = useRouter();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Global Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [activeSearchIdx, setActiveSearchIdx] = useState(0);
  const [cachedBrands, setCachedBrands] = useState<BrandKit[]>([]);
  const brandsFetchedRef = useRef(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const notifDropdownRef = useRef<HTMLDivElement>(null);
  const profileDropdownRef = useRef<HTMLDivElement>(null);
  const fetchedProfileUserRef = useRef<string | null>(null);

  // Fetch fresh profile once per session user to sync real name, avatar & contact details
  useEffect(() => {
    let isMounted = true;
    const currentUserKey = user?.id || (user as any)?._id || user?.phone || user?.email || null;
    if (!currentUserKey || fetchedProfileUserRef.current === currentUserKey) {
      return;
    }

    const fetchFreshProfile = async () => {
      try {
        const fresh = await userService.getProfile();
        if (!fresh || !isMounted) return;
        fetchedProfileUserRef.current = currentUserKey;

        const cleanFreshNames = sanitizeUserNames(fresh);
        const cleanCurrentNames = sanitizeUserNames(user);
        const freshImg = fresh.image || fresh.profileImageUrl || fresh.avatar || (fresh as any).picture;

        const shouldUpdate =
          (cleanFreshNames.fullName && cleanFreshNames.fullName !== cleanCurrentNames.fullName) ||
          (cleanFreshNames.firstName && cleanFreshNames.firstName !== cleanCurrentNames.firstName) ||
          (cleanFreshNames.lastName && cleanFreshNames.lastName !== cleanCurrentNames.lastName) ||
          (freshImg && freshImg !== user?.image && freshImg !== user?.profileImageUrl) ||
          (fresh.email && fresh.email !== user?.email);

        if (shouldUpdate) {
          updateUser({
            ...fresh,
            firstName: cleanFreshNames.firstName || cleanCurrentNames.firstName,
            lastName: cleanFreshNames.lastName || cleanCurrentNames.lastName,
            name: cleanFreshNames.fullName || cleanCurrentNames.fullName,
            fullName: cleanFreshNames.fullName || cleanCurrentNames.fullName,
            ...(freshImg ? { image: freshImg, profileImageUrl: freshImg } : {}),
          });
        }
      } catch (_) {
        // Silently continue if backend fetch fails
      }
    };

    fetchFreshProfile();
    return () => {
      isMounted = false;
    };
  }, [user, updateUser]);
  
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(target)) {
        setShowNotifications(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(target)) {
        setShowProfileMenu(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(target)) {
        setShowSearchDropdown(false);
        setMobileSearchOpen(false);
      }
    }
    
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setShowSearchDropdown(true);
        setTimeout(() => searchInputRef.current?.focus(), 20);
        return;
      }
      if (event.key === "Escape") {
        setShowNotifications(false);
        setShowProfileMenu(false);
        setShowSearchDropdown(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const [notifications, setNotifications] = useState<UserNotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifLoading, setNotifLoading] = useState(false);

  const ensureBrandsLoaded = () => {
    if (brandsFetchedRef.current || !user) return;
    brandsFetchedRef.current = true;
    void listBrandKits()
      .then((items) => {
        if (Array.isArray(items)) setCachedBrands(items);
      })
      .catch(() => {});
  };

  const navSearchItems = useMemo<SearchResultItem[]>(() => {
    const items: SearchResultItem[] = [];
    for (const entry of navigation as Array<{
      id?: string;
      name: string;
      href?: string;
      children?: Array<{ id?: string; name: string; href: string }>;
    }>) {
      if (entry.href) {
        items.push({
          id: `nav-${entry.href}`,
          title: entry.name,
          subtitle: entry.href,
          href: entry.href,
          category: "Tool / Page",
          keywords: SEARCH_KEYWORDS_BY_HREF[entry.href] || "",
        });
      }
      if (Array.isArray(entry.children)) {
        for (const child of entry.children) {
          items.push({
            id: `nav-${child.href}`,
            title: child.name,
            subtitle: `${entry.name} • ${child.href}`,
            href: child.href,
            category: "Tool / Page",
            keywords: `${entry.name} ${SEARCH_KEYWORDS_BY_HREF[child.href] || ""}`,
          });
        }
      }
    }
    return items;
  }, []);

  const searchResults = useMemo<SearchResultItem[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return navSearchItems.slice(0, 6);
    }

    const matches: SearchResultItem[] = [];
    for (const item of navSearchItems) {
      const hay = `${item.title} ${item.subtitle} ${item.keywords || ""}`.toLowerCase();
      if (hay.includes(q)) {
        matches.push(item);
      }
    }

    for (const brand of cachedBrands) {
      const bName = (brand.business_name || brand.brand_name || "").trim();
      if (!bName) continue;
      const hay = `${bName} ${brand.business_category || ""} ${brand.tagline || ""} ${brand.website || ""}`.toLowerCase();
      if (hay.includes(q)) {
        matches.push({
          id: `brand-${brand.id || bName}`,
          title: bName,
          subtitle: brand.business_category || brand.tagline || "Saved Brand Kit",
          href: "/brand",
          category: "Brand Kit",
        });
      }
    }

    for (const notif of notifications) {
      const hay = `${notif.title || ""} ${notif.message || ""}`.toLowerCase();
      if (hay.includes(q)) {
        matches.push({
          id: `notif-${notif.id}`,
          title: notif.title || "Notification",
          subtitle: notif.message || "View notification",
          href: `/notifications?open=${encodeURIComponent(notif.id)}`,
          category: "Notification",
        });
      }
    }

    return matches.slice(0, 10);
  }, [searchQuery, navSearchItems, cachedBrands, notifications]);

  const handleSelectSearchItem = (item: SearchResultItem) => {
    setShowSearchDropdown(false);
    setMobileSearchOpen(false);
    setSearchQuery("");
    router.push(item.href);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    (window as unknown as { __dgUnreadNotifCount?: number }).__dgUnreadNotifCount = unreadCount;
    window.dispatchEvent(
      new CustomEvent("notifications-unread-count", { detail: { unreadCount } })
    );
  }, [unreadCount]);

  const lastNotifIdsRef = useRef<Set<string>>(new Set());

  const loadNotifications = async () => {
    if (!user) return;
    try {
      setNotifLoading(true);
      const res = await notificationsService.getNotifications(1, 10);
      const incomingList = Array.isArray(res.notifications) ? res.notifications : [];
      const prevIds = lastNotifIdsRef.current;
      const hasNewCollab = incomingList.some(
        (n) => n.id && !prevIds.has(n.id) && String(n.type || "").startsWith("collaboration_")
      );
      lastNotifIdsRef.current = new Set(incomingList.map((n) => n.id).filter(Boolean));
      setNotifications(incomingList);
      setUnreadCount(res.unread_count);
      if (prevIds.size > 0 && hasNewCollab && typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("marketplace-updated"));
      }
    } catch {
      // Silently ignore if backend is temporarily unreachable
    } finally {
      setNotifLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    void loadNotifications();

    const refreshNotifications = () => {
      void loadNotifications();
    };

    window.addEventListener("notifications-updated", refreshNotifications);
    window.addEventListener("credit-update", refreshNotifications);

    // Background polling fallback so business notifications update immediately without SSE stream
    const pollInterval = window.setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        void loadNotifications();
      }
    }, 10000);

    // Real-time Server-Sent Events (SSE) for instant notifications when stream endpoint is enabled
    let eventSource: EventSource | null = null;
    let cancelled = false;

    const connectSse = async () => {
      if (typeof window === "undefined" || typeof EventSource === "undefined") return;
      const isLocal =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1" ||
        window.location.hostname === "0.0.0.0";
      const sseBase = isLocal
        ? (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000").replace(/\/+$/, "")
        : "";

      let token =
        localStorage.getItem("access_token") || localStorage.getItem("token") || "";
      if (!token) {
        try {
          const res = await api.get("/api/v1/notifications/stream-token");
          token = res.data?.token || "";
        } catch {
          token = "";
        }
      }
      if (cancelled) return;

      const streamUrl = token
        ? `${sseBase}/api/v1/notifications/stream?token=${encodeURIComponent(token)}`
        : `${sseBase}/api/v1/notifications/stream`;

      try {
        eventSource = new EventSource(streamUrl, { withCredentials: true });
        eventSource.onerror = () => {
          eventSource?.close();
          eventSource = null;
        };
        eventSource.addEventListener("new_notification", (ev: MessageEvent) => {
          try {
            const parsed = JSON.parse(ev.data || "{}");
            const incoming = parsed?.notification as UserNotificationItem | undefined;
            if (!incoming || !incoming.id) {
              void loadNotifications();
              return;
            }
            setNotifications((prev) => {
              if (prev.some((n) => n.id === incoming.id)) return prev;
              setUnreadCount((c) => c + (incoming.is_read ? 0 : 1));
              return [incoming, ...prev].slice(0, 10);
            });
            window.dispatchEvent(new CustomEvent("marketplace-updated"));
          } catch {
            void loadNotifications();
          }
        });
      } catch {
        // Ignore if EventSource initialization fails
      }
    };

    void connectSse();

    return () => {
      cancelled = true;
      window.clearInterval(pollInterval);
      window.removeEventListener("notifications-updated", refreshNotifications);
      window.removeEventListener("credit-update", refreshNotifications);
      eventSource?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, (user as any)?._id]);

  const markAsRead = async (notif: UserNotificationItem) => {
    if (!notif.is_read) {
      setNotifications((prev) => prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
      notificationsService.markAsRead(notif.id).catch(() => {});
    }
    setShowNotifications(false);
    const targetUrl = notif.action_url?.trim();
    if (targetUrl && targetUrl !== "/dashboard") {
      router.push(targetUrl);
      return;
    }
    router.push(`/notifications?open=${encodeURIComponent(notif.id)}`);
  };

  const markAllAsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
    notificationsService.markAllAsRead().catch(() => {});
  };

  const handleDeleteNotification = async (e: React.MouseEvent, notif: UserNotificationItem) => {
    e.stopPropagation();
    setNotifications((prev) => prev.filter((n) => n.id !== notif.id));
    if (!notif.is_read) {
      setUnreadCount((c) => Math.max(0, c - 1));
    }
    notificationsService.deleteNotification(notif.id).catch(() => {});
  };

  const handleClearAllNotifications = async () => {
    setNotifications([]);
    setUnreadCount(0);
    notificationsService.clearAllNotifications().catch(() => {});
  };

  const formatNotifTime = (iso?: string | null) => {
    if (!iso) return 'Just now';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'Just now';
    const diffMs = Date.now() - d.getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return d.toLocaleDateString();
  };

  const hasUnread = unreadCount > 0 || notifications.some((n) => !n.is_read);

  const isBusiness = user?.role === 'business' || user?.role === 'businessman' || user?.accountType === 'business';

  const [uploadedAvatar, setUploadedAvatar] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("dhandagrow_profile_avatar");
      if (saved) setUploadedAvatar(saved);
    } catch {}
  }, []);

  // Resolve avatar URL from all possible backend/OAuth property names
  const avatarUrl = 
    user?.image || 
    user?.profileImageUrl || 
    user?.avatar || 
    (user as any)?.picture || 
    (user as any)?.photoURL || 
    (user as any)?.profile_image_url ||
    (isBusiness ? user?.business_logo : null) ||
    uploadedAvatar;

  useEffect(() => {
    setImageError(false);
  }, [avatarUrl]);

  // If no profile image, compute initials (e.g. "Deepak Yadav" -> "DY", "Deepak" -> "DK")
  const getInitials = (name?: string | null, email?: string | null): string => {
    if (name && name.trim()) {
      const parts = name.trim().split(/\s+/).filter(Boolean);
      if (parts.length >= 2) {
        const first = parts[0].charAt(0).toUpperCase();
        const last = parts[parts.length - 1].charAt(0).toUpperCase();
        return `${first}${last}`;
      } else if (parts.length === 1) {
        const word = parts[0];
        if (word.length >= 2) {
          return (word.charAt(0) + word.charAt(word.length - 1)).toUpperCase();
        }
        return word.charAt(0).toUpperCase();
      }
    }
    if (email && email.trim()) {
      return email.charAt(0).toUpperCase();
    }
    return "U";
  };

  const bName =
    user?.business_name ||
    user?.businessName ||
    (user as any)?.company_name ||
    (typeof window !== "undefined" ? (localStorage.getItem("business_name") || localStorage.getItem("onboarding_business_name")) : null);

  const cleanedNavNames = sanitizeUserNames(user);
  const displayName =
    cleanedNavNames.fullName ||
    bName ||
    (user?.email ? user.email.split('@')[0] : 'Account');

  const initials = getInitials(displayName, user?.email);

  return (
    <header className="sticky top-0 z-40 flex h-14 min-[375px]:h-16 min-[1920px]:h-[72px] shrink-0 items-center gap-x-1.5 min-[375px]:gap-x-2.5 border-b border-white/5 bg-[#071023] px-2.5 min-[375px]:px-3.5 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8 min-[1920px]:px-12">
      <button 
        type="button" 
        onClick={toggleSidebar}
        className="-m-2 p-2 text-text-muted hover:text-white md:hidden cursor-pointer rounded-lg hover:bg-white/5 transition-colors shrink-0"
        title="Open Sidebar"
      >
        <span className="sr-only">Open sidebar</span>
        <Menu className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
      </button>

      {/* Separator */}
      <div className="hidden min-[375px]:block h-5 w-px bg-border md:hidden shrink-0" aria-hidden="true" />

      <div className="flex flex-1 items-center gap-x-2 sm:gap-x-4 self-stretch lg:gap-x-6 min-w-0">
        <div
          ref={searchContainerRef}
          className="relative flex flex-1 items-center justify-start gap-2 sm:gap-3 pr-0 sm:pr-4 min-w-0"
        >
          {/* Mobile Search Icon Button (< sm) */}
          {!mobileSearchOpen && (
            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen(true);
                ensureBrandsLoaded();
                setShowSearchDropdown(true);
                setTimeout(() => searchInputRef.current?.focus(), 0);
              }}
              aria-label="Open search"
              className="sm:hidden w-9 h-9 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <Search className="w-4 h-4" />
            </button>
          )}

          {/* Search Input Box */}
          <div
            className={`${
              mobileSearchOpen
                ? "fixed inset-x-3 top-3.5 z-50 flex bg-[#0d1123] p-1 rounded-2xl border border-white/15 shadow-2xl sm:static sm:inset-auto sm:z-auto sm:bg-transparent sm:p-0 sm:rounded-none sm:border-0 sm:shadow-none"
                : "hidden sm:flex"
            } relative flex-1 min-w-0 max-w-2xl lg:max-w-3xl xl:max-w-4xl items-center`}
          >
            <Search className="absolute left-3.5 w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 pointer-events-none shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              size={1}
              value={searchQuery}
              onFocus={() => {
                ensureBrandsLoaded();
                setShowSearchDropdown(true);
              }}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setActiveSearchIdx(0);
                setShowSearchDropdown(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setShowSearchDropdown(true);
                  setActiveSearchIdx((prev) =>
                    searchResults.length > 0 ? (prev + 1) % searchResults.length : 0
                  );
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setShowSearchDropdown(true);
                  setActiveSearchIdx((prev) =>
                    searchResults.length > 0
                      ? (prev - 1 + searchResults.length) % searchResults.length
                      : 0
                  );
                } else if (e.key === "Enter") {
                  if (searchResults.length > 0) {
                    e.preventDefault();
                    const chosen = searchResults[activeSearchIdx] || searchResults[0];
                    handleSelectSearchItem(chosen);
                  }
                } else if (e.key === "Escape") {
                  setShowSearchDropdown(false);
                  setMobileSearchOpen(false);
                }
              }}
              placeholder="Search tools, brand kit, reels..."
              aria-label="Search dashboard tools and pages"
              className="w-full min-w-0 h-9 sm:h-9.5 pl-9 pr-9 sm:pr-16 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-purple transition-all"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveSearchIdx(0);
                  searchInputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="absolute right-2.5 p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : mobileSearchOpen ? (
              <button
                type="button"
                onClick={() => {
                  setMobileSearchOpen(false);
                  setShowSearchDropdown(false);
                }}
                aria-label="Close search"
                className="sm:hidden absolute right-2.5 p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <kbd className="hidden lg:inline-flex items-center px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10 text-[10px] font-mono text-slate-400 absolute right-2.5 pointer-events-none">
                Ctrl K
              </kbd>
            )}

            {/* Live Search Results Dropdown */}
            {showSearchDropdown && (
              <div className="fixed left-3 right-3 top-16 sm:absolute sm:left-0 sm:right-0 sm:top-[calc(100%+8px)] rounded-2xl bg-[#0d1123] border border-white/15 shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                <div className="px-3.5 py-2 border-b border-white/10 flex items-center justify-between text-[11px] text-slate-400">
                  <span>
                    {searchQuery.trim()
                      ? `${searchResults.length} result${searchResults.length === 1 ? "" : "s"}`
                      : "Quick Jump — Tools & Pages"}
                  </span>
                  <span className="hidden sm:inline text-[10px]">
                    ↑↓ navigate • Enter open
                  </span>
                </div>

                {searchResults.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-slate-400">
                    No matching tools, brands, or notifications found for &ldquo;{searchQuery}&rdquo;.
                  </div>
                ) : (
                  <div
                    data-lenis-prevent
                    className="max-h-72 overflow-y-auto py-1.5 custom-scrollbar overscroll-contain"
                  >
                    {searchResults.map((item, idx) => {
                      const isActive = idx === activeSearchIdx;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setActiveSearchIdx(idx)}
                          onClick={() => handleSelectSearchItem(item)}
                          className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                            isActive ? "bg-purple-500/15 text-white" : "hover:bg-white/5 text-slate-200"
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-white truncate">
                                {item.title}
                              </span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-slate-300 shrink-0">
                                {item.category}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 truncate mt-0.5">
                              {item.subtitle}
                            </p>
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
        <div className="flex items-center gap-x-1.5 sm:gap-x-2.5 lg:gap-x-4 shrink-0">
          {!isMobileViewport() && (
            <button
              type="button"
              onClick={() => startDashboardTour()}
              className="hidden min-[375px]:inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/25 text-xs font-semibold shadow-xs transition-all cursor-pointer shrink-0 whitespace-nowrap"
              title="Launch Interactive Tour Guide"
            >
              <Compass className="w-3.5 h-3.5 text-purple-400 shrink-0" />
              <span className="hidden lg:inline">Tour Guide</span>
            </button>
          )}

          {/* Theme Toggle Button right next to Notifications */}
          <SiteThemeToggle />

          {/* Notifications Dropdown */}
          <div className="relative" ref={notifDropdownRef}>
            <button 
              type="button" 
              className="group w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#181132] hover:bg-[#201742] border border-[#5b21b6]/40 flex items-center justify-center text-white relative transition-all cursor-pointer focus:outline-none shadow-sm"
              onClick={() => {
                const next = !showNotifications;
                setShowNotifications(next);
                setShowProfileMenu(false);
                if (next && notifications.length === 0) void loadNotifications();
              }}
              aria-label="Notifications"
            >
              <span className="sr-only">View notifications</span>
              <Bell className="h-5 w-5 text-white" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#f0449b] !text-white text-[10px] font-bold flex items-center justify-center border-2 border-white dark:border-[#071023]">
                  {unreadCount}
                </span>
              )}
              {!showNotifications && (
                <span
                  role="tooltip"
                  className="pointer-events-none absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap opacity-0 translate-y-0.5 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 transition-all duration-150 z-50 bg-white text-slate-800 border border-slate-200 shadow-lg dark:bg-[#181132] dark:text-slate-100 dark:border-purple-500/30 dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
                >
                  Notifications
                </span>
              )}
            </button>
            
            {showNotifications && (
              <div className="fixed inset-x-3 top-[60px] min-[375px]:top-[68px] sm:absolute sm:inset-auto sm:right-0 sm:top-auto sm:mt-2 w-auto sm:w-80 md:w-96 origin-top sm:origin-top-right rounded-2xl sm:rounded-xl bg-surface-elevated py-1 shadow-2xl border border-border ring-1 ring-black/20 focus:outline-none animate-in fade-in slide-in-from-top-2 z-50">
                <div className="px-4 py-3 border-b border-border flex justify-between items-center gap-2 bg-white/[0.02]">
                  <h3 className="text-sm font-semibold text-white">Notifications</h3>
                  <div className="flex items-center gap-3">
                    {hasUnread && (
                      <button className="text-xs text-brand-coral hover:text-brand-pink font-medium transition-colors cursor-pointer" onClick={markAllAsRead}>
                        Mark all read
                      </button>
                    )}
                    {notifications.length > 0 && (
                      <button className="text-xs text-text-muted hover:text-rose-400 font-medium transition-colors cursor-pointer" onClick={handleClearAllNotifications}>
                        Clear all
                      </button>
                    )}
                  </div>
                </div>
                <div
                  data-lenis-prevent
                  className="max-h-96 overflow-y-auto custom-scrollbar overscroll-contain"
                >
                  {notifLoading && notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-xs text-text-muted">Loading notifications...</div>
                  ) : notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-xs text-text-muted">No notifications yet.</div>
                  ) : (
                    notifications.map((notif) => {
                      const hasAction = Boolean(notif.action_url?.trim() && notif.action_url.trim() !== "/dashboard");
                      const moduleLabel = notif.meta?.module_label;
                      return (
                        <div 
                          key={notif.id} 
                          className={`px-4 py-3 hover:bg-surface-secondary cursor-pointer flex gap-3 transition-colors group ${!notif.is_read ? 'bg-brand-purple/10' : ''}`}
                          onClick={() => void markAsRead(notif)}
                        >
                          <div className="mt-1 shrink-0">
                            {!notif.is_read ? <Circle className="h-2.5 w-2.5 fill-brand-purple text-brand-purple" /> : <CheckCircle2 className="h-3 w-3 text-text-muted" />}
                          </div>
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 min-w-0">
                                {moduleLabel && (
                                  <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-medium text-purple-200 shrink-0">
                                    {moduleLabel}
                                  </span>
                                )}
                                <span className="text-[10px] text-text-muted truncate">{formatNotifTime(notif.created_at)}</span>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => void handleDeleteNotification(e, notif)}
                                className="opacity-70 group-hover:opacity-100 p-1 rounded text-text-muted hover:text-rose-400 hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                                title="Delete notification"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                            <p className="text-sm font-medium leading-snug text-white truncate">{notif.title}</p>
                            <p className="text-xs text-text-secondary line-clamp-2">{notif.message}</p>
                            {hasAction && (
                              <span className="inline-flex items-center gap-1 text-[11px] text-[#d88cff] font-medium pt-0.5">
                                Open {moduleLabel || "Page"} <ArrowRight className="w-3 h-3" />
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
                <div className="px-4 py-2.5 border-t border-border text-center bg-white/[0.01]">
                  <Link
                    href="/notifications"
                    className="text-xs text-brand-coral hover:text-brand-pink font-medium transition-colors block w-full"
                    onClick={() => setShowNotifications(false)}
                  >
                    View all notifications
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Clickable User Profile Dropdown Button matching Image 1 */}
          <div className="relative" ref={profileDropdownRef}>
            <button
              type="button"
              onClick={() => {
                setShowProfileMenu(!showProfileMenu);
                setShowNotifications(false);
              }}
              className="flex items-center gap-0 sm:gap-3 p-0.5 sm:pl-1.5 sm:pr-4 sm:py-1.5 rounded-full bg-[#181132] hover:bg-[#201742] border border-[#5b21b6]/40 transition-all cursor-pointer group focus:outline-none shadow-sm"
              aria-expanded={showProfileMenu}
              aria-haspopup="true"
              id="user-menu-button"
            >
              <div className="relative">
                <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full border border-white/20 overflow-hidden shrink-0 group-hover:scale-105 transition-transform bg-brand-gradient flex items-center justify-center text-white font-bold text-xs tracking-wider">
                  {avatarUrl && !imageError ? (
                    <img 
                      src={avatarUrl} 
                      alt={displayName} 
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover" 
                      onError={() => setImageError(true)}
                    />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>
              </div>

              <div className="hidden sm:flex sm:flex-col sm:items-start text-left min-w-0">
                <span className="text-xs sm:text-sm lg:text-base min-[1920px]:text-[17px] font-normal leading-tight text-white group-hover:text-purple-300 transition-colors line-clamp-1 max-w-[120px] lg:max-w-[150px] xl:max-w-[190px]">
                  {displayName}
                </span>
                <span className="text-xs text-slate-300 leading-tight font-normal mt-0.5">
                  Business Profile
                </span>
              </div>

              <ChevronDown 
                className={`h-4 w-4 sm:h-5 sm:w-5 text-white transition-transform duration-200 stroke-[2.5] hidden sm:block ${
                  showProfileMenu ? 'rotate-180' : ''
                }`} 
              />
            </button>

            {/* Profile Dropdown Menu */}
            {showProfileMenu && (
              <div className="absolute right-0 mt-2.5 w-72 max-w-[calc(100vw-2rem)] origin-top-right rounded-2xl bg-surface-elevated shadow-2xl border border-border ring-1 ring-black/40 focus:outline-none animate-in fade-in slide-in-from-top-2 z-50 overflow-hidden divide-y divide-border">
                {/* User Header Summary */}
                <div className="p-4 bg-gradient-to-b from-white/[0.04] to-transparent">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-brand-gradient flex items-center justify-center text-white font-bold text-base tracking-wider shadow-inner border border-white/20 shrink-0 overflow-hidden">
                      {avatarUrl && !imageError ? (
                        <img 
                          src={avatarUrl} 
                          alt={displayName} 
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover" 
                          onError={() => setImageError(true)}
                        />
                      ) : (
                        <span>{initials}</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-bold text-white truncate">
                          {displayName}
                        </p>
                      </div>
                      <p className="text-xs text-text-muted truncate mt-0.5" title={user?.email || ""}>
                        {user?.email || "No email available"}
                      </p>
                      {user?.contactNumber && (
                        <p className="text-[11px] text-text-muted/80 truncate mt-0.5 flex items-center gap-1">
                          <Phone className="w-2.5 h-2.5" />
                          <span>{user.contactNumber}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-brand-purple/15 text-brand-pink border border-brand-purple/30">
                      {isBusiness ? (
                        <>
                          <Building2 className="w-3 h-3" />
                          <span>Business Profile</span>
                        </>
                      ) : (
                        <>
                          <UserIcon className="w-3 h-3" />
                          <span>User Profile</span>
                        </>
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
                      <ShieldCheck className="w-3 h-3" />
                      Active
                    </span>
                  </div>
                </div>

                {/* Navigation Items */}
                <div className="py-1.5 px-1.5 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      startDashboardTour();
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:text-white hover:bg-surface-secondary transition-colors group cursor-pointer text-left"
                  >
                    <div className="h-8 w-8 rounded-lg bg-surface flex items-center justify-center text-text-muted group-hover:text-purple-400 group-hover:bg-purple-500/15 transition-colors border border-border/50">
                      <Compass className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="text-sm font-medium text-white">Dashboard Tour</span>
                      <span className="text-[11px] text-text-muted">Interactive walkthrough guide</span>
                    </div>
                  </button>

                  <Link
                    href="/settings"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:text-white hover:bg-surface-secondary transition-colors group"
                  >
                    <div className="h-8 w-8 rounded-lg bg-surface flex items-center justify-center text-text-muted group-hover:text-brand-purple group-hover:bg-brand-purple/15 transition-colors border border-border/50">
                      <Settings className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="text-sm font-medium text-white">Profile & Settings</span>
                      <span className="text-[11px] text-text-muted">Manage name, photo & details</span>
                    </div>
                  </Link>

                  <Link
                    href="/subscription"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:text-white hover:bg-surface-secondary transition-colors group"
                  >
                    <div className="h-8 w-8 rounded-lg bg-surface flex items-center justify-center text-text-muted group-hover:text-amber-400 group-hover:bg-amber-400/15 transition-colors border border-border/50">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="text-sm font-medium text-white">Subscription & Plan</span>
                      <span className="text-[11px] text-text-muted">View credits & billing</span>
                    </div>
                  </Link>

                  <Link
                    href="/support"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:text-white hover:bg-surface-secondary transition-colors group"
                  >
                    <div className="h-8 w-8 rounded-lg bg-surface flex items-center justify-center text-text-muted group-hover:text-emerald-400 group-hover:bg-emerald-400/15 transition-colors border border-border/50">
                      <Headphones className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="text-sm font-medium text-white">Live Support</span>
                      <span className="text-[11px] text-text-muted">Chat with support team</span>
                    </div>
                  </Link>
                </div>

                {/* Footer / Sign Out */}
                <div className="p-1.5 bg-white/[0.01]">
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors group"
                  >
                    <div className="h-8 w-8 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-400 group-hover:bg-rose-500/20 transition-colors border border-rose-500/20">
                      <LogOut className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-medium">Log Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
