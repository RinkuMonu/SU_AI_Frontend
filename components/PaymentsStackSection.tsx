'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/context/LanguageContext';

import {
  Zap,
  Sparkles,
  TrendingUp,
  ArrowRight,
  Users,
  Smartphone,
  Globe,
  Megaphone,
  Video,
  Camera,
  MessageSquare,
  FileText,
  CheckCircle2,
  Share2,
  Target,
  BarChart3,
  Bot,
  Send,
  Layers,
  ShoppingBag,
  Calendar
} from 'lucide-react';

export type TabType = 'facebook' | 'instagram' | 'linkedin' | 'threads' | 'snapchat' | 'pinterest' | 'twitter' | 'telegram' | 'youtube';

// Brand Social Icons
const YoutubeIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);
const ThreadsIcon = ({ className }: { className?: string }) => (
  <img
    src="https://cdn.simpleicons.org/threads/808080?utm_source=chatgpt.com"
    alt="Threads"
    className={className}
  />
);

const SnapchatIcon = ({
  className,
  outlined = false,
}: {
  className?: string;
  outlined?: boolean;
}) => (
  <svg
    viewBox="0 0 24 24"
    fill={outlined ? '#FFFFFF' : 'currentColor'}
    stroke={outlined ? '#111827' : 'none'}
    strokeWidth={outlined ? 1.5 : 0}
    strokeLinejoin="round"
    style={outlined ? { paintOrder: 'stroke fill' } : undefined}
    aria-hidden="true"
    className={className}
  >
    <path d="M12 2C8.4 2 6.5 4.4 6.5 8.2C6.5 9.2 6.65 10.1 6.75 10.6C6.1 10.4 5.55 10.35 5.15 10.55C4.55 10.85 4.45 11.55 4.95 11.95C5.45 12.35 6.05 12.6 6.25 13.05C6.45 13.55 5.8 14.55 4.75 15.55C3.9 16.35 2.9 16.85 2.4 17.05C1.95 17.25 1.85 17.75 2.25 18.05C2.8 18.45 3.7 18.75 4.55 18.95C4.8 19 4.95 19.2 5 19.5C5.08 19.95 5.25 20.3 5.65 20.35C6.15 20.42 6.85 20.15 7.6 20.35C8.55 20.6 9.65 21.85 12 21.85C14.35 21.85 15.45 20.6 16.4 20.35C17.15 20.15 17.85 20.42 18.35 20.35C18.75 20.3 18.92 19.95 19 19.5C19.05 19.2 19.2 19 19.45 18.95C20.3 18.75 21.2 18.45 21.75 18.05C22.15 17.75 22.05 17.25 21.6 17.05C21.1 16.85 20.1 16.35 19.25 15.55C18.2 14.55 17.55 13.55 17.75 13.05C17.95 12.6 18.55 12.35 19.05 11.95C19.55 11.55 19.45 10.85 18.85 10.55C18.45 10.35 17.9 10.4 17.25 10.6C17.35 10.1 17.5 9.2 17.5 8.2C17.5 4.4 15.6 2 12 2Z" />
  </svg>
);
const FacebookIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const InstagramIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
  </svg>
);

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
  </svg>
);

const PinterestIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 0C5.373 0 0 5.372 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146 1.124.347 2.317.535 3.554.535 6.627 0 12-5.373 12-12C24 5.372 18.627 0 12 0z" />
  </svg>
);

const XTwitterIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const TelegramIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.121l-6.871 4.326-2.962-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.832.942z" />
  </svg>
);

interface SubItem {
  id: string;
  navTitle: string;
  heading: string;
  inputCard: {
    label: string;
    flag: string;
    value: string;
    badge: string;
  };
  hubIcon: React.ReactNode;
  outputCard: {
    title: string;
    status: string;
    progressText: string;
    items: {
      icon: React.ReactNode;
      label: string;
      value: string;
    }[];
  };
  benefits: {
    icon: React.ReactNode;
    title: string;
    desc: string;
  }[];
}

interface SectionCategory {
  id: TabType;
  label: string;
  badge: string;
  description: string;
  themeColor: string;
  themeGradient: string;
  icon: (props: { className?: string }) => React.ReactNode;
  subItems: SubItem[];
}

const sectionsData: SectionCategory[] = [
  {
    id: 'facebook',
    label: 'Facebook',
    badge: 'Meta Ads & Page Growth Engine',
    description: 'Scale your business on Facebook with AI-automated high-ROAS ad creatives, smart local targeting, and automated community posting.',
    themeColor: '#1877F2',
    themeGradient: 'linear-gradient(135deg, #1877F2 0%, #0866FF 50%, #0052CC 100%)',
    icon: FacebookIcon,
    subItems: [
      {
        id: 'facebook-ads',
        navTitle: 'AI Ad Campaigns & Creatives',
        heading: 'AI High-ROAS Facebook & Meta Ads',
        inputCard: {
          label: 'Campaign Objective & Budget',
          flag: '📢',
          value: '₹1,500/day • Direct WhatsApp Leads',
          badge: 'Meta Ads Input'
        },
        hubIcon: <FacebookIcon className="w-6 h-6 text-white" />,
        outputCard: {
          title: 'Meta Campaign Optimization',
          status: 'AI Running & Converting',
          progressText: 'Expected ROAS: 4.8x',
          items: [
            {
              icon: <Target className="w-4 h-4 text-[#1877F2]" />,
              label: 'Audience Targeting',
              value: 'High-Intent Indian Buyers (Tier 1 & 2)'
            },
            {
              icon: <Video className="w-4 h-4 text-[#1877F2]" />,
              label: 'Ad Creative Engine',
              value: 'High-Converting Video & Hinglish Copy'
            },
            {
              icon: <Zap className="w-4 h-4 text-[#1877F2]" />,
              label: 'Cost Per Lead',
              value: '₹18.40 (62% cheaper than avg)'
            },
            {
              icon: <Smartphone className="w-4 h-4 text-[#1877F2]" />,
              label: 'Lead Delivery',
              value: 'Instant WhatsApp CRM Sync'
            }
          ]
        },
        benefits: [
          {
            icon: <TrendingUp className="w-5 h-5 text-[#1877F2]" />,
            title: '4.8x Higher Return on Ad Spend',
            desc: 'AI tests dozens of hooks, headlines, and angles to find winning ads.'
          },
          {
            icon: <Bot className="w-5 h-5 text-[#1877F2]" />,
            title: 'Automated 1-Click Launch',
            desc: 'Create and launch Meta Ads without needing an expensive marketing agency.'
          },
          {
            icon: <MessageSquare className="w-5 h-5 text-[#1877F2]" />,
            title: 'Direct WhatsApp Leads',
            desc: 'Route customer enquiries directly to your sales team in seconds.'
          }
        ]
      },
      {
        id: 'facebook-page',
        navTitle: 'Automated Page Engagement',
        heading: 'Facebook Page & Community Growth Engine',
        inputCard: {
          label: 'Content Schedule & Goal',
          flag: '📅',
          value: 'Daily 10:00 AM • Organic Reach',
          badge: 'Scheduled'
        },
        hubIcon: <FacebookIcon className="w-6 h-6 text-white" />,
        outputCard: {
          title: 'Meta Distribution Engine',
          status: 'Active & Publishing',
          progressText: '140K+ Monthly Reach',
          items: [
            {
              icon: <Layers className="w-4 h-4 text-[#1877F2]" />,
              label: 'Post Format',
              value: 'Regional Festival & Offer Posts'
            },
            {
              icon: <BarChart3 className="w-4 h-4 text-[#1877F2]" />,
              label: 'Viral Score',
              value: '94/100 Engagement Index'
            },
            {
              icon: <Bot className="w-4 h-4 text-[#1877F2]" />,
              label: 'Auto Comment Reply',
              value: 'Replies within 8 seconds'
            },
            {
              icon: <Users className="w-4 h-4 text-[#1877F2]" />,
              label: 'Follower Growth',
              value: '+2,450 Organic Followers/Month'
            }
          ]
        },
        benefits: [
          {
            icon: <CheckCircle2 className="w-5 h-5 text-[#1877F2]" />,
            title: 'Consistent Daily Presence',
            desc: 'Never run out of creative business posts and festival wishes.'
          },
          {
            icon: <MessageSquare className="w-5 h-5 text-[#1877F2]" />,
            title: 'Instant Comment Conversion',
            desc: 'Automatically reply to comments with product details and order links.'
          },
          {
            icon: <Globe className="w-5 h-5 text-[#1877F2]" />,
            title: 'Hinglish & Regional AI',
            desc: 'Craft authentic posts in Hindi, Hinglish, English, or regional languages.'
          }
        ]
      }
    ]
  },
  {
    id: 'instagram',
    label: 'Instagram',
    badge: 'Viral Reels & Creator Studio',
    description: 'Skyrocket your brand visibility on Instagram with 9:16 viral reels, stunning product posts, and 24/7 automated DM sales funnels.',
    themeColor: '#E1306C',
    themeGradient: 'linear-gradient(135deg, #833AB4 0%, #FD1D1D 50%, #FCB045 100%)',
    icon: InstagramIcon,
    subItems: [
      {
        id: 'instagram-reels',
        navTitle: 'AI Viral Reels & Posts',
        heading: 'AI Viral Reels & 9:16 Video Maker',
        inputCard: {
          label: 'Product URL / Video Idea',
          flag: '🎬',
          value: 'Product Launch • Trending Audio',
          badge: 'AI Reel Input'
        },
        hubIcon: <InstagramIcon className="w-6 h-6 text-white" />,
        outputCard: {
          title: 'Instagram Algorithm Engine',
          status: 'Viral Potential: High',
          progressText: 'Viral Index: 96/100',
          items: [
            {
              icon: <Zap className="w-4 h-4 text-[#E1306C]" />,
              label: '3-Second Hook',
              value: 'High-Retention Visual Opening'
            },
            {
              icon: <Sparkles className="w-4 h-4 text-[#E1306C]" />,
              label: 'AI Hinglish Voiceover',
              value: 'Natural Studio Quality Audio'
            },
            {
              icon: <TrendingUp className="w-4 h-4 text-[#E1306C]" />,
              label: 'Trending Sound',
              value: 'Top 1% Instagram Audio Sync'
            },
            {
              icon: <Share2 className="w-4 h-4 text-[#E1306C]" />,
              label: 'Hashtags & Captions',
              value: '#DhandaGrow #BusinessIndia'
            }
          ]
        },
        benefits: [
          {
            icon: <TrendingUp className="w-5 h-5 text-[#E1306C]" />,
            title: '10x Organic Reel Views',
            desc: 'Algorithm-optimized reels designed to hit the Instagram Explore feed.'
          },
          {
            icon: <Camera className="w-5 h-5 text-[#E1306C]" />,
            title: 'Zero Camera Shyness',
            desc: 'Generate viral AI avatars or faceless product showcase reels effortlessly.'
          },
          {
            icon: <Sparkles className="w-5 h-5 text-[#E1306C]" />,
            title: 'Dynamic Captions & Subtitles',
            desc: 'Auto-styled animated subtitles that keep viewers hooked till the end.'
          }
        ]
      },
      {
        id: 'instagram-dm-funnel',
        navTitle: 'Auto DM & Comment Funnel',
        heading: '24/7 AI Direct Message Sales Pipeline',
        inputCard: {
          label: 'Reel Comment Trigger',
          flag: '💬',
          value: 'Comment "BUY" or "PRICE"',
          badge: 'Trigger Event'
        },
        hubIcon: <InstagramIcon className="w-6 h-6 text-white" />,
        outputCard: {
          title: 'Instagram Conversion Funnel',
          status: 'Auto-Responded in 0.3s',
          progressText: '38% Chat-to-Sale Rate',
          items: [
            {
              icon: <Send className="w-4 h-4 text-[#E1306C]" />,
              label: 'Public Comment Reply',
              value: '"Check your DM! Sent catalog 📩"'
            },
            {
              icon: <MessageSquare className="w-4 h-4 text-[#E1306C]" />,
              label: 'Direct Message',
              value: 'Product Link + 15% Off Coupon'
            },
            {
              icon: <Users className="w-4 h-4 text-[#E1306C]" />,
              label: 'Lead Capture',
              value: 'WhatsApp Number & Name Saved'
            },
            {
              icon: <Zap className="w-4 h-4 text-[#E1306C]" />,
              label: 'Instant Checkout',
              value: 'UPI / Razorpay Link Dispatched'
            }
          ]
        },
        benefits: [
          {
            icon: <Bot className="w-5 h-5 text-[#E1306C]" />,
            title: 'Turn Followers into Paying Customers',
            desc: 'Automatically message anyone who comments on your reels or posts.'
          },
          {
            icon: <Zap className="w-5 h-5 text-[#E1306C]" />,
            title: 'Zero Missed Sales Inquiries',
            desc: 'AI handles customer DMs even while you sleep or focus on business.'
          },
          {
            icon: <TrendingUp className="w-5 h-5 text-[#E1306C]" />,
            title: '3x Higher Conversion',
            desc: 'Fast conversational checkout reduces cart abandonment dramatically.'
          }
        ]
      }
    ]
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    badge: 'B2B Leads & Thought Leadership',
    description: 'Win high-ticket corporate clients, enterprise partnerships, and establish unmatched industry authority with AI viral carousels and outreach.',
    themeColor: '#0A66C2',
    themeGradient: 'linear-gradient(135deg, #0A66C2 0%, #004182 100%)',
    icon: LinkedinIcon,
    subItems: [
      {
        id: 'linkedin-b2b',
        navTitle: 'B2B Lead Generation',
        heading: 'Verified B2B Decision-Maker Pipeline',
        inputCard: {
          label: 'Target Decision-Maker Filter',
          flag: '💼',
          value: 'Founders & MDs • Manufacturing & Retail',
          badge: 'B2B Filter'
        },
        hubIcon: <LinkedinIcon className="w-6 h-6 text-white" />,
        outputCard: {
          title: 'B2B Prospecting & Verification',
          status: 'Pipeline Active & Warm',
          progressText: '98% Inbox Delivery',
          items: [
            {
              icon: <Users className="w-4 h-4 text-[#0A66C2]" />,
              label: 'Verified Prospects',
              value: '1,250+ Active Indian MDs & Founders'
            },
            {
              icon: <FileText className="w-4 h-4 text-[#0A66C2]" />,
              label: 'Personalized InMail',
              value: 'Custom tailored B2B pitch generated'
            },
            {
              icon: <CheckCircle2 className="w-4 h-4 text-[#0A66C2]" />,
              label: 'Meeting Conversion',
              value: '18 Direct Discovery Calls Booked'
            },
            {
              icon: <BarChart3 className="w-4 h-4 text-[#0A66C2]" />,
              label: 'Projected Value',
              value: '₹24.5 Lakhs Pipeline Deal Flow'
            }
          ]
        },
        benefits: [
          {
            icon: <Users className="w-5 h-5 text-[#0A66C2]" />,
            title: 'Close High-Ticket Clients',
            desc: 'Reach actual business decision-makers who have real purchasing budgets.'
          },
          {
            icon: <Bot className="w-5 h-5 text-[#0A66C2]" />,
            title: 'Personalized at Scale',
            desc: 'AI references their recent posts and company updates for ultra-high replies.'
          },
          {
            icon: <TrendingUp className="w-5 h-5 text-[#0A66C2]" />,
            title: '5x More Discovery Calls',
            desc: 'Fill your business sales calendar with qualified corporate inquiries.'
          }
        ]
      },
      {
        id: 'linkedin-carousels',
        navTitle: 'Viral PDF Carousels & Decks',
        heading: 'Thought Leadership & Multi-Slide Decks',
        inputCard: {
          label: 'Business Case Study / Idea',
          flag: '📊',
          value: '"How We Scaled From 10 to 500 Daily Orders"',
          badge: 'Topic Input'
        },
        hubIcon: <LinkedinIcon className="w-6 h-6 text-white" />,
        outputCard: {
          title: 'LinkedIn Authority Builder',
          status: 'Carousel Ready to Post',
          progressText: '5.2x Higher Impressions',
          items: [
            {
              icon: <Layers className="w-4 h-4 text-[#0A66C2]" />,
              label: 'PDF Carousel Slides',
              value: '7 Aesthetic Multi-Slide Story Deck'
            },
            {
              icon: <Zap className="w-4 h-4 text-[#0A66C2]" />,
              label: 'Pattern-Interrupt Hook',
              value: 'Bold, insightful opening statement'
            },
            {
              icon: <Globe className="w-4 h-4 text-[#0A66C2]" />,
              label: 'Organic Reach',
              value: 'Shared across B2B founder networks'
            },
            {
              icon: <MessageSquare className="w-4 h-4 text-[#0A66C2]" />,
              label: 'Inbound Inquiries',
              value: 'Generates organic inbound messages'
            }
          ]
        },
        benefits: [
          {
            icon: <Sparkles className="w-5 h-5 text-[#0A66C2]" />,
            title: 'Instant Industry Authority',
            desc: 'Position yourself and your company as the undisputed leader in your niche.'
          },
          {
            icon: <FileText className="w-5 h-5 text-[#0A66C2]" />,
            title: 'Automated Multi-Slide PDFs',
            desc: 'Generate beautifully formatted PDF slide documents in 1 single click.'
          },
          {
            icon: <ArrowRight className="w-5 h-5 text-[#0A66C2]" />,
            title: 'Inbound Deal Flow',
            desc: 'Attract investors, partners, and high-value buyers directly to your inbox.'
          }
        ]
      }
    ]
  },
  {
    id: 'threads',
    label: 'Threads',
    badge: 'Viral Conversational Growth',
    description: 'Tap into Meta’s fast-growing text community with AI-written viral hooks, hot takes, and effortless Instagram audience cross-pollination.',
    themeColor: '#94A3B8',
    themeGradient: 'linear-gradient(135deg, #2a2a2a 0%, #101010 60%, #000000 100%)',
    icon: ThreadsIcon,
    subItems: [
      {
        id: 'threads-viral',
        navTitle: 'Viral Discussions & Hot Takes',
        heading: 'AI Micro-Conversations & Viral Hot Takes',
        inputCard: {
          label: 'Topic Hook & Industry Perspective',
          flag: '🗣️',
          value: 'D2C Brand Secrets • High-Curiosity Hook',
          badge: 'Threads Input'
        },
        hubIcon: <ThreadsIcon className="w-6 h-6 text-white" />,
        outputCard: {
          title: 'Threads Algorithm Discussion Multiplier',
          status: 'Trending in Brand Feeds',
          progressText: 'Viral Engagement: 96%',
          items: [
            {
              icon: <Target className="w-4 h-4 text-[#101010]" />,
              label: 'Pattern-Interrupt Hook',
              value: 'High-Curiosity Opening Line'
            },
            {
              icon: <MessageSquare className="w-4 h-4 text-[#101010]" />,
              label: 'Discussion Prompt',
              value: 'Triggers 45+ Replies per Hour'
            },
            {
              icon: <Share2 className="w-4 h-4 text-[#101010]" />,
              label: 'Instagram Cross-Traffic',
              value: 'Direct Profile Visits Boost (+64%)'
            },
            {
              icon: <Users className="w-4 h-4 text-[#101010]" />,
              label: 'Follower Velocity',
              value: '+820 New Engaged Followers'
            }
          ]
        },
        benefits: [
          {
            icon: <TrendingUp className="w-5 h-5 text-[#101010]" />,
            title: 'Zero-Friction Text Virality',
            desc: 'Rank high on Meta’s algorithm without needing to record videos or design complex graphics.'
          },
          {
            icon: <Sparkles className="w-5 h-5 text-[#101010]" />,
            title: 'Direct Instagram Audience Lift',
            desc: 'Cross-post your top Threads seamlessly into Instagram Stories and feed for double exposure.'
          },
          {
            icon: <Users className="w-5 h-5 text-[#101010]" />,
            title: 'High-Trust Founder Branding',
            desc: 'Build authentic human connection with your buyers through real-time discussions.'
          }
        ]
      },
      {
        id: 'threads-community',
        navTitle: 'Daily Engagement & Niche Reply Bot',
        heading: 'Automated Brand Persona & Community Growth',
        inputCard: {
          label: 'Brand Tone & Response Trigger',
          flag: '💬',
          value: 'Witty & Helpful • Auto-Reply to Mentions',
          badge: 'Active Persona'
        },
        hubIcon: <ThreadsIcon className="w-6 h-6 text-white" />,
        outputCard: {
          title: 'Threads 24/7 Community Presence',
          status: 'Top Mentioned in Niche',
          progressText: 'Reply Response Time: < 30s',
          items: [
            {
              icon: <Bot className="w-4 h-4 text-[#101010]" />,
              label: 'Smart Keyword Listener',
              value: 'Tracks product searches & pain points'
            },
            {
              icon: <Zap className="w-4 h-4 text-[#101010]" />,
              label: 'Conversational Soft-Sell',
              value: 'Directs warm inquiries to link-in-bio'
            },
            {
              icon: <TrendingUp className="w-4 h-4 text-[#101010]" />,
              label: 'Post Velocity',
              value: '3 Optimized Daily Drops (Peak Times)'
            },
            {
              icon: <CheckCircle2 className="w-4 h-4 text-[#101010]" />,
              label: 'Anti-Spam Safety',
              value: '100% Meta Graph API Compliant'
            }
          ]
        },
        benefits: [
          {
            icon: <CheckCircle2 className="w-5 h-5 text-[#101010]" />,
            title: 'Consistent Daily Visibility',
            desc: 'Stay relevant every single day without spending hours manually brainstorming posts.'
          },
          {
            icon: <MessageSquare className="w-5 h-5 text-[#101010]" />,
            title: 'Turn Debates into Customers',
            desc: 'Engage with people asking for product recommendations right when they need help.'
          },
          {
            icon: <Globe className="w-5 h-5 text-[#101010]" />,
            title: 'Automated Cross-Platform Sync',
            desc: 'Repurpose high-performing X threads to Threads with 1 single click.'
          }
        ]
      }
    ]
  },
  {
    id: 'snapchat',
    label: 'Snapchat',
    badge: 'Gen-Z Stories & Spotlight Video',
    description: 'Dominate Gen-Z and millennial discovery with AI-generated vertical Spotlight clips, interactive AR story filters, and hyper-local retail footfall ads.',
    themeColor: '#D99800',
    themeGradient: 'linear-gradient(135deg, #FFFC00 0%, #FFD600 50%, #FF9900 100%)',
    icon: SnapchatIcon,
    subItems: [
      {
        id: 'snapchat-spotlight',
        navTitle: 'AI Spotlight Viral 9:16 Videos',
        heading: 'AI Vertical Video & Gen-Z Spotlight Engine',
        inputCard: {
          label: 'Product Showcase & Sound Beat',
          flag: '👻',
          value: '9:16 Gen-Z Aesthetic • Trending Beats',
          badge: 'Spotlight Mode'
        },
        hubIcon: <SnapchatIcon className="w-6 h-6 text-black" />,
        outputCard: {
          title: 'Snapchat Spotlight Discovery Algorithm',
          status: 'Viral Spotlight Distribution',
          progressText: 'Projected Plays: 450K+ Views',
          items: [
            {
              icon: <Video className="w-4 h-4 text-[#D99800]" />,
              label: 'Video Format',
              value: '9:16 Fullscreen Instant Dynamic Hook'
            },
            {
              icon: <Sparkles className="w-4 h-4 text-[#D99800]" />,
              label: 'Trending Audio Sync',
              value: 'Matched to Top Trending India Audio'
            },
            {
              icon: <ShoppingBag className="w-4 h-4 text-[#D99800]" />,
              label: 'Swipe-Up Store Link',
              value: 'Direct to WhatsApp / Shopify Checkout'
            },
            {
              icon: <TrendingUp className="w-4 h-4 text-[#D99800]" />,
              label: 'Completion Rate',
              value: '84.6% (Top 5% on Platform)'
            }
          ]
        },
        benefits: [
          {
            icon: <Users className="w-5 h-5 text-[#D99800]" />,
            title: 'Reach 100M+ Active Gen-Z Shoppers',
            desc: 'Tap into India’s fastest-growing young consumer audience with high disposable intent.'
          },
          {
            icon: <Video className="w-5 h-5 text-[#D99800]" />,
            title: 'Zero Camera Shyness',
            desc: 'AI generates stunning animated product videos with realistic voiceovers and subtitles automatically.'
          },
          {
            icon: <TrendingUp className="w-5 h-5 text-[#D99800]" />,
            title: 'High Organic Virality',
            desc: 'Spotlight gives brand-new accounts equal distribution based on watch time, not follower count.'
          }
        ]
      },
      {
        id: 'snapchat-ads',
        navTitle: 'Local Store Footfall & Snap Ads',
        heading: 'Hyper-Local Snap Ads & AR Filter Campaigns',
        inputCard: {
          label: 'Ad Budget & Store Location',
          flag: '📍',
          value: '₹500/day • 7km Radius Around Store',
          badge: 'Local Campaign'
        },
        hubIcon: <SnapchatIcon className="w-6 h-6 text-black" />,
        outputCard: {
          title: 'Snapchat Local Geo-Targeting Engine',
          status: 'Low-Cost High-Conversion Active',
          progressText: 'Avg CPC: ₹0.85 (Ultra Low)',
          items: [
            {
              icon: <Target className="w-4 h-4 text-[#D99800]" />,
              label: 'Local Pin-Code Filter',
              value: 'Shoppers within 15-min walk/drive'
            },
            {
              icon: <Zap className="w-4 h-4 text-[#D99800]" />,
              label: 'Swipe-to-Call / WhatsApp',
              value: '1-Tap Instant Chat with Store Owner'
            },
            {
              icon: <Users className="w-4 h-4 text-[#D99800]" />,
              label: 'Footfall Inquiries',
              value: '120+ Store Visit Inquiries / Week'
            },
            {
              icon: <BarChart3 className="w-4 h-4 text-[#D99800]" />,
              label: 'Ad Cost Efficiency',
              value: '3.8x Cheaper than Traditional Ads'
            }
          ]
        },
        benefits: [
          {
            icon: <Target className="w-5 h-5 text-[#D99800]" />,
            title: 'Fill Your Physical Store with Walk-Ins',
            desc: 'Target students, college crowds, and local shoppers right near your retail store.'
          },
          {
            icon: <BarChart3 className="w-5 h-5 text-[#D99800]" />,
            title: 'Unmatched Ad Cost Efficiency',
            desc: 'Snapchat ads cost significantly less per click than Facebook and Instagram in India.'
          },
          {
            icon: <Zap className="w-5 h-5 text-[#D99800]" />,
            title: 'Instant Swipe-to-WhatsApp Action',
            desc: 'Customers swipe up and directly start a conversation with you on WhatsApp.'
          }
        ]
      }
    ]
  },
  {
    id: 'pinterest',
    label: 'Pinterest',
    badge: 'Visual Search & E-Commerce Pins',
    description: 'Drive high-intent buyer traffic and passive sales with AI-generated 2:3 vertical pins, rich carousels, and keyword-ranked boards.',
    themeColor: '#E60023',
    themeGradient: 'linear-gradient(135deg, #E60023 0%, #AD081B 100%)',
    icon: PinterestIcon,
    subItems: [
      {
        id: 'pinterest-pins',
        navTitle: 'Viral Aesthetic Pins & Idea Pins',
        heading: 'AI-Generated High-Converting Pinterest Pins',
        inputCard: {
          label: 'Product Showcase & Aesthetic',
          flag: '📌',
          value: 'Home & Lifestyle • Viral Board',
          badge: 'AI Pin Input'
        },
        hubIcon: <PinterestIcon className="w-6 h-6 text-white" />,
        outputCard: {
          title: 'Pinterest Visual Discovery Engine',
          status: 'Ranked #1 in Visual Search',
          progressText: '2.8M+ Monthly Impressions',
          items: [
            {
              icon: <Target className="w-4 h-4 text-[#E60023]" />,
              label: 'Audience Intent',
              value: 'High-LTV Female & Home Buyers'
            },
            {
              icon: <Layers className="w-4 h-4 text-[#E60023]" />,
              label: 'Pin Format',
              value: '2:3 Vertical Pins & Rich Carousels'
            },
            {
              icon: <TrendingUp className="w-4 h-4 text-[#E60023]" />,
              label: 'Outbound Click Rate',
              value: '8.4% Direct Store Traffic'
            },
            {
              icon: <ShoppingBag className="w-4 h-4 text-[#E60023]" />,
              label: 'E-Commerce Sync',
              value: 'Direct Shopify & Amazon Links'
            }
          ]
        },
        benefits: [
          {
            icon: <TrendingUp className="w-5 h-5 text-[#E60023]" />,
            title: 'Long-Lasting Organic Traffic',
            desc: 'Unlike standard social feeds, Pins rank on Google and Pinterest search for up to 6+ months.'
          },
          {
            icon: <Sparkles className="w-5 h-5 text-[#E60023]" />,
            title: 'Automated 2:3 Visual Design',
            desc: 'Turn simple product photos into aesthetic, clickable Pinterest graphics in seconds.'
          },
          {
            icon: <ShoppingBag className="w-5 h-5 text-[#E60023]" />,
            title: 'Direct Store Conversions',
            desc: 'Send ready-to-buy shoppers straight to your product checkout or WhatsApp catalogue.'
          }
        ]
      },
      {
        id: 'pinterest-seo',
        navTitle: 'Keyword SEO Boards & Scheduler',
        heading: 'Automated Board Scheduling & Keyword SEO',
        inputCard: {
          label: 'Target Niche & Keywords',
          flag: '🔍',
          value: 'Daily 5:00 PM • Trending Keywords',
          badge: 'Scheduled'
        },
        hubIcon: <PinterestIcon className="w-6 h-6 text-white" />,
        outputCard: {
          title: 'Pinterest Algorithmic Distribution',
          status: 'Viral In Niche',
          progressText: 'Domain Authority: 92/100',
          items: [
            {
              icon: <Globe className="w-4 h-4 text-[#E60023]" />,
              label: 'Search Ranking',
              value: 'Top 3 for High-Volume Search Terms'
            },
            {
              icon: <BarChart3 className="w-4 h-4 text-[#E60023]" />,
              label: 'Save & Repin Rate',
              value: '14.2% (Viral Repin Velocity)'
            },
            {
              icon: <Bot className="w-4 h-4 text-[#E60023]" />,
              label: 'Smart Tag Generator',
              value: 'Top 20 Trending SEO Hashtags'
            },
            {
              icon: <Users className="w-4 h-4 text-[#E60023]" />,
              label: 'Audience Growth',
              value: '+18,500 Monthly Engaged Pinners'
            }
          ]
        },
        benefits: [
          {
            icon: <CheckCircle2 className="w-5 h-5 text-[#E60023]" />,
            title: 'Keyword-Rich Descriptions',
            desc: 'AI writes search-optimized Pin titles and descriptions that rank at the top of search.'
          },
          {
            icon: <Calendar className="w-5 h-5 text-[#E60023]" />,
            title: 'Hands-Free Daily Pinning',
            desc: 'Schedule dozens of fresh pins ahead of time with algorithmic interval pacing.'
          },
          {
            icon: <TrendingUp className="w-5 h-5 text-[#E60023]" />,
            title: 'Compounding Evergreen Sales',
            desc: 'Build passive discovery funnels that compound daily customer traffic over time.'
          }
        ]
      }
    ]
  },
  {
    id: 'twitter',
    label: 'X',
    badge: 'Viral Threads & Thought Leadership',
    description: 'Build an authoritative industry brand on X with AI-written viral threads, breaking news hooks, and 24/7 automated lead funnels.',
    themeColor: '#94A3B8',
    themeGradient: 'linear-gradient(135deg, #2c3540 0%, #0F1419 60%, #000000 100%)',
    icon: XTwitterIcon,
    subItems: [
      {
        id: 'twitter-threads',
        navTitle: 'Viral Threads & Hook Engine',
        heading: 'AI Viral X (Twitter) Threads & Storytelling',
        inputCard: {
          label: 'Topic / Industry Playbook',
          flag: '🧵',
          value: 'Business Growth • Viral Hook',
          badge: 'Thread Input'
        },
        hubIcon: <XTwitterIcon className="w-6 h-6 text-white" />,
        outputCard: {
          title: 'X Algorithm Retention Engine',
          status: 'Viral Probability: 95%',
          progressText: 'Projected Reach: 380K+',
          items: [
            {
              icon: <Zap className="w-4 h-4 text-[#0F1419]" />,
              label: 'Hook Strength',
              value: '98/100 (Instant Scroll Stopper)'
            },
            {
              icon: <TrendingUp className="w-4 h-4 text-[#0F1419]" />,
              label: 'Engagement Rate',
              value: '7.8% Retweet & Reply Ratio'
            },
            {
              icon: <Layers className="w-4 h-4 text-[#0F1419]" />,
              label: 'Thread Structure',
              value: '8-Part Narrative with Strong CTA'
            },
            {
              icon: <Share2 className="w-4 h-4 text-[#0F1419]" />,
              label: 'Bookmark Velocity',
              value: '1,800+ Bookmarks in 24 Hours'
            }
          ]
        },
        benefits: [
          {
            icon: <Zap className="w-5 h-5 text-[#0F1419]" />,
            title: 'High-Retention Narrative Hooks',
            desc: 'AI crafts compelling first-tweet hooks proven to maximize read-through and retweet rate.'
          },
          {
            icon: <Bot className="w-5 h-5 text-[#0F1419]" />,
            title: 'Instant Founder Branding',
            desc: 'Position yourself and your company as an industry authority without spending hours drafting.'
          },
          {
            icon: <MessageSquare className="w-5 h-5 text-[#0F1419]" />,
            title: 'Automated DM Lead Funnels',
            desc: 'Deliver links, PDFs, and lead magnets automatically to everyone who comments or retweets.'
          }
        ]
      },
      {
        id: 'twitter-growth',
        navTitle: 'Trend Jacking & Auto-Reply CRM',
        heading: 'Real-Time Trend Jacking & Auto-Engagement',
        inputCard: {
          label: 'Trending Keywords & Accounts',
          flag: '⚡',
          value: 'Tech & Market Trends • Auto-Monitor',
          badge: 'Active Monitor'
        },
        hubIcon: <XTwitterIcon className="w-6 h-6 text-white" />,
        outputCard: {
          title: 'X Smart Engagement Engine',
          status: 'Active & Listening',
          progressText: '500+ Qualified Interactions/Day',
          items: [
            {
              icon: <Target className="w-4 h-4 text-[#0F1419]" />,
              label: 'Influencer Tracking',
              value: 'Top 100 Industry Accounts'
            },
            {
              icon: <Bot className="w-4 h-4 text-[#0F1419]" />,
              label: 'Smart Reply Speed',
              value: 'Sub-60s on Key Viral Posts'
            },
            {
              icon: <Users className="w-4 h-4 text-[#0F1419]" />,
              label: 'Follower Conversion',
              value: '+3,200 High-Value Followers/Month'
            },
            {
              icon: <BarChart3 className="w-4 h-4 text-[#0F1419]" />,
              label: 'Profile Visits',
              value: '42K Monthly Profile Clicks'
            }
          ]
        },
        benefits: [
          {
            icon: <CheckCircle2 className="w-5 h-5 text-[#0F1419]" />,
            title: 'First-to-Reply Advantage',
            desc: 'Drop witty, insightful replies on trending viral posts to siphon massive attention.'
          },
          {
            icon: <Bot className="w-5 h-5 text-[#0F1419]" />,
            title: '24/7 Buying Intent Tracking',
            desc: 'Detect purchase-intent tweets and reply with personalized, helpful recommendations.'
          },
          {
            icon: <ArrowRight className="w-5 h-5 text-[#0F1419]" />,
            title: 'Effortless B2B Dealflow',
            desc: 'Turn casual Twitter conversations into high-ticket DM appointments and product sales.'
          }
        ]
      }
    ]
  },
  {
    id: 'telegram',
    label: 'Telegram',
    badge: 'Channel Broadcasts & Community AI Bot',
    description: 'Scale your VIP subscriber channel and automate group commerce with AI broadcast campaigns, instant alerts, and 24/7 smart customer service bots.',
    themeColor: '#229ED9',
    themeGradient: 'linear-gradient(135deg, #2AABEE 0%, #229ED9 100%)',
    icon: TelegramIcon,
    subItems: [
      {
        id: 'telegram-broadcast',
        navTitle: 'AI Channel Broadcasts & Alerts',
        heading: 'AI-Powered Telegram Broadcasts & Flash Sales',
        inputCard: {
          label: 'Broadcast Offer & Segment',
          flag: '📢',
          value: 'Flash Sale • VIP 25K Members',
          badge: 'Broadcast Input'
        },
        hubIcon: <TelegramIcon className="w-6 h-6 text-white" />,
        outputCard: {
          title: 'Telegram Channel Broadcast Engine',
          status: 'Instant 100% Delivery',
          progressText: 'Open Rate: 91%',
          items: [
            {
              icon: <Zap className="w-4 h-4 text-[#229ED9]" />,
              label: 'Delivery Speed',
              value: '< 3 Seconds to 25,000+ Members'
            },
            {
              icon: <TrendingUp className="w-4 h-4 text-[#229ED9]" />,
              label: 'Click-Through Rate',
              value: '34.6% Interactive Button Clicks'
            },
            {
              icon: <Bot className="w-4 h-4 text-[#229ED9]" />,
              label: 'Format Engine',
              value: 'Rich Markdown with Inline Buttons'
            },
            {
              icon: <CheckCircle2 className="w-4 h-4 text-[#229ED9]" />,
              label: 'Anti-Spam Score',
              value: '100% Whitelisted Delivery'
            }
          ]
        },
        benefits: [
          {
            icon: <TrendingUp className="w-5 h-5 text-[#229ED9]" />,
            title: '90%+ Read & Open Rate',
            desc: 'Telegram notifications enjoy near-100% open rates with zero algorithm throttling.'
          },
          {
            icon: <Sparkles className="w-5 h-5 text-[#229ED9]" />,
            title: 'Interactive Inline Buy Buttons',
            desc: 'Embed direct checkout buttons, product links, and UPI payments into every post.'
          },
          {
            icon: <Calendar className="w-5 h-5 text-[#229ED9]" />,
            title: 'Automated Drip Broadcasts',
            desc: 'Schedule daily updates, tips, and promotional drops without manual posting.'
          }
        ]
      },
      {
        id: 'telegram-bot',
        navTitle: '24/7 AI Community & Sales Bot',
        heading: 'Automated Group Moderator & Sales Concierge',
        inputCard: {
          label: 'Community Rules & FAQ',
          flag: '🤖',
          value: 'Auto-Welcome • Product Orders',
          badge: 'Active Bot'
        },
        hubIcon: <TelegramIcon className="w-6 h-6 text-white" />,
        outputCard: {
          title: 'Telegram AI Concierge Intelligence',
          status: '24/7 Online & Protecting',
          progressText: 'Resolved Inquiries: 99.2%',
          items: [
            {
              icon: <Users className="w-4 h-4 text-[#229ED9]" />,
              label: 'Community Protection',
              value: 'Instant Spam & Raid Shield'
            },
            {
              icon: <MessageSquare className="w-4 h-4 text-[#229ED9]" />,
              label: 'Response Speed',
              value: '< 1 Second Instant AI Reply'
            },
            {
              icon: <ShoppingBag className="w-4 h-4 text-[#229ED9]" />,
              label: 'Catalog Inquiries',
              value: 'Shares Live Prices & Buy Links'
            },
            {
              icon: <BarChart3 className="w-4 h-4 text-[#229ED9]" />,
              label: 'Leads Captured',
              value: '1,450 New Leads/Month'
            }
          ]
        },
        benefits: [
          {
            icon: <Bot className="w-5 h-5 text-[#229ED9]" />,
            title: 'Instant 24/7 Customer Support',
            desc: 'Answer product specs, shipping inquiries, and order queries in milliseconds.'
          },
          {
            icon: <CheckCircle2 className="w-5 h-5 text-[#229ED9]" />,
            title: 'Zero-Spam Community Shield',
            desc: 'Auto-detect and delete spam bots, scam links, and abusive messages instantly.'
          },
          {
            icon: <ShoppingBag className="w-5 h-5 text-[#229ED9]" />,
            title: 'Direct In-Chat Checkout',
            desc: 'Let customers browse your product catalogue and place orders without leaving Telegram.'
          }
        ]
      }
    ]
  },
  {
    id: 'youtube',
    label: 'YouTube',
    badge: 'Shorts & Long-Form Video Engine',
    description: 'Grow a high-converting video channel with AI-scripted YouTube Shorts, automated SEO chapters, high-CTR thumbnails, and 24/7 evergreen buyer discovery.',
    themeColor: '#FF0000',
    themeGradient: 'linear-gradient(135deg, #FF0000 0%, #CC0000 55%, #990000 100%)',
    icon: YoutubeIcon,
    subItems: [
      {
        id: 'youtube-shorts',
        navTitle: 'AI YouTube Shorts & Viral Hooks',
        heading: 'AI-Generated YouTube Shorts & Viral Scripting',
        inputCard: {
          label: 'Video Concept & Target Hook',
          flag: '🎬',
          value: 'High-Retention Script • 60-Sec Short',
          badge: 'Shorts Engine'
        },
        hubIcon: <YoutubeIcon className="w-6 h-6 text-white" />,
        outputCard: {
          title: 'YouTube Shorts Algorithm Accelerator',
          status: 'Viral on Shorts Shelf',
          progressText: 'Avg View Duration: 112%',
          items: [
            {
              icon: <Video className="w-4 h-4 text-[#FF0000]" />,
              label: 'Pattern-Interrupt Hook',
              value: '97/100 (Instant Curiosity Gap)'
            },
            {
              icon: <Sparkles className="w-4 h-4 text-[#FF0000]" />,
              label: 'AI B-Roll & Captions',
              value: 'Auto-Synced Bold Kinetic Subtitles'
            },
            {
              icon: <Users className="w-4 h-4 text-[#FF0000]" />,
              label: 'Subscribers Lift',
              value: '+2,400 Organic Subs / Week'
            },
            {
              icon: <TrendingUp className="w-4 h-4 text-[#FF0000]" />,
              label: 'Shorts Shelf Reach',
              value: '750K+ Algorithm Impressions'
            }
          ]
        },
        benefits: [
          {
            icon: <Video className="w-5 h-5 text-[#FF0000]" />,
            title: 'Dominate the YouTube Shorts Shelf',
            desc: 'Get discovered by millions of daily viewers without expensive cameras or video editing teams.'
          },
          {
            icon: <Sparkles className="w-5 h-5 text-[#FF0000]" />,
            title: 'High-Retention Script Generator',
            desc: 'AI writes retention-optimized pacing with built-in pattern interrupts every 4 seconds.'
          },
          {
            icon: <TrendingUp className="w-5 h-5 text-[#FF0000]" />,
            title: 'Automated Channel Monetization',
            desc: 'Fast-track your 4,000 watch hours and 10M Shorts views to unlock YouTube Partner revenue.'
          }
        ]
      },
      {
        id: 'youtube-seo',
        navTitle: 'Search SEO, Chapters & Clickbait Thumbnails',
        heading: 'Long-Form Video SEO & High-CTR Packaging',
        inputCard: {
          label: 'Video Topic & Primary Keyword',
          flag: '🎯',
          value: '"Digital Marketing Growth Blueprint 2026"',
          badge: 'SEO Packaging'
        },
        hubIcon: <YoutubeIcon className="w-6 h-6 text-white" />,
        outputCard: {
          title: 'YouTube Search Ranking & Funnel Engine',
          status: 'Ranked #1 for Target Keyword',
          progressText: 'Click-Through Rate: 14.8%',
          items: [
            {
              icon: <Target className="w-4 h-4 text-[#FF0000]" />,
              label: 'Search Ranking',
              value: '#1 on Google & YouTube Search'
            },
            {
              icon: <Layers className="w-4 h-4 text-[#FF0000]" />,
              label: 'Smart Chapters',
              value: '8 Keyword-Optimized Timestamp Sections'
            },
            {
              icon: <ShoppingBag className="w-4 h-4 text-[#FF0000]" />,
              label: 'Store & WhatsApp Funnel',
              value: 'Automated Pinned Comment & Bio Links'
            },
            {
              icon: <BarChart3 className="w-4 h-4 text-[#FF0000]" />,
              label: 'Search Traffic Share',
              value: '68% Inbound High-Intent Buyers'
            }
          ]
        },
        benefits: [
          {
            icon: <Target className="w-5 h-5 text-[#FF0000]" />,
            title: 'Evergreen 24/7 Video Traffic',
            desc: 'Rank your business tutorials and product reviews at the top of search results for years.'
          },
          {
            icon: <Sparkles className="w-5 h-5 text-[#FF0000]" />,
            title: 'Instant High-CTR Thumbnail Concepts',
            desc: 'AI generates emotional facial expressions, bold color contrasts, and clickable text hooks.'
          },
          {
            icon: <ShoppingBag className="w-5 h-5 text-[#FF0000]" />,
            title: 'Automated Lead Capture In Descriptions',
            desc: 'Direct warm viewers into your WhatsApp community, CRM, or online store effortlessly.'
          }
        ]
      }
    ]
  }
];

interface VisualizationMetrics {
  trajectoryLabel: string;
  growthBadge: string;
  series: number[];
  bars: number[];
  leftFooter: string;
  rightFooter: string;
  velocityTitle: string;
  scoreBadge: string;
}

const VISUALIZATION_BY_CARD_ID: Record<string, VisualizationMetrics> = {
  'facebook-ads': {
    trajectoryLabel: 'Meta ROAS & Lead Trajectory',
    growthBadge: '+4.2x Avg ROAS',
    series: [36, 18, 16, 44, 34, 78, 96],
    bars: [34, 24, 22, 52, 46, 86, 95],
    leftFooter: 'Day 1 Pixel Warmup',
    rightFooter: 'CBO Auto-Scaling',
    velocityTitle: '7-Day Lead Velocity',
    scoreBadge: 'CTR 4.1% · 95/100',
  },
  'facebook-page': {
    trajectoryLabel: 'Page Reach & Community Growth',
    growthBadge: '+185% Org. Reach',
    series: [16, 66, 30, 76, 46, 88, 82],
    bars: [28, 72, 42, 79, 54, 89, 83],
    leftFooter: 'Week 1 Baseline',
    rightFooter: 'Daily Auto-Engage',
    velocityTitle: '7-Day Share & Comment Lift',
    scoreBadge: 'Viral Score 92/100',
  },
  'instagram-reels': {
    trajectoryLabel: 'Reels Views & Save Surge',
    growthBadge: '+340% Non-Follower',
    series: [12, 82, 26, 92, 46, 88, 99],
    bars: [22, 84, 36, 93, 52, 87, 98],
    leftFooter: '3-Sec Hook Test',
    rightFooter: 'Explore Feed Spike',
    velocityTitle: '7-Day Reel Completion',
    scoreBadge: 'Retention 98/100',
  },
  'instagram-dm-funnel': {
    trajectoryLabel: 'Comment-to-Checkout Pipeline',
    growthBadge: '38.4% DM Conv.',
    series: [20, 20, 48, 48, 76, 76, 95],
    bars: [26, 31, 56, 54, 78, 81, 94],
    leftFooter: 'Trigger Keyword Setup',
    rightFooter: 'Instant Payment Link',
    velocityTitle: '7-Day DM Leads Captured',
    scoreBadge: 'SLA < 2s · 96/100',
  },
  'linkedin-b2b': {
    trajectoryLabel: 'Decision-Maker Pipeline',
    growthBadge: '+128 MQLs / Mo',
    series: [56, 34, 20, 32, 58, 80, 92],
    bars: [58, 38, 28, 44, 65, 81, 90],
    leftFooter: 'ICP Profile Warmup',
    rightFooter: 'Inbound Demo Calls',
    velocityTitle: '7-Day Exec Impressions',
    scoreBadge: 'B2B SSI 91/100',
  },
  'linkedin-carousels': {
    trajectoryLabel: 'Carousel Saves & Authority Lift',
    growthBadge: '+4.8x Doc Saves',
    series: [24, 74, 36, 84, 50, 76, 94],
    bars: [32, 76, 44, 86, 56, 78, 93],
    leftFooter: 'Slide 1 Hook Audit',
    rightFooter: 'Thought-Leader Boost',
    velocityTitle: '7-Day Carousel Dwell Time',
    scoreBadge: 'Engage Rate 93/100',
  },
  'threads-viral': {
    trajectoryLabel: 'Conversational Repost Velocity',
    growthBadge: '+295% Reposts',
    series: [18, 76, 22, 88, 38, 95, 84],
    bars: [28, 79, 34, 90, 48, 96, 86],
    leftFooter: 'Opening Hot-Take',
    rightFooter: 'For-You Trend Loop',
    velocityTitle: '7-Day Reply Thread Depth',
    scoreBadge: 'Virality 94/100',
  },
  'threads-community': {
    trajectoryLabel: 'Daily Community Engagement',
    growthBadge: '3.2x Daily Replies',
    series: [28, 56, 40, 68, 54, 84, 90],
    bars: [36, 60, 46, 72, 58, 85, 91],
    leftFooter: 'Seed Discussion',
    rightFooter: 'Brand Recall Lift',
    velocityTitle: '7-Day Mention Velocity',
    scoreBadge: 'Affinity 89/100',
  },
  'snapchat-spotlight': {
    trajectoryLabel: 'Spotlight Youth Viral Curve',
    growthBadge: '410K Avg Views',
    series: [10, 14, 24, 18, 86, 68, 98],
    bars: [18, 22, 32, 26, 88, 72, 97],
    leftFooter: 'AR Lens Hook',
    rightFooter: 'Gen-Z Discovery Peak',
    velocityTitle: '7-Day Swipe & Replay Rate',
    scoreBadge: 'Gen-Z Index 96/100',
  },
  'snapchat-ads': {
    trajectoryLabel: 'Snap Story Swipe-Up ROAS',
    growthBadge: '-42% CPA Drop',
    series: [66, 28, 54, 24, 74, 88, 94],
    bars: [68, 34, 58, 32, 76, 88, 93],
    leftFooter: 'First-Frame Motion',
    rightFooter: 'Direct Store Checkouts',
    velocityTitle: '7-Day Swipe-Up Conv.',
    scoreBadge: 'Ad Score 92/100',
  },
  'pinterest-pins': {
    trajectoryLabel: 'Evergreen Visual Pin Saves',
    growthBadge: '+5.1x Pin Saves',
    series: [8, 12, 16, 28, 50, 76, 96],
    bars: [18, 24, 30, 42, 62, 82, 95],
    leftFooter: 'Board Indexing',
    rightFooter: 'Long-Tail Shopping Clicks',
    velocityTitle: '7-Day Outbound Pin Clicks',
    scoreBadge: 'Visual Match 93/100',
  },
  'pinterest-seo': {
    trajectoryLabel: 'High-Intent Search Keyword Lift',
    growthBadge: 'Top 3 Visual Rank',
    series: [28, 60, 30, 68, 42, 82, 92],
    bars: [34, 64, 38, 71, 49, 83, 91],
    leftFooter: 'Rich Pin Schema',
    rightFooter: 'Evergreen Search Traffic',
    velocityTitle: '7-Day Buyer Search Clicks',
    scoreBadge: 'SEO Strength 95/100',
  },
  'twitter-threads': {
    trajectoryLabel: 'Real-Time X Thread Reach',
    growthBadge: '12.4% Eng. Rate',
    series: [20, 88, 32, 94, 46, 86, 97],
    bars: [30, 89, 41, 95, 53, 87, 97],
    leftFooter: 'Breaking Trend Hook',
    rightFooter: 'Viral Bookmark Wave',
    velocityTitle: '7-Day Bookmarks & Quotes',
    scoreBadge: 'Velocity 97/100',
  },
  'twitter-growth': {
    trajectoryLabel: 'Daily Profile Visit Funnel',
    growthBadge: '+215% Bio Clicks',
    series: [24, 50, 50, 34, 72, 72, 91],
    bars: [32, 55, 52, 41, 74, 77, 90],
    leftFooter: 'Smart Reply Cadence',
    rightFooter: 'Pinned Bio Link Clicks',
    velocityTitle: '7-Day Follower Conversion',
    scoreBadge: 'Authority 90/100',
  },
  'telegram-broadcast': {
    trajectoryLabel: 'Flash-Sale Open Velocity',
    growthBadge: '78% Open in 15m',
    series: [40, 92, 36, 96, 52, 98, 92],
    bars: [46, 93, 42, 97, 58, 99, 91],
    leftFooter: 'Zero-Algorithm Push',
    rightFooter: 'Instant Checkout Burst',
    velocityTitle: '7-Day Broadcast CTR',
    scoreBadge: 'Delivery 99/100',
  },
  'telegram-bot': {
    trajectoryLabel: 'AI Concierge Auto-Orders',
    growthBadge: '0.8s Bot Reply',
    series: [36, 52, 52, 68, 68, 86, 95],
    bars: [42, 58, 56, 72, 70, 88, 95],
    leftFooter: '24/7 Spam Shield',
    rightFooter: 'Catalog Bot Closed Deals',
    velocityTitle: '7-Day Bot Inquiries',
    scoreBadge: 'Uptime 99.4%',
  },
  'youtube-shorts': {
    trajectoryLabel: 'Shorts Shelf Algorithm Curve',
    growthBadge: '750K+ Impressions',
    series: [14, 46, 20, 74, 54, 92, 99],
    bars: [24, 52, 30, 77, 61, 93, 98],
    leftFooter: 'Pattern-Interrupt Hook',
    rightFooter: '112% Avg View Duration',
    velocityTitle: '7-Day Subscriber Surge',
    scoreBadge: 'Retention 98/100',
  },
  'youtube-seo': {
    trajectoryLabel: 'Long-Form Search ROI',
    growthBadge: '+264% Search Views',
    series: [48, 26, 16, 44, 72, 85, 92],
    bars: [52, 33, 24, 50, 74, 86, 92],
    leftFooter: 'A/B Thumbnail CTR',
    rightFooter: '24/7 Evergreen Leads',
    velocityTitle: '7-Day Thumbnail Click Rate',
    scoreBadge: 'CTR 8.9% · 94/100',
  },
};

function buildTrajectoryGeometry(series: number[]) {
  const width = 220;
  const topPad = 7;
  const bottomPad = 53;
  const spanY = bottomPad - topPad;
  const points = series.map((val, idx) => ({
    x: Number(((idx / Math.max(1, series.length - 1)) * width).toFixed(1)),
    y: Number((bottomPad - (Math.max(4, Math.min(100, val)) / 100) * spanY).toFixed(1)),
  }));

  if (points.length === 0) {
    return { linePath: '', areaPath: '', points: [] as { x: number; y: number }[] };
  }

  let linePath = `M ${points[0].x} ${points[0].y}`;
  // Smooth tension cubic spline preserving crisp peaks and valleys across all cards
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];
    const tension = 0.24;
    const cp1x = Number((p1.x + (p2.x - p0.x) * tension).toFixed(1));
    const cp1y = Number((p1.y + (p2.y - p0.y) * tension).toFixed(1));
    const cp2x = Number((p2.x - (p3.x - p1.x) * tension).toFixed(1));
    const cp2y = Number((p2.y - (p3.y - p1.y) * tension).toFixed(1));
    linePath += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }

  const last = points[points.length - 1];
  const areaPath = `${linePath} L ${last.x} 58 L ${points[0].x} 58 Z`;

  return { linePath, areaPath, points };
}

const BRAND_THEME_COLOR = '#FF2E93';
const BRAND_THEME_GRADIENT = 'linear-gradient(90deg, #FF7E38 0%, #FF2E93 50%, #C438FF 100%)';
const BRAND_VERTICAL_GRADIENT = 'linear-gradient(180deg, #C438FF 0%, #FF2E93 55%, #FF7E38 100%)';

function SocialCardVisualization({
  subId,
  subIdx,
  platformLabel,
}: {
  themeColor?: string;
  subId: string;
  subIdx: number;
  platformLabel: string;
}) {
  const fallback: VisualizationMetrics = {
    trajectoryLabel: `${platformLabel} Growth Trajectory`,
    growthBadge: subIdx === 0 ? '+248% Reach' : '+3.6x Conversions',
    series: subIdx === 0 ? [18, 64, 28, 78, 46, 88, 95] : [26, 52, 34, 72, 60, 86, 97],
    bars: subIdx === 0 ? [28, 66, 36, 80, 52, 88, 96] : [34, 56, 42, 74, 62, 87, 98],
    leftFooter: 'Week 1 Baseline',
    rightFooter: 'Live AI Optimization',
    velocityTitle: '7-Day Velocity & Score',
    scoreBadge: subIdx === 0 ? 'AI Score 94/100' : 'AI Score 97/100',
  };

  const metrics = VISUALIZATION_BY_CARD_ID[subId] ?? fallback;
  const { linePath, areaPath, points } = buildTrajectoryGeometry(metrics.series);
  const safeId = subId.replace(/[^a-z0-9-]/gi, '');
  const gradId = `chart-grad-${safeId}`;
  const lineGradId = `chart-line-grad-${safeId}`;
  const clipId = `chart-clip-${safeId}`;
  const lastPoint = points[points.length - 1] ?? { x: 220, y: 8 };
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 mb-2.5">
      {/* Left: Unique Animated SVG Trajectory Graph */}
      <div className="md:col-span-6 rounded-xl border border-slate-200/80 bg-white p-2.5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748b] dark:text-white">
            {metrics.trajectoryLabel}
          </span>
          <span
            className="text-[10.5px] font-mono font-bold px-2 py-0.5 rounded-full whitespace-nowrap text-[#FF2E93] dark:text-white"
            style={{
              background: 'linear-gradient(90deg, rgba(255,126,56,0.16) 0%, rgba(255,46,147,0.16) 50%, rgba(196,56,255,0.16) 100%)',
            }}
          >
            {metrics.growthBadge}
          </span>
        </div>

        <div className="relative w-full h-12">
          <svg
            viewBox="0 0 220 60"
            className="w-full h-full overflow-visible"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={lineGradId} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#FF7E38" />
                <stop offset="50%" stopColor="#FF2E93" />
                <stop offset="100%" stopColor="#C438FF" />
              </linearGradient>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FF2E93" stopOpacity="0.24" />
                <stop offset="65%" stopColor="#C438FF" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#FF7E38" stopOpacity="0.01" />
              </linearGradient>
              <clipPath id={clipId}>
                <motion.rect
                  x="-8"
                  y="-8"
                  height="76"
                  initial={{ width: 0 }}
                  whileInView={{ width: 236 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                />
              </clipPath>
            </defs>

            {/* Subtle baseline mid-guide */}
            <line
              x1="0"
              y1="30"
              x2="220"
              y2="30"
              stroke="currentColor"
              className="text-slate-200/80"
              strokeWidth="1"
              strokeDasharray="3 4"
              vectorEffect="non-scaling-stroke"
            />

            <motion.path
              d={areaPath}
              fill={`url(#${gradId})`}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.75, delay: 0.2, ease: 'easeOut' }}
            />
            <motion.path
              d={linePath}
              clipPath={`url(#${clipId})`}
              fill="none"
              stroke={`url(#${lineGradId})`}
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              initial={{ opacity: 0.45 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          </svg>

          {/* Perfectly circular data point markers positioned over the curve */}
          {points.slice(1, -1).map((pt, idx) => (
            <motion.span
              key={idx}
              className="absolute w-1.5 h-1.5 rounded-full -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              style={{
                left: `${(pt.x / 220) * 100}%`,
                top: `${(pt.y / 60) * 100}%`,
                backgroundColor: '#ffffff',
                border: `1.5px solid ${BRAND_THEME_COLOR}`,
              }}
              initial={{ scale: 0, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ delay: 0.25 + idx * 0.1, duration: 0.25 }}
            />
          ))}

          <motion.span
            className="absolute w-3.5 h-3.5 rounded-full -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            style={{
              left: `${(lastPoint.x / 220) * 100}%`,
              top: `${(lastPoint.y / 60) * 100}%`,
              backgroundColor: '#FF2E93',
            }}
            initial={{ scale: 0.5, opacity: 0 }}
            whileInView={{ scale: [0.85, 1.3, 0.85], opacity: [0.16, 0.32, 0.16] }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ delay: 0.9, duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.span
            className="absolute w-2 h-2 rounded-full -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            style={{
              left: `${(lastPoint.x / 220) * 100}%`,
              top: `${(lastPoint.y / 60) * 100}%`,
              backgroundColor: '#C438FF',
            }}
            initial={{ scale: 0, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ delay: 0.85, duration: 0.3 }}
          />
        </div>

        <div className="flex items-center justify-between text-[10px] font-mono text-[#94a3b8] dark:text-white/90 pt-1 border-t border-slate-100">
          <span>{metrics.leftFooter}</span>
          <span>{metrics.rightFooter}</span>
        </div>
      </div>

      {/* Right: Animated 7-Day Activity Histogram + Live AI Score */}
      <div className="md:col-span-6 rounded-xl border border-slate-200/80 bg-white p-2.5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#64748b] dark:text-white">
            {metrics.velocityTitle}
          </span>
          <span className="text-[11px] font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap">
            {metrics.scoreBadge}
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1.5 items-end h-12 px-1">
          {metrics.bars.map((pct, i) => (
            <div key={i} className="flex flex-col items-center gap-1 h-full justify-end">
              <motion.div
                className="w-full rounded-t-md"
                style={{
                  height: `${pct}%`,
                  transformOrigin: 'bottom',
                  background: BRAND_VERTICAL_GRADIENT,
                }}
                initial={{ scaleY: 0.08, opacity: 0.2 }}
                whileInView={{
                  scaleY: 1,
                  opacity: pct >= 76 ? 0.96 : 0.36 + (pct / 100) * 0.45,
                }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.52,
                  delay: i * 0.055,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center text-[9.5px] font-mono text-[#94a3b8] dark:text-white/90 pt-1 border-t border-slate-100">
          {days.map((d, idx) => (
            <span key={idx}>{d}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function SocialPlatformCard({
  category,
  sub,
  subIdx,
}: {
  category: SectionCategory;
  sub: SubItem;
  subIdx: number;
}) {
  return (
    <div
      data-stack-card={sub.id}
      className={`sticky w-full ${subIdx === 0 ? '' : 'mt-6 sm:mt-8'}`}
      style={{
        top: `${132 + subIdx * 12}px`,
        zIndex: 10 + subIdx,
      }}
    >
      <div
        className="w-full bg-white rounded-[22px] sm:rounded-[24px] border border-slate-200/95 shadow-[0_14px_38px_-12px_rgba(15,23,42,0.12)] hover:shadow-[0_18px_46px_-12px_rgba(15,23,42,0.16)] transition-shadow duration-200 p-3.5 sm:p-4 relative overflow-hidden"
      >
      {/* Compact Card Heading */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <h4 className="font-serif text-base sm:text-lg lg:text-[19px] font-bold text-slate-900 tracking-tight leading-snug break-words">
          {sub.heading}
        </h4>
      </div>

      {/* Compact Interactive Diagram Canvas */}
      <div className="w-full relative rounded-xl bg-slate-50/75 border border-slate-200/80 p-2.5 sm:p-3 mb-2.5 overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            backgroundImage: `linear-gradient(to right, #e2e8f0 1px, transparent 1px), linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)`,
            backgroundSize: '28px 28px',
          }}
        />

        <div className="w-full relative z-10 flex flex-col lg:flex-row items-center justify-between gap-2.5 lg:gap-3">
          {/* 1. Left Input Card */}
          <div className="w-full lg:w-[225px] xl:w-[252px] shrink-0 bg-white rounded-xl p-2.5 sm:p-3 border border-slate-200/90 shadow-xs">
            <div className="flex items-center justify-between gap-1.5 mb-1.5">
              <span
                className="text-[10px] sm:text-[11px] font-semibold leading-snug truncate text-[#FF2E93] dark:text-white"
              >
                {sub.inputCard.label}
              </span>
              <span
                className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0 text-[#FF2E93] dark:text-white"
                style={{
                  background: 'linear-gradient(90deg, rgba(255,126,56,0.16) 0%, rgba(255,46,147,0.16) 50%, rgba(196,56,255,0.16) 100%)',
                }}
              >
                {sub.inputCard.badge}
              </span>
            </div>

            <div className="flex items-center gap-2 min-w-0 bg-slate-50 border border-slate-100 rounded-lg px-2.5 py-1.5 mt-1">
              <div
                className="w-6 h-6 rounded-md flex items-center justify-center shrink-0 border"
                style={{
                  backgroundColor: `${category.themeColor}15`,
                  borderColor: `${category.themeColor}30`,
                  color: category.themeColor,
                }}
              >
                <category.icon className="w-3.5 h-3.5 shrink-0" />
              </div>
              <span className="min-w-0 text-[11px] font-bold text-slate-800 font-mono truncate">
                {sub.inputCard.value}
              </span>
            </div>
          </div>

          {/* 2. Center Connector & Glowing Hub */}
          <div className="relative flex items-center justify-center shrink-0 w-full lg:w-[64px] xl:w-[78px] px-0.5">
            <div className="hidden lg:flex items-center flex-1 h-[2px] bg-gradient-to-r from-slate-200 via-slate-300 to-indigo-200 relative min-w-[8px]" />

            <div
              className="relative z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center shadow-md border-2 border-white shrink-0 mx-1"
              style={{
                background: category.themeGradient,
                boxShadow: `0 6px 18px ${category.themeColor}35`,
              }}
            >
              {category.id === 'snapchat' ? (
                <SnapchatIcon className="w-5 h-5 shrink-0" outlined />
              ) : (
                <category.icon className="w-5 h-5 text-white shrink-0" />
              )}
            </div>

            <div className="hidden lg:flex items-center flex-1 h-[2px] relative select-none min-w-[8px]">
              <div
                className="w-full h-full rounded-full"
                style={{
                  background: BRAND_THEME_GRADIENT,
                }}
              />
              <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center">
                <svg
                  className="w-3 h-3 fill-current translate-x-0.5"
                  style={{ color: '#C438FF' }}
                  viewBox="0 0 24 24"
                >
                  <path d="M5 3l14 9-14 9V3z" />
                </svg>
              </div>
            </div>
          </div>

          {/* 3. Right Output Card */}
          <div className="w-full lg:flex-1 min-w-0 bg-white rounded-xl p-2.5 sm:p-3 border border-slate-200/90 shadow-xs">
            <div className="flex items-center justify-between mb-1.5 gap-2">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <div
                  className="w-4 h-4 rounded flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: `${category.themeColor}15`,
                    color: category.themeColor,
                  }}
                >
                  <category.icon className="w-3 h-3 shrink-0" />
                </div>
                <span className="text-[11px] sm:text-xs font-bold text-slate-800 truncate">
                  {sub.outputCard.title}
                </span>
              </div>
              <span
                className="text-[9.5px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 text-[#FF2E93] dark:text-white"
                style={{
                  background: 'linear-gradient(90deg, rgba(255,126,56,0.16) 0%, rgba(255,46,147,0.16) 50%, rgba(196,56,255,0.16) 100%)',
                }}
              >
                {sub.outputCard.progressText}
              </span>
            </div>

            <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden mb-2">
              <div
                className="h-full rounded-full w-[86%]"
                style={{
                  background: BRAND_THEME_GRADIENT,
                }}
              />
            </div>

            <div className="space-y-1">
              {sub.outputCard.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between text-[11px] border-b border-slate-100 pb-1 last:border-none last:pb-0 gap-2 min-w-0"
                >
                  <div className="flex items-center gap-1.5 text-[#475569] dark:text-white font-medium min-w-0 truncate">
                    <span className="shrink-0 [&_svg]:!text-[#FF2E93] dark:[&_svg]:!text-white">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </div>
                  <span className="font-semibold text-slate-900 text-right text-[11px] truncate shrink-0 max-w-[56%]">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Rich Data Visualization Strip (Growth Curve + 7-Day Velocity Histogram) */}
      <SocialCardVisualization
        subId={sub.id}
        subIdx={subIdx}
        platformLabel={category.label}
      />

      {/* Compact Bottom 3 Benefit Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 pt-2 border-t border-slate-100">
        {sub.benefits.map((benefit, idx) => (
          <div key={idx} className="flex items-start gap-2 min-w-0 group">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border [&_svg]:!text-[#FF2E93] dark:[&_svg]:!text-white"
              style={{
                background: 'linear-gradient(135deg, rgba(255,126,56,0.14) 0%, rgba(255,46,147,0.14) 50%, rgba(196,56,255,0.14) 100%)',
                borderColor: 'rgba(255, 46, 147, 0.28)',
              }}
            >
              {benefit.icon}
            </div>
            <div className="min-w-0">
              <h5 className="text-[11px] sm:text-xs font-bold text-slate-900 dark:text-white leading-snug break-words">
                {benefit.title}
              </h5>
              <p className="text-[10.5px] sm:text-[11px] text-[#64748b] dark:text-white/90 leading-snug line-clamp-2">
                {benefit.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
    </div>
  );
}

function CategoryStackedRow({
  category,
  activeCardId,
  onSelectCard,
}: {
  category: SectionCategory;
  activeCardId: string;
  onSelectCard: (cardId: string) => void;
}) {
  return (
    <div
      id={`section-${category.id}`}
      className="scroll-mt-32 sm:scroll-mt-36"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 lg:gap-8 items-start min-w-0">
        {/* Left Sticky Column: Pinned during both cards of this platform, then scrolls up to next platform */}
        <div className="w-full min-w-0 lg:col-span-3 lg:sticky lg:top-[136px] space-y-4 self-start bg-white lg:bg-transparent rounded-2xl p-4 sm:p-5 lg:p-5 xl:p-6 border border-slate-200/70 lg:border-none">
          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-xs border"
            style={{
              backgroundColor: `${category.themeColor}15`,
              borderColor: `${category.themeColor}30`,
              color: category.themeColor,
            }}
          >
            <category.icon className="w-3.5 h-3.5" />
            <span>{category.label}</span>
          </div>

          <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug break-words">
            {category.badge}
          </h3>

          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed break-words">
            {category.description}
          </p>

          <div className="space-y-2 border-l-2 border-slate-200/80 pl-3.5 pt-1.5">
            {category.subItems.map((sub) => {
              const isSubSelected = activeCardId === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => onSelectCard(sub.id)}
                  className={`w-full min-w-0 text-left flex items-start gap-2.5 group transition-all cursor-pointer py-2 px-3 rounded-lg ${
                    isSubSelected ? 'bg-white shadow-xs border border-slate-200/80' : 'hover:bg-white/60'
                  }`}
                >
                  <div className="relative w-3 h-3 mt-1 shrink-0 flex items-center justify-center">
                    {isSubSelected ? (
                      <span
                        className="w-2.5 h-2.5 rounded-full transition-transform scale-110"
                        style={{
                          background: BRAND_THEME_GRADIENT,
                          boxShadow: '0 0 0 4px rgba(255, 46, 147, 0.22), 0 0 10px rgba(196, 56, 255, 0.75)',
                        }}
                      />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-slate-300 group-hover:bg-slate-400 transition-colors" />
                    )}
                  </div>
                  <span
                    className={`min-w-0 text-xs sm:text-sm leading-snug transition-colors break-words ${
                      isSubSelected
                        ? 'text-slate-900 font-bold'
                        : 'text-slate-500 font-medium group-hover:text-slate-800'
                    }`}
                  >
                    {sub.navTitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: White Cards Stacking Sticky One Over Another (ik ke uper ik) */}
        <div className="w-full lg:col-span-9 relative pb-14 sm:pb-20 min-w-0">
          {category.subItems.map((sub, subIdx) => (
            <React.Fragment key={sub.id}>
              <div
                id={`card-${sub.id}`}
                className="h-0 scroll-mt-32 sm:scroll-mt-36"
                aria-hidden="true"
              />
              <SocialPlatformCard
                category={category}
                sub={sub}
                subIdx={subIdx}
              />
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PaymentsStackSection() {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<TabType>('facebook');

  const hindiChannelLabels: Record<TabType, string> = {
    facebook: 'फेसबुक',
    instagram: 'इंस्टाग्राम',
    linkedin: 'लिंक्डइन',
    threads: 'थ्रेड्स',
    snapchat: 'स्नैपचैट',
    pinterest: 'पिंटरेस्ट',
    twitter: 'एक्स (X)',
    telegram: 'टेलीग्राम',
    youtube: 'यूट्यूब',
  };
  const [activeCardId, setActiveCardId] = useState<string>('facebook-ads');
  const [hideStickyBar, setHideStickyBar] = useState<boolean>(false);
  const isClickScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const pillBarRef = useRef<HTMLDivElement>(null);

  // Auto-scroll the pill bar horizontally so the active tab is always centered and visible
  useEffect(() => {
    const container = pillBarRef.current;
    if (!container || container.scrollWidth <= container.clientWidth) return;

    const activeEl = container.querySelector<HTMLElement>(`[data-tab="${activeTab}"]`);
    if (!activeEl) return;

    // Scroll only the horizontal pill container; avoid scrollIntoView(), which walks
    // ancestor scroll containers and cancels vertical page scrolling on mobile.
    const containerRect = container.getBoundingClientRect();
    const activeRect = activeEl.getBoundingClientRect();
    const rawTargetLeft =
      container.scrollLeft +
      (activeRect.left - containerRect.left) -
      (container.clientWidth / 2 - activeRect.width / 2);
    const maxScrollLeft = container.scrollWidth - container.clientWidth;
    const targetLeft = Math.max(0, Math.min(rawTargetLeft, maxScrollLeft));

    if (Math.abs(targetLeft - container.scrollLeft) > 1) {
      container.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }
  }, [activeTab]);

  // Scroll listener to update sticky pill tabs and active sub-item highlights
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (isClickScrollingRef.current) return;

      if (!ticking) {
        window.requestAnimationFrame(() => {
          const pageY = window.pageYOffset || document.documentElement.scrollTop;

          // Hide sticky pill bar once the last card starts scrolling out past the sticky zone
          const lastCardEl = sectionRef.current?.querySelector<HTMLElement>('[data-stack-card="youtube-seo"]');
          const sectionRect = sectionRef.current?.getBoundingClientRect();
          const lastCardTop = lastCardEl ? lastCardEl.getBoundingClientRect().top : Infinity;
          const shouldHideBar =
            lastCardTop < 136 ||
            (sectionRect ? sectionRect.bottom <= 520 : false);
          setHideStickyBar(shouldHideBar);

          const tabs: TabType[] = ['facebook', 'instagram', 'linkedin', 'threads', 'snapchat', 'pinterest', 'twitter', 'telegram', 'youtube'];

          // Near-bottom guard: if user scrolled near the bottom of the page, activate the last tab
          const isNearBottom = window.innerHeight + pageY >= document.documentElement.scrollHeight - 160;
          if (isNearBottom) {
            setActiveTab(tabs[tabs.length - 1]);
            ticking = false;
            return;
          }

          // Trigger line: 38% from the top of the viewport
          const triggerLine = window.innerHeight * 0.38;

          let matchedTab: TabType = tabs[0];
          for (const tab of tabs) {
            const el = document.getElementById(`section-${tab}`);
            if (el) {
              const rect = el.getBoundingClientRect();
              if (rect.top <= triggerLine + 60) {
                matchedTab = tab;
              }
            }
          }
          setActiveTab(matchedTab);

          // Determine which sub-card is currently active
          const cardIds = [
            'facebook-ads',
            'facebook-page',
            'instagram-reels',
            'instagram-dm-funnel',
            'linkedin-b2b',
            'linkedin-carousels',
            'threads-viral',
            'threads-community',
            'snapchat-spotlight',
            'snapchat-ads',
            'pinterest-pins',
            'pinterest-seo',
            'twitter-threads',
            'twitter-growth',
            'telegram-broadcast',
            'telegram-bot',
            'youtube-shorts',
            'youtube-seo'
          ];

          const cardTriggerY = Math.min(280, window.innerHeight * 0.34);
          let matchedCard = cardIds[0];
          for (let i = 0; i < cardIds.length; i++) {
            const el = document.getElementById(`card-${cardIds[i]}`);
            if (el && el.getBoundingClientRect().top <= cardTriggerY) {
              matchedCard = cardIds[i];
            }
          }
          setActiveCardId(matchedCard);

          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    };
  }, []);

  const scrollToTarget = (elementId: string, onSelect: () => void) => {
    onSelect();
    setHideStickyBar(false);
    isClickScrollingRef.current = true;
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => {
      isClickScrollingRef.current = false;
    }, 2200);

    const targetEl = document.getElementById(elementId);
    if (!targetEl) return;

    const offset = window.innerWidth < 640 ? 116 : 136;
    const win = window as unknown as {
      __lenis?: { scrollTo: (el: HTMLElement, opts: Record<string, unknown>) => void };
      lenis?: { scrollTo: (el: HTMLElement, opts: Record<string, unknown>) => void };
    };
    const lenis = win.__lenis || win.lenis;

    if (lenis && typeof lenis.scrollTo === 'function') {
      lenis.scrollTo(targetEl, {
        offset: -offset,
        duration: 1.0,
        force: true,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        onComplete: () => {
          if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
          isClickScrollingRef.current = false;
        },
      });
      return;
    }

    const startY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
    const targetY = Math.max(0, targetEl.getBoundingClientRect().top + startY - offset);
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const scrollToSection = (tabId: TabType) => {
    scrollToTarget(`section-${tabId}`, () => setActiveTab(tabId));
  };

  const scrollToCard = (cardId: string) => {
    scrollToTarget(`card-${cardId}`, () => setActiveCardId(cardId));
  };

  return (
    <section ref={sectionRef} className="pt-3 sm:pt-4 pb-3 sm:pb-4 bg-[#faf9f6] relative z-10 w-full transition-colors duration-200">
      <div className="w-full max-w-[1520px] 2xl:max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Sticky Top Floating Navigation Pill Bar */}
        <div
          className={`sticky top-[60px] sm:top-[64px] md:top-[68px] z-40 pointer-events-none flex justify-center w-full min-w-0 mb-4 sm:mb-5 py-1 px-2 sm:px-2 transition-all duration-300 ${
            hideStickyBar ? 'opacity-0 -translate-y-4' : 'opacity-100 translate-y-0'
          }`}
        >
          <div
            ref={pillBarRef}
            className={`${
              hideStickyBar ? 'pointer-events-none' : 'pointer-events-auto'
            } flex items-center w-fit max-w-full min-w-0 p-1 sm:p-1.5 rounded-full bg-white/95 backdrop-blur-md shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-slate-200/90 gap-0.5 sm:gap-1 overflow-x-auto overflow-y-hidden scrollbar-none scroll-smooth`}
          >

            {sectionsData.map((category, idx) => {
              const isCurrent = activeTab === category.id;
              const isPast = sectionsData.findIndex(s => s.id === activeTab) >= idx;

              return (
                <React.Fragment key={category.id}>
                  {/* Connecting Line between Tabs */}
                  {idx > 0 && (
                    <div className="hidden xl:block relative w-1.5 xl:w-2 h-[2px] bg-slate-200/80 rounded-full overflow-hidden shrink-0">
                      <div
                        className="h-full rounded-full transition-all duration-300 ease-out"
                        style={{
                          width: isPast ? '100%' : '0%',
                          background: BRAND_THEME_GRADIENT
                        }}
                      />
                    </div>
                  )}

                  {/* Tab Button */}
                  <button
                    type="button"
                    data-tab={category.id}
                    onClick={() => scrollToSection(category.id)}
                    className={`relative flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-2 sm:py-1.5 rounded-full text-[11px] sm:text-[13px] font-semibold transition-all duration-300 cursor-pointer whitespace-nowrap shrink-0 touch-manipulation ${isCurrent
                      ? 'font-bold text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-900'
                      }`}
                  >
                    {isCurrent && (
                      <motion.div
                        layoutId="activeStickyPill"
                        className="absolute inset-0 rounded-full border border-white/20 shadow-[0_4px_16px_rgba(255,46,147,0.35)] pointer-events-none"
                        style={{
                          background: BRAND_THEME_GRADIENT,
                        }}
                        transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      />
                    )}
                    <span
                      className="relative z-10 shrink-0 pointer-events-none flex items-center justify-center rounded-full"
                      style={
                        isCurrent
                          ? {
                              width: '20px',
                              height: '20px',
                              backgroundColor: '#ffffff',
                              color:
                                category.id === 'twitter' || category.id === 'threads'
                                  ? '#0F1419'
                                  : category.themeColor,
                              boxShadow: '0 1px 3px rgba(0,0,0,0.14)',
                            }
                          : {
                              color: category.themeColor,
                            }
                      }
                    >
                      {category.id === 'snapchat' && isCurrent ? (
                        <SnapchatIcon className="w-3.5 h-3.5 shrink-0" outlined />
                      ) : (
                        <category.icon className={isCurrent ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0'} />
                      )}
                    </span>
                    <span className="relative z-10 pointer-events-none">
                      {language === 'hi' ? hindiChannelLabels[category.id] : category.label}
                    </span>
                  </button>
                </React.Fragment>
              );
            })}

          </div>
        </div>

        {/* Sequential Platform Sections with Sticky Left Indicator Bar + Compact Stacked White Cards */}
        <div className="space-y-12 sm:space-y-16 lg:space-y-20">
          {sectionsData.map((category) => (
            <CategoryStackedRow
              key={category.id}
              category={category}
              activeCardId={activeCardId}
              onSelectCard={scrollToCard}
            />
          ))}
        </div>

      </div>
    </section>
  );
}
