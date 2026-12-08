'use client';
import React, { useState, useEffect, useRef, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  ChevronDown,
  Building2,
  LogOut,
  Bell
} from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import { featuresMenu } from '@/data/features';
import { LanguageSelector } from '@/components/ui/LanguageSelector';
import { smoothScrollTo } from '@/lib/scroll';

const DARK_FEATURE_PAGES = [
  '/features/ai-ads',
  '/features/ai-photoshoot',
  '/features/analytics',
  '/features/brand-brain',
  '/features/catalogue',
  '/features/crm',
  '/features/marketing-agent',
  '/features/uni-ai',
  '/features/website-builder',
] as const;

interface NavbarProps {
  isLightPage?: boolean;
}

const emptySubscribe = () => () => {};

function ThemePullCord() {
  const [isLight, setIsLight] = useState(false);
  const [pullY, setPullY] = useState(0);
  const [scrollBounce, setScrollBounce] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startYRef = React.useRef(0);
  const draggedRef = React.useRef(false);
  const toggledInDragRef = React.useRef(false);

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem('dhandagrow_theme');
      if (saved === 'light') {
        setIsLight(true);
        document.documentElement.classList.add('light-theme');
      }
    } catch {}
  }, []);

  React.useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const onScroll = () => {
      setScrollBounce(14);
      clearTimeout(timeout);
      timeout = setTimeout(() => setScrollBounce(0), 180);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      clearTimeout(timeout);
    };
  }, []);

  const toggleTheme = () => {
    setIsLight((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('light-theme');
        try { localStorage.setItem('dhandagrow_theme', 'light'); } catch {}
      } else {
        document.documentElement.classList.remove('light-theme');
        try { localStorage.setItem('dhandagrow_theme', 'dark'); } catch {}
      }
      return next;
    });
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    startYRef.current = e.clientY;
    draggedRef.current = false;
    toggledInDragRef.current = false;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const delta = Math.max(0, Math.min(44, e.clientY - startYRef.current));
    if (delta > 6) draggedRef.current = true;
    if (delta >= 16 && !toggledInDragRef.current) {
      toggledInDragRef.current = true;
      toggleTheme();
    }
    setPullY(delta);
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    if (!draggedRef.current && !toggledInDragRef.current) {
      toggleTheme();
    }
    setIsDragging(false);
    setPullY(0);
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      title={isLight ? 'Pull to switch to Dark Theme' : 'Pull to switch to Light Theme'}
      className={`hidden lg:flex flex-col items-center absolute top-full -right-6 z-50 cursor-grab active:cursor-grabbing select-none group origin-top ${
        isDragging ? '' : 'animate-cord-sway'
      }`}
    >
      {/* Hanging Chain */}
      <div
        className="w-3 origin-top"
        style={{
          height: `${170 + pullY + scrollBounce}px`,
          transition: isDragging ? 'none' : 'height 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)',
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='18' viewBox='0 0 12 18'%3E%3Crect x='3.5' y='1' width='5' height='10' rx='2.5' fill='none' stroke='%23f59e0b' stroke-width='2'/%3E%3Cline x1='6' y1='9' x2='6' y2='17' stroke='%23fbbf24' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat-y',
          backgroundPosition: 'center top',
        }}
      />
      {/* Classic Hanging Golden Bell */}
      <div
        className={`-mt-1 flex items-center justify-center transition-all duration-300 group-hover:scale-125 ${
          isLight
            ? 'drop-shadow-[0_6px_14px_rgba(217,119,6,0.5)]'
            : 'drop-shadow-[0_0_18px_rgba(251,191,36,0.6)]'
        }`}
      >
        <svg viewBox="0 0 64 72" className="w-12 h-14" xmlns="http://www.w3.org/2000/svg">
          {/* Top Ring */}
          <circle cx="32" cy="10" r="6" fill="none" stroke="#F59E0B" strokeWidth="3.5" />
          <circle cx="32" cy="12" r="2.5" fill="#FBBF24" />
          {/* Bell Body */}
          <path
            d="M32 15C21 15 16 23 15 35c-.7 8-4.5 13-8 16h50c-3.5-3-7.3-8-8-16-1-12-6-20-17-20z"
            fill="#F59E0B"
            stroke="#B45309"
            strokeWidth="1.5"
          />
          {/* Inner Highlight */}
          <path
            d="M22 22c-3 4-4 10-4.5 15-.4 4-2 8-4 10"
            fill="none"
            stroke="#FEF3C7"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.9"
          />
          {/* Flared Rim */}
          <path
            d="M7 52c0 3 11.2 5.5 25 5.5S57 55 57 52"
            fill="#D97706"
            stroke="#FEF3C7"
            strokeWidth="1.5"
          />
          {/* Clapper */}
          <ellipse cx="32" cy="61" rx="4" ry="5" fill="#B45309" stroke="#FEF3C7" strokeWidth="1.5" />
        </svg>
      </div>
    </div>
  );
}

export function Navbar({ isLightPage: propIsLightPage }: NavbarProps = {}) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isFeaturesOpen, setIsFeaturesOpen] = useState(false);
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);
  const featuresRef = useRef<HTMLDivElement>(null);
  const featuresButtonRef = useRef<HTMLButtonElement>(null);
  const pointerInteractionRef = useRef(false);
  const suppressFocusOpenRef = useRef(false);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setIsFeaturesOpen(false);
    setIsMobileMenuOpen(false);
  }

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  useEffect(() => {
    if (!isFeaturesOpen) return;
    const handlePointerDownOutside = (e: PointerEvent) => {
      if (featuresRef.current && !featuresRef.current.contains(e.target as Node)) {
        setIsFeaturesOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDownOutside);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDownOutside);
    };
  }, [isFeaturesOpen]);

  const isDarkFeaturePage = DARK_FEATURE_PAGES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
  const isLightPage = propIsLightPage ?? (!isDarkFeaturePage && (
    pathname.startsWith('/legal') ||
    pathname === '/careers' ||
    pathname === '/contact' ||
    pathname.startsWith('/pricing') ||
    pathname.startsWith('/blog') ||
    pathname.startsWith('/features') ||
    pathname === '/download'
  ));

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop || window.pageYOffset || 0;
      const hash = typeof window !== 'undefined' ? window.location.hash : '';
      const isLightHash = hash === '#pricing' || hash === '#blog' || hash === '#contact';
      setIsScrolled(scrollY > 20 || isLightHash);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('hashchange', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('hashchange', handleScroll);
    };
  }, []);

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('/#') || href.startsWith('#')) {
      const targetId = href.replace('/#', '').replace('#', '');
      if (pathname === '/') {
        const alreadyHandled = e.defaultPrevented;
        e.preventDefault();
        setIsScrolled(true);
        if (!alreadyHandled) {
          smoothScrollTo(targetId);
        }
      }
    }
  };

  const { user, logout } = useAuth();
  const webHref = '/login/user';
  const destinationHref = (mounted && user)
    ? user.role === 'influencer'
      ? (user.onboardingCompleted ? '/influencer' : '/onboarding/influencer')
      : (user.onboardingCompleted ? '/dashboard' : '/onboarding')
    : '/login/user';

  const isLightNav = isLightPage || isScrolled;

  const textColorClass = isLightNav
    ? 'text-slate-700 hover:text-slate-950'
    : 'text-white/80 hover:text-white';

  const pillClass = isLightNav
    ? (isScrolled
      ? 'bg-white/95 backdrop-blur-xl border border-slate-200/90 shadow-xl shadow-black/8'
      : 'bg-white/85 backdrop-blur-md border border-slate-200/80 shadow-sm')
    : isMobileMenuOpen
      ? 'bg-[#240f4d]/95 backdrop-blur-xl border border-white/15 shadow-lg lg:bg-transparent lg:border-transparent lg:shadow-none lg:backdrop-blur-none'
      : 'bg-transparent border border-transparent';

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 w-full px-2 py-1 sm:px-4 md:px-5 lg:px-8 transition-all duration-300 ',
        isScrolled ? 'pt-1' : 'pt-1.5 sm:pt-2'
      )}
    >
      <div
        className={cn(
          'w-full max-w-7xl mx-auto flex items-center justify-between rounded-full px-3 py-1 sm:px-4 sm:py-1.5 lg:px-5 transition-all duration-300 relative',
          pillClass
        )}
      >

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <Image
            src="/images/dhandagrow.png"
            alt="DhandaGrow"
            width={120}
            height={32}
            className={cn(" w-auto h-5  object-contain transition-all duration-300", isLightNav ? "" : "brightness-0 invert")}
            style={{ width: "auto", height: "auto" }}
            priority
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-2 xl:gap-4">
          {/* Features Mega Menu Wrapper */}
          <div
            ref={featuresRef}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') {
                setIsFeaturesOpen(true);
              }
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === 'mouse') {
                setIsFeaturesOpen(false);
              }
            }}
            onFocus={() => {
              if (suppressFocusOpenRef.current) {
                suppressFocusOpenRef.current = false;
                return;
              }
              if (!pointerInteractionRef.current) {
                setIsFeaturesOpen(true);
              }
            }}
            onBlur={(e) => {
              pointerInteractionRef.current = false;
              if (!featuresRef.current?.contains(e.relatedTarget as Node | null)) {
                setIsFeaturesOpen(false);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && isFeaturesOpen) {
                e.stopPropagation();
                setIsFeaturesOpen(false);
                suppressFocusOpenRef.current = true;
                featuresButtonRef.current?.focus();
              }
            }}
          >
            <button
              ref={featuresButtonRef}
              type="button"
              aria-expanded={isFeaturesOpen}
              aria-haspopup="true"
              aria-controls="desktop-features-mega-menu"
              onPointerDown={() => {
                pointerInteractionRef.current = true;
              }}
              onPointerCancel={() => {
                pointerInteractionRef.current = false;
              }}
              onClick={() => {
                pointerInteractionRef.current = false;
                setIsFeaturesOpen((prev) => !prev);
              }}
              className={cn(
                'text-sm font-medium transition-colors flex items-center gap-1 py-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/70 rounded-full px-1',
                textColorClass
              )}
            >
              Features
              <ChevronDown
                className={cn(
                  'w-4 h-4 transition-all duration-300',
                  isFeaturesOpen ? 'opacity-100 -rotate-180' : 'opacity-50'
                )}
              />
            </button>

            {/* Mega Menu Dropdown */}
            <div
              id="desktop-features-mega-menu"
              className={cn(
                'absolute top-full left-1/2 -translate-x-1/2 pt-4 transition-all duration-300 z-50',
                isFeaturesOpen
                  ? 'opacity-100 visible pointer-events-auto'
                  : 'opacity-0 invisible pointer-events-none'
              )}
            >
              {/* Invisible bridge to keep hover active */}
              <div className="absolute -top-4 left-0 w-full h-8 bg-transparent" />

              <div
                data-lenis-prevent
                className="w-[1040px] max-w-[calc(100vw-32px)] max-h-[calc(100dvh-88px)] overflow-y-auto overscroll-contain bg-gradient-to-br from-[#431d8c]/92 via-[#34166e]/92 to-[#2e1563]/90 backdrop-blur-2xl rounded-3xl shadow-[0_24px_64px_rgba(7,3,20,0.45)] border border-white/20 p-5 lg:p-7 grid grid-cols-5 gap-4 lg:gap-5 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.22)_transparent]"
              >
                {featuresMenu.categories.map((category, idx) => (
                  <div key={idx} className="flex flex-col min-w-0">
                    <div className="flex items-center gap-2 mb-3 pb-3 border-b border-white/10">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#FC9A5D]/20 via-[#F0449B]/20 to-[#BE32FF]/20 border border-[#F0449B]/35 flex items-center justify-center text-[#F0449B] shrink-0">
                        <category.icon className="w-4 h-4" />
                      </div>
                      <h3 className="font-semibold text-sm tracking-tight bg-gradient-to-r from-[#FC9A5D] via-[#F0449B] to-[#BE32FF] bg-clip-text text-transparent">{category.title}</h3>
                    </div>
                    <div className="flex flex-col gap-3 lg:gap-3.5">
                      {category.items.map((item, itemIdx) => (
                        <Link
                          key={itemIdx}
                          href={item.route}
                          onClick={() => setIsFeaturesOpen(false)}
                          className="group/item flex items-start gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F0449B]/70 rounded-xl p-1.5 -m-1.5 border border-transparent hover:bg-white/[0.06] hover:border-[#BE32FF]/30 transition-all"
                        >
                          <div className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center text-white/75 group-hover/item:bg-gradient-to-br group-hover/item:from-[#FC9A5D]/25 group-hover/item:to-[#BE32FF]/25 group-hover/item:text-[#FC9A5D] group-hover/item:border-[#F0449B]/40 transition-all shrink-0 mt-0.5">
                            <item.icon className="w-4 h-4" />
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-sm font-medium text-white/95 group-hover/item:text-[#FC9A5D] transition-colors leading-tight">{item.name}</span>
                            <span className="text-[11px] text-white/60 group-hover/item:text-white/80 line-clamp-2 leading-snug mt-1 transition-colors">{item.description}</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Company Dropdown Wrapper */}
          <div className="group relative" onPointerEnter={() => setIsFeaturesOpen(false)}>
            <Link
              href="/about"
              className={cn('text-sm font-medium transition-colors flex items-center gap-1 py-1', textColorClass)}
            >
              Company
              <ChevronDown className="w-4 h-4 opacity-50 group-hover:opacity-100 group-hover:-rotate-180 transition-all duration-300" />
            </Link>

            {/* Company Dropdown Menu */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 pt-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 pointer-events-none group-hover:pointer-events-auto z-50">
              {/* Invisible bridge to keep hover active */}
              <div className="absolute -top-4 left-0 w-full h-8 bg-transparent" />

              <div className="w-[280px] bg-gradient-to-br from-[#431d8c]/92 via-[#34166e]/92 to-[#2e1563]/90 backdrop-blur-2xl rounded-2xl shadow-[0_24px_64px_rgba(7,3,20,0.45)] border border-white/20 p-3 flex flex-col">
                <Link href="/about" className="group/item flex items-start gap-3 p-2.5 rounded-xl border border-transparent hover:bg-white/[0.06] hover:border-[#BE32FF]/30 transition-all">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FC9A5D]/20 via-[#F0449B]/20 to-[#BE32FF]/20 border border-[#F0449B]/35 flex items-center justify-center text-[#F0449B] group-hover/item:bg-gradient-to-br group-hover/item:from-[#FC9A5D] group-hover/item:to-[#BE32FF] group-hover/item:text-white transition-all shrink-0 shadow-2xs">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-white/95 group-hover/item:text-[#FC9A5D] transition-colors leading-tight">
                      About Us
                    </span>
                    <span className="text-[11.5px] text-white/60 group-hover/item:text-white/80 leading-snug mt-1 transition-colors">
                      Our mission, story, and vision
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          <Link
            href="/#blog"
            onClick={(e) => handleAnchorClick(e, '/#blog')}
            className={cn('text-sm font-medium transition-colors py-1', textColorClass)}
          >
            Blog
          </Link>
          <Link
            href="/#pricing"
            onClick={(e) => handleAnchorClick(e, '/#pricing')}
            className={cn('text-sm font-medium transition-colors py-1', textColorClass)}
          >
            Pricing
          </Link>
          <Link
            href="/#contact"
            onClick={(e) => handleAnchorClick(e, '/#contact')}
            className={cn('text-sm font-medium transition-colors py-1', textColorClass)}
          >
            Contact
          </Link>
        </nav>

        {/* Desktop CTA */}
        <div className="hidden lg:flex items-center gap-2 sm:gap-2.5">
          <LanguageSelector align="right" variant={isLightNav ? 'light' : 'dark'} />
          {mounted && user ? (
            <>
              <Button
                variant="outline"
                size="sm"
                asChild
                className={cn(
                  'hidden lg:flex transition-all',
                  isLightNav
                    ? 'border-slate-300 text-slate-800 bg-slate-50/50 hover:bg-slate-100 hover:text-slate-950'
                    : 'border-white/20 text-white bg-white/5 hover:bg-white/10'
                )}
              >
                <Link href={destinationHref}>Dashboard</Link>
              </Button>
              <button
                type="button"
                onClick={logout}
                className={cn(
                  'hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all border cursor-pointer',
                  isLightNav
                    ? 'border-slate-200 text-slate-700 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200'
                    : 'border-white/15 text-slate-300 hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/30'
                )}
                title="Log out from your account"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            </>
          ) : (
            <Button
              variant="outline"
              size="sm"
              asChild
              className={cn(
                'hidden lg:flex transition-all',
                isLightNav
                  ? 'border-slate-300 text-slate-800 bg-slate-50/50 hover:bg-slate-100 hover:text-slate-950'
                  : 'border-white/20 text-white bg-white/5 hover:bg-white/10'
              )}
            >
              <Link href={webHref}>Use on Web</Link>
            </Button>
          )}
          <div className="relative flex flex-col items-center">
            <Button variant="default" size="sm" asChild>
              <Link href="/download">Get the App</Link>
            </Button>
            {/* Subtle pulsing battery-style reflection glow under Get the App */}
            <div className="hidden lg:block absolute -bottom-2 left-1/2 -translate-x-1/2 w-24 h-3.5 rounded-full bg-gradient-to-r from-emerald-400/50 via-cyan-400/60 to-purple-500/50 blur-md animate-pulse pointer-events-none" />
            {/* Interactive Pull-Cord Theme Toggle */}
            <ThemePullCord />
          </div>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          className={cn(
            'lg:hidden flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full transition-colors cursor-pointer',
            isLightNav ? 'text-slate-700 hover:text-slate-950' : 'text-white/85 hover:text-white'
          )}
          onClick={() => {
            if (isMobileMenuOpen) {
              closeMobileMenu();
            } else {
              setIsMobileMenuOpen(true);
            }
          }}
          aria-expanded={isMobileMenuOpen}
          aria-label="Toggle Navigation Menu"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {isMobileMenuOpen && (
        <div
          data-lenis-prevent
          className="lg:hidden absolute top-full left-3 right-3 sm:left-4 sm:right-4 md:left-6 md:right-6 mt-1.5 bg-gradient-to-b from-[#2a1059]/98 via-[#190c38]/98 to-[#0B1630]/98 backdrop-blur-2xl border border-white/15 rounded-2xl sm:rounded-3xl p-4 sm:p-5 md:p-6 shadow-[0_24px_64px_rgba(7,3,20,0.75)] flex flex-col gap-1 max-h-[calc(100dvh-76px)] overflow-y-auto overscroll-contain font-[family-name:var(--font-inter),var(--font-roboto),system-ui,sans-serif] [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.22)_transparent]"
        >
          {/* Features */}
          <div className="flex flex-col gap-3 pb-3">
            <span className="text-sm sm:text-[15px] font-semibold text-white">
              Features
            </span>
            <div className="flex flex-col gap-4 pl-3">
              {featuresMenu.categories.map((category, idx) => (
                <div key={idx} className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <category.icon className="w-4 h-4 shrink-0 text-[#F0449B]" />
                    <span className="text-sm font-semibold tracking-tight bg-gradient-to-r from-[#FC9A5D] via-[#F0449B] to-[#BE32FF] bg-clip-text text-transparent">
                      {category.title}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2 pl-5 border-l border-[#BE32FF]/35 ml-2">
                    {category.items.map((item, itemIdx) => (
                      <Link
                        key={itemIdx}
                        href={item.route}
                        onClick={closeMobileMenu}
                        className="text-[13px] sm:text-sm font-normal text-white/80 hover:text-[#FC9A5D] py-0.5 leading-snug transition-colors"
                      >
                        {item.name}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Company */}
          <div className="flex flex-col gap-2 py-3 border-t border-white/10">
            <span className="text-sm sm:text-[15px] font-semibold text-white">Company</span>
            <div className="pl-3 flex flex-col gap-1.5 border-l border-[#BE32FF]/35 ml-2">
              <Link
                href="/about"
                onClick={closeMobileMenu}
                className="flex items-center gap-2.5 text-white/75 hover:text-white text-[13px] sm:text-sm py-1 transition-colors"
              >
                <Building2 className="w-4 h-4 text-[#BE32FF] shrink-0" />
                <span>About Us</span>
              </Link>
            </div>
          </div>

          <Link
            href="/#blog"
            scroll={false}
            onClick={(e) => {
              closeMobileMenu();
              handleAnchorClick(e, '/#blog');
            }}
            className="py-2.5 text-sm sm:text-[15px] font-medium text-white/90 hover:text-white transition-colors border-t border-white/10"
          >
            Blog
          </Link>
          <Link
            href="/#pricing"
            scroll={false}
            onClick={(e) => {
              closeMobileMenu();
              handleAnchorClick(e, '/#pricing');
            }}
            className="py-2.5 text-sm sm:text-[15px] font-medium text-white/90 hover:text-white transition-colors border-t border-white/10"
          >
            Pricing
          </Link>
          <Link
            href="/#contact"
            scroll={false}
            onClick={(e) => {
              closeMobileMenu();
              handleAnchorClick(e, '/#contact');
            }}
            className="py-2.5 text-sm sm:text-[15px] font-medium text-white/90 hover:text-white transition-colors border-t border-white/10"
          >
            Contact
          </Link>

          <div className="flex items-center justify-between gap-3 py-3 border-t border-white/10">
            <span className="text-sm sm:text-[15px] font-medium text-white/90">Language</span>
            <LanguageSelector align="right" variant="dark" />
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 pt-3 border-t border-white/10">
            {mounted && user ? (
              <>
                <Button
                  variant="outline"
                  className="w-full sm:flex-1 h-10 text-sm font-medium border-white/20 text-white bg-white/5 hover:bg-white/10"
                  asChild
                >
                  <Link href={destinationHref} onClick={closeMobileMenu}>Dashboard</Link>
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    closeMobileMenu();
                    logout();
                  }}
                  className="w-full sm:flex-1 h-10 rounded-full border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 font-medium text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              </>
            ) : (
              <Button
                variant="outline"
                className="w-full sm:flex-1 h-10 text-sm font-medium border-white/20 text-white bg-white/5 hover:bg-white/10"
                asChild
              >
                <Link href={webHref} onClick={closeMobileMenu}>Use on Web</Link>
              </Button>
            )}
            <Button variant="default" className="w-full sm:flex-1 h-10 text-sm font-medium" asChild>
              <a href="https://play.google.com/store/apps/details?id=com.dhandagrow" target="_blank" rel="noopener noreferrer" onClick={closeMobileMenu}>Get the App</a>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
