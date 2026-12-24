'use client';

import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { FeatureExpansionSections } from '@/components/FeatureExpansionSections';
import { FeatureShowcaseSection } from '@/components/FeatureShowcaseSection';
import { Star, ShieldAlert, HeartHandshake, TrendingUp, Sparkles, MessageSquareReply, ThumbsUp, MapPin } from 'lucide-react';

export default function ReviewManagerPage() {
  return (
    <main className="min-h-screen overflow-x-clip bg-slate-50 dark:bg-background text-slate-900 dark:text-white font-sans selection:bg-amber-500/30">
      <Navbar />
      
      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="pt-24 sm:pt-28 lg:pt-28 pb-12 lg:pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-10 lg:gap-16 relative overflow-x-clip"
      >
        <div className="absolute top-0 right-0 w-[320px] sm:w-[500px] h-[320px] sm:h-[500px] bg-amber-400/10 blur-[100px] rounded-full pointer-events-none -z-10" />
        
        <motion.div
          initial={{ opacity: 0, x: -28 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="w-full lg:w-1/2 relative z-10 min-w-0"
        >
           <motion.div
             initial={{ opacity: 0, y: 10 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.4, delay: 0.05 }}
             className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-100 border border-amber-200 mb-5 sm:mb-6"
           >
              <Star className="w-4 h-4 text-amber-600 fill-amber-600 shrink-0" />
              <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">AI Review Manager</span>
            </motion.div>
            
            <h1 className="text-3xl min-[375px]:text-4xl sm:text-5xl lg:text-[54px] font-bold mb-4 sm:mb-5 tracking-tight text-slate-900 dark:text-white leading-[1.1]">
              Own your <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-orange-600">reputation.</span>
            </h1>
            
            <p className="text-sm sm:text-base md:text-lg text-slate-600 dark:text-slate-200 leading-relaxed mb-7 sm:mb-9 font-normal max-w-lg">
              Manage your Google My Business, Trustpilot, and Facebook reviews on autopilot. The AI drafts personalized, SEO-optimized replies to 5-star reviews and intelligently escalates negative feedback.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <Button size="lg" className="w-full sm:w-auto h-12 sm:h-14 px-7 sm:px-9 text-sm sm:text-base rounded-full bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-900 font-semibold shadow-xl border-0" asChild>
                <a href="/download">Connect Google My Business</a>
              </Button>
            </div>
            
            {/* Social Proof */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.2 }}
              whileHover={{ y: -5 }}
              className="mt-8 sm:mt-10 inline-flex flex-wrap items-center gap-4 p-3.5 sm:p-4 bg-white dark:bg-surface rounded-2xl border border-slate-200 dark:border-white/15 shadow-sm max-w-full transition-shadow hover:shadow-md"
            >
              <div className="flex -space-x-3 shrink-0">
                 <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-white bg-slate-200 overflow-hidden"><img src="https://i.pravatar.cc/150?img=12" alt="Customer avatar" className="w-full h-full object-cover" /></div>
                 <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-white bg-slate-200 overflow-hidden"><img src="https://i.pravatar.cc/150?img=32" alt="Customer avatar" className="w-full h-full object-cover" /></div>
                 <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-white bg-slate-200 overflow-hidden"><img src="https://i.pravatar.cc/150?img=47" alt="Customer avatar" className="w-full h-full object-cover" /></div>
              </div>
              <div className="flex flex-col min-w-0">
                 <div className="flex items-center text-amber-500">
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                 </div>
                 <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 mt-0.5">&quot;Saved me 10 hours a week.&quot;</span>
              </div>
            </motion.div>
        </motion.div>
        
        {/* Review Mockups UI */}
        <motion.div
          initial={{ opacity: 0, x: 28 }}
          animate={{ opacity: 1, x: 0, y: [0, -7, 0] }}
          transition={{
            opacity: { duration: 0.6, delay: 0.1 },
            x: { duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] },
            y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
          }}
          className="w-full lg:w-1/2 flex flex-col gap-5 sm:gap-6 relative min-w-0"
        >
           
           {/* Positive Review */}
           <motion.div
             initial={{ opacity: 0, y: 16 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.45, delay: 0.18 }}
             whileHover={{ y: -5 }}
             className="bg-white dark:bg-surface rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xl border border-slate-100 dark:border-white/15 transition-shadow hover:shadow-2xl"
           >
             <div className="flex justify-between items-start gap-2 mb-3.5 sm:mb-4">
               <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center text-emerald-700 dark:text-emerald-300 font-bold text-xs sm:text-sm shrink-0">JD</div>
                  <div className="min-w-0">
                    <h4 className="font-semibold text-sm text-slate-900 dark:text-white truncate">John Doe</h4>
                    <span className="text-xs text-slate-500 dark:text-slate-300 block truncate">Local Guide • 2 days ago</span>
                  </div>
               </div>
               <div className="flex items-center gap-0.5 sm:gap-1 text-amber-500 shrink-0"><Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current"/><Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current"/><Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current"/><Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current"/><Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current"/></div>
             </div>
             <p className="text-slate-700 dark:text-slate-200 text-xs sm:text-sm mb-3.5 sm:mb-4 leading-relaxed">
               Amazing experience at the store today! The staff was incredibly helpful and I found exactly what I was looking for. Will definitely be coming back.
             </p>
             
             {/* AI Reply */}
             <div className="bg-slate-50 dark:bg-white/5 rounded-2xl p-3.5 sm:p-4 border border-slate-100 dark:border-white/10 ml-3 sm:ml-6 relative">
               <div className="absolute -left-3 top-3.5 sm:top-4 w-6 h-6 bg-amber-100 dark:bg-amber-500/20 rounded-full border-2 border-white dark:border-surface flex items-center justify-center">
                 <Sparkles className="w-3 h-3 text-amber-600 dark:text-amber-300" />
               </div>
               <p className="text-xs font-semibold text-slate-900 dark:text-white mb-1">Response from Owner (Auto-Drafted)</p>
               <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 leading-relaxed">
                 Thank you so much for the 5-star review, John! We&apos;re thrilled to hear you had a great experience with our staff. We look forward to seeing you again soon at DhandaGrow!
               </p>
               <div className="flex items-center gap-2 mt-3">
                 <Button size="sm" className="h-8 px-3.5 text-xs bg-emerald-500 hover:bg-emerald-600 text-white cursor-pointer"><ThumbsUp className="w-3 h-3 mr-1" /> Approve &amp; Post</Button>
               </div>
             </div>
           </motion.div>

           {/* Negative Review Flag */}
           <motion.div
             initial={{ opacity: 0, y: 16 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.45, delay: 0.28 }}
             whileHover={{ y: -5 }}
             className="bg-white dark:bg-surface rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xl border border-red-100 dark:border-red-500/25 transition-shadow hover:shadow-2xl"
           >
             <div className="flex justify-between items-start gap-2 mb-3.5 sm:mb-4">
               <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-red-100 dark:bg-red-500/20 flex items-center justify-center text-red-700 dark:text-red-300 font-bold text-xs sm:text-sm shrink-0">SM</div>
                  <div className="min-w-0">
                    <h4 className="font-semibold text-sm text-slate-900 dark:text-white truncate">Sarah M.</h4>
                    <span className="text-xs text-slate-500 dark:text-slate-300 block truncate">1 review • Just now</span>
                  </div>
               </div>
               <div className="flex items-center gap-0.5 sm:gap-1 text-amber-500 shrink-0"><Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current"/><Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-200 dark:text-slate-600"/><Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-200 dark:text-slate-600"/><Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-200 dark:text-slate-600"/><Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-200 dark:text-slate-600"/></div>
             </div>
             <p className="text-slate-700 dark:text-slate-200 text-xs sm:text-sm mb-3.5 sm:mb-4 leading-relaxed">
               I waited for 30 minutes and no one attended to me. Very disappointing service.
             </p>
             
             <div className="bg-red-50 dark:bg-red-500/15 rounded-2xl p-3 sm:p-3.5 border border-red-100 dark:border-red-500/25 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
               <div className="flex items-start gap-2.5 flex-1 min-w-0">
                 <ShieldAlert className="w-5 h-5 text-red-500 dark:text-red-400 shrink-0 mt-0.5" />
                 <div className="min-w-0">
                   <p className="text-xs font-semibold text-red-800 dark:text-red-200">Critical Alert: Poor Service Flag</p>
                   <p className="text-[11px] text-red-600 dark:text-red-300 leading-snug mt-0.5">AI paused auto-reply and escalated to Manager.</p>
                 </div>
               </div>
               <Button size="sm" variant="outline" className="w-full sm:w-auto h-8 px-3.5 text-xs border-red-200 dark:border-red-400/30 text-red-700 dark:text-red-200 bg-white dark:bg-white/10 hover:bg-red-100/60 dark:hover:bg-white/15 shrink-0 cursor-pointer">Handle Manually</Button>
             </div>
           </motion.div>
           
        </motion.div>
      </motion.section>

      {/* Feature Grid */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-20 sm:py-24 bg-white border-y border-slate-100 relative overflow-hidden"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[250px] bg-gradient-to-r from-amber-100/30 via-rose-100/20 to-emerald-100/30 blur-[110px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
           <motion.div
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true, amount: 0.1 }}
             transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
             className="text-center mb-10 sm:mb-14"
           >
             <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-700 text-xs font-semibold uppercase tracking-wider mb-4 shadow-2xs">
               <Sparkles className="w-3.5 h-3.5 text-amber-500" />
               <span>Core Capabilities</span>
             </div>
             <h2 className="text-2xl sm:text-3xl md:text-[36px] font-semibold tracking-tight mb-3 text-slate-900 leading-tight">Why managing reviews matters.</h2>
             <p className="text-slate-500 text-sm sm:text-base max-w-2xl mx-auto">Replying to reviews isn&apos;t just polite—it&apos;s the #1 driver for local SEO and customer trust.</p>
           </motion.div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
             {[
               {
                 title: 'SEO-Optimized Replies',
                 badge: 'Local SEO Boost',
                 footer: 'Auto-weaves high-intent local keywords',
                 description:
                   'Our AI doesn\'t just say "Thanks". It weaves your business keywords (e.g., "best coffee shop in Mumbai") into the replies, helping you rank higher on Google Maps.',
                 Icon: MessageSquareReply,
                 cardHover: 'hover:border-amber-300/90 hover:shadow-amber-500/10',
                 topBar: 'from-amber-400 via-orange-500 to-amber-500',
                 glow: 'bg-amber-300/30',
                 iconWrap: 'bg-gradient-to-br from-amber-50 to-orange-100 border-amber-200/80 text-amber-600 group-hover:shadow-amber-500/20',
                 badgeClass: 'bg-amber-50 text-amber-700 border-amber-200/70',
                 titleHover: 'group-hover:text-amber-700',
                 footerText: 'text-amber-700/90',
                 dotClass: 'bg-amber-500',
               },
               {
                 title: 'Crisis Management',
                 badge: 'Instant Alerts',
                 footer: 'Real-time Email & SMS escalation',
                 description:
                   'If a review contains keywords like "bad", "angry", or 1-star, the AI immediately alerts you via Email/SMS so you can step in and save the customer relationship.',
                 Icon: ShieldAlert,
                 cardHover: 'hover:border-rose-300/90 hover:shadow-rose-500/10',
                 topBar: 'from-rose-400 via-red-500 to-pink-500',
                 glow: 'bg-rose-300/30',
                 iconWrap: 'bg-gradient-to-br from-rose-50 to-red-100 border-rose-200/80 text-rose-600 group-hover:shadow-rose-500/20',
                 badgeClass: 'bg-rose-50 text-rose-700 border-rose-200/70',
                 titleHover: 'group-hover:text-rose-700',
                 footerText: 'text-rose-700/90',
                 dotClass: 'bg-rose-500',
               },
               {
                 title: 'Multi-Location Support',
                 badge: '50+ Franchises',
                 footer: 'Context-aware replies per branch',
                 description:
                   'Manage 50 different franchise locations from a single dashboard. The AI knows which location the review is for and tailors the reply dynamically.',
                 Icon: MapPin,
                 cardHover: 'hover:border-blue-300/90 hover:shadow-blue-500/10',
                 topBar: 'from-blue-400 via-indigo-500 to-sky-500',
                 glow: 'bg-blue-300/30',
                 iconWrap: 'bg-gradient-to-br from-blue-50 to-indigo-100 border-blue-200/80 text-blue-600 group-hover:shadow-blue-500/20',
                 badgeClass: 'bg-blue-50 text-blue-700 border-blue-200/70',
                 titleHover: 'group-hover:text-blue-700',
                 footerText: 'text-blue-700/90',
                 dotClass: 'bg-blue-500',
               },
               {
                 title: 'Sentiment Analytics',
                 badge: 'Monthly Insights',
                 footer: 'Spot praise & operational bottlenecks fast',
                 description:
                   'Get a monthly report breaking down exactly what customers love (e.g., "fast service") and what they hate, so you can fix operational issues before they spread.',
                 Icon: TrendingUp,
                 cardHover: 'hover:border-emerald-300/90 hover:shadow-emerald-500/10',
                 topBar: 'from-emerald-400 via-teal-500 to-green-500',
                 glow: 'bg-emerald-300/30',
                 iconWrap: 'bg-gradient-to-br from-emerald-50 to-teal-100 border-emerald-200/80 text-emerald-600 group-hover:shadow-emerald-500/20',
                 badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
                 titleHover: 'group-hover:text-emerald-700',
                 footerText: 'text-emerald-700/90',
                 dotClass: 'bg-emerald-500',
               },
             ].map((card, idx) => {
               const Icon = card.Icon;
               return (
                 <motion.div
                   key={card.title}
                   initial={{ opacity: 0, y: 24 }}
                   whileInView={{ opacity: 1, y: 0 }}
                   viewport={{ once: true, amount: 0.1 }}
                   transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                   whileHover={{ y: -5 }}
                   className={`group relative overflow-hidden flex flex-col justify-between p-7 sm:p-8 rounded-[28px] bg-gradient-to-br from-white via-slate-50/70 to-white dark:from-[#2c1854] dark:via-[#221242] dark:to-[#180d2e] border border-slate-200/80 dark:border-white/15 shadow-[0_8px_30px_rgba(15,23,42,0.04)] hover:bg-white dark:hover:bg-[#2c1854] hover:shadow-2xl transition-all duration-300 ease-out ${card.cardHover}`}
                 >
                   {/* Top hover gradient accent */}
                   <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${card.topBar} opacity-70 group-hover:opacity-100 transition-opacity duration-300`} />

                   {/* Soft corner ambient glow */}
                   <div className={`absolute -top-12 -right-12 w-40 h-40 rounded-full blur-3xl opacity-35 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none ${card.glow}`} />

                   <div className="relative z-10">
                     <div className="flex items-start justify-between gap-4 mb-5">
                       <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center shrink-0 shadow-sm group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300 ease-out ${card.iconWrap}`}>
                         <Icon className="w-6 h-6" />
                       </div>
                       <span className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold border ${card.badgeClass}`}>
                         {card.badge}
                       </span>
                     </div>

                     <h3 className={`text-base sm:text-lg font-semibold text-slate-900 dark:text-white mb-2 transition-colors duration-300 ${card.titleHover}`}>
                       {card.title}
                     </h3>
                     <p className="text-slate-600 dark:text-slate-200 text-[15px] leading-relaxed">
                       {card.description}
                     </p>
                   </div>

                   <div className="relative z-10 mt-6 pt-4 border-t border-slate-100 dark:border-white/10 flex items-center gap-2">
                     <span className={`w-2 h-2 rounded-full shrink-0 ${card.dotClass}`} />
                     <span className={`text-xs font-semibold ${card.footerText}`}>
                       {card.footer}
                     </span>
                   </div>
                 </motion.div>
               );
             })}
           </div>
        </div>
      </motion.section>

      {/* CTA */}
      <FeatureShowcaseSection feature="review-manager" />
      <FeatureExpansionSections feature="review-manager" />
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-12 sm:py-16 bg-slate-50 dark:bg-slate-900 text-center"
      >
         <motion.div
           initial={{ opacity: 0, y: 20 }}
           whileInView={{ opacity: 1, y: 0 }}
           viewport={{ once: true, amount: 0.1 }}
           transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
           className="max-w-4xl mx-auto px-4 sm:px-6"
         >
           <HeartHandshake className="w-11 h-11 sm:w-14 sm:h-14 text-amber-500 mx-auto mb-4" />
           <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white mb-3">Build a 5-Star Brand.</h2>
           <p className="text-sm sm:text-lg text-slate-600 dark:text-slate-400 mb-6 sm:mb-7 max-w-xl mx-auto">Protect your online reputation without spending hours writing replies.</p>
           <Button
             size="lg"
             className="w-full sm:w-auto h-12 sm:h-14 px-8 sm:px-10 text-sm sm:text-base rounded-full text-white font-semibold shadow-[0_0_35px_rgba(240,68,155,0.4)] hover:opacity-95 transition-all hover:scale-[1.02] border-0"
             style={{
               background: "linear-gradient(90deg, #fc9a5d 0%, #f0449b 35%, #be32ff 70%, #7d36fa 100%)",
             }}
             asChild
           >
             <a href="/download">Start Managing Reviews</a>
           </Button>
         </motion.div>
      </motion.section>

      <Footer />
    </main>
  );
}
