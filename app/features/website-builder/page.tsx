'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { FeatureExpansionSections } from '@/components/FeatureExpansionSections';
import { FeatureShowcaseSection } from '@/components/FeatureShowcaseSection';
import { VoiceInputButton } from '@/components/ui/VoiceInput';
import { useAuth } from '@/components/auth/AuthProvider';
import { getDashboardRouteForRole } from '@/lib/role-routing';
import { 
  Globe, 
  Wand2, 
  Layout, 
  Smartphone, 
  Search, 
  Zap, 
  Code, 
  ArrowRight, 
  Gauge, 
  CheckCircle2, 
  Mic, 
  Send, 
  Palette, 
  ShoppingBag, 
  Download, 
  Maximize2, 
  RotateCcw, 
  Monitor, 
  Tablet, 
  Check, 
  Bot, 
  Sparkles, 
  Lock, 
  ExternalLink,
  MessageCircle,
  Clock,
  Layers,
  ChevronRight
} from 'lucide-react';

interface WebsitePreset {
  id: string;
  name: string;
  tag: string;
  businessName: string;
  domain: string;
  industry: string;
  city: string;
  primaryColor: string;
  heroHeadline: string;
  heroSubtitle: string;
  heroCta: string;
  heroImage: string;
  chatUserPrompt: string;
  chatAiReply: string;
  items: {
    title: string;
    description: string;
    price: string;
    image: string;
  }[];
}

const websitePresets: WebsitePreset[] = [
  {
    id: 'ethnic-boutique',
    name: 'Ethnic Wear & Boutique',
    tag: '👗 Fashion & Apparel',
    businessName: 'Shyamal & Kumkum Boutique',
    domain: 'shyamal-kumkum.dhandagrow.site',
    industry: 'Royal Banarasi Silk Sarees & Designer Lehengas',
    city: 'Jaipur, Rajasthan',
    primaryColor: '#d97706',
    heroHeadline: 'Royal Banarasi Silk & Handcrafted Bridal Wear',
    heroSubtitle: 'Handwoven heritage sarees, pure Banarasi silk, and custom bridal lehengas crafted for life’s grandest celebrations.',
    heroCta: 'Explore Collection 🛍️',
    heroImage: '/images/royal-ethnic-banner.jpg',
    chatUserPrompt: 'Create a luxury ethnic boutique website for Shyamal & Kumkum in Jaipur. We sell pure Banarasi silk sarees, bridal lehengas, and have a Flat 40% Festive Sale.',
    chatAiReply: 'Done! I generated a royal burgundy & gold storefront with Banarasi showcase, Flat 40% OFF festive banner, and Social direct checkout.',
    items: [
      {
        title: 'Pure Banarasi Katan Silk Saree',
        description: 'Handwoven pure gold zari motifs on crimson silk.',
        price: '₹14,999',
        image: '/images/royal-ethnic-banner.jpg'
      },
      {
        title: 'Heritage Bridal Velvet Lehenga',
        description: 'Intricate zardozi embroidery with double dupatta.',
        price: '₹34,500',
        image: '/images/diwali-festive-banner.jpg'
      },
      {
        title: 'Organza Silk Partywear Saree',
        description: 'Lightweight pastel fabric with scalloped golden border.',
        price: '₹8,499',
        image: '/images/salon-bridal-banner.jpg'
      }
    ]
  },
  {
    id: 'fine-jewellery',
    name: 'Fine Jewellery & Gold',
    tag: '💎 Gold & Diamond',
    businessName: 'Rang Mahals Fine Jewellery',
    domain: 'rangmahals-jewels.dhandagrow.site',
    industry: '22KT BIS Hallmarked Gold & Diamond Jewellery',
    city: 'Surat, Gujarat',
    primaryColor: '#ca8a04',
    heroHeadline: 'Royal Heritage Kundan & 22KT Gold Collection',
    heroSubtitle: 'Auspicious certified jewellery for weddings and festivals. 0% Making charges on festive bookings with insured doorstep delivery.',
    heroCta: 'Book VIP Lounge Slot 🪙',
    heroImage: '/images/jewellery-festive-banner.jpg',
    chatUserPrompt: 'Build a high-end gold jewellery store for Rang Mahals in Surat with 0% making charge offer and BIS Hallmarked bridal sets.',
    chatAiReply: 'Generated! Configured emerald-green velvet theme, 22KT gold collection cards, zero making charge ribbon, and showroom appointment booking.',
    items: [
      {
        title: 'Royal Kundan Choker Set',
        description: '22KT Hallmarked gold with Burmese ruby beads.',
        price: '₹1,25,000',
        image: '/images/jewellery-festive-banner.jpg'
      },
      {
        title: 'Diamond Polki Bridal Necklace',
        description: 'Certified VVS diamonds with uncut diamond polki.',
        price: '₹2,40,000',
        image: '/images/festivals/dhanteras.png'
      },
      {
        title: 'Traditional Gold Temple Jhumkas',
        description: 'Handcrafted Lakshmi motifs in antique matte finish.',
        price: '₹48,900',
        image: '/images/jewellery-festive-banner.jpg'
      }
    ]
  },
  {
    id: 'royal-dining',
    name: 'Restaurant & Dining',
    tag: '🍛 Food & Restaurant',
    businessName: 'Dawat-e-Khaas Restaurant',
    domain: 'dawat-e-khaas.dhandagrow.site',
    industry: 'Authentic Hyderabadi Dum Biryani & Mughlai',
    city: 'Hyderabad, Telangana',
    primaryColor: '#ea580c',
    heroHeadline: 'Authentic Handi Dum Biryani & Royal Mughlai Curries',
    heroSubtitle: 'Slow-cooked in clay handis over charcoal embers with pure desi ghee. Experience 200-year-old royal Nizami recipes delivered hot to your doorstep.',
    heroCta: 'Order Online (Flat 25% OFF) 🍗',
    heroImage: '/images/food-feast-banner.jpg',
    chatUserPrompt: 'Make an appetizing online food ordering site for Dawat-e-Khaas Hyderabad with our menu, 25% discount code, and 30-minute hot delivery guarantee.',
    chatAiReply: 'Great! Built an appetizing warm saffron & charcoal layout with handi biryani menu, table reservation widget, and 1-tap Social ordering.',
    items: [
      {
        title: 'Special Mutton Dum Biryani Handi',
        description: 'Tender goat meat slow-cooked with aged Basmati rice.',
        price: '₹480',
        image: '/images/food-feast-banner.jpg'
      },
      {
        title: 'Melt-in-Mouth Galouti Kebabs',
        description: 'Smoked minced lamb patties with Ulte Tawe Ka Paratha.',
        price: '₹360',
        image: '/images/food-feast-banner.jpg'
      },
      {
        title: 'Shahi Murgh Nizami Korma',
        description: 'Rich cashew and saffron gravy with tender chicken cuts.',
        price: '₹390',
        image: '/images/food-feast-banner.jpg'
      }
    ]
  }
];

const emptySubscribe = () => () => {};

export default function WebsiteBuilderPage() {
  const { user } = useAuth();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [selectedPresetId, setSelectedPresetId] = useState('ethnic-boutique');
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [activeLanguage, setActiveLanguage] = useState<'English' | 'Hindi' | 'Hinglish'>('English');
  const [chatInput, setChatInput] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  const ctaHref = (mounted && user)
    ? getDashboardRouteForRole(user.role)
    : '/login/user';

  const activePreset = websitePresets.find(p => p.id === selectedPresetId) || websitePresets[0];

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(`https://${activePreset.domain}`);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <main className="min-h-screen overflow-x-clip bg-white dark:bg-[#0A0D14] text-slate-900 dark:text-white font-sans selection:bg-blue-500/30">
      <Navbar />

      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative pt-20 sm:pt-22 lg:pt-24 pb-8 lg:pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden"
      >
        {/* Glow Effects */}
        <div className="dark:hidden absolute top-1/4 left-1/4 w-[280px] h-[280px] sm:w-[500px] sm:h-[500px] bg-blue-600/10 blur-[130px] rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2" />
        <div className="dark:hidden absolute top-1/3 right-1/4 w-[260px] h-[260px] sm:w-[450px] sm:h-[450px] bg-indigo-600/10 blur-[120px] rounded-full pointer-events-none translate-x-1/2 -translate-y-1/2" />

        <div className="relative z-10 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Hero Content */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left min-w-0">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-700 dark:text-blue-400 text-[10px] sm:text-xs font-medium uppercase tracking-wider mb-4 sm:mb-5 shadow-sm max-w-full"
            >
              <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 dark:text-blue-400 shrink-0 animate-pulse" />
              <span className="truncate">Conversational AI Website Builder</span>
              <span className="hidden sm:inline-flex bg-blue-600 text-white text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap">
                60s Setup
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="text-3xl sm:text-4xl lg:text-[44px] xl:text-[48px] font-semibold tracking-tight text-slate-900 dark:text-white leading-[1.12] mb-4"
            >
              Build your business website{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 dark:from-blue-400 dark:via-indigo-400 dark:to-purple-400">
                just by talking to AI.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal mb-5 max-w-xl"
            >
              No drag-and-drop complexity. No coding required. Simply tell DhandaGrow AI about your store in Hindi or English, and watch it generate a complete, responsive, SEO-ready website with online catalogue &amp; Social ordering.
            </motion.p>

            {/* Feature Value Pill Cards (Above CTA Buttons) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-6 w-full max-w-xl">
              {[
                { label: 'Voice & Chat AI Copilot', icon: Mic, bg: 'bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-300' },
                { label: 'Integrated Social & UPI Checkout', icon: ShoppingBag, bg: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300' },
                { label: 'Download Complete ZIP or Host Free', icon: Download, bg: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300' },
                { label: 'SEO-Ready & Mobile Responsive', icon: Search, bg: 'bg-purple-100 text-purple-600 dark:bg-purple-500/20 dark:text-purple-300' },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.14 + idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                    whileHover={{ y: -4, scale: 1.02 }}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-white/95 dark:bg-white/5 border border-blue-100/90 dark:border-white/10 shadow-xs hover:border-blue-300/80 dark:hover:border-blue-400/50 hover:shadow-md transition-all cursor-default text-left"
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
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24 }}
              className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center lg:justify-start gap-3 w-full sm:w-auto"
            >
              <Button size="lg" className="w-full sm:w-auto h-12 sm:h-13 px-6 sm:px-7 text-sm sm:text-base rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold shadow-xl shadow-blue-500/25 border-0 flex items-center justify-center gap-2 transition-transform hover:scale-105" asChild>
                <Link href={ctaHref}>
                  <Wand2 className="w-4 h-4 sm:w-5 sm:h-5" /> Create Your Website Free
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="w-full sm:w-auto h-12 sm:h-13 px-6 text-sm sm:text-base rounded-full border-slate-300 bg-white hover:bg-slate-100 text-slate-900 dark:border-slate-700 dark:bg-slate-900/60 dark:hover:bg-slate-800 dark:text-white font-medium" asChild>
                <a href="#interactive-website-editor">
                  Try Live Editor Simulator <Sparkles className="w-4 h-4 ml-2 text-blue-600 dark:text-blue-400" />
                </a>
              </Button>
            </motion.div>
          </div>

          {/* Right Column: Theme-Matched Website Builder Showcase */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0, y: [0, -8, 0] }}
            transition={{
              opacity: { duration: 0.55 },
              x: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
              y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="lg:col-span-6 relative min-w-0"
          >
            <div className="relative group flex items-center justify-center max-w-[510px] mx-auto">
              <img
                src="/images/website-builder-hero.jpg"
                alt="DhandaGrow AI Website Builder generating live e-commerce store with SEO score and daily sales"
                style={{
                  WebkitMaskImage:
                    'linear-gradient(to right, transparent 0%, #000 7%, #000 93%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 7%, #000 93%, transparent 100%)',
                  maskImage:
                    'linear-gradient(to right, transparent 0%, #000 7%, #000 93%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 7%, #000 93%, transparent 100%)',
                  WebkitMaskComposite: 'source-in',
                  maskComposite: 'intersect',
                }}
                className="w-full h-auto object-contain mix-blend-multiply brightness-[1.03] contrast-[1.03] group-hover:scale-[1.015] transition-transform duration-500 select-none dark:hidden"
              />
              <img
                src="/images/website-builder-hero-dark.jpg"
                alt="DhandaGrow AI Website Builder generating live e-commerce store with SEO score and daily sales"
                className="hidden dark:block w-full h-auto object-contain rounded-2xl group-hover:scale-[1.015] transition-transform duration-500 select-none"
              />
            </div>
          </motion.div>
        </div>
      </motion.section>

{/* Interactive Two-Pane Website Builder Studio Simulator */}
      <motion.section
        id="interactive-website-editor"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="py-16 md:py-24 bg-slate-50 dark:bg-[#0E131F] border-y border-slate-200 dark:border-slate-800/80 relative overflow-hidden"
      >
        {/* Glow ambient background lights */}
        <div className="absolute top-1/4 left-1/3 -translate-x-1/2 w-[600px] h-[400px] bg-blue-600/10 blur-[140px] rounded-full pointer-events-none -z-10" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[350px] bg-indigo-600/10 blur-[130px] rounded-full pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 text-blue-700 dark:text-blue-400 text-xs font-medium uppercase tracking-wider mb-3 border border-blue-500/20 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              Two-Pane Live Editor
            </div>
            <h2 className="text-3xl md:text-5xl font-semibold text-slate-900 dark:text-white tracking-tight">
              Chat on the Left. Watch Website Build on the Right.
            </h2>
            <p className="mt-3.5 text-sm md:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              This interactive simulator showcases the exact two-pane architecture from your DhandaGrow dashboard. Select a business type below to test how the AI generates and revises sites on the fly.
            </p>
          </motion.div>

          {/* Business Preset Switcher */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
            {websitePresets.map((preset, index) => {
              const isSelected = preset.id === selectedPresetId;
              return (
                <motion.button
                  key={preset.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.4, delay: index * 0.08 }}
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedPresetId(preset.id)}
                  className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl font-bold text-xs sm:text-sm transition-all duration-300 border cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-400 shadow-[0_0_25px_rgba(59,130,246,0.35)] scale-105'
                      : 'bg-white dark:bg-slate-900/90 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-900 dark:hover:text-white hover:-translate-y-0.5 shadow-2xs dark:shadow-none'
                  }`}
                >
                  <span className="text-base">{preset.tag.split(' ')[0]}</span>
                  <span>{preset.name}</span>
                </motion.button>
              );
            })}
          </div>

          {/* TWO-PANE CONTAINER */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B0F19] shadow-xl dark:shadow-[0_25px_60px_rgba(0,0,0,0.6)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[720px]"
          >
            
            {/* LEFT PANE: AI EDITOR CHAT */}
            <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111827] flex flex-col text-left">
              
              {/* Chat Header */}
              <div className="p-4 border-b border-slate-200 dark:border-slate-800/80 bg-white dark:bg-gradient-to-r dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/10 dark:bg-blue-600/20 border border-blue-500/20 dark:border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-400 shadow-xs shrink-0">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 whitespace-nowrap">
                      AI Website Editor
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[9px] font-bold border border-emerald-500/20 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" /> Active
                      </span>
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">Conversational site generator</p>
                  </div>
                </div>
                
                {/* Language Pills */}
                <div className="flex gap-1 bg-slate-100 dark:bg-slate-950/80 p-1 rounded-xl border border-slate-200 dark:border-slate-800 text-[10px] self-start sm:self-auto shrink-0">
                  {(['English', 'Hindi', 'Hinglish'] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setActiveLanguage(lang)}
                      className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                        activeLanguage === lang 
                          ? 'bg-blue-600 text-white shadow-xs' 
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              {/* Progress Steps Pill Bar */}
              <div className="px-4 py-2.5 bg-slate-100/90 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
                <span className="text-slate-700 dark:text-slate-300 flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Phase 4: Template &amp; Catalog Deployed</span>
                </span>
                <span className="text-blue-600 dark:text-blue-400 font-mono font-bold bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 dark:bg-blue-400 animate-ping" />
                  Live Sync
                </span>
              </div>

              {/* Chat Messages Flow */}
              <div className="flex-1 p-4 space-y-4 overflow-y-auto max-h-[460px] custom-scrollbar bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]">
                
                {/* AI Welcome Message */}
                <div className="flex gap-2.5 items-start">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shrink-0 shadow text-xs">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div className="bg-white dark:bg-slate-800/95 text-slate-800 dark:text-slate-100 text-xs p-3.5 rounded-2xl rounded-tl-sm border border-slate-200 dark:border-slate-700/60 leading-relaxed shadow-sm">
                    {activeLanguage === 'Hindi' 
                      ? 'नमस्ते! DhandaGrow AI Website Builder में आपका स्वागत है। आपके व्यवसाय का क्या नाम है और आप क्या बेचते हैं?'
                      : activeLanguage === 'Hinglish'
                      ? 'Namaste! Welcome to DhandaGrow AI Website Builder. Aapke business ka naam kya hai aur aap kya sell karte hain?'
                      : 'Hello! I am your AI Website Designer. Tell me your business name, city, and what products or services you offer.'}
                  </div>
                </div>

                {/* User Prompt */}
                <div className="flex gap-2.5 items-start justify-end">
                  <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs p-3.5 rounded-2xl rounded-tr-sm max-w-[85%] leading-relaxed shadow-md">
                    {activePreset.chatUserPrompt}
                  </div>
                  <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-white shrink-0 text-[10px] font-bold shadow-xs">
                    ME
                  </div>
                </div>

                {/* AI Generation Step Card */}
                <div className="p-3.5 rounded-2xl bg-blue-50/80 dark:bg-gradient-to-br dark:from-blue-950/40 dark:via-slate-900 dark:to-slate-900/90 border border-blue-200 dark:border-blue-500/30 space-y-2.5 shadow-inner">
                  <div className="flex items-center justify-between text-[11px] font-bold text-blue-700 dark:text-blue-400">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 animate-spin" /> Generating Website Content
                    </span>
                    <span className="font-mono text-emerald-600 dark:text-emerald-400">100%</span>
                  </div>
                  <div className="w-full h-1.5 bg-blue-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="w-full h-full bg-gradient-to-r from-blue-500 to-emerald-400 rounded-full" />
                  </div>
                  <div className="space-y-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Building Hero Banner &amp; Store Branding
                    </div>
                    <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Generating 3-Item Curated Catalog
                    </div>
                    <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Integrating WhatsApp 1-Tap Checkout Button
                    </div>
                  </div>
                </div>

                {/* AI Reply Message */}
                <div className="flex gap-2.5 items-start">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shrink-0 shadow text-xs">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div className="bg-white dark:bg-slate-800/95 text-slate-800 dark:text-slate-100 text-xs p-3.5 rounded-2xl rounded-tl-sm border border-slate-200 dark:border-slate-700/60 leading-relaxed shadow-sm">
                    {activePreset.chatAiReply}
                  </div>
                </div>

              </div>

              {/* Chat Input Bar */}
              <div className="p-3.5 border-t border-slate-200 dark:border-slate-800/90 bg-white dark:bg-slate-900/95">
                <div className="flex items-center gap-2">
                  <VoiceInputButton
                    onTranscript={(text) => setChatInput(text)}
                    currentValue={chatInput}
                    size="sm"
                    tooltip="Speak site changes (English/Hindi)"
                  />
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Tell AI to modify your site (e.g. 'Add festive banner')..."
                    className="flex-1 bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 rounded-xl px-3 h-10 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                  <Button 
                    size="sm" 
                    className="h-10 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition-transform active:scale-95 cursor-pointer shadow-sm"
                    asChild
                  >
                    <Link href="/login/user">
                      <Send className="w-3.5 h-3.5" />
                    </Link>
                  </Button>
                </div>
                <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                  <span>Speak or type revisions in Hindi or English</span>
                  <Link href="/login/user" className="text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 hover:underline font-semibold flex items-center gap-1">
                    Open Full Builder <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>

            </div>

            {/* RIGHT PANE: LIVE BROWSER PREVIEW (Full Responsive Rendering) */}
            <div className="lg:col-span-7 bg-slate-100 dark:bg-[#0B0F19] flex flex-col text-left">
              
              {/* Browser Mockup Top Navigation Bar */}
              <div className="h-12 bg-slate-100 dark:bg-slate-950 px-3 sm:px-4 flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800/80">
                {/* Window Dots */}
                <div className="hidden min-[420px]:flex items-center gap-1.5 shrink-0">
                  <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-red-500/80" />
                  <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-amber-500/80" />
                  <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-emerald-500/80" />
                </div>

                {/* URL Bar */}
                <div 
                  onClick={handleCopyUrl}
                  className="flex items-center gap-1.5 sm:gap-2 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 px-2.5 sm:px-3.5 py-1.5 rounded-xl text-slate-700 dark:text-slate-300 text-[11px] font-mono min-w-0 flex-1 max-w-[260px] sm:max-w-[340px] truncate cursor-pointer transition-colors shadow-xs"
                  title="Click to copy domain"
                >
                  <Lock className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="truncate">https://{activePreset.domain}</span>
                  {isCopied && <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold ml-1 shrink-0">Copied!</span>}
                </div>

                {/* Device & Export Controls */}
                <div className="flex items-center gap-2 shrink-0">
                  <div className="hidden sm:flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0.5 rounded-xl text-slate-500 dark:text-slate-400 shadow-xs">
                    <button 
                      onClick={() => setDeviceMode('desktop')} 
                      className={`p-1.5 rounded-lg transition-all cursor-pointer ${deviceMode === 'desktop' ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs' : 'hover:text-slate-900 dark:hover:text-white'}`}
                      title="Desktop View"
                    >
                      <Monitor className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => setDeviceMode('tablet')} 
                      className={`p-1.5 rounded-lg transition-all cursor-pointer ${deviceMode === 'tablet' ? 'bg-slate-800 text-white shadow-xs' : 'hover:text-white'}`}
                      title="Tablet View"
                    >
                      <Tablet className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => setDeviceMode('mobile')} 
                      className={`p-1.5 rounded-lg transition-all cursor-pointer ${deviceMode === 'mobile' ? 'bg-slate-800 text-white shadow-xs' : 'hover:text-white'}`}
                      title="Mobile View"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="h-8 text-[11px] px-2.5 sm:px-3 border-slate-700 bg-slate-900 text-slate-300 hover:text-white hover:border-slate-600 rounded-xl cursor-pointer whitespace-nowrap"
                    asChild
                  >
                    <Link href="/login/user">
                      <Download className="w-3 h-3 mr-1 sm:mr-1.5" /> Export ZIP
                    </Link>
                  </Button>
                </div>
              </div>

              {/* Website Preview Canvas Frame */}
              <div className="flex-1 p-3 sm:p-5 bg-[#070B14] flex justify-center items-start overflow-y-auto max-h-[640px] custom-scrollbar bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px]">
                
                {/* Dynamically Sized Device Frame */}
                <AnimatePresence mode="wait">
                <motion.div
                  key={selectedPresetId}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className={`bg-white text-slate-900 shadow-2xl overflow-hidden transition-all duration-300 flex flex-col ${
                    deviceMode === 'mobile' 
                      ? 'w-full max-w-[325px] border-[6px] border-slate-800 rounded-[36px] shadow-black/80 my-2' 
                      : deviceMode === 'tablet' 
                      ? 'w-full max-w-[560px] border-4 border-slate-800 rounded-3xl shadow-black/70 my-2' 
                      : 'w-full rounded-2xl border border-slate-200/80 shadow-black/40'
                  }`}
                >
                  
                  {/* Generated Website Sticky Navbar */}
                  <nav className="bg-white/95 backdrop-blur-md border-b border-slate-100 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
                    <div className="flex items-center gap-2.5">
                      <div 
                        className="w-8 h-8 rounded-xl text-white font-black text-xs flex items-center justify-center shadow-xs"
                        style={{ backgroundColor: activePreset.primaryColor }}
                      >
                        {activePreset.businessName[0]}
                      </div>
                      <span className="font-extrabold text-xs sm:text-sm text-slate-900 tracking-tight truncate max-w-[150px] sm:max-w-none">
                        {activePreset.businessName}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-4 select-none pointer-events-none">
                      <span className="hidden sm:inline text-xs font-semibold text-slate-600 cursor-default">
                        Catalog
                      </span>
                      <span className="hidden sm:inline text-xs font-semibold text-slate-600 cursor-default">
                        Offers
                      </span>
                      <span
                        className="h-8 px-3.5 text-[11px] font-bold text-white rounded-full bg-gradient-to-r from-[#FF7E38] via-[#FF2E93] to-[#C438FF] shadow-[0_4px_20px_rgba(255,46,147,0.35)] border border-white/20 inline-flex items-center justify-center cursor-default"
                      >
                        Order Now
                      </span>
                    </div>
                  </nav>

                  {/* Generated Website Hero Section */}
                  <div className="relative bg-gradient-to-br from-slate-50 via-white to-amber-50/40 dark:from-[#2c1854] dark:via-[#221242] dark:to-[#180d2e] p-5 sm:p-7 border-b border-slate-100 dark:border-white/10">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 sm:gap-6 items-center">
                      <div className="sm:col-span-7 flex flex-col justify-center space-y-3">
                        <div className="flex items-center gap-2">
                          <span 
                            className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-2xs"
                            style={{ backgroundColor: `${activePreset.primaryColor}15`, color: activePreset.primaryColor }}
                          >
                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: activePreset.primaryColor }} />
                            {activePreset.city} • Verified Store
                          </span>
                        </div>
                        <h2 className="text-xl sm:text-2xl md:text-[26px] font-black text-slate-900 dark:text-white leading-tight tracking-tight">
                          {activePreset.heroHeadline}
                        </h2>
                        <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-200 leading-relaxed font-medium">
                          {activePreset.heroSubtitle}
                        </p>
                        <div className="pt-2 flex flex-wrap items-center gap-2.5 pointer-events-none select-none">
                          <span
                            className="h-8 sm:h-9 px-4 text-xs font-bold text-white rounded-full bg-gradient-to-r from-[#FF7E38] via-[#FF2E93] to-[#C438FF] shadow-[0_4px_20px_rgba(255,46,147,0.35)] border border-white/20 inline-flex items-center justify-center cursor-default"
                          >
                            {activePreset.heroCta}
                          </span>
                          <span
                            className="h-8 sm:h-9 px-3.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full shadow-xs inline-flex items-center gap-1.5 cursor-default"
                          >
                            <MessageCircle className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600/20" /> WhatsApp Order
                          </span>
                        </div>
                      </div>

                      <div className="sm:col-span-5">
                        <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-xl border border-slate-200/80 bg-slate-900 relative group">
                          <img 
                            src={activePreset.heroImage} 
                            alt={activePreset.businessName} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                          <div className="absolute bottom-2.5 left-2.5 right-2.5 px-2.5 py-1.5 rounded-lg bg-black/60 backdrop-blur-md border border-white/20 text-white flex items-center justify-between">
                            <span className="text-[10px] font-bold">✨ Fast Delivery Available</span>
                            <span className="text-[9px] font-semibold text-emerald-400">● Open Now</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Generated Website Products / Services Grid */}
                  <div className="p-5 sm:p-7 bg-white">
                    <div className="flex items-center justify-between mb-5">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight">
                            Featured Products &amp; Catalog
                          </h3>
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-bold text-slate-600 border border-slate-200">
                            3 Items
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">Curated selections with instant 1-tap checkout</p>
                      </div>
                      <span className="text-xs font-bold hidden sm:inline-flex items-center gap-1 cursor-default select-none pointer-events-none" style={{ color: activePreset.primaryColor }}>
                        View All ➔
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                      {activePreset.items.map((item, idx) => (
                        <div 
                          key={idx} 
                          className="group flex flex-col justify-between h-full bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden cursor-default"
                        >
                          <div className="aspect-[4/3] bg-slate-100 overflow-hidden relative">
                            <img 
                              src={item.image} 
                              alt={item.title} 
                              className="w-full h-full object-cover" 
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none" />
                            <span 
                              className="absolute top-2.5 right-2.5 text-[11px] font-extrabold text-white px-2.5 py-0.5 rounded-full shadow-md backdrop-blur-md"
                              style={{ backgroundColor: activePreset.primaryColor }}
                            >
                              {item.price}
                            </span>
                            <span className="absolute bottom-2 left-2 text-[9px] font-bold uppercase tracking-wider text-slate-800 bg-white/95 backdrop-blur-md px-2 py-0.5 rounded shadow-2xs">
                              Best Seller
                            </span>
                          </div>

                          <div className="p-3.5 flex flex-col flex-1 justify-between gap-3">
                            <div>
                              <h4 className="font-bold text-xs sm:text-sm text-slate-900 line-clamp-1">
                                {item.title}
                              </h4>
                              <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed min-h-[32px]">
                                {item.description}
                              </p>
                            </div>

                            <div
                              className="w-full h-8 text-[11px] font-bold rounded-full bg-gradient-to-r from-[#FF7E38] via-[#FF2E93] to-[#C438FF] shadow-[0_4px_20px_rgba(255,46,147,0.35)] border border-white/20 text-white flex items-center justify-center gap-1.5 select-none pointer-events-none cursor-default"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" /> Quick Buy
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Generated Website Footer */}
                  <footer className="bg-slate-950 text-white p-5 sm:p-6 border-t border-slate-800 text-xs">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="text-center sm:text-left">
                        <p className="font-extrabold text-sm">{activePreset.businessName}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {activePreset.city} • Open Today: 10:00 AM - 9:30 PM
                        </p>
                        <div className="flex items-center justify-center sm:justify-start gap-2 mt-2 text-[10px] text-slate-400">
                          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-semibold">UPI Accepted</span>
                          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-semibold">Fast Delivery</span>
                          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-semibold">COD Available</span>
                        </div>
                      </div>
                      <div className="text-center sm:text-right text-[10px] text-slate-400">
                        <p className="font-semibold text-slate-300">Powered by DhandaGrow AI Website Engine</p>
                        <p className="text-slate-500 mt-0.5">100% Mobile &amp; Desktop Responsive</p>
                      </div>
                    </div>
                  </footer>

                </motion.div>
                </AnimatePresence>
              </div>

            </div>

          </motion.div>

        </div>
      </motion.section>

      {/* 4-Step How It Works (Project-aligned) */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="py-24 bg-white dark:bg-[#0A0D14] border-b border-slate-200 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 text-xs font-medium uppercase tracking-wider mb-4 border border-indigo-500/20">
              <Clock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              Zero Learning Curve
            </div>
            <h2 className="text-3xl md:text-5xl font-semibold tracking-tight mb-4 text-slate-900 dark:text-white">
              From Conversation to Live Website in 4 Steps
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-base md:text-lg max-w-2xl mx-auto mb-16">
              Unlike WordPress or Wix, you never need to learn complex web tools. Just converse naturally with your AI designer.
            </p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
            
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.4, delay: 0 }}
              whileHover={{ y: -5 }}
              className="bg-slate-50 dark:bg-[#121726] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 text-left relative hover:border-slate-300 dark:hover:border-slate-700 transition-colors shadow-2xs dark:shadow-none"
            >
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm mb-4 shadow-lg shadow-blue-500/30">
                1
              </div>
              <h3 className="text-base font-medium text-slate-900 dark:text-white mb-2">Speak or Type</h3>
              <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
                Tell the AI your shop name, products, city, and pricing in English, Hindi, or Hinglish via voice or text.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              whileHover={{ y: -5 }}
              className="bg-slate-50 dark:bg-[#121726] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 text-left relative hover:border-slate-300 dark:hover:border-slate-700 transition-colors shadow-2xs dark:shadow-none"
            >
              <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-semibold text-sm mb-4 shadow-lg shadow-indigo-500/30">
                2
              </div>
              <h3 className="text-base font-medium text-slate-900 dark:text-white mb-2">AI Builds Full Site</h3>
              <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
                The engine writes compelling headlines, formats product cards, pairs brand colors, and generates responsive code.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.4, delay: 0.16 }}
              whileHover={{ y: -5 }}
              className="bg-slate-50 dark:bg-[#121726] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 text-left relative hover:border-slate-300 dark:hover:border-slate-700 transition-colors shadow-2xs dark:shadow-none"
            >
              <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm mb-4 shadow-lg shadow-purple-500/30">
                3
              </div>
              <h3 className="text-base font-medium text-slate-900 dark:text-white mb-2">Chat to Revise</h3>
              <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
                Want to change something? Just chat: &ldquo;Make button green&rdquo; or &ldquo;Add 20% discount offer banner&rdquo; and it updates live.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.4, delay: 0.24 }}
              whileHover={{ y: -5 }}
              className="bg-slate-50 dark:bg-[#121726] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 text-left relative hover:border-slate-300 dark:hover:border-slate-700 transition-colors shadow-2xs dark:shadow-none"
            >
              <div className="w-10 h-10 bg-emerald-600 rounded-full flex items-center justify-center text-white font-semibold text-sm mb-4 shadow-lg shadow-emerald-500/30">
                4
              </div>
              <h3 className="text-base font-medium text-slate-900 dark:text-white mb-2">Publish or Download</h3>
              <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
                Go live instantly on your free `.dhandagrow.site` subdomain, connect a custom domain, or download the clean HTML/CSS ZIP.
              </p>
            </motion.div>

          </div>
        </div>
      </motion.section>

      {/* Grid Features */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="py-24 bg-slate-50 dark:bg-[#0E131F] relative overflow-hidden"
      >
        <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[720px] h-[260px] bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-emerald-600/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-14 sm:mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-semibold tracking-tight mb-4 text-slate-900 dark:text-white">
              Everything built-in for Indian small businesses.
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-base md:text-lg max-w-2xl mx-auto">
              Not just a static webpage. It is an automated digital storefront that captures leads and processes payments.
            </p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: '1-Click Social Ordering',
                badge: 'Instant Checkout',
                description:
                  'Every product card includes an instant Social button that sends the exact product name, size, and price directly to your Social Business chat.',
                Icon: MessageCircle,
                cardClass: 'border-slate-200 dark:border-slate-800/90 hover:border-emerald-500/40 hover:shadow-emerald-500/10',
                topBar: 'from-emerald-400 via-teal-500 to-emerald-500',
                glow: 'bg-emerald-500/20',
                iconWrap: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-500/20',
                badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/25',
                titleHover: 'group-hover:text-emerald-700 dark:group-hover:text-emerald-300',
                footer: 'Direct order flow in 1 tap',
                dot: 'bg-emerald-400',
              },
              {
                title: '100% Mobile Responsive',
                badge: 'Mobile-First',
                description:
                  'Over 85% of Indian retail customers shop via smartphones. Your AI-generated website looks flawlessly tailored on iPhones, Androids, and tablets.',
                Icon: Smartphone,
                cardClass: 'border-slate-200 dark:border-slate-800/90 hover:border-blue-500/40 hover:shadow-blue-500/10',
                topBar: 'from-blue-400 via-sky-500 to-indigo-500',
                glow: 'bg-blue-500/20',
                iconWrap: 'bg-blue-500/10 border-blue-500/25 text-blue-600 dark:text-blue-400 group-hover:bg-blue-500/20',
                badgeClass: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/25',
                titleHover: 'group-hover:text-blue-700 dark:group-hover:text-blue-300',
                footer: 'Pixel-perfect on every screen size',
                dot: 'bg-blue-400',
              },
              {
                title: 'Built-in Local Google SEO',
                badge: 'Schema Ready',
                description:
                  'The AI automatically inserts local schema markup, meta titles, geo-tags, and structured data so local customers searching Google find your shop first.',
                Icon: Search,
                cardClass: 'border-slate-200 dark:border-slate-800/90 hover:border-indigo-500/40 hover:shadow-indigo-500/10',
                topBar: 'from-indigo-400 via-violet-500 to-purple-500',
                glow: 'bg-indigo-500/20',
                iconWrap: 'bg-indigo-500/10 border-indigo-500/25 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-500/20',
                badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-300 dark:border-indigo-500/25',
                titleHover: 'group-hover:text-indigo-700 dark:group-hover:text-indigo-300',
                footer: 'Auto geo-tags & local search boost',
                dot: 'bg-indigo-400',
              },
              {
                title: 'Full Code Ownership (ZIP Export)',
                badge: 'Zero Lock-In',
                description:
                  'No vendor lock-in. Export clean, human-readable HTML, Tailwind CSS, and asset files in a single `.zip` file to host anywhere you want.',
                Icon: Download,
                cardClass: 'border-slate-200 dark:border-slate-800/90 hover:border-purple-500/40 hover:shadow-purple-500/10',
                topBar: 'from-purple-400 via-fuchsia-500 to-pink-500',
                glow: 'bg-purple-500/20',
                iconWrap: 'bg-purple-500/10 border-purple-500/25 text-purple-600 dark:text-purple-400 group-hover:bg-purple-500/20',
                badgeClass: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-300 dark:border-purple-500/25',
                titleHover: 'group-hover:text-purple-700 dark:group-hover:text-purple-300',
                footer: 'Clean HTML & Tailwind export',
                dot: 'bg-purple-400',
              },
              {
                title: 'Direct CRM Lead Capture',
                badge: 'Auto Sync',
                description:
                  'Inquiries and contact forms automatically stream into your DhandaGrow Leads CRM, notifying you instantly with contact details.',
                Icon: Zap,
                cardClass: 'border-slate-200 dark:border-slate-800/90 hover:border-amber-500/40 hover:shadow-amber-500/10',
                topBar: 'from-amber-400 via-orange-500 to-yellow-500',
                glow: 'bg-amber-500/20',
                iconWrap: 'bg-amber-500/10 border-amber-500/25 text-amber-600 dark:text-amber-400 group-hover:bg-amber-500/20',
                badgeClass: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/25',
                titleHover: 'group-hover:text-amber-700 dark:group-hover:text-amber-300',
                footer: 'Instant lead alerts & pipeline sync',
                dot: 'bg-amber-400',
              },
              {
                title: 'Sub-Second Load Time',
                badge: '100/100 Speed',
                description:
                  'Built on modern edge infrastructure with zero bloated plugins for maximum speed and Google PageSpeed 100/100 rating.',
                Icon: Gauge,
                cardClass: 'border-emerald-200 dark:border-emerald-500/35 hover:border-emerald-400/60 hover:shadow-emerald-500/15',
                topBar: 'from-emerald-400 via-teal-400 to-cyan-400',
                glow: 'bg-emerald-500/25',
                iconWrap: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-500/25',
                badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/30',
                titleHover: 'group-hover:text-emerald-700 dark:group-hover:text-emerald-300',
                isHighlight: true,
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
                  {/* Top subtle gradient accent */}
                  <div className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${card.topBar} opacity-55 group-hover:opacity-100 transition-opacity duration-300`} />

                  {/* Soft corner ambient glow */}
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

                  {card.isHighlight ? (
                    <div className="relative z-10 flex flex-wrap gap-2 mt-5 pt-4 border-t border-slate-100 dark:border-white/10">
                      <div className="bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30 px-2.5 py-1 rounded-lg text-[11px] font-medium font-mono">
                        Performance: 100
                      </div>
                      <div className="bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30 px-2.5 py-1 rounded-lg text-[11px] font-medium font-mono">
                        SEO: 100
                      </div>
                    </div>
                  ) : (
                    <div className="relative z-10 mt-5 pt-4 border-t border-slate-100 dark:border-white/5 flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${card.dot}`} />
                      <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300/80">
                        {card.footer}
                      </span>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Feature Showcase & Expansion Sections */}
      <FeatureShowcaseSection feature="website-builder" />
      <FeatureExpansionSections feature="website-builder" />

      {/* Bottom CTA */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="py-14 sm:py-20 lg:py-24 bg-slate-50 dark:bg-gradient-to-b dark:from-[#0E131F] dark:to-[#0A0D14] text-center border-t border-slate-200 dark:border-slate-800"
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.55 }}
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 text-blue-700 dark:text-blue-400 text-xs font-medium mb-5 sm:mb-6 border border-blue-500/20">
            <Globe className="w-4 h-4 shrink-0 animate-pulse" />
            <span>Join 10,000+ Indian Businesses Online</span>
          </div>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-semibold text-slate-900 dark:text-white tracking-tight mb-4 sm:mb-6">
            Stop losing customers to outdated websites.
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg max-w-2xl mx-auto mb-8 sm:mb-10">
            Create your complete business website in 60 seconds. Talk to the AI, customize your catalogue, and publish live today.
          </p>
          <Button size="lg" className="w-full sm:w-auto h-13 sm:h-16 px-8 sm:px-12 text-base sm:text-lg rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold shadow-xl shadow-blue-500/25 border-0" asChild>
            <Link href={ctaHref}>
              Build Your Website Now <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
          </Button>
        </motion.div>
      </motion.section>

      <Footer />
    </main>
  );
}
