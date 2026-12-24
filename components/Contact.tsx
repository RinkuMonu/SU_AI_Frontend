'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, MapPin, Mail, Phone, Clock, CheckCircle2, AlertCircle, Loader2, Sparkles } from 'lucide-react';
import api from '@/lib/api';

const SUCCESS_AUTO_HIDE_MS = 4000;

export function Contact() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bannerStageRef = useRef<HTMLDivElement | null>(null);
  const bannerSlotRef = useRef<HTMLDivElement | null>(null);
  const dockSlotRef = useRef<HTMLDivElement | null>(null);
  const formCardRef = useRef<HTMLDivElement | null>(null);
  const [isDocked, setIsDocked] = useState(false);

  const [flight, setFlight] = useState<{
    dx: number;
    dy: number;
    scale: number;
    slotHeight: number;
  }>({
    dx: 0,
    dy: 0,
    scale: 1,
    slotHeight: 460,
  });

  useEffect(() => {
    const measureFlight = () => {
      if (typeof window === 'undefined') return;
      if (window.innerWidth < 1024) {
        setFlight({ dx: 0, dy: -28, scale: 0.97, slotHeight: 420 });
        return;
      }
      const bEl = bannerSlotRef.current;
      const dEl = dockSlotRef.current;
      if (!bEl || !dEl) return;

      const bRect = bEl.getBoundingClientRect();
      const dRect = dEl.getBoundingClientRect();
      if (bRect.width <= 0 || dRect.width <= 0) return;

      const scale = Math.min(1, Number((bRect.width / dRect.width).toFixed(3)));
      setFlight({
        dx: Math.round(bRect.left - dRect.left),
        dy: Math.round(bRect.top - dRect.top),
        scale,
        slotHeight: Math.round(dRect.height * scale),
      });
    };

    measureFlight();
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(measureFlight).catch(() => {});
    }
    const ro = new ResizeObserver(measureFlight);
    if (bannerSlotRef.current) ro.observe(bannerSlotRef.current);
    if (dockSlotRef.current) ro.observe(dockSlotRef.current);
    window.addEventListener('resize', measureFlight);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureFlight);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: bannerStageRef,
    offset: ['start 14%', 'end 36%'],
  });

  // Stylish +2.5deg clockwise tilt inside banner, smoothly straightening to 0deg upon landing
  const flyX = useTransform(scrollYProgress, [0, 1], [flight.dx, 0]);
  const flyY = useTransform(scrollYProgress, [0, 1], [flight.dy, 0]);
  const flyScale = useTransform(scrollYProgress, [0, 1], [flight.scale, 1]);
  const flyRotate = useTransform(scrollYProgress, [0, 0.72, 1], [2.5, 0.6, 0]);
  const slotHintOpacity = useTransform(scrollYProgress, [0.42, 0.78], [0, 1]);

  const syncDockState = (latest: number) => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 1024;
    const threshold = isMobile ? 0.65 : 0.94;
    const docked = latest >= threshold;
    setIsDocked((prev) => {
      if (prev && !docked && typeof document !== 'undefined') {
        const activeEl = document.activeElement as HTMLElement | null;
        if (activeEl && formCardRef.current?.contains(activeEl)) {
          activeEl.blur();
        }
      }
      return docked;
    });
  };

  useMotionValueEvent(scrollYProgress, 'change', syncDockState);

  useEffect(() => {
    syncDockState(scrollYProgress.get());
  }, [scrollYProgress]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');

  // Auto-hide the success banner after 4s and clear it when leaving the section
  useEffect(() => {
    if (status !== 'success') return;

    const clearSuccess = () => {
      setStatus('idle');
      setFeedbackMessage('');
    };

    const timer = window.setTimeout(clearSuccess, SUCCESS_AUTO_HIDE_MS);

    let observer: IntersectionObserver | null = null;
    let hasBeenVisible = false;
    const sectionEl = sectionRef.current;

    if (sectionEl && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          if (entry.isIntersecting) {
            hasBeenVisible = true;
          } else if (hasBeenVisible) {
            clearSuccess();
          }
        },
        { threshold: 0 }
      );
      observer.observe(sectionEl);
    }

    const handleHashChange = () => {
      if (window.location.hash && window.location.hash !== '#contact') {
        clearSuccess();
      }
    };
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      window.clearTimeout(timer);
      if (observer) observer.disconnect();
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [status]);

  // Reset form to a clean state if restored from browser back/forward cache (bfcache)
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
        setStatus('idle');
        setFeedbackMessage('');
        setIsSubmitting(false);
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, []);

  const handleFieldChange = (setter: React.Dispatch<React.SetStateAction<string>>, value: string) => {
    if (!isDocked) return;
    setter(value);
    if (status !== 'idle') {
      setStatus('idle');
      setFeedbackMessage('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDocked) return;
    setStatus('idle');
    setFeedbackMessage('');

    // Client-side validations
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (!cleanName) {
      setStatus('error');
      setFeedbackMessage('Please enter your name.');
      return;
    }

    if (!cleanEmail || !/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      setStatus('error');
      setFeedbackMessage('Please enter a valid email address.');
      return;
    }

    if (!cleanSubject) {
      setStatus('error');
      setFeedbackMessage('Please enter a subject.');
      return;
    }

    if (!cleanMessage || cleanMessage.length < 5) {
      setStatus('error');
      setFeedbackMessage('Please enter a message (at least 5 characters).');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await api.post('/api/v1/leads', {
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
        source: 'website_contact_form'
      });

      if (res.data?.success || res.status === 200 || res.status === 201) {
        setStatus('success');
        setFeedbackMessage(
          res.data?.message || 'Thank you! Your message has been sent successfully. We will get back to you soon.'
        );
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
      } else {
        setStatus('error');
        setFeedbackMessage(res.data?.message || 'Unable to submit your message. Please try again.');
      }
    } catch (err: unknown) {
      console.error('Contact form submission error:', err);
      const responseData = (
        err as { response?: { data?: { detail?: unknown; message?: string } } }
      )?.response?.data;
      const detail = responseData?.detail;
      const detailMessage = Array.isArray(detail)
        ? (detail[0] as { msg?: string } | undefined)?.msg
        : typeof detail === 'string'
          ? detail
          : null;
      const serverError =
        detailMessage ||
        responseData?.message ||
        'Failed to send message. Please try again or email us directly at help@dhandagrow.com.';
      setStatus('error');
      setFeedbackMessage(serverError);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section ref={sectionRef} id="contact" className="pt-8 sm:pt-12 pb-14 sm:pb-18 relative bg-white overflow-x-clip border-t border-slate-100 scroll-mt-24">
      {/* Soft brand gradient glows */}
      <div className="absolute top-1/2 right-0 w-[500px] h-[500px] bg-gradient-to-br from-orange-100/40 via-pink-100/40 to-transparent blur-[140px] rounded-full pointer-events-none translate-x-1/3 -translate-y-1/2" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-purple-100/40 via-indigo-100/40 to-transparent blur-[140px] rounded-full pointer-events-none -translate-x-1/3 translate-y-1/3" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Full-Screen Top Card Banner Stage + Scroll-Driven Flying Form Card */}
        <div ref={bannerStageRef} className="relative mb-10 sm:mb-16">
          <div className="min-h-0 lg:min-h-[84vh] px-5 py-9 sm:p-10 lg:p-14 flex items-center relative">
            {/* Clipped Backdrop (kept separate so flying card is never cut off at edges) */}
            <div className="absolute inset-0 rounded-[24px] sm:rounded-[32px] lg:rounded-[40px] bg-gradient-to-br from-[#321367] via-[#261052] to-[#120829] dark:from-[#111827] dark:via-[#0f172a] dark:to-[#161f33] border border-purple-500/20 dark:border-white/15 shadow-[0_28px_80px_-20px_rgba(50,19,103,0.45)] dark:shadow-[0_28px_80px_-20px_rgba(0,0,0,0.65)] overflow-hidden pointer-events-none">
              <div
                className="absolute inset-0 opacity-15"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.18) 1px, transparent 1px)',
                  backgroundSize: '48px 48px',
                }}
              />
            </div>

            <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center">
              {/* Left Banner Info */}
              <div className="lg:col-span-6 space-y-4 sm:space-y-5">
                <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-white/10 border border-white/15 text-[11px] sm:text-xs font-semibold text-white">
                  <Sparkles className="w-3.5 h-3.5 text-[#fc9a5d] shrink-0" />
                  <span>Direct Brand &amp; Enterprise Desk</span>
                </div>

                <h2 className="text-[26px] min-[375px]:text-3xl sm:text-4xl lg:text-[46px] font-black text-white tracking-tight leading-[1.1]">
                  Let&apos;s Scale Your Brand{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff]">
                    Together.
                  </span>
                </h2>

                <p className="text-xs min-[375px]:text-sm sm:text-base text-purple-100/80 max-w-lg leading-relaxed">
                  Custom AI campaigns, dedicated creator partnerships, or enterprise plans &mdash; scroll down and watch the message card fly straight into our contact dock below.
                </p>

                <div className="flex flex-wrap gap-2 sm:gap-2.5 pt-1">
                  <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-[11px] sm:text-xs text-white/90">
                    <Mail className="w-3.5 h-3.5 text-[#fc9a5d] shrink-0" />
                    help@dhandagrow.com
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-[11px] sm:text-xs text-white/90">
                    <Phone className="w-3.5 h-3.5 text-[#fc9a5d] shrink-0" />
                    +91 77338 86507
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-[11px] sm:text-xs text-white/90">
                    <MapPin className="w-3.5 h-3.5 text-[#fc9a5d] shrink-0" />
                    Jaipur, India
                  </span>
                </div>

                <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-mono font-semibold text-[#fc9a5d] pt-1 sm:pt-2 leading-snug">
                  <ArrowDown className="w-4 h-4 animate-bounce shrink-0" />
                  <span className="lg:hidden">SCROLL DOWN &rarr; GET IN TOUCH</span>
                  <span className="hidden lg:inline">SCROLL TO FLY CARD DOWN &rarr; GET IN TOUCH</span>
                </div>
              </div>

              {/* Right Banner Target Slot: Exact matched height, outline stays invisible until card flies down */}
              <div className="lg:col-span-6 hidden lg:flex justify-end">
                <div
                  ref={bannerSlotRef}
                  style={{ height: `${flight.slotHeight}px` }}
                  className="w-full max-w-[460px] relative pointer-events-none select-none"
                >
                  <motion.div
                    style={{ opacity: slotHintOpacity }}
                    className="absolute inset-0 rotate-[2.5deg] rounded-[28px] border border-dashed border-white/25 bg-white/[0.04] flex flex-col items-center justify-center text-center p-6"
                  >
                    <ArrowDown className="w-6 h-6 text-[#fc9a5d]/80 mb-2 animate-bounce" />
                    <span className="text-xs font-mono uppercase tracking-wider text-purple-200/80">
                      Contact Card Flying to Dock &darr;
                    </span>
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-7 sm:mb-9">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-50 border border-slate-200/80 mb-3 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-gradient-to-r from-[#FF6B00] via-[#E11D48] to-[#7C3AED]" />
            <span className="text-xs font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B00] via-[#E11D48] to-[#7C3AED] tracking-wide">
              Contact Us
            </span>
          </div>

          <h2 className="text-2xl min-[375px]:text-[28px] sm:text-3xl md:text-4xl lg:text-[44px] xl:text-5xl 2xl:text-[54px] font-extrabold text-slate-900 tracking-tight leading-tight mb-3">
            Get in <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B00] via-[#E11D48] to-[#7C3AED]">Touch</span>
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm md:text-base xl:text-lg max-w-xl mx-auto leading-relaxed">
            We&apos;d love to hear from you. Send us a message and we&apos;ll respond soon.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 max-w-5xl mx-auto">
          
          {/* Left Column - Contact Info */}
          <div className="lg:col-span-2 bg-white border border-slate-200/90 rounded-[28px] p-7 sm:p-8 flex flex-col justify-between relative overflow-hidden shadow-[0_4px_30px_rgba(0,0,0,0.04)]">
            <div className="space-y-6 sm:space-y-7 relative z-10">
              
              {/* Office */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-50 to-amber-100/70 border border-orange-200/80 flex items-center justify-center shrink-0 shadow-xs">
                  <MapPin className="w-5 h-5 text-[#FF6B00]" />
                </div>
                <div>
                  <h4 className="text-slate-900 font-bold text-[14px] mb-0.5">Our Office</h4>
                  <p className="text-slate-600 text-[13px] leading-relaxed">
                    Sevenunique Tech Solutions Pvt Ltd<br />
                    Jaipur, Rajasthan 302017, India
                  </p>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-50 to-rose-100/70 border border-pink-200/80 flex items-center justify-center shrink-0 shadow-xs">
                  <Mail className="w-5 h-5 text-[#f0449b]" />
                </div>
                <div>
                  <h4 className="text-slate-900 font-bold text-[14px] mb-0.5">Email Us</h4>
                  <a href="mailto:help@dhandagrow.com" className="text-slate-600 hover:text-pink-600 transition-colors text-[13px]">
                    help@dhandagrow.com
                  </a>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-50 to-indigo-100/70 border border-purple-200/80 flex items-center justify-center shrink-0 shadow-xs">
                  <Phone className="w-5 h-5 text-[#7d36fa]" />
                </div>
                <div>
                  <h4 className="text-slate-900 font-bold text-[14px] mb-0.5">Call Us</h4>
                  <a href="tel:+917733886507" className="text-slate-600 hover:text-purple-600 transition-colors text-[13px] font-medium">
                    +91 77338 86507
                  </a>
                </div>
              </div>

              {/* Working Hours */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100/70 border border-blue-200/80 flex items-center justify-center shrink-0 shadow-xs">
                  <Clock className="w-5 h-5 text-[#2563eb]" />
                </div>
                <div>
                  <h4 className="text-slate-900 font-bold text-[14px] mb-0.5">Working Hours</h4>
                  <p className="text-slate-600 text-[13px]">Mon - Sat: 9:00 AM - 6:00 PM</p>
                </div>
              </div>
            </div>

            {/* Social Media Links */}
            <div className="mt-8 pt-6 border-t border-slate-100 relative z-10">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Connect With Us</p>
              <div className="flex items-center gap-2.5 flex-wrap">
                <a href="https://www.instagram.com/dhandagrow" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-xl overflow-hidden flex items-center justify-center shadow-xs hover:scale-110 hover:shadow-md transition-all" aria-label="Instagram">
                  <img src="/images/instagram-logo.webp" alt="Instagram" className="w-full h-full object-cover" />
                </a>
                <a href="https://www.facebook.com/profile.php?id=61595209640733" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center shadow-xs hover:scale-110 hover:shadow-md transition-all" aria-label="Facebook">
                  <img src="/images/facebook-logo.webp" alt="Facebook" className="w-full h-full object-cover" />
                </a>
                <a href="https://www.youtube.com/@DhandhaGrow" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-xl bg-[#FF0000] flex items-center justify-center text-white shadow-xs hover:scale-110 hover:shadow-md transition-all" aria-label="YouTube">
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                </a>
                <a href="https://x.com/DhandaGrow" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-white shadow-xs hover:scale-110 hover:shadow-md transition-all" aria-label="X">
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/></svg>
                </a>
                <a href="https://in.pinterest.com/dhandhagrow/" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-xl bg-[#E60023] flex items-center justify-center text-white shadow-xs hover:scale-110 hover:shadow-md transition-all" aria-label="Pinterest">
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.366 18.592 0 12.017 0z"/></svg>
                </a>
                <a href="https://www.linkedin.com/company/dhandagrow" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-xl overflow-hidden flex items-center justify-center shadow-xs hover:scale-110 hover:shadow-md transition-all" aria-label="LinkedIn">
                  <img src="/images/linkedin-logo.webp" alt="LinkedIn" className="w-full h-full object-cover" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Column - Single Real Interactive Contact Form Card (flies smoothly from banner into this slot) */}
          <div ref={dockSlotRef} className="lg:col-span-3 relative">
            <div
              className="hidden lg:flex absolute inset-0 rounded-[28px] border border-dashed border-slate-300 bg-slate-50/50 items-center justify-center pointer-events-none select-none"
              aria-hidden="true"
            >
              <span className="text-xs font-mono text-slate-500">Card Landing Zone</span>
            </div>
            <motion.div
              ref={formCardRef}
              style={{
                x: flyX,
                y: flyY,
                scale: flyScale,
                rotate: flyRotate,
                transformOrigin: 'top left',
              }}
              className={`relative z-30 w-full bg-white border border-slate-300/90 rounded-[28px] p-7 sm:p-8 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.18)] will-change-transform ${
                !isDocked ? 'cursor-default select-none' : ''
              }`}
            >
            <form
              className={`space-y-4 relative z-10 flex flex-col h-full ${
                !isDocked ? 'pointer-events-none select-none' : ''
              }`}
              onSubmit={handleSubmit}
            >
              
              {/* Feedback Alert Banner */}
              {status === 'success' && (
                <div className="p-4 rounded-[14px] bg-emerald-50 border border-emerald-200/80 text-emerald-800 flex items-start gap-3 animate-in fade-in slide-in-from-top-1 duration-200">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="text-[13px] leading-relaxed">
                    <p className="font-semibold text-emerald-900">Message Sent Successfully!</p>
                    <p className="text-emerald-700 mt-0.5">{feedbackMessage}</p>
                  </div>
                </div>
              )}

              {status === 'error' && (
                <div className="p-4 rounded-[14px] bg-rose-50 border border-rose-200/80 text-rose-800 flex items-start gap-3 animate-in fade-in slide-in-from-top-1 duration-200">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div className="text-[13px] leading-relaxed">
                    <p className="font-semibold text-rose-900">Unable to Send Message</p>
                    <p className="text-rose-700 mt-0.5">{feedbackMessage}</p>
                  </div>
                </div>
              )}

              <div>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => handleFieldChange(setName, e.target.value)}
                  disabled={isSubmitting}
                  readOnly={!isDocked}
                  tabIndex={isDocked ? 0 : -1}
                  placeholder="Your Name" 
                  required
                  className={`w-full bg-slate-50 border border-slate-300 rounded-[14px] px-5 py-3.5 text-slate-950 font-medium placeholder:text-slate-600 focus:outline-none focus:border-[#7c3aed] focus:bg-white focus:ring-2 focus:ring-[#7c3aed]/20 transition-all text-[14px] disabled:opacity-60 ${!isDocked ? 'cursor-default' : ''}`}
                />
              </div>
              <div>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => handleFieldChange(setEmail, e.target.value)}
                  disabled={isSubmitting}
                  readOnly={!isDocked}
                  tabIndex={isDocked ? 0 : -1}
                  placeholder="Your Email" 
                  required
                  className={`w-full bg-slate-50 border border-slate-300 rounded-[14px] px-5 py-3.5 text-slate-950 font-medium placeholder:text-slate-600 focus:outline-none focus:border-[#7c3aed] focus:bg-white focus:ring-2 focus:ring-[#7c3aed]/20 transition-all text-[14px] disabled:opacity-60 ${!isDocked ? 'cursor-default' : ''}`}
                />
              </div>
              <div>
                <input 
                  type="text" 
                  value={subject}
                  onChange={(e) => handleFieldChange(setSubject, e.target.value)}
                  disabled={isSubmitting}
                  readOnly={!isDocked}
                  tabIndex={isDocked ? 0 : -1}
                  placeholder="Subject" 
                  required
                  className={`w-full bg-slate-50 border border-slate-300 rounded-[14px] px-5 py-3.5 text-slate-950 font-medium placeholder:text-slate-600 focus:outline-none focus:border-[#7c3aed] focus:bg-white focus:ring-2 focus:ring-[#7c3aed]/20 transition-all text-[14px] disabled:opacity-60 ${!isDocked ? 'cursor-default' : ''}`}
                />
              </div>
              <div className="flex-1">
                <textarea 
                  value={message}
                  onChange={(e) => handleFieldChange(setMessage, e.target.value)}
                  disabled={isSubmitting}
                  readOnly={!isDocked}
                  tabIndex={isDocked ? 0 : -1}
                  placeholder="Your Message" 
                  required
                  rows={5}
                  className={`w-full h-full min-h-[140px] bg-slate-50 border border-slate-300 rounded-[14px] px-5 py-3.5 text-slate-950 font-medium placeholder:text-slate-600 focus:outline-none focus:border-[#7c3aed] focus:bg-white focus:ring-2 focus:ring-[#7c3aed]/20 transition-all text-[14px] resize-none disabled:opacity-60 ${!isDocked ? 'cursor-default' : ''}`}
                ></textarea>
              </div>
              
              <button 
                type="submit" 
                disabled={isSubmitting || !isDocked}
                tabIndex={isDocked ? 0 : -1}
                className={`w-full mt-2 py-4 rounded-[14px] bg-gradient-to-r from-[#FF6B00] via-[#E11D48] to-[#7C3AED] text-white font-bold transition-all shadow-md text-[14px] flex items-center justify-center gap-2 ${
                  !isDocked
                    ? 'cursor-default pointer-events-none'
                    : 'hover:opacity-95 hover:shadow-lg hover:shadow-pink-500/25 active:scale-[0.99] cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Sending Message...</span>
                  </>
                ) : (
                  <span>Send Message</span>
                )}
              </button>
            </form>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
