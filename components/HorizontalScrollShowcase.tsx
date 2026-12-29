'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  Brain,
  Calendar,
  Camera,
  FileCheck2,
  Globe,
  Image as ImageIcon,
  Languages,
  MessageCircle,
  PartyPopper,
  Presentation,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';

interface ToolSliderCard {
  step: string;
  tag: string;
  title: string;
  description: string;
  metricValue: string;
  metricLabel: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  pill: string;
  hoverBorder: string;
}

const SLIDER_CARDS: ToolSliderCard[] = [
  {
    step: '01',
    tag: 'AI POSTS & REELS',
    title: 'AI Post Maker & Reel Studio',
    description:
      'Generate scroll-stopping Instagram reels, festive carousels & viral visuals from a single prompt in seconds.',
    metricValue: '12 sec',
    metricLabel: 'Instant creative generation',
    href: '/features/ai-post-maker',
    icon: ImageIcon,
    pill: 'bg-pink-50 text-pink-700 border border-pink-100',
    hoverBorder: 'hover:border-pink-300',
  },
  {
    step: '02',
    tag: 'STUDIO PHOTOSHOOT',
    title: 'AI Photoshoot & Fashion Virtual Try-On',
    description:
      'Turn smartphone product photos into commercial studio shoots & luxury apparel try-ons with 99.2% label accuracy.',
    metricValue: '90%',
    metricLabel: 'Lower studio production cost',
    href: '/features/ai-photoshoot',
    icon: Camera,
    pill: 'bg-amber-50 text-amber-700 border border-amber-100',
    hoverBorder: 'hover:border-amber-300',
  },
  {
    step: '03',
    tag: 'AVATARS & DECKS',
    title: 'AI Presenter Avatars & Google PPT',
    description:
      'Generate multilingual AI spokespersons for video explainers alongside executive Google Slides / PPT decks automatically.',
    metricValue: '60fps',
    metricLabel: 'Lip-synced avatar presenters',
    href: '/features/ai-avatar',
    icon: Presentation,
    pill: 'bg-indigo-50 text-indigo-700 border border-indigo-100',
    hoverBorder: 'hover:border-indigo-300',
  },
  {
    step: '04',
    tag: 'ADS & FESTIVALS',
    title: 'AI Ads Maker & Festival Engine',
    description:
      'Launch high-ROAS Meta/Google ad creatives and pre-built Indian festival campaign packs in Hindi, Hinglish & English.',
    metricValue: '+3.8x',
    metricLabel: 'Predicted ad ROAS lift',
    href: '/features/ai-ads',
    icon: PartyPopper,
    pill: 'bg-rose-50 text-rose-700 border border-rose-100',
    hoverBorder: 'hover:border-rose-300',
  },
  {
    step: '05',
    tag: 'AUTOPILOT & CALENDAR',
    title: 'AI Marketing Agent & Social Calendar',
    description:
      'Plan a 30-day multi-channel content calendar and auto-publish across Instagram, Facebook, LinkedIn, X, Pinterest & Telegram.',
    metricValue: '9 Channels',
    metricLabel: 'Automated social scheduling',
    href: '/features/social-calendar',
    icon: Calendar,
    pill: 'bg-violet-50 text-violet-700 border border-violet-100',
    hoverBorder: 'hover:border-violet-300',
  },
  {
    step: '06',
    tag: 'DM & WHATSAPP AI',
    title: 'Instagram DM AI & WhatsApp Funnels',
    description:
      'Capture leads automatically with 24/7 Instagram comment-to-DM replies and WhatsApp broadcast customer workflows.',
    metricValue: '24/7',
    metricLabel: 'Instant DM & WhatsApp replies',
    href: '/features/instagram-dm',
    icon: MessageCircle,
    pill: 'bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-100',
    hoverBorder: 'hover:border-fuchsia-300',
  },
  {
    step: '07',
    tag: 'WEB & CATALOGUE',
    title: 'AI Website Builder & Product Catalogue',
    description:
      'Launch responsive business storefronts, CMS SEO blogs & digital product catalogues ready to share across social media.',
    metricValue: '58 sec',
    metricLabel: 'Idea to live storefront',
    href: '/features/website-builder',
    icon: Globe,
    pill: 'bg-cyan-50 text-cyan-700 border border-cyan-100',
    hoverBorder: 'hover:border-cyan-300',
  },
  {
    step: '08',
    tag: 'BRAND INTELLIGENCE',
    title: 'AI Brand Brain & UNI AI Assistant',
    description:
      'Train DhandaGrow once on your brand colors, voice and offerings — UNI AI co-pilot powers every campaign consistently.',
    metricValue: '1 Setup',
    metricLabel: 'Unified brand memory',
    href: '/features/brand-brain',
    icon: Brain,
    pill: 'bg-purple-50 text-purple-700 border border-purple-100',
    hoverBorder: 'hover:border-purple-300',
  },
  {
    step: '09',
    tag: 'INDIAN LANGUAGES',
    title: 'Hindi, Hinglish & Regional AI',
    description:
      'Speak naturally to tier-1 to tier-3 Indian customers with localized Hindi, Hinglish & regional creative copywriting.',
    metricValue: '12+ Langs',
    metricLabel: 'Localized Indian copy',
    href: '/features/indian-ai',
    icon: Languages,
    pill: 'bg-amber-50 text-amber-700 border border-amber-100',
    hoverBorder: 'hover:border-amber-300',
  },
  {
    step: '10',
    tag: 'CRM, REVIEWS & ANALYTICS',
    title: 'Leads CRM, AI Review Manager & ROI',
    description:
      'Track every ad lead, automate Google review responses, and monitor cross-channel business growth analytics in one place.',
    metricValue: 'All-in-1',
    metricLabel: 'Live leads & ROI dashboard',
    href: '/features/analytics',
    icon: Star,
    pill: 'bg-teal-50 text-teal-700 border border-teal-100',
    hoverBorder: 'hover:border-teal-300',
  },
  {
    step: '11',
    tag: 'CREATOR HUB',
    title: 'Influencer Marketplace & Live Chat',
    description:
      'Discover vetted Instagram and YouTube creators, inspect reach metrics, and negotiate deliverables inside campaign chat.',
    metricValue: 'Verified',
    metricLabel: 'Creator discovery & chat',
    href: '/influencers',
    icon: Users,
    pill: 'bg-indigo-50 text-indigo-700 border border-indigo-100',
    hoverBorder: 'hover:border-indigo-300',
  },
  {
    step: '12',
    tag: 'LEGAL E-SIGN & ESCROW',
    title: 'Bilateral PDF Contracts & Escrow',
    description:
      'Generate IT Act Sec. 10A bilateral agreements with SHA-256 verification and safe escrow payouts on deliverable sign-off.',
    metricValue: '100%',
    metricLabel: 'Escrow-protected trust',
    href: '/influencer/agreements',
    icon: FileCheck2,
    pill: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
    hoverBorder: 'hover:border-emerald-300',
  },
];

export function HorizontalScrollShowcase() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [bounds, setBounds] = useState<{ startX: number; endX: number }>({
    startX: 120,
    endX: -2400,
  });

  useEffect(() => {
    const updateBounds = () => {
      const vp = viewportRef.current;
      const tr = trackRef.current;
      if (!vp || !tr) return;
      const vpWidth = vp.clientWidth;
      const trackWidth = tr.scrollWidth;
      const startX = vpWidth >= 768 ? Math.min(120, Math.round(vpWidth * 0.08)) : 16;
      const overflow = Math.max(0, trackWidth - vpWidth + 48);
      setBounds({
        startX,
        endX: -overflow,
      });
    };

    updateBounds();
    const ro = new ResizeObserver(updateBounds);
    if (viewportRef.current) ro.observe(viewportRef.current);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener('resize', updateBounds);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateBounds);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  // Slide tools Right -> Left cleanly tied to vertical scroll
  const x = useTransform(scrollYProgress, [0, 1], [bounds.startX, bounds.endX]);

  return (
    <section
      ref={sectionRef}
      id="workflow-slider"
      className="relative h-auto md:h-[275vh] bg-white text-slate-900 border-t border-slate-200/80 py-10 md:py-0"
    >
      <div className="md:sticky md:top-0 md:h-screen flex flex-col justify-between gap-5 md:gap-0 overflow-hidden md:pt-20 md:pb-6">
        {/* Top Header */}
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-8 flex flex-col md:flex-row md:items-end justify-between gap-2.5 md:gap-3 shrink-0">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-[10px] sm:text-xs font-mono font-semibold text-indigo-700 max-w-full">
              <ArrowLeft className="w-3.5 h-3.5 text-[#be32ff] shrink-0" />
              <span className="truncate">ALL SITE TOOLS &bull; SWIPE OR SCROLL</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-[40px] font-bold tracking-tight text-slate-900 leading-[1.12]">
              Every Tool You Need,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B00] via-[#E11D48] to-[#7C3AED]">
                One Tap to Explore
              </span>
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 max-w-xs leading-relaxed">
            Scroll down to slide across every DhandaGrow tool &mdash; tap any card to open its dedicated feature page, or keep scrolling below.
          </p>
        </div>

        {/* Horizontal Moving Track */}
        <div
          ref={viewportRef}
          className="relative w-full overflow-x-auto md:overflow-hidden snap-x snap-mandatory md:snap-none scroll-pl-4 sm:scroll-pl-10 py-2 sm:py-3 scrollbar-none"
        >
          <motion.div
            ref={trackRef}
            style={{ x }}
            className="flex items-stretch gap-3.5 sm:gap-7 px-4 sm:px-10 w-max will-change-transform max-md:!transform-none"
          >
            {SLIDER_CARDS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.step}
                  href={item.href}
                  className={`w-[82vw] max-w-[320px] sm:max-w-none sm:w-[390px] lg:w-[430px] shrink-0 snap-start rounded-[22px] sm:rounded-[24px] border border-slate-200/90 ${item.hoverBorder} bg-white p-4 sm:p-6 flex flex-col justify-between gap-4 shadow-md hover:shadow-xl hover:-translate-y-1 transition-[transform,border-color,box-shadow] duration-200 group cursor-pointer`}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-slate-100">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-mono font-semibold truncate ${item.pill}`}
                      >
                        {item.tag}
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                        <Icon className="w-4 h-4 text-slate-700" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-base sm:text-xl font-bold tracking-tight leading-snug text-slate-900 group-hover:text-[#321367] dark:group-hover:text-[#f472b6] transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm leading-relaxed text-slate-600">{item.description}</p>
                    </div>
                  </div>

                  <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2.5 sm:gap-3">
                    <div className="min-w-0">
                      <div className="text-lg sm:text-2xl font-bold tracking-tight tabular-nums text-slate-900">
                        {item.metricValue}
                      </div>
                      <div className="text-[11px] sm:text-xs text-slate-500 leading-tight mt-0.5">{item.metricLabel}</div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[#321367] text-white sm:bg-slate-100 sm:text-slate-800 sm:group-hover:bg-[#321367] sm:group-hover:text-white text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 transition-colors">
                      Explore Feature
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                    </span>
                  </div>
                </Link>
              );
            })}

            {/* End-of-Track Handoff Card */}
            <div className="w-[82vw] max-w-[320px] sm:max-w-none sm:w-[340px] shrink-0 snap-start rounded-[22px] sm:rounded-[24px] border border-dashed border-slate-300 bg-white p-4 sm:p-6 flex flex-col justify-between shadow-[0_10px_30px_-14px_rgba(15,23,42,0.06)]">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-indigo-700">
                  <ShieldCheck className="w-4 h-4 text-[#be32ff]" />
                  ALL TOOLS EXPLORED
                </span>
                <h3 className="text-xl font-bold text-slate-900 leading-snug">
                  Ready for Social Channels &amp; Live Studios?
                </h3>
                <p className="text-sm text-slate-600">
                  Keep scrolling down to explore our stacked Social Growth Channels (Facebook, Instagram, Twitter/X, YouTube) below.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-[#321367] dark:text-[#c4b5fd]">
                <ArrowDown className="w-4 h-4 animate-bounce" />
                CONTINUING TO PLATFORM UI
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Live Scroll Progress Rail */}
        <div className="max-w-7xl mx-auto w-full px-5 sm:px-8 shrink-0">
          <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-mono text-slate-500 mb-2">
            <span className="truncate">CREATIVE TOOLS</span>
            <span className="hidden sm:inline">SCROLL PROGRESS &bull; RIGHT &rarr; LEFT</span>
            <span className="truncate text-right">SOCIAL CHANNELS &darr;</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
            <motion.div
              style={{ scaleX: scrollYProgress, transformOrigin: 'left center' }}
              className="h-full w-full bg-gradient-to-r from-[#321367] via-[#be32ff] to-[#fc9a5d]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
