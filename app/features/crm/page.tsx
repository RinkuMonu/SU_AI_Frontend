'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { FeatureExpansionSections } from '@/components/FeatureExpansionSections';
import { FeatureShowcaseSection } from '@/components/FeatureShowcaseSection';
import {
  Users,
  Filter,
  Plus,
  MessageCircle,
  Phone,
  Mail,
  MoreHorizontal,
  Inbox,
  Zap,
  Clock,
  UserCheck,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  DollarSign,
  Bot,
  ShieldCheck,
  Flame,
  RefreshCw,
  Send,
  Check,
  ChevronRight,
  BarChart3,
  Star,
  Layers,
  Calendar,
  Smartphone,
  QrCode,
  Search,
  MessageSquare,
  AlertCircle,
  ShoppingBag,
  Eye,
  Copy,
  ArrowUpRight,
  X,
  SlidersHorizontal,
  ChevronDown,
  Globe
} from 'lucide-react';

// Custom Crisp Social Icons
const YouTubeIcon = ({ className = "w-3.5 h-3.5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
  </svg>
);

const FacebookIcon = ({ className = "w-3.5 h-3.5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
);

const LinkedInIcon = ({ className = "w-3.5 h-3.5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8m1.39 9.74v-8.37H5.07v8.37z"/>
  </svg>
);

const TwitterXIcon = ({ className = "w-3 h-3" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

interface Lead {
  id: string;
  name: string;
  city: string;
  channel: 'social' | 'instagram' | 'youtube' | 'facebook' | 'linkedin' | 'twitter' | 'website';
  channelHandle: string;
  inquiry: string;
  category: string;
  dealValue: number;
  aiScore: number;
  aiTag: string;
  aiTagColor: string;
  aiSummary: string;
  chatSnippet: {
    sender: 'customer' | 'ai' | 'team';
    text: string;
    time: string;
  }[];
  suggestedReply: string;
  stage: 'new' | 'qualifying' | 'contacted' | 'won';
  timeAgo: string;
  avatarBg: string;
  avatarText: string;
}

const INITIAL_LEADS: Lead[] = [
  {
    id: 'lead-1',
    name: 'Vikram Singh',
    city: 'Jaipur, Rajasthan',
    channel: 'social',
    channelHandle: '+91 98290-34120',
    inquiry: 'Namaste! Banarasi bridal lehenga ka catalogue bhej dijiye. Friday tak delivery ho sakti hai kya Jaipur me?',
    category: 'Bridal & Ethnic Wear',
    dealValue: 24500,
    aiScore: 96,
    aiTag: '🔥 Urgent Buyer',
    aiTagColor: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    aiSummary: 'Customer has immediate purchasing intent for Banarasi bridal lehenga before Friday in Jaipur. High willingness to pay advance via UPI.',
    chatSnippet: [
      { sender: 'customer', text: 'Namaste! Banarasi bridal lehenga ka catalogue bhej dijiye. Friday tak delivery ho sakti hai kya Jaipur me?', time: '11:15 AM' },
      { sender: 'ai', text: 'Namaste Vikram ji! 🙏 Ji bilkul, Jaipur me same-day and 24-hr express delivery available hai. Ye raha hamara latest Banarasi Bridal Catalogue with prices.', time: '11:15 AM' },
      { sender: 'customer', text: 'Great! Red and gold maroon piece bohot pasand aya. Size 38 available hai?', time: '11:18 AM' }
    ],
    suggestedReply: 'Ji Vikram ji! Maroon Red piece size 38 me exactly 2 sets in-stock hain. Flat 15% booking offer ke sath abhi reserve karein. Kya main instant UPI payment link bhej dun?',
    stage: 'new',
    timeAgo: '2m ago',
    avatarBg: 'bg-gradient-to-br from-amber-500 to-orange-600',
    avatarText: 'VS'
  },
  {
    id: 'lead-2',
    name: 'Priya Sharma',
    city: 'New Delhi',
    channel: 'instagram',
    channelHandle: '@priya.fashionista',
    inquiry: 'Hey! Loved your reel on the 22KT Kundan choker necklace. Can you share prices and authenticity certificate details?',
    category: 'Fine Jewellery',
    dealValue: 48500,
    aiScore: 94,
    aiTag: '🔥 Hot Lead',
    aiTagColor: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
    aiSummary: 'High-value customer coming directly from Instagram viral reel. Inquiring for BIS hallmarked certification and immediate price confirmation.',
    chatSnippet: [
      { sender: 'customer', text: 'Hey! Loved your reel on the 22KT Kundan choker necklace. Can you share prices and certificate details?', time: '10:45 AM' },
      { sender: 'ai', text: 'Hi Priya! ✨ Our Kundan Chokers are 100% BIS Hallmarked with complimentary IGI Diamond Certification. Price is ₹48,500 with zero making charge during Dhanteras.', time: '10:46 AM' }
    ],
    suggestedReply: 'Priya ji, showroom visit ya live video call shopping ke liye slot book karein? Special ₹2,000 festive voucher aapke account me apply kar diya hai!',
    stage: 'qualifying',
    timeAgo: '14m ago',
    avatarBg: 'bg-gradient-to-br from-pink-500 to-rose-600',
    avatarText: 'PS'
  },
  {
    id: 'lead-3',
    name: 'Rohan Deshmukh',
    city: 'Pune, Maharashtra',
    channel: 'youtube',
    channelHandle: 'YouTube Shorts @rohan_cafes',
    inquiry: 'Comment on Reel: "Price kya hai is commercial espresso machine ka? Need 2 units for my new cafe opening next week in Pune. GST invoice milega?"',
    category: 'Commercial Kitchen & Cafe',
    dealValue: 85000,
    aiScore: 95,
    aiTag: '🔥 Urgent Buyer',
    aiTagColor: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
    aiSummary: 'YouTube viral short inquiry. Opening new cafe in Pune next week. Immediate requirement for 2 espresso machine units with 18% GST input credit.',
    chatSnippet: [
      { sender: 'customer', text: 'Price kya hai is commercial espresso machine ka? Need 2 units for my new cafe opening next week in Pune. GST invoice milega?', time: '09:20 AM' },
      { sender: 'ai', text: 'Hello Rohan ji! Commercial Dual-Boiler 2-Group machine is ₹85,000 with 100% official 18% GST invoice and 2-year doorstep warranty in Pune.', time: '09:21 AM' }
    ],
    suggestedReply: 'Namaste Rohan ji! Humne aapke liye 2 machine sets reserve kar diye hain with complimentary barista kit worth ₹6,500. Kya hum live video demo connect karein?',
    stage: 'new',
    timeAgo: '22m ago',
    avatarBg: 'bg-gradient-to-br from-red-600 to-rose-700',
    avatarText: 'RD'
  },
  {
    id: 'lead-4',
    name: 'Sunita Rao',
    city: 'Hyderabad, Telangana',
    channel: 'facebook',
    channelHandle: 'Facebook Lead Ad #BRIDAL_EXPO',
    inquiry: 'Submitted Lead Form: Interested in Designer Diamond Polki Bridal Exhibition collection. Requested morning consultation slot.',
    category: 'Diamond & Polki',
    dealValue: 52000,
    aiScore: 89,
    aiTag: '⚡ High Intent',
    aiTagColor: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    aiSummary: 'Facebook Meta Ad inquiry. Customer looking for bridal exhibition pieces. Preferred morning callback window between 11 AM - 1 PM.',
    chatSnippet: [
      { sender: 'customer', text: 'Submitted lead form for Diamond Polki Bridal set appointment.', time: '08:45 AM' },
      { sender: 'ai', text: 'Namaste Sunita ji! ✨ Thank you for choosing us. Our Banjara Hills jewellery lounge is reserved for you with our senior stylist.', time: '08:46 AM' }
    ],
    suggestedReply: 'Hello Sunita ji! Would 11:30 AM tomorrow suit you for a VIP consultation lounge visit, or would you prefer a private video preview?',
    stage: 'contacted',
    timeAgo: '35m ago',
    avatarBg: 'bg-gradient-to-br from-blue-600 to-indigo-700',
    avatarText: 'SR'
  },
  {
    id: 'lead-5',
    name: 'Rajesh Singhania',
    city: 'Gurgaon, NCR',
    channel: 'linkedin',
    channelHandle: 'LinkedIn B2B Lead Gen',
    inquiry: 'InMail Form: "We operate 8 multi-brand luxury apparel retail outlets in Delhi NCR. Seeking enterprise AI marketing and omnichannel CRM deployment for 25 sales reps."',
    category: 'Enterprise B2B Retail Suite',
    dealValue: 150000,
    aiScore: 98,
    aiTag: '🏆 Enterprise Deal',
    aiTagColor: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    aiSummary: 'Enterprise B2B inquiry from VP of Retail. Multi-store rollout across 8 locations in Delhi NCR. High budget authority; requested executive demo.',
    chatSnippet: [
      { sender: 'customer', text: 'We operate 8 multi-brand retail outlets in NCR. Looking for enterprise AI marketing and CRM deployment.', time: 'Yesterday' },
      { sender: 'team', text: 'Mr. Singhania, our enterprise architecture team has reviewed your retail workflow. We can roll this out across all 8 stores in 48 hours.', time: 'Yesterday' },
      { sender: 'customer', text: 'Excellent. Please send NDA and schedule a 30-min Zoom demo with my tech director.', time: '10:05 AM' }
    ],
    suggestedReply: 'Thank you Mr. Singhania! NDA and enterprise pilot proposal sent to your email. Meeting invite sent for 3:00 PM today with our founding team.',
    stage: 'qualifying',
    timeAgo: '45m ago',
    avatarBg: 'bg-gradient-to-br from-sky-600 to-blue-800',
    avatarText: 'RS'
  },
  {
    id: 'lead-6',
    name: 'Aryan Malhotra',
    city: 'Mumbai, Maharashtra',
    channel: 'twitter',
    channelHandle: 'Twitter / X @aryan_growth',
    inquiry: 'X DM: "Hey team! Loved your autonomous reel generation launch on X. Can we get white-label API access for our performance marketing agency (40+ D2C clients)?"',
    category: 'Agency White-Label Suite',
    dealValue: 65000,
    aiScore: 91,
    aiTag: '⚡ Agency Partner',
    aiTagColor: 'bg-slate-200/20 text-slate-200 border-slate-500/30',
    aiSummary: 'Agency partnership inquiry from Twitter/X. Looking for white-label access to scale across 40+ D2C brand accounts with recurring monthly billing.',
    chatSnippet: [
      { sender: 'customer', text: 'Loved the AI Reel generator demo on X! Looking to white-label this suite for our 40+ agency clients.', time: '09:50 AM' },
      { sender: 'ai', text: 'Hey Aryan! 🚀 Yes, our DhandaGrow Agency Partner tier gives custom branding, unified client billing, and dedicated GPU rendering queues.', time: '09:51 AM' }
    ],
    suggestedReply: 'Aryan! We have 2 agency partner onboarding slots open this week with 30% revenue share. Click here to check the agency documentation and API sandbox.',
    stage: 'contacted',
    timeAgo: '1h ago',
    avatarBg: 'bg-gradient-to-br from-slate-700 to-slate-900',
    avatarText: 'AM'
  },
  {
    id: 'lead-7',
    name: 'Ananya Verma',
    city: 'Bengaluru, Karnataka',
    channel: 'website',
    channelHandle: 'Web Chat #8942',
    inquiry: 'Do you deliver organic ayurvedic skin care bundles in Indiranagar within 24 hours? Also want to know return policy.',
    category: 'Beauty & Skincare',
    dealValue: 4299,
    aiScore: 95,
    aiTag: '💸 Instant UPI Cleared',
    aiTagColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    aiSummary: 'Customer completed ₹4,299 checkout for organic ayurvedic skin care bundle in Indiranagar via Razorpay UPI with GLOW10.',
    chatSnippet: [
      { sender: 'customer', text: 'Do you deliver organic ayurvedic skin care bundles in Indiranagar within 24 hours?', time: '11:02 AM' },
      { sender: 'ai', text: 'Yes Ananya! Orders placed before 2 PM are delivered same-day in Indiranagar with hassle-free 7-day money back assurance.', time: '11:03 AM' }
    ],
    suggestedReply: 'Payment confirmed Ananya! Order #DG-412 is packed for same-day Indiranagar delivery before 6 PM.',
    stage: 'won',
    timeAgo: '1h ago',
    avatarBg: 'bg-gradient-to-br from-emerald-500 to-teal-600',
    avatarText: 'AV'
  },
  {
    id: 'lead-8',
    name: 'Amit Mishra',
    city: 'Jaipur, Rajasthan',
    channel: 'social',
    channelHandle: '+91 87418-86688',
    inquiry: 'Corporate Diwali Gifting: We require 150 customised handcrafted gift boxes with branded sweets & dry fruit jars.',
    category: 'Corporate Gifting',
    dealValue: 75000,
    aiScore: 98,
    aiTag: '💸 Instant UPI Cleared',
    aiTagColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    aiSummary: 'High-ticket B2B inquiry. 150 corporate units requested. Budget confirmed at ₹75,000+. 50% advance cleared instantly via Razorpay UPI QR.',
    chatSnippet: [
      { sender: 'customer', text: 'Corporate Diwali Gifting: We require 150 customised handcrafted gift boxes with company logo.', time: 'Yesterday' },
      { sender: 'team', text: 'Namaste Amit ji, our corporate executive shared the customized mockups and bulk tiered pricing PDF on your email.', time: 'Yesterday' },
      { sender: 'customer', text: 'Quotation approved by management. 50% advance paid via UPI link #TXN98421.', time: '08:30 AM' }
    ],
    suggestedReply: 'Payment received successfully Amit ji! ₹37,500 advance recorded. Production batch #DG-892 started. Tracking updates will be shared here.',
    stage: 'won',
    timeAgo: '2h ago',
    avatarBg: 'bg-gradient-to-br from-violet-600 to-purple-800',
    avatarText: 'AM'
  }
];

export default function LeadsCRMPage() {
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  const [selectedLead, setSelectedLead] = useState<Lead>(INITIAL_LEADS[0]);
  const [channelFilter, setChannelFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'simulator' | 'dashboard'>('simulator');
  const [copiedLink, setCopiedLink] = useState(false);
  const [spotlightStat, setSpotlightStat] = useState(0);
  const [hoveredStat, setHoveredStat] = useState<number | null>(null);

  useEffect(() => {
    if (hoveredStat !== null) return;
    const timer = setInterval(() => {
      setSpotlightStat((prev) => (prev + 1) % 4);
    }, 2200);
    return () => clearInterval(timer);
  }, [hoveredStat]);

  // ROI Calculator states
  const [monthlyLeads, setMonthlyLeads] = useState<number>(350);
  const [avgDealValue, setAvgDealValue] = useState<number>(4500);
  const [currentCloseRate, setCurrentCloseRate] = useState<number>(8); // 8%

  // Calculations
  const currentDeals = Math.round((monthlyLeads * currentCloseRate) / 100);
  const improvedCloseRate = Math.min(35, currentCloseRate + 12);
  const newDeals = Math.round((monthlyLeads * improvedCloseRate) / 100);
  const extraDeals = newDeals - currentDeals;
  const recoveredRevenue = extraDeals * avgDealValue;

  const filteredLeads = leads.filter(l => {
    if (channelFilter === 'all') return true;
    return l.channel === channelFilter;
  });

  const getChannelBadge = (channel: Lead['channel']) => {
    switch (channel) {
      case 'social':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <MessageCircle className="w-3 h-3 text-emerald-400" /> Social
          </span>
        );
      case 'instagram':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-pink-500/10 text-pink-400 border border-pink-500/20">
            <MessageSquare className="w-3 h-3 text-pink-400" /> Instagram DM
          </span>
        );
      case 'youtube':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-red-500/10 text-red-400 border border-red-500/20">
            <YouTubeIcon className="w-3 h-3 text-red-500" /> YouTube
          </span>
        );
      case 'facebook':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <FacebookIcon className="w-3 h-3 text-blue-400" /> Facebook
          </span>
        );
      case 'linkedin':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <LinkedInIcon className="w-3 h-3 text-sky-400" /> LinkedIn
          </span>
        );
      case 'twitter':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-500/20 text-slate-200 border border-slate-500/30">
            <TwitterXIcon className="w-2.5 h-2.5 text-white" /> Twitter (X)
          </span>
        );
      case 'website':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Globe className="w-3 h-3 text-amber-400" /> Website
          </span>
        );
    }
  };

  const moveStage = (leadId: string, newStage: Lead['stage']) => {
    setLeads(prev =>
      prev.map(item => (item.id === leadId ? { ...item, stage: newStage } : item))
    );
    if (selectedLead.id === leadId) {
      setSelectedLead(prev => ({ ...prev, stage: newStage }));
    }
  };

  const handleCopyUPI = (amount: number) => {
    navigator.clipboard?.writeText(`upi://pay?pa=dhandagrow@icici&pn=DhandaGrowAI&am=${amount}&cu=INR`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <main className="min-h-screen overflow-x-clip bg-white dark:bg-[#070B14] text-slate-900 dark:text-slate-100 font-sans selection:bg-teal-500 selection:text-black">
      <Navbar />

      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative pt-20 sm:pt-24 lg:pt-24 pb-10 lg:pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden"
      >
        {/* Glow ambient background lights */}
        <div className="dark:hidden absolute top-10 left-1/4 w-[600px] h-[450px] bg-gradient-to-tr from-teal-500/10 via-emerald-500/10 to-purple-600/10 blur-[140px] rounded-full pointer-events-none -z-10" />
        <div className="dark:hidden absolute top-1/3 right-10 w-[400px] h-[400px] bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none -z-10" />

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Text & CTAs */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left min-w-0">
            {/* Eyebrow badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0 }}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-700 dark:text-teal-300 mb-4 backdrop-blur-md shadow-[0_0_20px_rgba(20,184,166,0.12)] dark:shadow-[0_0_20px_rgba(20,184,166,0.2)] max-w-full"
            >
              <Bot className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-teal-600 dark:text-teal-400 animate-pulse shrink-0" />
              <span className="text-[10px] sm:text-xs font-medium uppercase tracking-wider truncate">
                DhandaGrow AI • Omnichannel Leads CRM
              </span>
              <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-teal-600 dark:bg-teal-400" />
              <span className="hidden sm:inline-block text-[11px] text-teal-700/80 dark:text-teal-200/80 font-medium">
                6-Channel Unified Pipeline
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-2xl min-[375px]:text-[28px] sm:text-4xl lg:text-[40px] xl:text-[44px] font-semibold tracking-tight leading-[1.12] text-slate-900 dark:text-white mb-4"
            >
              Turn Social, Instagram, YouTube, Facebook, LinkedIn &amp; Twitter Leads into{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 via-emerald-600 to-cyan-600 dark:from-teal-400 dark:via-emerald-400 dark:to-cyan-300">
                Paid Customers.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300/90 leading-relaxed mb-5 max-w-xl font-normal"
            >
              No more lost inquiries across fragmented chats and spreadsheets. Our AI automatically captures leads from Social, Instagram DMs, YouTube comments, Facebook Ads, LinkedIn B2B forms, and Twitter (X) messages, scores buyer urgency with AI, and closes deals with instant UPI checkout.
            </motion.p>

            {/* Social Platforms Connected Bar */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.25 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-2 mb-6"
            >
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium mr-1">Directly Ingesting:</span>
              {[
                { label: 'Social', icon: <MessageCircle className="w-3.5 h-3.5" />, cls: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400' },
                { label: 'Instagram', icon: <MessageSquare className="w-3.5 h-3.5" />, cls: 'bg-pink-500/10 border-pink-500/20 text-pink-700 dark:text-pink-400' },
                { label: 'YouTube', icon: <YouTubeIcon className="w-3.5 h-3.5 text-red-600 dark:text-red-500" />, cls: 'bg-red-500/10 border-red-500/20 text-red-700 dark:text-red-400' },
                { label: 'Facebook', icon: <FacebookIcon className="w-3.5 h-3.5 text-blue-600 dark:text-blue-500" />, cls: 'bg-blue-500/10 border-blue-500/20 text-blue-700 dark:text-blue-400' },
                { label: 'LinkedIn', icon: <LinkedInIcon className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />, cls: 'bg-sky-500/10 border-sky-500/20 text-sky-700 dark:text-sky-400' },
                { label: 'Twitter (X)', icon: <TwitterXIcon className="w-3 h-3 text-slate-900 dark:text-white" />, cls: 'bg-slate-200/70 dark:bg-slate-500/20 border-slate-300 dark:border-slate-500/30 text-slate-700 dark:text-slate-200' },
                { label: 'Website', icon: <Globe className="w-3.5 h-3.5" />, cls: 'bg-amber-500/10 border-amber-500/20 text-amber-700 dark:text-amber-400' },
              ].map((platform, idx) => (
                <motion.span
                  key={platform.label}
                  initial={{ opacity: 0, scale: 0.9, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.28 + idx * 0.05 }}
                  whileHover={{ y: -3, scale: 1.05 }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium cursor-default transition-shadow hover:shadow-sm ${platform.cls}`}
                >
                  {platform.icon} {platform.label}
                </motion.span>
              ))}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 w-full sm:w-auto"
            >
              <Button
                size="lg"
                className="w-full sm:w-auto h-12 px-7 text-sm sm:text-base rounded-full text-white font-medium shadow-[0_0_30px_rgba(240,68,155,0.35)] transition-all hover:scale-105 active:scale-95 border-0 hover:opacity-95 animate-shimmer-btn group"
                style={{
                  background: "linear-gradient(90deg, #fc9a5d 0%, #f0449b 35%, #be32ff 70%, #7d36fa 100%)",
                }}
                asChild
              >
                <Link href="/download" className="flex items-center gap-2">
                  Open Your Free Pipeline <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto h-12 px-6 text-sm sm:text-base rounded-full border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-white font-medium backdrop-blur-md hover:scale-103 active:scale-97 transition-all"
                onClick={() => {
                  const el = document.getElementById('pipeline-demo');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400 mr-2" />
                Try Live Interactive Demo
              </Button>
            </motion.div>
          </div>

          {/* Right Column: Theme-Matched CRM Pipeline Hero Image */}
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
                src="/images/crm-hero.jpg"
                alt="DhandaGrow AI Omnichannel CRM Leads Pipeline with AI Scoring and UPI Checkout"
                className="w-full h-auto object-contain mix-blend-multiply group-hover:scale-[1.015] transition-transform duration-500 select-none dark:hidden"
              />
              <img
                src="/images/crm-hero-dark.jpg"
                alt="DhandaGrow AI Omnichannel CRM Leads Pipeline with AI Scoring and UPI Checkout"
                className="hidden dark:block w-full h-auto object-contain rounded-2xl group-hover:scale-[1.015] transition-transform duration-500 select-none"
              />
            </div>
          </motion.div>
        </div>

        {/* Stats Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-w-5xl mx-auto"
        >
          {[
            { value: '0 Sec', label: 'AI Instant Lead Response', valClass: 'text-slate-900 dark:text-white' },
            { value: '3.8x', label: 'Higher Lead-to-Sale Rate', valClass: 'text-teal-600 dark:text-teal-400' },
            { value: '6 Channels', label: 'All Social Media Ingestion', valClass: 'text-emerald-600 dark:text-emerald-400' },
            { value: '₹18.4L+', label: 'Monthly Won Revenue', valClass: 'text-cyan-600 dark:text-cyan-300' },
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
                className={`flex flex-col items-center justify-center p-4 sm:p-5 rounded-2xl border backdrop-blur-xl transition-colors duration-200 cursor-default ${
                  isHighlighted
                    ? 'border-teal-400/70 dark:border-teal-400/60 bg-white dark:bg-slate-900/95 shadow-[0_14px_35px_-8px_rgba(20,184,166,0.3)]'
                    : 'border-slate-200 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/70 hover:border-teal-400/60'
                }`}
              >
                <span className={`text-xl sm:text-3xl font-semibold tracking-tight ${stat.valClass}`}>{stat.value}</span>
                <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium text-center">{stat.label}</span>
              </motion.div>
            );
          })}
        </motion.div>

        {/* View Switcher Tabs */}
        <motion.div
          id="pipeline-demo"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.5 }}
          className="mt-10 sm:mt-16 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3 max-w-sm sm:max-w-none mx-auto"
        >
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setActiveTab('simulator')}
            className={`px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium flex items-center justify-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'simulator'
                ? 'bg-teal-600 dark:bg-teal-500 text-white dark:text-slate-950 shadow-[0_0_20px_rgba(20,184,166,0.3)] dark:shadow-[0_0_20px_rgba(20,184,166,0.4)]'
                : 'bg-slate-100 dark:bg-slate-900/90 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Interactive Live Pipeline Simulator</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium flex items-center justify-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-teal-600 dark:bg-teal-500 text-white dark:text-slate-950 shadow-[0_0_20px_rgba(20,184,166,0.3)] dark:shadow-[0_0_20px_rgba(20,184,166,0.4)]'
                : 'bg-slate-100 dark:bg-slate-900/90 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800'
            }`}
          >
            <Eye className="w-4 h-4 shrink-0" />
            <span>HD SaaS Dashboard Preview</span>
          </motion.button>
        </motion.div>

        {/* Main Showcase Container */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.5 }}
          className="mt-8 relative rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/80 shadow-2xl dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] overflow-hidden backdrop-blur-2xl"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
          {activeTab === 'dashboard' ? (
            /* HD Image View */
            <div className="p-4 sm:p-8 flex flex-col items-center">
              <div className="w-full relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xl dark:shadow-2xl group">
                <Image
                  src="/images/leads-crm-dashboard.jpg"
                  alt="DhandaGrow AI Leads CRM Dashboard"
                  width={1400}
                  height={800}
                  className="w-full h-auto object-cover rounded-xl transition-all duration-700 group-hover:scale-[1.01]"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-8">
                  <div className="bg-slate-900/90 backdrop-blur-md p-4 rounded-xl border border-slate-700 max-w-lg">
                    <p className="text-xs font-medium text-teal-400 uppercase tracking-wider mb-1">Live Omnichannel AI</p>
                    <p className="text-sm text-slate-200">
                      Real-time synchronization across YouTube, Instagram, Facebook, LinkedIn, Twitter (X), and Social. Automatically drafts replies and sends UPI checkout links.
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 w-full text-xs text-slate-600 dark:text-slate-400 px-2">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  YouTube, Instagram, Facebook, LinkedIn & Twitter API Webhooks
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  AI Lead Scoring Engine (Hinglish + Regional)
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  Automated Razorpay & UPI Payment Reconciliation
                </span>
              </div>
            </div>
          ) : (
            /* Interactive Live Pipeline Simulator */
            <div>
              {/* Header Bar */}
              <div className="p-4 sm:p-6 bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-500/10 dark:bg-teal-500/20 border border-teal-500/25 dark:border-teal-500/30 flex items-center justify-center text-teal-600 dark:text-teal-400">
                    <Inbox className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-medium text-slate-900 dark:text-white text-base sm:text-lg flex items-center gap-2">
                      Master Sales Pipeline
                      <span className="text-[10px] bg-teal-500/10 dark:bg-teal-500/20 text-teal-700 dark:text-teal-300 font-medium px-2 py-0.5 rounded-full border border-teal-500/25 dark:border-teal-500/30">
                        Live Auto-Sync
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Filter by social channel, click any lead card to review AI intent scores, and send 1-click replies.</p>
                  </div>
                </div>

                {/* Filter buttons - ALL Social Media Platforms */}
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium mr-1 flex items-center gap-1">
                    <Filter className="w-3.5 h-3.5" /> Channel:
                  </span>
                  {[
                    { id: 'all', label: 'All Channels' },
                    { id: 'social', label: 'Social', icon: MessageCircle },
                    { id: 'instagram', label: 'Instagram', icon: MessageSquare },
                    { id: 'youtube', label: 'YouTube', icon: YouTubeIcon },
                    { id: 'facebook', label: 'Facebook', icon: FacebookIcon },
                    { id: 'linkedin', label: 'LinkedIn', icon: LinkedInIcon },
                    { id: 'twitter', label: 'Twitter (X)', icon: TwitterXIcon },
                    { id: 'website', label: 'Website', icon: Globe }
                  ].map(tab => {
                    const Icon = tab.icon;
                    return (
                      <motion.button
                        key={tab.id}
                        whileHover={{ y: -2, scale: 1.03 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setChannelFilter(tab.id)}
                        className={`text-xs px-2.5 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                          channelFilter === tab.id
                            ? 'bg-teal-600 dark:bg-teal-500 text-white dark:text-slate-950 shadow-md shadow-teal-500/25'
                            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-transparent'
                        }`}
                      >
                        {Icon && <Icon className="w-3 h-3" />}
                        {tab.label}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* 4-Column Pipeline + Compact Live Inspector */}
              <div className="flex flex-col">
                {/* 4-Column Pipeline (Full Width, Balanced Height) */}
                <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-stretch">
                    {(
                      [
                        {
                          id: 'new' as const,
                          label: 'New Inquiries',
                          dotClass: 'bg-blue-500 animate-pulse',
                          titleClass: 'text-blue-600 dark:text-blue-400',
                          badgeClass: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
                        },
                        {
                          id: 'qualifying' as const,
                          label: 'AI Qualifying',
                          dotClass: 'bg-purple-500 animate-pulse',
                          titleClass: 'text-purple-600 dark:text-purple-400',
                          badgeClass: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
                        },
                        {
                          id: 'contacted' as const,
                          label: 'In Discussion',
                          dotClass: 'bg-amber-500',
                          titleClass: 'text-amber-600 dark:text-amber-400',
                          badgeClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
                        },
                        {
                          id: 'won' as const,
                          label: 'Won & Paid (UPI)',
                          dotClass: 'bg-emerald-500',
                          titleClass: 'text-emerald-600 dark:text-emerald-400',
                          badgeClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
                        },
                      ]
                    ).map(col => {
                      const stageLeads = filteredLeads.filter(l => l.stage === col.id);
                      const isWonCol = col.id === 'won';

                      return (
                        <div key={col.id} className="flex flex-col gap-2.5 min-w-0">
                          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
                            <div className={`flex items-center gap-2 font-medium text-xs uppercase tracking-wider truncate ${col.titleClass}`}>
                              <span className={`w-2 h-2 rounded-full shrink-0 ${col.dotClass}`} />
                              <span className="truncate">{col.label}</span>
                            </div>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-mono font-medium shrink-0 ${col.badgeClass}`}>
                              {stageLeads.length}
                            </span>
                          </div>

                          <div className="flex flex-col gap-2.5 flex-1">
                            {stageLeads.map((lead, leadIdx) => {
                              const isSelected = selectedLead.id === lead.id;
                              return (
                                <motion.div
                                  key={lead.id}
                                  initial={{ opacity: 0, y: 14, scale: 0.98 }}
                                  animate={{ opacity: 1, y: 0, scale: 1 }}
                                  transition={{ duration: 0.3, delay: leadIdx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                                  whileHover={{ y: -4, scale: 1.015 }}
                                  whileTap={{ scale: 0.98 }}
                                  onClick={() => setSelectedLead(lead)}
                                  className={`p-3 rounded-xl border transition-all cursor-pointer relative group flex flex-col justify-between ${
                                    isSelected
                                      ? 'bg-teal-50/70 dark:bg-slate-800 border-teal-500 shadow-[0_0_20px_rgba(20,184,166,0.16)] dark:shadow-[0_0_20px_rgba(20,184,166,0.22)]'
                                      : isWonCol
                                        ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-500/30 hover:border-emerald-500/60'
                                        : 'bg-white dark:bg-slate-900/90 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                                  }`}
                                >
                                  <div>
                                    <div className="flex items-center justify-between gap-2 mb-2">
                                      <div className="flex items-center gap-2 min-w-0">
                                        <div className={`w-7 h-7 rounded-full ${lead.avatarBg} text-white font-medium text-[10px] flex items-center justify-center shrink-0`}>
                                          {lead.avatarText}
                                        </div>
                                        <div className="min-w-0">
                                          <p className="font-medium text-xs text-slate-900 dark:text-white leading-tight truncate">{lead.name}</p>
                                          <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                            {col.id === 'qualifying' ? lead.category : lead.city}
                                          </p>
                                        </div>
                                      </div>
                                      <span className={`text-[10px] whitespace-nowrap shrink-0 ${isWonCol ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-slate-500'}`}>
                                        {isWonCol ? 'PAID' : lead.timeAgo}
                                      </span>
                                    </div>

                                    <div className="mb-2">{getChannelBadge(lead.channel)}</div>

                                    <div className={`text-[10px] font-medium px-2 py-0.5 rounded border inline-block mb-2 ${lead.aiTagColor}`}>
                                      {col.id === 'new' || col.id === 'qualifying'
                                        ? `${lead.aiTag} (${lead.aiScore}%)`
                                        : lead.aiTag}
                                    </div>

                                    <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 italic mb-2 min-h-[32px]">
                                      &quot;{lead.inquiry}&quot;
                                    </p>
                                  </div>

                                  <div className={`flex items-center justify-between pt-2 border-t text-[11px] ${isWonCol ? 'border-emerald-500/20' : 'border-slate-200 dark:border-slate-800/80'}`}>
                                    <span className={`font-medium ${isWonCol ? 'text-emerald-600 dark:text-emerald-400' : 'text-teal-700 dark:text-teal-300'}`}>
                                      ₹{lead.dealValue.toLocaleString('en-IN')}
                                    </span>
                                    {isWonCol ? (
                                      <span className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 whitespace-nowrap">
                                        Receipt Sent <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                      </span>
                                    ) : (
                                        <span className="text-[10px] text-slate-500 dark:text-slate-400 group-hover:text-teal-600 dark:group-hover:text-teal-400 flex items-center gap-1 whitespace-nowrap transition-colors">
                                          View details <ChevronRight className="w-3 h-3" />
                                        </span>
                                      )}
                                    </div>
                                  </motion.div>
                                );
                              })}

                            {stageLeads.length === 0 && (
                              <div className="p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-800 text-center text-xs text-slate-500 bg-slate-50 dark:bg-slate-900/30">
                                {isWonCol
                                  ? 'Auto-moves here upon payment link confirmation'
                                  : 'No leads matching selected channel filter'}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Compact Lead Intelligence & Action Bar */}
                <AnimatePresence mode="wait">
                <motion.div
                  key={selectedLead.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="p-4 sm:p-5 bg-slate-50 dark:bg-slate-900/95 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch"
                >
                  {/* Profile + AI Score (4 Cols) */}
                  <div className="lg:col-span-4 flex flex-col justify-between gap-3">
                    <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-10 h-10 rounded-xl ${selectedLead.avatarBg} text-white font-medium text-sm flex items-center justify-center shadow-md shrink-0`}>
                          {selectedLead.avatarText}
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-medium text-slate-900 dark:text-white text-sm sm:text-base leading-tight truncate">{selectedLead.name}</h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5 truncate">{selectedLead.channelHandle}</p>
                          <div className="mt-1">{getChannelBadge(selectedLead.channel)}</div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-medium">Estimated Deal</span>
                        <span className="text-base sm:text-lg font-medium text-slate-900 dark:text-white">₹{selectedLead.dealValue.toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 flex-1 flex flex-col justify-center">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 animate-pulse" />
                          <span className="text-[11px] font-medium text-slate-900 dark:text-white uppercase tracking-wider">AI Intent Score</span>
                        </div>
                        <span className="text-xs font-medium text-teal-700 dark:text-teal-300 font-mono">{selectedLead.aiScore}% Ready</span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${selectedLead.aiScore}%` }}
                          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                          className="bg-gradient-to-r from-teal-400 via-emerald-400 to-cyan-300 h-full rounded-full"
                        />
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                        <span className="font-medium text-teal-700 dark:text-teal-300">AI Analysis:</span> {selectedLead.aiSummary}
                      </p>
                    </div>
                  </div>

                  {/* Live Conversation Thread (4 Cols) */}
                  <div className="lg:col-span-4 flex flex-col">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                      <span>Recent Interaction Thread</span>
                      <span className="text-[10px] text-teal-600 dark:text-teal-400 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" /> Live Sync
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 flex-1 max-h-48 overflow-y-auto flex flex-col gap-2 text-xs">
                      {selectedLead.chatSnippet.map((chat, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, y: 8, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ duration: 0.25, delay: idx * 0.08 }}
                          className={`p-2.5 rounded-xl max-w-[88%] leading-relaxed ${
                            chat.sender === 'customer'
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 self-start rounded-tl-sm'
                              : chat.sender === 'ai'
                              ? 'bg-teal-50 dark:bg-teal-950/70 border border-teal-200 dark:border-teal-500/30 text-teal-900 dark:text-teal-200 self-end rounded-tr-sm'
                              : 'bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-500/30 text-blue-900 dark:text-blue-200 self-end rounded-tr-sm'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3 text-[9px] opacity-75 mb-1 font-medium">
                            <span>{chat.sender === 'customer' ? selectedLead.name : chat.sender === 'ai' ? '🤖 UNI AI Agent' : '👤 Sales Rep'}</span>
                            <span>{chat.time}</span>
                          </div>
                          <p className="text-[11px]">{chat.text}</p>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* AI Suggested Response + Stage Controls (4 Cols) */}
                  <div className="lg:col-span-4 flex flex-col justify-between gap-3">
                    <div className="p-3 rounded-xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-500/30 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-medium text-teal-700 dark:text-teal-400 mb-1.5">
                          <span className="flex items-center gap-1.5">
                            <Bot className="w-3.5 h-3.5" /> AI Recommended Next Step
                          </span>
                          <span className="text-[10px] bg-teal-500/15 dark:bg-teal-500/20 px-1.5 py-0.5 rounded text-teal-700 dark:text-teal-300">1-Click</span>
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-200 italic mb-3 leading-relaxed">
                          &quot;{selectedLead.suggestedReply}&quot;
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="flex-1 h-8 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg gap-1.5 cursor-pointer"
                          onClick={() => {
                            window.open(`https://wa.me/?text=${encodeURIComponent(selectedLead.suggestedReply)}`, '_blank');
                          }}
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> Send Social / DM
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 text-xs font-medium border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg gap-1.5 cursor-pointer"
                          onClick={() => handleCopyUPI(selectedLead.dealValue)}
                        >
                          {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <QrCode className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />}
                          {copiedLink ? 'Copied UPI!' : 'UPI Link'}
                        </Button>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mb-1.5">Advance Stage:</p>
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          onClick={() => moveStage(selectedLead.id, 'qualifying')}
                          className={`text-[10px] py-1.5 px-2 rounded-lg font-medium transition-colors cursor-pointer ${
                            selectedLead.stage === 'qualifying'
                              ? 'bg-purple-600 text-white'
                              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-transparent'
                          }`}
                        >
                          AI Qualify
                        </button>
                        <button
                          onClick={() => moveStage(selectedLead.id, 'contacted')}
                          className={`text-[10px] py-1.5 px-2 rounded-lg font-medium transition-colors cursor-pointer ${
                            selectedLead.stage === 'contacted'
                              ? 'bg-amber-600 text-white'
                              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-transparent'
                          }`}
                        >
                          In Discussion
                        </button>
                        <button
                          onClick={() => moveStage(selectedLead.id, 'won')}
                          className={`text-[10px] py-1.5 px-2 rounded-lg font-medium transition-colors cursor-pointer ${
                            selectedLead.stage === 'won'
                              ? 'bg-emerald-600 text-white'
                              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-transparent'
                          }`}
                        >
                          Mark as Won 🏆
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
                </AnimatePresence>
              </div>
            </div>
          )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </motion.section>

      {/* Omnichannel Conversion Funnel Visual Section */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="py-20 lg:py-28 bg-slate-50 dark:bg-[#090E1A] border-y border-slate-200 dark:border-slate-800 relative"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
            {/* Visual Funnel Graphic */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.5 }}
              whileHover={{ y: -4 }}
              className="w-full lg:w-1/2 relative"
            >
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xl dark:shadow-2xl group">
                <Image
                  src="/images/leads-crm-funnel.jpg"
                  alt="Omnichannel AI Lead Conversion Funnel"
                  width={1200}
                  height={675}
                  className="w-full h-auto object-cover rounded-xl transition-all duration-500 group-hover:scale-[1.02]"
                />
                <div className="absolute top-4 left-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-teal-500/30 text-teal-700 dark:text-teal-300 text-xs font-medium flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                  6-Platform Funnel Automation
                </div>
              </div>
            </motion.div>

            {/* Funnel Text Content */}
            <div className="w-full lg:w-1/2">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.5 }}
              >
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-700 dark:text-teal-400 text-xs font-medium uppercase tracking-wider mb-4">
                  <Zap className="w-3.5 h-3.5" /> Full Omnichannel Engine
                </div>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-normal text-slate-900 dark:text-white tracking-tight mb-6 leading-tight">
                  From First Comment or DM to Paid Order in Under 3 Minutes.
                </h2>
                <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg mb-8 leading-relaxed">
                  Indian buyers interact across YouTube Shorts, Instagram Reels, Facebook Ads, LinkedIn InMails, and Twitter DMs. DhandaGrow AI pulls them all into one pipeline so no lead ever slips away.
                </p>
              </motion.div>

              <div className="space-y-4">
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.4, delay: 0 }}
                  whileHover={{ y: -5 }}
                  className="flex gap-4 p-4 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-medium text-slate-900 dark:text-white text-sm mb-1">1. YouTube, Meta, LinkedIn & X Ingestion</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      Every YouTube comment, Instagram DM, Facebook lead form, LinkedIn B2B inquiry, Twitter message, and Social chat streams instantly into your pipeline with source attribution.
                    </p>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.4, delay: 0.08 }}
                  whileHover={{ y: -5 }}
                  className="flex gap-4 p-4 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none"
                >
                  <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20 flex items-center justify-center shrink-0">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-medium text-slate-900 dark:text-white text-sm mb-1">2. Multilingual AI Scoring & Intent Detection</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      AI reads Hinglish, Hindi, and English across platforms, detecting budget, purchase urgency, and timeline, tagging &quot;Hot&quot;, &quot;Warm&quot;, or &quot;Cold&quot; within milliseconds.
                    </p>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.4, delay: 0.16 }}
                  whileHover={{ y: -5 }}
                  className="flex gap-4 p-4 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none"
                >
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 flex items-center justify-center shrink-0">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-medium text-slate-900 dark:text-white text-sm mb-1">3. Direct UPI & Catalogue Checkout</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      Send product cards and dynamic Razorpay / BHIM UPI payment links directly inside chat. Once paid, the lead automatically moves to &quot;Won&quot;.
                    </p>
                  </div>
                </motion.div>
              </div>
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
        className="py-20 lg:py-28 bg-white dark:bg-[#070B14]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="text-xs font-medium text-teal-600 dark:text-teal-400 uppercase tracking-widest block mb-3">
              Built for Modern High-Velocity Sales
            </span>
            <h2 className="text-3xl sm:text-5xl font-normal text-slate-900 dark:text-white tracking-tight mb-4">
              Everything You Need to Scale Deals Across All Social Channels.
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg">
              Automate the repetitive busywork, empower your sales closers, and convert more leads into profitable repeat buyers.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: 'AI Buying Intent Scoring',
                badge: '0–100% Intent',
                description:
                  'The AI differentiates casual window shoppers from serious bulk buyers across YouTube, Instagram, LinkedIn, and Social. Stop wasting hours calling cold leads.',
                Icon: Flame,
                cardClass: 'border-teal-500/25 hover:border-teal-400/55 hover:shadow-teal-500/15',
                topBar: 'from-teal-400 via-emerald-400 to-cyan-400',
                glow: 'bg-teal-500/20',
                iconWrap: 'bg-teal-500/15 border-teal-400/30 text-teal-400 group-hover:bg-teal-500/25',
                badgeClass: 'bg-teal-500/15 text-teal-300 border-teal-400/30',
                titleHover: 'group-hover:text-teal-300',
                footer: 'Hot, Warm & Cold urgency tagging',
                dot: 'bg-teal-400',
              },
              {
                title: '6-in-1 Omnichannel Inbox',
                badge: 'Unified Sync',
                description:
                  'Reply to Social messages, Instagram DMs, YouTube comments, Facebook leads, LinkedIn B2B inquiries, and Twitter DMs from one unified screen.',
                Icon: Inbox,
                cardClass: 'border-emerald-500/25 hover:border-emerald-400/55 hover:shadow-emerald-500/15',
                topBar: 'from-emerald-400 via-teal-400 to-cyan-400',
                glow: 'bg-emerald-500/20',
                iconWrap: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-400 group-hover:bg-emerald-500/25',
                badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
                titleHover: 'group-hover:text-emerald-300',
                footer: 'Every social channel in 1 pipeline',
                dot: 'bg-emerald-400',
              },
              {
                title: 'Autonomous Follow-Up Sequences',
                badge: '24h & 3d Nudges',
                description:
                  "If a customer doesn't respond, DhandaGrow AI automatically sends polite Hinglish nudges 24 hours and 3 days later, offering limited-time festive coupons.",
                Icon: Clock,
                cardClass: 'border-purple-500/25 hover:border-purple-400/55 hover:shadow-purple-500/15',
                topBar: 'from-purple-400 via-fuchsia-400 to-pink-400',
                glow: 'bg-purple-500/20',
                iconWrap: 'bg-purple-500/15 border-purple-400/30 text-purple-400 group-hover:bg-purple-500/25',
                badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-400/30',
                titleHover: 'group-hover:text-purple-300',
                footer: 'Automated Hinglish recovery nudges',
                dot: 'bg-purple-400',
              },
              {
                title: 'Live Product Catalogue Sync',
                badge: 'In-Chat Cards',
                description:
                  'Connect your DhandaGrow product catalogue. When a lead asks for sarees, jewellery, or tech items, the AI attaches rich visual product cards right inside chat.',
                Icon: ShoppingBag,
                cardClass: 'border-blue-500/25 hover:border-blue-400/55 hover:shadow-blue-500/15',
                topBar: 'from-blue-400 via-indigo-400 to-cyan-400',
                glow: 'bg-blue-500/20',
                iconWrap: 'bg-blue-500/15 border-blue-400/30 text-blue-400 group-hover:bg-blue-500/25',
                badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-400/30',
                titleHover: 'group-hover:text-blue-300',
                footer: 'Instant product cards & pricing',
                dot: 'bg-blue-400',
              },
              {
                title: 'Smart Sales Routing & Alerts',
                badge: '₹50k+ Priority',
                description:
                  'Route enterprise and high-ticket leads (₹50k+) directly to your senior closers with instant Social notifications, while AI handles tier-3 inquiries automatically.',
                Icon: UserCheck,
                cardClass: 'border-amber-500/25 hover:border-amber-400/55 hover:shadow-amber-500/15',
                topBar: 'from-amber-400 via-orange-400 to-pink-400',
                glow: 'bg-amber-500/20',
                iconWrap: 'bg-amber-500/15 border-amber-400/30 text-amber-400 group-hover:bg-amber-500/25',
                badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
                titleHover: 'group-hover:text-amber-300',
                footer: 'Auto-assign high-value deals',
                dot: 'bg-amber-400',
              },
              {
                title: 'Social Channel ROAS Attribution',
                badge: 'Rupee Tracking',
                description:
                  'Know exactly which YouTube video, Instagram reel, LinkedIn post, or Meta ad generated every single rupee in revenue. Optimize ad spend with total clarity.',
                Icon: BarChart3,
                cardClass: 'border-cyan-500/25 hover:border-cyan-400/55 hover:shadow-cyan-500/15',
                topBar: 'from-cyan-400 via-sky-400 to-teal-400',
                glow: 'bg-cyan-500/20',
                iconWrap: 'bg-cyan-500/15 border-cyan-400/30 text-cyan-400 group-hover:bg-cyan-500/25',
                badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30',
                titleHover: 'group-hover:text-cyan-300',
                footer: 'Track revenue per reel, post & ad',
                dot: 'bg-cyan-400',
              },
            ].map((card, index) => {
              const Icon = card.Icon;
              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.4, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -5, scale: 1.02, rotateX: 2, rotateY: -2 }}
                  style={{ transformPerspective: 1000 }}
                  className={`group relative overflow-hidden flex flex-col justify-between p-7 rounded-3xl bg-white dark:bg-gradient-to-br dark:from-[#171d31] dark:via-[#121726] dark:to-[#0d111d] border shadow-md dark:shadow-lg hover:shadow-xl dark:hover:shadow-2xl transition-all duration-300 ease-out text-left ${card.cardClass}`}
                >
                  <div className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${card.topBar} opacity-75 group-hover:opacity-100 transition-opacity duration-300 overflow-hidden`}>
                    <motion.div
                      animate={{ x: ['-100%', '200%'] }}
                      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: (index % 3) * 0.35, repeatDelay: 0.7 }}
                      className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/90 to-transparent"
                    />
                  </div>
                  <div className={`absolute -top-12 -right-12 w-36 h-36 rounded-full blur-3xl opacity-15 dark:opacity-35 group-hover:opacity-30 dark:group-hover:opacity-75 transition-opacity duration-300 pointer-events-none ${card.glow}`} />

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

      {/* Interactive ROI / Revenue Recovery Calculator */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="py-20 lg:py-28 bg-slate-50 dark:bg-[#0A101D] border-t border-slate-200 dark:border-slate-800"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-700 dark:text-teal-300 text-xs font-medium uppercase tracking-wider mb-4">
              <DollarSign className="w-4 h-4 animate-pulse" /> ROI Calculator
            </div>
            <h2 className="text-3xl sm:text-4xl font-normal text-slate-900 dark:text-white tracking-tight mb-4">
              How Much Revenue Are You Leaving on the Table?
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-base max-w-2xl mx-auto">
              Calculate the extra monthly profit you recover by having sub-second AI follow-ups across YouTube, Facebook, LinkedIn, Twitter, Instagram & Social.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="p-6 sm:p-10 rounded-3xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-xl dark:shadow-2xl backdrop-blur-xl grid grid-cols-1 md:grid-cols-12 gap-8"
          >
            {/* Sliders */}
            <div className="md:col-span-7 space-y-6">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Monthly Inquiries (Across All Channels):</span>
                  <span className="text-base font-medium text-teal-600 dark:text-teal-400 font-mono">{monthlyLeads} leads</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="2000"
                  step="50"
                  value={monthlyLeads}
                  onChange={e => setMonthlyLeads(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-teal-600 dark:accent-teal-400"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                  <span>50</span>
                  <span>500</span>
                  <span>1,000</span>
                  <span>2,000+</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Average Deal / Order Value (₹):</span>
                  <span className="text-base font-medium text-emerald-600 dark:text-emerald-400 font-mono">₹{avgDealValue.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min="500"
                  max="50000"
                  step="500"
                  value={avgDealValue}
                  onChange={e => setAvgDealValue(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-600 dark:accent-emerald-400"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                  <span>₹500</span>
                  <span>₹10,000</span>
                  <span>₹25,000</span>
                  <span>₹50,000</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Current Manual Close Rate:</span>
                  <span className="text-base font-medium text-cyan-600 dark:text-cyan-300 font-mono">{currentCloseRate}%</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="20"
                  step="1"
                  value={currentCloseRate}
                  onChange={e => setCurrentCloseRate(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-600 dark:accent-cyan-400"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                  <span>2% (Slow manual)</span>
                  <span>10%</span>
                  <span>20% (Optimized)</span>
                </div>
              </div>
            </div>

            {/* Calculated Results */}
            <div className="md:col-span-5 p-6 rounded-2xl bg-gradient-to-br from-slate-50 to-teal-50/40 dark:from-slate-950 dark:to-slate-900 border border-teal-200 dark:border-teal-500/30 flex flex-col justify-between">
              <div>
                <span className="text-xs uppercase font-medium text-teal-700 dark:text-teal-400 tracking-wider block mb-1">
                  Estimated Monthly Recovery
                </span>
                <div className="text-3xl sm:text-4xl font-medium text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-emerald-600 dark:from-teal-400 dark:to-emerald-300 my-2">
                  +₹{recoveredRevenue.toLocaleString('en-IN')}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  Additional revenue recovered every single month by stopping dropped inquiries with AI instant response.
                </p>

                <div className="space-y-2 py-3 border-y border-slate-200 dark:border-slate-800 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Current Closed Deals:</span>
                    <span className="font-medium text-slate-900 dark:text-slate-200">{currentDeals} orders</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">With DhandaGrow AI CRM:</span>
                    <span className="font-medium text-teal-600 dark:text-teal-400">{newDeals} orders ({improvedCloseRate}%)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Extra Won Orders:</span>
                    <span className="font-medium text-emerald-600 dark:text-emerald-400">+{extraDeals} deals/mo</span>
                  </div>
                </div>
              </div>

              <Button
                className="mt-6 w-full h-12 text-white font-medium rounded-xl shadow-[0_0_25px_rgba(240,68,155,0.35)] transition-all hover:scale-[1.02] active:scale-98 border-0 hover:opacity-95 animate-shimmer-btn"
                style={{
                  background: "linear-gradient(90deg, #fc9a5d 0%, #f0449b 35%, #be32ff 70%, #7d36fa 100%)",
                }}
                asChild
              >
                <Link href="/download">Unlock This Revenue Now</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* Comparison: Excel & Old CRMs vs DhandaGrow AI Lead CRM */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="py-20 lg:py-28 bg-white dark:bg-[#070B14] border-t border-slate-200 dark:border-slate-800"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="text-xs font-medium text-teal-600 dark:text-teal-400 uppercase tracking-widest block mb-3">
              Why Indian Businesses Are Switching
            </span>
            <h2 className="text-3xl sm:text-4xl font-normal text-slate-900 dark:text-white tracking-tight mb-4">
              Traditional CRMs Weren’t Built for Modern Social Media Selling.
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-base">
              Traditional enterprise CRMs cost ₹30,000/month, don&apos;t ingest YouTube or Instagram comments, and require complex configurations. DhandaGrow AI connects all 6 platforms in 60 seconds.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="overflow-x-auto"
          >
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800">
                  <th className="py-4 px-4 text-sm font-medium text-slate-600 dark:text-slate-400">Capability</th>
                  <th className="py-4 px-4 text-sm font-medium text-slate-600 dark:text-slate-400">Spreadsheets / Excel</th>
                  <th className="py-4 px-4 text-sm font-medium text-slate-600 dark:text-slate-400">HubSpot / Zoho</th>
                  <th className="py-4 px-4 text-sm font-medium text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-500/10 rounded-t-xl">
                    DhandaGrow AI Leads CRM
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80 text-xs sm:text-sm">
                <tr>
                  <td className="py-4 px-4 font-medium text-slate-800 dark:text-slate-300">All-Channel Auto-Sync (Social, IG, YouTube, FB, LinkedIn, X)</td>
                  <td className="py-4 px-4 text-slate-500">❌ Manual copy-paste</td>
                  <td className="py-4 px-4 text-slate-600 dark:text-slate-400">⚠️ Expensive separate plugins</td>
                  <td className="py-4 px-4 font-medium text-teal-700 dark:text-teal-300 bg-teal-50/50 dark:bg-teal-500/5">✅ Native 1-Click All-in-One API Sync</td>
                </tr>
                <tr>
                  <td className="py-4 px-4 font-medium text-slate-800 dark:text-slate-300">Hinglish & Regional AI Understanding</td>
                  <td className="py-4 px-4 text-slate-500">❌ None</td>
                  <td className="py-4 px-4 text-slate-500">❌ English only bots</td>
                  <td className="py-4 px-4 font-medium text-teal-700 dark:text-teal-300 bg-teal-50/50 dark:bg-teal-500/5">✅ Native AI Hinglish</td>
                </tr>
                <tr>
                  <td className="py-4 px-4 font-medium text-slate-800 dark:text-slate-300">Instant Lead Scoring (0-100%)</td>
                  <td className="py-4 px-4 text-slate-500">❌ None</td>
                  <td className="py-4 px-4 text-slate-600 dark:text-slate-400">⚠️ Complex rule builders only</td>
                  <td className="py-4 px-4 font-medium text-teal-700 dark:text-teal-300 bg-teal-50/50 dark:bg-teal-500/5">✅ Autonomous AI Intent Detection</td>
                </tr>
                <tr>
                  <td className="py-4 px-4 font-medium text-slate-800 dark:text-slate-300">UPI QR & In-Chat Checkout</td>
                  <td className="py-4 px-4 text-slate-500">❌ Manual screenshots</td>
                  <td className="py-4 px-4 text-slate-600 dark:text-slate-400">⚠️ Stripe only (US-centric)</td>
                  <td className="py-4 px-4 font-medium text-teal-700 dark:text-teal-300 bg-teal-50/50 dark:bg-teal-500/5">✅ Razorpay & Instant UPI Links</td>
                </tr>
                <tr>
                  <td className="py-4 px-4 font-medium text-slate-800 dark:text-slate-300">Automated Follow-Up Sequences</td>
                  <td className="py-4 px-4 text-slate-500">❌ 100% forgotten</td>
                  <td className="py-4 px-4 text-slate-600 dark:text-slate-400">⚠️ Requires custom Zapier/API</td>
                  <td className="py-4 px-4 font-medium text-teal-700 dark:text-teal-300 bg-teal-50/50 dark:bg-teal-500/5">✅ Built-in 24h & 48h Multi-Channel Nudges</td>
                </tr>
              </tbody>
            </table>
          </motion.div>
        </div>
      </motion.section>

      {/* Feature Showcase & Expansion Sections */}
      <FeatureShowcaseSection feature="crm" />
      <FeatureExpansionSections feature="crm" />

      {/* Bottom CTA */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="py-24 bg-gradient-to-b from-slate-50 to-white dark:from-[#070B14] dark:to-[#04070D] text-center text-slate-900 dark:text-white relative overflow-hidden"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-teal-500/10 blur-[150px] rounded-full pointer-events-none -z-10" />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-700 dark:text-teal-400 text-xs font-medium uppercase tracking-wider mb-6">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Start Free Today
          </div>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-normal tracking-tight mb-5 leading-tight">
            Stop Losing Sales in Your DMs &amp; Comments. Start Closing Them with AI.
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-lg mb-8 max-w-2xl mx-auto">
            Join hundreds of Indian brands, boutiques, and agencies scaling with DhandaGrow AI Leads CRM across YouTube, Facebook, LinkedIn, Twitter, Instagram &amp; Social.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Button
              size="lg"
              className="w-full sm:w-auto h-12 sm:h-14 px-8 sm:px-10 text-sm sm:text-base rounded-full text-white font-medium shadow-[0_0_40px_rgba(240,68,155,0.4)] transition-all hover:scale-105 active:scale-95 border-0 hover:opacity-95 animate-shimmer-btn"
              style={{
                background: "linear-gradient(90deg, #fc9a5d 0%, #f0449b 35%, #be32ff 70%, #7d36fa 100%)",
              }}
              asChild
            >
              <Link href="/download">Launch Leads CRM Free</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="w-full sm:w-auto h-12 sm:h-14 px-7 sm:px-8 text-sm sm:text-base rounded-full border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/80 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 hover:scale-103 active:scale-97 transition-all"
              asChild
            >
              <Link href="/features/marketing-agent">Explore Marketing AI</Link>
            </Button>
          </div>
        </motion.div>
      </motion.section>

      <Footer />
    </main>
  );
}
