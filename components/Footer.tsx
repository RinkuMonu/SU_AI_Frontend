'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { smoothScrollTo } from '@/lib/scroll';
import { LanguageSelector } from '@/components/ui/LanguageSelector';
import {
  ShieldCheck,
  ChevronDown,
  Globe2
} from 'lucide-react';

const InstagramIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>;
const LinkedinIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>;
const YoutubeIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33 2.78 2.78 0 0 0 1.94 2c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.33 29 29 0 0 0-.46-5.33z"></path><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon></svg>;
const FacebookIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>;

const PlayStoreIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
    <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .609-.92z" fill="#00D2FF" />
    <path d="M17.207 8.585L13.792 12l3.415 3.415 3.86-2.206c.69-.394.69-1.024 0-1.418l-3.86-2.206z" fill="#FFD500" />
    <path d="M3.609 22.186L13.792 12l3.415 3.415-12.562 7.177c-.41.234-.82.138-1.036-.406z" fill="#FF3A44" />
    <path d="M3.609 1.814c.216-.544.626-.64 1.036-.406l12.562 7.177L13.792 12 3.609 1.814z" fill="#00F076" />
  </svg>
);

const AppStoreIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
  </svg>
);

export function Footer() {
  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('/#') || href.startsWith('#')) {
      const targetId = href.replace('/#', '').replace('#', '');
      if (typeof window !== 'undefined' && window.location.pathname === '/') {
        e.preventDefault();
        smoothScrollTo(targetId);
      }
      return;
    }

    const hashIndex = href.indexOf('#');
    if (hashIndex !== -1 && typeof window !== 'undefined') {
      const pathPart = href.slice(0, hashIndex);
      const targetId = href.slice(hashIndex + 1);
      if (window.location.pathname === pathPart) {
        e.preventDefault();
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'instant', block: 'start' });
          window.history.replaceState(null, '', href);
        }
      }
    }
  };

  return (
    <footer className="font-sans bg-white pb-0 pt-12 border-t border-slate-200">
      {/* 2. Main Footer Links */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mb-10">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-0 lg:divide-x lg:divide-slate-200">

          {/* Column 1: Brand & Newsletter (Wider) */}
          <div className="w-full lg:w-[380px] shrink-0 lg:pr-10">
            <div className="mb-4">
              <Link href="/" className="inline-block">
                <Image
                  src="/images/dhandagrow.png"
                  alt="DhandaGrow"
                  width={200}
                  height={55}
                  className="h-9 w-auto object-contain"
                  style={{ width: "auto", height: "auto" }}
                />
              </Link>
              <p className="text-[12px] text-slate-500 font-medium mt-1">
                DhandaGrow is powered by <span className="text-slate-800 font-semibold">Seven Unique Private Limited</span>
              </p>
            </div>
            <p className="text-slate-500 text-[14px] leading-relaxed mb-8">
              DhandaGrow is your all-in-one AI platform to automate marketing, create stunning visuals, manage leads, and grow your business effortlessly. Built for modern Indian businesses to scale faster.
            </p>

            {/* Social Icons */}
            <div className="flex items-center gap-3">
              <a
                href="https://www.instagram.com/dhandagrow"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-100 text-slate-600 hover:bg-gradient-to-r hover:from-[#f09433] hover:via-[#dc2743] hover:to-[#bc1888] hover:text-white transition-all shadow-xs"
              >
                <InstagramIcon />
              </a>
              <a
                href="https://www.linkedin.com/company/dhandagrow/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-100 text-slate-600 hover:bg-[#0A66C2] hover:text-white transition-all shadow-xs"
              >
                <LinkedinIcon />
              </a>
              <a
                href="https://www.youtube.com/@DhandhaGrow"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-100 text-slate-600 hover:bg-[#FF0000] hover:text-white transition-all shadow-xs"
              >
                <YoutubeIcon />
              </a>
              <a
                href="https://www.facebook.com/profile.php?id=61595209640733"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-100 text-slate-600 hover:bg-[#1877F2] hover:text-white transition-all shadow-xs"
              >
                <FacebookIcon />
              </a>
            </div>
          </div>

          {/* Links Grid */}
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 lg:gap-6 lg:pl-10">

            {/* Products */}
            <div className="flex flex-col">
              <h4 className="text-[#D95A2B] font-bold text-[16px] mb-4">Products</h4>
              <ul className="flex flex-col gap-3">
                {[
                  { title: 'AI Reel Maker', desc: 'Create engaging vertical reels & videos', href: '/#ai-reels' },
                  { title: 'AI Post Maker', desc: 'Create stunning social media posts', href: '/#ai-posts' },
                  { title: 'AI Photoshoot', desc: 'Turn product photos into 8K creatives', href: '/#ai-photoshoot' },
                  { title: 'AI Talking Avatar', desc: 'Create digital human spokesperson videos', href: '/#ai-avatar' },
                  { title: 'Social Media Scheduler', desc: 'Schedule & automate your content', href: '/#automation' },
                  { title: 'AI Ad Creatives & Copy', desc: 'High-converting ad copy & visuals', href: '/features/ai-ads' },
                  { title: 'Lead Management & CRM', desc: 'Manage and track customer leads', href: '/features/crm' },
                  { title: 'Indian Festival Engine', desc: 'Ready-to-use festival campaigns', href: '/features/festival-engine' },
                ].map((item, i) => (
                  <li key={i}>
                    <Link href={item.href} scroll={!item.href.includes('#')} onClick={(e) => handleAnchorClick(e, item.href)} className="group block">
                      <div className="text-slate-600 font-medium text-[14px] group-hover:text-[#D95A2B] transition-colors py-1">{item.title}</div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <div className="flex flex-col">
              <h4 className="text-[#D95A2B] font-bold text-[16px] mb-4">Company</h4>
              <ul className="flex flex-col gap-3">
                {[
                  { title: 'Home', desc: 'Go to homepage', href: '/' },
                  { title: 'About Us', desc: 'Our mission and story', href: '/about' },
                  { title: 'Mission & Vision', desc: 'Digitally empowered India', href: '/about#mission' },
                  { title: 'Features', desc: 'Explore all features', href: '/#features' },
                  { title: 'Pricing Plans', desc: 'Simple and affordable plans', href: '/#pricing' },
                  { title: 'Blog & Articles', desc: 'Latest news and insights', href: '/#blog' },
                  { title: 'Careers', desc: 'Join our team', href: '/careers' },
                  { title: 'Contact Us', desc: 'Get in touch with support', href: '/contact' },
                ].map((item, i) => (
                  <li key={i}>
                    <Link href={item.href} scroll={!item.href.includes('#')} onClick={(e) => handleAnchorClick(e, item.href)} className="group block">
                      <div className="text-slate-600 font-medium text-[14px] group-hover:text-[#D95A2B] transition-colors py-1">{item.title}</div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources & Support */}
            <div className="flex flex-col">
              <h4 className="text-[#D95A2B] font-bold text-[16px] mb-4">Resources & Support</h4>
              <ul className="flex flex-col gap-3">
                {[
                  { title: 'Help Center', desc: 'Find answers to your questions', href: '/help' },
                  { title: 'FAQs', desc: 'Frequently asked questions', href: '/help#faqs' },
                  { title: 'How It Works', desc: 'Step-by-step workflow to get started', href: '/#how-it-works' },
                  { title: 'Mobile App Download', desc: 'Get DhandaGrow on Android & iOS', href: '/download' },
                  { title: 'Payment & Subscription Help', desc: 'Manage your billing and plans', href: '/pricing' },
                  { title: 'Contact Support', desc: "We're here 24/7 to help", href: '/contact' },
                ].map((item, i) => (
                  <li key={i}>
                    <Link href={item.href} scroll={!item.href.includes('#')} onClick={(e) => handleAnchorClick(e, item.href)} className="group block">
                      <div className="text-slate-600 font-medium text-[14px] group-hover:text-[#D95A2B] transition-colors py-1">{item.title}</div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal */}
            <div className="flex flex-col">
              <h4 className="text-[#D95A2B] font-bold text-[16px] mb-4">Legal</h4>
              <ul className="flex flex-col gap-3">
                {[
                  { title: 'Privacy Policy', desc: 'How we protect your data', href: '/legal/privacy-policy' },
                  { title: 'Terms of Service', desc: 'Our terms and conditions', href: '/legal/terms-of-service' },
                  { title: 'Cookie Policy', desc: 'How we use cookies', href: '/legal/cookie-policy' },
                  { title: 'Refund Policy', desc: 'Refund and cancellation terms', href: '/legal/refund-policy' },
                  { title: 'Credit Policy', desc: 'AI credit allocation and deduction rules', href: '/legal/credit-policy' },
                  { title: 'Security', desc: 'Your security is our priority', href: '/legal/terms-of-service#section-15' },
                ].map((item, i) => (
                  <li key={i}>
                    <Link href={item.href} scroll={!item.href.includes('#')} onClick={(e) => handleAnchorClick(e, item.href)} className="group block">
                      <div className="text-slate-600 font-medium text-[14px] group-hover:text-[#D95A2B] transition-colors py-1">{item.title}</div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </div>
      </div>

      {/* 3. App & Trust Badges */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="border-t border-slate-100 pt-8 flex flex-wrap xl:flex-nowrap items-center justify-between gap-8">

          {/* App Download */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-purple-50/50 p-3.5 sm:p-3 rounded-2xl border border-purple-100/50 w-full xl:w-auto">
            <a href="https://play.google.com/store/apps/details?id=com.dhandagrow" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3.5 sm:gap-4 group min-w-0">
              <div className="w-12 h-12 shrink-0 bg-white rounded-xl flex items-center justify-center shadow-sm border border-purple-100/50 group-hover:scale-105 transition-transform">
                <Image src="/logo.png" alt="Icon" width={30} height={30} className="w-8 h-8 object-contain" />
              </div>
              <div className="min-w-0">
                <div className="text-slate-800 font-bold text-[13px] md:text-sm group-hover:text-purple-600 transition-colors">Take DhandaGrow Everywhere</div>
                <div className="text-slate-500 text-[11px] md:text-xs">Download our mobile app and create on the go.</div>
              </div>
            </a>
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 md:ml-4 shrink-0">
              <a
                href="https://play.google.com/store/apps/details?id=com.dhandagrow"
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-3 bg-black hover:bg-slate-800 transition-colors rounded-lg flex items-center justify-center gap-2 text-white shrink-0 whitespace-nowrap flex-1 sm:flex-initial"
              >
                <PlayStoreIcon />
                <div className="flex flex-col items-start leading-none whitespace-nowrap">
                  <span className="text-[8px] text-slate-300 font-medium whitespace-nowrap">GET IT ON</span>
                  <span className="text-[11px] font-bold whitespace-nowrap">Google Play</span>
                </div>
              </a>
              <a
                href="https://apps.apple.com/app/idcom.dhandagrow"
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-3 bg-black hover:bg-slate-800 transition-colors rounded-lg flex items-center justify-center gap-2 text-white shrink-0 whitespace-nowrap flex-1 sm:flex-initial"
              >
                <AppStoreIcon />
                <div className="flex flex-col items-start leading-none whitespace-nowrap">
                  <span className="text-[8px] text-slate-300 font-medium whitespace-nowrap">Download on the</span>
                  <span className="text-[11px] font-bold whitespace-nowrap">App Store</span>
                </div>
              </a>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-6 sm:gap-8 lg:gap-12 text-center w-full xl:w-auto">
            <div>
              <div className="text-slate-900 font-bold text-lg">50K+</div>
              <div className="text-slate-500 text-[11px] uppercase tracking-wider font-semibold">Happy Users</div>
            </div>
            <div>
              <div className="text-slate-900 font-bold text-lg">1M+</div>
              <div className="text-slate-500 text-[11px] uppercase tracking-wider font-semibold">AI Posts Created</div>
            </div>
            <div>
              <div className="text-slate-900 font-bold text-lg">99.9%</div>
              <div className="text-slate-500 text-[11px] uppercase tracking-wider font-semibold">Uptime</div>
            </div>
            <div>
              <div className="text-slate-900 font-bold text-lg">24/7</div>
              <div className="text-slate-500 text-[11px] uppercase tracking-wider font-semibold">Support</div>
            </div>
          </div>

        </div>
      </div>

      {/* 4. Absolute Bottom Bar */}
      <div className="bg-[#1C1E32] text-slate-300 py-5 text-xs sm:text-sm">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col xl:flex-row justify-between items-center gap-4">
          <div className="text-center xl:text-left text-slate-400 text-xs sm:text-sm">
            <span>&copy; 2026</span>
            <span className="hidden sm:inline mx-2 text-slate-600">&bull;</span>
            <span className="block sm:inline text-slate-300">
              DhandaGrow is powered by <strong className="text-white font-medium">Seven Unique Private Limited</strong>.
            </span>
          </div>
          <div className="flex items-center">
            <LanguageSelector align="right" variant="dark" />
          </div>
        </div>
      </div>

    </footer>
  );
}
