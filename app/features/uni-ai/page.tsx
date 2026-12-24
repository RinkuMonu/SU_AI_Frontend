'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { FeatureExpansionSections } from '@/components/FeatureExpansionSections';
import { FeatureShowcaseSection } from '@/components/FeatureShowcaseSection';
import {
  Bot,
  Mic,
  Sparkles,
  Zap,
  ArrowRight,
  Eye,
  CheckCircle2,
  Share2,
  Video,
  Camera,
  MessageCircle,
  QrCode,
  Globe,
  LineChart,
  Megaphone,
  ShieldCheck,
  TrendingUp,
  Clock,
  Layers,
  Cpu
} from 'lucide-react';

export default function UNIAIPage() {
  const [activeTab, setActiveTab] = useState<'cockpit' | 'architecture' | 'execution'>('cockpit');
  const [spotlightStat, setSpotlightStat] = useState(0);
  const [hoveredStat, setHoveredStat] = useState<number | null>(null);

  useEffect(() => {
    if (hoveredStat !== null) return;
    const timer = setInterval(() => {
      setSpotlightStat((prev) => (prev + 1) % 4);
    }, 2200);
    return () => clearInterval(timer);
  }, [hoveredStat]);

  return (
    <main className="min-h-screen overflow-x-clip bg-white dark:bg-[#070B14] text-slate-900 dark:text-slate-100 font-sans selection:bg-cyan-500 selection:text-black">
      <Navbar />

      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative pt-20 sm:pt-24 lg:pt-24 pb-10 lg:pb-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden"
      >
        {/* Glow ambient background lights */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-gradient-to-tr from-cyan-500/20 via-violet-600/12 to-emerald-500/15 blur-[150px] rounded-full pointer-events-none -z-10" />
        <div className="absolute top-1/3 right-10 w-[400px] h-[400px] bg-blue-500/12 blur-[120px] rounded-full pointer-events-none -z-10" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center mb-10 lg:mb-12">
          {/* Left Column: Copy, Capabilities & CTAs */}
          <div className="lg:col-span-6 text-center lg:text-left">
            {/* Eyebrow badge */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 mb-5 backdrop-blur-md shadow-[0_0_20px_rgba(6,182,212,0.2)]"
            >
              <Bot className="w-4 h-4 text-cyan-600 dark:text-cyan-400 animate-pulse" />
              <span className="text-xs font-medium uppercase tracking-wider">
                DhandaGrow AI • UNI AI™
              </span>
              <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-cyan-500 dark:bg-cyan-400" />
              <span className="hidden sm:inline-block text-[11px] text-cyan-700 dark:text-cyan-200/80 font-normal">
                Autonomous AI Co-Founder
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="text-3xl sm:text-5xl lg:text-[3.25rem] font-normal tracking-tight leading-[1.1] text-slate-900 dark:text-white mb-4"
            >
              Speak in Hinglish.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 via-teal-600 to-violet-600 dark:from-cyan-400 dark:via-teal-300 dark:to-violet-400">
                Watch Your Business Run Autonomously.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="text-base sm:text-lg text-slate-600 dark:text-slate-300/90 leading-relaxed mb-6 max-w-2xl mx-auto lg:mx-0 font-normal"
            >
              UNI isn&apos;t just a chatbot. It&apos;s the central intelligence director of DhandaGrow AI. Speak or chat with UNI in natural Hinglish, and watch it coordinate AI Reels, Photoshoots, Social broadcasts, and Leads CRM simultaneously.
            </motion.p>

            {/* Core Command Modules Bar */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-2 mb-7"
            >
              <span className="text-xs text-slate-600 dark:text-slate-400 font-normal mr-1">Command Capabilities:</span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-xs font-medium text-cyan-700 dark:text-cyan-300">
                <Mic className="w-3.5 h-3.5" /> Hinglish Voice Commands
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-xs font-medium text-violet-700 dark:text-violet-300">
                <Zap className="w-3.5 h-3.5" /> 6-Engine Orchestration
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                <MessageCircle className="w-3.5 h-3.5" /> Morning Social Briefs
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/20 text-xs font-medium text-pink-700 dark:text-pink-300">
                <QrCode className="w-3.5 h-3.5" /> Dynamic UPI Tracking
              </span>
            </motion.div>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.32 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5"
            >
              <Button
                size="lg"
                className="w-full sm:w-auto h-12 sm:h-13 px-7 text-sm sm:text-base rounded-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium shadow-[0_0_25px_rgba(6,182,212,0.35)] transition-all hover:scale-105 border-0"
                asChild
              >
                <Link href="/login/user">
                  <Sparkles className="w-4 h-4 mr-2" /> Talk to UNI AI Free
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto h-12 sm:h-13 px-7 text-sm sm:text-base rounded-full border-slate-300 bg-white text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/80 dark:text-white dark:hover:bg-slate-800 backdrop-blur-md"
                onClick={() => {
                  const el = document.getElementById('uni-showcase');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <Eye className="w-4 h-4 mr-2 text-cyan-500 dark:text-cyan-400" /> Explore Cockpit & Execution
              </Button>
            </motion.div>
          </div>

          {/* Right Column: Theme-Adaptive UNI AI Illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2 }}
            className="lg:col-span-6 relative flex items-center justify-center"
          >
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              className="w-full flex items-center justify-center"
            >
              <img
                src="/images/uni-ai-hero.jpg"
                alt="DhandaGrow UNI AI Autonomous Orchestration & Analytics Hub"
                className="w-full max-w-[580px] h-auto object-contain mix-blend-multiply dark:hidden select-none"
              />
              <img
                src="/images/uni-ai-hero-dark.jpg"
                alt="DhandaGrow UNI AI Autonomous Orchestration & Analytics Hub Dark Mode"
                className="w-full max-w-[580px] h-auto object-contain hidden dark:block mix-blend-lighten select-none"
              />
            </motion.div>
          </motion.div>
        </div>

        {/* Metrics Pill Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 text-center">
          {[
            { value: '< 3 Sec', label: 'Speech-to-Execution', grad: 'from-cyan-600 via-teal-500 to-violet-600 dark:from-cyan-400 dark:via-teal-300 dark:to-violet-400' },
            { value: '6 Engines', label: 'Simultaneous Swarm', grad: 'from-violet-600 to-cyan-600 dark:from-violet-400 dark:to-cyan-400' },
            { value: '100% Hinglish', label: 'Voice & Audio Native', grad: 'from-emerald-600 to-teal-500 dark:from-emerald-400 dark:to-teal-300' },
            { value: '4.2x Faster', label: 'Campaign Go-Live', grad: 'from-teal-600 to-violet-600 dark:from-teal-300 dark:to-violet-400' },
          ].map((stat, idx) => {
            const isHighlighted = (hoveredStat ?? spotlightStat) === idx;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 18, scale: 0.94 }}
                animate={
                  isHighlighted
                    ? { opacity: 1, y: -5, scale: 1.04, rotateX: 4, rotateY: -4 }
                    : { opacity: 1, y: 0, scale: 1, rotateX: 0, rotateY: 0 }
                }
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -5, scale: 1.04, rotateX: 4, rotateY: -4 }}
                onHoverStart={() => setHoveredStat(idx)}
                onHoverEnd={() => setHoveredStat(null)}
                style={{ transformPerspective: 900 }}
                className={`flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl border backdrop-blur-xl transition-colors duration-200 cursor-default min-w-0 ${
                  isHighlighted
                    ? 'border-cyan-400/70 dark:border-cyan-400/60 bg-white dark:bg-slate-900/95 shadow-[0_14px_35px_-8px_rgba(6,182,212,0.32)]'
                    : 'border-cyan-200/40 dark:border-white/10 bg-white/75 dark:bg-slate-900/60 hover:border-cyan-400/60 hover:bg-white dark:hover:bg-slate-900/90'
                }`}
              >
                <h3 className={`text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r ${stat.grad} mb-1.5 tracking-tight`}>
                  {stat.value}
                </h3>
                <p className="text-[11px] sm:text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  {stat.label}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* View Switcher Tabs */}
        <motion.div
          id="uni-showcase"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.5 }}
          className="mt-16 flex flex-wrap items-center justify-center gap-3"
        >
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setActiveTab('cockpit')}
            className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium flex items-center gap-2 transition-all ${
              activeTab === 'cockpit'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.4)]'
                : 'bg-slate-100 dark:bg-slate-900/90 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800'
            }`}
          >
            <Bot className="w-4 h-4" />
            Conversational AI Cockpit
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setActiveTab('architecture')}
            className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium flex items-center gap-2 transition-all ${
              activeTab === 'architecture'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.4)]'
                : 'bg-slate-100 dark:bg-slate-900/90 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800'
            }`}
          >
            <Layers className="w-4 h-4" />
            Multi-Agent Swarm Ecosystem
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setActiveTab('execution')}
            className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium flex items-center gap-2 transition-all ${
              activeTab === 'execution'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.4)]'
                : 'bg-slate-100 dark:bg-slate-900/90 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800'
            }`}
          >
            <Zap className="w-4 h-4" />
            Live Voice Execution Ripple
          </motion.button>
        </motion.div>

        {/* Main Showcase Container */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.55 }}
          className="mt-8 relative rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/80 shadow-lg dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] overflow-hidden backdrop-blur-2xl"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
          {activeTab === 'cockpit' ? (
            /* HD SaaS Cockpit View */
            <div className="p-4 sm:p-8 flex flex-col items-center">
              <div className="w-full relative rounded-2xl overflow-hidden border border-slate-800 shadow-2xl group">
                <Image
                  src="/images/uni-ai-cockpit-hero.jpg"
                  alt="DhandaGrow UNI AI Autonomous Co-Founder Cockpit"
                  width={1400}
                  height={800}
                  className="w-full h-auto object-cover rounded-xl transition-all duration-700 group-hover:scale-[1.01]"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-8">
                  <p className="text-sm text-slate-200">
                    Real-time UNI AI Cockpit: Natural Hinglish voice prompt decomposes into simultaneous reel creation, Social broadcasting, CRM listening, and storefront discount launch.
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <CheckCircle2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                <span>Connected to OpenAI Audio & Intelligence, Official Meta Cloud API & Razorpay Instant Settlement</span>
              </div>
            </div>
          ) : activeTab === 'architecture' ? (
            /* Multi-Agent Swarm View */
            <div className="p-4 sm:p-8 flex flex-col items-center">
              <div className="w-full relative rounded-2xl overflow-hidden border border-slate-800 shadow-2xl group">
                <Image
                  src="/images/brand-brain-cross-tool-sync.jpg"
                  alt="DhandaGrow UNI AI Multi-Agent Swarm Orchestration"
                  width={1400}
                  height={800}
                  className="w-full h-auto object-cover rounded-xl transition-all duration-700 group-hover:scale-[1.01]"
                />
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>UNI AI simultaneously orchestrates AI Reel Studio, Photoshoots, Social CRM & Ad Creator</span>
              </div>
            </div>
          ) : (
            /* Live Voice Execution Ripple (Pure Non-Clickable Display Showcase) */
            <div className="p-6 sm:p-10 select-none pointer-events-none">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.45 }}
                className="text-center max-w-2xl mx-auto mb-10"
              >
                <span className="text-xs font-medium text-cyan-600 dark:text-cyan-400 uppercase tracking-widest block mb-2">
                  1 Voice Command • 4 Simultaneous Executions
                </span>
                <h3 className="text-2xl sm:text-3xl font-normal text-slate-900 dark:text-white">
                  The UNI AI Execution Ripple
                </h3>
              </motion.div>

              {/* Sample Voice Instruction Box */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.45, delay: 0.06 }}
                className="max-w-3xl mx-auto p-5 rounded-2xl bg-white dark:bg-slate-900 border border-cyan-500/30 shadow-sm dark:shadow-none mb-8 flex items-center gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 flex items-center justify-center shrink-0">
                  <Mic className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-0.5">
                    User Voice Note (Hinglish):
                  </span>
                  <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
                    &quot;UNI, agle hafte Dhanteras jewellery aur bridal Banarasi saree par 15% discount ke sath Meta ads, Social broadcast aur landing page schedule kardo!&quot;
                  </p>
                </div>
              </motion.div>

              {/* 4 Simultaneous Execution Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.4, delay: 0 }}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none"
                >
                  <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 flex items-center justify-center mb-3">
                    <Video className="w-5 h-5" />
                  </div>
                  <h4 className="font-medium text-slate-900 dark:text-white text-sm mb-1">1. AI Reel Maker</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Rendered 3 viral 9:16 Instagram Reels with festive Hindi voiceover, dynamic subtitles, and beat-sync music.
                  </p>
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-rose-600 dark:text-rose-400 mt-3">
                    <CheckCircle2 className="w-3 h-3" /> 3 Reels Scheduled
                  </span>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.4, delay: 0.08 }}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center mb-3">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <h4 className="font-medium text-slate-900 dark:text-white text-sm mb-1">2. Social AI</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Prepared 340 personalized broadcast messages with festive product cards and instant UPI checkout QR links.
                  </p>
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400 mt-3">
                    <CheckCircle2 className="w-3 h-3" /> Ready to Broadcast
                  </span>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.4, delay: 0.16 }}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none"
                >
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 flex items-center justify-center mb-3">
                    <Globe className="w-5 h-5" />
                  </div>
                  <h4 className="font-medium text-slate-900 dark:text-white text-sm mb-1">3. Storefront Sale</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Automatically updated live prices, applied 15% discount banner, and locked stock across 65 bridal jewellery SKUs.
                  </p>
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-cyan-600 dark:text-cyan-400 mt-3">
                    <CheckCircle2 className="w-3 h-3" /> Live Storefront
                  </span>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.4, delay: 0.24 }}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none"
                >
                  <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 flex items-center justify-center mb-3">
                    <LineChart className="w-5 h-5" />
                  </div>
                  <h4 className="font-medium text-slate-900 dark:text-white text-sm mb-1">4. CRM Tracking</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Set up multi-channel lead tracking and assigned sales reps to close inbound buyer DMs with automated follow-ups.
                  </p>
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-purple-600 dark:text-purple-400 mt-3">
                    <CheckCircle2 className="w-3 h-3" /> Active Listening
                  </span>
                </motion.div>
              </div>
            </div>
          )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </motion.section>

      {/* 6 Core Superpowers Grid */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="py-20 lg:py-28 bg-slate-50 dark:bg-[#04070D] border-t border-slate-200 dark:border-slate-800/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="text-xs font-medium text-cyan-600 dark:text-cyan-400 uppercase tracking-widest block mb-3">
              Autonomous Business Command
            </span>
            <h2 className="text-3xl sm:text-5xl font-normal text-slate-900 dark:text-white tracking-tight mb-4">
              More Than a Chatbot. A True Digital Co-Founder.
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg">
              UNI doesn&apos;t stop at giving advice. It has hands on the wheel of your entire DhandaGrow marketing and sales suite.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: 'Voice-First Hinglish Native',
                badge: 'Hinglish Voice AI',
                description:
                  'Send voice notes while traveling or in your showroom. UNI understands casual Indian business vocabulary, festive dates, and Hindi idioms seamlessly.',
                Icon: Mic,
                cardClass: 'border-cyan-500/25 hover:border-cyan-400/55 hover:shadow-cyan-500/15',
                topBar: 'from-cyan-400 via-sky-400 to-teal-400',
                glow: 'bg-cyan-500/20',
                iconWrap: 'bg-cyan-500/15 border-cyan-400/30 text-cyan-400 group-hover:bg-cyan-500/25',
                badgeClass: 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-400/30',
                titleHover: 'group-hover:text-cyan-700 dark:group-hover:text-cyan-300',
                footer: 'Understands Hindi & Hinglish voice notes',
                dot: 'bg-cyan-400',
              },
              {
                title: 'Multi-Agent Swarm Controller',
                badge: '6-Engine Swarm',
                description:
                  'UNI commands the AI Reel Maker, Photoshoots, Ad Generator, and Leads CRM. One instruction triggers a coordinated multi-channel rollout.',
                Icon: Zap,
                cardClass: 'border-violet-500/25 hover:border-violet-400/55 hover:shadow-violet-500/15',
                topBar: 'from-violet-400 via-purple-400 to-fuchsia-400',
                glow: 'bg-violet-500/20',
                iconWrap: 'bg-violet-500/15 border-violet-400/30 text-violet-400 group-hover:bg-violet-500/25',
                badgeClass: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-400/30',
                titleHover: 'group-hover:text-violet-700 dark:group-hover:text-violet-300',
                footer: 'Runs Reels, Ads & CRM in parallel',
                dot: 'bg-violet-400',
              },
              {
                title: 'Proactive Social Morning Briefs',
                badge: 'Daily Briefs',
                description:
                  'UNI alerts you before you even ask: "Good morning! Yesterday\'s reel drove 14 inquiries and ₹34,000 in sales. Should I boost it today with ₹500 ad spend?"',
                Icon: MessageCircle,
                cardClass: 'border-emerald-500/25 hover:border-emerald-400/55 hover:shadow-emerald-500/15',
                topBar: 'from-emerald-400 via-teal-400 to-cyan-400',
                glow: 'bg-emerald-500/20',
                iconWrap: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-400 group-hover:bg-emerald-500/25',
                badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/30',
                titleHover: 'group-hover:text-emerald-700 dark:group-hover:text-emerald-300',
                footer: 'Proactive sales & boost alerts',
                dot: 'bg-emerald-400',
              },
              {
                title: 'Direct UPI & Revenue Attribution',
                badge: 'Rupee Tracking',
                description:
                  'Unlike ChatGPT which only writes copy, UNI tracks the entire money flow from reel view to customer Customer chat and Razorpay UPI settlement.',
                Icon: QrCode,
                cardClass: 'border-pink-500/25 hover:border-pink-400/55 hover:shadow-pink-500/15',
                topBar: 'from-pink-400 via-fuchsia-400 to-rose-400',
                glow: 'bg-pink-500/20',
                iconWrap: 'bg-pink-500/15 border-pink-400/30 text-pink-400 group-hover:bg-pink-500/25',
                badgeClass: 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-500/15 dark:text-pink-300 dark:border-pink-400/30',
                titleHover: 'group-hover:text-pink-700 dark:group-hover:text-pink-300',
                footer: 'Full funnel from Reel to Razorpay UPI',
                dot: 'bg-pink-400',
              },
              {
                title: 'Strategic Profit Planning',
                badge: 'Growth Math',
                description:
                  'Ask UNI: "How do I double my online saree orders for Karwa Chauth?" and get a mathematical plan covering photoshoot sets, ad budget, and DM follow-ups.',
                Icon: TrendingUp,
                cardClass: 'border-amber-500/25 hover:border-amber-400/55 hover:shadow-amber-500/15',
                topBar: 'from-amber-400 via-orange-400 to-yellow-400',
                glow: 'bg-amber-500/20',
                iconWrap: 'bg-amber-500/15 border-amber-400/30 text-amber-400 group-hover:bg-amber-500/25',
                badgeClass: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/30',
                titleHover: 'group-hover:text-amber-700 dark:group-hover:text-amber-300',
                footer: 'Actionable budget & order roadmaps',
                dot: 'bg-amber-400',
              },
              {
                title: 'Emergency Pause & Flash Sales',
                badge: 'Instant Control',
                description:
                  'If an item runs out of stock, say: "UNI, pause the Banarasi saree ads and launch an emergency 24-hr flash sale on velvet mojaris instead."',
                Icon: ShieldCheck,
                cardClass: 'border-teal-500/25 hover:border-teal-400/55 hover:shadow-teal-500/15',
                topBar: 'from-teal-400 via-emerald-400 to-cyan-400',
                glow: 'bg-teal-500/20',
                iconWrap: 'bg-teal-500/15 border-teal-400/30 text-teal-400 group-hover:bg-teal-500/25',
                badgeClass: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-400/30',
                titleHover: 'group-hover:text-teal-700 dark:group-hover:text-teal-300',
                footer: '1-sentence ad pause & flash offers',
                dot: 'bg-teal-400',
              },
            ].map((card, index) => {
              const Icon = card.Icon;
              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.4, delay: index * 0.08 }}
                  whileHover={{ y: -5 }}
                  className={`group relative overflow-hidden flex flex-col justify-between p-7 rounded-3xl bg-white dark:bg-gradient-to-br dark:from-[#171d31] dark:via-[#121726] dark:to-[#0d111d] border shadow-sm hover:-translate-y-1.5 hover:shadow-xl dark:shadow-lg dark:hover:shadow-2xl transition-all duration-300 ease-out text-left ${card.cardClass}`}
                >
                  <div className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${card.topBar} opacity-55 group-hover:opacity-100 transition-opacity duration-300`} />
                  <div className={`absolute -top-12 -right-12 w-36 h-36 rounded-full blur-3xl opacity-35 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none ${card.glow}`} />

                  <div className="relative z-10">
                    <div className="flex items-start justify-between gap-3 mb-5">
                      <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 shadow-sm group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300 ease-out ${card.iconWrap}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium border ${card.badgeClass}`}>
                        {card.badge}
                      </span>
                    </div>

                    <h3 className={`text-lg font-medium text-slate-900 dark:text-white mb-2 transition-colors duration-300 ${card.titleHover}`}>
                      {card.title}
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400 text-[13px] leading-relaxed">
                      {card.description}
                    </p>
                  </div>

                  <div className="relative z-10 mt-5 pt-4 border-t border-slate-100 dark:border-white/5 flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${card.dot}`} />
                    <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300/80">
                      {card.footer}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Feature Showcase & Expansion Sections */}
      <FeatureShowcaseSection feature="uni-ai" />
      <FeatureExpansionSections feature="uni-ai" />

      {/* Bottom CTA */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="py-14 sm:py-20 lg:py-24 bg-slate-50 dark:bg-gradient-to-b dark:from-[#070B14] dark:to-[#04070D] text-center text-slate-900 dark:text-white relative overflow-hidden"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[240px] sm:w-[600px] sm:h-[400px] bg-cyan-500/15 blur-[150px] rounded-full pointer-events-none -z-10" />

        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.55 }}
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-700 dark:text-cyan-400 text-xs font-medium uppercase tracking-wider mb-5 sm:mb-6">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Start Free Today
          </div>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-normal tracking-tight mb-5 sm:mb-6 leading-tight">
            Talk to UNI AI Today. Experience the Future of Business Management.
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg lg:text-xl mb-8 sm:mb-10 max-w-2xl mx-auto">
            Say goodbye to fragmented tools. Command your entire marketing and sales engine with a single voice note.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              size="lg"
              className="w-full sm:w-auto h-13 sm:h-16 px-8 sm:px-10 text-base sm:text-lg rounded-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium shadow-[0_0_40px_rgba(6,182,212,0.35)] transition-all hover:scale-105 border-0"
              asChild
            >
              <Link href="/login/user">Launch UNI AI Free</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="w-full sm:w-auto h-16 px-8 text-lg rounded-full border-slate-300 bg-white text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900/80 dark:text-white dark:hover:bg-slate-800"
              asChild
            >
              <Link href="/features/brand-brain">Explore Brand Brain</Link>
            </Button>
          </div>
        </motion.div>
      </motion.section>

      <Footer />
    </main>
  );
}
