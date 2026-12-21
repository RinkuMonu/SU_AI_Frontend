'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { FeatureExpansionSections } from '@/components/FeatureExpansionSections';
import { FeatureShowcaseSection } from '@/components/FeatureShowcaseSection';
import {
  ShoppingBag,
  Sparkles,
  RefreshCw,
  Wand2,
  Package,
  Tag,
  QrCode,
  Smartphone,
  Globe,
  CreditCard,
  Bot,
  CheckCircle2,
  Share2,
  Flame,
  Check,
  Minus,
  Plus
} from 'lucide-react';

interface ProductItem {
  id: string;
  name: string;
  hindiName: string;
  categoryLabel: string;
  price: number;
  originalPrice: number;
  stock: number;
  image: string;
  badge: string;
  badgeColor: string;
  aiScore: number;
  sku: string;
  tags: string[];
}

const CATALOGUE_PRODUCTS: ProductItem[] = [
  {
    id: 'prod-1',
    name: 'Royal Banarasi Kora Silk Saree',
    hindiName: 'शाही बनारसी कोरा सिल्क साड़ी',
    categoryLabel: 'Ethnic & Bridal',
    price: 14999,
    originalPrice: 22500,
    stock: 14,
    image: '/images/product-banarasi-saree.jpg',
    badge: '🔥 Best Seller',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
    aiScore: 98,
    sku: 'BNR-SLK-402',
    tags: ['Pure Kora Silk', 'Gold Zari Pallu', 'Wedding Edition']
  },
  {
    id: 'prod-2',
    name: '22KT Kundan & Pearl Choker Set',
    hindiName: '22 कैरेट कुंदन व पर्ल चोकर सेट',
    categoryLabel: 'Fine Jewellery',
    price: 48500,
    originalPrice: 56000,
    stock: 6,
    image: '/images/product-kundan-necklace.jpg',
    badge: '💎 Certified Luxury',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-500/10 dark:text-cyan-400 dark:border-cyan-500/20',
    aiScore: 96,
    sku: 'JWL-KDN-891',
    tags: ['BIS Hallmarked', 'Hydro Kundan', 'Fresh Pearls']
  },
  {
    id: 'prod-3',
    name: 'Kashmiri Kumkumadi Saffron Glow Serum',
    hindiName: 'कश्मीरी शुद्ध केसर कुमकुमादि सीरम',
    categoryLabel: 'Ayurveda & Wellness',
    price: 2499,
    originalPrice: 3200,
    stock: 42,
    image: '/images/product-saffron-serum.jpg',
    badge: '🌿 100% Organic',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
    aiScore: 94,
    sku: 'AYU-SFR-105',
    tags: ['Grade A Saffron', 'Sandalwood Base', 'Toxin-Free']
  },
  {
    id: 'prod-4',
    name: 'Handcrafted Royal Velvet Embroidered Mojaris',
    hindiName: 'शाही मखमली जरी कढ़ाई वाली मोजड़ी',
    categoryLabel: 'Handmade Footwear',
    price: 3800,
    originalPrice: 4999,
    stock: 19,
    image: '/images/product-velvet-mojaris.jpg',
    badge: '👑 Royal Heritage',
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20',
    aiScore: 92,
    sku: 'FTR-MJR-720',
    tags: ['Genuine Leather Sole', 'Zardozi Embroidery', 'Padded Insole']
  },
  {
    id: 'prod-5',
    name: 'Artisanal Brass Dhokra Peacock Diya Urli',
    hindiName: 'ढोकरा ब्रास मयूर दिया उरली',
    categoryLabel: 'Decor & Festive',
    price: 4200,
    originalPrice: 5500,
    stock: 28,
    image: '/images/product-brass-urli.jpg',
    badge: '🪔 Festive Special',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20',
    aiScore: 91,
    sku: 'HDC-URL-310',
    tags: ['Lost-Wax Casting', 'Pure Brass', 'Diwali Centerpiece']
  },
  {
    id: 'prod-6',
    name: 'Designer Silk Bridal Zardozi Lehenga',
    hindiName: 'डिज़ाइनर सिल्क ब्राइडल ज़रदोज़ी लहंगा',
    categoryLabel: 'Ethnic & Bridal',
    price: 38500,
    originalPrice: 49999,
    stock: 8,
    image: '/images/product-designer-lehenga.jpg',
    badge: '🌸 Trending Couture',
    badgeColor: 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-500/10 dark:text-pink-400 dark:border-pink-500/20',
    aiScore: 97,
    sku: 'LHG-ZRD-904',
    tags: ['Raw Silk Flared Skirt', 'Velvet Choli', 'Zardozi Zari']
  }
];

const CATEGORY_FILTERS = [
  { id: 'all', label: 'All Items (1,240)' },
  { id: 'Ethnic & Bridal', label: '👗 Ethnic & Sarees' },
  { id: 'Fine Jewellery', label: '💎 Kundan Jewellery' },
  { id: 'Ayurveda & Wellness', label: '🌿 Ayurvedic Skincare' },
  { id: 'Handmade Footwear', label: '👞 Royal Mojaris' },
  { id: 'Decor & Festive', label: '🪔 Brass Handicrafts' },
] as const;

export default function CataloguePage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [stockMap, setStockMap] = useState<Record<string, number>>(() =>
    Object.fromEntries(CATALOGUE_PRODUCTS.map((p) => [p.id, p.stock]))
  );
  const [copiedUpiId, setCopiedUpiId] = useState<string | null>(null);
  const [copiedCopyId, setCopiedCopyId] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [spotlightStat, setSpotlightStat] = useState(0);
  const [hoveredStat, setHoveredStat] = useState<number | null>(null);

  useEffect(() => {
    if (hoveredStat !== null) return;
    const timer = setInterval(() => {
      setSpotlightStat((prev) => (prev + 1) % 4);
    }, 2200);
    return () => clearInterval(timer);
  }, [hoveredStat]);

  const filteredProducts = selectedCategory === 'all'
    ? CATALOGUE_PRODUCTS
    : CATALOGUE_PRODUCTS.filter((p) => p.categoryLabel === selectedCategory);

  const updateStock = (id: string, delta: number) => {
    setStockMap((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] ?? 0) + delta),
    }));
  };

  const copyTextSafely = async (text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
    } catch {
      // Clipboard blocked in restricted browser contexts
    }
  };

  const handleCopyUpi = async (product: ProductItem) => {
    const upiUrl = `upi://pay?pa=dhandagrow@icici&pn=DhandaGrowAI&am=${product.price}&cu=INR&tn=${encodeURIComponent(product.sku)}`;
    await copyTextSafely(upiUrl);
    setCopiedUpiId(product.id);
    setTimeout(() => setCopiedUpiId((curr) => (curr === product.id ? null : curr)), 2000);
  };

  const handleCopyAiCaption = async (product: ProductItem) => {
    const discountPct = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
    const caption = `✨ ${product.name} (${product.hindiName}) • Flat ${discountPct}% OFF at ₹${product.price.toLocaleString('en-IN')}! Order via Social or UPI (${product.sku}).`;
    await copyTextSafely(caption);
    setCopiedCopyId(product.id);
    setTimeout(() => setCopiedCopyId((curr) => (curr === product.id ? null : curr)), 2000);
  };

  const handleTriggerSync = () => {
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 900);
  };

  return (
    <main className="min-h-screen overflow-x-clip bg-white dark:bg-[#070B14] text-slate-900 dark:text-slate-100 font-sans selection:bg-emerald-500 selection:text-black">
      <Navbar />

      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative pt-20 sm:pt-24 lg:pt-24 pb-10 lg:pb-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden"
      >
        {/* Glow ambient background lights */}
        <div className="dark:hidden absolute top-10 left-1/4 w-[360px] sm:w-[600px] h-[360px] sm:h-[450px] bg-gradient-to-tr from-emerald-500/15 via-teal-500/10 to-violet-600/15 blur-[140px] rounded-full pointer-events-none -z-10" />
        <div className="dark:hidden absolute top-1/3 right-10 w-[260px] sm:w-[400px] h-[260px] sm:h-[400px] bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none -z-10" />

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Text & CTAs */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left min-w-0">
            {/* Eyebrow badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0 }}
              className="inline-flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-300 mb-4 backdrop-blur-md shadow-[0_0_20px_rgba(16,185,129,0.12)] dark:shadow-[0_0_20px_rgba(16,185,129,0.2)] max-w-full"
            >
              <Bot className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 dark:text-emerald-400 animate-pulse shrink-0" />
              <span className="text-[11px] sm:text-xs font-medium uppercase tracking-wider">
                DhandaGrow AI • Smart Product Catalogue
              </span>
              <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              <span className="hidden sm:inline-block text-[11px] text-emerald-700/80 dark:text-emerald-200/80 font-normal">
                Real-Time Omnichannel Sync
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="text-2xl min-[375px]:text-[28px] sm:text-4xl lg:text-[40px] xl:text-[44px] font-semibold tracking-tight leading-[1.12] text-slate-900 dark:text-white mb-4"
            >
              Turn Phone Snaps into High-Converting Catalogues.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 dark:from-emerald-400 dark:via-teal-300 dark:to-cyan-400">
                Auto-Sync Across Social, Web &amp; CRM.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300/90 leading-relaxed mb-5 max-w-xl font-normal"
            >
              Upload raw photos from your smartphone. DhandaGrow AI removes messy backgrounds, places sarees and jewellery on virtual Indian models, writes Hinglish SEO product descriptions, and syncs live stock with instant 1-tap UPI QR checkout.
            </motion.p>

            {/* Channels Connected Bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-2 mb-6"
            >
              <span className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 font-normal mr-1">Natively Synchronizing:</span>
              {[
                { label: 'Social Shop', icon: Smartphone, cls: 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-400' },
                { label: 'Instagram DMs', icon: Share2, cls: 'bg-pink-50 border-pink-200 text-pink-700 dark:bg-pink-500/10 dark:border-pink-500/20 dark:text-pink-400' },
                { label: 'Web Storefront', icon: Globe, cls: 'bg-teal-50 border-teal-200 text-teal-700 dark:bg-teal-500/10 dark:border-teal-500/20 dark:text-teal-400' },
                { label: 'Leads CRM', icon: Package, cls: 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-500/10 dark:border-blue-500/20 dark:text-blue-400' },
                { label: 'UPI & Razorpay', icon: QrCode, cls: 'bg-purple-50 border-purple-200 text-purple-700 dark:bg-purple-500/10 dark:border-purple-500/20 dark:text-purple-400' },
              ].map(({ label, icon: Icon, cls }, idx) => (
                <motion.span
                  key={label}
                  initial={{ opacity: 0, scale: 0.9, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.26 + idx * 0.05 }}
                  whileHover={{ y: -3, scale: 1.05 }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-medium cursor-default transition-shadow hover:shadow-sm ${cls}`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" /> {label}
                </motion.span>
              ))}
            </motion.div>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.32 }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 w-full sm:w-auto max-w-md sm:max-w-none"
            >
              <Button
                size="lg"
                className="w-full sm:w-auto h-12 px-6 sm:px-7 text-sm sm:text-base rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold shadow-[0_0_30px_rgba(16,185,129,0.35)] transition-all hover:scale-105 active:scale-95 border-0 animate-shimmer-btn"
                asChild
              >
                <Link href="/download">
                  <Sparkles className="w-4 h-4 mr-2 shrink-0" /> Create AI Catalogue Free
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto h-12 px-6 text-sm sm:text-base rounded-full border-slate-300 bg-white text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/80 dark:text-white dark:hover:bg-slate-800 backdrop-blur-md hover:scale-103 active:scale-97 transition-all"
                asChild
              >
                <Link href="/features/crm">
                  <ShoppingBag className="w-4 h-4 mr-2 text-teal-600 dark:text-teal-400 shrink-0" /> View Connected CRM
                </Link>
              </Button>
            </motion.div>
          </div>

          {/* Right Column: Theme-Matched Smart Catalogue Hero Image */}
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
            <div className="relative group flex items-center justify-center lg:scale-105">
              <img
                src="/images/catalogue-hero.jpg"
                alt="DhandaGrow AI Smart Catalogue converting phone snaps into AI model try-on listings with UPI QR checkout"
                className="w-full h-auto object-contain mix-blend-multiply group-hover:scale-[1.015] transition-transform duration-500 select-none dark:hidden"
              />
              <img
                src="/images/catalogue-hero-dark.jpg"
                alt="DhandaGrow AI Smart Catalogue converting phone snaps into AI model try-on listings with UPI QR checkout"
                className="hidden dark:block w-full h-auto object-contain rounded-2xl group-hover:scale-[1.015] transition-transform duration-500 select-none"
              />
            </div>
          </motion.div>
        </div>

        {/* Metrics Pill Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-w-5xl mx-auto"
        >
          {[
            { value: '< 5 Sec', label: 'AI Photo to Listing', cls: 'text-emerald-600 dark:text-emerald-400' },
            { value: '100% Live', label: 'Omnichannel Stock Lock', cls: 'text-teal-600 dark:text-teal-400' },
            { value: '₹0 Studio', label: 'DSLR Expenses Saved', cls: 'text-cyan-600 dark:text-cyan-400' },
            { value: '3.8x Faster', label: 'In-Chat UPI Conversions', cls: 'text-purple-600 dark:text-purple-300' },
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
                className={`flex flex-col items-center justify-center p-4 rounded-2xl border backdrop-blur-xl transition-colors duration-200 cursor-default ${
                  isHighlighted
                    ? 'border-emerald-400/70 dark:border-emerald-400/60 bg-white dark:bg-slate-900/95 shadow-[0_14px_35px_-8px_rgba(16,185,129,0.28)]'
                    : 'border-slate-200 bg-slate-50/90 dark:bg-slate-900/60 dark:border-slate-800/80 hover:border-emerald-400/60'
                }`}
              >
                <span className={`text-lg sm:text-2xl md:text-3xl font-semibold tracking-tight ${stat.cls}`}>{stat.value}</span>
                <span className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 mt-1 font-normal text-center">{stat.label}</span>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Interactive Master Inventory Showcase Container */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.5 }}
          className="mt-10 sm:mt-14 relative rounded-2xl sm:rounded-3xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-950/80 dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] overflow-hidden backdrop-blur-2xl p-3.5 sm:p-6 md:p-8"
        >
          {/* Header Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 sm:pb-6 border-b border-slate-200 dark:border-slate-800/80">
            <div className="min-w-0">
              <h3 className="text-base sm:text-xl font-medium text-slate-900 dark:text-white flex items-center gap-2">
                <Package className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="leading-snug">Live Master Inventory Cockpit (1,240 SKUs)</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Real-time synchronized inventory across Social Shop, Instagram DMs &amp; Web Storefront.
              </p>
            </div>

            {/* Interactive Sync Trigger */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={handleTriggerSync}
              className="self-start sm:self-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-emerald-500/40 text-xs font-medium text-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-800 dark:text-slate-200 transition-all cursor-pointer shrink-0 whitespace-nowrap"
            >
              {isSyncing ? (
                <RefreshCw className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 animate-spin" />
              ) : (
                <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
              )}
              <span>{isSyncing ? 'Syncing Channels...' : 'Omnichannel Sync Active (100% Live)'}</span>
            </motion.button>
          </div>

          {/* Interactive Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 py-3.5 sm:py-4">
            {CATEGORY_FILTERS.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <motion.button
                  key={cat.id}
                  type="button"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap transition-all cursor-pointer border ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300 shadow-sm dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/50 dark:shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900 hover:border-slate-300 dark:bg-slate-900/60 dark:text-slate-400 dark:border-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200 dark:hover:border-slate-700'
                  }`}
                >
                  {cat.label}
                </motion.button>
              );
            })}
          </div>

          {/* Interactive Product Cards Grid */}
          <AnimatePresence mode="wait">
          <motion.div
            key={selectedCategory}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 mt-1 sm:mt-2"
          >
            {filteredProducts.map((product, index) => {
              const currentStock = stockMap[product.id] ?? product.stock;
              const isUpiCopied = copiedUpiId === product.id;
              const isCaptionCopied = copiedCopyId === product.id;

              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 24, scale: 0.98 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.4, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -6, scale: 1.015 }}
                  className="group relative rounded-2xl border border-slate-200 hover:border-emerald-500/50 bg-white dark:border-slate-800 dark:bg-slate-900/50 overflow-hidden flex flex-col shadow-sm dark:shadow-lg hover:shadow-xl hover:shadow-emerald-500/10 transition-all duration-300"
                >
                  {/* Card Top: Studio Image & Badges */}
                  <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-slate-100 dark:bg-slate-950">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                      priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

                    {/* Top Badges */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-medium border backdrop-blur-md ${product.badgeColor}`}>
                        {product.badge}
                      </span>
                    </div>

                    <div className="absolute top-3 right-3">
                      <span className="px-2 py-0.5 rounded-full bg-slate-950/85 border border-slate-700 text-[10px] font-medium text-slate-200 backdrop-blur-md">
                        SKU: {product.sku}
                      </span>
                    </div>

                    {/* AI Quality Score */}
                    <div className="absolute bottom-2 left-3 flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-500/30 text-[11px] font-medium text-emerald-300 backdrop-blur-md">
                      <Sparkles className="w-3 h-3 text-emerald-400" />
                      AI Score: {product.aiScore}%
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-medium text-slate-900 dark:text-white text-sm line-clamp-1 mb-0.5">
                        {product.name}
                      </h4>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mb-2 font-normal line-clamp-1">
                        {product.hindiName}
                      </p>

                      {/* Price & MRP */}
                      <div className="flex flex-wrap items-baseline gap-2 mb-3">
                        <span className="text-base sm:text-lg font-medium text-emerald-600 dark:text-emerald-400">
                          ₹{product.price.toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs text-slate-500 line-through">
                          ₹{product.originalPrice.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 dark:text-emerald-500 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded">
                          {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                        </span>
                      </div>

                      {/* Interactive Live Stock Display */}
                      <div className="flex items-center justify-between gap-2 p-2 sm:p-2.5 rounded-xl bg-slate-50 border border-slate-200 dark:bg-slate-950/80 dark:border-slate-800/80 mb-3">
                        <span className="text-xs font-normal text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                          <Package className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                          Live Stock:
                        </span>
                        <div className="flex items-center gap-1.5">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.88 }}
                            onClick={() => updateStock(product.id, -1)}
                            aria-label={`Decrease stock for ${product.name}`}
                            className="w-6 h-6 rounded-md bg-slate-200 hover:bg-slate-300 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </motion.button>
                          <motion.span
                            key={currentStock}
                            initial={{ scale: 1.15 }}
                            animate={{ scale: 1 }}
                            transition={{ duration: 0.2 }}
                            className={`text-[11px] font-medium px-2 py-0.5 rounded border whitespace-nowrap ${
                            currentStock === 0
                              ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20'
                          }`}>
                            {currentStock} pcs
                          </motion.span>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.88 }}
                            onClick={() => updateStock(product.id, 1)}
                            aria-label={`Increase stock for ${product.name}`}
                            className="w-6 h-6 rounded-md bg-slate-200 hover:bg-slate-300 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </motion.button>
                        </div>
                      </div>

                      {/* Live Synced Channels Pulsing Indicator */}
                      <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400 mb-3.5 px-1">
                        <span className="font-normal text-slate-500">Live Synced:</span>
                        <div className="flex items-center gap-2">
                          <span className="flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" /> WA
                          </span>
                          <span className="flex items-center gap-1 text-[10px] text-pink-600 dark:text-pink-400 font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-pink-500 dark:bg-pink-400 animate-pulse" /> IG
                          </span>
                          <span className="flex items-center gap-1 text-[10px] text-teal-600 dark:text-teal-400 font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-teal-500 dark:bg-teal-400 animate-pulse" /> Web
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Card Action Buttons */}
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleCopyUpi(product)}
                        className={`py-2 px-2 rounded-xl border text-[11px] sm:text-xs font-medium flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                          isUpiCopied
                            ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/25'
                        }`}
                      >
                        {isUpiCopied ? <Check className="w-3.5 h-3.5 shrink-0" /> : <QrCode className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                        <span>{isUpiCopied ? 'UPI Copied!' : 'UPI QR Active'}</span>
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleCopyAiCaption(product)}
                        className={`py-2 px-2 rounded-xl border text-[11px] sm:text-xs font-medium flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                          isCaptionCopied
                            ? 'bg-teal-500 text-slate-950 border-teal-400'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 dark:text-slate-200 dark:border-slate-700/60'
                        }`}
                      >
                        {isCaptionCopied ? <Check className="w-3.5 h-3.5 shrink-0" /> : <Wand2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />}
                        <span>{isCaptionCopied ? 'Copy Saved!' : 'AI Copy Synced'}</span>
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
          </AnimatePresence>
        </motion.div>
      </motion.section>

      {/* Real-time Omnichannel Sync Animation Visualizer */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="py-12 sm:py-16 bg-slate-50 dark:bg-[#04070D] border-t border-slate-200 dark:border-slate-800/80 relative overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto mb-8 sm:mb-12"
          >
            <span className="text-[11px] sm:text-xs font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-widest block mb-2.5 sm:mb-3">
              Zero Double-Selling • 100% Real-time
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-[36px] font-semibold text-slate-900 dark:text-white tracking-tight mb-3 leading-tight">
              How the Omnichannel Stock Sync Engine Works.
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base">
              One master inventory server radiates changes across Social, Instagram, and Web Store in under 250 milliseconds.
            </p>
          </motion.div>

          {/* Sync Animation UI Hub */}
          <div className="relative mx-auto w-full max-w-5xl pt-2 pb-0">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-center">
              {/* Left Endpoints: Instagram & Facebook */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.4, delay: 0 }}
                className="space-y-3 sm:space-y-4"
              >
                <motion.div
                  whileHover={{ y: -5 }}
                  className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-emerald-200 dark:border-emerald-500/30 shadow-sm dark:shadow-[0_0_25px_rgba(16,185,129,0.1)] flex items-center gap-3.5 sm:gap-4"
                >
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20 flex items-center justify-center shrink-0">
                    <Smartphone className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-medium text-slate-900 dark:text-white text-sm">Social Business Shop</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">Automated carts &amp; in-chat orders</p>
                    <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-medium mt-1">
                      <RefreshCw className="w-3 h-3 animate-spin" /> Live Synced (12ms)
                    </span>
                  </div>
                </motion.div>

                <motion.div
                  whileHover={{ y: -5 }}
                  className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-pink-200 dark:border-pink-500/30 shadow-sm dark:shadow-[0_0_25px_rgba(236,72,153,0.1)] flex items-center gap-3.5 sm:gap-4"
                >
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-pink-50 text-pink-600 border border-pink-200 dark:bg-pink-500/10 dark:text-pink-400 dark:border-pink-500/20 flex items-center justify-center shrink-0">
                    <Share2 className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-medium text-slate-900 dark:text-white text-sm">Instagram DM Catalogue</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">Story tag &amp; Reel purchase links</p>
                    <span className="inline-flex items-center gap-1 text-[10px] text-pink-600 dark:text-pink-400 font-medium mt-1">
                      <RefreshCw className="w-3 h-3 animate-spin" /> Live Synced (18ms)
                    </span>
                  </div>
                </motion.div>
              </motion.div>

              {/* Center: DhandaGrow AI Central Truth Hub */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.4, delay: 0.08 }}
                whileHover={{ y: -5, scale: 1.02 }}
                className="relative p-5 sm:p-7 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-white via-slate-50 to-white dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 border-2 border-emerald-500/50 shadow-lg dark:shadow-[0_0_50px_rgba(16,185,129,0.25)] flex flex-col items-center text-center my-2 md:my-0"
              >
                <div className="absolute -top-3 px-3 py-1 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-medium uppercase tracking-wider">
                  Single Source of Truth
                </div>

                <motion.div
                  animate={{ scale: [1, 1.06, 1] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-400 flex items-center justify-center mb-3 sm:mb-4"
                >
                  <Package className="w-8 h-8 sm:w-10 sm:h-10" />
                </motion.div>

                <h3 className="font-medium text-lg sm:text-xl text-slate-900 dark:text-white">DhandaGrow Master Catalog</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 mb-4">1,240 Active Products Synchronized</p>

                <div className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 text-left text-xs space-y-2">
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-slate-700 dark:text-slate-300 font-normal truncate">Banarasi Silk Saree #402:</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium shrink-0">{stockMap['prod-1'] ?? 14} units</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden relative">
                    <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 w-3/4 rounded-full relative overflow-hidden">
                      <motion.div
                        animate={{ x: ['-100%', '200%'] }}
                        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                        className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/75 to-transparent"
                      />
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-500">Auto-locks stock upon customer checkout</p>
                </div>
              </motion.div>

              {/* Right Endpoints: Live Web Store & UPI Gateway */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.4, delay: 0.16 }}
                className="space-y-3 sm:space-y-4"
              >
                <motion.div
                  whileHover={{ y: -5 }}
                  className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-teal-200 dark:border-teal-500/30 shadow-sm dark:shadow-[0_0_25px_rgba(20,184,166,0.1)] flex items-center gap-3.5 sm:gap-4"
                >
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-teal-50 text-teal-600 border border-teal-200 dark:bg-teal-500/10 dark:text-teal-400 dark:border-teal-500/20 flex items-center justify-center shrink-0">
                    <Globe className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-medium text-slate-900 dark:text-white text-sm">Live Web Storefront</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">Google Merchant &amp; SEO indexed</p>
                    <span className="inline-flex items-center gap-1 text-[10px] text-teal-600 dark:text-teal-400 font-medium mt-1">
                      <RefreshCw className="w-3 h-3 animate-spin" /> Live Synced (14ms)
                    </span>
                  </div>
                </motion.div>

                <motion.div
                  whileHover={{ y: -5 }}
                  className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-purple-200 dark:border-purple-500/30 shadow-sm dark:shadow-[0_0_25px_rgba(168,85,247,0.1)] flex items-center gap-3.5 sm:gap-4"
                >
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-purple-50 text-purple-600 border border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20 flex items-center justify-center shrink-0">
                    <CreditCard className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-medium text-slate-900 dark:text-white text-sm">Razorpay &amp; UPI Gateway</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">Dynamic QR &amp; instant settlement</p>
                    <span className="inline-flex items-center gap-1 text-[10px] text-purple-600 dark:text-purple-400 font-medium mt-1">
                      <CheckCircle2 className="w-3 h-3" /> Auto-Deducts on Pay
                    </span>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 6 AI Superpowers Grid */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="py-12 sm:py-16 bg-white dark:bg-[#070B14]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto mb-8 sm:mb-12"
          >
            <span className="text-[11px] sm:text-xs font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-widest block mb-2.5 sm:mb-3">
              Engineered for Indian Retailers &amp; D2C Brands
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-[36px] font-semibold text-slate-900 dark:text-white tracking-tight mb-3 leading-tight">
              Everything Needed to Run a High-Volume Catalogue.
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base">
              Say goodbye to messy Excel sheets, disconnected Shopify plugins, and stock mismatches.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {[
              {
                title: '1-Click AI Photoshoot',
                desc: 'Take raw phone photos on any table or bed. DhandaGrow AI removes clutter, irons out wrinkles, and showcases apparel or jewellery on virtual Indian models in royal palace settings.',
                badge: 'Studio AI',
                Icon: Wand2,
                cardClass: 'hover:border-emerald-500/45 hover:shadow-emerald-500/15',
                topBar: 'from-emerald-400 via-teal-400 to-cyan-400',
                glow: 'bg-emerald-500/20',
                iconWrap: 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
                badgeClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/25',
                titleHover: 'group-hover:text-emerald-600 dark:group-hover:text-emerald-300',
              },
              {
                title: 'Multilingual AI Copywriter',
                desc: 'AI writes high-converting product descriptions in natural Hinglish, Hindi, and English. Automatically extracts fabrics, wash care instructions, and festive hashtags.',
                badge: 'Hinglish SEO',
                Icon: Bot,
                cardClass: 'hover:border-teal-500/45 hover:shadow-teal-500/15',
                topBar: 'from-teal-400 via-emerald-400 to-sky-400',
                glow: 'bg-teal-500/20',
                iconWrap: 'bg-teal-50 text-teal-600 border-teal-200 dark:bg-teal-500/10 dark:text-teal-400 dark:border-teal-500/20',
                badgeClass: 'bg-teal-500/10 text-teal-600 dark:text-teal-300 border-teal-500/25',
                titleHover: 'group-hover:text-teal-600 dark:group-hover:text-teal-300',
              },
              {
                title: 'Omnichannel Stock Lock',
                desc: 'When a customer buys your last bridal saree on Social Media, stock decrements instantly on your Website and Instagram Shop, preventing embarrassing double sales.',
                badge: '250ms Sync',
                Icon: RefreshCw,
                cardClass: 'hover:border-cyan-500/45 hover:shadow-cyan-500/15',
                topBar: 'from-cyan-400 via-sky-400 to-indigo-400',
                glow: 'bg-cyan-500/20',
                iconWrap: 'bg-cyan-50 text-cyan-600 border-cyan-200 dark:bg-cyan-500/10 dark:text-cyan-400 dark:border-cyan-500/20',
                badgeClass: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 border-cyan-500/25',
                titleHover: 'group-hover:text-cyan-600 dark:group-hover:text-cyan-300',
              },
              {
                title: '1-Tap UPI QR In-Chat',
                desc: 'Every product automatically generates a unique checkout link with Google Pay, PhonePe, and Paytm support. Send it into any chat to collect instant advance payment.',
                badge: 'Instant Pay',
                Icon: QrCode,
                cardClass: 'hover:border-purple-500/45 hover:shadow-purple-500/15',
                topBar: 'from-purple-400 via-fuchsia-400 to-pink-400',
                glow: 'bg-purple-500/20',
                iconWrap: 'bg-purple-50 text-purple-600 border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20',
                badgeClass: 'bg-purple-500/10 text-purple-600 dark:text-purple-300 border-purple-500/25',
                titleHover: 'group-hover:text-purple-600 dark:group-hover:text-purple-300',
              },
              {
                title: 'Festive Price Drops & Nudges',
                desc: 'Apply 15% Diwali or Wedding Season discounts across 500 products with one click. Automated nudges notify leads who inquired about those items earlier.',
                badge: 'Auto Deals',
                Icon: Flame,
                cardClass: 'hover:border-pink-500/45 hover:shadow-pink-500/15',
                topBar: 'from-pink-400 via-rose-400 to-orange-400',
                glow: 'bg-pink-500/20',
                iconWrap: 'bg-pink-50 text-pink-600 border-pink-200 dark:bg-pink-500/10 dark:text-pink-400 dark:border-pink-500/20',
                badgeClass: 'bg-pink-500/10 text-pink-600 dark:text-pink-300 border-pink-500/25',
                titleHover: 'group-hover:text-pink-600 dark:group-hover:text-pink-300',
              },
              {
                title: 'Predictive Restock Alerts',
                desc: 'Receive proactive Instant alerts when fast-moving items dip below safety thresholds, forecasting supplier reorder times before peak wedding rush.',
                badge: 'Smart Alerts',
                Icon: Tag,
                cardClass: 'hover:border-amber-500/45 hover:shadow-amber-500/15',
                topBar: 'from-amber-400 via-orange-400 to-yellow-400',
                glow: 'bg-amber-500/20',
                iconWrap: 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
                badgeClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-300 border-amber-500/25',
                titleHover: 'group-hover:text-amber-600 dark:group-hover:text-amber-300',
              },
            ].map(({ title, desc, badge, Icon, cardClass, topBar, glow, iconWrap, badgeClass, titleHover }, idx) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.4, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -5, scale: 1.02, rotateX: 2, rotateY: -2 }}
                style={{ transformPerspective: 1000 }}
                className={`group relative overflow-hidden p-5 sm:p-7 rounded-2xl bg-slate-50 border border-slate-200 dark:bg-gradient-to-br dark:from-[#171d31] dark:via-[#121726] dark:to-[#0d111d] dark:border-slate-800 shadow-sm dark:shadow-lg hover:shadow-xl transition-all duration-300 ease-out ${cardClass}`}
              >
                <div className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${topBar} opacity-75 group-hover:opacity-100 transition-opacity duration-300 overflow-hidden`}>
                  <motion.div
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: (idx % 3) * 0.35, repeatDelay: 0.7 }}
                    className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/90 to-transparent"
                  />
                </div>
                <div className={`absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl opacity-15 dark:opacity-35 group-hover:opacity-30 dark:group-hover:opacity-75 transition-opacity duration-300 pointer-events-none ${glow}`} />
                <div className="relative z-10">
                  <div className="flex items-start justify-between gap-3 mb-4 sm:mb-5">
                    <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl border flex items-center justify-center group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300 ease-out ${iconWrap}`}>
                      <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium border ${badgeClass}`}>
                      {badge}
                    </span>
                  </div>
                  <h3 className={`text-base sm:text-lg font-medium text-slate-900 dark:text-white mb-2 transition-colors duration-300 ${titleHover}`}>{title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Feature Showcase & Expansion Sections */}
      <FeatureShowcaseSection feature="catalogue" />
      <FeatureExpansionSections feature="catalogue" />

      {/* Bottom CTA */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="py-14 sm:py-20 bg-gradient-to-b from-white to-slate-50 dark:from-[#070B14] dark:to-[#04070D] text-center text-slate-900 dark:text-white relative overflow-hidden"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] sm:w-[600px] h-[280px] sm:h-[400px] bg-emerald-500/10 blur-[150px] rounded-full pointer-events-none -z-10" />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-400 text-[11px] sm:text-xs font-medium uppercase tracking-wider mb-5 sm:mb-6">
            <Sparkles className="w-3.5 h-3.5 shrink-0 animate-pulse" /> Start Free Today
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight mb-4 leading-tight">
            Stop Managing Products in Messy Excel. Let DhandaGrow AI Run Your Catalogue.
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base md:text-lg mb-7 sm:mb-9 max-w-2xl mx-auto">
            Sync across Social, Instagram, and your Web Store in 60 seconds with instant UPI checkout.
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 max-w-md sm:max-w-none mx-auto">
            <Button
              size="lg"
              className="w-full sm:w-auto h-12 sm:h-14 px-7 sm:px-9 text-sm sm:text-base rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold shadow-[0_0_40px_rgba(16,185,129,0.35)] transition-all hover:scale-105 active:scale-95 border-0 animate-shimmer-btn"
              asChild
            >
              <Link href="/download">Launch Smart Catalogue Free</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="w-full sm:w-auto h-12 sm:h-14 px-7 sm:px-8 text-sm sm:text-base rounded-full border-slate-300 bg-white text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/80 dark:text-white dark:hover:bg-slate-800 hover:scale-103 active:scale-97 transition-all"
              asChild
            >
              <Link href="/features/crm">Explore Leads CRM</Link>
            </Button>
          </div>
        </motion.div>
      </motion.section>

      <Footer />
    </main>
  );
}
