import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Play, Mic, Languages, Video, UserPlus, Sparkles, MoveRight, Volume2, Globe } from 'lucide-react';
import { FeatureExpansionSections } from '@/components/FeatureExpansionSections';
import { FeatureShowcaseSection } from '@/components/FeatureShowcaseSection';

export default function AIAvatarPage() {
  return (
    <main className="min-h-screen bg-slate-50 selection:bg-blue-200 selection:text-blue-900 font-sans">
      <Navbar />
      
      {/* Hero Section (Video Studio Vibe) */}
      <section className="pt-20 sm:pt-24 lg:pt-24 pb-12 lg:pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col-reverse lg:flex-row items-center gap-10">
        <div className="w-full lg:w-1/2 flex flex-col items-start text-left relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100/50 border border-blue-200 mb-6">
            <Video className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-semibold text-blue-700 tracking-wide">
              AI Spokesperson Studio
            </span>
          </div>
          
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-slate-900 mb-5 sm:mb-6 tracking-tight leading-[1.1]">
            Your Brand&apos;s <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">New Face.</span>
          </h1>
          
          <p className="text-base sm:text-xl md:text-[22px] text-slate-600 leading-relaxed max-w-lg font-medium mb-7 sm:mb-8">
            Create professional presenter videos in minutes. Just type your script, choose an AI actor (or clone yourself!), and let our engine generate a studio-quality video with perfect lip-sync.
          </p>
          
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
            <Link
              href="/download"
              className="w-full sm:w-auto h-12 sm:h-14 px-6 sm:px-8 text-sm sm:text-base rounded-xl sm:rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/50 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer group"
            >
              <span>Create First Video</span>
              <Play className="w-4 h-4 fill-current shrink-0 group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
            <Link
              href="/features/ai-reel-maker"
              className="w-full sm:w-auto h-12 sm:h-14 px-7 text-sm sm:text-base font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 rounded-xl sm:rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer text-center"
            >
              <span>View Reels Example</span>
            </Link>
          </div>
        </div>

        {/* Custom Video Player Mockup */}
        <div className="w-full lg:w-1/2 relative">
          <div className="absolute -inset-4 bg-gradient-to-br from-blue-500/20 to-purple-500/20 blur-2xl rounded-[40px] z-0" />
          <div className="relative z-10 bg-white rounded-[24px] sm:rounded-[32px] p-2.5 sm:p-3 shadow-2xl border border-slate-100">
            <div className="relative aspect-video rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-900 group cursor-pointer">
              {/* Fake Video Thumbnail */}
              <img src="/images/about-analytics.jpg" alt="AI Avatar" className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700" />
              
              {/* Play Button Overlay */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-14 h-14 sm:w-20 sm:h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 shadow-[0_0_40px_rgba(0,0,0,0.3)] group-hover:scale-110 transition-transform">
                  <Play className="w-6 h-6 sm:w-8 sm:h-8 text-white fill-white ml-0.5 sm:ml-1" />
                </div>
              </div>

              {/* Lower Thirds UI */}
              <div className="absolute bottom-3 left-3 right-3 sm:bottom-6 sm:left-6 sm:right-6 flex items-end justify-between gap-2">
                <div className="bg-white/95 backdrop-blur px-3 py-2 sm:px-4 sm:py-3 rounded-xl sm:rounded-2xl shadow-lg min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">&ldquo;Welcome to DhandaGrow!&rdquo;</p>
                  <div className="flex items-center gap-2 mt-1.5 sm:mt-2">
                     <div className="flex gap-1">
                       {[...Array(5)].map((_, i) => (
                         <div key={i} className="w-1 h-2.5 sm:h-3 bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: `${i * 0.1}s` }} />
                       ))}
                     </div>
                     <span className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase">Hindi (India)</span>
                  </div>
                </div>
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-black/50 backdrop-blur rounded-full flex items-center justify-center border border-white/20 shrink-0">
                  <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                </div>
              </div>
            </div>
            
            {/* Fake timeline controls */}
            <div className="flex items-center gap-3 px-4 py-5">
               <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                 <Play className="w-3 h-3 text-slate-600 fill-slate-600" />
               </div>
               <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                 <div className="w-1/3 h-full bg-blue-500 rounded-full" />
               </div>
               <span className="text-xs font-semibold text-slate-400 font-mono">00:12 / 00:30</span>
            </div>
          </div>
        </div>
      </section>

      {/* Floating UI Elements Grid */}
      <section className="py-12 sm:py-16 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-10">
            <h2 className="text-3xl md:text-5xl font-bold text-slate-900 tracking-tight mb-4">
              Everything in one studio.
            </h2>
            <p className="text-slate-500 text-lg max-w-2xl mx-auto">
              Replace expensive equipment, actors, and editors with a simple text box.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature Box 1 */}
            <div className="group relative bg-slate-50 hover:bg-white rounded-[32px] p-8 border border-slate-200/80 hover:border-purple-300 flex flex-col h-full hover:shadow-2xl hover:shadow-purple-500/15 hover:-translate-y-2 transition-all duration-300 ease-out cursor-pointer">
              <div className="w-14 h-14 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-purple-50 group-hover:border-purple-200 group-hover:shadow-md transition-all duration-300 ease-out">
                <Globe className="w-6 h-6 text-purple-500 group-hover:text-purple-600 transition-colors duration-300" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-3 group-hover:text-purple-600 transition-colors duration-300">100+ Diverse Avatars</h3>
              <p className="text-slate-600 leading-relaxed flex-1">
                Choose from a vast library of professional AI actors of different ages, ethnicities, and professional attire. Perfect for training videos, sales pitches, or social media.
              </p>
            </div>

            {/* Feature Box 2 */}
            <div className="group relative bg-slate-50 hover:bg-white rounded-[32px] p-8 border border-slate-200/80 hover:border-purple-300 flex flex-col h-full hover:shadow-2xl hover:shadow-purple-500/15 hover:-translate-y-2 transition-all duration-300 ease-out cursor-pointer">
              <div className="w-14 h-14 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-purple-50 group-hover:border-purple-200 group-hover:shadow-md transition-all duration-300 ease-out">
                <UserPlus className="w-6 h-6 text-purple-500 group-hover:text-purple-600 transition-colors duration-300" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-3 group-hover:text-purple-600 transition-colors duration-300">Clone Yourself</h3>
              <p className="text-slate-600 leading-relaxed flex-1">
                Upload a 2-minute video of yourself speaking, and our AI will create your exact digital twin. Type a script anytime, and your clone will say it with your voice and gestures.
              </p>
            </div>

            {/* Feature Box 3 */}
            <div className="group relative bg-slate-50 hover:bg-white rounded-[32px] p-8 border border-slate-200/80 hover:border-purple-300 flex flex-col h-full hover:shadow-2xl hover:shadow-purple-500/15 hover:-translate-y-2 transition-all duration-300 ease-out cursor-pointer">
              <div className="w-14 h-14 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-purple-50 group-hover:border-purple-200 group-hover:shadow-md transition-all duration-300 ease-out">
                <Languages className="w-6 h-6 text-purple-500 group-hover:text-purple-600 transition-colors duration-300" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-3 group-hover:text-purple-600 transition-colors duration-300">Speak 50+ Languages</h3>
              <p className="text-slate-600 leading-relaxed flex-1">
                Type in English and have your avatar speak perfect Hindi, Marathi, Tamil, or Telugu. Expand your business reach without hiring translators or dubbing artists.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Workflow Simulation */}
      <section className="py-12 sm:py-16 bg-slate-900 text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-8 sm:mb-10">
           <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">From script to screen in 3 steps.</h2>
           <p className="text-slate-400 text-xl font-light">It literally takes 2 minutes.</p>
        </div>

        <div className="max-w-5xl mx-auto px-4">
           {/* Step 1 */}
           <div className="flex flex-col md:flex-row items-center gap-10 bg-slate-800/50 p-8 rounded-[32px] border border-slate-700/50 mb-8 backdrop-blur-sm">
             <div className="w-16 h-16 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-2xl shrink-0">1</div>
             <div className="flex-1 text-left">
               <h3 className="text-2xl font-bold mb-2">Select your Actor</h3>
               <p className="text-slate-400">Browse the library or select your custom Digital Twin.</p>
             </div>
             <div className="flex gap-4 shrink-0">
               <div className="w-16 h-16 rounded-full bg-slate-700 border-2 border-slate-600 overflow-hidden"><img src="https://i.pravatar.cc/150?img=68" alt="Actor" /></div>
               <div className="w-16 h-16 rounded-full bg-slate-700 border-2 border-blue-500 overflow-hidden relative ring-4 ring-blue-500/30"><img src="https://i.pravatar.cc/150?img=32" alt="Actor" /></div>
               <div className="w-16 h-16 rounded-full bg-slate-700 border-2 border-slate-600 overflow-hidden"><img src="https://i.pravatar.cc/150?img=47" alt="Actor" /></div>
             </div>
           </div>

           {/* Step 2 */}
           <div className="flex flex-col md:flex-row items-center gap-10 bg-slate-800/50 p-8 rounded-[32px] border border-slate-700/50 mb-8 backdrop-blur-sm">
             <div className="w-16 h-16 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-2xl shrink-0">2</div>
             <div className="flex-1 text-left">
               <h3 className="text-2xl font-bold mb-2">Type your script</h3>
               <p className="text-slate-400">Or use our AI to write an engaging script for you.</p>
             </div>
             <div className="w-full md:w-80 bg-slate-900 rounded-xl p-4 border border-slate-700 shrink-0">
               <div className="text-sm text-slate-300 font-mono">
                 &ldquo;Namaste! Are you looking to grow your business online? DhandaGrow can help you...&rdquo;
                 <span className="w-2 h-4 inline-block bg-indigo-500 ml-1 animate-pulse" />
               </div>
             </div>
           </div>

           {/* Step 3 */}
           <div className="flex flex-col md:flex-row items-center gap-10 bg-slate-800/50 p-8 rounded-[32px] border border-slate-700/50 backdrop-blur-sm">
             <div className="w-16 h-16 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-2xl shrink-0">3</div>
             <div className="flex-1 text-left">
               <h3 className="text-2xl font-bold mb-2">Generate Video</h3>
               <p className="text-slate-400">The AI handles lip-sync, gestures, and rendering instantly.</p>
             </div>
             <Button className="h-14 px-8 rounded-xl bg-white text-black hover:bg-slate-100 hover:shadow-lg hover:shadow-white/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 font-bold text-lg shrink-0 cursor-pointer group">
               <Sparkles className="w-5 h-5 mr-2 text-purple-600 group-hover:rotate-12 transition-transform duration-300" /> Generate Now
             </Button>
           </div>
        </div>
      </section>

      {/* CTA Section */}
      <FeatureShowcaseSection feature="ai-avatar" />
      <FeatureExpansionSections feature="ai-avatar" />
      <section className="py-12 sm:py-16 bg-white relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 tracking-tight">
            Stop filming. Start creating.
          </h2>
          <p className="text-slate-500 text-lg sm:text-xl max-w-2xl mx-auto mb-6">
            Join modern creators and businesses who use AI Avatars to scale their video production by 100x.
          </p>
          <Button size="lg" className="h-16 px-12 text-lg rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xl shadow-blue-500/25 hover:shadow-2xl hover:shadow-blue-500/50 hover:-translate-y-1 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 border-0 cursor-pointer" asChild>
            <a href="/download">Get Started for Free</a>
          </Button>
        </div>
      </section>

      <Footer />
    </main>
  );
}
