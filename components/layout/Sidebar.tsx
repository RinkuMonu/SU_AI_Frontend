"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useId, useCallback } from "react";
import teamService, { WorkspaceInfo } from "@/services/team.service";
import {
  LayoutDashboard,
  Store,
  Package,
  Settings,
  LogOut,
  Sparkles,
  MessageSquare,
  Share2,
  ChevronRight,
  Globe,
  TrendingUp,
  Bot,
  PartyPopper,
  Users,
  Headphones,
  X,
  FileText,
  Zap,
  Crown,
  Camera,
  UserCheck,
  Box,
  Presentation,
  Bell,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/auth/AuthProvider";
import { Logo } from "@/components/ui/Logo";
import { CreditIndicator } from "@/components/layout/CreditIndicator";
import { useSidebar } from "@/components/layout/SidebarContext";
import { useSiteTheme } from "@/components/theme/SiteThemeToggle";

const InstagramIcon = ({ className }: { className?: string }) => {
  const gradId = useId();
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <defs>
        <linearGradient id={gradId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#f09433" />
          <stop offset="25%" stopColor="#e6683c" />
          <stop offset="50%" stopColor="#dc2743" />
          <stop offset="75%" stopColor="#cc2366" />
          <stop offset="100%" stopColor="#bc1888" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${gradId})`}
        d="M12,2.16c3.2,0,3.58,0,4.85,0.07c1.17,0.05,1.8,0.25,2.23,0.42c0.55,0.21,0.95,0.48,1.35,0.88c0.4,0.4,0.67,0.8,0.88,1.35c0.17,0.42,0.37,1.06,0.42,2.23C21.84,8.38,21.85,8.76,21.85,12s0,3.62-0.07,4.89c-0.05,1.17-0.25,1.8-0.42,2.23c-0.21,0.55-0.48,0.95-0.88,1.35c-0.4,0.4-0.8,0.67-1.35,0.88c-0.42,0.17-1.06,0.37-2.23,0.42c-1.27,0.06-1.65,0.07-4.85,0.07s-3.58,0-4.85-0.07c-1.17-0.05-1.8-0.25-2.23-0.42c-0.55-0.21-0.95-0.48-1.35-0.88c-0.4-0.4-0.67-0.8-0.88-1.35c-0.17-0.42-0.37-1.06-0.42-2.23C2.16,15.62,2.15,15.24,2.15,12s0-3.62,0.07-4.89c0.05-1.17,0.25-1.8,0.42-2.23c0.21-0.55,0.48-0.95,0.88-1.35c0.4-0.4,0.8-0.67,1.35-0.88C5.27,2.41,5.91,2.21,7.08,2.16C8.35,2.1,8.73,2.16,12,2.16 M12,0C8.74,0,8.33,0.01,7.05,0.07C5.77,0.13,4.9,0.33,4.14,0.63C3.36,0.93,2.68,1.33,2,2C1.33,2.68,0.93,3.36,0.63,4.14C0.33,4.9,0.13,5.77,0.07,7.05C0.01,8.33,0,8.74,0,12s0.01,3.67,0.07,4.95c0.06,1.28,0.26,2.15,0.56,2.91c0.3,0.78,0.7,1.46,1.38,2.14c0.68,0.68,1.36,1.08,2.14,1.38c0.76,0.3,1.63,0.5,2.91,0.56C8.33,23.99,8.74,24,12,24s3.67-0.01,4.95-0.07c1.28-0.06,2.15-0.26,2.91-0.56c0.78-0.3,1.46-0.7,2.14-1.38c0.68-0.68,1.08-1.36,1.38-2.14c0.3-0.76,0.5-1.63,0.56-2.91C23.99,15.67,24,15.26,24,12s-0.01-3.67-0.07-4.95c-0.06-1.28-0.26-2.15-0.56-2.91c-0.3-0.78-0.7-1.46-1.38-2.14c-0.68-0.68-1.36-1.08-2.14-1.38c-0.76-0.3-1.63-0.5-2.91-0.56C15.67,0.01,15.26,0,12,0z M12,5.84A6.16,6.16,0,1,0,18.16,12A6.16,6.16,0,0,0,12,5.84z M12,16A4,4,0,1,1,16,12A4,4,0,0,1,12,16z M18.41,4.15A1.44,1.44,0,1,0,19.85,5.59A1.44,1.44,0,0,0,18.41,4.15z"
      />
    </svg>
  );
};

const FacebookIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="#1877F2" className={className}>
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="#0A66C2" className={className}>
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

const BrandKitPaletteIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.49 2 2 6.49 2 12c0 4.14 2.76 7.64 6.55 8.7.46.13.9-.22.9-.7v-.75c0-1.38 1.12-2.5 2.5-2.5h2c3.87 0 7-3.13 7-7 0-4.97-4.03-9-9-9zm-5.5 9c-.83 0-1.5-.67-1.5-1.5S5.67 8 6.5 8s1.5.67 1.5 1.5S7.33 11 6.5 11zm3-4C8.67 7 8 6.33 8 5.5S8.67 4 9.5 4s1.5.67 1.5 1.5S10.33 7 9.5 7zm5 0c-.83 0-1.5-.67-1.5-1.5S13.67 4 14.5 4s1.5.67 1.5 1.5S15.33 7 14.5 7zm3 4c-.83 0-1.5-.67-1.5-1.5S16.67 8 17.5 8s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"
    />
  </svg>
);

export const navigation = [
  { id: "tour-nav-dashboard", name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { id: "tour-nav-brand", name: "Brand Kit", href: "/brand", icon: BrandKitPaletteIcon },
  { id: "tour-nav-content", name: "AI Content Generation", href: "/content", icon: Sparkles },
  {
    id: "tour-nav-image-reel",
    name: "Image and Reel Generation",
    icon: Share2,
    children: [
      { id: "tour-nav-create-reel", name: "Create Reel", href: "/create/reel" },
      { id: "tour-nav-ai-post", name: "AI Post Maker", href: "/ai-post" },
      { id: "tour-nav-ai-calendar", name: "AI Calendar", href: "/ai-calendar" },
    ]
  },
  {
    id: "tour-nav-photoshoot",
    name: "AI Avatar & Try-On",
    icon: Camera,
    children: [
      { id: "tour-nav-avatar", name: "AI Avatar", href: "/ai-photoshoot/avatar", icon: UserCheck },
      { id: "tour-nav-product-photo", name: "Virtual Try-On", href: "/ai-photoshoot/product", icon: Box },
    ]
  },
  { id: "tour-nav-website-builder", name: "Website Builder", href: "/website-builder", icon: Globe },
  { id: "tour-nav-ppt-maker", name: "PPT Maker", href: "/ppt-maker", icon: Presentation },
  { id: "tour-nav-festivals", name: "Festival Engine", href: "/festivals", icon: PartyPopper },
  { id: "tour-nav-influencers", name: "Influencers", href: "/influencers", icon: Users },
  { id: "tour-nav-uni-ai", name: "UNI AI (Hinglish)", href: "/uni-ai", icon: Sparkles },
  {
    id: "tour-nav-social-platforms",
    name: "Social Platforms",
    icon: Globe,
    children: [
      { id: "tour-nav-social-overview", name: "Overview", href: "/social-platforms", icon: Globe },
      { id: "tour-nav-social-instagram", name: "Instagram", href: "/social-platforms/instagram", icon: InstagramIcon },
      { id: "tour-nav-social-facebook", name: "Facebook", href: "/social-platforms/facebook", icon: FacebookIcon },
      { id: "tour-nav-social-linkedin", name: "LinkedIn", href: "/social-platforms/linkedin", icon: LinkedinIcon },
    ]
  },
  { id: "tour-nav-analytics", name: "Analytics", href: "/analytics", icon: TrendingUp },
  { id: "tour-nav-team", name: "My Team", href: "/team", icon: Users },
  {
    id: "tour-nav-billing",
    name: "Billing & Plans",
    icon: Store,
    children: [
      { id: "tour-nav-billing-plans", name: "Plans", href: "/subscription", icon: Crown },
      { id: "tour-nav-billing-transactions", name: "Transaction & AutoPay Report", href: "/subscription/transactions", icon: FileText },
      { id: "tour-nav-billing-credits", name: "AI Token & Credit Usage", href: "/subscription/credits", icon: Zap },
    ],
  },
  { id: "tour-nav-support", name: "Support", href: "/support", icon: Headphones },
  { id: "tour-nav-notifications", name: "Notifications", href: "/notifications", icon: Bell },
  { id: "tour-nav-settings", name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { sidebarOpen, setSidebarOpen } = useSidebar();
  const { siteDark } = useSiteTheme();

  const [openDropdowns, setOpenDropdowns] = useState<Record<string, boolean>>({
    "Image and Reel Generation": ["/create/reel", "/ai-post", "/ai-calendar"].some(p => pathname.startsWith(p)),
    "AI Avatar & Try-On": ["/ai-photoshoot"].some(p => pathname.startsWith(p)),
    "Social Platforms": ["/social-platforms"].some(p => pathname.startsWith(p)),
    "Billing & Plans": pathname.startsWith("/subscription"),
  });
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);
  const [workspace, setWorkspace] = useState<WorkspaceInfo | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;
    teamService.getWorkspace().then((ws) => {
      if (active) setWorkspace(ws);
    }).catch(() => {});
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    if (!user || typeof window === "undefined") return;
    const cached = (window as unknown as { __dgUnreadNotifCount?: number }).__dgUnreadNotifCount;
    if (typeof cached === "number") {
      setUnreadNotifCount(cached);
    }
    const onUnreadChange = (ev: Event) => {
      const count = (ev as CustomEvent<{ unreadCount?: number }>).detail?.unreadCount;
      if (typeof count === "number") {
        setUnreadNotifCount(count);
      }
    };
    window.addEventListener("notifications-unread-count", onUnreadChange);
    return () => {
      window.removeEventListener("notifications-unread-count", onUnreadChange);
    };
  }, [user]);

  useEffect(() => {
    if (pathname.startsWith("/subscription")) {
      setOpenDropdowns((prev) => ({ ...prev, "Billing & Plans": true }));
    }
    if (pathname.startsWith("/ai-photoshoot")) {
      setOpenDropdowns((prev) => ({ ...prev, "AI Avatar & Try-On": true }));
    }
    if (["/create/reel", "/ai-post", "/ai-calendar"].some((p) => pathname.startsWith(p))) {
      setOpenDropdowns((prev) => ({ ...prev, "Image and Reel Generation": true }));
    }
  }, [pathname]);

  const prefetchHref = useCallback(
    (href?: string) => {
      if (!href || !href.startsWith("/")) return;
      router.prefetch(href);
    },
    [router]
  );

  useEffect(() => {
    if (!user || typeof window === "undefined") return;
    const routesToPrefetch: string[] = [];
    for (const item of navigation as any[]) {
      if (item.comingSoon) continue;
      if (item.href) routesToPrefetch.push(item.href);
      if (Array.isArray(item.children)) {
        for (const child of item.children) {
          if (!child.comingSoon && child.href) routesToPrefetch.push(child.href);
        }
      }
    }
    const timer = window.setTimeout(() => {
      for (const route of routesToPrefetch) {
        if (route !== pathname) {
          router.prefetch(route);
        }
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [user, pathname, router]);

  const toggleDropdown = (name: string) => {
    setOpenDropdowns(prev => ({ ...prev, [name]: !prev[name] }));
  };

  const handleSidebarInviteRespond = async (accept: boolean) => {
    if (!workspace?.pending_invite) return;
    try {
      await teamService.respondToInvite(workspace.pending_invite.id, accept);
      window.location.reload();
    } catch {
      // ignore
    }
  };

  const visibleNavigation = workspace?.is_team_member
    ? navigation.filter(
        (item: any) =>
          item.name !== "Billing & Plans" &&
          item.name !== "My Team" &&
          item.name !== "Brand Kit"
      )
    : navigation;

  const renderNavItems = (onItemClick?: () => void) => (
    <nav
      data-lenis-prevent
      className="flex-1 space-y-1.5 px-3 py-4 overflow-y-auto custom-scrollbar overscroll-contain"
    >
      {workspace?.pending_invite && (
        <div className="mb-3 px-3 py-2.5 rounded-2xl border space-y-2 bg-indigo-50 border-indigo-200 shadow-xs dark:bg-indigo-500/15 dark:border-indigo-500/40 dark:shadow-none">
          <div className="text-[11px] font-semibold uppercase tracking-wider truncate text-indigo-700 dark:text-indigo-300">
            Team Invite: {workspace.pending_invite.brand_name}
          </div>
          <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
            {workspace.pending_invite.allocated_credits} AI Credits offered
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleSidebarInviteRespond(true)}
              className="flex-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 !text-white [&_*]:!text-white text-[11px] font-semibold cursor-pointer transition-colors"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => void handleSidebarInviteRespond(false)}
              className="flex-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors bg-white hover:bg-slate-100 !text-slate-700 border border-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 dark:!text-slate-200 dark:border-transparent"
            >
              Decline
            </button>
          </div>
        </div>
      )}
      {workspace?.is_team_member && (
        <Link
          href="/team"
          onClick={() => onItemClick && onItemClick()}
          className="block mb-3 px-3 py-2.5 rounded-2xl border space-y-1 transition-colors bg-purple-50 hover:bg-purple-100/80 border-purple-200 dark:bg-purple-500/10 dark:hover:bg-purple-500/15 dark:border-purple-500/30"
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider truncate text-purple-700 dark:text-purple-300">
            Business: {workspace.brand_name}
          </div>
          <div
            className={`text-xs font-medium ${
              workspace.low_credit_warning
                ? "text-amber-700 dark:text-amber-300"
                : "text-slate-700 dark:text-slate-300"
            }`}
          >
            Credits Left: <strong>{workspace.remaining_credits}</strong> / {workspace.allocated_credits}
          </div>
          <div className="text-[10px] text-slate-600 dark:text-slate-400">
            Employee Mode • View Profile →
          </div>
        </Link>
      )}
      {visibleNavigation.map((item: any, index: number) => {
        const staggerDelay = `${Math.min(index * 25, 250)}ms`;

        if (item.children) {
          const isOpen = Boolean(openDropdowns[item.name]);
          const isChildActive = item.children.some((child: any) => {
            const childBasePath = child.href.split("?")[0];
            return pathname === childBasePath || pathname.startsWith(childBasePath + "/");
          });
          const isParentActive = item.href ? pathname === item.href : false;
          const isHighlighted = (isChildActive || isParentActive) && !isOpen;

          return (
            <div
              key={item.name}
              id={item.id}
              style={{ animationDelay: staggerDelay }}
              className="space-y-1 animate-in fade-in slide-in-from-left-2 duration-300 fill-mode-both"
            >
              <div
                className={cn(
                  "group relative overflow-hidden w-full flex items-center justify-between px-3 py-2 text-sm font-semibold tracking-[-0.01em] rounded-2xl transition-all duration-200 ease-out",
                  isHighlighted
                    ? "bg-purple-50 border border-purple-200 text-purple-900 dark:bg-gradient-to-b dark:from-[#2F1262] dark:to-[#000000] dark:border-[#4c1d95]/40 dark:text-white dark:shadow-[0_4px_20px_rgba(47,18,98,0.4)]"
                    : "text-slate-800 dark:text-[#94a3b8] hover:bg-transparent dark:hover:bg-slate-800/60 hover:text-purple-700 dark:hover:text-white"
                )}
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/[0.05] to-transparent" />
                {item.href ? (
                  <Link
                    href={item.href}
                    prefetch={true}
                    onMouseEnter={() => prefetchHref(item.href)}
                    onFocus={() => prefetchHref(item.href)}
                    onClick={() => onItemClick && onItemClick()}
                    className={cn(
                      "relative z-10 flex items-center flex-1 min-w-0",
                      isHighlighted ? "text-purple-900 dark:text-white" : ""
                    )}
                  >
                    <item.icon
                      className={cn(
                        "mr-3 h-5 w-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:rotate-3",
                        isHighlighted
                          ? ((item as any).filled
                              ? "fill-purple-700 text-purple-700 dark:fill-white dark:text-white"
                              : "text-purple-700 dark:text-white")
                          : "text-[#8b5cf6] dark:text-[#94a3b8] group-hover:text-purple-700 dark:group-hover:text-white"
                      )}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.name}</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => toggleDropdown(item.name)}
                    className="relative z-10 flex items-center flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <item.icon
                      className={cn(
                        "mr-3 h-5 w-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:rotate-3",
                        isChildActive && !isOpen
                          ? "text-purple-700 dark:text-brand-purple"
                          : "text-[#8b5cf6] dark:text-[#94a3b8] group-hover:text-purple-700 dark:group-hover:text-white"
                      )}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.name}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleDropdown(item.name);
                  }}
                  className={cn(
                    "relative z-10 p-1 rounded hover:bg-transparent dark:hover:bg-slate-800/70 transition-colors cursor-pointer shrink-0",
                    isHighlighted
                      ? "text-purple-700 dark:text-white"
                      : "text-[#8b5cf6] dark:text-[#94a3b8] hover:text-purple-700 dark:hover:text-white"
                  )}
                  aria-label={`Toggle ${item.name}`}
                  aria-expanded={isOpen}
                >
                  <ChevronRight
                    className={cn(
                      "h-4 w-4 transition-transform duration-200 ease-out",
                      isHighlighted
                        ? "text-purple-700 dark:text-white"
                        : "text-[#8b5cf6] dark:text-[#94a3b8] group-hover:text-purple-700 dark:group-hover:text-white",
                      isOpen && "rotate-90"
                    )}
                  />
                </button>
              </div>

              {/* Smooth animated accordion drawer for submenu children */}
              <div
                className={cn(
                  "grid transition-all duration-300 ease-out",
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0 pointer-events-none"
                )}
              >
                <div className="overflow-hidden">
                  <div className="pl-8 pr-2 space-y-1 py-0.5">
                    {item.children.map((child: any) => {
                      const isExactActive = pathname === child.href;

                      if (child.comingSoon) {
                        return (
                          <div
                            key={child.name}
                            aria-disabled="true"
                            className="group flex items-center justify-between px-3 py-2 text-xs font-medium rounded-2xl text-slate-400/60 bg-white/[0.02] cursor-not-allowed select-none leading-tight opacity-75 border border-dashed border-white/5"
                          >
                            <div className="flex items-center min-w-0">
                              {child.icon && (
                                <child.icon
                                  className="mr-3 h-4 w-4 flex-shrink-0 opacity-40"
                                  aria-hidden="true"
                                />
                              )}
                              <span className="truncate">{child.name}</span>
                            </div>
                            <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 shrink-0 ml-1">
                              Coming Soon
                            </span>
                          </div>
                        );
                      }

                      return (
                        <Link
                          key={child.name}
                          id={child.id}
                          href={child.href}
                          prefetch={true}
                          onMouseEnter={() => prefetchHref(child.href)}
                          onFocus={() => prefetchHref(child.href)}
                          onClick={() => onItemClick && onItemClick()}
                          className={cn(
                            "group relative overflow-hidden flex items-center px-3 py-2 text-sm font-semibold tracking-[-0.01em] rounded-2xl transition-all duration-200 ease-out active:scale-[0.98]",
                            isExactActive
                              ? "bg-gradient-to-b from-[#2F1262] to-[#000000] border border-[#4c1d95]/40 text-white dark:shadow-[0_4px_20px_rgba(47,18,98,0.4)]"
                              : "text-slate-700 dark:text-[#94a3b8] hover:bg-transparent dark:hover:bg-slate-800/60 hover:text-purple-700 dark:hover:text-white"
                          )}
                        >
                          <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/[0.05] to-transparent" />
                          {child.icon && (
                            <child.icon
                              className={cn(
                                "relative z-10 mr-3 h-4 w-4 flex-shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:rotate-3",
                                isExactActive
                                  ? ((child as any).filled ? "fill-white text-white" : "text-white")
                                  : "text-[#8b5cf6] dark:text-[#94a3b8] group-hover:text-purple-700 dark:group-hover:text-white"
                              )}
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10 truncate">{child.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        }

        const isActive = item.href === "/dashboard"
          ? pathname === "/dashboard"
          : (pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href + "/")));

        if ((item as any).comingSoon) {
          return (
            <div
              key={item.name}
              id={item.id}
              aria-disabled="true"
              style={{ animationDelay: staggerDelay }}
              className="group flex items-center justify-between px-3.5 py-2.5 text-sm font-medium rounded-2xl text-slate-400/60 bg-white/[0.02] cursor-not-allowed select-none opacity-80 border border-dashed border-white/5 animate-in fade-in slide-in-from-left-2 duration-300 fill-mode-both"
            >
              <div className="flex items-center min-w-0">
                <item.icon
                  className="mr-3 h-5 w-5 flex-shrink-0 text-slate-400/50"
                  aria-hidden="true"
                />
                <span className="truncate">{item.name}</span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 shrink-0 ml-2 shadow-xs">
                Coming Soon
              </span>
            </div>
          );
        }

        return (
          <Link
            key={item.name}
            id={item.id}
            href={item.href as string}
            prefetch={true}
            onMouseEnter={() => prefetchHref(item.href)}
            onFocus={() => prefetchHref(item.href)}
            onClick={() => onItemClick && onItemClick()}
            style={{ animationDelay: staggerDelay }}
            className={cn(
              "group relative overflow-hidden flex items-center px-3.5 py-2.5 text-sm font-semibold tracking-[-0.01em] rounded-2xl transition-all duration-200 ease-out active:scale-[0.98] animate-in fade-in slide-in-from-left-2 fill-mode-both",
              isActive
                ? "bg-gradient-to-b from-[#2F1262] to-[#000000] border border-[#4c1d95]/40 text-white dark:shadow-[0_4px_20px_rgba(47,18,98,0.4)]"
                : "text-slate-800 dark:text-[#94a3b8] hover:bg-transparent dark:hover:bg-slate-800/60 hover:text-purple-700 dark:hover:text-white hover:translate-x-1"
            )}
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/[0.05] to-transparent" />
            <item.icon
              className={cn(
                "relative z-10 mr-3 h-5 w-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:rotate-3",
                isActive
                  ? ((item as any).filled ? "fill-white text-white" : "text-white")
                  : "text-[#8b5cf6] dark:text-[#94a3b8] group-hover:text-purple-700 dark:group-hover:text-white"
              )}
              aria-hidden="true"
            />
            <span className="relative z-10 truncate flex-1">{item.name}</span>
            {item.href === "/notifications" && unreadNotifCount > 0 && (
              <span className="relative z-10 ml-2 px-1.5 py-0.5 min-w-[20px] text-center rounded-full text-[10px] font-bold bg-[#f0449b] text-white">
                {unreadNotifCount > 99 ? "99+" : unreadNotifCount}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  const renderFooter = (onLogoutClick?: () => void) => (
    <div className="p-4 pb-14 border-t border-white/5">
      <CreditIndicator />
      <button
        type="button"
        onClick={onLogoutClick || logout}
        className="group relative overflow-hidden w-full flex items-center px-3 py-2 text-sm font-semibold tracking-[-0.01em] rounded-2xl text-slate-700 dark:text-slate-400 hover:bg-red-500/10 hover:text-red-500 transition-all duration-200 ease-out cursor-pointer active:scale-[0.98]"
      >
        <LogOut className="mr-3 h-4 w-4 text-text-muted group-hover:text-red-500 transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:scale-110 shrink-0" />
        <span>Logout</span>
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop & Laptop Sidebar (md+ screens) */}
      <div className="hidden md:flex h-full w-60 lg:w-64 xl:w-[272px] min-[1920px]:w-72 flex-col bg-[#071023] border-r border-white/5 shrink-0">
        <div className="flex h-16 items-center px-5 lg:px-6 border-b border-white/5 min-w-0">
          <Link href="/dashboard" className="flex items-center gap-2 overflow-hidden min-w-0 flex-1 transition-transform duration-200 hover:scale-[1.02]">
            <Logo size="sm" theme={siteDark ? "dark" : "light"} />
          </Link>
        </div>

        {renderNavItems()}

        {renderFooter()}
      </div>

      {/* Mobile Slide-Over Drawer (< md screens) */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop Blur Overlay */}
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity animate-in fade-in"
            onClick={() => setSidebarOpen(false)}
          />

          {/* Slide-in Drawer */}
          <div className="relative flex flex-col w-72 max-w-[88vw] min-[375px]:max-w-[85vw] h-full bg-[#071023] border-r border-white/5 shadow-2xl z-10 animate-in slide-in-from-left duration-300">
            <div className="flex h-14 min-[375px]:h-16 items-center justify-between px-4 min-[375px]:px-6 border-b border-white/5 min-w-0">
              <Link
                href="/dashboard"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-2 overflow-hidden min-w-0 flex-1"
              >
                <Logo size="sm" theme={siteDark ? "dark" : "light"} />
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                title="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {renderNavItems(() => setSidebarOpen(false))}

            {renderFooter(() => {
              setSidebarOpen(false);
              logout();
            })}
          </div>
        </div>
      )}
    </>
  );
}
