'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { FeatureShowcaseSection } from '@/components/FeatureShowcaseSection';
import { 
  Camera, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  ChevronDown, 
  Zap, 
  Shirt,
  User,
  Sliders,
  Store,
  Layers,
  Flame,
  ShieldCheck,
  Eye,
  Crown,
  Check,
  ShoppingBag,
  Palette,
  Copy,
  Loader2
} from 'lucide-react';

interface FashionPreset {
  id: string;
  garmentName: string;
  category: string;
  color: string;
  gender: 'female' | 'male';
  modelStyle: string;
  pose: string;
  background: string;
  shotType: string;
  view: string;
  image: string;
  badge: string;
  badgeColor: string;
  description: string;
}

const fashionPresets: FashionPreset[] = [
  {
    id: 'saree',
    garmentName: 'Banarasi Silk Saree',
    category: 'Saree',
    color: 'Red and Gold Multi-color',
    gender: 'female',
    modelStyle: 'Traditional Fashion',
    pose: 'STANDING',
    background: 'STUDIO',
    shotType: 'FULL_BODY',
    view: 'FRONT',
    image: '/images/fashion-photoshoot-hero.jpg',
    badge: 'Ethnic Bestseller ✨',
    badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    description: 'Intricate golden zari embroidery and pallu pleats draped on a graceful Indian fashion model with studio softbox lighting.'
  },
  {
    id: 'kurti',
    garmentName: 'Embroidered Anarkali Kurti',
    category: 'Kurti / Dress',
    color: 'Pastel Floral Pink',
    gender: 'female',
    modelStyle: 'Casual Editorial',
    pose: 'STANDING',
    background: 'OUTDOOR GARDEN',
    shotType: 'FULL_BODY',
    view: 'FRONT',
    image: '/images/fashion-categories-showcase.jpg',
    badge: 'Festive Everyday 🌸',
    badgeColor: 'bg-pink-500/20 text-pink-300 border-pink-500/30',
    description: 'Lightweight flared Anarkali silhouette with floral threadwork captured under natural golden hour daylight.'
  },
  {
    id: 'sherwani',
    garmentName: 'Royal Heritage Sherwani Set',
    category: 'Sherwani / Kurta',
    color: 'Midnight Blue & Gold',
    gender: 'male',
    modelStyle: 'Royal Heritage',
    pose: 'STANDING',
    background: 'HERITAGE PALACE',
    shotType: 'FULL_BODY',
    view: 'FRONT',
    image: '/images/fashion-categories-showcase.jpg',
    badge: 'Groom & Wedding 👑',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    description: 'Handcrafted zari brocade sherwani with regal posture set against Rajasthani stone palace arches.'
  },
  {
    id: 'streetwear',
    garmentName: '280 GSM Oversized Hoodie',
    category: 'Streetwear / Hoodie',
    color: 'Electric Purple Drip',
    gender: 'male',
    modelStyle: 'Urban Streetwear',
    pose: 'SITTING',
    background: 'MODERN CAFE',
    shotType: 'UPPER_BODY',
    view: 'FRONT',
    image: '/images/fashion-categories-showcase.jpg',
    badge: 'Gen-Z Trending 🔥',
    badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    description: 'Heavyweight streetwear silhouette styled with relaxed cafe ambience and contemporary aesthetic.'
  }
];

const photoshootFaqs = [
  {
    q: 'How does AI Photoshoot generate models wearing our specific clothing items?',
    a: 'DhandaGrow AI allows you to either select "Custom Clothing" (specifying category, color, and fabric pattern) or choose items directly from your uploaded Product Catalog. The AI accurately reconstructs realistic fabric drape, pleats, embroidery textures, and lighting on lifelike Indian models.'
  },
  {
    q: 'Can I shoot Indian ethnic wear like Sarees, Kurtis, and Lehengas?',
    a: 'Yes, absolutely! The AI is natively trained on Indian ethnic and western clothing, including Banarasi and Kanjeevaram sarees, Anarkali suits, bridal lehengas, kurtas, sherwanis, and Gen-Z oversized streetwear.'
  },
  {
    q: 'Can I change the model gender, pose, and background?',
    a: 'Yes! In Step 2 (Model & Style Settings), you can choose Female or Male models, pick poses (Standing, Sitting, Walking), and select environments like Clean Studio, Heritage Palace Courtyard, Outdoor Garden, or Modern Cafe.'
  },
  {
    q: 'Are these fashion photos compliant with Myntra, Amazon, Flipkart, and Meesho?',
    a: 'Yes, 100%. You can generate high-resolution full-body marketplace-compliant catalog shots on clean backgrounds, as well as creative lifestyle shots for Instagram, Facebook ads, and Shopify stores.'
  },
  {
    q: 'How much money does this save compared to a traditional physical model shoot?',
    a: 'A standard fashion model photoshoot in India costs ₹35,000 to ₹1,50,000 per day for model fees, makeup artists, photographers, studio rent, and post-production retouching. With DhandaGrow AI, you generate runway-grade photos in seconds for a fraction of the cost.'
  },
  {
    q: 'Do I get complete commercial rights for marketing and advertisements?',
    a: 'Yes! All fashion imagery generated through DhandaGrow AI is 100% royalty-free with complete commercial rights for e-commerce listings, print catalogs, digital ads, hoardings, and social media.'
  }
];

interface HeroSlide {
  id: string;
  image: string;
  title: string;
  category: string;
  color: string;
  model: string;
  pose: string;
  set: string;
  badge: string;
  tags: { text: string; top: string; left: string }[];
}

const heroShowcaseSlides: HeroSlide[] = [
  {
    id: 'saree',
    image: '/images/fashion-photoshoot-hero.jpg',
    title: 'Banarasi Saree Photoshoot',
    category: 'Saree',
    color: 'Red & Gold Multi-color',
    model: 'Model: Indian Female #104',
    pose: 'Pose: STANDING',
    set: 'Set: STUDIO SOFTBOX',
    badge: 'Category: Saree • Red & Gold Multi-color',
    tags: [
      { text: '98.6% Banarasi Silk Zari', top: '34%', left: '46%' },
      { text: 'Auto-Pleat Drape Physics', top: '65%', left: '53%' },
      { text: 'Key Light: 3200K Diffused', top: '22%', left: '22%' }
    ]
  },
  {
    id: 'before-after',
    image: '/images/fashion-photoshoot-before-after.jpg',
    title: 'Raw to Runway Transformation',
    category: 'Transformation',
    color: 'Folded Garment ➔ Runway',
    model: 'DhandaGrow Virtual Studio',
    pose: 'SIDE BY SIDE',
    set: 'Set: RUNWAY LUXURY',
    badge: 'Transformation: Flat Lay ➔ Runway Model',
    tags: [
      { text: 'Raw Flat Lay Garment', top: '45%', left: '22%' },
      { text: 'AI Model & Drape Synthesized', top: '38%', left: '72%' },
      { text: 'Amazon / Myntra 300 DPI Export', top: '82%', left: '48%' }
    ]
  },
  {
    id: 'categories',
    image: '/images/fashion-categories-showcase.jpg',
    title: 'Multi-Category Fashion Engine',
    category: 'Apparel Suite',
    color: 'Ethnic & Modern Collection',
    model: 'Diverse Regional Indian Models',
    pose: '4x POSES: STANDING, SITTING, WALKING',
    set: 'STUDIO / GARDEN / PALACE / CAFE',
    badge: 'Multi-Style: Saree • Kurti • Sherwani • Streetwear',
    tags: [
      { text: 'Royal Saree • Studio', top: '16%', left: '10%' },
      { text: 'Anarkali Kurti • Garden', top: '16%', left: '34%' },
      { text: 'Royal Sherwani • Palace', top: '16%', left: '58%' },
      { text: 'Streetwear • Cafe', top: '16%', left: '82%' }
    ]
  }
];

const sampleCatalogProducts = [
  {
    id: 'prod-1',
    name: 'Pure Banarasi Silk Saree',
    category: 'Saree',
    color: 'Red & Gold Multi-color',
    image: '/images/fashion-photoshoot-hero.jpg',
    resultImage: '/images/fashion-photoshoot-hero.jpg',
    gender: 'female' as const,
    style: 'traditional',
    pose: 'STANDING',
    bg: 'STUDIO'
  },
  {
    id: 'prod-2',
    name: 'Embroidered Anarkali Kurti',
    category: 'Kurti',
    color: 'Pastel Floral Pink',
    image: '/images/fashion-categories-showcase.jpg',
    resultImage: '/images/fashion-categories-showcase.jpg',
    gender: 'female' as const,
    style: 'editorial',
    pose: 'STANDING',
    bg: 'OUTDOOR GARDEN'
  },
  {
    id: 'prod-3',
    name: 'Royal Zari Sherwani Set',
    category: 'Sherwani',
    color: 'Midnight Blue & Gold',
    image: '/images/fashion-categories-showcase.jpg',
    resultImage: '/images/fashion-categories-showcase.jpg',
    gender: 'male' as const,
    style: 'royal_heritage',
    pose: 'STANDING',
    bg: 'HERITAGE PALACE'
  },
  {
    id: 'prod-4',
    name: '280 GSM Oversized Hoodie',
    category: 'Streetwear',
    color: 'Electric Purple Drip',
    image: '/images/streetwear-drop-banner.jpg',
    resultImage: '/images/fashion-categories-showcase.jpg',
    gender: 'male' as const,
    style: 'streetwear',
    pose: 'SITTING',
    bg: 'MODERN CAFE'
  }
];

export default function PhotoshootPage() {
  const [activePreset, setActivePreset] = useState<FashionPreset>(fashionPresets[0]);
  const [inputType, setInputType] = useState<'custom' | 'product'>('custom');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isFlashing, setIsFlashing] = useState(false);
  const [workflowGarment, setWorkflowGarment] = useState<'Saree' | 'Kurti' | 'Lehenga' | 'Streetwear'>('Saree');

  // Exact Flow Form State (matching app/(dashboard)/fashion-ai/photoshoot/page.tsx)
  const [selectedCategory, setSelectedCategory] = useState<string>('Saree');
  const [selectedColor, setSelectedColor] = useState<string>('Red and Gold Multi-color');
  const [selectedGender, setSelectedGender] = useState<'female' | 'male'>('female');
  const [selectedStyle, setSelectedStyle] = useState<string>('traditional');
  const [selectedPose, setSelectedPose] = useState<string>('STANDING');
  const [selectedBackground, setSelectedBackground] = useState<string>('STUDIO');
  const [selectedShotType, setSelectedShotType] = useState<string>('FULL_BODY');
  const [selectedView, setSelectedView] = useState<string>('FRONT');
  const [selectedProductId, setSelectedProductId] = useState<string>('prod-1');

  // Live Simulation & Output State
  const [isSimulating, setIsSimulating] = useState(false);
  const [simStep, setSimStep] = useState(0);
  const [generatedResult, setGeneratedResult] = useState<{
    image: string;
    title: string;
    category: string;
    color: string;
    gender: string;
    pose: string;
    background: string;
    time: string;
  } | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const triggerSlideChange = (newIndexOrFn: number | ((prev: number) => number)) => {
    setIsFlashing(true);
    setTimeout(() => setIsFlashing(false), 350);
    if (typeof newIndexOrFn === 'function') {
      setHeroSlideIndex(newIndexOrFn);
    } else {
      setHeroSlideIndex(newIndexOrFn);
    }
  };

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      triggerSlideChange((prev) => (prev + 1) % heroShowcaseSlides.length);
    }, 4200);
    return () => clearInterval(interval);
  }, [isPaused]);

  const handleSelectPreset = (preset: FashionPreset) => {
    setActivePreset(preset);
    setInputType('custom');
    setGeneratedResult(null);
    setSelectedCategory(preset.category.split(' ')[0]);
    setSelectedColor(preset.color);
    setSelectedGender(preset.gender);
    setSelectedPose(preset.pose);
    setSelectedBackground(preset.background);
    setSelectedShotType(preset.shotType);
    setSelectedView(preset.view);
    if (preset.id === 'saree') setSelectedStyle('traditional');
    else if (preset.id === 'kurti') setSelectedStyle('editorial');
    else if (preset.id === 'sherwani') setSelectedStyle('royal_heritage');
    else if (preset.id === 'streetwear') setSelectedStyle('streetwear');
  };

  const handleSelectProduct = (prod: typeof sampleCatalogProducts[0]) => {
    setSelectedProductId(prod.id);
    setGeneratedResult(null);
    setSelectedCategory(prod.category);
    setSelectedColor(prod.color);
    setSelectedGender(prod.gender);
    setSelectedStyle(prod.style);
    setSelectedPose(prod.pose);
    setSelectedBackground(prod.bg);
  };

  const handleSimulatePhotoshoot = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSimulating) return;
    setIsSimulating(true);
    setSimStep(1);

    setTimeout(() => setSimStep(2), 350);
    setTimeout(() => setSimStep(3), 700);
    setTimeout(() => setSimStep(4), 1050);
    setTimeout(() => {
      setIsSimulating(false);
      setSimStep(0);

      let resultImg = activePreset.image || '/images/fashion-photoshoot-hero.jpg';
      if (inputType === 'product') {
        resultImg = sampleCatalogProducts.find((p) => p.id === selectedProductId)?.resultImage || resultImg;
      } else if (selectedCategory === 'Saree') {
        resultImg = '/images/fashion-photoshoot-hero.jpg';
      } else if (selectedCategory === 'Lehenga') {
        resultImg = '/images/royal-ethnic-banner.jpg';
      } else if (['Kurti', 'Sherwani', 'Streetwear', 'Dress', 'Shirt'].includes(selectedCategory)) {
        resultImg = '/images/fashion-categories-showcase.jpg';
      }

      setGeneratedResult({
        image: resultImg,
        title: inputType === 'custom' ? `${selectedColor} ${selectedCategory}` : (sampleCatalogProducts.find(p => p.id === selectedProductId)?.name || `${selectedColor} ${selectedCategory}`),
        category: selectedCategory,
        color: selectedColor,
        gender: selectedGender,
        pose: selectedPose,
        background: selectedBackground,
        time: '1.2s'
      });
    }, 1400);
  };

  const handleCopyPrompt = () => {
    const promptText = `Generate high-fashion 4k editorial photoshoot of an Indian ${selectedGender} model wearing ${selectedColor} ${selectedCategory}, ${selectedPose.toLowerCase()} pose in ${selectedBackground.toLowerCase()} setting with studio lighting, realistic fabric draping, 85mm lens f/1.4.`;
    navigator.clipboard.writeText(promptText);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const currentHeroSlide = heroShowcaseSlides[heroSlideIndex];

  return (
    <main className="min-h-screen overflow-x-clip bg-white dark:bg-[#06080f] text-slate-900 dark:text-white selection:bg-purple-600/40 selection:text-white font-sans">
      <Navbar />
      
      {/* 1. Cinematic Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative pt-24 sm:pt-28 lg:pt-28 pb-10 lg:pb-14 overflow-hidden flex flex-col items-center justify-center"
      >
        {/* Ambient atmospheric glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-purple-900/20 blur-[160px] rounded-full pointer-events-none" />
        <div className="absolute top-10 right-0 w-[500px] h-[500px] bg-pink-900/15 blur-[150px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full">
          {/* Left Column: Text & CTAs */}
          <motion.div
            initial={{ opacity: 0, x: -32 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left"
          >
            <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-purple-50 dark:bg-white/5 border border-purple-200 dark:border-purple-500/20 mb-6 backdrop-blur-md shadow-sm dark:shadow-lg dark:shadow-purple-950/20 max-w-full">
              <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
              <span className="text-[11px] sm:text-xs font-bold tracking-widest uppercase text-slate-800 dark:text-slate-200">
                AI Photoshoot Studio • Virtual Model Photography
              </span>
              <span className="bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 text-[10px] font-black uppercase px-2 py-0.5 rounded-full border border-purple-200 dark:border-purple-500/30 shrink-0">
                v2.0 Active
              </span>
            </div>

            <h1 className="text-3xl min-[375px]:text-[34px] sm:text-4xl md:text-5xl lg:text-[50px] xl:text-[56px] font-black mb-5 tracking-tight leading-[1.08]">
              From Raw Garment <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-amber-300 font-serif italic pr-2">
                To Runway Model.
              </span>
            </h1>

            <p className="text-sm sm:text-base lg:text-[17px] text-slate-600 dark:text-slate-300 max-w-xl font-normal leading-relaxed mb-7">
              Generate professional fashion photography for your clothing items. Turn folded sarees, kurtis, lehengas, and streetwear into high-fashion model shoots on diverse Indian models in 3 seconds — zero studio rent or model hiring costs.
            </p>

            {/* Key Value Highlights Bullets */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8 w-full max-w-xl text-left">
              {[
                'Indian Male & Female AI Models',
                'Sarees, Kurtis, Lehengas & Streetwear',
                'Standing, Walking & Editorial Poses',
                'Studio, Palace & Outdoor Environments'
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 text-xs sm:text-[13px] font-semibold text-slate-800 dark:text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-nowrap items-stretch sm:items-center justify-center lg:justify-start gap-3 sm:gap-4 w-full sm:w-auto max-w-full">
              <Link href="/login/user" className="w-full sm:w-auto max-w-full shrink-0">
                <Button
                  variant="default"
                  size="lg"
                  className="h-auto min-h-12 sm:h-13 py-3 sm:py-0 px-5 sm:px-7 text-sm sm:text-base rounded-full bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 hover:opacity-95 text-white font-bold shadow-xl shadow-purple-900/30 cursor-pointer w-full sm:w-auto max-w-full whitespace-normal sm:whitespace-nowrap text-center border-0"
                >
                  <span>Launch Fashion Photoshoot</span>
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 ml-2 shrink-0" />
                </Button>
              </Link>

              <a
                href="#interactive-simulator"
                className="inline-flex items-center justify-center min-h-12 sm:h-13 py-3 sm:py-0 px-5 sm:px-6 text-sm sm:text-base font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 hover:border-purple-400/40 rounded-full transition-all text-center w-full sm:w-auto max-w-full whitespace-normal sm:whitespace-nowrap shrink-0"
              >
                <Eye className="w-4 h-4 mr-2 text-purple-400 shrink-0" />
                <span>Try Live Model Simulator</span>
              </a>
            </div>
          </motion.div>

          {/* Right Column: DHANDAGROW AI STUDIO — WORKFLOW Card */}
          <motion.div
            initial={{ opacity: 0, x: 32 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -4 }}
            className="lg:col-span-6 w-full"
          >
            <div className="rounded-3xl bg-white/95 dark:bg-[#0c101d]/95 border border-purple-200 dark:border-purple-500/25 p-4 sm:p-5 shadow-[0_25px_70px_-15px_rgba(147,51,234,0.12)] dark:shadow-[0_25px_70px_-15px_rgba(147,51,234,0.3)] backdrop-blur-xl">
              {/* Studio Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-4 border-b border-slate-200 dark:border-white/10">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400 animate-pulse" />
                  <span className="text-[11px] font-bold tracking-wider uppercase text-slate-800 dark:text-slate-200">
                    DhandaGrow AI Studio — Workflow
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-semibold">
                  {(['Saree', 'Kurti', 'Lehenga', 'Streetwear'] as const).map((tag) => {
                    const isSelected = workflowGarment === tag;
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setWorkflowGarment(tag)}
                        className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-purple-100 dark:bg-purple-500/25 text-purple-700 dark:text-purple-200 border border-purple-300 dark:border-purple-400/40 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Workflow Grid */}
              <div className="grid sm:grid-cols-12 gap-3.5">
                {/* Steps 01 & 02 */}
                <div className="sm:col-span-6 flex flex-col gap-3.5">
                  <div className="rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-1.5 py-0.5 rounded bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 text-[10px] font-bold">01</span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">Upload Garment</span>
                    </div>
                    <div className="relative h-24 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/10 flex items-center justify-center overflow-hidden">
                      <img
                        src={
                          workflowGarment === 'Lehenga'
                            ? '/images/bridal-lehenga-photoshoot.jpg'
                            : workflowGarment === 'Streetwear'
                              ? '/images/mens-luxury-photoshoot.jpg'
                              : workflowGarment === 'Kurti'
                                ? '/images/ai-photoshoot-hero.jpg'
                                : '/images/product-banarasi-saree.jpg'
                        }
                        alt={workflowGarment}
                        className="absolute inset-0 w-full h-full object-cover opacity-85 transition-all duration-300"
                      />
                      <motion.div
                        animate={{ y: ['-100%', '200%'] }}
                        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-purple-400 to-transparent shadow-[0_0_12px_#a855f7] z-10"
                      />
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-2">Raw Garment Uploaded • Ready</p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-1.5 py-0.5 rounded bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 text-[10px] font-bold">02</span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">Select AI Model &amp; Pose</span>
                    </div>
                    <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-500/15 border border-purple-200 dark:border-purple-400/40 flex items-center justify-between mb-2">
                      <div>
                        <p className="text-[11px] font-bold text-slate-900 dark:text-white">Model: Ananya</p>
                        <p className="text-[9px] text-purple-700 dark:text-purple-200">Ethnic / Editorial</p>
                      </div>
                      <CheckCircle2 className="w-4 h-4 text-purple-600 dark:text-purple-300" />
                    </div>
                    <div className="space-y-1.5 text-[10px] text-slate-700 dark:text-slate-300">
                      <div className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10">Editorial Runway Walk</div>
                      <div className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10">Palace Courtyard, Jaipur</div>
                    </div>
                  </div>
                </div>

                {/* Step 03 Runway Output */}
                <div className="sm:col-span-6 rounded-2xl bg-slate-950 border border-purple-500/25 p-3 flex flex-col justify-between relative overflow-hidden min-h-[260px]">
                  <img
                    src={
                      workflowGarment === 'Lehenga'
                        ? '/images/bridal-lehenga-photoshoot.jpg'
                        : workflowGarment === 'Streetwear'
                          ? '/images/mens-luxury-photoshoot.jpg'
                          : workflowGarment === 'Kurti'
                            ? '/images/ai-photoshoot-sets.jpg'
                            : '/images/fashion-photoshoot-hero.jpg'
                    }
                    alt={`${workflowGarment} Runway Model Output`}
                    className="absolute inset-0 w-full h-full object-cover object-top transition-all duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/45" />
                  <div className="flex items-center gap-2 relative z-10">
                    <span className="px-1.5 py-0.5 rounded bg-pink-500/20 text-pink-300 text-[10px] font-bold">03</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-200">Runway Output</span>
                  </div>

                  <div className="my-auto py-4 flex flex-col items-center text-center relative z-10">
                    <div className="px-2.5 py-1 rounded-lg bg-black/60 border border-white/15 text-[10px] font-semibold text-purple-200 mb-2">
                      ✨ Fabric Texture Preserved 100%
                    </div>
                    <div className="px-2.5 py-1 rounded-lg bg-black/60 border border-white/15 text-[10px] font-semibold text-pink-200">
                      3D Fit Simulation Active
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-emerald-300 font-semibold relative z-10 bg-black/50 px-2.5 py-1.5 rounded-lg border border-white/10">
                    <span>Generated in 2.8s • 4K</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Hero Panorama Viewfinder removed */}
        {false && (
        <div 
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="w-full max-w-[94vw] lg:max-w-6xl mx-auto mt-8 sm:mt-10 relative z-10 rounded-[28px] sm:rounded-[44px] overflow-hidden border border-purple-500/30 shadow-[0_25px_90px_rgba(147,51,234,0.25)] bg-zinc-950 group select-none flex flex-col"
        >
          {/* Top HUD Bar (stacked cleanly above image on mobile to prevent collisions & clipping) */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 sm:p-0 bg-zinc-950/95 border-b border-white/10 sm:border-0 sm:bg-transparent sm:absolute sm:top-6 sm:left-8 sm:right-8 sm:z-30 sm:pointer-events-none">
            <div className="flex items-center gap-2 bg-black/75 backdrop-blur-md px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full border border-white/15 max-w-full">
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-purple-500 animate-pulse shrink-0" />
              <span className="text-[10px] sm:text-[11px] font-mono font-bold tracking-wider text-white truncate">
                LIVE AI FASHION PHOTO PREVIEW
              </span>
              <span className="text-[10px] font-mono text-purple-400 font-semibold hidden md:inline-block shrink-0">
                • 4K RAW
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 bg-black/80 backdrop-blur-md px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full border border-purple-500/30 text-[11px] sm:text-xs font-bold text-amber-300 shadow-md max-w-full">
              <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate">{currentHeroSlide.badge}</span>
            </div>
          </div>

          <div className="relative w-full">
            {/* Subtle Ambient Backing Vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 z-10 pointer-events-none" />

            {/* Camera Shutter Flash Effect */}
            {isFlashing && (
              <div className="absolute inset-0 bg-white/35 z-40 pointer-events-none animate-camera-flash" />
            )}

            {/* AI Scanning Laser Line (Animates across photo) */}
            <div className="absolute top-0 bottom-0 w-1 bg-gradient-to-b from-transparent via-purple-400 to-transparent shadow-[0_0_20px_#c084fc] pointer-events-none z-20 animate-laser-scan">
              <div className="absolute top-1/2 -translate-y-1/2 -left-1 w-3 h-3 rounded-full bg-purple-300 blur-[1px] animate-pulse" />
            </div>

            {/* Dynamic Images with Crossfade & Subtle Breathing Zoom Animation */}
            <div className="relative w-full aspect-[16/10] sm:aspect-auto sm:h-[480px] md:h-[580px] lg:h-[620px] xl:h-[680px] overflow-hidden">
              {heroShowcaseSlides.map((slide, idx) => {
                const isActive = idx === heroSlideIndex;
                return (
                  <div
                    key={slide.id}
                    className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                      isActive ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none -z-10'
                    }`}
                  >
                    <img
                      src={slide.image}
                      alt={slide.title}
                      className={`w-full h-full object-cover select-none transition-transform duration-[7000ms] ease-out ${
                        isActive ? 'scale-[1.03] animate-float-subtle' : 'scale-100'
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            {/* Viewfinder HUD Frame & Reticle */}
            <div className="absolute inset-2 sm:inset-6 border border-white/20 z-20 pointer-events-none rounded-xl sm:rounded-3xl">
              {/* Viewfinder Corners with Glowing Pulse */}
              <div className="absolute top-0 left-0 w-5 h-5 sm:w-8 sm:h-8 border-t-2 border-l-2 border-purple-400 animate-focus-pulse" />
              <div className="absolute top-0 right-0 w-5 h-5 sm:w-8 sm:h-8 border-t-2 border-r-2 border-purple-400 animate-focus-pulse" />
              <div className="absolute bottom-0 left-0 w-5 h-5 sm:w-8 sm:h-8 border-b-2 border-l-2 border-purple-400 animate-focus-pulse" />
              <div className="absolute bottom-0 right-0 w-5 h-5 sm:w-8 sm:h-8 border-b-2 border-r-2 border-purple-400 animate-focus-pulse" />

              {/* Central Animated Camera Reticle */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-55 sm:opacity-85">
                <div className="relative w-16 h-16 sm:w-28 sm:h-28 flex items-center justify-center">
                  {/* Rotating Dashed Degree Ring */}
                  <div className="absolute inset-0 border border-dashed border-purple-400/50 rounded-full animate-reticle-spin" />
                  {/* Outer Focus Circle */}
                  <div className="w-10 h-10 sm:w-16 sm:h-16 border border-white/30 rounded-full flex items-center justify-center animate-focus-pulse">
                    <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-ping" />
                  </div>
                  {/* Center Crosshairs */}
                  <div className="absolute w-5 sm:w-6 h-[1px] bg-purple-400/70" />
                  <div className="absolute h-5 sm:h-6 w-[1px] bg-purple-400/70" />
                </div>
              </div>

              {/* Dynamic AI Recognition Tags (Floating on active slide) */}
              <div className="hidden md:block">
                {currentHeroSlide.tags.map((tag, tIdx) => (
                  <div
                    key={tIdx}
                    style={{ top: tag.top, left: tag.left }}
                    className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 bg-black/80 backdrop-blur-md border border-purple-500/40 px-3 py-1 rounded-full text-[11px] font-semibold text-purple-200 shadow-lg shadow-purple-950/40 animate-float-subtle"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-ping" />
                    <span>{tag.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Floating Lighting Pill & Interactive Selectors */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3 p-2.5 sm:p-0 bg-zinc-950/95 border-t border-white/10 sm:border-0 sm:bg-transparent sm:absolute sm:bottom-6 sm:left-8 sm:right-8 sm:z-30 pointer-events-auto">
            <div className="hidden sm:flex flex-wrap items-center gap-2 lg:gap-3 bg-black/85 backdrop-blur-md px-3.5 lg:px-4 py-2 lg:py-2.5 rounded-xl border border-white/15 text-[11px] lg:text-xs text-slate-300">
              <span className="flex items-center gap-1.5 text-purple-400 font-bold">
                <Camera className="w-3.5 h-3.5 shrink-0" /> {currentHeroSlide.model}
              </span>
              <span className="text-slate-600">|</span>
              <span className="font-mono text-slate-300">{currentHeroSlide.pose}</span>
              <span className="text-slate-600 hidden lg:inline">|</span>
              <span className="text-slate-300 font-medium hidden lg:inline">{currentHeroSlide.set}</span>
              <span className="text-slate-600 hidden xl:inline">|</span>
              <span className="text-emerald-400 font-semibold hidden xl:inline">Amazon &amp; Myntra Ready</span>
            </div>

            {/* Interactive Slide Controls & Thumbnail Selectors */}
            <div className="flex items-center justify-center sm:justify-end gap-1.5 bg-black/85 backdrop-blur-md p-1.5 rounded-xl border border-white/15 self-center sm:self-end">
              {heroShowcaseSlides.map((slide, sIdx) => {
                const isSel = sIdx === heroSlideIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => triggerSlideChange(sIdx)}
                    className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                      isSel
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md shadow-purple-600/30'
                        : 'text-slate-400 hover:text-white bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    {sIdx === 0 ? 'Saree' : sIdx === 1 ? 'Runway' : '4x Styles'}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        )}
      </motion.section>

      {/* 2. Key Stats Strip */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.12 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="py-8 border-y border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090b14] relative z-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 text-center">
            {[
              { value: '₹1.5L+', label: 'Saved per Seasonal Shoot' },
              { value: '3s', label: 'Average Generation Time' },
              { value: '100%', label: 'Commercial Rights & Ownership' },
              { value: '10x', label: 'Faster Catalog Production' },
            ].map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 18, scale: 0.94 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -5, scale: 1.04, rotateX: 4, rotateY: -4 }}
                style={{ transformPerspective: 900 }}
                className="flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl border border-slate-200 dark:border-white/10 hover:border-purple-400/50 bg-white dark:bg-white/[0.02] hover:bg-purple-50/50 dark:hover:bg-white/[0.05] hover:shadow-[0_14px_35px_-8px_rgba(168,85,247,0.3)] transition-all cursor-default min-w-0"
              >
                <h3 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mb-1.5 sm:mb-2 tracking-tight">
                  {stat.value}
                </h3>
                <p className="text-[11px] sm:text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 3. Before & After Showcase: Raw to Runway Transformation */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.12 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-10 sm:py-14 bg-white dark:bg-[#06080f] relative"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-6 sm:mb-8">
            <span className="text-purple-400 font-bold text-xs sm:text-sm tracking-wider uppercase inline-block mb-2">
              The Real Magic
            </span>
            <h2 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl lg:text-[40px] font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              Raw Garment to High-Fashion Runway
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-2xl mx-auto mt-3 font-normal leading-relaxed">
              See how folded sarees or raw catalog clothing photos transform into magazine-worthy editorial fashion shoots with realistic Indian models, fabric drapes, and authentic jewelry.
            </p>
          </div>

          {/* Master Before/After Comparison Card */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -6, scale: 1.015, rotateX: 2, rotateY: -2 }}
            style={{ transformPerspective: 1100 }}
            className="relative rounded-[28px] sm:rounded-[40px] overflow-hidden border border-purple-500/35 hover:border-purple-400/70 shadow-[0_20px_70px_rgba(168,85,247,0.18)] hover:shadow-[0_28px_90px_rgba(168,85,247,0.35)] bg-zinc-950 max-w-5xl mx-auto group transition-all duration-300"
          >
            {/* Animated AI Transformation Laser Sweep */}
            <motion.div
              animate={{ x: ['-100%', '200%'] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1.2 }}
              className="pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-purple-400/25 to-transparent skew-x-[-18deg] z-10"
            />
            {/* Spring-Animated Label Locked Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: 8 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.25 }}
              className="absolute bottom-4 right-4 z-20 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/95 dark:bg-slate-950/90 backdrop-blur-md border border-emerald-500/40 dark:border-emerald-400/50 text-emerald-700 dark:text-emerald-300 text-xs font-bold shadow-[0_10px_25px_rgba(16,185,129,0.22)]"
            >
              <span>Label Locked 99.2% ✓</span>
            </motion.div>
            <img 
              src="/images/fashion-photoshoot-before-after.jpg" 
              alt="Raw to Runway: Folded Banarasi saree garment on white background transformed into luxury Indian fashion model photoshoot" 
              className="w-full h-auto object-cover select-none group-hover:scale-[1.02] transition-transform duration-500"
            />
          </motion.div>

          {/* 3 Step Breakdown Below Transformation */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 max-w-5xl mx-auto mt-6">
            <div className="group relative overflow-hidden p-5 sm:p-6 rounded-2xl bg-white dark:bg-gradient-to-br dark:from-[#171d31] dark:via-[#121726] dark:to-[#0d111d] border border-slate-200 dark:border-white/10 shadow-lg hover:-translate-y-1.5 hover:shadow-2xl hover:border-purple-500/40 hover:shadow-purple-500/10 transition-all duration-300 ease-out">
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-purple-400 via-fuchsia-500 to-pink-500 opacity-75 group-hover:opacity-100 transition-opacity duration-300 overflow-hidden">
                <motion.div
                  animate={{ x: ['-100%', '200%'] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', repeatDelay: 0.6 }}
                  className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/90 to-transparent"
                />
              </div>
              <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl bg-purple-500/20 opacity-30 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none" />
              <div className="relative z-10">
                <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-4 font-bold group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300 ease-out">
                  1
                </div>
                <h4 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white mb-2 group-hover:text-purple-600 dark:group-hover:text-purple-300 transition-colors duration-300">1. Select Garment or Color</h4>
                <p className="text-[13px] sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                  Choose custom clothing (e.g. Saree, Kurti, Lehenga, Shirt) with color/pattern details, or select directly from your uploaded products.
                </p>
              </div>
            </div>

            <div className="group relative overflow-hidden p-5 sm:p-6 rounded-2xl bg-white dark:bg-gradient-to-br dark:from-[#171d31] dark:via-[#121726] dark:to-[#0d111d] border border-slate-200 dark:border-white/10 shadow-lg hover:-translate-y-1.5 hover:shadow-2xl hover:border-pink-500/40 hover:shadow-pink-500/10 transition-all duration-300 ease-out">
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-pink-400 via-rose-500 to-fuchsia-500 opacity-55 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl bg-pink-500/20 opacity-30 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none" />
              <div className="relative z-10">
                <div className="w-10 h-10 rounded-xl bg-pink-500/20 border border-pink-500/30 flex items-center justify-center text-pink-400 mb-4 font-bold group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300 ease-out">
                  2
                </div>
                <h4 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white mb-2 group-hover:text-pink-600 dark:group-hover:text-pink-300 transition-colors duration-300">2. Model &amp; Style Settings</h4>
                <p className="text-[13px] sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                  Pick model gender, style (Fashion, Bridal, Streetwear), pose (Standing, Walking, Sitting), and set environment (Studio, Palace, Cafe).
                </p>
              </div>
            </div>

            <div className="group relative overflow-hidden p-5 sm:p-6 rounded-2xl bg-white dark:bg-gradient-to-br dark:from-[#171d31] dark:via-[#121726] dark:to-[#0d111d] border border-slate-200 dark:border-white/10 shadow-lg hover:-translate-y-1.5 hover:shadow-2xl hover:border-amber-500/40 hover:shadow-amber-500/10 transition-all duration-300 ease-out">
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-400 via-orange-500 to-yellow-500 opacity-55 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl bg-amber-500/20 opacity-30 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none" />
              <div className="relative z-10">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4 font-bold group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300 ease-out">
                  3
                </div>
                <h4 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white mb-2 group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors duration-300">3. Instant Fashion Render</h4>
                <p className="text-[13px] sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                  AI synthesizes ray-traced lighting, natural skin tones, and authentic fabric draping in seconds. Download in 4K or publish to catalogs.
                </p>
              </div>
            </div>
          </div>

        </div>
      </motion.section>

      {/* 4. Live Interactive Fashion Photoshoot Flow Workspace (Matches Dashboard Flow) */}
      <motion.section
        id="interactive-simulator"
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.12 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-10 sm:py-14 bg-slate-50 dark:bg-[#090b14] relative border-y border-slate-200 dark:border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="text-center mb-6 sm:mb-8">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-100 dark:bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/20 text-xs font-bold uppercase tracking-wider mb-3">
              <Camera className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              Live Interactive Studio Flow
            </div>
            <h2 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl lg:text-[40px] font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              Experience the Actual Photoshoot Workflow
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-2xl mx-auto mt-3 font-normal leading-relaxed">
              Select custom clothing or catalog garments, configure Indian model gender &amp; styles, and run real-time AI fashion shoot generations right here.
            </p>
          </div>

          {/* Quick Preset Selector Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-8 sm:mb-10">
            {fashionPresets.map((preset) => {
              const isSelected = activePreset.id === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`inline-flex items-center gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer max-w-full ${
                    isSelected
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-600/30 scale-105'
                      : 'bg-white dark:bg-[#121626] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:border-purple-400/50 hover:text-purple-700 dark:hover:text-white'
                  }`}
                >
                  <span>{preset.category}</span>
                  <span className="text-[10px] opacity-75">({preset.color.split(' ')[0]})</span>
                </button>
              );
            })}
          </div>

          {/* Two-Column Interactive Workspace: Left Form | Right Live Studio Preview */}
          <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-start max-w-6xl mx-auto">
            
            {/* Left: Interactive Fashion Photoshoot Form */}
            <form
              onSubmit={handleSimulatePhotoshoot}
              className="lg:col-span-7 bg-white dark:bg-[#0e1222] rounded-[28px] sm:rounded-[36px] border border-purple-200 dark:border-purple-500/30 shadow-xl dark:shadow-2xl p-4 sm:p-7 lg:p-8 min-w-0"
            >
              
              <div className="space-y-6 sm:space-y-7">
                
                {/* Form fields: Fully Interactive */}
                <div className="space-y-6 sm:space-y-7">
                  {/* 1. Select Garment Section */}
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-white/10">
                      <label className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-400 flex items-center justify-center text-xs font-black shrink-0">1</span>
                        Select Garment
                      </label>
                      
                      <div className="flex flex-wrap bg-slate-100 dark:bg-[#161a2e] p-1 rounded-xl border border-slate-200 dark:border-white/10 max-w-full">
                        <button
                          type="button"
                          onClick={() => {
                            setInputType('custom');
                            setGeneratedResult(null);
                          }}
                          className={`px-3 sm:px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                            inputType === 'custom'
                              ? 'bg-purple-600 text-white shadow-sm'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          Custom Clothing
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setInputType('product');
                            setGeneratedResult(null);
                          }}
                          className={`px-3 sm:px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                            inputType === 'product'
                              ? 'bg-purple-600 text-white shadow-sm'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          My Products
                        </button>
                      </div>
                    </div>

                    {inputType === 'custom' ? (
                      <div className="p-4 sm:p-5 border border-slate-200 dark:border-white/10 rounded-2xl bg-slate-50 dark:bg-[#13172c] space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label htmlFor="clothing-category" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                              Clothing Category
                            </label>
                            <select 
                              id="clothing-category"
                              className="w-full bg-white dark:bg-[#1b203a] border border-slate-300 dark:border-white/15 focus:border-purple-500 dark:focus:border-purple-400 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white text-sm outline-none cursor-pointer transition-colors"
                              value={selectedCategory}
                              onChange={(e) => {
                                setSelectedCategory(e.target.value);
                                setGeneratedResult(null);
                              }}
                            >
                              <option value="Saree">Saree</option>
                              <option value="Kurti">Kurti / Anarkali</option>
                              <option value="Lehenga">Lehenga / Bridal</option>
                              <option value="Sherwani">Sherwani / Kurta</option>
                              <option value="Streetwear">Streetwear Hoodie</option>
                              <option value="Dress">Western Dress</option>
                              <option value="Shirt">Shirt / T-Shirt</option>
                            </select>
                          </div>
                          
                          <div className="space-y-2">
                            <label htmlFor="clothing-color" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                              Color / Pattern
                            </label>
                            <input 
                              id="clothing-color"
                              type="text"
                              placeholder="e.g. Red, Multi-color, Floral print..."
                              className="w-full bg-white dark:bg-[#1b203a] border border-slate-300 dark:border-white/15 focus:border-purple-500 dark:focus:border-purple-400 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white text-sm outline-none transition-colors"
                              value={selectedColor}
                              onChange={(e) => {
                                setSelectedColor(e.target.value);
                                setGeneratedResult(null);
                              }}
                            />
                          </div>
                        </div>

                        {/* Quick Color Suggestions */}
                        <div className="pt-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-2">Quick Color Ideas:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {[
                              'Red and Gold Multi-color',
                              'Pastel Floral Pink',
                              'Midnight Blue & Gold',
                              'Emerald Green Silk',
                              'Electric Purple',
                              'Black & Gold Zari'
                            ].map((c) => (
                              <button
                                key={c}
                                type="button"
                                onClick={() => {
                                  setSelectedColor(c);
                                  setGeneratedResult(null);
                                }}
                                className={`text-[11px] px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                                  selectedColor === c 
                                    ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border-purple-400 dark:border-purple-400/50 font-semibold' 
                                    : 'bg-white dark:bg-[#1b203a] text-slate-700 dark:text-slate-400 border-slate-200 dark:border-white/10 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-white/25'
                                }`}
                              >
                                {c}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-500/10 p-3 rounded-xl border border-purple-200 dark:border-purple-500/20">
                          <Shirt className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                          <span>We will generate a highly realistic fashion photo based on the category and color you select!</span>
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 sm:p-5 border border-slate-200 dark:border-white/10 rounded-2xl bg-slate-50 dark:bg-[#13172c] space-y-3">
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                          Pick a Sample Product from Your Catalog:
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {sampleCatalogProducts.map((prod) => {
                            const isPicked = selectedProductId === prod.id;
                            return (
                              <button
                                key={prod.id}
                                type="button"
                                onClick={() => handleSelectProduct(prod)}
                                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                                  isPicked
                                    ? 'bg-purple-50 dark:bg-purple-600/20 border-purple-500 dark:border-purple-400 text-slate-900 dark:text-white shadow-md shadow-purple-500/10 dark:shadow-purple-900/20'
                                    : 'bg-white dark:bg-[#1b203a] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                                }`}
                              >
                                <img
                                  src={prod.image}
                                  alt={prod.name}
                                  className="w-12 h-12 rounded-lg object-cover shrink-0 border border-slate-200 dark:border-white/10"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{prod.name}</p>
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{prod.category} • {prod.color}</p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 2. Model & Style Settings Section */}
                  <div className="space-y-4 pt-5 border-t border-slate-200 dark:border-white/10">
                    <label className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-pink-100 dark:bg-pink-500/20 text-pink-700 dark:text-pink-400 flex items-center justify-center text-xs font-black shrink-0">2</span>
                      Model &amp; Style Settings
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label htmlFor="model-gender" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">Model Gender</label>
                        <select 
                          id="model-gender"
                          className="w-full bg-white dark:bg-[#161a2e] border border-slate-300 dark:border-white/15 focus:border-purple-500 dark:focus:border-purple-400 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white text-sm outline-none cursor-pointer transition-colors"
                          value={selectedGender}
                          onChange={(e) => {
                            setSelectedGender(e.target.value as 'female' | 'male');
                            setGeneratedResult(null);
                          }}
                        >
                          <option value="female">Female Model</option>
                          <option value="male">Male Model</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="model-style" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">Model Style</label>
                        <select 
                          id="model-style"
                          className="w-full bg-white dark:bg-[#161a2e] border border-slate-300 dark:border-white/15 focus:border-purple-500 dark:focus:border-purple-400 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white text-sm outline-none cursor-pointer transition-colors"
                          value={selectedStyle}
                          onChange={(e) => {
                            setSelectedStyle(e.target.value);
                            setGeneratedResult(null);
                          }}
                        >
                          <option value="fashion">High Fashion Editorial</option>
                          <option value="traditional">Traditional Indian Bridal / Festive</option>
                          <option value="editorial">Casual Chic Lifestyle</option>
                          <option value="royal_heritage">Royal Heritage</option>
                          <option value="streetwear">Urban Streetwear</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label htmlFor="model-pose" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">Pose</label>
                        <select 
                          id="model-pose"
                          className="w-full bg-white dark:bg-[#161a2e] border border-slate-300 dark:border-white/15 focus:border-purple-500 dark:focus:border-purple-400 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white text-sm outline-none cursor-pointer transition-colors"
                          value={selectedPose}
                          onChange={(e) => {
                            setSelectedPose(e.target.value);
                            setGeneratedResult(null);
                          }}
                        >
                          <option value="STANDING">STANDING</option>
                          <option value="WALKING">WALKING</option>
                          <option value="SITTING">SITTING</option>
                          <option value="HANDS IN POCKETS">HANDS IN POCKETS</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="model-bg" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">Background Environment</label>
                        <select 
                          id="model-bg"
                          className="w-full bg-white dark:bg-[#161a2e] border border-slate-300 dark:border-white/15 focus:border-purple-500 dark:focus:border-purple-400 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white text-sm outline-none cursor-pointer transition-colors"
                          value={selectedBackground}
                          onChange={(e) => {
                            setSelectedBackground(e.target.value);
                            setGeneratedResult(null);
                          }}
                        >
                          <option value="STUDIO">STUDIO (Clean Softbox Lighting)</option>
                          <option value="HERITAGE PALACE">HERITAGE PALACE (Rajasthani Courtyard)</option>
                          <option value="OUTDOOR GARDEN">OUTDOOR GARDEN (Sunlit Daylight)</option>
                          <option value="MODERN CAFE">MODERN CAFE (Urban Ambient)</option>
                          <option value="LUXURY STORE">LUXURY STORE (Marble Interior)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label htmlFor="shot-type" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">Shot Type</label>
                        <select 
                          id="shot-type"
                          className="w-full bg-white dark:bg-[#161a2e] border border-slate-300 dark:border-white/15 focus:border-purple-500 dark:focus:border-purple-400 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white text-sm outline-none cursor-pointer transition-colors"
                          value={selectedShotType}
                          onChange={(e) => {
                            setSelectedShotType(e.target.value);
                            setGeneratedResult(null);
                          }}
                        >
                          <option value="FULL_BODY">FULL BODY</option>
                          <option value="UPPER_BODY">UPPER BODY (WAIST UP)</option>
                          <option value="CLOSE_UP">CLOSE UP (FABRIC DETAIL)</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="camera-view" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">Camera View</label>
                        <select 
                          id="camera-view"
                          className="w-full bg-white dark:bg-[#161a2e] border border-slate-300 dark:border-white/15 focus:border-purple-500 dark:focus:border-purple-400 rounded-xl px-3.5 py-2.5 text-slate-900 dark:text-white text-sm outline-none cursor-pointer transition-colors"
                          value={selectedView}
                          onChange={(e) => {
                            setSelectedView(e.target.value);
                            setGeneratedResult(null);
                          }}
                        >
                          <option value="FRONT">FRONT VIEW</option>
                          <option value="SIDE">SIDE VIEW</option>
                          <option value="THREE_QUARTER">THREE-QUARTER VIEW</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Generate Button: Triggers Live Simulation */}
                <div className="pt-1">
                  <Button 
                    type="submit"
                    disabled={isSimulating}
                    className="w-full h-auto min-h-13 sm:min-h-14 py-3 px-5 bg-gradient-to-r from-purple-600 via-pink-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white rounded-2xl font-bold transition-all flex items-center justify-center gap-2 shadow-xl shadow-purple-600/30 text-sm sm:text-base cursor-pointer border-0 whitespace-normal text-center disabled:opacity-70"
                  >
                    {isSimulating ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                        <span>Synthesizing Runway Shoot...</span>
                      </>
                    ) : (
                      <>
                        <Camera className="w-5 h-5 shrink-0" />
                        <span>Generate Fashion Photoshoot</span>
                        <ArrowRight className="w-5 h-5 ml-1 shrink-0" />
                      </>
                    )}
                  </Button>
                </div>

              </div>

            </form>

            {/* Right: Live Interactive Render Output & Simulation HUD */}
            <div className="lg:col-span-5 bg-white dark:bg-[#0e1222] rounded-[28px] sm:rounded-[36px] border border-purple-200 dark:border-purple-500/30 shadow-xl dark:shadow-2xl p-4 sm:p-6 lg:p-7 flex flex-col justify-between lg:sticky lg:top-24 min-w-0">
              
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-slate-200 dark:border-white/10 mb-4">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                      Live Studio Output View
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-purple-700 dark:text-purple-400 bg-purple-50 dark:bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-200 dark:border-purple-500/20 shrink-0">
                    4K RAY-TRACED
                  </span>
                </div>

                {/* Visual Viewport with Simulation overlay */}
                <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-white/15 hover:border-purple-400/60 bg-black aspect-[3/4] shadow-inner hover:shadow-[0_20px_50px_rgba(168,85,247,0.3)] mb-4 group transition-all duration-300">
                  {/* Animated Laser Scan */}
                  <motion.div
                    animate={{ y: ['-100%', '200%'] }}
                    transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1 }}
                    className="pointer-events-none absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-purple-400/70 to-transparent shadow-[0_0_16px_#a855f7] z-20"
                  />
                  <img 
                    src={
                      generatedResult
                        ? generatedResult.image
                        : inputType === 'product'
                        ? (sampleCatalogProducts.find((p) => p.id === selectedProductId)?.resultImage || activePreset.image)
                        : activePreset.image
                    } 
                    alt="AI Fashion Photoshoot Generation Result"
                    className={`w-full h-full object-cover transition-all duration-700 select-none ${
                      isSimulating ? 'blur-sm scale-105' : 'blur-0 scale-100'
                    }`}
                  />

                  {/* Corner Camera Brackets */}
                  <div className="absolute inset-3 border border-white/20 pointer-events-none rounded-xl">
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-purple-400" />
                    <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-purple-400" />
                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-purple-400" />
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-purple-400" />
                  </div>

                  {/* Laser Scan line during simulation */}
                  {isSimulating && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center z-30">
                      <div className="w-14 h-14 rounded-2xl bg-purple-600/30 border border-purple-400/50 flex items-center justify-center text-purple-300 mb-4 animate-focus-pulse">
                        <Sparkles className="w-7 h-7 text-purple-300 animate-spin" style={{ animationDuration: '3s' }} />
                      </div>
                      
                      <div className="w-full bg-white/10 rounded-full h-2 mb-3 overflow-hidden">
                        <div 
                          className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${simStep * 25}%` }}
                        />
                      </div>

                      <p className="text-xs font-bold text-white mb-1">
                        {simStep === 1 && `Extracting ${selectedColor} ${selectedCategory} fabric geometry...`}
                        {simStep === 2 && `Rigging Indian ${selectedGender} model in ${selectedPose} posture...`}
                        {simStep === 3 && `Lighting simulation: Ray-traced ${selectedBackground} environment...`}
                        {simStep === 4 && 'Synthesizing 4K Ultra-HD Runway Photograph...'}
                      </p>
                      <span className="text-[11px] text-purple-300 font-mono">DhandaGrow AI Photoshoot Studio</span>
                    </div>
                  )}

                  {/* Floating Top Badge */}
                  <div className="absolute top-3 left-3 right-3 sm:right-auto bg-black/80 backdrop-blur-md px-3 py-1 rounded-full border border-white/15 flex items-center gap-1.5 z-20 max-w-[calc(100%-24px)] w-fit">
                    <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="text-[11px] font-bold text-white truncate">
                      {generatedResult ? generatedResult.title : `${selectedColor || 'Custom'} ${selectedCategory}`}
                    </span>
                  </div>

                  {/* Floating Bottom Specs Pill */}
                  <div className="absolute bottom-3 left-3 right-3 bg-black/85 backdrop-blur-md p-2.5 rounded-xl border border-white/15 text-[10px] sm:text-[11px] text-slate-300 flex flex-wrap items-center justify-between gap-1.5 z-20">
                    <span className="text-purple-300 font-semibold">{selectedPose} • {selectedBackground.split(' ')[0]}</span>
                    <span className="text-emerald-400 font-bold">Drape: 99.4% Accurate</span>
                  </div>
                </div>

                {/* Generated Prompt Details */}
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#14182b] border border-slate-200 dark:border-white/5 mb-4 text-xs text-slate-700 dark:text-slate-300">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Generated Synthesis Prompt</span>
                    <button 
                      type="button"
                      onClick={handleCopyPrompt}
                      className="inline-flex items-center gap-1 text-[11px] text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 cursor-pointer font-semibold"
                    >
                      {copiedPrompt ? <Check className="w-3 h-3 text-emerald-500 dark:text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedPrompt ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-mono break-words">
                    Indian {selectedGender} model wearing {selectedColor || 'custom'} {selectedCategory}, {selectedPose.toLowerCase()} in {selectedBackground.toLowerCase()} set, {selectedShotType.toLowerCase().replace('_', ' ')}, {selectedView.toLowerCase().replace('_', ' ')} view, ray-traced soft lighting, 85mm f/1.4.
                  </p>
                </div>
              </div>

              {/* Bottom Dashboard Redirection Call-To-Action */}
              <div className="pt-3 border-t border-slate-200 dark:border-white/10 space-y-2.5">
                <Link href="/login/user" className="w-full block">
                  <Button className="w-full h-auto min-h-12 py-2.5 px-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 rounded-xl font-bold text-xs sm:text-sm cursor-pointer border-0 shadow-lg flex items-center justify-center gap-2 whitespace-normal text-center">
                    <Sparkles className="w-4 h-4 text-purple-400 dark:text-purple-600 shrink-0" />
                    <span>Launch Full Studio in Dashboard</span>
                    <ArrowRight className="w-4 h-4 ml-1 text-purple-400 dark:text-purple-600 shrink-0" />
                  </Button>
                </Link>
                <p className="text-[10px] sm:text-[11px] text-center text-slate-500 dark:text-slate-400">
                  Ready to batch generate full catalogs? Sign in to unlock high-res unmetered renders.
                </p>
              </div>

            </div>

          </div>

        </div>
      </motion.section>

      {/* 5. Fashion Categories Showcase Grid */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.12 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-10 sm:py-14 bg-white dark:bg-[#06080f] relative"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-6 sm:mb-8">
            <span className="text-purple-400 font-bold text-xs sm:text-sm tracking-wider uppercase inline-block mb-2">
              Indian Apparel Showcase
            </span>
            <h2 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl lg:text-[40px] font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              Engineered for Every Garment Category
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-2xl mx-auto mt-3 font-normal leading-relaxed">
              Whether you sell bridal Banarasi sarees, daily wear kurtis, regal groom sherwanis, or trendy streetwear, DhandaGrow AI produces flawless catalog aesthetics.
            </p>
          </div>

          {/* Master 4 Categories Collage Image */}
          <div className="mb-8 rounded-[28px] sm:rounded-[40px] overflow-hidden border border-purple-500/25 shadow-2xl group max-w-6xl mx-auto">
            <img 
              src="/images/fashion-categories-showcase.jpg" 
              alt="4 Indian Fashion Photoshoot Categories: Crimson Banarasi Saree, Pastel Anarkali Kurti, Royal Sherwani, and Purple Streetwear Hoodie" 
              className="w-full h-auto object-cover select-none group-hover:scale-[1.01] transition-transform duration-500"
            />
          </div>

          {/* 4 Category Detailed Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 max-w-6xl mx-auto">
            {[
              {
                title: 'Royal Sarees & Silks',
                category: 'Saree & Ethnic Wear',
                desc: 'Authentic pleats, flowing pallu drapes, and ray-traced golden zari reflections for festive and bridal catalogues.',
                badge: 'Saree Collection',
                badgeColor: 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30',
                cardHover: 'hover:border-rose-500/45 hover:shadow-rose-500/15',
                topBar: 'from-rose-400 via-pink-500 to-fuchsia-500',
                glow: 'bg-rose-500/20',
                titleHover: 'group-hover:text-rose-300'
              },
              {
                title: 'Kurtis, Suits & Anarkalis',
                category: 'Women Everyday & Festive',
                desc: 'Crisp embroidery details, flowy georgette silhouettes, and sunlit outdoor garden settings for modern boutiques.',
                badge: 'Kurti Showcase',
                badgeColor: 'bg-pink-50 dark:bg-pink-500/15 text-pink-700 dark:text-pink-300 border-pink-200 dark:border-pink-500/30',
                cardHover: 'hover:border-pink-500/45 hover:shadow-pink-500/15',
                topBar: 'from-pink-400 via-fuchsia-500 to-purple-500',
                glow: 'bg-pink-500/20',
                titleHover: 'group-hover:text-pink-300'
              },
              {
                title: 'Royal Sherwanis & Kurtas',
                category: 'Men Ethnic & Wedding',
                desc: 'Regal masculine postures, structured brocade collars, and Rajasthani heritage palace architectural backdrops.',
                badge: 'Men Ethnic',
                badgeColor: 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30',
                cardHover: 'hover:border-amber-500/45 hover:shadow-amber-500/15',
                topBar: 'from-amber-400 via-orange-500 to-yellow-500',
                glow: 'bg-amber-500/20',
                titleHover: 'group-hover:text-amber-300'
              },
              {
                title: 'Gen-Z Streetwear & Drops',
                category: 'Western & Casuals',
                desc: 'Oversized heavy cotton tees, dynamic cafe and urban street poses, tailored for modern youth brands.',
                badge: 'Streetwear Drop',
                badgeColor: 'bg-purple-50 dark:bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-500/30',
                cardHover: 'hover:border-purple-500/45 hover:shadow-purple-500/15',
                topBar: 'from-purple-400 via-violet-500 to-indigo-500',
                glow: 'bg-purple-500/20',
                titleHover: 'group-hover:text-purple-300'
              }
            ].map((item, idx) => (
              <div
                key={idx}
                className={`group relative overflow-hidden bg-white dark:bg-gradient-to-br dark:from-[#171d31] dark:via-[#121726] dark:to-[#0d111d] border border-slate-200 dark:border-white/10 rounded-2xl p-5 sm:p-6 shadow-lg hover:-translate-y-1.5 hover:shadow-2xl transition-all duration-300 ease-out flex flex-col justify-between ${item.cardHover}`}
              >
                <div className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${item.topBar} opacity-55 group-hover:opacity-100 transition-opacity duration-300`} />
                <div className={`absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl opacity-30 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none ${item.glow}`} />
                <div className="relative z-10">
                  <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full inline-block border mb-3 ${item.badgeColor}`}>
                    {item.badge}
                  </span>
                  <h3 className={`text-base sm:text-lg font-semibold text-slate-900 dark:text-white mb-2 leading-snug transition-colors duration-300 ${item.titleHover}`}>
                    {item.title}
                  </h3>
                  <p className="text-[13px] sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-normal mb-4">
                    {item.desc}
                  </p>
                </div>
                <div className="relative z-10 pt-3 border-t border-slate-200 dark:border-white/10 text-[11px] sm:text-xs text-purple-600 dark:text-purple-400 font-semibold">
                  {item.category}
                </div>
              </div>
            ))}
          </div>

        </div>
      </motion.section>

      {/* 6. Pro Production Capabilities */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.12 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-10 sm:py-14 bg-slate-50 dark:bg-[#090b14] relative border-t border-slate-200 dark:border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-8 sm:mb-10">
            <span className="text-purple-400 font-bold text-xs sm:text-sm tracking-wider uppercase inline-block mb-2">
              Virtual Model Intelligence
            </span>
            <h2 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl lg:text-[40px] font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              Why Indian Brands Choose DhandaGrow
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-2xl mx-auto mt-3 font-normal leading-relaxed">
              Eliminate model contracts, photographer schedules, and studio rent while getting magazine-quality imagery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {[
              {
                title: "Authentic Indian Skin Tones",
                desc: "AI models trained on diverse regional Indian complexions, facial aesthetics, and styling for maximum local conversion.",
                badge: "Bharat AI",
                icon: <User className="w-5 h-5" />,
                cardHover: "hover:border-purple-500/40 hover:shadow-purple-500/10",
                topBar: "from-purple-400 via-fuchsia-500 to-pink-500",
                glow: "bg-purple-500/20",
                iconWrap: "bg-purple-500/10 border-purple-500/25 text-purple-400 group-hover:bg-purple-500/20",
                badgeClass: "bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-500/25",
                titleHover: "group-hover:text-purple-300"
              },
              {
                title: "Realistic Fabric Physics & Drape",
                desc: "Sub-pixel physics simulation renders natural garment folds, pallu falls, pleat shadows, and intricate zari textures.",
                badge: "Sub-Pixel",
                icon: <Layers className="w-5 h-5" />,
                cardHover: "hover:border-pink-500/40 hover:shadow-pink-500/10",
                topBar: "from-pink-400 via-rose-500 to-fuchsia-500",
                glow: "bg-pink-500/20",
                iconWrap: "bg-pink-500/10 border-pink-500/25 text-pink-400 group-hover:bg-pink-500/20",
                badgeClass: "bg-pink-50 dark:bg-pink-500/10 text-pink-700 dark:text-pink-300 border-pink-200 dark:border-pink-500/25",
                titleHover: "group-hover:text-pink-300"
              },
              {
                title: "Controllable Poses & Camera Views",
                desc: "Choose standing, walking, or sitting poses with front, side, and three-quarter angles for complete catalog coverage.",
                badge: "Multi-Angle",
                icon: <Camera className="w-5 h-5" />,
                cardHover: "hover:border-amber-500/40 hover:shadow-amber-500/10",
                topBar: "from-amber-400 via-orange-500 to-yellow-500",
                glow: "bg-amber-500/20",
                iconWrap: "bg-amber-500/10 border-amber-500/25 text-amber-400 group-hover:bg-amber-500/20",
                badgeClass: "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/25",
                titleHover: "group-hover:text-amber-300"
              },
              {
                title: "Catalog & Custom Clothing Mode",
                desc: "Type category and color directly, or pick products from your store inventory for automated batch fashion shoots.",
                badge: "Batch Mode",
                icon: <Shirt className="w-5 h-5" />,
                cardHover: "hover:border-emerald-500/40 hover:shadow-emerald-500/10",
                topBar: "from-emerald-400 via-teal-500 to-emerald-500",
                glow: "bg-emerald-500/20",
                iconWrap: "bg-emerald-500/10 border-emerald-500/25 text-emerald-400 group-hover:bg-emerald-500/20",
                badgeClass: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/25",
                titleHover: "group-hover:text-emerald-300"
              },
              {
                title: "Zero Retouching & Instant 4K",
                desc: "Commercial 300 DPI high-definition imagery ready immediately for Amazon, Flipkart, Meesho, Myntra, and hoardings.",
                badge: "4K Studio",
                icon: <Zap className="w-5 h-5" />,
                cardHover: "hover:border-blue-500/40 hover:shadow-blue-500/10",
                topBar: "from-blue-400 via-sky-500 to-indigo-500",
                glow: "bg-blue-500/20",
                iconWrap: "bg-blue-500/10 border-blue-500/25 text-blue-400 group-hover:bg-blue-500/20",
                badgeClass: "bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-500/25",
                titleHover: "group-hover:text-blue-300"
              },
              {
                title: "Virtual Sets from Studios to Palaces",
                desc: "Switch between clean white commercial studio backdrops, luxury royal palace arches, modern cafes, and outdoor gardens.",
                badge: "Royal Sets",
                icon: <Store className="w-5 h-5" />,
                cardHover: "hover:border-rose-500/40 hover:shadow-rose-500/10",
                topBar: "from-rose-400 via-pink-500 to-amber-500",
                glow: "bg-rose-500/20",
                iconWrap: "bg-rose-500/10 border-rose-500/25 text-rose-400 group-hover:bg-rose-500/20",
                badgeClass: "bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/25",
                titleHover: "group-hover:text-rose-300"
              }
            ].map((feature, idx) => (
              <div
                key={idx}
                className={`group relative overflow-hidden p-5 sm:p-7 rounded-2xl sm:rounded-3xl bg-white dark:bg-gradient-to-br dark:from-[#171d31] dark:via-[#121726] dark:to-[#0d111d] border border-slate-200 dark:border-white/10 shadow-lg hover:-translate-y-1.5 hover:shadow-2xl transition-all duration-300 ease-out ${feature.cardHover}`}
              >
                <div className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${feature.topBar} opacity-55 group-hover:opacity-100 transition-opacity duration-300`} />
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
              </div>
            ))}
          </div>

        </div>
      </motion.section>

      {/* 7. FAQs Section */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.12 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-10 sm:py-14 bg-white dark:bg-[#06080f] border-t border-slate-200 dark:border-white/10"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-6 sm:mb-8">
            <span className="text-purple-400 font-bold text-xs sm:text-sm tracking-wider uppercase inline-block mb-2">
              AI Photoshoot FAQs
            </span>
            <h2 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl lg:text-[40px] font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-4">
            {photoshootFaqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div 
                  key={idx}
                  className="bg-white dark:bg-[#0e1222] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden transition-all shadow-xs"
                >
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full p-4 sm:p-5 lg:p-6 text-left flex items-center justify-between gap-4 font-bold text-slate-900 dark:text-white hover:text-purple-400 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base leading-snug">
                      {faq.q}
                    </span>
                    <ChevronDown className={`w-5 h-5 text-purple-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isOpen && (
                    <div className="px-4 sm:px-5 lg:px-6 pb-4 sm:pb-5 lg:pb-6 text-[13px] sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal border-t border-slate-100 dark:border-white/5 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </motion.section>

      {/* 8. Feature Showcase Section Integration & High-Converting CTA */}
      <FeatureShowcaseSection feature="ai-photoshoot" />
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.12 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-10 sm:py-14 bg-white dark:bg-[#06080f] relative"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-[28px] sm:rounded-[44px] bg-gradient-to-br from-purple-950 via-[#120f26] to-[#070913] border border-purple-500/30 flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-8 p-6 sm:p-10 md:p-14 xl:p-16 relative overflow-hidden shadow-2xl">
            {/* Ambient purple backlight */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/15 blur-[120px] rounded-full pointer-events-none -translate-y-1/2 translate-x-1/2" />
            
            <div className="relative z-10 text-center lg:text-left max-w-xl">
              <span className="text-purple-400 font-bold text-xs uppercase tracking-wider block mb-2">
                Zero Model Fees • Instant Indian Catalog
              </span>
              <h2 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl lg:text-[40px] font-bold mb-4 tracking-tight !text-white leading-tight">
                Shoot your first fashion model campaign today.
              </h2>
              <p className="text-slate-300 text-sm sm:text-base font-normal leading-relaxed">
                No physical studio, lighting crew, or model contracts. Generate high-fashion photography in 3 seconds with DhandaGrow AI.
              </p>
            </div>
            
            <Link href="/login/user" className="relative z-10 w-full sm:w-auto max-w-full shrink-0">
              <Button 
                size="lg" 
                className="h-auto min-h-13 sm:min-h-14 py-3 px-5 sm:px-8 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-violet-600 hover:from-purple-600 hover:to-violet-700 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 border-0 shadow-[0_0_40px_rgba(168,85,247,0.35)] cursor-pointer w-full sm:w-auto max-w-full whitespace-normal sm:whitespace-nowrap text-center"
              >
                <span>Launch Fashion Photoshoot</span>
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 ml-1 shrink-0" />
              </Button>
            </Link>
          </div>
        </div>
      </motion.section>

      <Footer />
    </main>
  );
}
