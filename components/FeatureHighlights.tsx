'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  BarChart2,
  Bot,
  Brain,
  Calendar,
  Camera,
  FileSignature,
  Globe,
  Image as ImageIcon,
  Languages,
  MessageCircle,
  MessageSquare,
  PartyPopper,
  Percent,
  Pin,
  Presentation,
  Send,
  Shirt,
  ShoppingBag,
  Sparkles,
  Star,
  UserCircle,
  Users,
  Video,
} from 'lucide-react';

interface ToolItem {
  name: string;
  slug: string;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
}

const allFeatures: ToolItem[] = [
  // 1. Create
  {
    name: 'AI Post Maker',
    slug: 'ai-post-maker',
    icon: ImageIcon,
    colorClass: 'bg-pink-50 text-pink-600 border border-pink-100',
  },
  {
    name: 'AI Reel Maker',
    slug: 'ai-reel-maker',
    icon: Video,
    colorClass: 'bg-purple-50 text-purple-600 border border-purple-100',
  },
  {
    name: 'AI Photoshoot',
    slug: 'ai-photoshoot',
    icon: Camera,
    colorClass: 'bg-amber-50 text-amber-600 border border-amber-100',
  },
  {
    name: 'AI Presenter & Avatar',
    slug: 'ai-avatar',
    icon: UserCircle,
    colorClass: 'bg-indigo-50 text-indigo-600 border border-indigo-100',
  },
  {
    name: 'Fashion AI Studio',
    slug: 'fashion-ai',
    icon: Shirt,
    colorClass: 'bg-rose-50 text-rose-600 border border-rose-100',
  },
  {
    name: 'Google PPT',
    slug: 'google-ppt',
    icon: Presentation,
    colorClass: 'bg-amber-50 text-amber-600 border border-amber-100',
  },
  // 2. Marketing & Growth
  {
    name: 'AI Ads Maker',
    slug: 'ai-ads',
    icon: Percent,
    colorClass: 'bg-blue-50 text-blue-600 border border-blue-100',
  },
  {
    name: 'AI Marketing Agent',
    slug: 'marketing-agent',
    icon: Bot,
    colorClass: 'bg-violet-50 text-violet-600 border border-violet-100',
  },
  {
    name: 'Social Media Calendar',
    slug: 'social-calendar',
    icon: Calendar,
    colorClass: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
  },
  {
    name: 'Festival Engine',
    slug: 'festival-engine',
    icon: PartyPopper,
    colorClass: 'bg-rose-50 text-rose-600 border border-rose-100',
  },
  // 3. Influencer & Agreements
  {
    name: 'Influencer Marketplace',
    slug: 'influencer-marketplace',
    icon: Users,
    colorClass: 'bg-purple-50 text-purple-600 border border-purple-100',
  },
  {
    name: 'Agreement & Escrow',
    slug: 'agreements-escrow',
    icon: FileSignature,
    colorClass: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
  },
  // 4. Publish & Automate
  {
    name: 'Instagram DM AI',
    slug: 'instagram-dm',
    icon: MessageCircle,
    colorClass: 'bg-fuchsia-50 text-fuchsia-600 border border-fuchsia-100',
  },
  {
    name: 'WhatsApp AI',
    slug: 'whatsapp-ai',
    icon: MessageSquare,
    colorClass: 'bg-green-50 text-green-600 border border-green-100',
  },
  {
    name: 'AI Review Manager',
    slug: 'review-manager',
    icon: Star,
    colorClass: 'bg-yellow-50 text-yellow-600 border border-yellow-100',
  },
  // 5. Business & Storefront
  {
    name: 'AI Website Builder',
    slug: 'website-builder',
    icon: Globe,
    colorClass: 'bg-cyan-50 text-cyan-600 border border-cyan-100',
  },
  {
    name: 'Business Analytics',
    slug: 'analytics',
    icon: BarChart2,
    colorClass: 'bg-teal-50 text-teal-600 border border-teal-100',
  },
  {
    name: 'Leads CRM',
    slug: 'crm',
    icon: Users,
    colorClass: 'bg-sky-50 text-sky-600 border border-sky-100',
  },
  {
    name: 'Product Catalogue',
    slug: 'catalogue',
    icon: ShoppingBag,
    colorClass: 'bg-orange-50 text-orange-600 border border-orange-100',
  },
  // 6. Intelligence & Channels
  {
    name: 'AI Brand Brain',
    slug: 'brand-brain',
    icon: Brain,
    colorClass: 'bg-indigo-50 text-indigo-600 border border-indigo-100',
  },
  {
    name: 'UNI AI Assistant',
    slug: 'uni-ai',
    icon: Sparkles,
    colorClass: 'bg-purple-50 text-purple-600 border border-purple-100',
  },
  {
    name: 'Hindi & Hinglish AI',
    slug: 'indian-ai',
    icon: Languages,
    colorClass: 'bg-amber-50 text-amber-600 border border-amber-100',
  },
  {
    name: 'Pinterest AI Growth',
    slug: 'pinterest-ai',
    icon: Pin,
    colorClass: 'bg-red-50 text-red-600 border border-red-100',
  },
  {
    name: 'X (Twitter) Threads AI',
    slug: 'twitter-threads-ai',
    icon: MessageSquare,
    colorClass: 'bg-slate-100 text-slate-700 border border-slate-200',
  },
  {
    name: 'Telegram AI Broadcast',
    slug: 'telegram-ai',
    icon: Send,
    colorClass: 'bg-sky-50 text-sky-600 border border-sky-100',
  },
];

export function FeatureHighlights() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [bounds, setBounds] = useState<{ startX: number; endX: number }>({
    startX: 24,
    endX: -2400,
  });

  useEffect(() => {
    const updateBounds = () => {
      const vp = viewportRef.current;
      const tr = trackRef.current;
      if (!vp || !tr) return;
      const vpWidth = vp.clientWidth;
      const trackWidth = tr.scrollWidth;
      const startX = vpWidth >= 768 ? 48 : 16;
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

  // Slide tools cleanly Right -> Left with vertical page scroll
  const x = useTransform(scrollYProgress, [0, 1], [bounds.startX, bounds.endX]);

  return (
    <section
      ref={sectionRef}
      id="tools-slider"
      className="relative h-[200vh] sm:h-[220vh] bg-white border-b border-slate-100 z-10 w-full"
    >
      <div className="sticky top-14 sm:top-16 min-h-[270px] sm:min-h-[300px] bg-white/95 backdrop-blur-sm py-5 sm:py-7 flex flex-col justify-between overflow-hidden">
        {/* Top Row Title & Hint */}
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2 mb-3 sm:mb-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-[11px] font-bold text-indigo-700">
              <ArrowLeft className="w-3 h-3 text-[#be32ff]" />
              ALL {allFeatures.length} TOOLS
            </span>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">
              Scroll to explore tools &mdash; tap any tool to launch onboarding
            </h2>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            Right &rarr; Left Scroll Rail
          </span>
        </div>

        {/* Scroll-Driven Right-to-Left Tools Rail */}
        <div ref={viewportRef} className="relative w-full overflow-hidden py-2">
          {/* Edge gradient fade masks */}
          <div className="absolute left-0 top-0 bottom-0 w-6 sm:w-12 lg:w-20 bg-gradient-to-r from-white via-white/80 to-transparent z-20 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-6 sm:w-12 lg:w-20 bg-gradient-to-l from-white via-white/80 to-transparent z-20 pointer-events-none" />

          <motion.div
            ref={trackRef}
            style={{ x }}
            className="flex items-center gap-3 sm:gap-4 lg:gap-5 px-4 sm:px-6 w-max will-change-transform"
          >
            {allFeatures.map((feature) => {
              const IconComponent = feature.icon;
              return (
                <Link
                  key={feature.slug}
                  href={`/onboarding?tool=${encodeURIComponent(feature.slug)}`}
                  className="relative flex flex-col justify-between w-[142px] sm:w-[174px] md:w-[190px] lg:w-[202px] h-[120px] sm:h-[132px] md:h-[140px] bg-white rounded-[18px] sm:rounded-[20px] border border-slate-200/90 shadow-[0_2px_12px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_rgba(50,19,103,0.10)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 px-3 py-3 sm:px-3.5 sm:py-3.5 shrink-0 select-none group cursor-pointer"
                >
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-indigo-600 transition-colors absolute top-2.5 right-2.5" />

                  {/* Top Logo / Icon Area */}
                  <div className="flex-1 flex items-center justify-center">
                    <div
                      className={`w-10 h-10 sm:w-11 sm:h-11 rounded-[12px] sm:rounded-[14px] ${feature.colorClass} flex items-center justify-center transition-transform duration-300 group-hover:scale-110 shadow-xs`}
                    >
                      <IconComponent className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Divider Line */}
                  <div className="w-full h-px bg-slate-100 group-hover:bg-slate-200 transition-colors my-1.5" />

                  {/* Bottom Title Area */}
                  <div className="text-center px-1">
                    <span className="text-[11px] sm:text-[12px] md:text-[13px] font-bold text-slate-800 group-hover:text-indigo-600 transition-colors tracking-tight line-clamp-1 block">
                      {feature.name}
                    </span>
                  </div>
                </Link>
              );
            })}
          </motion.div>
        </div>

        {/* Scroll Progress Strip */}
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 mt-3">
          <div className="h-1 w-full rounded-full bg-slate-100 overflow-hidden">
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
