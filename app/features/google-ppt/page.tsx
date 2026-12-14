'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { cn } from '@/lib/utils';
import {
  Presentation,
  Sparkles,
  ArrowRight,
  Check,
  Zap,
  ChevronRight,
  ChevronLeft,
  ExternalLink,
  Wand2,
  Palette,
  BarChart3,
  Languages,
  Users,
  Plus,
  Minus,
  X
} from 'lucide-react';

interface SlideItem {
  slideNumber: number;
  tabTitle: string;
  tag: string;
  title: string;
  subtitle: string;
  bulletPoints: string[];
  stat: string;
  statLabel: string;
  statColor?: string;
}

interface SampleDeck {
  id: string;
  label: string;
  icon: string;
  isCountryBadge?: boolean;
  topic: string;
  fileName: string;
  badgeClass: string;
  slides: SlideItem[];
}

const sampleDecks: SampleDeck[] = [
  {
    id: 'startup',
    label: 'Startup Pitch Deck',
    icon: '🚀',
    topic: 'Investor Pitch Deck for DhandaGrow AI Platform',
    fileName: 'DhandaGrow_Business_Pitch_Deck.gslides',
    badgeClass: 'bg-[#FFE8D6] text-amber-950 border-amber-300 hover:bg-[#FED7B2]',
    slides: [
      {
        slideNumber: 1,
        tabTitle: '01. Overview',
        tag: 'Slide 1: Executive Overview',
        title: 'DhandaGrow: AI Growth Platform',
        subtitle: 'Automated Marketing, Social Media & Sales Intelligence for Modern Enterprises',
        bulletPoints: [
          'Comprehensive 360° AI engine tailored for Indian MSMEs & Brands',
          'Instant post creation, video reels, and festival campaigns in regional languages',
          '10x higher organic reach with zero production overhead'
        ],
        stat: '10,000+',
        statLabel: 'Active Businesses Growing',
        statColor: 'text-[#FF6B00]'
      },
      {
        slideNumber: 2,
        tabTitle: '02. Strategy & Market',
        tag: 'Slide 2: Market Opportunity',
        title: '63 Million+ Indian MSMEs Going Digital',
        subtitle: 'Capturing the massive Tier-2 & Tier-3 regional business automation wave',
        bulletPoints: [
          '78% of regional SMBs struggle with consistent design & content creation',
          'Vernacular content drives 3.4x higher engagement across Bharat',
          'All-in-one SaaS subscription replaces 5 fragmented agency tools'
        ],
        stat: '₹4,500 Cr',
        statLabel: 'Serviceable Addressable Market',
        statColor: 'text-[#FF6B00]'
      },
      {
        slideNumber: 3,
        tabTitle: '03. ROI & Roadmap',
        tag: 'Slide 3: Traction & 12-Month Roadmap',
        title: '3.2x QoQ Revenue Growth & Expansion',
        subtitle: 'Scaling from 10,000 paid merchants to 100,000+ across 12 languages',
        bulletPoints: [
          '84% monthly retention driven by daily festival & sales workflows',
          'Launching native Google Slides & WhatsApp CRM automation suite',
          'Raising Seed+ round to expand enterprise & agency partnerships'
        ],
        stat: '84%',
        statLabel: 'Net Monthly User Retention',
        statColor: 'text-[#FF6B00]'
      }
    ]
  },
  {
    id: 'b2b',
    label: 'B2B Sales Proposal',
    icon: '💼',
    topic: 'Enterprise AI & Marketing Automation Proposal for Retail Chains',
    fileName: 'Retail_B2B_Sales_Proposal.gslides',
    badgeClass: 'bg-[#F3F4F8] text-slate-700 border-slate-200 hover:bg-slate-200/70',
    slides: [
      {
        slideNumber: 1,
        tabTitle: '01. Overview',
        tag: 'Slide 1: Executive Summary',
        title: 'Omnichannel Growth Proposal',
        subtitle: 'Automated Customer Engagement & Regional Marketing Engine',
        bulletPoints: [
          'Centralized brand assets with multi-store local campaign personalization',
          'Automated WhatsApp and SMS re-engagement bots for repeat footfall',
          'Direct integration with existing POS and billing software'
        ],
        stat: '3.6x',
        statLabel: 'Customer Retention Lift',
        statColor: 'text-[#FF6B00]'
      },
      {
        slideNumber: 2,
        tabTitle: '02. Rollout Timeline',
        tag: 'Slide 2: Implementation Plan',
        title: 'Retail Turnaround Timelines',
        subtitle: 'From Onboarding to First Store Campaign in Under 5 Days',
        bulletPoints: [
          'Day 1-2: Store catalog sync and brand color profile setup',
          'Day 3-4: Staff training and automated customer segment mapping',
          'Day 5+: Automated festive campaigns live across 12 outlets'
        ],
        stat: '5 Days',
        statLabel: 'Full Multi-Store Rollout',
        statColor: 'text-[#FF6B00]'
      },
      {
        slideNumber: 3,
        tabTitle: '03. Value & Pricing',
        tag: 'Slide 3: Commercial Proposal',
        title: 'Enterprise Tier & ROI Projections',
        subtitle: 'Flexible Multi-Location Licensing with Zero Infrastructure Lock-In',
        bulletPoints: [
          'Single unified dashboard overseeing inventory marketing for all outlets',
          'Dedicated enterprise support and SLA-guaranteed content rendering',
          'Zero setup fees with flexible quarterly and annual billing options'
        ],
        stat: '99.8%',
        statLabel: 'SLA Reliability Score',
        statColor: 'text-[#FF6B00]'
      }
    ]
  },
  {
    id: 'marketing',
    label: 'Marketing Strategy',
    icon: '📉',
    topic: 'Q4 Festive Season Omnichannel Marketing Strategy for D2C Brands',
    fileName: 'D2C_Q4_Marketing_Strategy.gslides',
    badgeClass: 'bg-[#F0F2FF] text-indigo-800 border-indigo-200 hover:bg-indigo-100/70',
    slides: [
      {
        slideNumber: 1,
        tabTitle: '01. Festive Playbook',
        tag: 'Slide 1: Campaign Overview',
        title: 'Diwali & Q4 Peak Festive Playbook',
        subtitle: 'Capturing High-Intent Indian Shoppers Across Tier 2 & 3 Cities',
        bulletPoints: [
          'Hyper-localized video reels in Hindi, Gujarati, Marathi & Bengali',
          'Flash sale triggers synchronized with payday weekends and Dhanteras',
          'Dynamic AI product photoshoot cards boosting CTR by 62%'
        ],
        stat: '62%',
        statLabel: 'Higher Ad Click-Through Rate',
        statColor: 'text-[#FF6B00]'
      },
      {
        slideNumber: 2,
        tabTitle: '02. Budget & ROAS',
        tag: 'Slide 2: Budget & ROI Model',
        title: 'Channel Budget Allocation',
        subtitle: 'Maximizing Return on Ad Spend (ROAS) Across Meta & Google',
        bulletPoints: [
          '50% Meta Reels & Stories for viral festive discovery',
          '30% Google Search & Shopping for immediate high-intent buyers',
          '20% WhatsApp broadcast automation for loyalty club VIP offers'
        ],
        stat: '4.8x',
        statLabel: 'Target ROAS on Spend',
        statColor: 'text-[#FF6B00]'
      },
      {
        slideNumber: 3,
        tabTitle: '03. Execution Matrix',
        tag: 'Slide 3: Weekly Action Plan',
        title: 'Weekly Sprint & Creative Calendar',
        subtitle: 'Pre-Festive Teasers, Main Festival Blast, and Post-Diwali Clearance',
        bulletPoints: [
          'Pre-Festive: Early-bird gift bundles and coupon code distribution',
          'Festive Week: 24/7 AI conversational ordering bots on WhatsApp & Instagram',
          'Post-Festive: Automated review collection and referral loyalty points'
        ],
        stat: '3.2x',
        statLabel: 'Cart Conversion Surge',
        statColor: 'text-[#FF6B00]'
      }
    ]
  },
  {
    id: 'hindi',
    label: 'हिंदी बिज़नेस रिपोर्ट',
    icon: '🇮🇳',
    isCountryBadge: true,
    topic: 'भारतीय खुदरा व्यापारियों के लिए 2026 की डिजिटल प्रगति रिपोर्ट',
    fileName: 'Bharat_Retail_Digital_Report_Hindi.gslides',
    badgeClass: 'bg-[#F3F4F8] text-slate-700 border-slate-200 hover:bg-slate-200/70',
    slides: [
      {
        slideNumber: 1,
        tabTitle: '01. मुख्य सारांश',
        tag: 'स्लाइड 1: मुख्य सारांश',
        title: 'धंधाग्रो: भारतीय व्यापार का डिजिटल साथी',
        subtitle: 'स्थानीय दुकानों और MSME के लिए आधुनिक AI मार्केटिंग समाधान',
        bulletPoints: [
          'दुकानदारों के लिए बिना किसी एजेंसी के 1 मिनट में पोस्टर और रील्स तैयार',
          'हिंदी और स्थानीय भाषाओं में ग्राहकों को तुरंत व्हाट्सएप ऑफर और बिलिंग',
          'कम लागत में सोशल मीडिया से नए ग्राहकों की भारी संख्या'
        ],
        stat: '10,000+',
        statLabel: 'संतुष्ट भारतीय व्यापारी',
        statColor: 'text-[#FF6B00]'
      },
      {
        slideNumber: 2,
        tabTitle: '02. समस्या व असर',
        tag: 'स्लाइड 2: समस्या और विश्लेषण',
        title: 'पारंपरिक मार्केटिंग की सीमाएं',
        subtitle: 'पर्चे और होर्डिंग के मुकाबले डिजिटल प्रचार क्यों है 5 गुना असरदार',
        bulletPoints: [
          'पर्चे छपवाने और बंटवाने में भारी खर्च और सीमित पहुंच',
          'त्योहारों के मौके पर ग्राहकों तक समय पर न पहुंच पाने का नुकसान',
          'ऑनलाइन ऑर्डर्स और पेमेंट ट्रैकिंग की आसान सुविधा का अभाव'
        ],
        stat: '70%',
        statLabel: 'प्रचार खर्च में भारी बचत',
        statColor: 'text-[#FF6B00]'
      },
      {
        slideNumber: 3,
        tabTitle: '03. लाभ व नतीजे',
        tag: 'स्लाइड 3: डिजिटल परिणाम',
        title: 'व्यापारियों को मिलने वाला सीधा फायदा',
        subtitle: 'हर महीने ₹25,000 से अधिक की बचत और नए ग्राहकों की निरंतर आवक',
        bulletPoints: [
          'मोबाइल से 2 मिनट में आकर्षक व्यापारिक पोस्टर व स्टेटस बनाएं',
          'त्योहारों व विशेष अवसरों पर स्वतः तैयार होने वाले पोस्ट',
          'ग्राहक से सीधे व्हाट्सएप पर जुड़कर बिक्री बढ़ाने की तकनीक'
        ],
        stat: '5 गुना',
        statLabel: 'डिजिटल पहुंच में वृद्धि',
        statColor: 'text-[#FF6B00]'
      }
    ]
  }
];

interface TemplateCardItem {
  id: string;
  category: 'startup' | 'sales' | 'reports';
  slideCount: string;
  badgeRight: string;
  badgeRightClass?: string;
  gradientClass: string;
  categorySubtitle: string;
  subtitleClass?: string;
  bannerTitle: string;
  title: string;
  description: string;
}

const templateDecks: TemplateCardItem[] = [
  {
    id: 'deck-1',
    category: 'startup',
    slideCount: '12 SLIDES',
    badgeRight: 'GOOGLE SLIDES',
    gradientClass: 'bg-gradient-to-br from-[#FF5E62] via-[#FF6B00] to-[#E11D48]',
    categorySubtitle: 'Series A / Seed',
    bannerTitle: 'Investor Pitch Deck',
    title: 'Startup Investor Pitch Deck',
    description: 'Includes Problem, Solution, TAM/SAM/SOM Market Size, Business Model, Traction, and Funding Ask slides.'
  },
  {
    id: 'deck-2',
    category: 'sales',
    slideCount: '10 SLIDES',
    badgeRight: 'PPTX + GSLIDES',
    badgeRightClass: 'bg-amber-400/20 text-amber-300 border border-amber-300/30',
    gradientClass: 'bg-[#151D2A]',
    categorySubtitle: 'High-Converting',
    subtitleClass: 'text-amber-400',
    bannerTitle: 'B2B Sales Proposal',
    title: 'B2B Client Sales Proposal',
    description: 'Structured to close enterprise & MSME deals with pain-point diagnosis, ROI calculator, case studies, and pricing tiers.'
  },
  {
    id: 'deck-3',
    category: 'reports',
    slideCount: '8 SLIDES',
    badgeRight: 'HINDI & ENGLISH',
    gradientClass: 'bg-gradient-to-br from-[#FF7A00] via-[#FF9900] to-[#FF5E00]',
    categorySubtitle: 'Monthly / Quarterly',
    bannerTitle: 'Business Growth Review',
    title: 'Quarterly Business Review (QBR)',
    description: 'Present revenue growth, sales team KPIs, regional performance, and next quarter targets in clean visual slides.'
  },
  {
    id: 'deck-4',
    category: 'sales',
    slideCount: '9 SLIDES',
    badgeRight: 'GOOGLE SLIDES',
    gradientClass: 'bg-gradient-to-br from-[#7C3AED] via-[#C026D3] to-[#DB2777]',
    categorySubtitle: 'Go-To-Market',
    bannerTitle: 'Social & Digital Campaign',
    title: 'Marketing & Festival Campaign',
    description: 'Complete campaign roadmap covering audience personas, Instagram/YouTube funnel, ad budget split, and expected ROAS.'
  },
  {
    id: 'deck-5',
    category: 'startup',
    slideCount: '11 SLIDES',
    badgeRight: 'PPTX + GSLIDES',
    gradientClass: 'bg-gradient-to-br from-[#EA580C] via-[#DC2626] to-[#E11D48]',
    categorySubtitle: 'New Feature / App',
    bannerTitle: 'Product Launch Deck',
    title: 'Product Launch Keynote',
    description: 'Showcase product features, competitive edge, customer testimonials, and launch timeline with bold hero slides.'
  },
  {
    id: 'deck-6',
    category: 'reports',
    slideCount: '10 SLIDES',
    badgeRight: '8+ LANGUAGES',
    gradientClass: 'bg-gradient-to-br from-[#4F46E5] via-[#7C3AED] to-[#C026D3]',
    categorySubtitle: 'Training & Seminar',
    bannerTitle: 'Workshop & Course Deck',
    title: 'Training & Educational Slides',
    description: 'Ideal for teachers, coaches, and corporate trainers to create structured lesson modules, diagrams, and quiz slides.'
  }
];

const faqs = [
  {
    question: 'Can I directly open and edit generated presentations in Google Slides?',
    answer: 'Yes! DhandaGrow generates 100% native Google Slides presentations. You can export them directly to your Google Drive with a single click, or download them as standard .pptx files that work seamlessly with Google Slides and Microsoft PowerPoint. Every text box, image, chart, and layout remains fully editable.'
  },
  {
    question: 'Can I generate Google PPT slides in Hindi, Hinglish, or regional Indian languages?',
    answer: 'Absolutely. DhandaGrow is built natively for Indian businesses. You can create complete decks in Hindi, Hinglish, Gujarati, Marathi, Bengali, Tamil, Telugu, and English. The AI understands regional business contexts, local idioms, and festive nuances.'
  },
  {
    question: 'What types of presentations can DhandaGrow AI create?',
    answer: 'You can generate investor pitch decks, B2B sales proposals, marketing campaign strategies, quarterly business reviews (QBRs), product launch keynotes, training modules, and educational webinars. Just provide a brief topic or prompt, and DhandaGrow structures the entire presentation.'
  },
  {
    question: 'Does it automatically apply my company logo and brand colors?',
    answer: "Yes. With DhandaGrow's Brand Brain feature, your logo, brand color palettes, fonts, and visual guidelines are automatically applied across every slide, ensuring complete enterprise brand consistency without manual formatting."
  },
  {
    question: 'Is DhandaGrow Google PPT generator free to try?',
    answer: 'Yes, you can generate and preview Google PPT decks for free. Download the DhandaGrow mobile or desktop app to start creating and exporting unlimited presentations today.'
  }
];

const comparisonRows = [
  {
    feature: 'Time to Create 10 Slides',
    manual: '3 to 5 Hours',
    ai: 'Under 45 Seconds',
    highlightAi: true,
    showZap: true
  },
  {
    feature: 'Content & Copywriting',
    manual: 'Write everything from scratch',
    ai: 'AI-researched & structured',
    highlightAi: false,
    showZap: false
  },
  {
    feature: 'Hindi & Regional Languages',
    manual: 'Slow manual typing',
    ai: 'Native 1-click generation',
    highlightAi: false,
    showZap: false
  },
  {
    feature: 'Brand Colors & Fonts',
    manual: 'Manual formatting per slide',
    ai: 'Auto-synced Brand Kit',
    highlightAi: false,
    showZap: false
  },
  {
    feature: 'Google Slides & PPTX Export',
    manual: 'Built-in',
    ai: '100% Editable Native Export',
    highlightAi: true,
    showZap: false
  }
];

function buildCustomDeckFromPrompt(rawTopic: string): SampleDeck {
  const cleanTopic = rawTopic.trim();
  const shortTitle =
    cleanTopic.length > 52 ? `${cleanTopic.slice(0, 49).trim()}...` : cleanTopic;
  const safeFileSlug =
    cleanTopic
      .replace(/[^a-zA-Z0-9\s]/g, '')
      .trim()
      .split(/\s+/)
      .slice(0, 4)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join('_') || 'Custom_Business';

  return {
    id: 'custom-generated',
    label: 'Custom Topic',
    icon: '✨',
    topic: cleanTopic,
    fileName: `${safeFileSlug}_AI_Deck.gslides`,
    badgeClass: 'bg-[#FFE8D6] text-amber-950 border-amber-300',
    slides: [
      {
        slideNumber: 1,
        tabTitle: '01. Overview',
        tag: 'Slide 1: AI Generated Overview',
        title: shortTitle,
        subtitle: `Executive Summary & Strategic Vision for ${shortTitle}`,
        bulletPoints: [
          `Clear problem-solution positioning tailored specifically around "${shortTitle}"`,
          'Structured 16:9 narrative ready for client pitches, stakeholders & investors',
          'Auto-formatted typography, Brand Kit styling & exportable to Google Slides / PPTX'
        ],
        stat: '100%',
        statLabel: 'Editable Custom AI Deck',
        statColor: 'text-[#FF6B00]'
      },
      {
        slideNumber: 2,
        tabTitle: '02. Market & Strategy',
        tag: 'Slide 2: Growth & Execution Plan',
        title: `Market Opportunity & Target Audience`,
        subtitle: `How ${shortTitle} captures high-intent regional & digital demand`,
        bulletPoints: [
          'Go-to-market positioning across WhatsApp, Instagram Reels & Search channels',
          'Multi-language localization (Hindi, Hinglish & English) for wider customer trust',
          'High-ROI campaign roadmap with automated conversion tracking'
        ],
        stat: '3.4x',
        statLabel: 'Projected Engagement Lift',
        statColor: 'text-[#FF6B00]'
      },
      {
        slideNumber: 3,
        tabTitle: '03. ROI & Next Steps',
        tag: 'Slide 3: Deliverables & Action Plan',
        title: `90-Day Rollout & Key Milestones`,
        subtitle: `Actionable timeline and measurable outcomes for ${shortTitle}`,
        bulletPoints: [
          'Phase 1 (Week 1–2): Brand setup, content templates & core offer launch',
          'Phase 2 (Week 3–6): Automated follow-ups, analytics tracking & lead capture',
          'Phase 3 (Month 2–3): Scale winning campaigns & export executive QBR slides'
        ],
        stat: '< 60s',
        statLabel: 'Generated & Ready to Present',
        statColor: 'text-[#FF6B00]'
      }
    ]
  };
}

export default function GooglePPTPage() {
  const [selectedDeckId, setSelectedDeckId] = useState<string>('startup');
  const [prompt, setPrompt] = useState<string>('');
  const [customDeck, setCustomDeck] = useState<SampleDeck | null>(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  const activeDeck =
    customDeck || sampleDecks.find((d) => d.id === selectedDeckId) || sampleDecks[0];
  const activeSlide = activeDeck.slides[currentSlideIndex] || activeDeck.slides[0];

  const filteredTemplates = selectedCategory === 'all'
    ? templateDecks
    : templateDecks.filter((d) => d.category === selectedCategory);

  const handleSelectDeck = (deck: SampleDeck) => {
    setCustomDeck(null);
    setSelectedDeckId(deck.id);
    setCurrentSlideIndex(0);
  };

  const handlePreviewClick = () => {
    if (prompt.trim()) {
      setCustomDeck(buildCustomDeckFromPrompt(prompt));
      setCurrentSlideIndex(0);
    }
    const previewEl = document.getElementById('slide-preview-container');
    if (previewEl) {
      previewEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  return (
    <main className="min-h-screen overflow-x-clip bg-[#FFFDF7] dark:bg-background text-slate-900 dark:text-white font-sans selection:bg-amber-500/30">
      <Navbar />

      {/* Hero Section */}
      <motion.section className="pt-24 sm:pt-28 lg:pt-32 pb-10 sm:pb-14 lg:pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden relative">
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-0 right-0 w-[550px] h-[550px] bg-amber-400/15 blur-[110px] rounded-full pointer-events-none -z-10"
        />
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.35, 0.65, 0.35] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
          className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-orange-400/15 blur-[110px] rounded-full pointer-events-none -z-10"
        />

        <div className="relative z-10 grid lg:grid-cols-12 gap-10 lg:gap-8 items-center mb-10 sm:mb-12">
          {/* Left Column: Text & CTAs */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left"
          >
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white dark:bg-white/10 border border-amber-200 dark:border-amber-400/30 mb-5 sm:mb-6 shadow-xs max-w-full">
              <Presentation className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0" />
              <span className="text-[11px] sm:text-xs font-bold text-amber-800 dark:text-amber-200 uppercase tracking-widest">Google PPT &amp; AI Slides</span>
            </div>

            <h1 className="text-[28px] min-[375px]:text-3xl sm:text-4xl lg:text-[44px] xl:text-[50px] font-extrabold mb-4 sm:mb-5 tracking-tight leading-[1.12] text-slate-900 dark:text-white">
              Create Stunning <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-orange-500 to-purple-600">Google PPT &amp; Slides</span> <br className="hidden sm:inline" />
              with <span className="relative inline-block">AI.<span className="absolute left-0 -bottom-1 w-full h-1.5 rounded-full bg-gradient-to-r from-purple-500 to-orange-500" /></span>
            </h1>

            <p className="text-sm sm:text-base lg:text-[17px] text-slate-600 dark:text-slate-200 leading-relaxed mb-6 sm:mb-8 font-medium max-w-xl">
              Generate complete business presentations, investor pitch decks, and sales slides in seconds. Fully editable and exportable directly to Google Slides and Microsoft PowerPoint.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 sm:gap-4 mb-6 sm:mb-8 w-full sm:w-auto max-w-md sm:max-w-none">
              <button
                type="button"
                onClick={handlePreviewClick}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-auto min-h-12 sm:min-h-13 py-3 px-5 sm:px-7 text-sm sm:text-base rounded-full bg-gradient-to-r from-[#FF6B00] via-[#E11D48] to-[#9333EA] text-white font-bold shadow-[0_12px_30px_-6px_rgba(255,107,0,0.45)] hover:shadow-[0_16px_36px_-6px_rgba(255,107,0,0.55)] select-none cursor-pointer hover:opacity-95 active:scale-95 transition-all whitespace-normal text-center"
              >
                <Sparkles className="w-4 h-4 text-amber-200 fill-amber-200 shrink-0" />
                <span>Generate Google PPT Free</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
              <Link
                href="/download"
                className="inline-flex items-center justify-center gap-2 w-full sm:w-auto h-auto min-h-12 sm:min-h-13 py-3 px-6 sm:px-7 text-sm sm:text-base rounded-full bg-white border border-slate-200 hover:bg-amber-50/90 hover:border-amber-300 text-slate-800 hover:text-amber-800 font-semibold shadow-xs hover:shadow-md hover:-translate-y-0.5 active:scale-95 transition-all whitespace-normal text-center cursor-pointer"
              >
                <span className="text-[11px]">▶</span>
                <span>Get the App</span>
              </Link>
            </div>

            {/* Checkmarks Line */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 text-xs sm:text-sm text-slate-700 font-semibold">
              {['No credit card required', '100% Editable in Google Slides', 'Supports Hindi, Hinglish & English'].map((item) => (
                <div key={item} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 border border-slate-200/80 shadow-xs">
                  <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold">✓</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Column: Floating Laptop & 3D Badges */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 relative flex items-center justify-center pt-4 lg:pt-0"
          >
            {/* Orbital Ring */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
              className="hidden sm:block absolute w-[92%] h-[92%] rounded-full border border-dashed border-amber-400/30 pointer-events-none"
            />

            {/* Floating Google Slides Icon */}
            <motion.div
              animate={{ y: [0, -10, 0], rotate: [-6, 4, -6] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:flex absolute -top-4 left-4 sm:left-8 z-20 w-12 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-[0_12px_25px_rgba(245,158,11,0.35)] items-center justify-center border border-white/40"
            >
              <Presentation className="w-6 h-6 text-white" />
            </motion.div>

            {/* Floating AI Powered Pill */}
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              className="hidden sm:flex absolute -top-2 right-4 sm:right-8 z-20 items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-purple-200/80 shadow-[0_10px_25px_rgba(147,51,234,0.18)]"
            >
              <Zap className="w-3.5 h-3.5 text-purple-600 fill-purple-600" />
              <span className="text-xs font-extrabold text-slate-800">AI Powered</span>
            </motion.div>

            {/* Floating PowerPoint P Badge */}
            <motion.div
              animate={{ y: [0, -8, 0], rotate: [4, -4, 4] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              className="hidden sm:flex absolute top-1/2 -right-2 sm:-right-4 z-20 w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-600 shadow-[0_12px_25px_rgba(225,29,72,0.35)] items-center justify-center border border-white/40 text-white font-black text-lg"
            >
              P
            </motion.div>

            {/* Floating Checklist Card */}
            <motion.div
              animate={{ y: [0, 7, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
              className="hidden sm:flex flex-col gap-1.5 absolute -bottom-3 left-2 sm:left-4 z-20 px-3.5 py-2.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_14px_30px_rgba(15,23,42,0.12)]"
            >
              {['Modern Templates', 'Smart Design', 'Instant Download'].map((item) => (
                <div key={item} className="flex items-center gap-2 text-[11px] font-bold text-slate-700">
                  <span className="w-4 h-4 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-[9px]">✓</span>
                  <span>{item}</span>
                </div>
              ))}
            </motion.div>

            {/* Laptop Screen Mockup */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="relative w-full max-w-[480px] rounded-2xl sm:rounded-3xl bg-slate-900 p-2 sm:p-2.5 shadow-[0_25px_60px_-15px_rgba(15,23,42,0.35)] border border-slate-700/80"
            >
              <div className="rounded-xl sm:rounded-2xl overflow-hidden bg-white">
                {/* Browser / Slides Top Bar */}
                <div className="px-3 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-500">Business_Presentation.gslides</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">Share</span>
                </div>
                {/* Slide Canvas with Left Thumbnail Sidebar */}
                <div className="p-3 sm:p-4 bg-gradient-to-br from-slate-50 via-white to-purple-50/60 flex items-stretch gap-3 min-h-[215px] sm:min-h-[245px]">
                  {/* Left Slide Thumbnails */}
                  <div className="hidden sm:flex flex-col gap-2 w-16 shrink-0 border-r border-slate-200/80 pr-2.5">
                    {[1, 2, 3, 4].map((num) => (
                      <div
                        key={num}
                        className={`h-10 rounded-lg border p-1 flex flex-col justify-between ${num === 1 ? 'border-purple-500 bg-purple-50/70 shadow-xs' : 'border-slate-200 bg-white'}`}
                      >
                        <div className="w-6 h-1 rounded-full bg-slate-300" />
                        <div className="w-10 h-1.5 rounded-full bg-orange-300/70" />
                      </div>
                    ))}
                  </div>
                  <div className="flex-1 flex items-center justify-between gap-3">
                    <div className="text-left flex-1">
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 mb-2">
                        AI Pitch Deck
                      </span>
                      <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-tight mb-1.5">
                        Business <br />Presentation
                      </h3>
                      <p className="text-[11px] font-semibold text-slate-500 mb-3">
                        Innovate • Grow • Succeed
                      </p>
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-purple-600 to-orange-500 text-white text-[10px] font-bold shadow-sm">
                        Get Started <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                    <div className="w-28 sm:w-32 h-32 sm:h-36 rounded-2xl bg-gradient-to-tr from-amber-500/20 via-orange-500/20 to-purple-500/25 border border-purple-200/70 flex flex-col items-center justify-center p-3 text-center">
                      <BarChart3 className="w-10 h-10 text-purple-600 mb-1.5" />
                      <span className="text-[10px] font-extrabold text-slate-800">10X Growth</span>
                      <span className="text-[9px] text-slate-500">Auto-Charts</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        <div className="relative z-10 flex flex-col items-center w-full">

          {/* Interactive Topic Generator Input Box */}
          <div className="w-full max-w-4xl mx-auto rounded-2xl sm:rounded-3xl border border-orange-200/80 dark:border-white/15 bg-white dark:bg-surface shadow-[0_15px_40px_-15px_rgba(255,107,0,0.08)] p-3 sm:p-5 mb-6 sm:mb-8 text-left">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handlePreviewClick();
              }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 rounded-xl sm:rounded-2xl border border-slate-200/90 dark:border-white/15 bg-white dark:bg-white/5 p-2.5 sm:px-4 sm:py-2 shadow-2xs focus-within:border-amber-400 focus-within:ring-2 focus-within:ring-amber-200/50 transition-all"
            >
              <div className="flex items-center gap-2 flex-1 min-w-0 px-0.5 sm:px-0">
                <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 shrink-0 fill-amber-500/20" />
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Enter any topic (e.g., Investor Pitch Deck for Solar Startup in Jaipur)..."
                  aria-label="Presentation topic"
                  className="w-full min-w-0 bg-transparent border-0 outline-none text-base sm:text-sm text-slate-800 dark:text-white placeholder:text-slate-400 placeholder:text-xs sm:placeholder:text-sm font-medium py-1 sm:py-0"
                />
                {prompt && (
                  <button
                    type="button"
                    onClick={() => {
                      setPrompt('');
                      setCustomDeck(null);
                      setCurrentSlideIndex(0);
                    }}
                    aria-label="Clear topic"
                    className="w-6 h-6 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto shrink-0 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-[#090F1E] hover:bg-[#151f38] text-white font-bold text-[13px] sm:text-sm flex items-center justify-center gap-1.5 transition-all shadow-md hover:shadow-lg active:scale-95 cursor-pointer"
              >
                <span>Preview Slides</span>
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 fill-amber-400 shrink-0" />
              </button>
            </form>

            {/* Sample Decks Chips (wrap cleanly on mobile so label/chips never clip) */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-3 sm:mt-4 pt-1">
              <span className="text-xs sm:text-[13px] text-slate-500 dark:text-slate-300 font-medium mr-1">
                Try sample decks:
              </span>
              {sampleDecks.map((deck) => {
                const isSelected = !customDeck && selectedDeckId === deck.id;
                return (
                  <button
                    key={deck.id}
                    type="button"
                    onClick={() => handleSelectDeck(deck)}
                    className={cn(
                      'inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold border transition-all cursor-pointer shadow-2xs active:scale-95',
                      isSelected
                        ? 'bg-[#FFE8D6] text-amber-950 border-amber-300 ring-2 ring-amber-200/50'
                        : deck.badgeClass
                    )}
                  >
                    {deck.isCountryBadge ? (
                      <span className="text-[10px] font-black px-1 py-0.2 rounded bg-slate-200/90 text-slate-700">IN</span>
                    ) : (
                      <span className="text-xs">{deck.icon}</span>
                    )}
                    <span>{deck.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Slide Deck Preview Container */}
          <div
            id="slide-preview-container"
            className="w-full max-w-4xl mx-auto bg-white dark:bg-surface rounded-2xl sm:rounded-3xl border border-slate-200/80 dark:border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.06)] overflow-hidden text-left"
          >
            {/* Top Bar simulating Google Slides UI */}
            <div className="px-3.5 sm:px-6 py-3.5 sm:py-4 bg-white dark:bg-white/5 border-b border-slate-100 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-50 dark:bg-amber-500/20 border border-amber-200/60 dark:border-amber-400/30 flex items-center justify-center text-amber-500 shrink-0">
                  <Presentation className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs sm:text-sm md:text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5 sm:gap-2 flex-wrap">
                    <span className="truncate max-w-[165px] min-[375px]:max-w-[220px] sm:max-w-xs md:max-w-none">{activeDeck.fileName}</span>
                    <span className="text-[9px] sm:text-[10px] font-bold uppercase px-1.5 sm:px-2 py-0.5 rounded bg-[#FFF0D4] text-amber-900 border border-amber-200/60 shrink-0">
                      {customDeck ? 'CUSTOM AI' : 'AI SYNCED'}
                    </span>
                  </div>
                  <div className="text-[11px] sm:text-xs text-slate-400 mt-0.5 truncate">
                    Exportable to Google Slides & PPTX • 16:9 Widescreen
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 shrink-0">
                <span className="text-xs sm:text-sm font-medium text-slate-500 whitespace-nowrap">
                  Slide {currentSlideIndex + 1} of {activeDeck.slides.length}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCurrentSlideIndex((prev) => (prev > 0 ? prev - 1 : activeDeck.slides.length - 1))}
                    className="w-8 h-8 sm:w-7 sm:h-7 rounded-full border border-slate-200/80 bg-white flex items-center justify-center hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer shadow-2xs"
                    aria-label="Previous Slide"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentSlideIndex((prev) => (prev < activeDeck.slides.length - 1 ? prev + 1 : 0))}
                    className="w-8 h-8 sm:w-7 sm:h-7 rounded-full border border-slate-200/80 bg-white flex items-center justify-center hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer shadow-2xs"
                    aria-label="Next Slide"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Slide Body */}
            <div className="p-4 sm:p-8 lg:p-10 bg-white dark:bg-surface min-h-[260px] sm:min-h-[330px] flex flex-col justify-between relative overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeDeck.id}-${currentSlideIndex}`}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  {/* Tag pill */}
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF7EB] dark:bg-amber-500/20 border border-amber-200/70 dark:border-amber-400/30 text-amber-900 dark:text-amber-200 text-[11px] sm:text-xs font-semibold mb-3 sm:mb-4">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0 animate-pulse" />
                    <span>{activeSlide.tag}</span>
                  </div>

                  {/* Title */}
                  <h2 className="text-lg min-[375px]:text-xl sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight mb-2">
                    {activeSlide.title}
                  </h2>

                  {/* Subtitle */}
                  <p className="text-[13px] sm:text-sm md:text-base text-slate-500 dark:text-slate-300 font-medium mb-4 sm:mb-6 leading-relaxed">
                    {activeSlide.subtitle}
                  </p>

                  {/* Bullet Points */}
                  <div className="space-y-2.5 sm:space-y-3.5 max-w-2xl">
                    {activeSlide.bulletPoints.map((point, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25, delay: 0.08 + idx * 0.06 }}
                        className="flex items-start gap-2.5 sm:gap-3"
                      >
                        <div className="w-5 h-5 rounded-full bg-[#FFEADA] text-[#FF6B00] flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-3 h-3 stroke-[2.8]" />
                        </div>
                        <span className="text-[13px] sm:text-sm text-slate-700 dark:text-slate-200 font-medium leading-snug">
                          {point}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Bottom Stat Bar & Action Buttons */}
              <div className="pt-5 sm:pt-8 mt-5 sm:mt-6 border-t border-slate-100 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className={cn('text-2xl sm:text-3xl md:text-4xl font-black tracking-tight', activeSlide.statColor || 'text-[#FF6B00]')}>
                    {activeSlide.stat}
                  </span>
                  <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-300 font-medium">
                    {activeSlide.statLabel}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
                  <Link
                    href="/download"
                    className="inline-flex items-center justify-center w-full sm:w-auto h-auto min-h-10 py-2.5 px-4 rounded-full bg-white dark:bg-white/10 hover:bg-amber-50/90 dark:hover:bg-white/15 border border-slate-200 dark:border-white/15 hover:border-amber-300 text-slate-800 dark:text-white hover:text-amber-800 font-semibold text-xs sm:text-sm shadow-2xs hover:shadow-sm active:scale-95 transition-all whitespace-normal text-center cursor-pointer"
                  >
                    Download .PPTX
                  </Link>

                  <Link
                    href="/download"
                    className="inline-flex items-center justify-center gap-1.5 w-full sm:w-auto h-auto min-h-10 py-2.5 px-5 rounded-full bg-[#0a0f1d] hover:bg-slate-800 text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-lg hover:-translate-y-0.5 active:scale-95 transition-all whitespace-normal text-center cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    <span>Open in Google Slides</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Bottom Tabs Strip */}
            <div className="px-3.5 sm:px-6 py-3 bg-[#FBFBFC] border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 w-full sm:w-auto">
                {activeDeck.slides.map((slide, idx) => {
                  const isActive = currentSlideIndex === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrentSlideIndex(idx)}
                      className={cn(
                        'px-3 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold transition-all cursor-pointer whitespace-nowrap',
                        isActive
                          ? 'border border-orange-300 bg-[#FFF3E8] text-orange-950 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-900'
                      )}
                    >
                      {slide.tabTitle}
                    </button>
                  );
                })}
              </div>

              <span className="text-[11px] sm:text-xs text-slate-400 font-normal shrink-0">
                Click arrows or tabs to preview deck
              </span>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Simple 3-Step Workflow Section */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.12 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center relative"
      >
        <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-[#FFF0E6] border border-[#FFE0CC] text-[#FF6B00] text-xs font-bold uppercase tracking-wider mb-4 sm:mb-5 shadow-2xs">
          SIMPLE 3-STEP WORKFLOW
        </div>

        <h2 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl lg:text-[40px] font-black text-slate-900 tracking-tight leading-[1.15] mb-3 sm:mb-4">
          From Idea to Google Slides in{' '}
          <span className="text-[#FF6B00]">30</span>
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B00] via-[#FF5E62] to-[#E11D48]">
            Seconds
          </span>
        </h2>

        <p className="max-w-xl mx-auto text-slate-500 sm:text-slate-600 text-sm sm:text-base leading-relaxed mb-8 sm:mb-12 font-medium">
          No formatting headaches, no blank-slide anxiety. Just type what you need and export ready-to-present slides.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 lg:gap-8 max-w-6xl mx-auto text-left">
          {/* Step 1 */}
          <div className="group relative overflow-hidden bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm hover:-translate-y-1.5 hover:shadow-xl hover:border-amber-300 hover:shadow-amber-500/10 transition-all duration-300 ease-out">
            <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-amber-400 via-orange-500 to-yellow-500 opacity-75 group-hover:opacity-100 transition-opacity duration-300 overflow-hidden">
              <motion.div
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', repeatDelay: 0.6 }}
                className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/90 to-transparent"
              />
            </div>
            <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl bg-amber-400/20 opacity-30 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none" />
            <div className="relative z-10">
              <div className="w-10 h-10 rounded-xl border border-amber-300 bg-amber-50/70 flex items-center justify-center text-amber-700 font-bold text-sm mb-5 sm:mb-6 group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300 ease-out">
                01
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-slate-900 mb-2.5 sm:mb-3 tracking-tight group-hover:text-amber-600 transition-colors duration-300">
                Enter Topic or Paste Notes
              </h3>
              <p className="text-[13px] sm:text-sm text-slate-600 leading-relaxed font-normal">
                Type a one-line prompt, paste rough meeting bullet points, or choose from 50+ Indian &amp; global business deck structures.
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="group relative overflow-hidden bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm hover:-translate-y-1.5 hover:shadow-xl hover:border-pink-300 hover:shadow-pink-500/10 transition-all duration-300 ease-out">
            <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-pink-400 via-rose-500 to-fuchsia-500 opacity-75 group-hover:opacity-100 transition-opacity duration-300 overflow-hidden">
              <motion.div
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: 0.4, repeatDelay: 0.6 }}
                className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/90 to-transparent"
              />
            </div>
            <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl bg-pink-400/20 opacity-30 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none" />
            <div className="relative z-10">
              <div className="w-10 h-10 rounded-xl border border-pink-300 bg-pink-50/70 flex items-center justify-center text-pink-600 font-bold text-sm mb-5 sm:mb-6 group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300 ease-out">
                02
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-slate-900 mb-2.5 sm:mb-3 tracking-tight group-hover:text-pink-600 transition-colors duration-300">
                AI Writes &amp; Designs Slides
              </h3>
              <p className="text-[13px] sm:text-sm text-slate-600 leading-relaxed font-normal">
                DhandaGrow AI structures your narrative, writes persuasive slide copy, adds KPI callouts, and applies clean visual hierarchy automatically.
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="group relative overflow-hidden bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm hover:-translate-y-1.5 hover:shadow-xl hover:border-orange-300 hover:shadow-orange-500/10 transition-all duration-300 ease-out">
            <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-orange-400 via-amber-500 to-rose-500 opacity-75 group-hover:opacity-100 transition-opacity duration-300 overflow-hidden">
              <motion.div
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: 0.8, repeatDelay: 0.6 }}
                className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/90 to-transparent"
              />
            </div>
            <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl bg-orange-400/20 opacity-30 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none" />
            <div className="relative z-10">
              <div className="w-10 h-10 rounded-xl border border-amber-300 bg-amber-50/70 flex items-center justify-center text-amber-600 font-bold text-sm mb-5 sm:mb-6 group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300 ease-out">
                03
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-slate-900 mb-2.5 sm:mb-3 tracking-tight group-hover:text-orange-600 transition-colors duration-300">
                1-Click Export to Google PPT
              </h3>
              <p className="text-[13px] sm:text-sm text-slate-600 leading-relaxed font-normal">
                Open directly in <strong className="font-semibold text-slate-900">Google Slides</strong> or download as a standard <strong className="font-semibold text-slate-900">.PPTX</strong> file. Every text box, chart, and shape stays 100% editable.
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Why Create Presentations Section */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.12 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-12 sm:py-16 lg:py-20 bg-white border-y border-slate-100"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10 sm:mb-14">
            <h2 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl lg:text-[40px] font-black tracking-tight text-slate-900 mb-3 sm:mb-4 leading-tight">
              Why create presentations with
              <br className="hidden sm:inline" /> DhandaGrow Google PPT?
            </h2>
            <p className="text-slate-500 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed font-normal">
              Transform a single business idea or product description into fully formatted, persuasive slide decks ready to present or export.
            </p>
          </div>

          {/* Top Row: 4 Vertical Feature Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 max-w-6xl mx-auto mb-5 sm:mb-6">
            {/* Card 1: Google Slides Native */}
            <div className="group relative overflow-hidden bg-white rounded-3xl border border-amber-200/70 p-5 sm:p-7 shadow-sm hover:-translate-y-1.5 hover:shadow-xl hover:border-amber-400 hover:shadow-amber-500/10 transition-all duration-300 ease-out text-left flex flex-col justify-between">
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-amber-400 via-orange-500 to-yellow-500 opacity-75 group-hover:opacity-100 transition-opacity duration-300 overflow-hidden">
              <motion.div
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', repeatDelay: 0.6 }}
                className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/90 to-transparent"
              />
            </div>
              <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl bg-amber-400/20 opacity-30 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none" />
              <div className="relative z-10">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-500 mb-5 sm:mb-6 group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300 ease-out">
                  <Presentation className="w-5 h-5" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-2 tracking-tight group-hover:text-amber-600 transition-colors duration-300">
                  Google Slides Native
                </h3>
                <p className="text-[13px] sm:text-sm text-slate-500 leading-relaxed font-normal">
                  Export directly to your Google Drive as editable Google Slides or download as standard .pptx files in 1 click.
                </p>
              </div>
            </div>

            {/* Card 2: Automated Brand Kit */}
            <div className="group relative overflow-hidden bg-white rounded-3xl border border-orange-200/70 p-5 sm:p-7 shadow-sm hover:-translate-y-1.5 hover:shadow-xl hover:border-orange-400 hover:shadow-orange-500/10 transition-all duration-300 ease-out text-left flex flex-col justify-between">
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-orange-400 via-amber-500 to-rose-500 opacity-75 group-hover:opacity-100 transition-opacity duration-300 overflow-hidden">
              <motion.div
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: 0.8, repeatDelay: 0.6 }}
                className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/90 to-transparent"
              />
            </div>
              <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl bg-orange-400/20 opacity-30 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none" />
              <div className="relative z-10">
                <div className="w-10 h-10 rounded-2xl bg-orange-50 border border-orange-200/80 flex items-center justify-center text-orange-500 mb-5 sm:mb-6 group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300 ease-out">
                  <Palette className="w-5 h-5" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-2 tracking-tight group-hover:text-orange-600 transition-colors duration-300">
                  Automated Brand Kit
                </h3>
                <p className="text-[13px] sm:text-sm text-slate-500 leading-relaxed font-normal">
                  Applies your company&apos;s brand logo, colors, typography, and visual assets across every slide automatically.
                </p>
              </div>
            </div>

            {/* Card 3: Vernacular & Regional */}
            <div className="group relative overflow-hidden bg-white rounded-3xl border border-rose-200/70 p-5 sm:p-7 shadow-sm hover:-translate-y-1.5 hover:shadow-xl hover:border-rose-400 hover:shadow-rose-500/10 transition-all duration-300 ease-out text-left flex flex-col justify-between">
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-rose-400 via-pink-500 to-fuchsia-500 opacity-55 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl bg-rose-400/20 opacity-30 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none" />
              <div className="relative z-10">
                <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-200/80 flex items-center justify-center text-rose-500 mb-5 sm:mb-6 group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300 ease-out">
                  <Languages className="w-5 h-5" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-2 tracking-tight group-hover:text-rose-600 transition-colors duration-300">
                  Vernacular &amp; Regional
                </h3>
                <p className="text-[13px] sm:text-sm text-slate-500 leading-relaxed font-normal">
                  Generate presentations in English, Hindi, Hinglish, Marathi, Gujarati, Bengali, Tamil, and 8+ regional languages.
                </p>
              </div>
            </div>

            {/* Card 4: Instant Pitch Decks */}
            <div className="group relative overflow-hidden bg-white rounded-3xl border border-amber-200/70 p-5 sm:p-7 shadow-sm hover:-translate-y-1.5 hover:shadow-xl hover:border-amber-400 hover:shadow-amber-500/10 transition-all duration-300 ease-out text-left flex flex-col justify-between">
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-400 via-yellow-500 to-orange-500 opacity-55 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl bg-amber-400/20 opacity-30 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none" />
              <div className="relative z-10">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-500 mb-5 sm:mb-6 group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300 ease-out">
                  <Zap className="w-5 h-5" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-2 tracking-tight group-hover:text-amber-600 transition-colors duration-300">
                  Instant Pitch Decks
                </h3>
                <p className="text-[13px] sm:text-sm text-slate-500 leading-relaxed font-normal">
                  Pre-trained templates for investor decks, client proposals, product launches, and monthly business reviews.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Row: 3 Horizontal Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 max-w-6xl mx-auto">
            {/* Card 5: Smart Charts & Tables */}
            <div className="group relative overflow-hidden bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:-translate-y-1 hover:shadow-lg hover:border-amber-300 hover:shadow-amber-500/10 transition-all duration-300 ease-out flex items-start gap-3.5 text-left">
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-400 to-orange-500 opacity-50 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-500 shrink-0 mt-0.5 group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300 ease-out relative z-10">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div className="relative z-10">
                <h4 className="text-sm sm:text-base font-semibold text-slate-900 mb-1 group-hover:text-amber-600 transition-colors duration-300">
                  Smart Charts &amp; Tables
                </h4>
                <p className="text-xs sm:text-[13px] text-slate-500 leading-relaxed font-normal">
                  Turn raw numbers into clean comparison tables, growth timelines, and KPI cards.
                </p>
              </div>
            </div>

            {/* Card 6: AI Slide Rewriter & Expand */}
            <div className="group relative overflow-hidden bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:-translate-y-1 hover:shadow-lg hover:border-rose-300 hover:shadow-rose-500/10 transition-all duration-300 ease-out flex items-start gap-3.5 text-left">
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-rose-400 to-pink-500 opacity-50 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-200/80 flex items-center justify-center text-rose-500 shrink-0 mt-0.5 group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300 ease-out relative z-10">
                <Wand2 className="w-4 h-4" />
              </div>
              <div className="relative z-10">
                <h4 className="text-sm sm:text-base font-semibold text-slate-900 mb-1 group-hover:text-rose-600 transition-colors duration-300">
                  AI Slide Rewriter &amp; Expand
                </h4>
                <p className="text-xs sm:text-[13px] text-slate-500 leading-relaxed font-normal">
                  Shorten bulky paragraphs into crisp bullet points or regenerate any single slide.
                </p>
              </div>
            </div>

            {/* Card 7: Team Sharing & Co-Editing */}
            <div className="group relative overflow-hidden bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:-translate-y-1 hover:shadow-lg hover:border-amber-300 hover:shadow-amber-500/10 transition-all duration-300 ease-out flex items-start gap-3.5 text-left">
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-400 to-yellow-500 opacity-50 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-500 shrink-0 mt-0.5 group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300 ease-out relative z-10">
                <Users className="w-4 h-4" />
              </div>
              <div className="relative z-10">
                <h4 className="text-sm sm:text-base font-semibold text-slate-900 mb-1 group-hover:text-amber-600 transition-colors duration-300">
                  Team Sharing &amp; Co-Editing
                </h4>
                <p className="text-xs sm:text-[13px] text-slate-500 leading-relaxed font-normal">
                  Share Google Slides links directly with co-founders, clients, and sales teams.
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Ready-to-Use Decks Section */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.12 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="pt-10 sm:pt-14 pb-8 sm:pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-8 sm:mb-10">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-widest text-[#FF4D6D] mb-2 sm:mb-2.5">
              READY-TO-USE DECKS
            </div>
            <h2 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl lg:text-[40px] font-black tracking-tight text-slate-900 leading-tight">
              Built for Every Business Goal
            </h2>
          </div>

          {/* Filter Pills (wrap cleanly on mobile so pills never clip off screen) */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {[
              { id: 'all', label: 'All Decks' },
              { id: 'startup', label: 'Startup & Funding' },
              { id: 'sales', label: 'Sales & Marketing' },
              { id: 'reports', label: 'Reports & Education' }
            ].map((tab) => {
              const isActive = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedCategory(tab.id)}
                  className={cn(
                    'px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs font-bold transition-all cursor-pointer shadow-2xs whitespace-nowrap',
                    isActive
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 6 Decks Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
          {filteredTemplates.map((deck, idx) => (
            <motion.div
              key={deck.id}
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ duration: 0.45, delay: (idx % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -8, scale: 1.02, rotateX: 2, rotateY: -2 }}
              style={{ transformPerspective: 1000 }}
              className="relative overflow-hidden bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-4 sm:p-5 shadow-[0_10px_30px_rgba(0,0,0,0.03)] hover:shadow-[0_20px_45px_-10px_rgba(255,107,0,0.25)] hover:border-orange-300 transition-all flex flex-col justify-between text-left group"
            >
              {/* Border Glow on Hover */}
              <div className="pointer-events-none absolute inset-0 rounded-2xl sm:rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 ring-2 ring-inset ring-orange-400/50" />
              <div>
                {/* Visual Slide Banner */}
                <div
                  className={cn(
                    'h-36 sm:h-44 rounded-xl sm:rounded-2xl p-4 sm:p-5 text-white flex flex-col justify-between relative overflow-hidden mb-4 sm:mb-5 shadow-xs transition-transform duration-300 group-hover:scale-[1.01]',
                    deck.gradientClass
                  )}
                >
                  {/* Gradient Flow Shimmer */}
                  <motion.div
                    animate={{ x: ['-120%', '220%'] }}
                    transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1.5, delay: (idx % 3) * 0.4 }}
                    className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg]"
                  />
                  {/* Subtle decorative glow */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />

                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 relative z-10">
                    <span className="text-[10px] font-extrabold tracking-wider px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md bg-white/20 backdrop-blur-xs text-white uppercase">
                      {deck.slideCount}
                    </span>
                    <span
                      className={cn(
                        'text-[10px] font-extrabold tracking-wider px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-md uppercase backdrop-blur-xs',
                        deck.badgeRightClass || 'bg-white/20 text-white'
                      )}
                    >
                      {deck.badgeRight}
                    </span>
                  </div>

                  {/* Banner Title Block */}
                  <div className="relative z-10">
                    <div
                      className={cn(
                        'text-xs font-semibold mb-1',
                        deck.subtitleClass || 'text-white/80'
                      )}
                    >
                      {deck.categorySubtitle}
                    </div>
                    <div className="text-base sm:text-xl font-black text-white tracking-tight leading-snug">
                      {deck.bannerTitle}
                    </div>
                  </div>
                </div>

                {/* Card Title & Description */}
                <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-1.5 sm:mb-2 tracking-tight">
                  {deck.title}
                </h3>
                <p className="text-[13px] sm:text-sm text-slate-500 font-normal leading-relaxed mb-5 sm:mb-6">
                  {deck.description}
                </p>
              </div>

              {/* Bottom CTA Button */}
              <Link
                href="/download"
                className="w-full py-2.5 px-4 rounded-full border border-orange-200/90 hover:border-orange-400 bg-white hover:bg-orange-50/60 text-[#FF6B00] text-xs sm:text-[13px] font-bold flex items-center justify-center gap-1.5 transition-all text-center shadow-2xs group-hover:shadow-xs"
              >
                <span>Use This Template</span>
                <span className="text-sm font-semibold transition-transform group-hover:translate-x-1">→</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Comparison Section */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.12 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="pt-8 sm:pt-12 pb-8 sm:pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative"
      >
        {/* Pill Badge */}
        <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-[#FFF0E6] border border-[#FFE0CC] text-[#FF6B00] text-xs font-bold uppercase tracking-wider mb-4 shadow-2xs">
          SAVE 95% PRESENTATION TIME
        </div>

        {/* Heading */}
        <h2 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl lg:text-[40px] font-black text-slate-900 tracking-tight leading-tight mb-6 sm:mb-8 px-1">
          Manual Slide Making vs.{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B00] via-[#FF5E62] to-[#FF8C00]">
            DhandaGrow AI
          </span>
        </h2>

        {/* Comparison Cards (Mobile) & Comparison Table (Tablet/Desktop) */}
        <div className="max-w-4xl mx-auto text-left">
          {/* Mobile Stacked Cards (no hidden columns on 320px-767px) */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {comparisonRows.map((row) => (
              <div
                key={row.feature}
                className="bg-white rounded-2xl border border-orange-200/80 p-4 shadow-[0_8px_24px_rgba(255,107,0,0.04)]"
              >
                <div className="text-[13px] font-extrabold text-slate-900 mb-3">
                  {row.feature}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Manual Slides
                    </div>
                    <div className="text-xs font-medium text-slate-600 leading-snug">
                      {row.manual}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#FFF6EE] border border-orange-200/70 p-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#FF6B00] mb-1">
                      DhandaGrow AI
                    </div>
                    <div
                      className={cn(
                        'text-xs font-bold leading-snug inline-flex items-center gap-1',
                        row.highlightAi ? 'text-emerald-600' : 'text-slate-900'
                      )}
                    >
                      <span>{row.ai}</span>
                      {row.showZap && (
                        <Zap className="w-3 h-3 text-amber-500 fill-amber-500 shrink-0" />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Comparison Table */}
          <div className="hidden md:block bg-white rounded-3xl border border-orange-200/80 shadow-[0_15px_40px_rgba(255,107,0,0.05)] overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-[#FFFDFB]/60">
                  <th className="py-4.5 px-8 text-sm font-extrabold text-slate-900 w-[30%]">
                    Feature
                  </th>
                  <th className="py-4.5 px-8 text-sm font-extrabold text-slate-600 w-[35%]">
                    Manual Google Slides
                  </th>
                  <th className="py-4.5 px-8 text-sm font-extrabold text-[#FF6B00] w-[35%]">
                    DhandaGrow Google PPT AI
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {comparisonRows.map((row) => (
                  <tr key={row.feature} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4.5 px-8 font-bold text-slate-900">
                      {row.feature}
                    </td>
                    <td className="py-4.5 px-8 text-slate-500 font-medium">
                      {row.manual}
                    </td>
                    <td
                      className={cn(
                        'py-4.5 px-8 font-bold',
                        row.highlightAi ? 'text-emerald-600' : 'text-slate-900'
                      )}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <span>{row.ai}</span>
                        {row.showZap && (
                          <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
                        )}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.section>

      {/* Frequently Asked Questions Section */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.12 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="pt-8 sm:pt-12 pb-8 sm:pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative"
      >
        <h2 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl lg:text-[40px] font-black text-slate-900 tracking-tight leading-tight mb-2.5 sm:mb-3">
          Frequently Asked Questions
        </h2>
        <p className="text-slate-500 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed font-normal mb-6 sm:mb-8 px-1">
          Everything you need to know about generating and exporting Google Slides with DhandaGrow AI.
        </p>

        <div className="max-w-3xl mx-auto space-y-3 text-left">
          {faqs.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div
                key={index}
                className={cn(
                  'bg-white rounded-xl sm:rounded-2xl border transition-all overflow-hidden shadow-2xs',
                  isOpen
                    ? 'border-orange-300 ring-2 ring-orange-200/40 shadow-xs'
                    : 'border-slate-200/90 hover:border-orange-200/90'
                )}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                  className="w-full py-3.5 sm:py-4.5 px-4 sm:px-6 flex items-center justify-between gap-3 sm:gap-4 text-left cursor-pointer transition-colors"
                >
                  <span className="text-[13px] sm:text-sm font-bold text-slate-900 leading-snug">
                    {faq.question}
                  </span>
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-[#FF6B00] shrink-0 font-bold">
                    {isOpen ? (
                      <Minus className="w-4 h-4 stroke-[2.5]" />
                    ) : (
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-6 pb-4 sm:pb-5 pt-1 text-[13px] sm:text-sm text-slate-600 font-normal leading-relaxed border-t border-slate-100">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </motion.section>

      {/* Bottom Final CTA Section */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.12 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-12 sm:py-16 lg:py-20 bg-[#FFF4E8] text-center border-t border-orange-100/80 relative overflow-hidden"
      >
        {/* Soft Background Blur Orbs */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-orange-300/15 blur-[90px] rounded-full pointer-events-none -z-10" />

        <div className="max-w-3xl mx-auto px-4 sm:px-6 relative z-10">
          {/* Centered Top Icon Squircle */}
          <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-2xl bg-white border border-orange-200/90 shadow-sm flex items-center justify-center text-[#FF6B00] mb-5 sm:mb-6 mx-auto">
            <Presentation className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
          </div>

          {/* Heading */}
          <h2 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl lg:text-[40px] font-black tracking-tight text-slate-900 leading-[1.18] mb-3 sm:mb-4 px-1">
            Build your next presentation in under
            <br className="hidden sm:inline" /> 60 seconds.
          </h2>

          {/* Subtitle */}
          <p className="text-slate-600 font-medium text-sm sm:text-base max-w-xl mx-auto leading-relaxed mb-7 sm:mb-9 px-1">
            Say goodbye to blank slide anxiety. Let AI write, design, and structure your Google PPT decks today.
          </p>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto max-w-sm sm:max-w-none mx-auto">
            <Link
              href="/download"
              className="inline-flex items-center justify-center w-full sm:w-auto h-auto min-h-12 py-3 px-6 sm:px-8 text-sm sm:text-base rounded-full bg-gradient-to-r from-[#FF6B00] via-[#FF5E62] to-[#E11D48] text-white font-bold shadow-[0_10px_25px_-5px_rgba(255,107,0,0.45)] hover:shadow-[0_12px_28px_-5px_rgba(255,107,0,0.55)] hover:opacity-95 hover:-translate-y-0.5 active:scale-95 transition-all whitespace-normal text-center cursor-pointer"
            >
              Start Creating Free
            </Link>

            <Link
              href="/"
              className="inline-flex items-center justify-center w-full sm:w-auto h-auto min-h-12 py-3 px-6 sm:px-8 text-sm sm:text-base rounded-full bg-white border border-slate-200/90 hover:bg-amber-50/90 hover:border-amber-300 text-slate-800 hover:text-amber-800 font-semibold shadow-2xs hover:shadow-md hover:-translate-y-0.5 active:scale-95 transition-all whitespace-normal text-center cursor-pointer"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </motion.section>

      <Footer />
    </main>
  );
}
