'use client';
import { Navbar } from '@/components/Navbar';
import { PhoneModel } from '@/components/PhoneModel';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, Layers, RefreshCw, MessageSquare, Image as ImageIcon, Video, Code, FileText, Mic, CheckCircle2, Download, Search, Play, ChevronLeft, ChevronRight, Star, Plus, ArrowRight, Zap, TrendingUp, Presentation } from 'lucide-react';
import Image from 'next/image';

export default function DownloadPage() {
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [activeSlide, setActiveSlide] = useState(0);

  const appScreens = [
    { title: "AI Chat", desc: "Get instant answers and creative ideas", color: "bg-blue-600", image: "/images/about-analytics.jpg" },
    { title: "Image Generation", desc: "Turn your imagination into reality", color: "bg-purple-600", image: "/images/about-reels.jpg" },
    { title: "Video Creation", desc: "Generate high-quality videos in seconds", color: "bg-pink-600", image: "/images/about-campaigns.jpg" },
    { title: "Code Assistant", desc: "Write, debug and learn code easily", color: "bg-emerald-600", image: "/images/about-social-posts.jpg" },
    { title: "Document Tools", desc: "Work smarter with your documents", color: "bg-orange-600", image: "/images/about-calendar.jpg" }
  ];

  const faqs = [
    { question: "Is the DhandaGrow app free to use?", answer: "Yes, the basic version is free." },
    { question: "How can I download the app?", answer: "You can download it from the Google Play Store or Apple App Store." },
    { question: "Is my data safe and private?", answer: "Yes, we prioritize your privacy and data security with industry-standard encryption." },
    { question: "Is the app available on both Android and iOS?", answer: "Yes, it is available on both major platforms." },
    { question: "Do I need an account to use the app?", answer: "You can use some features as a guest, but an account is required for full access." },
    { question: "Will I get regular updates?", answer: "Yes, we release regular updates with new features and improvements." }
  ];

  return (
    <main className="min-h-screen bg-[#f8f9fc] dark:bg-[#070B14] text-slate-900 dark:text-white selection:bg-primary/30 selection:text-white pb-0 overflow-x-clip">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-24 pb-12 sm:pt-28 sm:pb-16 lg:pt-28 lg:pb-20 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-br from-indigo-100/50 via-purple-50/50 to-transparent dark:from-indigo-600/15 dark:via-purple-600/10 dark:to-transparent blur-3xl rounded-full pointer-events-none -translate-y-1/4 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gradient-to-tr from-blue-50/50 via-transparent to-transparent dark:from-blue-600/15 dark:via-transparent dark:to-transparent blur-3xl rounded-full pointer-events-none translate-y-1/4 -translate-x-1/4" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-8">
            
            {/* Left Content */}
            <div className="w-full lg:w-[45%] flex flex-col items-start pt-0 min-w-0">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-5 sm:mb-6">
                <div className="inline-flex items-center px-3 sm:px-4 py-1.5 rounded-full bg-white dark:bg-white/10 shadow-sm border border-slate-100 dark:border-white/15 backdrop-blur-md">
                  <span className="text-[11px] sm:text-xs font-bold text-slate-700 dark:text-slate-100">DhandaGrow Mobile App</span>
                </div>
                <div className="inline-flex items-center px-3 sm:px-4 py-1.5 rounded-full bg-white dark:bg-white/10 shadow-sm border border-slate-100 dark:border-white/15 backdrop-blur-md">
                  <span className="text-[11px] sm:text-xs font-bold text-slate-700 dark:text-slate-100">+ All AI Tools in Your Pocket</span>
                </div>
              </div>
              
              <h1 className="text-[34px] sm:text-5xl md:text-6xl lg:text-[72px] font-bold text-slate-900 dark:text-white mb-4 sm:mb-6 tracking-tight leading-[1.12] sm:leading-[1.1]">
                Get the Power of AI On <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">Your Mobile</span>
              </h1>
              
              <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg mb-6 sm:mb-8">
                Chat, create, design, write, code and so much more — anytime, anywhere. Download the DhandaGrow app and unlock endless possibilities on your smartphone.
              </p>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-3 sm:gap-6 mb-8 sm:mb-10">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">Fast & Secure</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-purple-100 dark:bg-purple-500/20 flex items-center justify-center shrink-0">
                    <Layers className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">All AI Tools in One App</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center shrink-0">
                    <RefreshCw className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">Sync Across Devices</span>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 mb-4 sm:mb-8 w-full">
                <a
                  href="https://play.google.com/store/apps/details?id=com.dhandagrow"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-[54px] sm:h-[60px] bg-black dark:bg-slate-900 dark:border dark:border-white/15 rounded-xl px-5 sm:px-6 flex items-center gap-3 hover:scale-105 transition-transform w-full sm:w-auto justify-center shadow-lg"
                >
                  <svg viewBox="0 0 24 24" className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .609-.92z" fill="#00D2FF" />
                    <path d="M17.207 8.585L13.792 12l3.415 3.415 3.86-2.206c.69-.394.69-1.024 0-1.418l-3.86-2.206z" fill="#FFD500" />
                    <path d="M3.609 22.186L13.792 12l3.415 3.415-12.562 7.177c-.41.234-.82.138-1.036-.406z" fill="#FF3A44" />
                    <path d="M3.609 1.814c.216-.544.626-.64 1.036-.406l12.562 7.177L13.792 12 3.609 1.814z" fill="#00F076" />
                  </svg>
                  <div className="flex flex-col items-start">
                    <span className="text-[10px] text-white/80 font-medium uppercase tracking-wider leading-none">GET IT ON</span>
                    <span className="text-lg sm:text-xl text-white font-semibold leading-tight">Google Play</span>
                  </div>
                </a>
                <a
                  href="https://apps.apple.com/app/idcom.dhandagrow"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-[54px] sm:h-[60px] bg-black dark:bg-slate-900 dark:border dark:border-white/15 rounded-xl px-5 sm:px-6 flex items-center gap-3 hover:scale-105 transition-transform w-full sm:w-auto justify-center shadow-lg"
                >
                  <svg viewBox="0 0 24 24" className="w-7 h-7 sm:w-8 sm:h-8 text-white fill-current shrink-0" xmlns="http://www.w3.org/2000/svg">
                    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.19 2.31-.88 3.5-.8 1.56.03 2.88.54 3.92 1.44-2.58 1.63-2.12 4.79.52 5.86-1.01 2.36-2.1 4.54-3.02 5.67zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                  </svg>
                  <div className="flex flex-col items-start">
                    <span className="text-[10px] text-white/80 font-medium uppercase tracking-wider leading-none">Download on the</span>
                    <span className="text-lg sm:text-xl text-white font-semibold leading-tight">App Store</span>
                  </div>
                </a>
              </div>

            </div>
            
            {/* Right Hero Image - Side by Side */}
            <div className="w-full lg:w-[55%] relative flex items-center justify-center gap-5 lg:gap-7 mt-6 lg:mt-0">
              {/* Left Phone (Splash Screen) */}
              <div className="relative w-[240px] h-[480px] sm:w-[255px] sm:h-[510px] md:w-[235px] md:h-[475px] lg:w-[255px] lg:h-[515px] shrink-0 transition-transform duration-500 hover:-translate-y-2">
                <div className="absolute inset-0 bg-black rounded-[36px] sm:rounded-[40px] border-[8px] border-black shadow-2xl overflow-hidden shadow-indigo-500/20">
                  <div className="absolute top-0 w-full h-6 bg-black rounded-b-2xl sm:rounded-b-3xl z-10 mx-auto left-0 right-0 max-w-[120px] sm:max-w-[130px]" />
                  <img src="/splash.png" alt="App splash" className="w-full h-full object-cover" />
                </div>
              </div>
              {/* Right Phone (App Screenshot) */}
              <div className="relative hidden md:block md:w-[235px] md:h-[475px] lg:w-[255px] lg:h-[515px] shrink-0 md:translate-y-4 transition-transform duration-500 hover:translate-y-2">
                <div className="absolute inset-0 bg-black rounded-[38px] border-[8px] border-slate-800 shadow-2xl overflow-hidden shadow-black/35">
                  <div className="absolute top-0 w-full h-6 bg-black rounded-b-3xl z-10 mx-auto left-0 right-0 max-w-[130px]" />
                  <img src="/ss.png" alt="App screenshot" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Tools Marquee (Horizontally Moving) */}
      <section className="py-6 bg-white dark:bg-[#0B0F19] relative z-20 border-b border-slate-100 dark:border-white/10 shadow-xs overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 bg-gradient-to-r from-white dark:from-[#0B0F19] to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 bg-gradient-to-l from-white dark:from-[#0B0F19] to-transparent z-10" />
        <div className="feature-marquee-track py-2">
          {[
            { icon: MessageSquare, color: "bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400", title: "AI Chat", desc: "Get instant answers to any question" },
            { icon: ImageIcon, color: "bg-purple-100 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400", title: "Image Generation", desc: "Create stunning images with AI" },
            { icon: Presentation, color: "bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400", title: "Google PPT", desc: "Generate & export AI presentations" },
            { icon: Video, color: "bg-pink-100 text-pink-600 dark:bg-pink-500/20 dark:text-pink-400", title: "Video Creation", desc: "Generate videos in seconds" },
            { icon: Code, color: "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400", title: "Code Assistant", desc: "Write, debug and learn code" },
            { icon: FileText, color: "bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400", title: "Document Tools", desc: "Summarize, rewrite and analyze files" },
            { icon: Mic, color: "bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400", title: "Voice & More", desc: "Speak, transcribe and explore more" },
            { icon: MessageSquare, color: "bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400", title: "AI Chat", desc: "Get instant answers to any question" },
            { icon: ImageIcon, color: "bg-purple-100 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400", title: "Image Generation", desc: "Create stunning images with AI" },
            { icon: Presentation, color: "bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400", title: "Google PPT", desc: "Generate & export AI presentations" },
            { icon: Video, color: "bg-pink-100 text-pink-600 dark:bg-pink-500/20 dark:text-pink-400", title: "Video Creation", desc: "Generate videos in seconds" },
            { icon: Code, color: "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400", title: "Code Assistant", desc: "Write, debug and learn code" },
            { icon: FileText, color: "bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400", title: "Document Tools", desc: "Summarize, rewrite and analyze files" },
            { icon: Mic, color: "bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400", title: "Voice & More", desc: "Speak, transcribe and explore more" }
          ].map((tool, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center justify-center text-center bg-white dark:bg-white/5 p-4 sm:p-5 rounded-2xl hover:shadow-xl transition-all border border-slate-100 dark:border-white/10 hover:border-slate-200 dark:hover:border-white/20 shrink-0 mx-2 sm:mx-3 w-[165px] sm:w-[190px] group cursor-pointer"
            >
              <div className={`w-12 h-12 rounded-2xl ${tool.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                <tool.icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white mb-1.5 text-sm whitespace-nowrap">{tool.title}</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug font-medium line-clamp-2">{tool.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Dark Section - One App Endless Possibilities */}
      <section className="pt-10 pb-12 lg:pt-14 lg:pb-16 bg-[#090b14] relative overflow-hidden">
        <div className="absolute top-1/2 left-1/4 w-[500px] h-[500px] bg-indigo-600/20 blur-[120px] rounded-full pointer-events-none -translate-y-1/2" />
        <div className="absolute top-1/2 right-1/4 w-[500px] h-[500px] bg-purple-600/20 blur-[120px] rounded-full pointer-events-none -translate-y-1/2" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-24">
            
            {/* Left 3D Phone Model */}
            <div className="w-full lg:w-1/2 relative h-[320px] sm:h-[420px] md:h-[450px] lg:h-[500px] overflow-hidden">
               <PhoneModel />
            </div>

            {/* Right Content */}
            <div className="w-full lg:w-1/2 text-center lg:text-left">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 sm:mb-6 tracking-tight leading-tight">
                One App. Endless <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">Possibilities.</span>
              </h2>
              <p className="text-base sm:text-lg text-slate-400 mb-8 sm:mb-10 font-medium">
                Access all AI tools in a single, powerful app. Designed for creators, students, professionals and businesses.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-y-6 sm:gap-x-8 text-left max-w-lg mx-auto lg:mx-0">
                {[
                  "User-Friendly Interface", "Light & Dark Mode",
                  "Regular Updates", "Works on All Devices",
                  "Secure & Private", "24/7 Support"
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 bg-white/5 p-3 rounded-xl border border-white/10">
                    <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-white font-medium text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            
          </div>
        </div>
      </section>

      {/* How to Get the App */}
      <section className="pt-10 pb-12 lg:pt-14 lg:pb-16 bg-white dark:bg-[#070B14] relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-16">
            
            <div className="w-full lg:w-3/5 text-center lg:text-left">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-3 sm:mb-4 tracking-tight">
                How to <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-500 dark:from-purple-400 dark:to-pink-400">Get the App</span>
              </h2>
              <p className="text-base sm:text-lg text-slate-500 dark:text-slate-400 mb-8 font-medium">
                Download and start using DhandaGrow in just a few simple steps.
              </p>
              
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-7 sm:gap-4 lg:gap-6 justify-between relative pt-3 sm:pt-0">
                {/* Step 1 */}
                <div className="bg-white dark:bg-[#0E131F] border border-slate-100 dark:border-white/10 rounded-3xl p-6 shadow-xl shadow-slate-200/40 dark:shadow-none flex-1 relative w-full sm:w-auto z-10 text-center">
                  <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold absolute -top-3.5 left-4 sm:-top-4 sm:-left-4 shadow-lg">1</div>
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <Play className="w-8 h-8 text-slate-700 dark:text-slate-200" />
                    <svg viewBox="0 0 24 24" className="w-8 h-8 text-slate-700 dark:text-slate-200 fill-current" xmlns="http://www.w3.org/2000/svg">
                      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.19 2.31-.88 3.5-.8 1.56.03 2.88.54 3.92 1.44-2.58 1.63-2.12 4.79.52 5.86-1.01 2.36-2.1 4.54-3.02 5.67zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                    </svg>
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white mb-2">Open App Store</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Go to Google Play Store or Apple App Store on your mobile device.</p>
                </div>
                
                <ArrowRight className="hidden sm:block w-6 h-6 text-slate-300 dark:text-slate-600 shrink-0" />
                
                {/* Step 2 */}
                <div className="bg-white dark:bg-[#0E131F] border border-slate-100 dark:border-white/10 rounded-3xl p-6 shadow-xl shadow-slate-200/40 dark:shadow-none flex-1 relative w-full sm:w-auto z-10 text-center">
                  <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold absolute -top-3.5 left-4 sm:-top-4 sm:-left-4 shadow-lg">2</div>
                  <Download className="w-8 h-8 text-slate-700 dark:text-slate-200 mx-auto mb-4" />
                  <h4 className="font-bold text-slate-900 dark:text-white mb-2">Search & Install</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Search for <strong className="dark:text-slate-200">&quot;DhandaGrow&quot;</strong> and tap Install.</p>
                </div>

                <ArrowRight className="hidden sm:block w-6 h-6 text-slate-300 dark:text-slate-600 shrink-0" />

                {/* Step 3 */}
                <div className="bg-white dark:bg-[#0E131F] border border-slate-100 dark:border-white/10 rounded-3xl p-6 shadow-xl shadow-slate-200/40 dark:shadow-none flex-1 relative w-full sm:w-auto z-10 text-center">
                  <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold absolute -top-3.5 left-4 sm:-top-4 sm:-left-4 shadow-lg">3</div>
                  <Zap className="w-8 h-8 text-slate-700 dark:text-slate-200 mx-auto mb-4" />
                  <h4 className="font-bold text-slate-900 dark:text-white mb-2">Start Creating</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Open the app and explore powerful AI tools.</p>
                </div>
              </div>
            </div>

            {/* Right QR Box */}
            <div className="w-full lg:w-2/5">
               <div className="bg-[#f8f9fc] dark:bg-[#0E131F] rounded-3xl sm:rounded-[40px] p-6 lg:p-8 flex flex-col items-center justify-center text-center border border-slate-100 dark:border-white/10 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-200/40 dark:bg-blue-500/15 blur-[50px] rounded-full pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-200/40 dark:bg-purple-500/15 blur-[50px] rounded-full pointer-events-none" />
                  
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 relative z-10">Download Now</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 relative z-10">Scan the QR code or click below to get the app on your device.</p>
                  
                  <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 mb-6 relative z-10">
                     <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://su-ai.com/download" alt="QR Code" className="w-32 h-32" />
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 relative z-10 w-full max-w-[320px]">
                     <a
                        href="https://play.google.com/store/apps/details?id=com.dhandagrow"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[48px] h-[48px] bg-black rounded-xl w-full sm:flex-1 flex items-center justify-center gap-2 hover:scale-105 transition-transform px-4"
                     >
                        <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" xmlns="http://www.w3.org/2000/svg">
                          <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .609-.92z" fill="#00D2FF" />
                          <path d="M17.207 8.585L13.792 12l3.415 3.415 3.86-2.206c.69-.394.69-1.024 0-1.418l-3.86-2.206z" fill="#FFD500" />
                          <path d="M3.609 22.186L13.792 12l3.415 3.415-12.562 7.177c-.41.234-.82.138-1.036-.406z" fill="#FF3A44" />
                          <path d="M3.609 1.814c.216-.544.626-.64 1.036-.406l12.562 7.177L13.792 12 3.609 1.814z" fill="#00F076" />
                        </svg>
                        <div className="flex flex-col items-start">
                           <span className="text-[8px] text-white/80 font-medium leading-none">GET IT ON</span>
                           <span className="text-sm text-white font-semibold leading-tight whitespace-nowrap">Google Play</span>
                        </div>
                     </a>
                     <a
                        href="https://apps.apple.com/app/idcom.dhandagrow"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[48px] h-[48px] bg-black rounded-xl w-full sm:flex-1 flex items-center justify-center gap-2 hover:scale-105 transition-transform px-4"
                     >
                        <svg viewBox="0 0 24 24" className="w-5 h-5 text-white fill-current shrink-0" xmlns="http://www.w3.org/2000/svg">
                          <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.19 2.31-.88 3.5-.8 1.56.03 2.88.54 3.92 1.44-2.58 1.63-2.12 4.79.52 5.86-1.01 2.36-2.1 4.54-3.02 5.67zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                        </svg>
                        <div className="flex flex-col items-start">
                           <span className="text-[8px] text-white/80 font-medium leading-none">Download on the</span>
                           <span className="text-sm text-white font-semibold leading-tight whitespace-nowrap">App Store</span>
                        </div>
                     </a>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* A Glimpse Inside the App */}
      <section className="pt-10 pb-12 lg:pt-14 lg:pb-16 bg-[#f8f9fc] dark:bg-[#0B0F19] relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 lg:mb-10">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 dark:text-white tracking-tight mb-3 sm:mb-4">
              A Glimpse <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-600 dark:from-purple-400 dark:to-indigo-400">Inside</span> the App
            </h2>
            <p className="text-base sm:text-lg text-slate-500 dark:text-slate-400 font-medium">
              Clean, simple and powerful interface designed for everyone.
            </p>
          </div>
          
          <div className="relative">
            {(() => {
              const renderScreenCard = (item: (typeof appScreens)[number], key: string | number) => (
                <div key={key} className="flex flex-col items-center shrink-0">
                  <div className="w-[230px] h-[450px] sm:w-[250px] sm:h-[490px] md:w-[185px] md:h-[370px] lg:w-[172px] lg:h-[345px] xl:w-[192px] xl:h-[385px] bg-slate-900 rounded-[30px] md:rounded-[26px] xl:rounded-[30px] border-[5px] border-black shadow-xl relative mb-4 overflow-hidden">
                    <div className="absolute top-0 w-full h-4 bg-black rounded-b-xl z-10 mx-auto left-0 right-0 max-w-[78px]" />
                    <div className="w-full h-full bg-slate-900 flex flex-col p-3 pt-7">
                      {/* Mock UI */}
                      <div className="w-full flex items-center justify-between mb-3 relative z-10 gap-1">
                        <ChevronLeft className="w-4 h-4 text-white/50 shrink-0" />
                        <span className="text-white text-xs font-semibold truncate">{item.title}</span>
                        <div className="w-4 h-4 shrink-0" />
                      </div>
                      <div className="flex-1 rounded-xl bg-slate-800 border border-white/5 overflow-hidden flex items-center justify-center relative z-10">
                        <img src={item.image} alt={item.title} className="w-full h-full object-cover opacity-60" />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />

                        {/* Floating UI Elements based on title */}
                        {item.title === 'Video Creation' && (
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
                            <Play className="w-4 h-4 text-white fill-current" />
                          </div>
                        )}
                        {item.title === 'Code Assistant' && (
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 p-2.5 bg-slate-800 rounded-lg border border-slate-700 shadow-xl">
                            <div className="h-1.5 w-12 bg-blue-500 rounded mb-1.5"></div>
                            <div className="h-1.5 w-16 bg-green-400 rounded mb-1.5"></div>
                            <div className="h-1.5 w-10 bg-purple-400 rounded"></div>
                          </div>
                        )}
                      </div>

                      <div className="mt-3 flex gap-1.5 relative z-10">
                        <div className="flex-1 bg-slate-800 rounded-lg h-8 flex items-center px-2.5 border border-slate-700 min-w-0">
                          <span className="text-white/30 text-[9px] truncate">Type a message...</span>
                        </div>
                        <div className={`w-8 h-8 rounded-lg ${item.color} flex items-center justify-center shrink-0`}>
                          <ArrowRight className="w-3.5 h-3.5 text-white" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">{item.title}</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center max-w-[180px]">{item.desc}</p>
                </div>
              );

              const tabletScreens = [0, 1, 2].map((offset) => appScreens[(activeSlide + offset) % appScreens.length]);

              return (
                <>
                  {/* Mobile: 1 active screen */}
                  <div className="flex justify-center py-4 md:hidden">
                    {renderScreenCard(appScreens[activeSlide], `mobile-${activeSlide}`)}
                  </div>

                  {/* Tablet (md): 3 cycling screens */}
                  <div className="hidden md:flex lg:hidden justify-center items-start gap-5 py-4 px-12">
                    {tabletScreens.map((item, idx) => renderScreenCard(item, `tablet-${idx}`))}
                  </div>

                  {/* Desktop (lg+): all 5 compact screens fit cleanly without clipping */}
                  <div className="hidden lg:flex justify-center items-start gap-4 xl:gap-5 py-4 lg:py-6">
                    {appScreens.map((item, idx) => renderScreenCard(item, `desktop-${idx}`))}
                  </div>
                </>
              );
            })()}

            {/* Mobile Slide Controls */}
            <div className="flex md:hidden items-center justify-center gap-4 mt-4">
              <button
                type="button"
                aria-label="Previous screen"
                onClick={() => setActiveSlide((prev) => (prev - 1 + appScreens.length) % appScreens.length)}
                className="w-10 h-10 bg-white dark:bg-slate-800 rounded-full shadow-md border border-slate-100 dark:border-white/10 flex items-center justify-center active:scale-95 transition-transform"
              >
                <ChevronLeft className="w-5 h-5 text-slate-700 dark:text-slate-200" />
              </button>
              <div className="flex items-center gap-2">
                {appScreens.map((screen, idx) => (
                  <button
                    key={screen.title}
                    type="button"
                    aria-label={`Show ${screen.title}`}
                    onClick={() => setActiveSlide(idx)}
                    className={`h-2 rounded-full transition-all ${idx === activeSlide ? 'w-6 bg-indigo-600 dark:bg-indigo-400' : 'w-2 bg-slate-300 dark:bg-slate-700'}`}
                  />
                ))}
              </div>
              <button
                type="button"
                aria-label="Next screen"
                onClick={() => setActiveSlide((prev) => (prev + 1) % appScreens.length)}
                className="w-10 h-10 bg-white dark:bg-slate-800 rounded-full shadow-md border border-slate-100 dark:border-white/10 flex items-center justify-center active:scale-95 transition-transform"
              >
                <ChevronRight className="w-5 h-5 text-slate-700 dark:text-slate-200" />
              </button>
            </div>
            
            {/* Tablet (md) Slide Arrows */}
            <button
              type="button"
              aria-label="Previous screen"
              onClick={() => setActiveSlide((prev) => (prev - 1 + appScreens.length) % appScreens.length)}
              className="absolute left-0 top-[40%] -translate-y-1/2 w-10 h-10 bg-white dark:bg-slate-800 rounded-full shadow-lg border border-transparent dark:border-white/10 flex items-center justify-center hover:scale-110 transition-transform z-20 hidden md:flex lg:hidden"
            >
              <ChevronLeft className="w-5 h-5 text-slate-700 dark:text-slate-200" />
            </button>
            <button
              type="button"
              aria-label="Next screen"
              onClick={() => setActiveSlide((prev) => (prev + 1) % appScreens.length)}
              className="absolute right-0 top-[40%] -translate-y-1/2 w-10 h-10 bg-white dark:bg-slate-800 rounded-full shadow-lg border border-transparent dark:border-white/10 flex items-center justify-center hover:scale-110 transition-transform z-20 hidden md:flex lg:hidden"
            >
              <ChevronRight className="w-5 h-5 text-slate-700 dark:text-slate-200" />
            </button>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-12 lg:py-16 bg-white dark:bg-[#070B14] relative border-b border-slate-100 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-10">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 dark:text-white tracking-tight mb-3 sm:mb-4">
              Loved by <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-600 dark:from-purple-400 dark:to-indigo-400">Users</span> Worldwide
            </h2>
            <p className="text-base sm:text-lg text-slate-500 dark:text-slate-400 font-medium">
              Join millions who are already creating, learning and growing with DhandaGrow.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-8">
            {[
              { name: "Priya Sharma", role: "Student", text: '"DhandaGrow app has made my study so much easier. I can get instant answers and create amazing notes."' },
              { name: "Rahul Mehta", role: "Content Creator", text: '"The image and video generation tools are incredible. Everything I need is in one app!"' },
              { name: "Aman Verma", role: "Developer", text: '"The code assistant saves me hours. Best AI app I have ever used."' }
            ].map((t, i) => (
              <div key={i} className="bg-white dark:bg-[#0E131F] border border-slate-100 dark:border-white/10 p-6 sm:p-8 rounded-3xl shadow-xl shadow-slate-200/40 dark:shadow-none relative">
                <div className="flex items-center gap-4 mb-5 sm:mb-6">
                  <img src={`https://i.pravatar.cc/150?img=${i+4}`} alt={t.name} className="w-14 h-14 rounded-full bg-slate-100 dark:bg-slate-800 object-cover shrink-0" />
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white">{t.name}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t.role}</p>
                    <div className="flex text-yellow-400 mt-1">
                      {[1,2,3,4,5].map(s => <Star key={s} className="w-3 h-3 fill-current" />)}
                    </div>
                  </div>
                </div>
                <p className="text-slate-600 dark:text-slate-300 font-medium text-sm leading-relaxed">{t.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-12 lg:py-16 bg-[#f8f9fc] dark:bg-[#0B0F19] relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-8 gap-4 md:gap-6">
            <div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 dark:text-white tracking-tight mb-3 sm:mb-4">
                Frequently Asked <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">Questions</span>
              </h2>
              <p className="text-base sm:text-lg text-slate-500 dark:text-slate-400 font-medium">
                Everything you need to know about the DhandaGrow app.
              </p>
            </div>
            <Button asChild variant="default" className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shrink-0">
              <Link href="/help#faqs">View All FAQs</Link>
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
            {faqs.map((faq, idx) => (
              <div key={idx} className="bg-white dark:bg-[#0E131F] rounded-2xl border border-slate-100 dark:border-white/10 overflow-hidden shadow-sm">
                <button 
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full text-left p-4 sm:p-6 flex items-center justify-between font-semibold text-slate-900 dark:text-white text-sm sm:text-base"
                >
                  <span className="pr-4">{faq.question}</span>
                  <Plus className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${activeFaq === idx ? 'rotate-45' : ''}`} />
                </button>
                {activeFaq === idx && (
                  <div className="px-4 pb-4 sm:px-6 sm:pb-6 text-slate-500 dark:text-slate-300 text-sm font-medium leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
