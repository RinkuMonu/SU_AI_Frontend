'use client';

import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { FeatureExpansionSections } from '@/components/FeatureExpansionSections';
import { FeatureShowcaseSection } from '@/components/FeatureShowcaseSection';
import { MessageCircle, Sparkles, Users, Smartphone, ShieldCheck, Zap } from 'lucide-react';

export default function InstagramDMPage() {
  return (
    <main className="min-h-screen overflow-x-clip bg-slate-50 dark:bg-background text-slate-900 dark:text-white font-sans selection:bg-pink-500/30">
      <Navbar />
      
      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="pt-24 sm:pt-28 lg:pt-28 pb-12 lg:pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden"
      >
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16 relative">
          
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="w-full lg:w-1/2 relative z-10 min-w-0"
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-pink-100 dark:bg-pink-500/20 border border-pink-200 dark:border-pink-400/30 mb-5 sm:mb-6"
            >
              <MessageCircle className="w-4 h-4 text-pink-600 dark:text-pink-300 shrink-0" />
              <span className="text-xs font-bold text-pink-700 dark:text-pink-200 uppercase tracking-wider">Instagram DM AI</span>
            </motion.div>
            
            <h1 className="text-3xl min-[375px]:text-[34px] sm:text-5xl lg:text-[52px] font-semibold mb-4 sm:mb-5 tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              Turn followers into <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 font-semibold">paying customers.</span>
            </h1>
            
            <p className="text-sm sm:text-base md:text-[17px] text-slate-600 dark:text-slate-200 leading-relaxed mb-7 sm:mb-9 font-normal max-w-xl">
              Don&apos;t lose sales because you replied too late. Our AI instantly answers DMs, recommends products, sends payment links, and books appointments 24/7 directly inside Instagram.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-6">
              <Button size="lg" className="w-full sm:w-auto h-12 sm:h-13 px-7 sm:px-8 text-sm sm:text-base rounded-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-semibold shadow-xl shadow-pink-500/20 border-0" asChild>
                <a href="/download">Automate Your DMs →</a>
              </Button>
              <Button size="lg" variant="outline" className="w-full sm:w-auto h-12 sm:h-13 px-6 sm:px-7 text-sm sm:text-base rounded-full border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 text-slate-800 dark:text-white font-semibold" asChild>
                <a href="/download">▶ Watch Demo (1:45 min)</a>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-300 font-medium mb-6">
              <span>Trusted by <strong className="text-slate-800 dark:text-white">5,000+</strong> growing social commerce brands</span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-400/30 text-amber-700 dark:text-amber-300 font-bold">
                ⭐ 4.9/5 (1,200+ reviews)
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-4">
              {[
                { val: '0s', label: 'Response Time' },
                { val: '3.8x', label: 'Higher Conversions' },
                { val: '24/7', label: 'Instant Availability' },
              ].map((s, idx) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.15 + idx * 0.08 }}
                  whileHover={{ y: -5, scale: 1.03 }}
                  className="p-3 sm:p-4 rounded-2xl bg-white dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 shadow-xs hover:border-pink-400/50 transition-all"
                >
                  <h4 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-0.5">{s.val}</h4>
                  <p className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-300 leading-snug">{s.label}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
          
          {/* Phone Mockup UI */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0, y: [0, -7, 0] }}
            transition={{
              opacity: { duration: 0.6, delay: 0.1 },
              x: { duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] },
              y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="w-full lg:w-1/2 relative flex justify-center"
          >
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-gradient-to-tr from-pink-500/20 to-purple-500/20 blur-[80px] rounded-full pointer-events-none -z-10" />

             {/* Phone Mockup + Attached Badges Wrapper */}
             <div className="relative w-full max-w-[260px] sm:max-w-[290px]">
               {/* Floating 3D Badges anchored to Phone */}
               <motion.div
                 animate={{ y: [0, -6, 0] }}
                 transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                 className="hidden sm:flex absolute top-14 -right-6 md:-right-10 z-20 items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/15 shadow-lg text-xs font-bold text-slate-800 dark:text-white whitespace-nowrap"
               >
                 <span>👗</span>
                 <span>Floral Summer Dress • ₹1,499</span>
               </motion.div>

               <motion.div
                 animate={{ y: [0, 6, 0] }}
                 transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
                 className="hidden sm:flex absolute bottom-28 -left-6 md:-left-10 z-20 items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/15 shadow-lg text-xs font-bold text-slate-800 dark:text-white whitespace-nowrap"
               >
                 <span>🛍️</span>
                 <span>+1 Sale via DM</span>
               </motion.div>

               <motion.div
                 animate={{ y: [0, -5, 0] }}
                 transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
                 className="hidden sm:flex absolute bottom-12 -right-6 md:-right-10 z-20 items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/15 shadow-lg text-xs font-bold text-slate-800 dark:text-white whitespace-nowrap"
               >
                 <span>💳</span>
                 <span>Payment Link Sent</span>
               </motion.div>
             
               {/* Phone Container */}
               <div className="w-full h-[440px] sm:h-[480px] bg-white rounded-[30px] sm:rounded-[34px] shadow-2xl border-[6px] sm:border-[7px] border-slate-900 overflow-hidden relative flex flex-col">
                 {/* Notch */}
                 <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 sm:w-28 h-4 sm:h-5 bg-slate-900 rounded-b-2xl z-20" />
                 
                 {/* IG Header */}
                 <div className="h-14 sm:h-16 bg-white border-b border-slate-100 flex items-end justify-between px-3.5 pb-2 z-10 shrink-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-slate-200 overflow-hidden shrink-0"><img src="https://i.pravatar.cc/150?img=32" alt="Avatar" className="w-full h-full object-cover" /></div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-semibold text-slate-900 leading-tight truncate">Sarah Jenkins</span>
                        <span className="text-[10px] text-slate-500">Active now</span>
                      </div>
                    </div>
                 </div>

                 {/* Chat Body */}
                 <div className="flex-1 bg-slate-50 p-3 sm:p-3.5 flex flex-col gap-2.5 sm:gap-3 overflow-y-auto">
                   <div className="text-center text-[10px] text-slate-400 font-medium my-0.5">Today 2:45 PM</div>
                   
                   {/* User Msg */}
                   <motion.div
                     initial={{ opacity: 0, y: 10 }}
                     animate={{ opacity: 1, y: 0 }}
                     transition={{ duration: 0.4, delay: 0.3 }}
                     className="self-end bg-slate-200 text-slate-900 px-3 py-1.5 rounded-2xl rounded-tr-sm max-w-[85%] text-[11px] sm:text-xs shadow-sm leading-snug"
                   >
                     Hey! Is the floral summer dress still in stock in medium?
                   </motion.div>

                   {/* AI Typing Indicator */}
                   <div className="self-start bg-white border border-slate-100 px-3 py-1.5 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-1">
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                   </div>

                   {/* AI Reply */}
                   <motion.div
                     initial={{ opacity: 0, y: 12 }}
                     animate={{ opacity: 1, y: 0 }}
                     transition={{ duration: 0.45, delay: 0.5 }}
                     className="self-start bg-gradient-to-r from-pink-500 to-purple-500 text-white px-3 py-2.5 rounded-2xl rounded-tl-sm max-w-[90%] text-[11px] sm:text-xs shadow-md mt-[-4px]"
                   >
                     <p className="mb-1.5 leading-snug">Hi Sarah! 👋 Yes, we have exactly 3 pieces left in Medium for the Floral Summer Dress.</p>
                     <div className="bg-white/20 p-1.5 rounded-lg mb-1.5 flex gap-2">
                       <div className="w-10 h-10 bg-white/50 rounded-md overflow-hidden shrink-0"><img src="/images/about-business.jpg" alt="Dress" className="w-full h-full object-cover" /></div>
                       <div className="flex flex-col justify-center min-w-0">
                         <span className="font-semibold text-[11px] truncate">Floral Dress</span>
                         <span className="text-[10px] opacity-90">₹1,499</span>
                       </div>
                     </div>
                     <p className="font-medium text-[11px] leading-snug">Would you like me to send you a direct payment link to secure yours?</p>
                   </motion.div>
                 </div>

                 {/* Input */}
                 <div className="h-12 sm:h-14 bg-white border-t border-slate-100 flex items-center px-3 gap-2 shrink-0">
                    <div className="w-7 h-7 rounded-full bg-pink-100 flex items-center justify-center text-pink-600 shrink-0"><Sparkles className="w-3.5 h-3.5" /></div>
                    <div className="flex-1 h-8 bg-slate-100 rounded-full flex items-center px-3 text-[11px] text-slate-400">Message...</div>
                 </div>
               </div>
             </div>
          </motion.div>
        </div>
      </motion.section>

      {/* Deep Dive Features */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-14 sm:py-20 bg-white dark:bg-background border-t border-slate-100 dark:border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-center mb-10 sm:mb-14"
          >
            <h2 className="text-2xl sm:text-3xl md:text-[36px] font-semibold tracking-tight mb-3 text-slate-900 dark:text-white leading-tight">More than just an auto-responder.</h2>
            <p className="text-slate-500 dark:text-slate-300 text-sm sm:text-base max-w-2xl mx-auto">
              Our AI actually understands context, reads your product catalog, and closes sales like a human salesperson.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 lg:gap-8">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.45, delay: 0 * 0.08, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -5 }}
              className="group relative overflow-hidden flex flex-col sm:flex-row gap-4 sm:gap-5 p-5 sm:p-7 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-slate-50 to-white dark:from-[#2c1854] dark:to-[#180d2e] border border-slate-200/80 dark:border-white/15 hover:shadow-xl hover:shadow-pink-500/10 hover:border-pink-300 transition-all duration-300"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-pink-100 dark:bg-pink-500/20 rounded-2xl flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5 sm:w-6 sm:h-6 text-pink-600 dark:text-pink-300" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white mb-1.5 group-hover:text-pink-600 dark:group-hover:text-pink-300 transition-colors">Comment to DM</h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                  When someone comments &quot;Price&quot; or &quot;Link&quot; on your reel, the AI automatically likes their comment, replies to it, and sends the exact product link straight to their DM.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.45, delay: 1 * 0.08, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -5 }}
              className="group relative overflow-hidden flex flex-col sm:flex-row gap-4 sm:gap-5 p-5 sm:p-7 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-slate-50 to-white dark:from-[#2c1854] dark:to-[#180d2e] border border-slate-200/80 dark:border-white/15 hover:shadow-xl hover:shadow-purple-500/10 hover:border-purple-300 transition-all duration-300"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-purple-100 dark:bg-purple-500/20 rounded-2xl flex items-center justify-center shrink-0">
                <Users className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600 dark:text-purple-300" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white mb-1.5 group-hover:text-purple-600 dark:group-hover:text-purple-300 transition-colors">Lead Qualification</h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                  The AI can ask a series of questions to qualify leads (e.g., &quot;What&apos;s your budget?&quot; or &quot;When do you need this?&quot;), collect their phone number, and save it to your CRM.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.45, delay: 2 * 0.08, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -5 }}
              className="group relative overflow-hidden flex flex-col sm:flex-row gap-4 sm:gap-5 p-5 sm:p-7 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-slate-50 to-white dark:from-[#2c1854] dark:to-[#180d2e] border border-slate-200/80 dark:border-white/15 hover:shadow-xl hover:shadow-indigo-500/10 hover:border-indigo-300 transition-all duration-300"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-indigo-100 dark:bg-indigo-500/20 rounded-2xl flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-600 dark:text-indigo-300" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white mb-1.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors">Human Handoff</h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                  If a customer is angry or asks a highly complex question the AI doesn&apos;t know, it instantly pauses itself and notifies you or your human support team to take over.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.45, delay: 3 * 0.08, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -5 }}
              className="group relative overflow-hidden flex flex-col sm:flex-row gap-4 sm:gap-5 p-5 sm:p-7 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-slate-50 to-white dark:from-[#2c1854] dark:to-[#180d2e] border border-slate-200/80 dark:border-white/15 hover:shadow-xl hover:shadow-pink-500/10 hover:border-pink-300 transition-all duration-300"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-pink-100 dark:bg-pink-500/20 rounded-2xl flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-pink-600 dark:text-pink-300" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white mb-1.5 group-hover:text-pink-600 dark:group-hover:text-pink-300 transition-colors">Payment Integration</h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                  Stop losing customers by sending them to a complicated website. The AI generates and sends Razorpay or Stripe payment links directly inside the chat.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Manual vs AI Comparison */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-14 sm:py-20 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-2xl sm:text-3xl md:text-[36px] font-semibold text-center mb-10 sm:mb-12 tracking-tight"
          >
            The Cost of Manual Replies
          </motion.h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
             <motion.div
               initial={{ opacity: 0, y: 24 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true, amount: 0.1 }}
               transition={{ duration: 0.45, delay: 0 * 0.08, ease: [0.22, 1, 0.36, 1] }}
               whileHover={{ y: -5 }}
               className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm dark:shadow-none opacity-95 dark:opacity-85 transition-shadow hover:shadow-lg"
             >
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-2.5 h-2.5 bg-red-500 rounded-full shrink-0" />
                  <h3 className="font-semibold text-lg sm:text-xl text-slate-900 dark:text-white">Manual Support Team</h3>
                </div>
                <ul className="space-y-3 sm:space-y-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  <li className="flex items-start gap-2.5"><span className="text-red-500 shrink-0">✗</span> Takes 2-4 hours to reply</li>
                  <li className="flex items-start gap-2.5"><span className="text-red-500 shrink-0">✗</span> Unavailable at 2 AM</li>
                  <li className="flex items-start gap-2.5"><span className="text-red-500 shrink-0">✗</span> Expensive monthly salaries</li>
                  <li className="flex items-start gap-2.5"><span className="text-red-500 shrink-0">✗</span> Forgets to follow up on abandoned carts</li>
                </ul>
             </motion.div>
             
             <motion.div
               initial={{ opacity: 0, y: 24 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true, amount: 0.1 }}
               transition={{ duration: 0.45, delay: 1 * 0.08, ease: [0.22, 1, 0.36, 1] }}
               whileHover={{ y: -5 }}
               className="bg-gradient-to-br from-pink-50 to-purple-50 dark:from-pink-500/10 dark:to-purple-500/10 p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-pink-200 dark:border-pink-500/30 shadow-sm dark:shadow-none relative transition-shadow hover:shadow-xl hover:shadow-pink-500/10"
             >
                <div className="absolute top-0 right-0 p-4"><Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-pink-600 dark:text-pink-400" /></div>
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full shrink-0" />
                  <h3 className="font-semibold text-lg sm:text-xl text-slate-900 dark:text-white">DhandaGrow AI</h3>
                </div>
                <ul className="space-y-3 sm:space-y-4 text-xs sm:text-sm text-slate-800 dark:text-white font-medium">
                  <li className="flex items-start gap-2.5"><span className="text-emerald-600 dark:text-emerald-400 shrink-0">✓</span> Instant replies within 1 second</li>
                  <li className="flex items-start gap-2.5"><span className="text-emerald-600 dark:text-emerald-400 shrink-0">✓</span> Always awake, works 24/7/365</li>
                  <li className="flex items-start gap-2.5"><span className="text-emerald-600 dark:text-emerald-400 shrink-0">✓</span> Fraction of the cost</li>
                  <li className="flex items-start gap-2.5"><span className="text-emerald-600 dark:text-emerald-400 shrink-0">✓</span> Automatically follows up to close sales</li>
                </ul>
             </motion.div>
          </div>
        </div>
      </motion.section>

      {/* CTA */}
      <FeatureShowcaseSection feature="instagram-dm" />
      <FeatureExpansionSections feature="instagram-dm" />
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-14 sm:py-20 bg-white dark:bg-background text-center"
      >
         <motion.div
           initial={{ opacity: 0, y: 20 }}
           whileInView={{ opacity: 1, y: 0 }}
           viewport={{ once: true, amount: 0.1 }}
           transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
           className="max-w-3xl mx-auto px-4 sm:px-6"
         >
           <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight mb-4 text-slate-900 dark:text-white">Ready to put your Instagram on autopilot?</h2>
           <p className="text-sm sm:text-base md:text-lg text-slate-500 dark:text-slate-300 mb-7 sm:mb-9">Set it up once in 5 minutes. Watch the sales roll in.</p>
           <Button size="lg" className="w-full sm:w-auto h-12 sm:h-14 px-8 sm:px-10 text-sm sm:text-base rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold hover:bg-slate-800 dark:hover:bg-slate-100 shadow-xl" asChild>
             <a href="/download">Get Started Free</a>
           </Button>
         </motion.div>
      </motion.section>

      <Footer />
    </main>
  );
}
