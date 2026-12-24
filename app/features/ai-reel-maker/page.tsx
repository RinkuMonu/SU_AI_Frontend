'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { 
  Video, 
  ArrowRight, 
  Music, 
  Subtitles, 
  Zap, 
  Clapperboard, 
  Wand2, 
  Sparkles, 
  CheckCircle2, 
  Mic2, 
  Copy, 
  Check, 
  Play, 
  Share2, 
  Layers, 
  ChevronDown, 
  Volume2, 
  Flame, 
  Clock, 
  Globe 
} from 'lucide-react';

interface ReelPreset {
  id: string;
  category: string;
  productName: string;
  objective: string;
  duration: string;
  voiceArtist: string;
  language: string;
  hook: string;
  scenes: {
    title: string;
    timestamp: string;
    description: string;
    onScreenText: string;
  }[];
  caption: string;
  hashtags: string[];
  gradient: string;
}

const reelPresets: ReelPreset[] = [
  {
    id: 'saree',
    category: '👗 Ethnic Fashion & Festive',
    productName: 'Kanjeevaram Silk Saree',
    objective: '🛍️ Festive Sale',
    duration: '30s',
    voiceArtist: 'Priya S. (Energetic Hinglish)',
    language: 'Hinglish',
    hook: 'Stop scrolling! Iss Diwali traditional look chahiye jo sab dekhte reh jayein?',
    scenes: [
      {
        title: 'Scene 1: Viral Hook',
        timestamp: '0-5s',
        description: 'Dramatic close-up of gold zari border with festive sparkles & royal lighting',
        onScreenText: 'THIS DIWALI, SHINE BRIGHT! 🪔'
      },
      {
        title: 'Scene 2: Craftsmanship & Fabric',
        timestamp: '5-20s',
        description: 'Smooth slow-motion drape showing pure silk weave and rich pallu details',
        onScreenText: 'PURE SILK • HANDLOOM WEAVE'
      },
      {
        title: 'Scene 3: Limited Festive Offer & CTA',
        timestamp: '20-30s',
        description: 'Bold discount badge with Social order button and link in bio prompt',
        onScreenText: 'FLAT 40% OFF — TAP LINK IN BIO!'
      }
    ],
    caption: '✨ Iss festive season pehniye authentic Kanjeevaram Silk! Flat 40% OFF Diwali special. COD available across India. Social pe order karne ke liye tap link in bio! 🪔👗',
    hashtags: ['#DiwaliReels', '#EthnicFashion', '#SareeLove', '#ViralReels', '#DhandaGrowAI'],
    gradient: 'from-amber-600 via-orange-600 to-rose-700'
  },
  {
    id: 'food',
    category: '🍛 Restaurant & Cloud Kitchen',
    productName: 'Hyderabadi Dum Biryani Feast',
    objective: '🔥 Weekend Offer',
    duration: '15s',
    voiceArtist: 'Deepak M. (Upbeat Hindi)',
    language: 'Hindi',
    hook: 'Craving authentic dum biryani? Ek baar ye dekh lijiye, bhookh dugni ho jayegi!',
    scenes: [
      {
        title: 'Scene 1: Sizzling Steam Hook',
        timestamp: '0-3s',
        description: 'Handi opening with rising aromatic saffron steam and tender meat pieces',
        onScreenText: 'WEEKEND BIRYANI CRAVINGS? 🥘'
      },
      {
        title: 'Scene 2: Thali Spread & Sides',
        timestamp: '3-10s',
        description: 'Fast-paced rhythmic cut of Mirchi ka Salan, Raita, and hot Gulab Jamun',
        onScreenText: 'AUTHENTIC DUM COOKED'
      },
      {
        title: 'Scene 3: Direct Social / Zomato Callout',
        timestamp: '10-15s',
        description: 'Instant discount code popup with 20-minute delivery guarantee badge',
        onScreenText: 'FLAT 25% OFF ONLINE 📲'
      }
    ],
    caption: 'Weekend crave solve karo! 🤤 Authentic slow-cooked Hyderabadi Dum Biryani with rich spices & tender meat. Social or Swiggy pe 25% discount paane ke liye order now! 🍛🔥',
    hashtags: ['#BiryaniReels', '#FoodieDiaries', '#WeekendFood', '#ZomatoSwiggy', '#FoodOffer'],
    gradient: 'from-orange-600 via-amber-700 to-red-800'
  },
  {
    id: 'tech',
    category: '📱 Gadgets & Electronics',
    productName: 'Pro AMOLED Smartwatch',
    objective: '🚀 Product Launch',
    duration: '30s',
    voiceArtist: 'Arjun K. (Tech Reviewer English)',
    language: 'English/Hinglish',
    hook: 'Tired of ordinary smartwatches? This budget beast looks like an 80k flagship!',
    scenes: [
      {
        title: 'Scene 1: Premium Metallic Hook',
        timestamp: '0-5s',
        description: 'Curved AMOLED screen turning on in dark neon lighting with fluid dial',
        onScreenText: 'BEST SMARTWATCH UNDER ₹2,999? ⌚'
      },
      {
        title: 'Scene 2: Core Feature Highlights',
        timestamp: '5-20s',
        description: 'Split-screen showing 24/7 SpO2 tracking, Bluetooth calling & 10-day battery',
        onScreenText: 'AMOLED • BT CALLING • 10-DAY BATTERY'
      },
      {
        title: 'Scene 3: Flash Launch Bonus',
        timestamp: '20-30s',
        description: 'Free extra silicone strap offer and zero downpayment EMI badge',
        onScreenText: 'LIMITED LAUNCH PRICE — BUY NOW!'
      }
    ],
    caption: 'Upgrade your wrist game today! 🚀 Curved AMOLED display, crystal clear Bluetooth calling, and 100+ sports modes. Launch offer expires midnight. Link in bio! ⚡',
    hashtags: ['#TechReels', '#SmartwatchDeals', '#GadgetReview', '#UnboxingReels', '#TrendingTech'],
    gradient: 'from-blue-600 via-indigo-600 to-violet-900'
  },
  {
    id: 'beauty',
    category: '💄 Salon, Spa & Skincare',
    productName: 'Bridal Glow Transformation',
    objective: '✨ Before / After',
    duration: '15s',
    voiceArtist: 'Ananya R. (Soft Glam Hindi)',
    language: 'Hindi/Hinglish',
    hook: 'Get glass skin for your wedding season in just 3 simple steps!',
    scenes: [
      {
        title: 'Scene 1: Relatable Skin Problem Hook',
        timestamp: '0-3s',
        description: 'Dull tired skin closeup with bold text: "Tired of stubborn tan & wedding stress?"',
        onScreenText: 'GET GLASS SKIN IN 3 STEPS ✨'
      },
      {
        title: 'Scene 2: Hydra-Facial Treatment',
        timestamp: '3-10s',
        description: 'Aesthetic soothing spa footage with gentle water jet & botanical serum',
        onScreenText: 'DEEP HYDRATION & DETOX'
      },
      {
        title: 'Scene 3: Radiant Bridal Glow & Booking CTA',
        timestamp: '10-15s',
        description: 'Stunning radiant bride smile with Social booking button & slot timer',
        onScreenText: 'BOOK BRIDAL PACKAGE ONLINE 💖'
      }
    ],
    caption: 'Turn heads on your special day! 👰 Experience our clinical Hydra-Glow bridal therapy. Slots booking fast for this wedding season. DM or Social us today! ✨💆‍♀️',
    hashtags: ['#BridalGlow', '#SkincareReels', '#SalonTransformation', '#WeddingPrep', '#GlassSkin'],
    gradient: 'from-pink-600 via-rose-600 to-purple-800'
  }
];

const reelFaqs = [
  {
    q: 'Do I need any video recording gear, cameras, or a microphone?',
    a: 'Not at all! You can generate high-converting video reels just by uploading product photos or typing a prompt. DhandaGrow AI automatically generates the visuals, animated kinetic text, voiceovers, and background music.'
  },
  {
    q: 'Does it support Indian regional languages and Hinglish?',
    a: 'Yes! DhandaGrow AI Reel Maker is built specifically for Indian businesses. We support natural-sounding AI voiceovers and captions in Hinglish, Hindi, Tamil, Telugu, Marathi, Gujarati, Bengali, and Indian-accented English.'
  },
  {
    q: 'What are kinetic captions, and do they really increase views?',
    a: 'Kinetic captions are word-by-word highlighted subtitles (made famous by Alex Hormozi and Ali Abdaal). Over 75% of Instagram users watch Reels on mute; kinetic captions keep viewers hooked and increase watch-time retention by up to 40%.'
  },
  {
    q: 'Can I choose my own video duration?',
    a: 'Yes. You can generate 15-second punchy offer reels (ideal for high-converting ads and sales), 30-second storytelling reels (ideal for engagement and viral hooks), or 60-second deep-dive feature reels.'
  },
  {
    q: 'Are the background music tracks copyright-safe for business ads?',
    a: 'Yes, 100%. All background music and audio tracks included in DhandaGrow AI are fully licensed and royalty-free, making them 100% safe for Instagram, YouTube Shorts, and Facebook commercial ads without copyright strikes.'
  },
  {
    q: 'How fast does the AI Reel Maker generate a complete video?',
    a: 'Once you click generate, the AI writes the hook, synthesizes the voiceover, syncs the footage, and renders the 1080p vertical video in approximately 60 seconds.'
  }
];

export default function ReelMakerPage() {
  const [activePreset, setActivePreset] = useState<ReelPreset>(reelPresets[0]);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const handleCopyCaption = () => {
    navigator.clipboard.writeText(`${activePreset.caption}\n\n${activePreset.hashtags.join(' ')}`);
    setCopiedCaption(true);
    setTimeout(() => setCopiedCaption(false), 2000);
  };

  return (
    <main className="min-h-screen overflow-x-clip bg-white dark:bg-background dark:text-white selection:bg-pink-600 selection:text-white">
      <Navbar />
      
      {/* 1. Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="pt-20 sm:pt-22 lg:pt-22 pb-8 lg:pb-10 overflow-hidden relative bg-gradient-to-b from-[#fdf8fa] via-white to-white dark:from-background dark:via-background dark:to-background"
      >
        {/* Subtle Decorative Gradient Glows (light mode only) */}
        <div className="dark:hidden absolute top-0 left-1/4 w-96 h-96 bg-pink-200/30 rounded-full blur-3xl pointer-events-none -translate-y-1/2" />
        <div className="dark:hidden absolute top-1/3 right-10 w-96 h-96 bg-violet-200/30 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 flex flex-col items-start min-w-0 relative z-20"
            >
              <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-white/10 shadow-sm border border-pink-200/80 dark:border-white/15 mb-4 max-w-full">
                <Video className="w-4 h-4 text-pink-500 shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-600 via-rose-500 to-violet-600">
                  AI Viral Video Engine
                </span>
              </div>
              
              <h1 className="text-[28px] min-[375px]:text-3xl sm:text-4xl lg:text-[40px] xl:text-[44px] font-bold text-slate-900 dark:text-white mb-3.5 tracking-tight leading-[1.1]">
                AI Reel Maker for <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-600 via-purple-600 to-violet-600">
                  High-Growth Brands
                </span>
              </h1>
              
              <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-200 leading-relaxed font-normal mb-5 max-w-xl">
                Turn simple product photos or prompts into viral Instagram Reels &amp; YouTube Shorts in 60 seconds. Auto-synced Hinglish voiceovers, Alex Hormozi-style kinetic captions, and high-converting hooks.
              </p>

              {/* Feature Value Pill Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-6 w-full max-w-2xl">
                {[
                  { label: 'Viral Hooks & 3-Scene Storyboard', icon: Clapperboard, bg: 'bg-pink-100 text-pink-600 dark:bg-pink-500/20 dark:text-pink-300' },
                  { label: 'Natural Regional & Hinglish Voices', icon: Mic2, bg: 'bg-purple-100 text-purple-600 dark:bg-purple-500/20 dark:text-purple-300' },
                  { label: 'Word-by-Word Kinetic Subtitles', icon: Subtitles, bg: 'bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300' },
                  { label: '1-Click Instagram & Facebook Export', icon: Share2, bg: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300' },
                ].map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: 0.1 + idx * 0.05 }}
                      whileHover={{ y: -4, scale: 1.02 }}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-white/95 dark:bg-white/5 border border-pink-100/90 dark:border-white/10 shadow-xs hover:border-pink-300/80 hover:shadow-md transition-all min-w-0"
                    >
                      <div className={`w-7 h-7 rounded-full ${item.bg} flex items-center justify-center shrink-0`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[11px] sm:text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap truncate">
                        {item.label}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
              
              <div className="flex flex-col sm:flex-row sm:flex-nowrap items-stretch sm:items-center gap-3 sm:gap-2.5 xl:gap-3 w-full max-w-full">
                <Link href="/login/user" className="w-full sm:w-auto max-w-full shrink-0">
                  <Button 
                    variant="default" 
                    size="lg" 
                    className="h-auto min-h-12 sm:h-12 py-3 sm:py-0 px-5 sm:px-6 lg:px-4 xl:px-6 text-sm lg:text-xs xl:text-sm shadow-xl shadow-pink-500/25 group font-bold rounded-full bg-gradient-to-r from-pink-600 via-purple-600 to-violet-600 hover:from-pink-700 hover:to-violet-700 border-0 cursor-pointer w-full sm:w-auto max-w-full whitespace-normal sm:whitespace-nowrap text-center"
                  >
                    <span className="flex items-center justify-center gap-2 text-white">
                      <span>Create Your First Reel Free</span>
                    </span>
                    <ArrowRight className="w-4 h-4 ml-1 shrink-0 group-hover:translate-x-1 transition-transform text-white" />
                  </Button>
                </Link>

                <a 
                  href="#reel-formats-showcase" 
                  className="inline-flex items-center justify-center min-h-12 sm:h-12 py-3 sm:py-0 px-5 sm:px-5 lg:px-3.5 xl:px-5 text-sm lg:text-xs xl:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-white/10 border border-slate-200 dark:border-white/15 hover:bg-slate-50 dark:hover:bg-white/15 hover:border-slate-300 rounded-full transition-colors text-center w-full sm:w-auto max-w-full whitespace-normal sm:whitespace-nowrap shrink-0"
                >
                  <span>Watch Sample Reels</span>
                </a>
              </div>
            </motion.div>
            
            {/* Right Hero Mockup */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0, y: [-5, 5, -5] }}
              transition={{
                opacity: { duration: 0.6 },
                x: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
                y: { duration: 5, repeat: Infinity, ease: 'easeInOut' },
              }}
              className="lg:col-span-6 relative z-10 min-w-0"
            >
              <div className="relative group flex items-center justify-center scale-105 sm:scale-110 lg:scale-[1.20] xl:scale-[1.24] lg:translate-x-4 xl:translate-x-5">
                <img 
                  src="/images/ai-reel-maker-hero.jpg" 
                  alt="DhandaGrow AI Reel Maker creating viral 9:16 Instagram Reel with Hinglish voiceover and multi-scene timeline" 
                  style={{
                    WebkitMaskImage: 'linear-gradient(to right, transparent 0%, #000 5%, #000 95%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 5%, #000 95%, transparent 100%)',
                    maskImage: 'linear-gradient(to right, transparent 0%, #000 5%, #000 95%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 5%, #000 95%, transparent 100%)',
                    WebkitMaskComposite: 'source-in',
                    maskComposite: 'intersect',
                  }}
                  className="w-full h-auto object-contain group-hover:scale-[1.015] transition-transform duration-500 select-none dark:hidden"
                />
                <img 
                  src="/images/ai-reel-maker-hero-dark.jpg" 
                  alt="DhandaGrow AI Reel Maker creating viral 9:16 Instagram Reel with Hinglish voiceover and multi-scene timeline" 
                  className="hidden dark:block w-full h-auto object-contain group-hover:scale-[1.015] transition-transform duration-500 select-none"
                />
              </div>
            </motion.div>

          </div>
        </div>
      </motion.section>

      {/* 2. Stats Section */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="py-8 border-y border-slate-100 bg-[#fffdfa] relative z-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 text-center">
            {[
              { value: '2M+', label: 'Reels & Shorts Generated' },
              { value: '4.8x', label: 'Average Watch Time Boost' },
              { value: '60s', label: 'Average Generation Time' },
              { value: '100%', label: 'Copyright-Safe Music' },
            ].map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 18, scale: 0.94 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -5, scale: 1.04, rotateX: 4, rotateY: -4 }}
                style={{ transformPerspective: 900 }}
                className="flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl border border-pink-200/40 dark:border-white/10 hover:border-pink-400/60 bg-white/60 dark:bg-white/[0.02] hover:bg-white dark:hover:bg-white/[0.05] hover:shadow-[0_14px_35px_-8px_rgba(236,72,153,0.28)] transition-all cursor-default min-w-0"
              >
                <h3 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-violet-600 mb-1.5 sm:mb-2 tracking-tight">
                  {stat.value}
                </h3>
                <p className="text-[11px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 3. Interactive Reel Simulator Widget */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-10 sm:py-14 bg-[#faf9f6] relative border-b border-pink-100/70 dark:border-white/10"
      >
        <div 
          className="absolute inset-0 pointer-events-none opacity-40 dark:opacity-10"
          style={{
            backgroundImage: `linear-gradient(to right, #f8e7ee 1px, transparent 1px), linear-gradient(to bottom, #f8e7ee 1px, transparent 1px)`,
            backgroundSize: '36px 36px'
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-center mb-6 sm:mb-8"
          >
            <span className="text-pink-600 dark:text-pink-400 font-bold text-xs sm:text-sm tracking-wider uppercase inline-block mb-2">
              Interactive Storyboard Simulator
            </span>
            <h2 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl lg:text-[40px] font-bold text-slate-900 tracking-tight leading-tight">
              Test DhandaGrow’s 3-Scene Reel Engine
            </h2>
            <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto mt-3 leading-relaxed">
              Click any business category below to see instant viral hooks, 3-scene storyboards, and AI Hinglish voiceover configurations.
            </p>
          </motion.div>

          {/* Preset Selector Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-6">
            {reelPresets.map((preset, idx) => {
              const isSelected = activePreset.id === preset.id;
              return (
                <motion.button
                  key={preset.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.35, delay: idx * 0.08 }}
                  whileHover={{ y: -3, scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setActivePreset(preset)}
                  className={`inline-flex items-center gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer max-w-full ${
                    isSelected
                      ? 'bg-gradient-to-r from-pink-600 to-violet-600 text-white shadow-lg shadow-pink-600/25 scale-105'
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-pink-300 hover:text-pink-600'
                  }`}
                >
                  <span>{preset.category}</span>
                </motion.button>
              );
            })}
          </div>

          {/* Interactive Workspace Card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="bg-white rounded-[28px] sm:rounded-[36px] border border-pink-200/80 shadow-xl shadow-pink-950/5 p-4 sm:p-8 lg:p-10 max-w-5xl mx-auto overflow-hidden"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activePreset.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
            
            {/* Top Config Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 p-3.5 sm:p-4 rounded-2xl bg-[#fdf8fa] dark:bg-white/5 border border-pink-100 dark:border-white/15 mb-6 sm:mb-8">
              <div className="min-w-0">
                <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Product</span>
                <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-white break-words">{activePreset.productName}</span>
              </div>
              <div className="min-w-0">
                <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Objective</span>
                <span className="text-xs sm:text-sm font-bold text-pink-600 dark:text-pink-400 break-words">{activePreset.objective}</span>
              </div>
              <div className="min-w-0">
                <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Duration</span>
                <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-white break-words">{activePreset.duration} (Vertical 9:16)</span>
              </div>
              <div className="min-w-0">
                <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider block">AI Voice</span>
                <span className="text-xs sm:text-sm font-bold text-purple-700 dark:text-purple-300 break-words">{activePreset.voiceArtist}</span>
              </div>
            </div>

            {/* Split View: Left Hook & 3 Scenes | Right Caption & Action */}
            <div className="grid md:grid-cols-12 gap-6 sm:gap-8 items-stretch">
              
              {/* Left: 3-Scene Storyboard */}
              <div className="md:col-span-7 flex flex-col space-y-4 min-w-0">
                
                {/* Hook Callout */}
                <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-transparent border border-pink-200/80 dark:border-pink-500/25">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Flame className="w-4 h-4 text-pink-600 dark:text-pink-400 shrink-0" />
                    <span className="text-[11px] sm:text-xs font-bold text-pink-700 dark:text-pink-400 uppercase tracking-wider">
                      Opening Hook (First 3 Seconds)
                    </span>
                  </div>
                  <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                    &ldquo;{activePreset.hook}&rdquo;
                  </p>
                </div>

                {/* 3 Scenes Timeline */}
                <div className="space-y-3">
                  {activePreset.scenes.map((scene, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: idx * 0.08 }}
                      whileHover={{ y: -3, x: 2 }}
                      className="p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-3 sm:gap-3.5 hover:bg-white dark:hover:bg-[#1e293b] hover:shadow-xs transition-all"
                    >
                      <div className="w-7 h-7 rounded-lg bg-pink-100 dark:bg-pink-500/20 dark:border dark:border-pink-500/30 flex items-center justify-center shrink-0 mt-0.5">
                        <span className="text-xs font-black text-pink-700 dark:text-pink-300">{idx + 1}</span>
                      </div>
                      <div className="w-full min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <h4 className="text-[13px] sm:text-sm font-bold text-slate-900">{scene.title}</h4>
                          <span className="text-[10px] sm:text-[11px] font-mono font-bold bg-slate-200/70 dark:bg-white/10 text-slate-700 dark:text-slate-200 border border-transparent dark:border-white/15 px-2 py-0.5 rounded shrink-0">
                            {scene.timestamp}
                          </span>
                        </div>
                        <p className="text-[13px] sm:text-sm text-slate-500 leading-relaxed font-normal mb-2">
                          {scene.description}
                        </p>
                        <span className="inline-block text-[11px] sm:text-xs font-bold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-500/15 px-2.5 py-0.5 rounded border border-purple-100/60 dark:border-purple-500/30 break-words max-w-full">
                          Text: {scene.onScreenText}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>

              </div>

              {/* Right: Caption, Hashtags & Action */}
              <motion.div whileHover={{ y: -4 }} className="md:col-span-5 flex flex-col justify-between bg-[#fffdfa] border border-pink-100 dark:border-white/15 rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-7 min-w-0">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] sm:text-xs font-bold text-pink-600 dark:text-pink-400 uppercase tracking-wider">
                      Auto-Generated Caption
                    </span>
                    <button
                      onClick={handleCopyCaption}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-pink-600 dark:hover:text-pink-400 bg-white border border-slate-200 px-3 py-1 rounded-lg transition-colors cursor-pointer shrink-0"
                    >
                      {copiedCaption ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-600">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-[13px] sm:text-sm text-slate-700 leading-relaxed font-normal bg-white p-3.5 sm:p-4 rounded-xl border border-slate-100 mb-4 whitespace-pre-line break-words">
                    {activePreset.caption}
                  </p>

                  <div className="mb-4">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                      Trending Reel Audio &amp; Tags
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {activePreset.hashtags.map((tag, idx) => (
                        <span key={idx} className="text-xs font-semibold text-pink-700 dark:text-pink-300 bg-pink-50 px-2.5 py-1 rounded-md border border-pink-100/70 dark:border-pink-500/30">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-pink-100 dark:border-white/15 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3">
                  <div className="text-xs sm:text-[13px] text-slate-500 font-medium">
                    Ready to render in full HD?
                  </div>
                  <Link href="/login/user" className="w-full sm:w-auto">
                    <Button size="sm" className="w-full sm:w-auto h-10 sm:h-9 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-full px-5 cursor-pointer shadow-md shadow-pink-500/20 text-xs sm:text-[13px]">
                      Create Full Reel
                    </Button>
                  </Link>
                </div>

              </motion.div>

            </div>
              </motion.div>
            </AnimatePresence>

          </motion.div>

        </div>
      </motion.section>

      {/* 4. Viral Reel Formats Showcase Section */}
      <motion.section
        id="reel-formats-showcase"
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-10 sm:py-14 bg-white relative"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-center mb-6 sm:mb-8"
          >
            <span className="text-pink-600 dark:text-pink-400 font-bold text-xs sm:text-sm tracking-wider uppercase inline-block mb-2">
              Formats That Go Viral
            </span>
            <h2 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl lg:text-[40px] font-bold text-slate-900 tracking-tight leading-tight">
              Curated for Instagram &amp; YouTube Algorithms
            </h2>
            <p className="text-slate-500 text-sm sm:text-base max-w-2xl mx-auto mt-3 font-normal leading-relaxed">
              From festive sales and food cravings to tech unboxings and bridal transformations — formats engineered for maximum views.
            </p>
          </motion.div>

          {/* Master Formats Collage Image */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -6, scale: 1.015, rotateX: 2, rotateY: -2 }}
            style={{ transformPerspective: 1100 }}
            className="relative max-w-[360px] sm:max-w-xl md:max-w-3xl lg:max-w-4xl mx-auto mb-8 rounded-[24px] sm:rounded-[32px] overflow-hidden border border-pink-200/70 hover:border-pink-400/70 shadow-2xl shadow-pink-950/10 hover:shadow-[0_28px_80px_rgba(236,72,153,0.3)] group transition-all duration-300"
          >
            {/* Gradient Flow Shimmer */}
            <motion.div
              animate={{ x: ['-100%', '200%'] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1.2 }}
              className="pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-pink-400/25 to-transparent skew-x-[-18deg] z-10"
            />
            <img 
              src="/images/ai-reel-formats-showcase.jpg" 
              alt="Viral Instagram Reel formats for Indian businesses: Festive fashion, gourmet biryani, tech review, and bridal glow" 
              className="w-full h-auto object-contain group-hover:scale-[1.02] transition-transform duration-500 select-none"
            />
          </motion.div>

          {/* 4 Format Highlights Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {[
              {
                title: 'Viral Hook + Flash Sale',
                desc: 'Pattern-interrupting opening hook with bold kinetic text to stop fast-scrolling shoppers within the first 1.5 seconds.',
                badge: '26.3K Likes',
                badgeColor: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
                cardHover: 'hover:border-rose-300 hover:shadow-rose-500/10',
                topBar: 'from-rose-400 via-pink-500 to-orange-500',
                glow: 'bg-rose-400/20',
                titleHover: 'group-hover:text-rose-600'
              },
              {
                title: 'Sizzling Culinary Teaser',
                desc: 'Mouthwatering sensory close-ups paired with upbeat regional music to trigger instant weekend cravings and delivery orders.',
                badge: '34.2K Likes',
                badgeColor: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
                cardHover: 'hover:border-amber-300 hover:shadow-amber-500/10',
                topBar: 'from-amber-400 via-orange-500 to-yellow-500',
                glow: 'bg-amber-400/20',
                titleHover: 'group-hover:text-amber-600'
              },
              {
                title: 'Gadget & Tech Teardown',
                desc: 'Curiosity-driven comparisons, pricing reveals, and feature breakdowns that generate massive comment section debate.',
                badge: '31.9K Likes',
                badgeColor: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
                cardHover: 'hover:border-blue-300 hover:shadow-blue-500/10',
                topBar: 'from-blue-400 via-indigo-500 to-sky-500',
                glow: 'bg-blue-400/20',
                titleHover: 'group-hover:text-blue-600'
              },
              {
                title: 'Before & After Transformation',
                desc: 'Social-proof transformations for salons, skincare, fitness, and home decor with high save and share velocity.',
                badge: '41.5K Likes',
                badgeColor: 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/30',
                cardHover: 'hover:border-purple-300 hover:shadow-purple-500/10',
                topBar: 'from-purple-400 via-fuchsia-500 to-pink-500',
                glow: 'bg-purple-400/20',
                titleHover: 'group-hover:text-purple-600'
              }
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -5, scale: 1.02 }}
                className={`group relative overflow-hidden bg-[#faf9f6] hover:bg-white dark:hover:bg-[#1b253d] border border-pink-200/60 dark:border-white/15 rounded-2xl p-5 sm:p-6 shadow-sm hover:shadow-xl transition-all duration-300 ease-out ${item.cardHover}`}
              >
                <div className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${item.topBar} opacity-55 group-hover:opacity-100 transition-opacity duration-300`} />
                <div className={`absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl opacity-30 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none ${item.glow}`} />
                <div className="relative z-10">
                  <span className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full inline-block border mb-3 ${item.badgeColor}`}>
                    {item.badge}
                  </span>
                  <h3 className={`font-serif text-base sm:text-lg font-semibold text-slate-900 mb-2 leading-snug transition-colors duration-300 ${item.titleHover}`}>
                    {item.title}
                  </h3>
                  <p className="text-[13px] sm:text-sm text-slate-600 leading-relaxed font-normal">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </motion.section>

      {/* 5. How It Works Section */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-10 sm:py-14 bg-[#fafbfc] border-y border-slate-100"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-center mb-8 sm:mb-10"
          >
            <span className="text-violet-600 dark:text-violet-400 font-bold text-xs sm:text-sm tracking-wider uppercase inline-block mb-2">
              Studio Walkthrough
            </span>
            <h2 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl lg:text-[40px] font-bold text-slate-900 tracking-tight leading-tight">
              Automated 3-Scene Production Pipeline
            </h2>
            <p className="text-slate-500 text-sm sm:text-base max-w-2xl mx-auto mt-3 font-normal leading-relaxed">
              From raw product photos to a finished 1080p vertical video with zero editing knowledge.
            </p>
          </motion.div>
          
          <div className="flex flex-col lg:flex-row items-center gap-8 sm:gap-12 lg:gap-14 xl:gap-16">
            
            {/* Left AI Editing Studio Visual */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -5 }}
              className="w-full lg:w-1/2"
            >
              <div className="max-w-[360px] sm:max-w-[440px] lg:max-w-[480px] mx-auto relative rounded-[24px] sm:rounded-[32px] overflow-hidden shadow-2xl border border-slate-200/80 group">
                <img 
                  src="/images/ai-reel-maker-workflow.jpg" 
                  alt="AI Reel Maker production studio with 3-scene storyboard, voiceover waveform, and Social order CTA" 
                  className="w-full h-auto object-cover group-hover:scale-[1.01] transition-transform duration-500"
                />
              </div>
            </motion.div>
            
            {/* Right Steps Walkthrough */}
            <div className="w-full lg:w-1/2 flex flex-col space-y-6 sm:space-y-8">
              
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.45, delay: 0 }}
                whileHover={{ y: -3, x: 3 }}
                className="flex gap-4 sm:gap-5 items-start"
              >
                <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-pink-100 dark:bg-pink-500/20 dark:border dark:border-pink-500/30 flex items-center justify-center shadow-xs">
                  <span className="text-base sm:text-lg font-black text-pink-700 dark:text-pink-300">1</span>
                </div>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-1.5">
                    Pick a product or input a campaign idea
                  </h3>
                  <p className="text-slate-600 text-[13px] sm:text-sm leading-relaxed font-normal">
                    Select an item from your catalog or describe your offer. AI auto-detects your selling points and writes 3 attention-grabbing hooks.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.45, delay: 0.08 }}
                whileHover={{ y: -3, x: 3 }}
                className="flex gap-4 sm:gap-5 items-start"
              >
                <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-violet-100 dark:bg-violet-500/20 dark:border dark:border-violet-500/30 flex items-center justify-center shadow-xs">
                  <span className="text-base sm:text-lg font-black text-violet-700 dark:text-violet-300">2</span>
                </div>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-1.5">
                    AI synthesizes voiceover &amp; syncs kinetic text
                  </h3>
                  <p className="text-slate-600 text-[13px] sm:text-sm leading-relaxed font-normal">
                    Choose an emotional Indian voice (Hinglish, Hindi, Tamil, etc.). AI adds animated word-by-word kinetic captions with emoji highlights.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.45, delay: 0.16 }}
                whileHover={{ y: -3, x: 3 }}
                className="flex gap-4 sm:gap-5 items-start"
              >
                <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-500/20 dark:border dark:border-emerald-500/30 flex items-center justify-center shadow-xs">
                  <span className="text-base sm:text-lg font-black text-emerald-700 dark:text-emerald-300">3</span>
                </div>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-1.5">
                    Auto-publish to Instagram &amp; YouTube Shorts
                  </h3>
                  <p className="text-slate-600 text-[13px] sm:text-sm leading-relaxed font-normal">
                    Export high-bitrate 1080p MP4 or schedule automatic publishing straight to your Instagram account with captions and viral hashtags included.
                  </p>
                </div>
              </motion.div>

              <div className="pt-2 sm:pt-4">
                <Link href="/login/user" className="inline-block w-full sm:w-auto max-w-full">
                  <Button className="h-auto min-h-12 py-3 px-5 sm:px-7 text-sm sm:text-base w-full sm:w-auto max-w-full whitespace-normal text-center rounded-full bg-gradient-to-r from-pink-600 via-purple-600 to-violet-600 hover:from-pink-700 hover:to-violet-700 text-white font-bold shadow-lg shadow-pink-500/20 cursor-pointer">
                    Generate Your First Video Now
                  </Button>
                </Link>
              </div>

            </div>
            
          </div>
        </div>
      </motion.section>

      {/* 6. Pro Reel Features Grid */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-10 sm:py-14 bg-slate-50 dark:bg-[#090b14] relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-slate-50 via-white to-slate-50 dark:from-[#090b14] dark:via-[#0d101d] dark:to-[#090b14]" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-center mb-6 sm:mb-8"
          >
            <span className="text-pink-600 dark:text-pink-400 font-bold text-xs sm:text-sm tracking-wider uppercase inline-block mb-2">
              Viral Growth Engine
            </span>
            <h2 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl lg:text-[40px] font-bold text-slate-900 dark:text-white tracking-tight leading-tight mb-4">
              Built to Keep Audiences Hooked Till the Last Second
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-2xl mx-auto font-normal leading-relaxed">
              Every feature is tuned around retention metrics, share velocity, and organic algorithmic reach.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {[
              {
                title: "Alex Hormozi-Style Kinetic Captions",
                desc: "Eye-catching word-by-word animated subtitles with dynamic color changes and emojis that keep mute-browsers reading.",
                badge: "Kinetic Text",
                icon: <Subtitles className="w-5 h-5" />,
                cardHover: "hover:border-amber-500/40 hover:shadow-amber-500/10",
                topBar: "from-amber-400 via-orange-500 to-yellow-500",
                glow: "bg-amber-500/20",
                iconWrap: "bg-amber-500/10 border-amber-500/25 text-[#fc9a5d] group-hover:bg-amber-500/20",
                badgeClass: "bg-amber-500/10 text-amber-300 border-amber-500/25",
                titleHover: "group-hover:text-amber-300"
              },
              {
                title: "50+ Indian Regional AI Voices",
                desc: "High-energy, authentic voices across Hindi, Hinglish, Tamil, Telugu, Marathi, Bengali, and English with zero robotic flatness.",
                badge: "50+ Voices",
                icon: <Mic2 className="w-5 h-5" />,
                cardHover: "hover:border-pink-500/40 hover:shadow-pink-500/10",
                topBar: "from-pink-400 via-rose-500 to-fuchsia-500",
                glow: "bg-pink-500/20",
                iconWrap: "bg-pink-500/10 border-pink-500/25 text-[#f0449b] group-hover:bg-pink-500/20",
                badgeClass: "bg-pink-500/10 text-pink-300 border-pink-500/25",
                titleHover: "group-hover:text-pink-300"
              },
              {
                title: "Dynamic B-Roll & Footage Matching",
                desc: "AI intelligently cuts between macro product shots, lifestyle scenes, and animated call-to-actions to maximize visual motion.",
                badge: "Smart Cuts",
                icon: <Layers className="w-5 h-5" />,
                cardHover: "hover:border-purple-500/40 hover:shadow-purple-500/10",
                topBar: "from-purple-400 via-fuchsia-500 to-indigo-500",
                glow: "bg-purple-500/20",
                iconWrap: "bg-purple-500/10 border-purple-500/25 text-[#be32ff] group-hover:bg-purple-500/20",
                badgeClass: "bg-purple-500/10 text-purple-300 border-purple-500/25",
                titleHover: "group-hover:text-purple-300"
              },
              {
                title: "Beat-Synced Background Audio",
                desc: "Thousands of royalty-free, trending audio tracks auto-synced to cut precisely on the beat drops and scene transitions.",
                badge: "Audio Sync",
                icon: <Music className="w-5 h-5" />,
                cardHover: "hover:border-blue-500/40 hover:shadow-blue-500/10",
                topBar: "from-blue-400 via-sky-500 to-indigo-500",
                glow: "bg-blue-500/20",
                iconWrap: "bg-blue-500/10 border-blue-500/25 text-blue-400 group-hover:bg-blue-500/20",
                badgeClass: "bg-blue-500/10 text-blue-300 border-blue-500/25",
                titleHover: "group-hover:text-blue-300"
              },
              {
                title: "1-Click Multi-Platform Resizing",
                desc: "Seamless 9:16 vertical exports ready for Instagram Reels, YouTube Shorts, and Facebook Video Ads without letterboxing.",
                badge: "9:16 Export",
                icon: <Video className="w-5 h-5" />,
                cardHover: "hover:border-emerald-500/40 hover:shadow-emerald-500/10",
                topBar: "from-emerald-400 via-teal-500 to-emerald-500",
                glow: "bg-emerald-500/20",
                iconWrap: "bg-emerald-500/10 border-emerald-500/25 text-emerald-400 group-hover:bg-emerald-500/20",
                badgeClass: "bg-emerald-500/10 text-emerald-300 border-emerald-500/25",
                titleHover: "group-hover:text-emerald-300"
              },
              {
                title: "Direct Social Order CTAs",
                desc: "Overlay custom Social contact stickers, discount vouchers, and bio link animations directly on the closing screen.",
                badge: "Direct CTA",
                icon: <Share2 className="w-5 h-5" />,
                cardHover: "hover:border-rose-500/40 hover:shadow-rose-500/10",
                topBar: "from-rose-400 via-pink-500 to-orange-500",
                glow: "bg-rose-500/20",
                iconWrap: "bg-rose-500/10 border-rose-500/25 text-pink-400 group-hover:bg-rose-500/20",
                badgeClass: "bg-rose-500/10 text-rose-300 border-rose-500/25",
                titleHover: "group-hover:text-rose-300"
              }
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.4, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -5, scale: 1.02, rotateX: 2, rotateY: -2 }}
                style={{ transformPerspective: 1000 }}
                className={`group relative overflow-hidden bg-white dark:bg-gradient-to-br dark:from-[#171d31] dark:via-[#121726] dark:to-[#0d111d] border border-slate-200 dark:border-white/10 rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-sm dark:shadow-lg hover:shadow-2xl transition-all duration-300 ease-out ${feature.cardHover}`}
              >
                <div className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${feature.topBar} opacity-75 group-hover:opacity-100 transition-opacity duration-300 overflow-hidden`}>
                  <motion.div
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: (idx % 3) * 0.35, repeatDelay: 0.7 }}
                    className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/90 to-transparent"
                  />
                </div>
                <div className={`absolute -top-12 -right-12 w-36 h-36 rounded-full blur-3xl opacity-35 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none ${feature.glow}`} />
                <div className="relative z-10">
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 shadow-sm group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300 ease-out ${feature.iconWrap}`}>
                      {feature.icon}
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium border ${feature.badgeClass}`}>
                      {feature.badge}
                    </span>
                  </div>
                  <h3 className={`text-base sm:text-lg font-semibold text-slate-900 dark:text-white mb-2 tracking-tight transition-colors duration-300 ${feature.titleHover}`}>
                    {feature.title}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[13px] sm:text-sm font-normal">
                    {feature.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 7. FAQs Section */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-10 sm:py-14 bg-[#faf9f6] border-b border-pink-100/70 dark:border-white/10"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-6 sm:mb-8"
          >
            <span className="text-pink-600 dark:text-pink-400 font-bold text-xs sm:text-sm tracking-wider uppercase inline-block mb-2">
              Reel Creation FAQs
            </span>
            <h2 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl lg:text-[40px] font-bold text-slate-900 tracking-tight leading-tight">
              Frequently Asked Questions
            </h2>
          </motion.div>

          <div className="space-y-4">
            {reelFaqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  whileHover={{ y: -3 }}
                  className="bg-white border border-pink-200/60 dark:border-white/15 rounded-2xl overflow-hidden transition-shadow shadow-xs"
                >
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full p-4 sm:p-5 lg:p-6 text-left flex items-center justify-between gap-4 font-bold text-slate-900 hover:text-pink-600 dark:hover:text-pink-400 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base leading-snug">
                      {faq.q}
                    </span>
                    <ChevronDown className={`w-5 h-5 text-pink-600 dark:text-pink-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="faq-body"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 sm:px-5 lg:px-6 pb-4 sm:pb-5 lg:pb-6 text-[13px] sm:text-sm text-slate-600 leading-relaxed font-normal border-t border-slate-100 pt-3">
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
      
      {/* 8. Call To Action (CTA) */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-10 sm:py-14 bg-white relative"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -4 }}
            className="bg-gradient-to-br from-pink-600 via-purple-600 to-violet-700 rounded-[28px] sm:rounded-[44px] p-6 sm:p-12 md:p-16 text-center relative overflow-hidden shadow-2xl"
          >
            <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 blur-[100px] rounded-full pointer-events-none -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-black/10 blur-[100px] rounded-full pointer-events-none translate-y-1/2 -translate-x-1/2" />
            
            <h2 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl lg:text-[40px] font-black text-white mb-5 relative z-10 tracking-tight leading-tight">
              Ready to Go Viral on Instagram &amp; Shorts?
            </h2>
            <p className="text-white/95 text-sm sm:text-base max-w-2xl mx-auto mb-8 relative z-10 font-normal leading-relaxed">
              Join thousands of business founders and marketers who create studio-quality reels in seconds with DhandaGrow AI.
            </p>
            <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/login/user" className="w-full sm:w-auto max-w-full">
                <Button 
                  size="lg" 
                  className="h-auto min-h-13 sm:min-h-14 py-3 px-5 sm:px-10 text-sm sm:text-base w-full sm:w-auto max-w-full whitespace-normal text-center font-bold rounded-full !text-purple-900 !bg-none bg-[#fefeff] hover:bg-slate-100 border-0 shadow-xl cursor-pointer"
                >
                  <span>Generate Your First Reel Free</span>
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </motion.section>

      <Footer />
    </main>
  );
}
