'use client';

import React, { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import Link from 'next/link';
import {
  Search, Rocket, Sparkles, Share2, MessageCircle, BarChart3, CreditCard,
  Globe, ShieldCheck, ChevronDown, ArrowRight, Bot, MessageSquare,
  Mail, HelpCircle, Activity, CheckCircle2, FileText, Command, X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';

const categories = [
  {
    title: "Getting Started",
    icon: Rocket,
    desc: "Learn how to create your account, set up your business and get started.",
    color: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-50 dark:bg-blue-400/10",
    borderColor: "group-hover:border-blue-300 dark:group-hover:border-blue-400/30",
    links: ["Create your account", "Business setup", "Brand setup", "First AI creation"]
  },
  {
    title: "AI Features",
    icon: Sparkles,
    desc: "Learn how to use DhandaGrow's AI-powered tools.",
    color: "text-purple-600 dark:text-purple-400",
    bgColor: "bg-purple-50 dark:bg-purple-400/10",
    borderColor: "group-hover:border-purple-300 dark:group-hover:border-purple-400/30",
    links: ["AI Post Maker", "AI Reel Maker", "AI Photoshoot", "AI Avatar", "AI Website Builder"]
  },
  {
    title: "Social Media",
    icon: Share2,
    desc: "Connect and manage your social media presence.",
    color: "text-pink-600 dark:text-pink-400",
    bgColor: "bg-pink-50 dark:bg-pink-400/10",
    borderColor: "group-hover:border-pink-300 dark:group-hover:border-pink-400/30",
    links: ["Instagram connection", "Instagram Autopilot", "Instagram DM AI", "Social Media Calendar", "Publishing"]
  },
  {
    title: "Social AI",
    icon: MessageCircle,
    desc: "Set up AI-powered customer conversations on Social Media.",
    color: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-50 dark:bg-emerald-400/10",
    borderColor: "group-hover:border-emerald-300 dark:group-hover:border-emerald-400/30",
    links: ["Connect Social", "Product catalogue", "Automated replies", "Customer questions", "Social campaigns"]
  },
  {
    title: "Business & Analytics",
    icon: BarChart3,
    desc: "Understand your marketing performance and business growth.",
    color: "text-orange-600 dark:text-orange-400",
    bgColor: "bg-orange-50 dark:bg-orange-400/10",
    borderColor: "group-hover:border-orange-300 dark:group-hover:border-orange-400/30",
    links: ["Analytics dashboard", "Marketing score", "Leads", "Campaign performance", "Reports"]
  },
  {
    title: "Account & Billing",
    icon: CreditCard,
    desc: "Manage your account, subscription and AI credits.",
    color: "text-indigo-600 dark:text-indigo-400",
    bgColor: "bg-indigo-50 dark:bg-indigo-400/10",
    borderColor: "group-hover:border-indigo-300 dark:group-hover:border-indigo-400/30",
    links: ["Account settings", "Subscription", "AI credits", "Payments", "Invoices"]
  },
  {
    title: "Website Builder",
    icon: Globe,
    desc: "Create and manage your AI-powered business website.",
    color: "text-cyan-600 dark:text-cyan-400",
    bgColor: "bg-cyan-50 dark:bg-cyan-400/10",
    borderColor: "group-hover:border-cyan-300 dark:group-hover:border-cyan-400/30",
    links: ["Create website", "Edit website", "Domain", "Website settings", "Publish website"]
  },
  {
    title: "Security & Privacy",
    icon: ShieldCheck,
    desc: "Learn how we protect your account and information.",
    color: "text-slate-600 dark:text-slate-400",
    bgColor: "bg-slate-100 dark:bg-slate-400/10",
    borderColor: "group-hover:border-slate-300 dark:group-hover:border-slate-400/30",
    links: ["Account security", "Privacy", "Data", "Cookies", "Security practices"]
  }
];

const popularGuides = [
  {
    title: "Create your first AI post",
    icon: Sparkles,
    desc: "A step-by-step guide to generating your first AI social media post.",
    href: "/features/ai-post-maker",
    steps: [
      "Open AI Post Maker from your dashboard sidebar.",
      "Enter your topic, offer, or product details in simple Hinglish or English.",
      "Select your preferred style, aspect ratio, and brand tone.",
      "Click Generate to get ready-to-post visuals, caption, and hashtags, then publish or schedule."
    ]
  },
  {
    title: "Generate your first AI reel",
    icon: Share2,
    desc: "Learn how to turn text into highly engaging Instagram Reels instantly.",
    href: "/features/ai-reel-maker",
    steps: [
      "Go to Image and Reel Generation > Create Reel in the sidebar.",
      "Choose your product or type a short script/idea for your reel.",
      "Pick a voiceover style, language, and visual theme (like Festival Special or Product Showcase).",
      "Click Generate Reel, preview the scenes, and export or publish directly to Instagram."
    ]
  },
  {
    title: "Set up your business profile",
    icon: Rocket,
    desc: "Complete your brand profile so AI understands your tone and style.",
    href: "/onboarding",
    steps: [
      "Open Onboarding or Brand Kit (/brand) from your dashboard.",
      "Add your business name, industry category, city, and target audience.",
      "Upload your logo, brand colors, and sample product photos.",
      "Save your Brand Kit — all future AI posts, reels, and ads will automatically match your brand identity."
    ]
  },
  {
    title: "Connect Instagram",
    icon: MessageSquare,
    desc: "Link your Instagram account to enable Autopilot and DM AI features.",
    href: "/social-platforms/instagram",
    steps: [
      "Ensure your Instagram account is switched to a Business or Creator account and linked to a Facebook Page.",
      "Go to Social Platforms > Instagram in your dashboard sidebar.",
      "Click Connect Instagram and approve the required publishing & insights permissions.",
      "Once connected, you can publish AI posts and reels directly with 1 click."
    ]
  },
  {
    title: "Connect Social",
    icon: MessageCircle,
    desc: "Start automating your Social business conversations in 5 minutes.",
    href: "/social-platforms",
    steps: [
      "Navigate to Social Platforms > Overview in your dashboard.",
      "Select the platform you want to connect (Instagram, Facebook, or LinkedIn).",
      "Authorize your page or account via the secure sign-in popup.",
      "Use AI Calendar to schedule and automate posts across all connected channels."
    ]
  },
  {
    title: "Create your first campaign",
    icon: BarChart3,
    desc: "Launch an AI-generated ad campaign and track your leads effortlessly.",
    href: "/features/ai-ads",
    steps: [
      "Open Campaigns (/campaigns) from your dashboard.",
      "Define your campaign objective, target city/audience, and promotional offer.",
      "Let UNI AI generate a complete multi-day strategy with posts, reels, and ad copies.",
      "Review the assets, launch your campaign, and monitor performance inside Analytics."
    ]
  }
];

const faqs = [
  { q: "What is DhandaGrow?", a: "DhandaGrow is an all-in-one AI platform designed to help businesses create content, manage social media, and accelerate growth using advanced artificial intelligence." },
  { q: "How do I create my first AI post?", a: "Navigate to the AI Post Maker from your dashboard, describe what you want to post about, and let UNI AI generate the image, caption, and hashtags for you." },
  { q: "How do AI credits work?", a: "Each AI generation (post, reel, photoshoot) consumes credits. Your monthly subscription includes a set number of credits which reset every billing cycle." },
  { q: "How can I connect Instagram?", a: "Go to Settings > Integrations and click 'Connect Instagram'. You will be redirected to securely authenticate with your Facebook/Instagram account." },
  { q: "How can I connect Social?", a: "In the Social AI tab, scan the provided QR code with your Social Business app to link your account to our AI responders." },
  { q: "Can I cancel my subscription?", a: "Yes, you can cancel or downgrade your subscription at any time from the Account & Billing settings page." },
  { q: "How do I create an AI Reel?", a: "Open the AI Reel Maker, select your product or enter a script prompt, choose a voiceover style, and hit generate." },
  { q: "How do I contact support?", a: "You can use the Live Chat widget in the bottom right corner of your dashboard, or email us directly at support@dhandagrow.ai." }
];

const HELP_LINK_ROUTES: Record<string, string> = {

  // Getting Started
  "Create your account": "/signup",
  "Business setup": "/onboarding",
  "Brand setup": "/brand",
  "First AI creation": "/features/ai-post-maker",

  // AI Features
  "AI Post Maker": "/features/ai-post-maker",
  "AI Reel Maker": "/features/ai-reel-maker",
  "AI Photoshoot": "/features/ai-photoshoot",
  "AI Avatar": "/features/ai-avatar",
  "AI Website Builder": "/features/website-builder",
  "Instagram connection": "/features/instagram-dm",

  // Social Media 
  "Instagram Autopilot": "/features/marketing-agent",
  "Instagram DM AI": "/features/instagram-dm",
  "Social Media Calendar": "/features/social-calendar",
  "Publishing": "/social-platforms",

  // Social AI 
  "Connect Social": "/social-platforms",
  "Product catalogue": "/features/catalogue",
  "Automated replies": "/features/review-manager",
  "Customer questions": "/features/crm",
  "Social campaigns": "/features/ai-ads",

  // Business & Analytics
  "Analytics dashboard": "/features/analytics",
  "Marketing score": "/analytics",
  "Leads": "/features/crm",
  "Campaign performance": "/campaigns",
  "Reports": "/subscription/transactions",

  // Account & Billing
  "Account settings": "/settings",
  "Subscription": "/pricing",
  "AI credits": "/subscription/credits",
  "Payments": "/subscription",
  "Invoices": "/subscription/transactions",

  // Website Builder 
  "Create website": "/features/website-builder",
  "Edit website": "/website-builder",
  "Domain": "/website-builder",
  "Website settings": "/website-builder",
  "Publish website": "/website-builder",

  // Security & Privacy
  "Account security": "/settings",
  "Privacy": "/legal/privacy-policy",
  "Data": "/legal/privacy-policy",
  "Cookies": "/legal/cookie-policy",
  "Security practices": "/legal/terms-of-service"
};

export default function HelpCenterPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [selectedGuide, setSelectedGuide] = useState<(typeof popularGuides)[number] | null>(null);
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleAskUniAi = async (customQuestion?: string) => {
    const queryText = (customQuestion ?? aiQuestion).trim();
    if (!queryText || aiLoading) return;

    if (customQuestion) setAiQuestion(customQuestion);
    setAiLoading(true);
    setAiError(null);

    try {
      const res = await api.post("/api/v1/support/ask-ai", { question: queryText });
      if (res.data?.success && res.data?.answer) {
        setAiAnswer(res.data.answer);
      } else {
        setAiError("Could not get a response. Please try again.");
      }
    } catch (err: any) {
      const msg = err?.response?.data?.detail || "Something went wrong. Please try again.";
      setAiError(typeof msg === "string" ? msg : "Request failed.");
    } finally {
      setAiLoading(false);
    }
  };

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const query = searchQuery.trim().toLowerCase();

  const filteredCategories = categories.filter(
    (cat) =>
      !query ||
      cat.title.toLowerCase().includes(query) ||
      cat.desc.toLowerCase().includes(query) ||
      cat.links.some((l) => l.toLowerCase().includes(query))
  );

  const filteredFaqs = faqs.filter(
    (faq) =>
      !query ||
      faq.q.toLowerCase().includes(query) ||
      faq.a.toLowerCase().includes(query)
  );

  const filteredGuides = popularGuides.filter(
    (guide) =>
      !query ||
      guide.title.toLowerCase().includes(query) ||
      guide.desc.toLowerCase().includes(query)
  );

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50 dark:bg-none dark:bg-[#05050A] text-slate-700 dark:text-slate-300 selection:bg-purple-500/20 dark:selection:bg-purple-500/30 selection:text-slate-900 dark:selection:text-white overflow-x-hidden">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-24 pb-14 sm:pt-32 sm:pb-20 md:pt-36 md:pb-24 relative overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute top-0 right-1/4 w-[300px] sm:w-[600px] h-[300px] sm:h-[600px] bg-blue-200/45 dark:bg-blue-600/20 blur-[120px] sm:blur-[150px] rounded-full dark:mix-blend-screen animate-pulse" style={{ animationDuration: '4s' }} />
          <div className="absolute top-20 left-1/4 w-[250px] sm:w-[500px] h-[250px] sm:h-[500px] bg-purple-200/45 dark:bg-purple-600/20 blur-[120px] sm:blur-[150px] rounded-full dark:mix-blend-screen animate-pulse" style={{ animationDuration: '6s' }} />
          <div className="hidden dark:block absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/70 to-white dark:via-[#05050A]/80 dark:to-[#05050A]"></div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-white/90 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white font-medium text-xs sm:text-sm mb-5 sm:mb-6 backdrop-blur-md shadow-sm dark:shadow-[0_0_20px_rgba(255,255,255,0.05)]">
            <HelpCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" /> DhandaGrow Help Center
          </div>
          <h1 className="text-3xl sm:text-5xl md:text-7xl font-bold text-slate-900 dark:text-white mb-4 sm:mb-6 tracking-tight">
            How can we help you?
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto font-medium leading-relaxed mb-8 sm:mb-12">
            Find answers, explore guides and get the most out of DhandaGrow AI.
          </p>

          {/* Search Box */}
          <div className="relative max-w-3xl mx-auto group">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur opacity-15 group-hover:opacity-25 dark:opacity-20 dark:group-hover:opacity-40 transition duration-500"></div>
            <div className="relative flex items-center bg-white dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 rounded-2xl p-1.5 sm:p-2 backdrop-blur-xl shadow-lg shadow-slate-200/60 dark:shadow-none transition-all duration-300 dark:focus-within:bg-white/[0.05] focus-within:border-purple-500/60">
              <div className="pl-2.5 sm:pl-4 pr-2">
                <Search className="w-5 h-5 sm:w-6 sm:h-6 text-slate-400 group-focus-within:text-purple-600 dark:group-focus-within:text-purple-400 transition-colors" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for answers, guides and features..."
                className="w-full h-11 sm:h-14 bg-transparent border-0 text-slate-900 dark:text-white text-sm sm:text-lg placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-0 outline-none"
              />
              <div className="pr-4 hidden sm:flex items-center gap-1 opacity-60">
                <kbd className="w-6 h-6 rounded bg-slate-100 dark:bg-white/10 flex items-center justify-center font-sans text-xs border border-slate-200 dark:border-white/10 text-slate-600 dark:text-white">⌘</kbd>
                <kbd className="w-6 h-6 rounded bg-slate-100 dark:bg-white/10 flex items-center justify-center font-sans text-xs border border-slate-200 dark:border-white/10 text-slate-600 dark:text-white">K</kbd>
              </div>
            </div>
          </div>

          {/* Popular Searches */}
          <div className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            <span className="text-xs sm:text-sm font-medium text-slate-500 w-full sm:w-auto sm:mr-2">Popular searches:</span>
            {["AI Post Maker", "AI Reel Maker", "AI Photoshoot", "Social AI", "Billing", "Account"].map((tag) => (
              <button
                key={tag}
                onClick={() => setSearchQuery(tag)}
                className="px-3 py-1 sm:px-4 sm:py-1.5 rounded-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 hover:border-slate-300 dark:hover:border-white/20 shadow-2xs dark:shadow-none transition-all cursor-pointer"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12 sm:py-16 md:py-20 relative z-10 border-t border-slate-200/80 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tracking-tight mb-3 sm:mb-4">Explore Help Topics</h2>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 font-medium">Everything you need to get started and grow with DhandaGrow.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredCategories.map((cat, idx) => (
              <div
                key={idx}
                className={cn(
                  "group bg-white dark:bg-white/[0.02] border border-slate-200/90 dark:border-white/5 rounded-2xl sm:rounded-[24px] p-5 sm:p-6 backdrop-blur-sm transition-all duration-500 shadow-sm",
                  "hover:shadow-lg hover:shadow-slate-200/60 dark:hover:bg-white/[0.04] dark:hover:shadow-[0_0_30px_rgba(0,0,0,0.5)] flex flex-col h-full",
                  cat.borderColor
                )}
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-500 group-hover:scale-110", cat.bgColor)}>
                    <cat.icon className={cn("w-6 h-6", cat.color)} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">{cat.title}</h3>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed flex-grow">{cat.desc}</p>

                <ul className="space-y-3 mt-auto">
                  {cat.links.map((link, linkIdx) => (
                    <li key={linkIdx}>
                      <Link href={HELP_LINK_ROUTES[link] || "#faqs"} className="flex items-center text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white group/link transition-colors">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-600 group-hover/link:bg-purple-600 dark:group-hover/link:bg-white mr-3 transition-colors" />
                        {link}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Guides */}
      <section className="py-12 sm:py-16 md:py-20 relative z-10 border-t border-slate-200/80 dark:border-white/5 bg-slate-50/70 dark:bg-white/[0.01]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">Popular Guides</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredGuides.map((guide, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedGuide(guide)}
                className="text-left group flex gap-4 sm:gap-5 bg-white dark:bg-white/[0.02] border border-slate-200/90 dark:border-white/5 rounded-2xl sm:rounded-[20px] p-4 sm:p-6 backdrop-blur-sm shadow-sm hover:shadow-md hover:border-indigo-200 dark:hover:bg-white/[0.04] dark:hover:border-white/10 transition-all duration-300 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-500/20 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  <guide.icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{guide.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 line-clamp-2">{guide.desc}</p>
                  <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 opacity-90 group-hover:opacity-100 transition-opacity">
                    Read Guide <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Ask UNI AI & Contact */}
      <section className="py-12 sm:py-16 md:py-20 relative z-10 border-t border-slate-200/80 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Ask UNI AI */}
          <div className="lg:col-span-7 relative rounded-2xl sm:rounded-[32px] overflow-hidden bg-gradient-to-br from-purple-50 via-white to-blue-50 dark:from-[#130927] dark:via-[#110d29] dark:to-[#0a1930] border border-purple-200/80 dark:border-white/10 p-5 sm:p-8 md:p-12 shadow-lg shadow-purple-100/50 dark:shadow-none">
            <div className="absolute top-0 right-0 w-48 sm:w-64 h-48 sm:h-64 bg-purple-400/15 dark:bg-purple-500/20 blur-[100px] rounded-full pointer-events-none" />
            <div className="relative z-10">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white mb-6 sm:mb-8 shadow-lg shadow-purple-500/25">
                <Bot className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-3 sm:mb-4 tracking-tight">Ask UNI AI</h2>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 font-medium mb-6 sm:mb-8">
                Can&apos;t find what you&apos;re looking for? Ask our AI assistant and get help instantly.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-6">
                <input
                  type="text"
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAskUniAi();
                    }
                  }}
                  placeholder="Ask anything about DhandaGrow..."
                  className="w-full sm:flex-1 h-12 sm:h-14 min-h-[48px] bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 sm:px-5 text-sm sm:text-base text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/50 transition-all"
                />
                <Button
                  type="button"
                  onClick={() => handleAskUniAi()}
                  disabled={aiLoading || !aiQuestion.trim()}
                  className="w-full sm:w-auto h-12 sm:h-14 px-6 sm:px-8 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold transition-all shadow-[0_0_20px_rgba(147,51,234,0.3)]"
                >
                  {aiLoading ? "Thinking..." : "Ask UNI AI"} <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>

              {(aiAnswer || aiError) && (
                <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-black/40 border border-purple-500/30 text-left">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                      <Bot className="w-3.5 h-3.5" /> UNI AI Answer
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAiAnswer(null);
                        setAiError(null);
                      }}
                      className="text-xs text-slate-400 hover:text-white cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                  {aiError ? (
                    <p className="text-sm text-rose-400">{aiError}</p>
                  ) : (
                    <p className="text-sm sm:text-base text-slate-200 whitespace-pre-line leading-relaxed">
                      {aiAnswer}
                    </p>
                  )}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <span className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 w-full sm:w-auto sm:mr-2 py-1">Example questions:</span>
                {["How do I create a Reel?", "How do I connect Instagram?", "How do AI credits work?"].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleAskUniAi(q)}
                    className="text-xs sm:text-sm text-purple-700 dark:text-purple-300 bg-purple-100/80 dark:bg-purple-500/15 hover:bg-purple-200/80 dark:hover:bg-purple-500/25 border border-purple-200/60 dark:border-purple-400/20 px-3 py-1 rounded-full transition-colors font-medium text-left cursor-pointer"
                  >
                    &quot;{q}&quot;
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Contact Support */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div className="mb-6 sm:mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-3 sm:mb-4 tracking-tight">Still need help?</h2>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 font-medium">Our support team is here to help you.</p>
            </div>

            <div className="space-y-4">
              <div className="bg-white dark:bg-white/[0.02] border border-slate-200/90 dark:border-white/5 rounded-2xl sm:rounded-[20px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 shadow-sm hover:border-slate-300 dark:hover:border-white/10 dark:hover:bg-white/[0.04] transition-all group">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 dark:text-white mb-1">Live Chat</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Chat with our support team.</p>
                  </div>
                </div>
                <Button variant="outline" className="w-full sm:w-auto shrink-0 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white rounded-lg">
                  Start Chat
                </Button>
              </div>

              <div className="bg-white dark:bg-white/[0.02] border border-slate-200/90 dark:border-white/5 rounded-2xl sm:rounded-[20px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 shadow-sm hover:border-slate-300 dark:hover:border-white/10 dark:hover:bg-white/[0.04] transition-all group">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-pink-50 dark:bg-pink-500/10 flex items-center justify-center text-pink-600 dark:text-pink-400 shrink-0">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 dark:text-white mb-1">Email Support</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Send us your question.</p>
                  </div>
                </div>
                <Button variant="outline" asChild className="w-full sm:w-auto shrink-0 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white rounded-lg">
                  <Link href="/contact">Contact Support</Link>
                </Button>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* FAQ & System Status */}
      <section id="faqs" className="py-12 sm:py-16 md:py-24 relative z-10 border-t border-slate-200/80 dark:border-white/5 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12">

          {/* FAQs */}
          <div className="lg:col-span-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight mb-6 sm:mb-8">Frequently Asked Questions</h2>
            <div className="space-y-3 sm:space-y-4">
              {filteredFaqs.map((faq, idx) => (
                <div
                  key={idx}
                  className={cn(
                    "bg-white dark:bg-white/[0.02] border rounded-2xl sm:rounded-[20px] overflow-hidden transition-all duration-300 shadow-sm",
                    openFaq === idx ? "border-purple-300 dark:border-white/20 bg-purple-50/30 dark:bg-white/[0.04]" : "border-slate-200/90 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10"
                  )}
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full flex items-center justify-between p-4 sm:p-6 text-left focus:outline-none cursor-pointer"
                  >
                    <span className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">{faq.q}</span>
                    <ChevronDown className={cn("w-5 h-5 text-slate-500 dark:text-slate-400 transition-transform duration-300 shrink-0 ml-4", openFaq === idx ? "rotate-180" : "")} />
                  </button>
                  <div
                    className={cn(
                      "transition-all duration-300 ease-in-out px-4 sm:px-6",
                      openFaq === idx ? "max-h-[500px] pb-4 sm:pb-6 opacity-100" : "max-h-0 opacity-0"
                    )}
                  >
                    <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed font-medium pt-2 border-t border-slate-100 dark:border-white/5">
                      {faq.a}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* System Status */}
          <div className="lg:col-span-4">
            <div className="bg-white dark:bg-white/[0.02] border border-slate-200/90 dark:border-white/5 rounded-2xl sm:rounded-[24px] p-5 sm:p-8 lg:sticky lg:top-24 shadow-sm">
              <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100 dark:border-white/5">
                <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                  <Activity className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-lg">System Status</h3>
                  <div className="flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400 mt-1">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    All systems operational
                  </div>
                </div>
              </div>

              <ul className="space-y-4">
                {[
                  "AI Services",
                  "Image Generation",
                  "Video Generation",
                  "Social Integrations",
                  "Dashboard"
                ].map((sys) => (
                  <li key={sys} className="flex items-center justify-between text-sm font-medium">
                    <span className="text-slate-700 dark:text-slate-300">{sys}</span>
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  </li>
                ))}
              </ul>

              <div className="mt-8 pt-6 border-t border-slate-100 dark:border-white/5 text-center">
                <Link href="#" className="text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors flex items-center justify-center gap-1">
                  View Detailed Status <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

        </div>
      </section>

      {selectedGuide && (
        <div
          onClick={() => setSelectedGuide(null)}
          className="fixed inset-0 z-50 bg-black/50 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#0d0d16] border border-slate-200 dark:border-white/10 rounded-2xl sm:rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative text-slate-700 dark:text-slate-200"
          >
            <button
              type="button"
              onClick={() => setSelectedGuide(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                <selectedGuide.icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">{selectedGuide.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Step-by-Step Guide</p>
              </div>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-400 mb-5">{selectedGuide.desc}</p>

            <ol className="space-y-3 mb-6">
              {selectedGuide.steps.map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/5 rounded-xl p-3">
                  <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            <div className="flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelectedGuide(null)}
                className="border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300"
              >
                Close
              </Button>
              <Button asChild className="bg-indigo-600 hover:bg-indigo-500 text-white">
                <Link href={selectedGuide.href}>
                  Open Feature <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </main>
  );
}