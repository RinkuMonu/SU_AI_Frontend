"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Store,
  Package,
  Settings,
  LogOut,
  Sparkles,
  MessageSquare,
  Library,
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
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/auth/AuthProvider";
import { Logo } from "@/components/ui/Logo";
import { CreditIndicator } from "@/components/layout/CreditIndicator";
import { useSidebar } from "@/components/layout/SidebarContext";

const InstagramIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="url(#ig-grad)" className={className}>
    <defs>
      <linearGradient id="ig-grad" x1="2" y1="22" x2="22" y2="2">
        <stop offset="0%" stopColor="#f09433" />
        <stop offset="25%" stopColor="#e6683c" />
        <stop offset="50%" stopColor="#dc2743" />
        <stop offset="75%" stopColor="#cc2366" />
        <stop offset="100%" stopColor="#bc1888" />
      </linearGradient>
    </defs>
    <path d="M12,2.16c3.2,0,3.58,0,4.85,0.07c1.17,0.05,1.8,0.25,2.23,0.42c0.55,0.21,0.95,0.48,1.35,0.88c0.4,0.4,0.67,0.8,0.88,1.35c0.17,0.42,0.37,1.06,0.42,2.23C21.84,8.38,21.85,8.76,21.85,12s0,3.62-0.07,4.89c-0.05,1.17-0.25,1.8-0.42,2.23c-0.21,0.55-0.48,0.95-0.88,1.35c-0.4,0.4-0.8,0.67-1.35,0.88c-0.42,0.17-1.06,0.37-2.23,0.42c-1.27,0.06-1.65,0.07-4.85,0.07s-3.58,0-4.85-0.07c-1.17-0.05-1.8-0.25-2.23-0.42c-0.55-0.21-0.95-0.48-1.35-0.88c-0.4-0.4-0.67-0.8-0.88-1.35c-0.17-0.42-0.37-1.06-0.42-2.23C2.16,15.62,2.15,15.24,2.15,12s0-3.62,0.07-4.89c0.05-1.17,0.25-1.8,0.42-2.23c0.21-0.55,0.48-0.95,0.88-1.35c0.4-0.4,0.8-0.67,1.35-0.88C5.27,2.41,5.91,2.21,7.08,2.16C8.35,2.1,8.73,2.16,12,2.16 M12,0C8.74,0,8.33,0.01,7.05,0.07C5.77,0.13,4.9,0.33,4.14,0.63C3.36,0.93,2.68,1.33,2,2C1.33,2.68,0.93,3.36,0.63,4.14C0.33,4.9,0.13,5.77,0.07,7.05C0.01,8.33,0,8.74,0,12s0.01,3.67,0.07,4.95c0.06,1.28,0.26,2.15,0.56,2.91c0.3,0.78,0.7,1.46,1.38,2.14c0.68,0.68,1.36,1.08,2.14,1.38c0.76,0.3,1.63,0.5,2.91,0.56C8.33,23.99,8.74,24,12,24s3.67-0.01,4.95-0.07c1.28-0.06,2.15-0.26,2.91-0.56c0.78-0.3,1.46-0.7,2.14-1.38c0.68-0.68,1.08-1.36,1.38-2.14c0.3-0.76,0.5-1.63,0.56-2.91C23.99,15.67,24,15.26,24,12s-0.01-3.67-0.07-4.95c-0.06-1.28-0.26-2.15-0.56-2.91c-0.3-0.78-0.7-1.46-1.38-2.14c-0.68-0.68-1.36-1.08-2.14-1.38c-0.76-0.3-1.63-0.5-2.91-0.56C15.67,0.01,15.26,0,12,0z M12,5.84A6.16,6.16,0,1,0,18.16,12A6.16,6.16,0,0,0,12,5.84z M12,16A4,4,0,1,1,16,12A4,4,0,0,1,12,16z M18.41,4.15A1.44,1.44,0,1,0,19.85,5.59A1.44,1.44,0,0,0,18.41,4.15z" />
  </svg>
);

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
      { id: "tour-nav-create-reel", name: "Create Reel", href: "/create/reel", comingSoon: true },
      { id: "tour-nav-ai-post", name: "AI Post Maker", href: "/ai-post" },
      { id: "tour-nav-ai-calendar", name: "AI Calendar", href: "/ai-calendar" },
    ]
  },
  {
    id: "tour-nav-photoshoot",
    name: "AI Photoshoot Studio",
    icon: Camera,
    children: [
      { id: "tour-nav-avatar", name: "AI Avatar Photoshoot", href: "/ai-photoshoot/avatar", icon: UserCheck },
      { id: "tour-nav-product-photo", name: "AI Product Photography", href: "/ai-photoshoot/product", icon: Box },
    ]
  },
  { id: "tour-nav-website-builder", name: "Website Builder", href: "/website-builder", icon: Globe },
  { id: "tour-nav-ppt-maker", name: "PPT Maker", href: "/ppt-maker", icon: Presentation },
  { id: "tour-nav-festivals", name: "Festival Engine", href: "/festivals", icon: PartyPopper },
  { id: "tour-nav-influencers", name: "Influencers", href: "/influencers", icon: Users },
  { id: "tour-nav-content-library", name: "Plan Content (Calendar)", href: "/content-library", icon: Library },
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
  { id: "tour-nav-settings", name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { sidebarOpen, setSidebarOpen } = useSidebar();

  const [openDropdowns, setOpenDropdowns] = useState<Record<string, boolean>>({
    "Image and Reel Generation": ["/create/reel", "/ai-post", "/ai-calendar"].some(p => pathname.startsWith(p)),
    "AI Photoshoot Studio": ["/ai-photoshoot"].some(p => pathname.startsWith(p)),
    "Social Platforms": ["/social-platforms"].some(p => pathname.startsWith(p)),
    "Billing & Plans": pathname.startsWith("/subscription"),
  });

  useEffect(() => {
    if (pathname.startsWith("/subscription")) {
      setOpenDropdowns((prev) => ({ ...prev, "Billing & Plans": true }));
    }
    if (pathname.startsWith("/ai-photoshoot")) {
      setOpenDropdowns((prev) => ({ ...prev, "AI Photoshoot Studio": true }));
    }
    if (["/create/reel", "/ai-post", "/ai-calendar"].some((p) => pathname.startsWith(p))) {
      setOpenDropdowns((prev) => ({ ...prev, "Image and Reel Generation": true }));
    }
  }, [pathname]);

  const toggleDropdown = (name: string) => {
    setOpenDropdowns(prev => ({ ...prev, [name]: !prev[name] }));
  };

  const renderNavItems = (onItemClick?: () => void) => (
    <nav className="relative z-10 flex-1 space-y-1.5 px-3 py-4 overflow-y-auto scrollbar-none">
      {navigation.map((item: any, index: number) => {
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
              className="space-y-0.5 animate-in fade-in slide-in-from-left-2 duration-300 fill-mode-both"
            >
              <div
                className={cn(
                  "group relative overflow-hidden w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-2xl border transition-all duration-200 ease-out",
                  isHighlighted
                    ? "bg-gradient-to-r from-[#2e1065]/90 via-[#4c1d95]/55 to-[#be32ff]/20 border-purple-400/40 text-white shadow-[0_6px_20px_rgba(125,54,250,0.2)]"
                    : "border-transparent text-slate-400 hover:bg-white/[0.05] hover:border-white/10 hover:text-white hover:translate-x-0.5"
                )}
              >
                {isHighlighted && (
                  <span
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full"
                    style={{ background: "linear-gradient(180deg, #7d36fa 0%, #f0449b 60%, #fc9a5d 100%)" }}
                  />
                )}
                {item.href ? (
                  <Link
                    href={item.href}
                    onClick={() => onItemClick && onItemClick()}
                    className="flex items-center flex-1 min-w-0"
                  >
                    <item.icon
                      className={cn(
                        "mr-3 h-5 w-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:rotate-3",
                        isHighlighted
                          ? ((item as any).filled ? "fill-white text-white" : "text-purple-200")
                          : "text-slate-400 group-hover:text-white"
                      )}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.name}</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => toggleDropdown(item.name)}
                    className="flex items-center flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <item.icon
                      className={cn(
                        "mr-3 h-5 w-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:rotate-3",
                        isChildActive ? "text-[#be32ff]" : "text-slate-400 group-hover:text-white"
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
                  className="p-1 rounded-lg hover:bg-white/10 text-text-muted hover:text-white transition-colors cursor-pointer shrink-0"
                  title={`Toggle ${item.name}`}
                  aria-expanded={isOpen}
                >
                  <ChevronRight
                    className={cn(
                      "h-4 w-4 text-text-muted transition-transform duration-200 ease-out",
                      isOpen && "rotate-90 text-purple-300"
                    )}
                  />
                </button>
              </div>

              {/* Smooth animated accordion drawer for submenu children */}
              <div
                className={cn(
                  "grid transition-all duration-300 ease-out",
                  isOpen ? "grid-rows-[1fr] opacity-100 mt-1" : "grid-rows-[0fr] opacity-0 pointer-events-none"
                )}
              >
                <div className="overflow-hidden">
                  <div className="ml-5 pl-3 pr-1 py-0.5 space-y-1 border-l border-purple-500/20">
                    {item.children.map((child: any) => {
                      const isExactActive = pathname === child.href;

                      if (child.comingSoon) {
                        return (
                          <div
                            key={child.name}
                            title={`${child.name} (Coming Soon)`}
                            aria-disabled="true"
                            className="group flex items-center justify-between px-3 py-2 text-xs font-medium rounded-xl text-slate-400/60 bg-white/[0.02] cursor-not-allowed select-none leading-tight opacity-75 border border-dashed border-white/10"
                          >
                            <div className="flex items-center min-w-0">
                              {child.icon && (
                                <child.icon
                                  className="mr-2.5 h-4 w-4 flex-shrink-0 opacity-40"
                                  aria-hidden="true"
                                />
                              )}
                              <span className="truncate">{child.name}</span>
                            </div>
                            <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 shrink-0 ml-1">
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
                          title={child.name}
                          onClick={() => onItemClick && onItemClick()}
                          className={cn(
                            "group relative overflow-hidden flex items-center px-3 py-2 text-xs sm:text-[13px] font-medium rounded-xl border transition-all duration-200 ease-out",
                            isExactActive
                              ? "bg-gradient-to-r from-[#2e1065]/90 via-[#4c1d95]/55 to-[#be32ff]/20 border-purple-400/40 text-white shadow-[0_4px_16px_rgba(125,54,250,0.2)]"
                              : "border-transparent text-slate-400 hover:bg-white/[0.05] hover:border-white/10 hover:text-white hover:translate-x-1"
                          )}
                        >
                          {isExactActive && (
                            <span
                              className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 rounded-r-full"
                              style={{ background: "linear-gradient(180deg, #7d36fa 0%, #f0449b 100%)" }}
                            />
                          )}
                          {child.icon && (
                            <child.icon
                              className={cn(
                                "mr-2.5 h-4 w-4 flex-shrink-0 transition-transform duration-200 group-hover:scale-110",
                                isExactActive
                                  ? ((child as any).filled ? "fill-white text-white" : "text-purple-200")
                                  : "text-slate-400 group-hover:text-white"
                              )}
                              aria-hidden="true"
                            />
                          )}
                          <span className="truncate" title={child.name}>{child.name}</span>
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
              title={`${item.name} (Coming Soon)`}
              aria-disabled="true"
              style={{ animationDelay: staggerDelay }}
              className="group flex items-center justify-between px-3.5 py-2.5 text-sm font-medium rounded-2xl text-slate-400/60 bg-white/[0.02] cursor-not-allowed select-none opacity-80 border border-dashed border-white/10 animate-in fade-in slide-in-from-left-2 duration-300 fill-mode-both"
            >
              <div className="flex items-center min-w-0">
                <item.icon
                  className="mr-3 h-5 w-5 flex-shrink-0 text-slate-400/50"
                  aria-hidden="true"
                />
                <span className="truncate">{item.name}</span>
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 shrink-0 ml-2">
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
            onClick={() => onItemClick && onItemClick()}
            style={{ animationDelay: staggerDelay }}
            className={cn(
              "group relative overflow-hidden flex items-center px-3.5 py-2.5 text-sm font-medium rounded-2xl border transition-all duration-200 ease-out animate-in fade-in slide-in-from-left-2 fill-mode-both",
              isActive
                ? "bg-gradient-to-r from-[#2e1065]/90 via-[#4c1d95]/55 to-[#be32ff]/25 border-purple-400/45 text-white shadow-[0_8px_24px_rgba(125,54,250,0.22)]"
                : "border-transparent text-slate-400 hover:bg-white/[0.05] hover:border-white/10 hover:text-white hover:translate-x-1"
            )}
          >
            {/* Hover shimmer sweep */}
            <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
            {isActive && (
              <span
                className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full"
                style={{ background: "linear-gradient(180deg, #7d36fa 0%, #f0449b 60%, #fc9a5d 100%)" }}
              />
            )}
            <item.icon
              className={cn(
                "relative z-10 mr-3 h-5 w-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:rotate-3",
                isActive
                  ? ((item as any).filled ? "fill-white text-white" : "text-purple-200")
                  : "text-slate-400 group-hover:text-white"
              )}
              aria-hidden="true"
            />
            <span className="relative z-10 truncate">{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );

  const renderFooter = (onLogoutClick?: () => void) => (
    <div className="relative z-10 p-3.5 border-t border-white/10 bg-[#050b1a]/80 backdrop-blur-md space-y-2">
      <CreditIndicator />
      <button
        type="button"
        onClick={onLogoutClick || logout}
        className="group relative overflow-hidden flex w-full items-center justify-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-full bg-white/[0.03] hover:bg-rose-500/15 border border-white/10 hover:border-rose-400/40 text-slate-300 hover:text-rose-200 transition-all duration-300 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
      >
        <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-rose-400/15 to-transparent" />
        <span className="relative z-10 w-5 h-5 rounded-full bg-rose-500/15 border border-rose-400/25 flex items-center justify-center text-rose-300 group-hover:bg-rose-500/30 transition-colors">
          <LogOut className="h-3 w-3" />
        </span>
        <span className="relative z-10">Logout</span>
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop & Laptop Sidebar (md+ screens) */}
      <div className="hidden md:flex relative overflow-hidden h-full w-64 flex-col bg-gradient-to-b from-[#071023] via-[#071127] to-[#050b1a] border-r border-white/10 shrink-0">
        {/* Subtle ambient sidebar glow */}
        <div className="pointer-events-none absolute -top-20 -left-20 w-56 h-56 rounded-full bg-purple-600/15 blur-3xl" />
        <div className="pointer-events-none absolute bottom-10 -right-16 w-48 h-48 rounded-full bg-pink-600/10 blur-3xl" />

        <div className="relative z-10 flex h-16 items-center px-6 border-b border-white/10 min-w-0">
          <Link href="/dashboard" className="flex items-center gap-2 overflow-hidden min-w-0 flex-1 group transition-transform duration-200 hover:scale-[1.02]">
            <Logo size="sm" />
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
          <div className="relative overflow-hidden flex flex-col w-72 max-w-[85vw] h-full bg-gradient-to-b from-[#071023] via-[#071127] to-[#050b1a] border-r border-white/10 shadow-2xl z-10 animate-in slide-in-from-left duration-250">
            <div className="pointer-events-none absolute -top-20 -left-20 w-56 h-56 rounded-full bg-purple-600/15 blur-3xl" />
            <div className="relative z-10 flex h-16 items-center justify-between px-6 border-b border-white/10 min-w-0">
              <Link
                href="/dashboard"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-2 overflow-hidden min-w-0 flex-1"
              >
                <Logo size="sm" />
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg text-text-muted hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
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
