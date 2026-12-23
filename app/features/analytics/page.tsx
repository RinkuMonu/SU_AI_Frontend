'use client';

import React, { useState, useSyncExternalStore } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { FeatureExpansionSections } from '@/components/FeatureExpansionSections';
import { FeatureShowcaseSection } from '@/components/FeatureShowcaseSection';
import { useAuth } from '@/components/auth/AuthProvider';
import { getDashboardRouteForRole } from '@/lib/role-routing';
import {
  TrendingUp,
  BarChart3,
  Sparkles,
  Zap,
  Activity,
  ArrowRight,
  Gauge,
  Target,
  MessageCircle,
  Video,
  Camera,
  Layers,
  Clock,
  ShieldCheck,
  Bot,
  RefreshCw,
  Users,
  Eye
} from 'lucide-react';

interface AnalyticsPreset {
  id: string;
  name: string;
  tag: string;
  location: string;
  specialty: string;
  reels: number;
  posts: number;
  photoshoots: number;
  images: number;
  captions: number;
  totalGenerations: number;
  creditsUsed: number;
  marketingScore: number;
  scoreStatus: string;
  scoreColor: string;
  reach: string;
  reachNum: number;
  socialEnquiries: string;
  socialNum: number;
  leads: string;
  leadsNum: number;
  roas: string;
  peakTime: string;
  festiveCampaign: string;
  aiInsightTitle: string;
  aiInsightText: string;
  recommendationAction: string;
}

const analyticsPresets: AnalyticsPreset[] = [
  {
    id: 'ethnic-boutique',
    name: 'Ethnic Wear & Boutique',
    tag: '👗 Fashion & Apparel',
    location: 'Jaipur, Rajasthan',
    specialty: 'Banarasi Silk Sarees & Bridal Lehengas',
    reels: 142,
    posts: 88,
    photoshoots: 56,
    images: 112,
    captions: 194,
    totalGenerations: 592,
    creditsUsed: 1480,
    marketingScore: 94,
    scoreStatus: 'Exceptional Vitality',
    scoreColor: '#10B981',
    reach: '850K',
    reachNum: 850,
    socialEnquiries: '1,240',
    socialNum: 1240,
    leads: '482',
    leadsNum: 482,
    roas: '4.2x',
    peakTime: '7:30 PM - 9:30 PM',
    festiveCampaign: 'Navratri & Diwali Bridal Blast',
    aiInsightTitle: 'High-Converting Festive Asset Identified',
    aiInsightText: 'Velvet Lehenga reels drove 3.4x higher Product catalogue inquiries than static posts. Boost evening reel scheduling between 7:30 PM and 9:15 PM ahead of Dhanteras rush.',
    recommendationAction: 'Schedule 2 Velvet Reels for Tonight'
  },
  {
    id: 'fine-jewellery',
    name: 'Fine Jewellery & Gold',
    tag: '💎 Gold & Diamond',
    location: 'Surat, Gujarat',
    specialty: '22KT BIS Hallmarked Jewellery & Polki Sets',
    reels: 96,
    posts: 114,
    photoshoots: 62,
    images: 84,
    captions: 160,
    totalGenerations: 516,
    creditsUsed: 1290,
    marketingScore: 91,
    scoreStatus: 'Exceptional Vitality',
    scoreColor: '#10B981',
    reach: '620K',
    reachNum: 620,
    socialEnquiries: '980',
    socialNum: 980,
    leads: '345',
    leadsNum: 345,
    roas: '5.1x',
    peakTime: '1:30 PM - 3:00 PM & 8:00 PM - 10:00 PM',
    festiveCampaign: 'Dhanteras Shubh Muhurat Offers',
    aiInsightTitle: 'ROAS Optimization Alert',
    aiInsightText: '0% Making Charge creatives generated 42 showroom appointments. Meta ad creative #4 has exhausted ₹6,200 with low conversions—redirect budget to Kundan Choker showcase video.',
    recommendationAction: 'Reallocate ₹6,200 to Kundan Video'
  },
  {
    id: 'royal-dining',
    name: 'Restaurant & Dining',
    tag: '🍛 Food & Restaurant',
    location: 'Hyderabad, Telangana',
    specialty: 'Authentic Dum Biryani & Royal Mughlai',
    reels: 168,
    posts: 92,
    photoshoots: 34,
    images: 140,
    captions: 178,
    totalGenerations: 612,
    creditsUsed: 1530,
    marketingScore: 89,
    scoreStatus: 'Strong & Active',
    scoreColor: '#BE32FF',
    reach: '1.12M',
    reachNum: 1120,
    socialEnquiries: '2,150',
    socialNum: 2150,
    leads: '890',
    leadsNum: 890,
    roas: '3.8x',
    peakTime: '6:00 PM - 9:30 PM (Dinner Rush)',
    festiveCampaign: 'Weekend Royal Handi Feast',
    aiInsightTitle: 'Immediate Revenue Opportunity',
    aiInsightText: 'Weekend Biryani handi promo reels delivered 48% direct Social online orders. Launch an evening flash story with Flat 25% discount code precisely at 6:45 PM for maximum dinner pickup.',
    recommendationAction: 'Launch Evening Biryani Promo'
  }
];

const emptySubscribe = () => () => {};

export default function AnalyticsPage() {
  const { user } = useAuth();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [selectedPresetId, setSelectedPresetId] = useState('ethnic-boutique');
  const [timeRange, setTimeRange] = useState<7 | 30 | 90>(30);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const ctaHref = (mounted && user)
    ? getDashboardRouteForRole(user.role)
    : '/login/user';

  const activePreset = analyticsPresets.find(p => p.id === selectedPresetId) || analyticsPresets[0];

  // Dynamic multipliers based on selected range
  const multiplier = timeRange === 7 ? 0.35 : timeRange === 30 ? 1 : 2.75;
  const scaledReels = Math.round(activePreset.reels * multiplier);
  const scaledPosts = Math.round(activePreset.posts * multiplier);
  const scaledPhotoshoots = Math.round(activePreset.photoshoots * multiplier);
  const scaledImages = Math.round(activePreset.images * multiplier);
  const scaledCaptions = Math.round(activePreset.captions * multiplier);
  const scaledTotalGen = Math.round(activePreset.totalGenerations * multiplier);
  const scaledCredits = Math.round(activePreset.creditsUsed * multiplier);
  const scaledSocial = Math.round(activePreset.socialNum * multiplier);
  const scaledLeads = Math.round(activePreset.leadsNum * multiplier);
  const scaledReach = timeRange === 7 
    ? `${Math.round(activePreset.reachNum * 0.35)}K` 
    : timeRange === 30 
      ? activePreset.reach 
      : `${(activePreset.reachNum * 2.75 / 1000).toFixed(2)}M`;

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 800);
  };

  return (
    <main className="min-h-screen overflow-x-clip bg-white dark:bg-[#0A0D14] text-slate-900 dark:text-white font-sans selection:bg-cyan-500/30">
      <Navbar />

      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative pt-24 sm:pt-28 lg:pt-28 pb-10 lg:pb-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden"
      >
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/4 w-[320px] sm:w-[500px] h-[320px] sm:h-[500px] bg-cyan-500/10 dark:bg-cyan-600/15 blur-[140px] rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute top-1/3 right-1/4 w-[300px] sm:w-[480px] h-[300px] sm:h-[480px] bg-purple-500/10 dark:bg-purple-600/15 blur-[130px] rounded-full pointer-events-none translate-x-1/2 -translate-y-1/2" />

        <div className="relative z-10 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Hero Content */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left min-w-0 relative z-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0 }}
              className="inline-flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-200 dark:border-cyan-500/30 text-cyan-700 dark:text-cyan-400 text-[11px] sm:text-xs font-medium uppercase tracking-wider mb-4 sm:mb-5 shadow-sm"
            >
              <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-600 dark:text-cyan-400 shrink-0 animate-pulse" />
              <span>AI Marketing Visual Analytics</span>
              <span className="bg-gradient-to-r from-cyan-600 to-purple-600 text-white text-[10px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap">
                OpenAI GPT-4.1 Engine
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-2xl min-[375px]:text-[28px] sm:text-4xl lg:text-[42px] xl:text-[44px] font-semibold tracking-tight text-slate-900 dark:text-white leading-[1.14] mb-4"
            >
              Stop guessing your marketing.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 dark:from-cyan-400 dark:via-blue-400 dark:to-purple-400">
                See every lead &amp; revenue spike in real-time.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed font-normal mb-5 max-w-xl"
            >
              One unified intelligence cockpit tailored for Indian businesses. Monitor AI content velocity across Reels, Posts &amp; Photoshoots, track Product catalogue conversions, and get predictive AI recommendations on peak posting times and festival campaigns.
            </motion.p>

            {/* Feature Value Pill Cards (Above CTA Buttons) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-6 w-full max-w-xl">
              {[
                { label: 'AI Marketing Health Score (0-100)', icon: Gauge, bg: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300' },
                { label: 'Instagram & Facebook Lead Attribution', icon: Target, bg: 'bg-cyan-100 text-cyan-600 dark:bg-cyan-500/20 dark:text-cyan-300' },
                { label: 'Automated Festival Spike Alerts', icon: Zap, bg: 'bg-purple-100 text-purple-600 dark:bg-purple-500/20 dark:text-purple-300' },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.22 + idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                    whileHover={{ y: -4, scale: 1.02 }}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-white/95 dark:bg-white/5 border border-cyan-100/90 dark:border-white/10 shadow-xs hover:border-cyan-300/80 dark:hover:border-cyan-400/50 hover:shadow-md transition-all cursor-default text-left"
                  >
                    <div className={`w-7 h-7 rounded-xl ${item.bg} flex items-center justify-center shrink-0`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-[12px] font-semibold text-slate-700 dark:text-slate-200 leading-snug">
                      {item.label}
                    </span>
                  </motion.div>
                );
              })}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 w-full sm:w-auto max-w-md sm:max-w-none"
            >
              <Button size="lg" className="w-full sm:w-auto h-12 px-6 text-sm sm:text-base rounded-full bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700 text-white font-medium shadow-xl shadow-cyan-500/25 border-0 flex items-center justify-center gap-2 transition-transform hover:scale-105" asChild>
                <Link href={ctaHref}>
                  <BarChart3 className="w-4 h-4 shrink-0" /> Launch Analytics Free
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="w-full sm:w-auto h-12 px-6 text-sm sm:text-base rounded-full border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-white font-medium" asChild>
                <a href="#interactive-analytics-cockpit">
                  Explore Live Demo Cockpit <Sparkles className="w-4 h-4 ml-1.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                </a>
              </Button>
            </motion.div>
          </div>

          {/* Right Column: Compact Visual Dashboard Frame */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0, y: [0, -8, 0] }}
            transition={{
              opacity: { duration: 0.55 },
              x: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
              y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="lg:col-span-6 relative z-10 min-w-0"
          >
            {/* Light Mode Floating Showcase Illustration */}
            <div className="dark:hidden relative group flex items-center justify-center max-w-[520px] mx-auto">
              <img
                src="/images/business-analytics-hero.jpg"
                alt="DhandaGrow AI Business Analytics Live Cockpit"
                style={{
                  WebkitMaskImage:
                    'linear-gradient(to right, transparent 0%, #000 4%, #000 96%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 6%, #000 96%, transparent 100%)',
                  maskImage:
                    'linear-gradient(to right, transparent 0%, #000 4%, #000 96%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 6%, #000 96%, transparent 100%)',
                  WebkitMaskComposite: 'source-in',
                  maskComposite: 'intersect',
                }}
                className="w-full h-auto object-contain mix-blend-multiply brightness-[1.03] contrast-[1.02] group-hover:scale-[1.015] transition-transform duration-500 select-none"
              />
            </div>

            {/* Dark Mode Floating Showcase Illustration */}
            <div className="hidden dark:flex relative group items-center justify-center max-w-[520px] mx-auto">
              <img
                src="/images/business-analytics-hero-dark.jpg"
                alt="DhandaGrow AI Business Analytics Live Cockpit Dark Mode"
                style={{
                  WebkitMaskImage:
                    'linear-gradient(to right, transparent 0%, #000 4%, #000 96%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 6%, #000 96%, transparent 100%)',
                  maskImage:
                    'linear-gradient(to right, transparent 0%, #000 4%, #000 96%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 6%, #000 96%, transparent 100%)',
                  WebkitMaskComposite: 'source-in',
                  maskComposite: 'intersect',
                }}
                className="w-full h-auto object-contain group-hover:scale-[1.015] transition-transform duration-500 select-none"
              />
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* Interactive Analytics Cockpit Simulator */}
      <motion.section
        id="interactive-analytics-cockpit"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="py-14 md:py-20 bg-slate-50 dark:bg-[#0E131F] border-y border-slate-200 dark:border-slate-800/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto mb-8 sm:mb-12"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 text-[11px] sm:text-xs font-medium uppercase tracking-wider mb-3 border border-cyan-200 dark:border-cyan-500/20">
              <Gauge className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              Live Dashboard Simulator
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-[36px] font-semibold text-slate-900 dark:text-white tracking-tight leading-tight">
              Test Real Marketing Analytics for Your Business
            </h2>
            <p className="mt-2.5 text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-400">
              This interactive simulator reflects the exact analytics engine running in your DhandaGrow dashboard. Select a business type below to test how metrics scale across timeframes.
            </p>
          </motion.div>

          {/* Business Preset Switcher */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-8 sm:mb-10">
            {analyticsPresets.map((preset, index) => {
              const isSelected = preset.id === selectedPresetId;
              return (
                <motion.button
                  key={preset.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.4, delay: index * 0.08 }}
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedPresetId(preset.id)}
                  className={`flex items-center gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl font-medium text-xs sm:text-sm transition-all duration-200 border cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 text-white border-cyan-400 shadow-lg shadow-cyan-500/20 sm:scale-105'
                      : 'bg-white dark:bg-[#121726] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-[#181F33] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span>{preset.tag.split(' ')[0]}</span>
                  <span>{preset.name}</span>
                </motion.button>
              );
            })}
          </div>

          {/* DASHBOARD COCKPIT CONTAINER */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5 }}
            className="rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B0F19] shadow-xl dark:shadow-2xl p-3.5 sm:p-6 space-y-5 sm:space-y-6"
          >
            
            {/* Top Bar: Business Info, Timeframe Switcher & Refresh */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4 border-b border-slate-200 dark:border-slate-800 pb-4 sm:pb-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base sm:text-xl font-medium text-slate-900 dark:text-white flex items-center gap-2 min-w-0">
                    <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                    <span className="leading-snug">{activePreset.name} — Marketing Cockpit</span>
                  </h3>
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-500/20 whitespace-nowrap shrink-0">
                    {activePreset.location}
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  Active Focus: <span className="text-slate-900 dark:text-slate-200 font-medium">{activePreset.specialty}</span>{' '}
                  <span className="mx-1 text-slate-300 dark:text-slate-600">•</span>{' '}
                  Campaign: <span className="text-purple-600 dark:text-purple-400 font-medium">{activePreset.festiveCampaign}</span>
                </p>
              </div>

              {/* Timeframe & Action Buttons */}
              <div className="flex flex-wrap items-center gap-1 sm:gap-2 self-start lg:self-auto bg-slate-100 dark:bg-slate-900/90 p-1 sm:p-1.5 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 max-w-full">
                {([7, 30, 90] as const).map((days) => (
                  <button
                    key={days}
                    onClick={() => setTimeRange(days)}
                    className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                      timeRange === days
                        ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-500/20'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800'
                    }`}
                  >
                    Last {days} Days
                  </button>
                ))}

                <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-0.5 sm:mx-1" />

                <button
                  onClick={handleRefresh}
                  title="Refresh Live Data"
                  className="p-1.5 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-cyan-600 dark:text-cyan-400' : ''}`} />
                </button>
              </div>
            </div>

            {/* 5-Column Content Velocity Cards */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${selectedPresetId}-${timeRange}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="space-y-5 sm:space-y-6"
              >
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
              
              {/* Reels Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.4, delay: 0 }}
                whileHover={{ y: -5 }}
                className="p-3 sm:p-4 rounded-2xl bg-gradient-to-br from-white to-pink-50/70 dark:from-[#121726] dark:to-[#F0449B]/10 border border-slate-200 dark:border-slate-800 hover:border-[#F0449B]/40 transition-all text-left group"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[10px] sm:text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Short Reels</span>
                  <div className="p-1.5 rounded-lg bg-[#F0449B]/15 dark:bg-[#F0449B]/20 text-[#F0449B] group-hover:scale-110 transition-transform shrink-0">
                    <Video className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                </div>
                <div className="text-xl sm:text-3xl font-medium text-[#F0449B] mt-1.5 sm:mt-2">
                  {scaledReels}
                </div>
                <div className="mt-1.5 sm:mt-2 flex flex-wrap items-center justify-between gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                  <span>Viral Short-Form</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">+28% MoM</span>
                </div>
              </motion.div>

              {/* Social Posts Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.4, delay: 0.08 }}
                whileHover={{ y: -5 }}
                className="p-3 sm:p-4 rounded-2xl bg-gradient-to-br from-white to-purple-50/70 dark:from-[#121726] dark:to-[#BE32FF]/10 border border-slate-200 dark:border-slate-800 hover:border-[#BE32FF]/40 transition-all text-left group"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[10px] sm:text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Branded Posts</span>
                  <div className="p-1.5 rounded-lg bg-[#BE32FF]/15 dark:bg-[#BE32FF]/20 text-[#BE32FF] group-hover:scale-110 transition-transform shrink-0">
                    <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                </div>
                <div className="text-xl sm:text-3xl font-medium text-[#BE32FF] mt-1.5 sm:mt-2">
                  {scaledPosts}
                </div>
                <div className="mt-1.5 sm:mt-2 flex flex-wrap items-center justify-between gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                  <span>Feed Creatives</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">+18% MoM</span>
                </div>
              </motion.div>

              {/* Photoshoots Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.4, delay: 0.16 }}
                whileHover={{ y: -5 }}
                className="p-3 sm:p-4 rounded-2xl bg-gradient-to-br from-white to-orange-50/70 dark:from-[#121726] dark:to-[#FC9A5D]/10 border border-slate-200 dark:border-slate-800 hover:border-[#FC9A5D]/40 transition-all text-left group"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[10px] sm:text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">AI Photoshoots</span>
                  <div className="p-1.5 rounded-lg bg-[#FC9A5D]/15 dark:bg-[#FC9A5D]/20 text-[#FC9A5D] group-hover:scale-110 transition-transform shrink-0">
                    <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                </div>
                <div className="text-xl sm:text-3xl font-medium text-[#FC9A5D] mt-1.5 sm:mt-2">
                  {scaledPhotoshoots}
                </div>
                <div className="mt-1.5 sm:mt-2 flex flex-wrap items-center justify-between gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                  <span>Studio Sets</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">+34% MoM</span>
                </div>
              </motion.div>

              {/* Generative Images */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.4, delay: 0.24 }}
                whileHover={{ y: -5 }}
                className="p-3 sm:p-4 rounded-2xl bg-gradient-to-br from-white to-emerald-50/70 dark:from-[#121726] dark:to-emerald-500/10 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40 transition-all text-left group"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[10px] sm:text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Images &amp; Posters</span>
                  <div className="p-1.5 rounded-lg bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform shrink-0">
                    <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                </div>
                <div className="text-xl sm:text-3xl font-medium text-emerald-600 dark:text-emerald-400 mt-1.5 sm:mt-2">
                  {scaledImages}
                </div>
                <div className="mt-1.5 sm:mt-2 flex flex-wrap items-center justify-between gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                  <span>Festival Banners</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">+22% MoM</span>
                </div>
              </motion.div>

              {/* Captions & Copy */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.4, delay: 0.32 }}
                whileHover={{ y: -5 }}
                className="p-3 sm:p-4 rounded-2xl bg-gradient-to-br from-white to-amber-50/70 dark:from-[#121726] dark:to-amber-500/10 border border-slate-200 dark:border-slate-800 hover:border-amber-500/40 transition-all text-left group col-span-2 sm:col-span-1"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[10px] sm:text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Hinglish Captions</span>
                  <div className="p-1.5 rounded-lg bg-amber-500/15 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform shrink-0">
                    <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                </div>
                <div className="text-xl sm:text-3xl font-medium text-amber-600 dark:text-amber-400 mt-1.5 sm:mt-2">
                  {scaledCaptions}
                </div>
                <div className="mt-1.5 sm:mt-2 flex flex-wrap items-center justify-between gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                  <span>Tags &amp; Promos</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">+41% MoM</span>
                </div>
              </motion.div>

            </div>

            {/* Middle Section: Live Trend Chart + AI Marketing Health Score */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
              
              {/* Left Column (8 cols): Trend Chart with Multi-Series Curves */}
              <div className="lg:col-span-8 p-3.5 sm:p-5 rounded-2xl bg-slate-50 dark:bg-[#121726] border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 mb-3 sm:mb-4">
                  <div className="flex items-center gap-2 min-w-0">
                    <BarChart3 className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                    <span className="text-xs sm:text-sm font-medium text-slate-900 dark:text-white leading-snug">Daily Content Velocity &amp; Generation Waves</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 text-[11px] sm:text-xs font-medium">
                    <span className="flex items-center gap-1.5 text-cyan-600 dark:text-cyan-400 whitespace-nowrap">
                      <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-cyan-500 dark:bg-cyan-400" /> AI Total ({scaledTotalGen})
                    </span>
                    <span className="flex items-center gap-1.5 text-[#F0449B] whitespace-nowrap">
                      <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#F0449B]" /> Reels ({scaledReels})
                    </span>
                    <span className="flex items-center gap-1.5 text-[#BE32FF] whitespace-nowrap">
                      <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#BE32FF]" /> Posts ({scaledPosts})
                    </span>
                  </div>
                </div>

                {/* SVG Visual Multi-Line Chart with Glowing Gradients */}
                <div className="relative w-full h-44 sm:h-64 my-2">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 700 220" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="cyanAreaGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.35" />
                        <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
                      </linearGradient>
                      <linearGradient id="pinkAreaGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f0449b" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="#f0449b" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {/* Horizontal Grid lines */}
                    <line x1="0" y1="30" x2="700" y2="30" className="stroke-slate-200 dark:stroke-slate-800" strokeDasharray="3 3" />
                    <line x1="0" y1="80" x2="700" y2="80" className="stroke-slate-200 dark:stroke-slate-800" strokeDasharray="3 3" />
                    <line x1="0" y1="130" x2="700" y2="130" className="stroke-slate-200 dark:stroke-slate-800" strokeDasharray="3 3" />
                    <line x1="0" y1="180" x2="700" y2="180" className="stroke-slate-200 dark:stroke-slate-800" strokeDasharray="3 3" />

                    {/* AI Total Area */}
                    <path
                      d="M 0 170 Q 100 130, 200 145 T 400 90 T 550 60 T 700 35 L 700 210 L 0 210 Z"
                      fill="url(#cyanAreaGradient)"
                    />
                    {/* AI Total Stroke */}
                    <path
                      d="M 0 170 Q 100 130, 200 145 T 400 90 T 550 60 T 700 35"
                      fill="none"
                      stroke="#06b6d4"
                      strokeWidth="3.5"
                    />

                    {/* Reels Stroke & Area */}
                    <path
                      d="M 0 190 Q 110 160, 220 170 T 420 115 T 570 95 T 700 70 L 700 210 L 0 210 Z"
                      fill="url(#pinkAreaGradient)"
                    />
                    <path
                      d="M 0 190 Q 110 160, 220 170 T 420 115 T 570 95 T 700 70"
                      fill="none"
                      stroke="#f0449b"
                      strokeWidth="2.5"
                    />

                    {/* Posts Stroke */}
                    <path
                      d="M 0 195 Q 120 180, 240 185 T 440 140 T 590 130 T 700 110"
                      fill="none"
                      stroke="#be32ff"
                      strokeWidth="2.5"
                      strokeDasharray="4 4"
                    />

                    {/* High-Impact Marker Dots */}
                    <circle cx="550" cy="60" r="5" fill="#06b6d4" stroke="#ffffff" strokeWidth="2" />
                    <circle cx="700" cy="35" r="5" fill="#06b6d4" stroke="#ffffff" strokeWidth="2" />
                    <circle cx="570" cy="95" r="4.5" fill="#f0449b" stroke="#ffffff" strokeWidth="2" />
                  </svg>
                </div>

                {/* Bottom Chart Footer Stats */}
                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-200 dark:border-slate-800 text-center text-xs">
                  <div>
                    <span className="text-slate-500 text-[10px] block">AI Computations</span>
                    <span className="font-medium text-slate-900 dark:text-white text-xs sm:text-sm">{scaledTotalGen} Runs</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">Credits Used ({timeRange}d)</span>
                    <span className="font-medium text-cyan-600 dark:text-cyan-400 text-xs sm:text-sm">{scaledCredits} Credits</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">Peak Hour Window</span>
                    <span className="font-medium text-purple-600 dark:text-purple-400 text-xs sm:text-sm">{activePreset.peakTime.split(' ')[0]} {activePreset.peakTime.split(' ')[1]}</span>
                  </div>
                </div>
              </div>

              {/* Right Column (4 cols): AI Marketing Health Score & Breakdown */}
              <div className="lg:col-span-4 p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-50 via-cyan-50/40 to-slate-50 dark:from-[#121726] dark:via-[#0d162a] dark:to-[#121726] border border-cyan-200 dark:border-cyan-500/30 flex flex-col justify-between text-left">
                
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Gauge className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                    AI Marketing Score
                  </span>
                  <span className="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 whitespace-nowrap">
                    {activePreset.scoreStatus}
                  </span>
                </div>

                {/* Radial Score Gauge */}
                <div className="flex items-center justify-center my-4 relative">
                  <div className="w-32 h-32 rounded-full border-4 border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center relative bg-white dark:bg-slate-900/80 shadow-inner">
                    <span className="text-4xl font-medium text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 dark:from-cyan-400 dark:via-blue-400 dark:to-purple-400">
                      {activePreset.marketingScore}
                    </span>
                    <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 tracking-wider uppercase">OUT OF 100</span>
                    <div className="absolute inset-0 rounded-full border-4 border-t-cyan-400 border-r-purple-500 border-b-transparent border-l-transparent animate-spin duration-1000 pointer-events-none" />
                  </div>
                </div>

                {/* Score Breakdown Bars */}
                <div className="space-y-2.5 text-xs">
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                      <span>Content Velocity</span>
                      <span className="font-medium text-cyan-600 dark:text-cyan-400">96%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full bg-cyan-500 dark:bg-cyan-400 rounded-full w-[96%]" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                      <span>Social Enquiries Funnel</span>
                      <span className="font-medium text-emerald-600 dark:text-emerald-400">92%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full bg-emerald-500 dark:bg-emerald-400 rounded-full w-[92%]" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                      <span>Reel Momentum & Virality</span>
                      <span className="font-medium text-[#F0449B]">94%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full bg-[#F0449B] rounded-full w-[94%]" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                      <span>Catalogue Depth (Connected Stock)</span>
                      <span className="font-medium text-purple-600 dark:text-purple-400">88%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full bg-purple-500 dark:bg-purple-400 rounded-full w-[88%]" />
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
                  <span>Engine: OpenAI GPT-4.1 Mini</span>
                  <span className="text-cyan-600 dark:text-cyan-400 font-medium">100% Calibrated</span>
                </div>
              </div>

            </div>

            {/* Omnichannel External Signals Row (Instagram Reach, Social Enquiries, Leads, ROAS) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3.5">
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.4, delay: 0 }}
                whileHover={{ y: -5 }}
                className="p-3 sm:p-4 rounded-2xl bg-slate-50 dark:bg-[#121726] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-tight">Instagram &amp; FB Reach</p>
                  <p className="text-lg sm:text-2xl font-medium text-slate-900 dark:text-white mt-0.5">{scaledReach}</p>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">↑ +38% this month</span>
                </div>
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                  <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.4, delay: 0.08 }}
                whileHover={{ y: -5 }}
                className="p-3 sm:p-4 rounded-2xl bg-slate-50 dark:bg-[#121726] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-tight">Social Enquiries</p>
                  <p className="text-lg sm:text-2xl font-medium text-emerald-600 dark:text-emerald-400 mt-0.5">{scaledSocial}</p>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">1-Tap Direct Chats</span>
                </div>
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.4, delay: 0.16 }}
                whileHover={{ y: -5 }}
                className="p-3 sm:p-4 rounded-2xl bg-slate-50 dark:bg-[#121726] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-tight">CRM Hot Leads</p>
                  <p className="text-lg sm:text-2xl font-medium text-cyan-600 dark:text-cyan-400 mt-0.5">{scaledLeads}</p>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">Automated Influx</span>
                </div>
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.4, delay: 0.24 }}
                whileHover={{ y: -5 }}
                className="p-3 sm:p-4 rounded-2xl bg-slate-50 dark:bg-[#121726] border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-tight">Campaign ROAS</p>
                  <p className="text-lg sm:text-2xl font-medium text-amber-600 dark:text-amber-400 mt-0.5">{activePreset.roas}</p>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">Return On Ad Spend</span>
                </div>
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <Target className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </motion.div>

            </div>

            {/* AI Actionable Recommendation Card */}
            <motion.div
              whileHover={{ y: -3 }}
              className="rounded-2xl bg-gradient-to-r from-cyan-50/80 via-white to-purple-50/80 dark:from-cyan-950/40 dark:via-[#121726] dark:to-purple-950/40 border border-cyan-200 dark:border-cyan-500/40 p-3.5 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-left"
            >
              <div className="flex items-start gap-3 sm:gap-3.5 min-w-0">
                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-cyan-500 text-slate-950 flex items-center justify-center shrink-0 shadow-lg shadow-cyan-500/30">
                  <Bot className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] sm:text-xs font-medium text-cyan-700 dark:text-cyan-400 uppercase tracking-wider">
                      AI Predictive Signal
                    </span>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-cyan-100 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-500/30 whitespace-nowrap">
                      High Impact
                    </span>
                  </div>
                  <h4 className="text-sm sm:text-base font-medium text-slate-900 dark:text-white mt-0.5">
                    {activePreset.aiInsightTitle}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-2xl leading-relaxed">
                    {activePreset.aiInsightText}
                  </p>
                </div>
              </div>

              <Link
                href={ctaHref}
                style={{ background: 'linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)' }}
                className="w-full md:w-auto inline-flex items-center justify-center whitespace-normal sm:whitespace-nowrap text-center text-white font-medium rounded-full text-xs min-h-10 py-2 px-5 shrink-0 border border-white/20 shadow-[0_4px_20px_rgba(190,50,255,0.35)] hover:brightness-110 transition-all"
              >
                {activePreset.recommendationAction} <ArrowRight className="w-3.5 h-3.5 ml-1.5 shrink-0" />
              </Link>
            </motion.div>
              </motion.div>
            </AnimatePresence>

          </motion.div>
        </div>
      </motion.section>

      {/* Deep-Dive Intelligence & Real Image Showcase */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="py-14 sm:py-20 bg-white dark:bg-[#0A0D14] border-b border-slate-200 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto mb-10 sm:mb-14"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-400 text-[11px] sm:text-xs font-medium uppercase tracking-wider mb-3 border border-purple-200 dark:border-purple-500/20">
              <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              Strategic AI Marketing Engine
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-[36px] font-semibold text-slate-900 dark:text-white tracking-tight leading-tight">
              Turn Raw Marketing Data Into Exact Next Actions
            </h2>
            <p className="mt-2.5 text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-400">
              Everything in DhandaGrow connects together. When an AI reel maker video performs well, analytics recognizes the hook pattern and festival engine automatically scales it.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center mb-12 sm:mb-16">
            {/* Visual Screenshot of Intelligence Engine */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.5 }}
              whileHover={{ y: -4 }}
              className="lg:col-span-7 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B0F19] p-2 sm:p-0 overflow-hidden shadow-xl dark:shadow-2xl relative group"
            >
              <div className="relative aspect-[16/9] w-full rounded-xl sm:rounded-none overflow-hidden">
                <Image
                  src="/images/analytics-intelligence-showcase.jpg"
                  alt="AI Marketing Intelligence India Market with Direct Funnel and Festive Spikes"
                  fill
                  className="object-cover group-hover:scale-102 transition-transform duration-500"
                />
                <div className="hidden sm:block absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
              </div>
              <div className="mt-2 sm:mt-0 sm:absolute sm:bottom-4 sm:left-4 sm:right-4 bg-white/95 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200 dark:border-white/10 p-3 rounded-xl text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <span className="font-medium text-slate-900 dark:text-white">Festive Spike &amp; Funnel Analysis:</span> Visualizing Diwali, Dussehra &amp; Bhai Dooj spikes with 9.5% direct conversion rate.
              </div>
            </motion.div>

            {/* 4 Core Pillars */}
            <div className="lg:col-span-5 space-y-4 text-left">
              
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.4, delay: 0 }}
                whileHover={{ y: -5 }}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-[#121726] border border-slate-200 dark:border-slate-800 hover:border-cyan-500/40 transition-colors"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/15 dark:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
                    <Video className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-medium text-slate-900 dark:text-white">Content Velocity & Format ROI</h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Know whether 15-second Reels, Studio Photoshoots, or Carousel Banners generate more revenue for your catalog, with side-by-side format conversion rates.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.4, delay: 0.08 }}
                whileHover={{ y: -5 }}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-[#121726] border border-slate-200 dark:border-slate-800 hover:border-emerald-500/40 transition-colors"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-medium text-slate-900 dark:text-white">Full Social & CRM Funnel</h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Trace the complete journey from an Instagram impression to a Product catalogue click and instant UPI checkout—all tracked automatically without manual pixel setups.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.4, delay: 0.16 }}
                whileHover={{ y: -5 }}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-[#121726] border border-slate-200 dark:border-slate-800 hover:border-purple-500/40 transition-colors"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/15 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                    <Clock className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-medium text-slate-900 dark:text-white">Peak-Hour Posting Calibration</h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  AI analyzes customer interaction timestamps across Indian cities to recommend exact publishing windows (e.g., 7:30 PM - 9:30 PM for wedding ethnic wear).
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.4, delay: 0.24 }}
                whileHover={{ y: -5 }}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-[#121726] border border-slate-200 dark:border-slate-800 hover:border-amber-500/40 transition-colors"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/15 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-medium text-slate-900 dark:text-white">Ad Spend & Fatigue Guardrails</h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Get automatic flags when creative fatigue sets in or ad campaigns spend without conversions, with 1-click budget re-allocation recommendations.
                </p>
              </motion.div>

            </div>
          </div>

        </div>
      </motion.section>

      {/* Feature Showcase & Expansion Sections */}
      <FeatureShowcaseSection feature="analytics" />
      <FeatureExpansionSections feature="analytics" />

      {/* Bottom CTA */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="py-14 sm:py-20 bg-gradient-to-b from-slate-50 to-white dark:from-[#0E131F] dark:to-[#0A0D14] text-center border-t border-slate-200 dark:border-slate-800"
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl mx-auto px-4 sm:px-6"
        >
          <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 text-[11px] sm:text-xs font-medium mb-5 sm:mb-6 border border-cyan-200 dark:border-cyan-500/20">
            <Activity className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 animate-pulse" />
            <span>Join 10,000+ Indian Businesses Growing With AI</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-slate-900 dark:text-white tracking-tight mb-4 leading-tight">
            Stop losing money on blind marketing.
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base md:text-lg max-w-2xl mx-auto mb-7 sm:mb-9">
            Track your entire content engine, evaluate your marketing score, and double down on what actually drives sales with DhandaGrow AI Analytics.
          </p>
          <Button size="lg" className="w-full sm:w-auto h-12 sm:h-14 px-7 sm:px-10 text-sm sm:text-base rounded-full bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700 text-white font-medium shadow-xl shadow-cyan-500/25 border-0" asChild>
            <Link href={ctaHref}>
              Access Your Analytics Dashboard <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 ml-2 shrink-0" />
            </Link>
          </Button>
        </motion.div>
      </motion.section>

      <Footer />
    </main>
  );
}
