'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import {
  ArrowUpRight,
  Camera,
  CheckCircle2,
  FileSignature,
  Globe,
  Layers,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

interface StackCardData {
  id: string;
  index: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  metrics: { label: string; value: string }[];
  bullets: string[];
  ctaLabel: string;
  ctaHref: string;
  theme: 'purple' | 'amber' | 'indigo' | 'emerald';
  visualType: 'creative' | 'photoshoot' | 'website' | 'escrow';
}

const STACK_CARDS: StackCardData[] = [
  {
    id: 'ai-creative-studio',
    index: '01 / 04',
    eyebrow: 'AI CREATIVE & AD STUDIO',
    title: 'One product link turns into 20+ scroll-stopping ads.',
    subtitle:
      'Generate Reels scripts, festive carousels, voiceover avatars, and high-ROAS Meta creatives calibrated for Indian audiences in seconds.',
    metrics: [
      { label: 'Avg. Engagement Lift', value: '+3.8x' },
      { label: 'Generation Speed', value: '12 sec' },
    ],
    bullets: [
      'Auto-formatted 9:16 Reels, 1:1 Feeds & Ad Copy variants',
      'Built-in Hinglish, Hindi & Regional tone personalization',
      'Direct one-click scheduling across IG, FB & LinkedIn',
    ],
    ctaLabel: 'Explore AI Ad Studio',
    ctaHref: '/features/ai-ads',
    theme: 'purple',
    visualType: 'creative',
  },
  {
    id: 'ai-photoshoot',
    index: '02 / 04',
    eyebrow: 'STUDIO AI PHOTOSHOOT & BRAND KIT',
    title: 'Raw phone snaps transformed into editorial studio shoots.',
    subtitle:
      'Skip expensive studio rentals. Place your product into luxury marble, festive, or lifestyle scenes while preserving every label detail.',
    metrics: [
      { label: 'Production Cost Saved', value: '90%' },
      { label: 'Detail Preservation', value: '99.2%' },
    ],
    bullets: [
      'Realistic shadows, reflections & commercial studio lighting',
      'Automatic brand logo, color palette & typography lock',
      'Instant D2C marketplace ready 4K exports',
    ],
    ctaLabel: 'Explore AI Photoshoot',
    ctaHref: '/features/ai-photoshoot',
    theme: 'amber',
    visualType: 'photoshoot',
  },
  {
    id: 'ai-web-builder',
    index: '03 / 04',
    eyebrow: '60-SECOND WEBSITE & BLOG ENGINE',
    title: 'Launch high-converting storefronts & SEO blogs effortlessly.',
    subtitle:
      'Go from business idea to a mobile-first website with built-in CMS blogs, lead capture forms, and custom domain support without writing code.',
    metrics: [
      { label: 'Go-Live Time', value: '< 2 min' },
      { label: 'SEO Readiness', value: '100/100' },
    ],
    bullets: [
      'Industry-tuned sections with responsive mobile polish',
      'AI-written SEO blog pipeline built into your dashboard',
      'Connected directly to social campaigns & analytics',
    ],
    ctaLabel: 'Explore Website Builder',
    ctaHref: '/features/website-builder',
    theme: 'indigo',
    visualType: 'website',
  },
  {
    id: 'influencer-escrow',
    index: '04 / 04',
    eyebrow: 'CREATOR MARKETPLACE • E-SIGN • ESCROW',
    title: 'Hire vetted creators with bilateral contracts & zero-risk escrow.',
    subtitle:
      'Negotiate deliverables, auto-generate legally binding IT-Act PDF agreements, collect digital signatures, and release payouts only upon approval.',
    metrics: [
      { label: 'Escrow Protection', value: '100%' },
      { label: 'Contract Audit', value: 'SHA-256' },
    ],
    bullets: [
      'Instant bilateral PDF contracts signed by Brand & Creator',
      'Locked Zaakpay escrow released only after reel delivery',
      'Full cryptographic audit trail & compliance verification',
    ],
    ctaLabel: 'Open Influencer Onboarding',
    ctaHref: '/onboarding/influencer',
    theme: 'emerald',
    visualType: 'escrow',
  },
];

const THEME_STYLES: Record<
  StackCardData['theme'],
  {
    cardBg: string;
    border: string;
    text: string;
    muted: string;
    badgeBg: string;
    badgeText: string;
    accentBg: string;
    accentText: string;
    panelBg: string;
    panelBorder: string;
    divider: string;
  }
> = {
  purple: {
    cardBg: 'bg-white',
    border: 'border-slate-200/95',
    text: 'text-slate-900',
    muted: 'text-slate-600',
    badgeBg: 'bg-purple-50 border border-purple-100',
    badgeText: 'text-purple-700',
    accentBg: 'bg-[#321367] hover:bg-[#451c8c]',
    accentText: 'text-white',
    panelBg: 'bg-slate-50/80',
    panelBorder: 'border-slate-200',
    divider: 'border-slate-100',
  },
  amber: {
    cardBg: 'bg-white',
    border: 'border-slate-200/95',
    text: 'text-slate-900',
    muted: 'text-slate-600',
    badgeBg: 'bg-amber-50 border border-amber-100',
    badgeText: 'text-amber-700',
    accentBg: 'bg-[#321367] hover:bg-[#451c8c]',
    accentText: 'text-white',
    panelBg: 'bg-slate-50/80',
    panelBorder: 'border-slate-200',
    divider: 'border-slate-100',
  },
  indigo: {
    cardBg: 'bg-white',
    border: 'border-slate-200/95',
    text: 'text-slate-900',
    muted: 'text-slate-600',
    badgeBg: 'bg-indigo-50 border border-indigo-100',
    badgeText: 'text-indigo-700',
    accentBg: 'bg-[#321367] hover:bg-[#451c8c]',
    accentText: 'text-white',
    panelBg: 'bg-slate-50/80',
    panelBorder: 'border-slate-200',
    divider: 'border-slate-100',
  },
  emerald: {
    cardBg: 'bg-white',
    border: 'border-slate-200/95',
    text: 'text-slate-900',
    muted: 'text-slate-600',
    badgeBg: 'bg-emerald-50 border border-emerald-100',
    badgeText: 'text-emerald-700',
    accentBg: 'bg-[#321367] hover:bg-[#451c8c]',
    accentText: 'text-white',
    panelBg: 'bg-slate-50/80',
    panelBorder: 'border-slate-200',
    divider: 'border-slate-100',
  },
};

function CardVisualMockup({
  card,
  themeCfg,
}: {
  card: StackCardData;
  themeCfg: (typeof THEME_STYLES)[StackCardData['theme']];
}) {
  if (card.visualType === 'creative') {
    return (
      <div
        className={`rounded-2xl border ${themeCfg.panelBorder} ${themeCfg.panelBg} p-5 shadow-xs flex flex-col justify-between gap-4 h-full`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-slate-500">
            <Sparkles className="w-3.5 h-3.5 text-purple-600" />
            Campaign Generator
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
            94% Predicted ROAS
          </span>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2">
          <div className="text-[11px] font-mono text-slate-400">PROMPT INPUT</div>
          <div className="text-sm font-medium text-slate-900">
            &ldquo;Festive skincare launch &mdash; 3 Reels + Carousel Ads in Hinglish&rdquo;
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {[
            { tag: 'REEL 9:16', metric: '42K Est. Views', bar: 'w-4/5 bg-[#be32ff]' },
            { tag: 'CAROUSEL', metric: '4.1% CTR', bar: 'w-3/4 bg-indigo-600' },
            { tag: 'META AD', metric: '3.6x ROAS', bar: 'w-5/6 bg-[#fc9a5d]' },
          ].map((item) => (
            <div
              key={item.tag}
              className="rounded-xl border border-slate-200 bg-white p-3 space-y-2"
            >
              <div className="text-[10px] font-mono font-semibold text-slate-500">{item.tag}</div>
              <div className="text-xs font-bold text-slate-900">{item.metric}</div>
              <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div className={`h-full rounded-full ${item.bar}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (card.visualType === 'photoshoot') {
    return (
      <div
        className={`rounded-2xl border ${themeCfg.panelBorder} ${themeCfg.panelBg} p-5 shadow-xs flex flex-col justify-between gap-4 h-full`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-slate-500">
            <Camera className="w-3.5 h-3.5 text-amber-600" />
            Studio Scene Pipeline
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-amber-50 text-amber-700 border border-amber-100">
            4K Commercial Output
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-4 flex flex-col justify-between min-h-[132px]">
            <span className="text-[10px] font-mono uppercase text-[#94a3b8] dark:text-white/90">Raw Upload</span>
            <div className="my-2 min-h-[3.5rem] px-3 py-2 rounded-lg bg-slate-100 flex items-center justify-center text-center text-xs font-mono text-[#64748b] dark:text-white">
              IMG_2041.JPG
            </div>
            <span className="text-[11px] text-[#64748b] dark:text-white">Desk snapshot</span>
          </div>

          <div className="rounded-xl border border-purple-200 dark:border-white/15 bg-gradient-to-br from-[#321367] to-[#4f219e] dark:from-[#161f33] dark:to-[#1e293b] p-4 text-white flex flex-col justify-between min-h-[132px]">
            <span className="text-[10px] font-mono uppercase text-purple-200">AI Studio Render</span>
            <div className="my-2 min-h-[3.5rem] px-3 py-2 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-center text-xs font-semibold">
              Warm Marble + Sunlight
            </div>
            <span className="text-[11px] text-emerald-300">Label locked 99.2% ✓</span>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs font-mono text-slate-500 pt-1 border-t border-slate-200">
          <span>Presets: Studio &bull; Minimal &bull; Festive</span>
          <span className="font-semibold text-indigo-600">Ready to Publish &rarr;</span>
        </div>
      </div>
    );
  }

  if (card.visualType === 'website') {
    return (
      <div
        className={`rounded-2xl border ${themeCfg.panelBorder} ${themeCfg.panelBg} p-5 shadow-xs flex flex-col justify-between gap-4 h-full`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          </div>
          <div className="px-3 py-1 rounded-md bg-white border border-slate-200 text-[11px] font-mono text-slate-600 truncate">
            https://yourbrand.dhandagrow.ai
          </div>
          <Globe className="w-4 h-4 text-indigo-600" />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900">Storefront + SEO CMS</span>
            <span className="text-[11px] font-mono text-emerald-600 font-semibold">LIVE &bull; SSL Active</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2 rounded-lg bg-slate-50 border border-slate-100 p-3 space-y-1.5">
              <div className="h-2.5 w-3/4 rounded bg-indigo-500/80" />
              <div className="h-2 w-full rounded bg-slate-200" />
              <div className="h-2 w-2/3 rounded bg-slate-200" />
            </div>
            <div className="rounded-lg bg-indigo-50 border border-indigo-100 p-2.5 flex flex-col justify-center items-center text-center">
              <TrendingUp className="w-4 h-4 text-indigo-600 mb-1" />
              <span className="text-[11px] font-mono font-bold text-indigo-900">100 SEO</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Custom Domain + Lead Forms</span>
          <span className="font-mono font-semibold text-indigo-600">Deployed in 58s</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border ${themeCfg.panelBorder} ${themeCfg.panelBg} p-5 shadow-xs flex flex-col justify-between gap-4 h-full`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-indigo-700 font-semibold">
          <FileSignature className="w-4 h-4" />
          BILATERAL E-SIGN CONTRACT
        </span>
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
          ESCROW PROTECTED
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-1.5">
          <div className="text-[10px] font-mono text-slate-400">PARTY A &bull; BRAND</div>
          <div className="text-xs font-semibold text-slate-900">Campaign Agreement</div>
          <div className="inline-flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            E-Signed &amp; Locked
          </div>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-1.5">
          <div className="text-[10px] font-mono text-slate-400">PARTY B &bull; CREATOR</div>
          <div className="text-xs font-semibold text-slate-900">Verified Deliverables</div>
          <div className="inline-flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            IT Act 10A Verified
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex items-center justify-between text-xs">
        <span className="inline-flex items-center gap-1.5 text-emerald-800 font-medium">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          Milestone Release Policy
        </span>
        <span className="font-mono font-bold text-slate-900">100% Protected</span>
      </div>
    </div>
  );
}

function StackedDeckCard({
  card,
  idx,
  total,
  progress,
}: {
  card: StackCardData;
  idx: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const themeCfg = THEME_STYLES[card.theme];
  const startShrink = idx / total;
  const endShrink = Math.min(1, (idx + 1.2) / total);
  const targetScale = 1 - (total - 1 - idx) * 0.038;

  const scale = useTransform(progress, [startShrink, 1], [1, targetScale]);
  const overlayOpacity = useTransform(progress, [startShrink, endShrink], [0, idx < total - 1 ? 0.12 : 0]);

  return (
    <div
      className="lg:sticky w-full"
      style={{
        top: `${76 + idx * 18}px`,
        zIndex: 10 + idx,
      }}
    >
      <motion.div
        style={{
          scale,
          transformOrigin: 'top center',
        }}
        className={`relative rounded-2xl sm:rounded-[26px] border ${themeCfg.border} ${themeCfg.cardBg} shadow-lg overflow-hidden will-change-transform max-lg:!transform-none`}
      >
        <motion.div
          style={{ opacity: overlayOpacity }}
          className="absolute inset-0 bg-slate-900 pointer-events-none z-20"
        />

        <div
          className={`flex items-center px-4 sm:px-8 py-3 sm:py-3.5 border-b ${themeCfg.divider}`}
        >
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-3 h-3 rounded-full bg-[#FF5F57] ring-1 ring-black/10" />
            <span className="w-3 h-3 rounded-full bg-[#FEBC2E] ring-1 ring-black/10" />
            <span className="w-3 h-3 rounded-full bg-[#28C840] ring-1 ring-black/10" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 lg:gap-8 p-4 sm:p-8 lg:p-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <h3
                className={`text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight leading-[1.15] ${themeCfg.text}`}
              >
                {card.title}
              </h3>
              <p className={`text-sm sm:text-base leading-relaxed max-w-xl ${themeCfg.muted}`}>
                {card.subtitle}
              </p>
            </div>

            <ul className="space-y-2">
              {card.bullets.map((bullet) => (
                <li key={bullet} className={`flex items-start gap-2.5 text-sm ${themeCfg.text}`}>
                  <CheckCircle2 className={`w-4 h-4 mt-0.5 shrink-0 ${themeCfg.badgeText}`} />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            <div className={`flex flex-wrap items-center justify-between gap-4 pt-4 border-t ${themeCfg.divider}`}>
              <div className="flex items-center gap-6">
                {card.metrics.map((m) => (
                  <div key={m.label}>
                    <div className={`text-lg sm:text-xl font-bold font-mono ${themeCfg.text}`}>
                      {m.value}
                    </div>
                    <div className={`text-[11px] ${themeCfg.muted}`}>{m.label}</div>
                  </div>
                ))}
              </div>

              <Link
                href={card.ctaHref}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all shadow-sm ${themeCfg.accentBg} ${themeCfg.accentText}`}
              >
                {card.ctaLabel}
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <CardVisualMockup card={card} themeCfg={themeCfg} />
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function ScrollStackShowcase() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  return (
    <section
      id="growth-engines"
      className="relative bg-slate-50 border-t border-slate-200/80 pt-16 sm:pt-20 pb-20 sm:pb-28"
    >
      <div
        className="absolute inset-0 opacity-[0.35] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.18) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-14">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-purple-700 text-xs font-mono font-semibold tracking-wider uppercase">
              <Layers className="w-3.5 h-3.5 text-[#be32ff]" />
              Scroll-Stacked Architecture
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-[1.1]">
              Four Growth Engines.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B00] via-[#E11D48] to-[#7C3AED]">
                Stacked in One Flow.
              </span>
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-sm leading-relaxed">
            Scroll down to stack each layer of DhandaGrow AI &mdash; from AI creative generation to legally signed influencer deals.
          </p>
        </div>

        <div ref={containerRef} className="relative flex flex-col gap-6 sm:gap-12 lg:gap-16 pb-6 sm:pb-10">
          {STACK_CARDS.map((card, idx) => (
            <StackedDeckCard
              key={card.id}
              card={card}
              idx={idx}
              total={STACK_CARDS.length}
              progress={scrollYProgress}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
