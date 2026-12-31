'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { 
  Sparkles, TrendingUp, Target, ArrowRight, CheckCircle2, 
  Zap, Copy, Check, MessageCircle, Layers, SplitSquareHorizontal, 
  Eye, ShieldCheck, ChevronDown, ShoppingBag, Percent, Star, Flame, Store
} from 'lucide-react';
import { FeatureShowcaseSection } from '@/components/FeatureShowcaseSection';

interface AdPreset {
  id: string;
  category: string;
  productName: string;
  originalPrice: string;
  offerPrice: string;
  discountBadge: string;
  image: string;
  hook: string;
  headline: string;
  primaryText: {
    hinglish: string;
    hindi: string;
    english: string;
  };
  ctaText: string;
  badges: string[];
}

const adPresets: AdPreset[] = [
  {
    id: 'saree',
    category: 'Ethnic & Saree',
    productName: 'Royal Banarasi Silk Saree',
    originalPrice: '₹4,999',
    offerPrice: '₹1,999',
    discountBadge: 'FLAT 60% OFF',
    image: '/images/product-banarasi-saree.jpg',
    hook: '🔥 Festive Dhamaka! Pure Zari Banarasi Sarees at Factory-Direct Prices',
    headline: 'Diwali Special Banarasi Sarees · Flat 60% OFF',
    primaryText: {
      hinglish: 'Iss festive season mein lagie sabse khoobsurat! ✨ Pure handloom Banarasi silk saree gold zari work ke saath. Cash on Delivery available aur 7 din ki aasaan return policy. Aaj hi order karein!',
      hindi: 'इस त्यौहारी सीज़न में पहनिए असली बनारसी सिल्क साड़ी! ✨ शुद्ध जरी वर्क, पूरे भारत में फ्री डिलीवरी और कैश ऑन डिलीवरी की सुविधा उपलब्ध। सीमित स्टॉक, आज ही बुक करें!',
      english: 'Elevate your festive elegance with our Royal Banarasi Silk Saree. Features authentic golden zari border and pure silk drape. Cash on Delivery available across India with 7-day hassle-free returns.'
    },
    ctaText: 'Order on Social Media',
    badges: ['Cash on Delivery', 'Free Shipping', '7-Day Return', 'Pure Zari Weave']
  },
  {
    id: 'jewellery',
    category: 'Bridal Jewellery',
    productName: 'Royal Kundan Choker Set',
    originalPrice: '₹6,499',
    offerPrice: '₹2,499',
    discountBadge: 'WEDDING OFFER 62% OFF',
    image: '/images/product-kundan-necklace.jpg',
    hook: '✨ Bollywood Bridal Glow without the 1-Lakh Price Tag!',
    headline: 'Handcrafted Kundan Choker Set with Matching Jhumkas',
    primaryText: {
      hinglish: 'Shaadi ya reception ke liye royal look chahiye? 👑 Handcrafted 22K gold-plated Kundan choker set with pearls. Pehli baar local showroom price se 60% sasta. Order karein Social par!',
      hindi: 'शादी और रिसेप्शन के लिए शाही लुक! 👑 22K गोल्ड प्लेटेड कुंदन चोकर सेट मैचिंग झुमकों के साथ। पूरे भारत में कैश ऑन डिलीवरी उपलब्ध। आज ही वॉट्सऐप पर आर्डर करें!',
      english: 'Look like royalty at every wedding. Handcrafted 22K gold-plated Kundan choker set adorned with semi-precious stones. 100% tarnish-resistant with Cash on Delivery across India.'
    },
    ctaText: 'Book on Social Media',
    badges: ['22K Gold Plated', 'Anti-Tarnish', 'Cash on Delivery', 'Matching Jhumkas']
  },
  {
    id: 'skincare',
    category: 'Ayurvedic Skincare',
    productName: 'Kumkumadi Saffron Glow Serum',
    originalPrice: '₹1,899',
    offerPrice: '₹799',
    discountBadge: 'BUY 1 GET 1 FREE',
    image: '/images/product-saffron-serum.jpg',
    hook: '🌿 Kashmiri Saffron Radiance in 7 Days Guaranteed!',
    headline: 'Ayurvedic Saffron Glow Elixir · 100% Herbal & Toxin Free',
    primaryText: {
      hinglish: 'Dull skin aur dark spots ko bolo alvida! ✨ Pure Kashmiri Kesar aur 26 Ayurvedic herbs se bana Kumkumadi serum. Visible radiance sirf 7 dino mein. Buy 1 Get 1 Free offer limited time ke liye!',
      hindi: 'प्राकृतिक कश्मीरी केसर से पाइए चेहरे पर कुदरती निखार! 🌿 100% शुद्ध आयुर्वेदिक और केमिकल-मुक्त। सिर्फ 7 दिनों में असर दिखें। आज का स्पेशल ऑफर: 1 के साथ 1 फ्री!',
      english: 'Say goodbye to pigmentation and uneven skin tone. 100% pure Ayurvedic Kumkumadi oil enriched with real Kashmiri saffron. Clinically proven results in 7 days. Buy 1 Get 1 Free today!'
    },
    ctaText: 'Claim Festive BOGO',
    badges: ['100% Ayurvedic', 'Kashmiri Saffron', 'No Parabens', 'Visible in 7 Days']
  },
  {
    id: 'footwear',
    category: 'Royal Footwear',
    productName: 'Handcrafted Velvet Mojaris',
    originalPrice: '₹2,999',
    offerPrice: '₹1,299',
    discountBadge: 'FLAT 55% OFF',
    image: '/images/product-velvet-mojaris.jpg',
    hook: '👞 Royal Comfort with Pure Memory Cushion Sole!',
    headline: 'Hand-Embroidered Velvet Mojaris · Traditional Meets Luxury',
    primaryText: {
      hinglish: 'Kurta pajama ya sherwani ke saath pehniye authentic Jaipur mojaris! 👑 Pure velvet fabric aur triple-padded sole taaki shaadi mein poore din comfortable rahein. Cash on Delivery available!',
      hindi: 'कुर्ते-पायजामे और शेरवानी पर पहनिए रॉयल मोजरी! 👑 असली मखमली कपड़ा और ट्रिपल कुशन सोल जो दे दिनभर का आराम। पूरे भारत में कैश ऑन डिलीवरी की सुविधा उपलब्ध!',
      english: 'Complete your wedding attire with handcrafted royal velvet mojaris. Triple-cushioned insole ensures all-day comfort without shoe bites. Available in classic navy and emerald green.'
    },
    ctaText: 'Shop Now on Social Media',
    badges: ['Pure Velvet', 'Memory Foam Cushion', 'Anti-Bite Collar', 'Cash on Delivery']
  }
];

const faqs = [
  {
    q: 'Are ad creatives generated by DhandaGrow compliant with Meta & Google policies?',
    a: 'Yes, 100%. Our AI ad engine adheres strictly to Meta Facebook/Instagram Advertising Standards and Google Ads policies. Headlines, text-to-image ratios, and claim structures are calibrated to eliminate ad rejection risks.'
  },
  {
    q: 'Can I create Click-to-Social ads with pre-filled message hooks?',
    a: 'Yes! DhandaGrow AI is built specifically for Indian businesses where Social is the primary closing channel. The AI writes click-worthy opening Direct messages (e.g., "Namaste! I want to book this Banarasi Saree at ₹1,999") so prospects message you directly.'
  },
  {
    q: 'How does the A/B creative variation generator work?',
    a: 'For any product or offer, DhandaGrow AI automatically generates 5 psychologically distinct ad angles: Urgency/FOMO, Direct Discount, Social Proof/Customer Review, Curiosity Hook, and Problem-Solution. You can test these simultaneously to discover your highest ROAS winner.'
  },
  {
    q: 'Do I get complete commercial ownership of generated creatives?',
    a: 'Yes. All image compositions, product backgrounds, headlines, and copywriting produced in DhandaGrow AI are 100% royalty-free for commercial use across paid Meta ads, Google Performance Max, hoardings, and print brochures.'
  },
  {
    q: 'How does it integrate with my Meta Ads Manager and Social CRM?',
    a: 'You can export high-resolution assets in 4:5 (Feed), 9:16 (Story/Reels), and 16:9 (Display) formats in one click, or push them directly into connected Meta Ads campaigns with auto-synced lead capture into DhandaGrow Leads CRM.'
  }
];

export default function AIAdsPage() {
  const [activePreset, setActivePreset] = useState<AdPreset>(adPresets[0]);
  const [selectedFormat, setSelectedFormat] = useState<'feed' | 'story' | 'social'>('feed');
  const [selectedLang, setSelectedLang] = useState<'hinglish' | 'hindi' | 'english'>('hinglish');
  const [copiedText, setCopiedText] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const handleCopyAdCopy = async () => {
    const textToCopy = `Headline: ${activePreset.headline}\n\nPrimary Text:\n${activePreset.primaryText[selectedLang]}\n\nOffer: ${activePreset.discountBadge} - ${activePreset.offerPrice} (M.R.P ${activePreset.originalPrice})\nCTA: ${activePreset.ctaText}\n\nBadges: ${activePreset.badges.join(' | ')}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = textToCopy;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2200);
    } catch {
      // Clipboard access denied or unavailable
    }
  };

  const handleShareSocial = () => {
    const text = `*${activePreset.headline}*\n\n${activePreset.primaryText[selectedLang]}\n\n👉 *Offer Price:* ${activePreset.offerPrice} (~${activePreset.originalPrice}~)\n🔥 *Deal:* ${activePreset.discountBadge}\n\n🚚 ${activePreset.badges.join(' • ')}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <main className="min-h-screen overflow-x-clip bg-white dark:bg-[#070b14] text-slate-900 dark:text-white selection:bg-emerald-500 selection:text-black font-sans">
      <Navbar />

      {/* 1. High-Performance Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="pt-24 sm:pt-28 lg:pt-28 pb-10 lg:pb-14 overflow-hidden relative bg-gradient-to-b from-slate-50 via-white to-slate-50 dark:from-[#060911] dark:via-[#090e1c] dark:to-[#070b14]"
      >
        {/* Ambient atmospheric glows */}
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-emerald-500/10 blur-[140px] rounded-full pointer-events-none -translate-y-1/2" />
        <div className="absolute top-1/3 right-10 w-[500px] h-[500px] bg-blue-500/10 blur-[130px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            
            {/* Left Column: Hero Text */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 flex flex-col items-start"
            >
              <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 mb-5 sm:mb-6 backdrop-blur-md max-w-full">
                <span className="flex h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse shrink-0" />
                <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="text-[10px] sm:text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider truncate">
                  AI Advertisement Maker for Bharat
                </span>
                <span className="hidden sm:inline-flex whitespace-nowrap shrink-0 bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-200 text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border border-emerald-500/30">
                  v2.0 Active
                </span>
              </div>

              <h1 className="text-2xl min-[375px]:text-[28px] sm:text-4xl lg:text-[44px] font-semibold text-slate-900 dark:text-white mb-4 tracking-tight leading-[1.15]">
                High-ROAS Ad Creatives <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 dark:from-emerald-400 dark:via-teal-300 dark:to-cyan-400 font-serif italic font-medium">
                  in 3 Seconds Flat.
                </span>
              </h1>

              <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed font-normal mb-5 max-w-xl">
                Stop burning ad spend on generic Canva banners that get ignored. Generate high-converting Meta, Instagram, Google, and Social Click-to-Chat ads with automatic price slash badges, Indian trust triggers, and persuasive Hinglish hooks.
              </p>

              {/* Feature Value Pill Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-6 w-full max-w-xl">
                {[
                  { label: '4.8x Average Return on Ad Spend (ROAS)', icon: TrendingUp, bg: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300' },
                  { label: 'Hinglish & Regional Persuasive Copy', icon: MessageCircle, bg: 'bg-teal-100 text-teal-600 dark:bg-teal-500/20 dark:text-teal-300' },
                  { label: 'Auto Price-Slash & COD Trust Badges', icon: Percent, bg: 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300' },
                  { label: 'Instant Click-to-Social Setup', icon: Zap, bg: 'bg-cyan-100 text-cyan-600 dark:bg-cyan-500/20 dark:text-cyan-300' },
                  { label: 'Meta & Google Policy Compliant', icon: ShieldCheck, bg: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300' },
                  { label: 'Multi-Format Auto Resize (4:5, 9:16, 16:9)', icon: Layers, bg: 'bg-purple-100 text-purple-600 dark:bg-purple-500/20 dark:text-purple-300' },
                ].map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: 0.1 + idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                      whileHover={{ y: -4, scale: 1.02 }}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-white/95 dark:bg-white/5 border border-emerald-100/90 dark:border-white/10 shadow-xs hover:border-emerald-300/80 dark:hover:border-emerald-400/50 hover:shadow-md transition-all cursor-default"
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

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto">
                <Link href="/login/user">
                  <Button 
                    size="lg" 
                    className="h-13 sm:h-14 px-8 text-base font-bold rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950 shadow-xl shadow-emerald-500/20 border-0 cursor-pointer w-full sm:w-auto hover:scale-105 active:scale-95 transition-all duration-300"
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-slate-950" />
                      Launch AI Ad Studio
                    </span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>

                <a 
                  href="#ad-simulator" 
                  className="inline-flex items-center justify-center h-13 sm:h-14 px-7 text-sm sm:text-base font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:bg-slate-200/70 dark:hover:bg-white/10 hover:border-emerald-500/40 rounded-full transition-all text-center"
                >
                  <Eye className="w-4 h-4 mr-2 text-emerald-600 dark:text-emerald-400" />
                  Try Live Ad Simulator
                </a>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-400 font-medium">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" /> Meta Approved
                </span>
                <span className="hidden sm:inline">•</span>
                <span className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" /> ~3s Generation
                </span>
                <span className="hidden sm:inline">•</span>
                <span className="flex items-center gap-1.5">
                  <Store className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" /> Brand Kit Sync
                </span>
              </div>
            </motion.div>

            {/* Right Column: Hero Ad Studio Mockup */}
            <motion.div
              initial={{ opacity: 0, x: 32 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 relative min-w-0"
            >
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                whileHover={{ scale: 1.015, rotateX: 2, rotateY: -2 }}
                style={{ transformPerspective: 1100 }}
                className="relative rounded-[24px] sm:rounded-[36px] overflow-hidden border border-slate-200 dark:border-emerald-500/35 hover:border-emerald-500/60 dark:hover:border-emerald-400/70 bg-white dark:bg-[#0d1322] shadow-xl dark:shadow-[0_20px_70px_rgba(16,185,129,0.2)] hover:shadow-2xl dark:hover:shadow-[0_28px_90px_rgba(16,185,129,0.35)] p-3.5 sm:p-5 group transition-all duration-300"
              >
                
                {/* Header Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200 dark:border-white/10">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-rose-500 shrink-0" />
                    <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-amber-500 shrink-0" />
                    <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-emerald-500 shrink-0" />
                    <span className="ml-1 sm:ml-2 text-[11px] sm:text-xs font-mono text-slate-500 dark:text-slate-400 truncate">DhandaGrow-Meta-AdStudio.ai</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1 whitespace-nowrap">
                      <Flame className="w-3 h-3 shrink-0" /> 4.8x ROAS Winner
                    </span>
                  </div>
                </div>

                {/* Ad Preview Card Visual */}
                <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-950">
                  <div className="relative aspect-[4/5] min-[440px]:aspect-[4/3] sm:aspect-[16/10] overflow-hidden">
                    {/* Gradient Flow Shimmer */}
                    <motion.div
                      animate={{ x: ['-100%', '200%'] }}
                      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1 }}
                      className="pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-emerald-400/25 to-transparent skew-x-[-18deg] z-10"
                    />
                    <img 
                      src="/images/product-banarasi-saree.jpg" 
                      alt="DhandaGrow AI Advertisement Maker generating high-converting Banarasi Saree ad creative" 
                      className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-500 select-none"
                    />

                    {/* Floating Ad Overlays */}
                    <div className="absolute top-3 left-3 right-3 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
                      <div className="bg-rose-600 text-white font-semibold text-[10px] sm:text-xs px-2.5 sm:px-3 py-1 rounded-lg shadow-lg flex items-center gap-1.5 uppercase tracking-wider">
                        <Percent className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" /> FLAT 60% OFF
                      </div>

                      <div className="bg-black/85 backdrop-blur-md border border-white/20 text-amber-300 font-semibold text-[10px] sm:text-xs px-2.5 sm:px-3 py-1 rounded-lg shadow-md flex items-center gap-1">
                        <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-400 text-amber-400 shrink-0" /> 4.9 (1,240+ Reviews)
                      </div>
                    </div>

                    {/* Price & COD Banner */}
                    <div className="absolute bottom-3 left-3 right-3 bg-black/85 backdrop-blur-md border border-white/15 p-2.5 sm:p-3 rounded-xl flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <span className="text-sm sm:text-base font-semibold text-white">₹1,999</span>
                          <span className="text-[11px] sm:text-xs line-through text-slate-400">₹4,999</span>
                          <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded whitespace-nowrap">
                            COD Available
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 truncate">Pure Handloom Banarasi Silk · Free Shipping</p>
                      </div>

                      <div className="shrink-0 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-[11px] sm:text-xs px-3 sm:px-3.5 py-2 rounded-lg flex items-center gap-1.5 shadow-md shadow-emerald-500/25 whitespace-nowrap">
                        <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>Order via Social Media</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sub-bar stats */}
                <div className="mt-4 grid grid-cols-3 gap-2 text-center pt-2">
                  <motion.div whileHover={{ y: -4 }} className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 transition-colors">
                    <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase">CTR Lift</p>
                    <p className="text-sm sm:text-base font-semibold text-emerald-600 dark:text-emerald-400">+340%</p>
                  </motion.div>
                  <motion.div whileHover={{ y: -4 }} className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 transition-colors">
                    <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase">Cost Per Lead</p>
                    <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">₹8.50</p>
                  </motion.div>
                  <motion.div whileHover={{ y: -4 }} className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 transition-colors">
                    <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase">Meta Sync</p>
                    <p className="text-sm sm:text-base font-semibold text-cyan-600 dark:text-cyan-400">Instant</p>
                  </motion.div>
                </div>

              </motion.div>
            </motion.div>

          </div>
        </div>
      </motion.section>

      {/* 2. Key Performance Metrics Bar */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="py-8 border-y border-slate-200 dark:border-emerald-500/20 bg-slate-50 dark:bg-[#060a14] relative z-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 text-center">
            {[
              { value: '4.8x', label: 'Average Meta Ads ROAS' },
              { value: '₹8.50', label: 'Avg. Direct Lead Cost' },
              { value: '50,000+', label: 'Bharat Ads Generated' },
              { value: '~3s', label: 'Multi-Format Render Time' },
            ].map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 18, scale: 0.94 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -5, scale: 1.04, rotateX: 4, rotateY: -4 }}
                style={{ transformPerspective: 900 }}
                className="flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl border border-slate-200 dark:border-emerald-500/20 hover:border-emerald-500/60 dark:hover:border-emerald-400/60 bg-white dark:bg-white/[0.02] hover:bg-slate-50 dark:hover:bg-white/[0.05] hover:shadow-[0_14px_35px_-8px_rgba(16,185,129,0.18)] dark:hover:shadow-[0_14px_35px_-8px_rgba(16,185,129,0.3)] transition-all cursor-default min-w-0"
              >
                <h3 className="text-2xl sm:text-3xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-cyan-600 dark:from-emerald-400 dark:to-cyan-400 mb-1 tracking-tight">
                  {stat.value}
                </h3>
                <p className="text-[11px] sm:text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 3. Interactive Live Ad Creative & Hook Simulator */}
      <motion.section
        id="ad-simulator"
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-10 sm:py-14 bg-white dark:bg-[#0a0f1d] relative border-b border-slate-200 dark:border-emerald-500/20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-center mb-6 sm:mb-8"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2.5 border border-emerald-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              Live Interactive Ad Simulator
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-[36px] font-semibold text-slate-900 dark:text-white tracking-tight leading-tight">
              Test DhandaGrow High-ROAS Ad Engine
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-2xl mx-auto mt-2.5">
              Select an Indian retail product, toggle formats (Feed, Story, Social), test Hinglish or Hindi copy, and see how DhandaGrow AI crafts high-converting creatives.
            </p>
          </motion.div>

          {/* Product Category Selector Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-6">
            {adPresets.map((preset, idx) => {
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
                  className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/25 scale-105'
                      : 'bg-slate-100 dark:bg-[#121829] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:border-emerald-500/40 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{preset.category}</span>
                </motion.button>
              );
            })}
          </div>

          {/* Simulator Workspace Card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="bg-slate-50 dark:bg-[#0f172a] rounded-[24px] sm:rounded-[36px] border border-slate-200 dark:border-emerald-500/30 p-4 sm:p-6 md:p-8 max-w-5xl mx-auto shadow-xl dark:shadow-2xl"
          >
            
            {/* Top Workspace Controls: Format & Language */}
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 pb-5 mb-5 border-b border-slate-200 dark:border-white/10">
              
              {/* Ad Format Selector */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 min-w-0">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider shrink-0">
                  Format:
                </span>
                <div className="flex flex-wrap sm:inline-flex bg-slate-200/80 dark:bg-[#1e293b] p-1 rounded-xl gap-1">
                  <button
                    onClick={() => setSelectedFormat('feed')}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      selectedFormat === 'feed'
                        ? 'bg-emerald-500 text-slate-950 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    4:5 Meta Feed
                  </button>
                  <button
                    onClick={() => setSelectedFormat('story')}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      selectedFormat === 'story'
                        ? 'bg-emerald-500 text-slate-950 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    9:16 Story/Reel
                  </button>
                  <button
                    onClick={() => setSelectedFormat('social')}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      selectedFormat === 'social'
                        ? 'bg-emerald-500 text-slate-950 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Click-to-Social
                  </button>
                </div>
              </div>

              {/* Language Switcher */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 min-w-0">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider shrink-0">
                  Language:
                </span>
                <div className="flex flex-wrap sm:inline-flex bg-slate-200/80 dark:bg-[#1e293b] p-1 rounded-xl gap-1">
                  <button
                    onClick={() => setSelectedLang('hinglish')}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      selectedLang === 'hinglish'
                        ? 'bg-emerald-500 text-slate-950 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Hinglish (Best ROAS)
                  </button>
                  <button
                    onClick={() => setSelectedLang('hindi')}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      selectedLang === 'hindi'
                        ? 'bg-emerald-500 text-slate-950 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Hindi
                  </button>
                  <button
                    onClick={() => setSelectedLang('english')}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      selectedLang === 'english'
                        ? 'bg-emerald-500 text-slate-950 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>

            </div>

            {/* Split View: Left Visual Ad Preview | Right Copywriting & CTA */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activePreset.id}-${selectedFormat}-${selectedLang}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="grid md:grid-cols-12 gap-6 items-stretch"
              >
              
              {/* Left Column: Visual Ad Card Preview */}
              <motion.div whileHover={{ y: -4 }} className="md:col-span-6 flex flex-col justify-between min-w-0">
                <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-900 dark:bg-black group p-0 flex items-center justify-center">
                  <div
                    className={`relative overflow-hidden ${
                      selectedFormat === 'story'
                        ? 'aspect-[9/16] w-full max-w-[260px] mx-auto my-2 rounded-xl border border-white/10'
                        : 'aspect-[4/5] w-full'
                    }`}
                  >
                    <img 
                      src={activePreset.image} 
                      alt={activePreset.productName}
                      className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-500 select-none"
                    />

                    {/* Top Discount & Format Badges */}
                    <div className="absolute top-3 left-3 right-3 flex flex-wrap items-start justify-between gap-2">
                      <div className="bg-rose-600 text-white font-semibold text-[11px] sm:text-xs px-2.5 sm:px-3 py-1 rounded-lg shadow-lg flex items-center gap-1">
                        <Percent className="w-3 h-3 shrink-0" /> {activePreset.discountBadge}
                      </div>

                      <div className="bg-black/80 backdrop-blur-md border border-white/20 text-emerald-400 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md whitespace-nowrap">
                        {selectedFormat === 'feed' ? 'Meta Feed 4:5' : selectedFormat === 'story' ? 'Story 9:16' : 'Click-to-Social'}
                      </div>
                    </div>

                    {/* Bottom Floating Price Strip */}
                    <div className="absolute bottom-3 left-3 right-3 bg-[#0d1322]/90 backdrop-blur-md border border-white/15 p-3 rounded-xl space-y-2">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1">
                          <div className="flex items-baseline gap-2">
                            <span className="text-base font-semibold text-white">{activePreset.offerPrice}</span>
                            <span className="text-xs text-slate-400 line-through">{activePreset.originalPrice}</span>
                          </div>
                          <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded whitespace-nowrap">
                            Cash on Delivery
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-200 truncate">{activePreset.productName}</p>
                      </div>
                      {selectedFormat === 'social' && (
                        <div className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-[11px] font-bold text-slate-950">
                          <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{activePreset.ctaText}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Trust Badges Strip */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {activePreset.badges.map((b, i) => (
                    <span key={i} className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
                      ✓ {b}
                    </span>
                  ))}
                </div>
              </motion.div>

              {/* Right Column: Copywriting & High-Converting Headline */}
              <motion.div whileHover={{ y: -4 }} className="md:col-span-6 flex flex-col justify-between bg-white dark:bg-[#131b2e] border border-slate-200 dark:border-white/10 rounded-2xl p-5 sm:p-6">
                <div>
                  
                  {/* Psychological Opening Hook */}
                  <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block mb-1">
                      Tested Psychological Hook
                    </span>
                    <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {activePreset.hook}
                    </p>
                  </div>

                  {/* Headline & Copy Button */}
                  <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
                    <span className="text-[11px] sm:text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                      Ad Headline &amp; Body Copy
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyAdCopy}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {copiedText ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-emerald-600 dark:text-emerald-400">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Ad Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Primary Text Content */}
                  <div className="bg-slate-50 dark:bg-[#0b101d] p-3.5 rounded-xl border border-slate-200 dark:border-white/5 mb-4">
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-normal whitespace-pre-line">
                      {activePreset.primaryText[selectedLang]}
                    </p>
                  </div>

                  {/* Call to Action Bar */}
                  <div className="p-3 bg-slate-50 dark:bg-[#0b101d] rounded-xl border border-slate-200 dark:border-white/5 flex items-center justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-400 font-medium">Button CTA:</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20">
                      {activePreset.ctaText}
                    </span>
                  </div>

                </div>

                {/* Direct Action Hub */}
                <div className="mt-5 pt-4 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-stretch gap-2.5">
                  <button
                    type="button"
                    onClick={handleShareSocial}
                    className="flex-1 min-w-[170px] inline-flex items-center justify-center gap-2 min-h-[44px] py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-md shadow-emerald-600/20 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>Share Offer to Social Media</span>
                  </button>

                  <Link
                    href="/login/user"
                    className="flex-1 min-w-[170px] inline-flex items-center justify-center gap-1.5 min-h-[44px] py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-slate-950 font-bold text-xs shadow-md shadow-emerald-500/20 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
                  >
                    <span>Launch Full Ad Studio</span>
                    <span aria-hidden="true">&rarr;</span>
                  </Link>
                </div>

              </motion.div>

            </motion.div>
            </AnimatePresence>

          </motion.div>

        </div>
      </motion.section>

      {/* 4. Multi-Format Ad Showcase Collage */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-10 sm:py-14 bg-slate-50 dark:bg-[#070b14] relative"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-center mb-6 sm:mb-8"
          >
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-xs sm:text-sm tracking-wider uppercase inline-block mb-2">
              Multi-Placement Mastery
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-[36px] font-semibold text-slate-900 dark:text-white tracking-tight leading-tight">
              One Campaign Idea · Ready for Every Screen
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-2xl mx-auto mt-2.5 font-normal">
              Whether you are running Instagram Feed ads, high-converting Social Click-to-Chat campaigns, or Google Display banners — DhandaGrow formats everything automatically.
            </p>
          </motion.div>

          {/* Master Ad Collage Image */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -5, scale: 1.01 }}
            className="mb-8 rounded-[24px] sm:rounded-[32px] overflow-hidden border border-slate-200 dark:border-emerald-500/30 shadow-xl dark:shadow-2xl group bg-white dark:bg-slate-950 max-w-4xl mx-auto"
          >
            <img 
              src="/images/ai-marketing-workspace.jpg" 
              alt="DhandaGrow AI Advertisement Maker multi-format ad engine for Indian businesses" 
              className="w-full aspect-[4/3] sm:aspect-auto sm:max-h-[380px] object-cover group-hover:scale-[1.01] transition-transform duration-500 select-none"
            />
          </motion.div>

          {/* 4 Placement Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {[
              {
                title: 'Meta Feed Ads (4:5)',
                desc: 'Pattern-interrupting borders, price drop tags, and bold typography optimized for maximum thumb-stop rate in Instagram & Facebook feeds.',
                tag: 'High Conversion',
                badgeColor: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
                cardHover: 'hover:border-emerald-500/45 hover:shadow-emerald-500/15',
                topBar: 'from-emerald-400 via-teal-500 to-emerald-500',
                glow: 'bg-emerald-500/20',
                titleHover: 'group-hover:text-emerald-600 dark:group-hover:text-emerald-300',
              },
              {
                title: 'Click-to-Social Ads',
                desc: 'Pre-filled message hooks sending buyers straight into Customer chat for direct closing, COD verification, and instant upselling.',
                tag: 'Lowest CPA',
                badgeColor: 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30',
                cardHover: 'hover:border-teal-500/45 hover:shadow-teal-500/15',
                topBar: 'from-teal-400 via-cyan-500 to-emerald-500',
                glow: 'bg-teal-500/20',
                titleHover: 'group-hover:text-teal-600 dark:group-hover:text-teal-300',
              },
              {
                title: 'Story & Reel Ads (9:16)',
                desc: 'Full-screen vertical motion cards with animated swipe-up stickers, flash timer urgency, and mobile-first layouts.',
                tag: 'Viral Reach',
                badgeColor: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30',
                cardHover: 'hover:border-cyan-500/45 hover:shadow-cyan-500/15',
                topBar: 'from-cyan-400 via-sky-500 to-blue-500',
                glow: 'bg-cyan-500/20',
                titleHover: 'group-hover:text-cyan-600 dark:group-hover:text-cyan-300',
              },
              {
                title: 'Google Performance Max',
                desc: 'Auto-cutout product photos placed on clean high-contrast studio podiums with 300 DPI clarity for Google Shopping & Display.',
                tag: 'Search & Display',
                badgeColor: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
                cardHover: 'hover:border-blue-500/45 hover:shadow-blue-500/15',
                topBar: 'from-blue-400 via-indigo-500 to-cyan-500',
                glow: 'bg-blue-500/20',
                titleHover: 'group-hover:text-blue-600 dark:group-hover:text-blue-300',
              }
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -5, scale: 1.02 }}
                className={`group relative overflow-hidden bg-white dark:bg-gradient-to-br dark:from-[#131b30] dark:via-[#0f172a] dark:to-[#0b101d] border border-slate-200 dark:border-white/10 rounded-2xl p-6 shadow-md dark:shadow-lg hover:shadow-xl dark:hover:shadow-2xl transition-all duration-300 ease-out flex flex-col justify-between ${item.cardHover}`}
              >
                <div className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${item.topBar} opacity-55 group-hover:opacity-100 transition-opacity duration-300`} />
                <div className={`absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl opacity-30 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none ${item.glow}`} />
                <div className="relative z-10">
                  <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full inline-block border mb-3 ${item.badgeColor}`}>
                    {item.tag}
                  </span>
                  <h3 className={`text-base sm:text-lg font-semibold text-slate-900 dark:text-white mb-2 leading-snug transition-colors duration-300 ${item.titleHover}`}>
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </motion.section>

      {/* 5. Comparison Matrix: Traditional Agency vs Generic Tools vs DhandaGrow AI */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-10 sm:py-14 bg-white dark:bg-[#0a0f1d] relative border-y border-slate-200 dark:border-emerald-500/20"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-center mb-6 sm:mb-8"
          >
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-xs sm:text-sm tracking-wider uppercase inline-block mb-2">
              The Performance Advantage
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-[36px] font-semibold text-slate-900 dark:text-white tracking-tight leading-tight">
              Why Indian Merchants Choose DhandaGrow
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-2xl mx-auto mt-2.5 font-normal">
              Compare how DhandaGrow AI Advertisement Maker outclasses expensive performance agencies and generic international Canva templates.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl overflow-hidden shadow-xl dark:shadow-2xl border border-slate-200 dark:border-emerald-500/30 bg-white dark:bg-[#0d1322]"
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-white text-xs sm:text-sm">
                  <th className="p-4 sm:p-5 font-semibold">Feature / Requirement</th>
                  <th className="p-4 sm:p-5 font-medium text-slate-600 dark:text-slate-400">Freelance / Ad Agency</th>
                  <th className="p-4 sm:p-5 font-medium text-slate-600 dark:text-slate-400">Generic Canva / DIY</th>
                  <th className="p-4 sm:p-5 font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60">DhandaGrow AI Ad Maker</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/10 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                <motion.tr
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.4, delay: 0 }}
                  whileHover={{ backgroundColor: 'rgba(16, 185, 129, 0.04)' }}
                >
                  <td className="p-4 sm:p-5 font-medium text-slate-900 dark:text-white">Ad Creative Turnaround</td>
                  <td className="p-4 sm:p-5 text-slate-600 dark:text-slate-400">3 – 5 Days</td>
                  <td className="p-4 sm:p-5 text-slate-600 dark:text-slate-400">2 – 3 Hours manual editing</td>
                  <td className="p-4 sm:p-5 font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50/70 dark:bg-emerald-500/10">⚡ Under 3 Seconds</td>
                </motion.tr>
                <motion.tr
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.4, delay: 0.08 }}
                  whileHover={{ backgroundColor: 'rgba(16, 185, 129, 0.04)' }}
                >
                  <td className="p-4 sm:p-5 font-medium text-slate-900 dark:text-white">Monthly Retainer Cost</td>
                  <td className="p-4 sm:p-5 text-slate-600 dark:text-slate-400">₹25,000 – ₹50,000 / mo</td>
                  <td className="p-4 sm:p-5 text-slate-600 dark:text-slate-400">₹4,000 subscription + manual time</td>
                  <td className="p-4 sm:p-5 font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50/70 dark:bg-emerald-500/10">Included in DhandaGrow</td>
                </motion.tr>
                <motion.tr
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.4, delay: 0.16 }}
                  whileHover={{ backgroundColor: 'rgba(16, 185, 129, 0.04)' }}
                >
                  <td className="p-4 sm:p-5 font-medium text-slate-900 dark:text-white">Hinglish &amp; Bharat Copy Nuance</td>
                  <td className="p-4 sm:p-5 text-slate-600 dark:text-slate-400">Hit or miss copywriters</td>
                  <td className="p-4 sm:p-5 text-slate-600 dark:text-slate-400">Zero (Manual typing only)</td>
                  <td className="p-4 sm:p-5 font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50/70 dark:bg-emerald-500/10">Native High-ROAS Nuance</td>
                </motion.tr>
                <motion.tr
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.4, delay: 0.24 }}
                  whileHover={{ backgroundColor: 'rgba(16, 185, 129, 0.04)' }}
                >
                  <td className="p-4 sm:p-5 font-medium text-slate-900 dark:text-white">Price Slash &amp; COD Badging</td>
                  <td className="p-4 sm:p-5 text-slate-600 dark:text-slate-400">Manual revisions required</td>
                  <td className="p-4 sm:p-5 text-slate-600 dark:text-slate-400">Manual layout alignment</td>
                  <td className="p-4 sm:p-5 font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50/70 dark:bg-emerald-500/10">100% Automated Stamping</td>
                </motion.tr>
                <motion.tr
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.4, delay: 0.32 }}
                  whileHover={{ backgroundColor: 'rgba(16, 185, 129, 0.04)' }}
                >
                  <td className="p-4 sm:p-5 font-medium text-slate-900 dark:text-white">1-Click Direct Lead Setup</td>
                  <td className="p-4 sm:p-5 text-slate-600 dark:text-slate-400">Complex URL tracking setup</td>
                  <td className="p-4 sm:p-5 text-slate-600 dark:text-slate-400">Not supported</td>
                  <td className="p-4 sm:p-5 font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50/70 dark:bg-emerald-500/10">Instant Pre-filled Hook</td>
                </motion.tr>
              </tbody>
            </table>
            </div>
          </motion.div>

        </div>
      </motion.section>

      {/* 6. Pro Ad Engine Features Grid */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-10 sm:py-14 bg-slate-50 dark:bg-[#070b14] relative"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-center mb-6 sm:mb-8"
          >
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-xs sm:text-sm tracking-wider uppercase inline-block mb-2">
              Engineered for High ROAS
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-[36px] font-semibold text-slate-900 dark:text-white tracking-tight leading-tight">
              Enterprise Ad Tools Built for Indian Merchants
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-2xl mx-auto mt-2.5 font-normal">
              Everything you need to launch, test, and scale winning campaigns on Meta and Google without graphic designers.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: "Automated 5-Angle A/B Testing",
                desc: "AI produces 5 psychologically distinct ad angles (FOMO, Price Drop, Social Proof, Curiosity, Direct) so you find winning creative fast.",
                badge: "A/B Engine",
                icon: <SplitSquareHorizontal className="w-5 h-5" />,
                cardHover: "hover:border-emerald-500/40 hover:shadow-emerald-500/10",
                topBar: "from-emerald-400 via-teal-500 to-emerald-500",
                glow: "bg-emerald-500/20",
                iconWrap: "bg-emerald-500/10 border-emerald-500/25 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-500/20",
                badgeClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
                titleHover: "group-hover:text-emerald-600 dark:group-hover:text-emerald-300"
              },
              {
                title: "100+ Indian Festival Campaigns",
                desc: "Pre-calibrated templates for Diwali, Holi, Navratri, Eid, Rakhi, and Wedding Bonanza with gold borders and festive lighting.",
                badge: "Festive AI",
                icon: <Sparkles className="w-5 h-5" />,
                cardHover: "hover:border-amber-500/40 hover:shadow-amber-500/10",
                topBar: "from-amber-400 via-orange-500 to-yellow-500",
                glow: "bg-amber-500/20",
                iconWrap: "bg-amber-500/10 border-amber-500/25 text-amber-600 dark:text-amber-400 group-hover:bg-amber-500/20",
                badgeClass: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25",
                titleHover: "group-hover:text-amber-600 dark:group-hover:text-amber-300"
              },
              {
                title: "Auto-Logo & Brand Color Stamping",
                desc: "AI Brand Brain automatically places your brand logo, font pairing, and signature color scheme on every generated creative.",
                badge: "Brand Sync",
                icon: <Layers className="w-5 h-5" />,
                cardHover: "hover:border-cyan-500/40 hover:shadow-cyan-500/10",
                topBar: "from-cyan-400 via-sky-500 to-blue-500",
                glow: "bg-cyan-500/20",
                iconWrap: "bg-cyan-500/10 border-cyan-500/25 text-cyan-600 dark:text-cyan-400 group-hover:bg-cyan-500/20",
                badgeClass: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/25",
                titleHover: "group-hover:text-cyan-600 dark:group-hover:text-cyan-300"
              },
              {
                title: "Click-to-Direct Lead Funnel",
                desc: "Send buyers straight to Customer chat with pre-filled message hooks and sync inquiries directly with DhandaGrow Leads CRM.",
                badge: "Auto Sync",
                icon: <MessageCircle className="w-5 h-5" />,
                cardHover: "hover:border-emerald-500/40 hover:shadow-emerald-500/10",
                topBar: "from-emerald-400 via-green-500 to-teal-500",
                glow: "bg-emerald-500/20",
                iconWrap: "bg-emerald-500/10 border-emerald-500/25 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-500/20",
                badgeClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
                titleHover: "group-hover:text-emerald-600 dark:group-hover:text-emerald-300"
              },
              {
                title: "Multi-Platform Smart Resize",
                desc: "One click to resize and re-layout your creative across Meta Feed (4:5), Stories/Reels (9:16), and Google Display banners.",
                badge: "Multi-Format",
                icon: <Target className="w-5 h-5" />,
                cardHover: "hover:border-blue-500/40 hover:shadow-blue-500/10",
                topBar: "from-blue-400 via-indigo-500 to-sky-500",
                glow: "bg-blue-500/20",
                iconWrap: "bg-blue-500/10 border-blue-500/25 text-blue-600 dark:text-blue-400 group-hover:bg-blue-500/20",
                badgeClass: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/25",
                titleHover: "group-hover:text-blue-600 dark:group-hover:text-blue-300"
              },
              {
                title: "100% Commercial Rights & 4K Quality",
                desc: "Download full 300 DPI print-ready and ad-network-ready creatives with zero watermark and complete commercial ownership.",
                badge: "4K Export",
                icon: <ShieldCheck className="w-5 h-5" />,
                cardHover: "hover:border-teal-500/40 hover:shadow-teal-500/10",
                topBar: "from-teal-400 via-emerald-400 to-cyan-400",
                glow: "bg-teal-500/20",
                iconWrap: "bg-teal-500/10 border-teal-500/25 text-teal-600 dark:text-teal-400 group-hover:bg-teal-500/20",
                badgeClass: "bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/25",
                titleHover: "group-hover:text-teal-600 dark:group-hover:text-teal-300"
              }
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -5, scale: 1.02 }}
                className={`group relative overflow-hidden bg-white dark:bg-gradient-to-br dark:from-[#171d31] dark:via-[#121726] dark:to-[#0d111d] border border-slate-200 dark:border-white/10 rounded-2xl sm:rounded-3xl p-6 sm:p-7 shadow-md dark:shadow-lg hover:shadow-xl dark:hover:shadow-2xl transition-all duration-300 ease-out ${feature.cardHover}`}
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
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-xs sm:text-sm font-normal">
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
        className="py-10 sm:py-14 bg-white dark:bg-[#0a0f1d] border-t border-slate-200 dark:border-emerald-500/20"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-6 sm:mb-8"
          >
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-xs sm:text-sm tracking-wider uppercase inline-block mb-2">
              Common Questions
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-[36px] font-semibold text-slate-900 dark:text-white tracking-tight leading-tight">
              Frequently Asked Questions
            </h2>
          </motion.div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  whileHover={{ y: -3 }}
                  className="bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden transition-all"
                >
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 font-semibold text-slate-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base leading-snug">
                      {faq.q}
                    </span>
                    <ChevronDown className={`w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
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
                        <div className="px-5 sm:px-6 pb-5 sm:pb-6 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal border-t border-slate-200 dark:border-white/5 pt-3">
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

      {/* 8. Feature Showcase Section Integration */}
      <FeatureShowcaseSection feature="ai-ads" />

      {/* 9. High-Converting Call To Action (CTA) */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-10 sm:py-14 bg-slate-50 dark:bg-[#070b14] relative"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -4 }}
            className="bg-gradient-to-br from-emerald-600 via-teal-700 to-slate-900 rounded-[28px] sm:rounded-[44px] p-6 sm:p-14 text-center relative overflow-hidden shadow-2xl border border-emerald-500/30"
          >
            <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 blur-[100px] rounded-full pointer-events-none -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-500/10 blur-[100px] rounded-full pointer-events-none translate-y-1/2 -translate-x-1/2" />
            
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-white mb-4 relative z-10 tracking-tight leading-tight">
              Ready to Supercharge Your Ad ROAS?
            </h2>
            <p className="text-white/95 text-sm sm:text-base md:text-[17px] max-w-2xl mx-auto mb-8 relative z-10 font-normal">
              Join thousands of Indian D2C brands, retail merchants, and performance marketers who save hours every week creating winning ads with DhandaGrow AI.
            </p>
            <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/login/user" className="w-full sm:w-auto">
                <Button 
                  size="lg" 
                  className="w-full sm:w-auto h-auto min-h-13 sm:h-14 px-6 sm:px-10 py-3.5 text-sm sm:text-base font-bold rounded-full text-slate-950 bg-emerald-400 hover:bg-emerald-300 border-0 shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-slate-950 mr-2 shrink-0" />
                  <span>Launch AI Ad Studio for Free</span>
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
