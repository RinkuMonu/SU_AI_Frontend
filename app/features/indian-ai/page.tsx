'use client';

import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { FeatureExpansionSections } from '@/components/FeatureExpansionSections';
import { FeatureShowcaseSection } from '@/components/FeatureShowcaseSection';
import { Languages, MessageSquare, Globe2, Sparkles, Volume2, Mic, ArrowRight, Zap, RefreshCw } from 'lucide-react';

export default function IndianAIPage() {
  return (
    <main className="min-h-screen overflow-x-clip bg-[#FFFAF0] text-slate-900 font-sans selection:bg-orange-500/30">
      <Navbar />
      
      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="pt-24 sm:pt-28 lg:pt-32 pb-12 lg:pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden text-center relative"
      >
        <div className="absolute top-0 right-0 w-[320px] h-[320px] sm:w-[600px] sm:h-[600px] bg-orange-400/10 blur-[100px] rounded-full pointer-events-none -z-10" />
        <div className="absolute top-1/2 left-0 w-[280px] h-[280px] sm:w-[500px] sm:h-[500px] bg-emerald-400/10 blur-[100px] rounded-full pointer-events-none -z-10" />

        <div className="relative z-10 flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0 }}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white border border-orange-200 mb-5 sm:mb-6 shadow-sm"
          >
            <Languages className="w-4 h-4 text-orange-600 shrink-0 animate-pulse" />
            <span className="text-[11px] sm:text-xs font-bold text-orange-800 uppercase tracking-widest">Hindi & Hinglish AI</span>
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl sm:text-5xl md:text-6xl lg:text-[72px] font-extrabold mb-4 sm:mb-6 tracking-tight leading-[1.08] text-slate-900"
          >
            Speak to <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-rose-500 to-pink-500">Bharat.</span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-base sm:text-lg md:text-xl text-slate-600 leading-relaxed mb-8 sm:mb-12 font-medium max-w-2xl mx-auto"
          >
            Stop using robotic Google Translate for your marketing. Our AI natively understands Indian cultural nuances, slang, and Hinglish to connect with your true audience.
          </motion.p>

          {/* Translation/Localization UI Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="w-full max-w-4xl mx-auto flex flex-col md:flex-row gap-4 sm:gap-6 items-stretch"
          >
             
             {/* English Input */}
             <motion.div
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 0.45, delay: 0.35 }}
               whileHover={{ y: -5 }}
               className="flex-1 bg-white rounded-2xl sm:rounded-3xl border border-slate-200 shadow-xl p-5 sm:p-6 text-left relative overflow-hidden"
             >
                <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase mb-3 sm:mb-4"><Globe2 className="w-4 h-4 shrink-0" /> English (Input)</div>
                <p className="text-base sm:text-xl font-medium text-slate-800 mb-4 sm:mb-8">
                  &quot;Get this stylish jacket today at 50% off. It looks very cool and is good for the winter season. Buy now before stocks run out.&quot;
                </p>
                <div className="absolute bottom-0 left-0 w-full h-1 bg-slate-200" />
             </motion.div>

             {/* Arrow (Desktop) */}
             <motion.div
               initial={{ opacity: 0, scale: 0.85 }}
               animate={{ opacity: 1, scale: 1 }}
               transition={{ duration: 0.4, delay: 0.42 }}
               className="hidden md:flex items-center justify-center"
             >
                <motion.div
                  animate={{ x: [0, 4, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-12 h-12 bg-gradient-to-r from-orange-400 to-rose-400 rounded-full flex items-center justify-center text-white shadow-lg"
                >
                  <ArrowRight className="w-6 h-6" />
                </motion.div>
             </motion.div>

             {/* Hinglish Output */}
             <motion.div
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ duration: 0.45, delay: 0.48 }}
               whileHover={{ y: -5 }}
               className="flex-1 bg-gradient-to-br from-orange-50 to-rose-50 rounded-2xl sm:rounded-3xl border border-orange-200 shadow-xl p-5 sm:p-6 text-left relative overflow-hidden"
             >
                <div className="absolute top-0 right-0 p-4"><Sparkles className="w-5 h-5 text-orange-400 animate-pulse" /></div>
                <div className="flex items-center gap-2 text-orange-600 text-xs font-bold uppercase mb-3 sm:mb-4"><Languages className="w-4 h-4 shrink-0" /> Hinglish (Localized)</div>
                <p className="text-base sm:text-xl font-bold text-slate-900 mb-4 leading-relaxed">
                  &quot;Sardiyon ka swag on karo! 😎 Get this stylish jacket at flat 50% off. Ekdum fire lag rahi hai. 🔥 Stock khatam hone se pehle order karlo!&quot;
                </p>
                <div className="bg-white/60 p-2 rounded-lg inline-flex items-center gap-2 text-xs font-bold text-orange-700">
                   <Zap className="w-3 h-3 shrink-0" /> +140% better conversion than basic Hindi
                </div>
                <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-orange-400 to-rose-400" />
             </motion.div>

          </motion.div>
        </div>
      </motion.section>

      {/* Why it matters */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="py-14 sm:py-20 lg:py-24 bg-white border-y border-slate-100"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <motion.div
             initial={{ opacity: 0, y: 24 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true, amount: 0.08 }}
             transition={{ duration: 0.5 }}
             className="text-center mb-10 sm:mb-16"
           >
             <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tight mb-3 sm:mb-4 text-slate-900">Not just translated. Localized.</h2>
             <p className="text-slate-500 text-base sm:text-lg max-w-2xl mx-auto">India doesn&apos;t speak pure textbook Hindi. We speak a mix of English, regional words, and slang. The AI gets that.</p>
           </motion.div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8">
              
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.4, delay: 0 }}
                whileHover={{ y: -5 }}
                className="p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-slate-50 border border-slate-100"
              >
                 <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center mb-5 sm:mb-6">
                   <Languages className="w-6 h-6" />
                 </div>
                 <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2 sm:mb-3">True Hinglish Support</h3>
                 <p className="text-slate-600 text-sm leading-relaxed">
                   Generates content exactly how Indians communicate across social media. It perfectly blends English words with Hindi grammar for maximum relatability.
                 </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.4, delay: 0.08 }}
                whileHover={{ y: -5 }}
                className="p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-slate-50 border border-slate-100"
              >
                 <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center mb-5 sm:mb-6">
                   <MessageSquare className="w-6 h-6" />
                 </div>
                 <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2 sm:mb-3">Multilingual DM Bot</h3>
                 <p className="text-slate-600 text-sm leading-relaxed">
                   If a customer messages &quot;Bhai iska price kya hai?&quot; on Instagram, the AI instantly detects the language and replies back in the same casual Hinglish tone.
                 </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.4, delay: 0.16 }}
                whileHover={{ y: -5 }}
                className="p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-slate-50 border border-slate-100"
              >
                 <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center mb-5 sm:mb-6">
                   <Globe2 className="w-6 h-6" />
                 </div>
                 <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2 sm:mb-3">10+ Regional Languages</h3>
                 <p className="text-slate-600 text-sm leading-relaxed">
                   Beyond Hindi and Hinglish, the engine supports native generation in Marathi, Bengali, Tamil, Telugu, Gujarati, and more.
                 </p>
              </motion.div>

           </div>
        </div>
      </motion.section>

      {/* Side by Side Comparison */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="py-14 sm:py-20 lg:py-24 bg-slate-900 text-white"
      >
         <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.h2
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.5 }}
              className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tight mb-10 sm:mb-16 text-center"
            >
              Google Translate vs DhandaGrow AI
            </motion.h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
               
               {/* Basic Translation */}
               <motion.div
                 initial={{ opacity: 0, y: 24 }}
                 whileInView={{ opacity: 1, y: 0 }}
                 viewport={{ once: true, amount: 0.08 }}
                 transition={{ duration: 0.4, delay: 0 }}
                 whileHover={{ y: -5 }}
                 className="bg-slate-800 p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-slate-700"
               >
                  <h3 className="font-bold text-red-400 mb-2">Standard Translation AI</h3>
                  <p className="text-slate-400 text-xs mb-5 sm:mb-6">Input: &quot;Check out our crazy weekend sale.&quot;</p>
                  
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-700">
                    <p className="text-slate-300 font-medium text-sm sm:text-base">&quot;Hamari pagal saptahant bikri ki jaanch karen.&quot;</p>
                  </div>
                  <p className="text-red-400 text-xs font-bold mt-4">✗ Sounds robotic and awkward</p>
               </motion.div>

               {/* AI Localization */}
               <motion.div
                 initial={{ opacity: 0, y: 24 }}
                 whileInView={{ opacity: 1, y: 0 }}
                 viewport={{ once: true, amount: 0.08 }}
                 transition={{ duration: 0.4, delay: 0.08 }}
                 whileHover={{ y: -5 }}
                 className="bg-gradient-to-br from-orange-500/10 to-rose-500/10 p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-orange-500/30"
               >
                  <h3 className="font-bold text-orange-400 mb-2">DhandaGrow Hinglish AI</h3>
                  <p className="text-slate-400 text-xs mb-5 sm:mb-6">Input: &quot;Check out our crazy weekend sale.&quot;</p>
                  
                  <div className="bg-orange-500/10 p-4 rounded-xl border border-orange-500/20">
                    <p className="text-white font-bold text-base sm:text-lg">&quot;Weekend ki crazy sale live hai! Check out karo abhi.&quot;</p>
                  </div>
                  <p className="text-emerald-400 text-xs font-bold mt-4">✓ Sounds natural, native, and high-converting</p>
               </motion.div>
               
            </div>
         </div>
      </motion.section>

      {/* CTA */}
      <FeatureShowcaseSection feature="indian-ai" />
      <FeatureExpansionSections feature="indian-ai" />
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="py-14 sm:py-20 lg:py-24 bg-[#FFFAF0] text-center"
      >
         <motion.div
           initial={{ opacity: 0, y: 24 }}
           whileInView={{ opacity: 1, y: 0 }}
           viewport={{ once: true, amount: 0.08 }}
           transition={{ duration: 0.5 }}
           className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8"
         >
           <Volume2 className="w-12 h-12 sm:w-16 sm:h-16 text-orange-500 mx-auto mb-5 sm:mb-6 animate-pulse" />
           <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-4 sm:mb-6">Speak your customer&apos;s language.</h2>
           <p className="text-base sm:text-xl text-slate-600 mb-8 sm:mb-10">Start generating marketing copy in perfect Hindi and Hinglish today.</p>
           <Button size="lg" className="h-13 sm:h-16 px-8 sm:px-12 text-base sm:text-lg rounded-full bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white font-bold shadow-xl border-0 w-full sm:w-auto" asChild>
             <a href="/download">Try Hinglish AI</a>
           </Button>
         </motion.div>
      </motion.section>

      <Footer />
    </main>
  );
}
