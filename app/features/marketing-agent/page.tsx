'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { FeatureExpansionSections } from '@/components/FeatureExpansionSections';
import { FeatureShowcaseSection } from '@/components/FeatureShowcaseSection';
import { 
  Bot, Sparkles, TrendingUp, Target, ArrowRight, CheckCircle2, 
  Zap, MessageSquare, LineChart, BarChart3, ShoppingBag, ShieldCheck, 
  Layers, ChevronDown, Flame, Store, Check, Copy, Clock, Play,
  Calendar, Eye, ChevronRight, Activity, DollarSign, Award, Users
} from 'lucide-react';

interface IndustryPlaybook {
  id: string;
  tabLabel: string;
  badge: string;
  businessName: string;
  businessType: string;
  userPrompt: string;
  budget: string;
  timeline: string;
  projectedRoas: string;
  projectedRevenue: string;
  image: string;
  strategySummary: string;
  milestones: {
    day: string;
    action: string;
    status: 'completed' | 'active' | 'scheduled';
    channel: string;
  }[];
  generatedAssets: {
    title: string;
    format: string;
    description: string;
  }[];
}

const playbooks: IndustryPlaybook[] = [
  {
    id: 'ethnic-fashion',
    tabLabel: '👗 Ethnic & Jewellery D2C',
    badge: 'Festive & Wedding Season Growth',
    businessName: 'Virasat Sarees & Jewellery',
    businessType: 'Handloom Sarees & Kundan Chokers (Jaipur)',
    userPrompt: 'Diwali & Wedding season aa raha hai. Humara Jaipur me showroom hai aur pan-India shipping hai. ₹30,000 budget mein complete campaign plan, reels aur Meta ads setup karo jisse minimum 4x ROAS aaye.',
    budget: '₹30,000',
    timeline: '21 Days Campaign',
    projectedRoas: '5.2x ROAS',
    projectedRevenue: '₹1,56,000',
    image: '/images/product-banarasi-saree.jpg',
    strategySummary: '3-Phase Hyper-Local & Pan-India strategy: Phase 1 teaser reels with festive hooks, Phase 2 Click-to-Social Meta Ads for high-ticket Kundan sets, Phase 3 COD & BOGO offers with urgent countdown.',
    milestones: [
      { day: 'Day 1-3', action: 'Competitor audit in Meta Ad Library & trending festive audio mapping', status: 'completed', channel: 'Market AI' },
      { day: 'Day 4-7', action: 'Publish 6 AI-generated Reels on Royal Banarasi Sarees & bridal looks', status: 'completed', channel: 'Instagram' },
      { day: 'Day 8-15', action: 'Launch Meta Advantage+ Ad Campaign with ₹1,200/day budget', status: 'active', channel: 'Meta Ads' },
      { day: 'Day 16-21', action: 'Automated Social broadcast to past 2,400 customers with BOGO link', status: 'scheduled', channel: 'Social AI' }
    ],
    generatedAssets: [
      { title: 'Royal Banarasi Silk Saree Ad', format: '4:5 Feed Ad', description: 'Headline: Flat 60% OFF Festive Dhamaka with COD & Free Shipping' },
      { title: 'Bridal Kundan Choker Video Reel', format: '9:16 Instagram Reel', description: 'Hinglish audio voiceover explaining 22K gold-plated craftsmanship' },
      { title: 'VIP Customer Social Blast', format: 'Rich Media Message', description: 'Pre-filled message: Namaste! Claim exclusive ₹500 festive voucher' }
    ]
  },
  {
    id: 'ayurveda-beauty',
    tabLabel: '🌿 Ayurvedic & Personal Care',
    badge: 'High Repeat & D2C Subscriptions',
    businessName: 'Kesh & Kanti Botanicals',
    businessType: 'Kumkumadi Oils & Herbal Skincare (Haridwar)',
    userPrompt: 'Humne Kashmiri Kesar serum launch kiya hai. Dark spots aur anti-aging target market hai. Tier-1 aur Tier-2 cities me female buyers ke liye high-converting problem-solution campaign run karni hai.',
    budget: '₹25,000',
    timeline: '30 Days Evergreen',
    projectedRoas: '4.7x ROAS',
    projectedRevenue: '₹1,17,500',
    image: '/images/product-saffron-serum.jpg',
    strategySummary: 'Educational Problem-Solution Funnel: Before/After user journeys, dermatologist-vetted hooks, authentic Hinglish reviews, and Buy 1 Get 1 Free festive incentives driving immediate pre-paid orders.',
    milestones: [
      { day: 'Day 1-5', action: 'Create 8 Before-After aesthetic video reels with natural lighting', status: 'completed', channel: 'AI Reel Maker' },
      { day: 'Day 6-14', action: 'Test 4 ad hook variations (Kashmiri Kesar purity vs Chemical serums)', status: 'active', channel: 'Meta Ads' },
      { day: 'Day 15-22', action: 'Scale winning creative (BOGO angle) with automated budget scaling', status: 'scheduled', channel: 'Ad Scaler' },
      { day: 'Day 23-30', action: 'Automated 7-day post-delivery Social check-in for 5-star Google reviews', status: 'scheduled', channel: 'Review AI' }
    ],
    generatedAssets: [
      { title: '7-Day Glow Challenge Creative', format: 'Carousel Post', description: 'Step-by-step Ayurvedic routine showcasing Kumkumadi saffron oil' },
      { title: 'BOGO Festive Meta Ad', format: 'Feed Creative', description: 'Kashmiri Kesar Radiance in 7 Days Guaranteed · Flat 50% OFF' },
      { title: 'Skin Consultation Chatbot Hook', format: 'DM AI Flow', description: 'AI asks 3 skin questions and auto-recommends exact serum combo' }
    ]
  },
  {
    id: 'local-retail',
    tabLabel: '🏬 Local Retail & Restaurant',
    badge: 'Hyperlocal Foot Traffic & Social Orders',
    businessName: 'Royal Taste Sweets & Cafe',
    businessType: 'Artisanal Sweets, Dry Fruits & Bakery (Delhi NCR)',
    userPrompt: 'Weekend me restaurant aur sweet shop me foot traffic badhana hai. Diwali gifting boxes aur fresh snacks ka local 6km radius mein aggressive promotion chahiye.',
    budget: '₹15,000',
    timeline: '10 Days Hyperlocal',
    projectedRoas: '6.1x Local ROI',
    projectedRevenue: '₹91,500',
    image: '/images/food-feast-banner.jpg',
    strategySummary: 'Pin-code specific Meta Ads targeting sweet lovers & corporate gifters within 6 km. Instant Social menu delivery with 15% first-order discount code to capture repeat local customers.',
    milestones: [
      { day: 'Day 1-2', action: 'Map local competition and setup Geo-fenced radius targeting (6 km)', status: 'completed', channel: 'Meta Ads' },
      { day: 'Day 3-5', action: 'Generate 5 mouthwatering video posts featuring festive packaging & sweets', status: 'completed', channel: 'AI Post Maker' },
      { day: 'Day 6-8', action: 'Launch Click-to-Social campaign for instant gift box bookings', status: 'active', channel: 'Social AI' },
      { day: 'Day 9-10', action: 'Send Friday evening alert to all local leads with weekend tasting invite', status: 'scheduled', channel: 'CRM Engine' }
    ],
    generatedAssets: [
      { title: 'Festive Luxury Mithai Box Ad', format: 'Instagram Story Ad', description: 'Pure desi ghee sweets in royal packaging · Order on Social Media for same-day delivery' },
      { title: 'Weekend Family Feast Reel', format: '9:16 Video Reel', description: 'Crisp visuals of hot samosas & kaju katli with trending festive background sound' },
      { title: 'Corporate Bulk Gifting Catalog', format: 'Social PDF Brochure', description: 'Custom corporate branding on dry fruit hampers with tier-based discounts' }
    ]
  },
  {
    id: 'footwear-accessories',
    tabLabel: '👞 Footwear & Luxury Goods',
    badge: 'High Average Order Value',
    businessName: 'Rivaaz Handcrafted Mojaris',
    businessType: 'Handmade Velvet Mojaris & Leather Footwear (Jodhpur)',
    userPrompt: 'Hum premium embroidered velvet mojaris banate hain. Wedding guest aur groom market ko capture karna hai. Return rate kam rakhne ke liye size guide assistant aur COD rules lagao.',
    budget: '₹22,000',
    timeline: '25 Days Campaign',
    projectedRoas: '4.9x ROAS',
    projectedRevenue: '₹1,07,800',
    image: '/images/product-velvet-mojaris.jpg',
    strategySummary: 'Anti-Shoe-Bite Comfort Angle: Highlight hand-stitched memory foam cushioning and authentic Jaipur velvet craftsmanship. Pre-qualify sizes via Instagram DM AI before confirming COD.',
    milestones: [
      { day: 'Day 1-4', action: 'Identify trending wedding sherwani shades and create matching footwear ads', status: 'completed', channel: 'Catalogue AI' },
      { day: 'Day 5-12', action: 'Run A/B test on "Triple-Cushion Comfort" vs "Royal Heritage Aesthetic" angles', status: 'active', channel: 'Meta Ads' },
      { day: 'Day 13-18', action: 'Scale top-converting angle with lookalike audiences of past footwear buyers', status: 'scheduled', channel: 'Growth AI' },
      { day: 'Day 19-25', action: 'Automate size verification on Social Media before order dispatch to cut returns by 40%', status: 'scheduled', channel: 'CRM AI' }
    ],
    generatedAssets: [
      { title: 'Royal Mojari Wedding Reel', format: 'Reel Video', description: 'Step in royal comfort: triple-padded velvet mojaris that never bite your feet' },
      { title: 'Sherwani Matching Carousel', format: 'Product Ad', description: 'Which color matches your kurta? Navy, Emerald Green, or Maroon Zardozi?' },
      { title: 'Smart Size Advisor DM Bot', format: 'Instagram DM Bot', description: 'Calculates exact Indian foot length and suggests true size instantly' }
    ]
  }
];

const capabilities = [
  {
    icon: Target,
    title: 'Autonomous Goal Setting & KPI Roadmaps',
    description: 'Tell the agent your revenue target, festive deadline, or lead goals. It creates a structured day-by-day roadmap with realistic budgets, target ROAS, and expected conversions.',
    tag: 'Strategic Brain'
  },
  {
    icon: Sparkles,
    title: 'End-to-End Creative Generation',
    description: 'Doesn’t just give advice—it produces the actual assets. Generates Instagram Reels, Meta ad banners, festive Social greetings, and high-converting Hinglish captions.',
    tag: 'Creative Studio'
  },
  {
    icon: Zap,
    title: 'Self-Optimizing Meta & Google Campaigns',
    description: 'Monitors real-time ad performance 24/7. Automatically pauses low-CTR ad sets, shifts daily budget to top-performing creatives, and defends your return on ad spend (ROAS).',
    tag: 'Ad Engine'
  },
  {
    icon: MessageSquare,
    title: 'Hinglish & Regional Tone Calibration',
    description: 'Understands cultural nuances of Diwali, Eid, Rakhi, and wedding seasons. Speaks authentic Hinglish, Hindi, or clean English that clicks instantly with Bharat shoppers.',
    tag: 'Cultural NLP'
  },
  {
    icon: ShoppingBag,
    title: 'Synced with Brand Brain & Smart Catalogue',
    description: 'Instantly accesses your uploaded products, pricing, discount thresholds, and brand colors. Never proposes a discount higher than your pre-approved profit margins.',
    tag: 'Neural Memory'
  },
  {
    icon: LineChart,
    title: 'Closed-Loop Leads CRM & Social Sync',
    description: 'Routes every ad lead straight to your Social sales team and Leads CRM. Pre-fills order details and follow-up reminders to ensure zero lost sales.',
    tag: 'Conversion Funnel'
  }
];

const faqs = [
  {
    q: 'How is DhandaGrow AI Marketing Agent different from generic tools like ChatGPT?',
    a: 'ChatGPT only generates text when you prompt it. DhandaGrow AI Marketing Agent is an autonomous execution system specifically built for Indian business owners. It knows your products, your Brand Brain DNA, connects directly to Meta Ads & Social, generates complete multi-channel campaigns with real imagery, schedules the posts, and optimizes your ad spend daily without requiring manual supervision.'
  },
  {
    q: 'Do I need prior marketing or technical knowledge to use this agent?',
    a: 'Not at all! You talk to the AI in simple Hinglish or English just like you would talk to a human marketing consultant (e.g., "Mera banarasi saree ka showroom hai, Diwali sale ke liye campaign banao"). The AI handles audience targeting, copywriting, graphic generation, and ad setup automatically.'
  },
  {
    q: 'Does the AI Agent spend ad budget without my permission?',
    a: 'Never. You always retain complete control. The AI Agent prepares the comprehensive campaign strategy, creative assets, and budget allocation plan for your review. It only deploys or launches campaigns after you click "Approve". Once active, it operates strictly within your pre-set daily budget limits.'
  },
  {
    q: 'Can the agent handle Indian festivals and seasonal sales?',
    a: 'Yes! The agent is natively integrated with our 100+ Indian Festival Engine. It proactively reminds you 15 to 20 days before festivals like Diwali, Karwa Chauth, Eid, Navratri, Holi, and wedding muhurats, preparing early-bird buzz, flash sales, and Social broadcasts in advance.'
  },
  {
    q: 'How does it connect with my other DhandaGrow features?',
    a: 'It acts as the central conductor. When creating video campaigns, it calls the AI Reel Maker. When generating product banners, it pulls from your Smart Catalogue and AI Fashion Photoshoot. All incoming customer inquiries are automatically synced to your Leads CRM and Instagram DM AI.'
  }
];

export default function MarketingAgentPage() {
  const [activePlaybook, setActivePlaybook] = useState<IndustryPlaybook>(playbooks[0]);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const handleCopyPrompt = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(activePlaybook.userPrompt);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = activePlaybook.userPrompt;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      // Clipboard access denied or unavailable
    }
  };

  return (
    <main className="min-h-screen overflow-x-clip bg-white dark:bg-[#070B14] text-slate-900 dark:text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      <Navbar />

      {/* 1. Hero Section - Shifted Up with Balanced Padding */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative pt-24 sm:pt-28 lg:pt-28 pb-12 lg:pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden"
      >
        {/* Glow ambient background lights */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[750px] h-[550px] bg-gradient-to-tr from-indigo-600/25 via-purple-600/20 to-blue-500/20 blur-[150px] rounded-full pointer-events-none -z-10" />
        <div className="absolute top-1/3 right-10 w-[450px] h-[450px] bg-cyan-500/15 blur-[130px] rounded-full pointer-events-none -z-10" />

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Text & CTAs */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left min-w-0"
          >
            {/* Eyebrow badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 mb-4 backdrop-blur-md shadow-sm dark:shadow-[0_0_20px_rgba(99,102,241,0.25)] max-w-full">
              <Bot className="w-4 h-4 text-indigo-600 dark:text-indigo-400 animate-pulse shrink-0" />
              <span className="text-xs font-bold uppercase tracking-wider">
                DhandaGrow AI • Autonomous AI CMO
              </span>
              <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-indigo-500 dark:bg-indigo-400" />
              <span className="hidden sm:inline-block text-[11px] text-indigo-600/80 dark:text-indigo-200/80 font-medium">
                24/7 Digital Marketing Team
              </span>
            </div>

            <h1 className="text-2xl min-[375px]:text-[28px] sm:text-4xl lg:text-[42px] font-semibold tracking-tight leading-[1.15] text-slate-900 dark:text-white mb-4">
              Meet Your 24/7 AI CMO. <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 dark:from-indigo-400 dark:via-purple-300 dark:to-cyan-400 font-medium">
                Marketing Strategies That Execute Themselves.
              </span>
            </h1>

            <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300/90 leading-relaxed mb-5 max-w-xl font-normal">
              Never hire expensive agencies or struggle with complex ad dashboards again. Tell DhandaGrow AI your business goals in simple Hinglish—it audits competitors, builds 30-day multi-channel campaigns, generates Reels &amp; Meta ads, and continuously optimizes for maximum ROAS.
            </p>

            {/* Core Feature Badges */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 mb-6">
              <motion.span
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.15 }}
                whileHover={{ y: -3 }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 text-xs font-bold text-indigo-700 dark:text-indigo-300"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> 30-Day Growth Roadmap
              </motion.span>
              <motion.span
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.23 }}
                whileHover={{ y: -3 }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 dark:bg-purple-500/10 border border-purple-200 dark:border-purple-500/20 text-xs font-bold text-purple-700 dark:text-purple-300"
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" /> Auto-Generated Reels &amp; Ads
              </motion.span>
              <motion.span
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.31 }}
                whileHover={{ y: -3 }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-xs font-bold text-emerald-700 dark:text-emerald-300"
              >
                <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Avg. 4.8x ROAS Multiplier
              </motion.span>
              <motion.span
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.39 }}
                whileHover={{ y: -3 }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-200 dark:border-cyan-500/20 text-xs font-bold text-cyan-700 dark:text-cyan-300"
              >
                <MessageSquare className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" /> Native Direct Lead Funnel
              </motion.span>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 w-full sm:w-auto">
              <Button
                size="lg"
                className="w-full sm:w-auto h-12 px-6 text-sm sm:text-base rounded-full bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold shadow-[0_0_30px_rgba(99,102,241,0.4)] transition-all hover:scale-105 border-0"
                asChild
              >
                <Link href="/login/user">
                  <Bot className="w-4 h-4 mr-2" /> Hire Your AI CMO Free
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto h-12 px-6 text-sm sm:text-base rounded-full border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/80 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 backdrop-blur-md"
                onClick={() => {
                  const el = document.getElementById('interactive-simulator');
                  if (!el) return;
                  const lenis = (window as unknown as {
                    __lenis?: { scrollTo: (target: HTMLElement, options?: { offset?: number; duration?: number }) => void };
                  }).__lenis;
                  if (lenis?.scrollTo) {
                    lenis.scrollTo(el, { offset: -85, duration: 1.0 });
                  } else {
                    el.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              >
                <Play className="w-4 h-4 mr-2 text-indigo-600 dark:text-indigo-400" /> Test Live Campaign Playbook
              </Button>
            </div>
          </motion.div>

          {/* Right Column: CMO Dashboard Hero Image */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0, y: [0, -7, 0] }}
            transition={{
              opacity: { duration: 0.6 },
              x: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
              y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="lg:col-span-6 relative min-w-0"
          >
            <div className="relative group flex items-center justify-center">
              <img
                src="/images/ai-marketing-cmo.jpg"
                alt="DhandaGrow AI CMO Dashboard showing 4.8x ROAS and 30-Day Roadmap"
                className="w-full h-auto object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-[1.02] select-none dark:hidden"
              />
              <img
                src="/images/ai-marketing-cmo-dark.jpg"
                alt="DhandaGrow AI CMO Dashboard showing 4.8x ROAS and 30-Day Roadmap"
                className="hidden dark:block w-full h-auto object-contain rounded-2xl transition-transform duration-500 group-hover:scale-[1.02] select-none"
              />
            </div>
          </motion.div>
        </div>

        {/* Metrics Pill Grid */}
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-5xl mx-auto rounded-2xl bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 p-3 backdrop-blur-xl">
            {[
              { value: '24/7', label: 'Autonomous Execution', color: 'text-indigo-600 dark:text-indigo-400' },
              { value: '4.8x+', label: 'Average Meta ROAS', color: 'text-emerald-600 dark:text-emerald-400' },
              { value: '100+', label: 'Indian Festivals Tracked', color: 'text-purple-600 dark:text-purple-400' },
              { value: '0', label: 'Agency Fees Needed', color: 'text-cyan-600 dark:text-cyan-400' },
            ].map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 18, scale: 0.94 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -5, scale: 1.04, rotateX: 4, rotateY: -4 }}
                style={{ transformPerspective: 900 }}
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-200 dark:border-slate-800/70 hover:border-indigo-400/60 bg-white dark:bg-white/[0.02] hover:bg-slate-50 dark:hover:bg-white/[0.05] hover:shadow-[0_14px_35px_-8px_rgba(99,102,241,0.3)] transition-all cursor-default"
              >
                <span className={`text-xl sm:text-2xl md:text-3xl font-semibold ${stat.color} tracking-tight`}>
                  {stat.value}
                </span>
                <span className="text-xs text-slate-600 dark:text-slate-400 font-medium mt-1">
                  {stat.label}
                </span>
              </motion.div>
            ))}
        </div>

        {/* Hero Visual Mockup: AI Marketing Command Cockpit */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mt-14 max-w-6xl mx-auto relative"
        >
          <div className="relative rounded-3xl border border-indigo-200 dark:border-indigo-500/30 bg-gradient-to-b from-slate-50 to-white dark:from-slate-900/90 dark:to-[#0A0F1D]/90 p-4 sm:p-6 shadow-xl dark:shadow-[0_20px_70px_rgba(79,70,229,0.25)] backdrop-blur-2xl overflow-hidden">
            
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                </div>
                <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1" />
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span className="text-xs font-bold text-slate-900 dark:text-white tracking-wide">DhandaGrow CMO Cockpit v3.4</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-ping" /> Active Campaign Live
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700/50">
                  <Activity className="w-3 h-3 text-indigo-600 dark:text-indigo-400" /> 14 Days Remaining
                </span>
              </div>
            </div>

            {/* Split Screen Content */}
            <div className="grid lg:grid-cols-12 gap-6 items-center">
              
              {/* Left Column: Conversational AI Command Agent */}
              <div className="lg:col-span-6 flex flex-col gap-4">
                <div className="rounded-2xl bg-white dark:bg-[#060A14] border border-slate-200 dark:border-slate-800/90 p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Merchant Voice Prompt</span>
                    <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">Hinglish Audio Recognized</span>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-3.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    <p className="font-medium text-indigo-900 dark:text-indigo-200">
                      &quot;Mera Jaipur me Royal Ethnic & Saree business hai. Diwali sale ke liye ₹25,000 budget mein complete 30-day marketing blueprint, 10 reels aur Meta Click-to-Social ads ready kardo.&quot;
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-500/20 p-4 flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                    <Bot className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>AI CMO Autonomous Analysis & Action Plan:</span>
                  </div>

                  <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    <motion.div
                      initial={{ opacity: 0, x: -12 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{ duration: 0.35, delay: 0 * 0.08 }}
                      whileHover={{ y: -2 }}
                      className="flex items-start gap-2.5 p-2 rounded-lg bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-white">Audited 14 Competitors in Rajasthan & Delhi:</span>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">Identified high-performing hooks: &apos;Pure Handloom Banarasi at Factory Prices&apos; & &apos;Free Matching Jewellery with Bridal Lehengas&apos;.</p>
                      </div>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, x: -12 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{ duration: 0.35, delay: 1 * 0.08 }}
                      whileHover={{ y: -2 }}
                      className="flex items-start gap-2.5 p-2 rounded-lg bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-white">Created 3-Phase Campaign Funnel:</span>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">Phase 1: Brand Awareness Reels (₹6K) → Phase 2: Click-to-Social Ads (₹14K) → Phase 3: Last-Chance Retargeting (₹5K).</p>
                      </div>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, x: -12 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{ duration: 0.35, delay: 2 * 0.08 }}
                      whileHover={{ y: -2 }}
                      className="flex items-start gap-2.5 p-2 rounded-lg bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80"
                    >
                      <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-white">Generated 10 Reels + 6 Meta Banners:</span>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">Assets ready in Brand Brain with official logo, exact hex colors, and pre-tested festive audio.</p>
                      </div>
                    </motion.div>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-indigo-100/80 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-500/30">
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase tracking-wider text-indigo-700 dark:text-indigo-300 font-bold">Projected Outcome</span>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">₹1,32,000 Revenue (5.28x ROAS)</p>
                    </div>
                    <Button size="sm" className="h-8 text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg border-0 shadow-sm shrink-0" asChild>
                      <Link href="/login/user">Deploy Campaign</Link>
                    </Button>
                  </div>
                </div>
              </div>

              {/* Right Column: CMO Dashboard Visual */}
              <div className="lg:col-span-6 relative">
                <div className="relative rounded-2xl overflow-hidden border border-indigo-200/80 dark:border-indigo-500/30 shadow-2xl dark:shadow-[0_20px_60px_-15px_rgba(79,70,229,0.35)] bg-[#0b0e17] group">
                  <Image
                    src="/images/ai-marketing-workspace.jpg"
                    alt="DhandaGrow AI Marketing Workspace and Campaign Cockpit"
                    width={720}
                    height={460}
                    className="w-full h-[300px] sm:h-[340px] object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                </div>
              </div>

            </div>
          </div>
        </motion.div>
      </motion.section>

      {/* 2. Interactive Industry Playbooks (Simulator) */}
      <motion.section
        id="interactive-simulator"
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-20 lg:py-24 bg-slate-50 dark:bg-[#050811] border-y border-slate-200 dark:border-slate-800/80 relative"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Interactive Playbook Simulator
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-[36px] font-semibold text-slate-900 dark:text-white tracking-tight leading-tight">
              See How Your AI CMO Solves Real Indian Business Challenges
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300 text-sm sm:text-base">
              Select your business vertical to explore how the agent designs, generates, and deploys hyper-targeted marketing campaigns.
            </p>
          </motion.div>

          {/* Industry Selection Tabs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-12"
          >
            {playbooks.map((p) => {
              const isSelected = activePlaybook.id === p.id;
              return (
                <motion.button
                  key={p.id}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setActivePlaybook(p)}
                  className={`px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all flex items-center gap-2 border cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-indigo-400/50 shadow-[0_0_20px_rgba(99,102,241,0.35)] scale-105'
                      : 'bg-white dark:bg-slate-900/80 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <span>{p.tabLabel}</span>
                </motion.button>
              );
            })}
          </motion.div>

          {/* Active Playbook Detailed Display */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-6 sm:p-8 backdrop-blur-xl shadow-sm dark:shadow-none">
            <AnimatePresence mode="wait">
            <motion.div
              key={activePlaybook.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="grid lg:grid-cols-12 gap-8 items-start"
            >
              
              {/* Left Details: Merchant Brief & Strategy */}
              <div className="lg:col-span-7 flex flex-col gap-6">
                
                {/* Header card */}
                <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">{activePlaybook.badge}</span>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">{activePlaybook.businessName}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{activePlaybook.businessType}</p>
                  </div>

                  <div className="w-full sm:w-auto flex flex-wrap items-center justify-between sm:justify-end gap-3 sm:gap-4 text-left sm:text-right pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200 dark:border-slate-800/80">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Budget</span>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{activePlaybook.budget}</p>
                    </div>
                    <div className="hidden sm:block w-px h-8 bg-slate-200 dark:bg-slate-800" />
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Target ROAS</span>
                      <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{activePlaybook.projectedRoas}</p>
                    </div>
                    <div className="hidden sm:block w-px h-8 bg-slate-200 dark:bg-slate-800" />
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Expected Sales</span>
                      <p className="text-sm font-bold text-purple-600 dark:text-purple-300">{activePlaybook.projectedRevenue}</p>
                    </div>
                  </div>
                </div>

                {/* Prompt & AI Strategy */}
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#060913] border border-slate-200 dark:border-slate-800/90">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Merchant Input
                      </span>
                      <button 
                        onClick={handleCopyPrompt}
                        className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 flex items-center gap-1 font-semibold"
                      >
                        {copiedPrompt ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedPrompt ? 'Copied' : 'Copy Prompt'}
                      </button>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-200 italic leading-relaxed">
                      &quot;{activePlaybook.userPrompt}&quot;
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-500/20">
                    <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                      <Bot className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> AI CMO Strategy Blueprint
                    </span>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {activePlaybook.strategySummary}
                    </p>
                  </div>
                </div>

                {/* Milestones Timeline */}
                <div>
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> 4-Phase Execution Timeline
                  </h4>
                  <div className="space-y-2">
                    {activePlaybook.milestones.map((m, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: idx * 0.08 }}
                        whileHover={{ y: -3, x: 4 }}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/40 hover:shadow-md transition-all duration-200 text-xs cursor-pointer group"
                      >
                        <div className="flex items-start sm:items-center gap-3 min-w-0">
                          <span className="px-2.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-bold text-[11px] border border-indigo-200 dark:border-indigo-500/20 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-500/20 transition-colors whitespace-nowrap shrink-0">
                            {m.day}
                          </span>
                          <span className="text-slate-700 dark:text-slate-200 font-medium group-hover:text-slate-900 dark:group-hover:text-white transition-colors">{m.action}</span>
                        </div>
                        <div className="flex items-center justify-end gap-2 shrink-0">
                          <span className="text-[10px] text-slate-600 dark:text-slate-400 font-semibold uppercase bg-slate-200/70 dark:bg-slate-800 px-2 py-0.5 rounded whitespace-nowrap">
                            {m.channel}
                          </span>
                          {m.status === 'completed' && <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                          {m.status === 'active' && <span className="w-2 h-2 rounded-full bg-amber-500 dark:bg-amber-400 animate-pulse shrink-0" />}
                          {m.status === 'scheduled' && <span className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-600 shrink-0" />}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Right Column: Visual Campaign Asset & Generated Deliverables */}
              <div className="lg:col-span-5 flex flex-col gap-5">
                <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700/80 shadow-2xl bg-black">
                  <Image 
                    src={activePlaybook.image} 
                    alt={activePlaybook.businessName}
                    width={500} 
                    height={380}
                    className="w-full h-[260px] sm:h-[270px] object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

                  <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/70 border border-white/20 backdrop-blur-md text-[11px] font-bold text-white flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" /> Auto-Generated Creative
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 p-3 rounded-xl bg-slate-900/90 border border-slate-800 backdrop-blur-md">
                    <span className="text-[10px] uppercase font-bold text-indigo-400">Featured Campaign Focus</span>
                    <h5 className="text-sm font-bold text-white truncate">{activePlaybook.generatedAssets[0].title}</h5>
                    <p className="text-xs text-slate-300 mt-0.5 line-clamp-2">{activePlaybook.generatedAssets[0].description}</p>
                  </div>
                </div>

                {/* Additional Generated Assets */}
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-4">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-3">
                    Auto-Crafted Campaign Assets:
                  </h4>
                  <div className="space-y-2.5">
                    {activePlaybook.generatedAssets.map((asset, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.08 }}
                        whileHover={{ y: -4 }}
                        className="p-3 rounded-xl bg-white dark:bg-[#070B14] hover:bg-slate-50 dark:hover:bg-slate-950 border border-slate-200 dark:border-slate-800/80 hover:border-indigo-500/40 hover:shadow-lg hover:shadow-indigo-500/10 transition-all duration-200 flex items-start justify-between gap-3 text-xs cursor-pointer group"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors">{asset.title}</span>
                            <span className="text-[10px] text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-500/20 font-bold whitespace-nowrap">
                              {asset.format}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">{asset.description}</p>
                        </div>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1 group-hover:scale-110 transition-transform" />
                      </motion.div>
                    ))}
                  </div>
                </div>

                <Button className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 border-0 flex items-center justify-center gap-2" asChild>
                  <Link href="/login/user">
                    Launch This Playbook in DhandaGrow <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>
              </div>

            </motion.div>
            </AnimatePresence>
          </div>

        </div>
      </motion.section>

      {/* 3. Deep Capabilities Grid */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-20 lg:py-28 bg-white dark:bg-[#070B14] relative"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-center max-w-3xl mx-auto mb-14"
          >
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
              Complete Marketing Automation
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-[36px] font-semibold text-slate-900 dark:text-white tracking-tight mt-3 leading-tight">
              Everything An Agency Does. Faster, Smarter, and 24/7.
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400 text-sm sm:text-base">
              Built specifically for Indian manufacturers, D2C brands, and retail shops looking to grow their sales without burning money on guesswork.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {capabilities.map((cap, i) => {
              const Icon = cap.icon;
              const themes = [
                {
                  cardHover: 'hover:border-indigo-500/40 hover:shadow-indigo-500/10',
                  topBar: 'from-indigo-400 via-violet-500 to-purple-500',
                  glow: 'bg-indigo-500/10 dark:bg-indigo-500/20',
                  iconWrap: 'bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/25 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-500/20',
                  badgeClass: 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/25',
                  titleHover: 'group-hover:text-indigo-600 dark:group-hover:text-indigo-300',
                },
                {
                  cardHover: 'hover:border-purple-500/40 hover:shadow-purple-500/10',
                  topBar: 'from-purple-400 via-fuchsia-500 to-pink-500',
                  glow: 'bg-purple-500/10 dark:bg-purple-500/20',
                  iconWrap: 'bg-purple-50 dark:bg-purple-500/10 border-purple-200 dark:border-purple-500/25 text-purple-600 dark:text-purple-400 group-hover:bg-purple-100 dark:group-hover:bg-purple-500/20',
                  badgeClass: 'bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-500/25',
                  titleHover: 'group-hover:text-purple-600 dark:group-hover:text-purple-300',
                },
                {
                  cardHover: 'hover:border-amber-500/40 hover:shadow-amber-500/10',
                  topBar: 'from-amber-400 via-orange-500 to-yellow-500',
                  glow: 'bg-amber-500/10 dark:bg-amber-500/20',
                  iconWrap: 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/25 text-amber-600 dark:text-amber-400 group-hover:bg-amber-100 dark:group-hover:bg-amber-500/20',
                  badgeClass: 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/25',
                  titleHover: 'group-hover:text-amber-600 dark:group-hover:text-amber-300',
                },
                {
                  cardHover: 'hover:border-cyan-500/40 hover:shadow-cyan-500/10',
                  topBar: 'from-cyan-400 via-sky-500 to-blue-500',
                  glow: 'bg-cyan-500/10 dark:bg-cyan-500/20',
                  iconWrap: 'bg-cyan-50 dark:bg-cyan-500/10 border-cyan-200 dark:border-cyan-500/25 text-cyan-600 dark:text-cyan-400 group-hover:bg-cyan-100 dark:group-hover:bg-cyan-500/20',
                  badgeClass: 'bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-500/25',
                  titleHover: 'group-hover:text-cyan-600 dark:group-hover:text-cyan-300',
                },
                {
                  cardHover: 'hover:border-emerald-500/40 hover:shadow-emerald-500/10',
                  topBar: 'from-emerald-400 via-teal-500 to-emerald-500',
                  glow: 'bg-emerald-500/10 dark:bg-emerald-500/20',
                  iconWrap: 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/25 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-500/20',
                  badgeClass: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/25',
                  titleHover: 'group-hover:text-emerald-600 dark:group-hover:text-emerald-300',
                },
                {
                  cardHover: 'hover:border-blue-500/40 hover:shadow-blue-500/10',
                  topBar: 'from-blue-400 via-indigo-500 to-cyan-500',
                  glow: 'bg-blue-500/10 dark:bg-blue-500/20',
                  iconWrap: 'bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/25 text-blue-600 dark:text-blue-400 group-hover:bg-blue-100 dark:group-hover:bg-blue-500/20',
                  badgeClass: 'bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-500/25',
                  titleHover: 'group-hover:text-blue-600 dark:group-hover:text-blue-300',
                },
              ];
              const theme = themes[i % themes.length];
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.45, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -5 }}
                  className={`group relative overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-gradient-to-br dark:from-[#171d31] dark:via-[#121726] dark:to-[#0d111d] p-6 sm:p-8 shadow-sm dark:shadow-lg hover:shadow-xl dark:hover:shadow-2xl transition-all duration-300 ease-out cursor-pointer ${theme.cardHover}`}
                >
                  <div className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${theme.topBar} opacity-55 group-hover:opacity-100 transition-opacity duration-300`} />
                  <div className={`absolute -top-12 -right-12 w-36 h-36 rounded-full blur-3xl opacity-35 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none ${theme.glow}`} />
                  <div className="relative z-10">
                    <div className="flex items-start justify-between gap-3 mb-5">
                      <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 shadow-sm group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300 ease-out ${theme.iconWrap}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium border ${theme.badgeClass}`}>
                        {cap.tag}
                      </span>
                    </div>

                    <h3 className={`text-base sm:text-lg font-semibold text-slate-900 dark:text-white mb-2.5 transition-colors duration-300 ${theme.titleHover}`}>
                      {cap.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {cap.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

        </div>
      </motion.section>

      {/* 4. Real-time Closed-Loop Analytics Showcase */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-20 lg:py-24 bg-slate-50 dark:bg-[#050811] border-t border-slate-200 dark:border-slate-800/80 relative overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 flex flex-col gap-6"
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Closed-Loop Performance Engine
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-[36px] font-semibold text-slate-900 dark:text-white tracking-tight leading-tight">
                Continuous Daily Optimization That Protects Your Budget.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                Generic marketers launch ads and forget them for weeks. DhandaGrow AI tracks every single rupee spent in real-time. If an ad creative delivers low CTR or high cost per click, the AI automatically pauses it and shifts your budget to the top ROAS winner.
              </p>

              <div className="space-y-3.5 mt-2">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.4, delay: 0 * 0.08 }}
                  className="flex items-start gap-3"
                >
                  <div className="w-6 h-6 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    <strong className="text-slate-900 dark:text-white">Auto-Kill Fatigue Ads:</strong> Stops ads when frequency hits saturation before ad spend is wasted.
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.4, delay: 1 * 0.08 }}
                  className="flex items-start gap-3"
                >
                  <div className="w-6 h-6 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    <strong className="text-slate-900 dark:text-white">Hinglish Review Sentiment Analysis:</strong> Analyzes customer comments on your posts and generates addressing replies.
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.4, delay: 2 * 0.08 }}
                  className="flex items-start gap-3"
                >
                  <div className="w-6 h-6 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    <strong className="text-slate-900 dark:text-white">Instant Social Retargeting:</strong> Alerts previous purchasers with timely festive discount codes for high repeat purchases.
                  </p>
                </motion.div>
              </div>

              <div className="mt-4 flex items-center gap-4">
                <Button size="lg" className="rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 font-bold px-8 h-12" asChild>
                  <Link href="/login/user">Experience Auto-Optimization</Link>
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -5 }}
              className="lg:col-span-6"
            >
              <div className="relative rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-700/80 hover:border-emerald-400/60 shadow-2xl hover:shadow-[0_24px_70px_rgba(16,185,129,0.28)] transition-all duration-300 bg-white dark:bg-slate-950 p-2 sm:p-3 group">
                {/* Gradient Flow Shimmer */}
                <motion.div
                  animate={{ x: ['-100%', '200%'] }}
                  transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1.2 }}
                  className="pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-emerald-400/20 to-transparent skew-x-[-18deg] z-10"
                />
                <Image 
                  src="/images/business-analytics-dashboard.jpg" 
                  alt="DhandaGrow Marketing Analytics Dashboard" 
                  width={720} 
                  height={480}
                  className="rounded-2xl w-full h-[280px] sm:h-[350px] object-cover"
                />
                
                {/* Floating summary badge */}
                <div className="absolute bottom-3 left-3 right-3 sm:bottom-6 sm:left-6 sm:right-6 p-3 sm:p-4 rounded-2xl bg-[#070B14]/95 border border-slate-800 backdrop-blur-xl shadow-2xl flex flex-wrap items-center justify-between gap-2.5 sm:gap-4">
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase font-semibold text-slate-400">Monthly Ad Revenue</span>
                    <h4 className="text-base sm:text-lg font-semibold text-white">
                      ₹6,84,500{' '}
                      <span className="text-[11px] sm:text-xs font-medium text-emerald-400 inline-block whitespace-nowrap">+34.8% vs last month</span>
                    </h4>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <span className="text-[10px] uppercase font-semibold text-slate-400">Blended ROAS</span>
                    <p className="text-base sm:text-lg font-semibold text-indigo-400">4.85x</p>
                  </div>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </motion.section>

      {/* 5. Frequently Asked Questions */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-20 lg:py-24 bg-white dark:bg-[#070B14] relative"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-center mb-12"
          >
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Clear Answers
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-[36px] font-semibold text-slate-900 dark:text-white tracking-tight mt-2">
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400 text-sm sm:text-base">
              Everything you need to know about setting up and running your AI Chief Marketing Officer.
            </p>
          </motion.div>

          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.4, delay: index * 0.08 }}
                  whileHover={{ y: -3 }}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500/40 bg-slate-50/70 dark:bg-slate-900/60 hover:bg-white dark:hover:bg-slate-900/80 hover:shadow-lg hover:shadow-indigo-500/5 overflow-hidden transition-all duration-200"
                >
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="w-full flex items-center justify-between p-5 sm:p-6 text-left cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white pr-4">
                      {faq.q}
                    </span>
                    <ChevronDown className={`w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 sm:px-6 sm:pb-6 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200 dark:border-slate-800/80 pt-4">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* 6. Standard Connected Feature Showcases */}
      <FeatureShowcaseSection feature="marketing-agent" />
      <FeatureExpansionSections feature="marketing-agent" hideFaqs />

      {/* 7. Final High-Impact CTA */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-20 lg:py-24 bg-gradient-to-b from-slate-50 to-white dark:from-[#070B14] dark:to-[#04070D] text-center text-slate-900 dark:text-white relative overflow-hidden border-t border-slate-200 dark:border-slate-800/80"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-indigo-600/10 dark:bg-indigo-600/15 blur-[140px] rounded-full pointer-events-none -z-10" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider mb-6">
            <Bot className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> Start Growing Today
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight mb-5 leading-tight">
            Hire Your 24/7 AI CMO Today. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 dark:from-indigo-400 dark:via-purple-300 dark:to-cyan-400 font-medium">
              Transform Your Business Growth.
            </span>
          </h2>

          <p className="text-sm sm:text-base md:text-[17px] text-slate-600 dark:text-slate-300 mb-9 max-w-2xl mx-auto leading-relaxed">
            Join thousands of Indian D2C brands, retailers, and business owners scaling their revenue effortlessly with Sevenunique AI & DhandaGrow.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" className="w-full sm:w-auto h-auto min-h-13 sm:h-14 px-6 sm:px-10 py-3.5 text-sm sm:text-base rounded-full bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold shadow-[0_0_30px_rgba(99,102,241,0.4)] border-0" asChild>
              <Link href="/login/user">
                Start 14-Day Free Trial <ArrowRight className="w-5 h-5 ml-2 shrink-0" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="w-full sm:w-auto h-auto min-h-13 sm:h-14 px-6 sm:px-8 py-3.5 text-sm sm:text-base rounded-full border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/80 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800" asChild>
              <Link href="/contact">
                Schedule Live Demo
              </Link>
            </Button>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> No credit card required
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> 1-Click Meta & Social Connect
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Cancel anytime
            </span>
          </div>
        </motion.div>
      </motion.section>

      <Footer />
    </main>
  );
}
