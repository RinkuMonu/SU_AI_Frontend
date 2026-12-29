"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Sparkles, 
  ArrowLeft, 
  Copy, 
  Check, 
  RefreshCw, 
  Wand2, 
  Film, 
  FileText, 
  Hash, 
  Send,
  Zap,
  Bookmark,
  ChevronDown,
  Download,
  Bell,
  Play,
  Lightbulb,
  Megaphone,
  Image as ImageIcon,
  ArrowRight,
  Video,
  Clapperboard,
  Sparkle,
  Shirt,
  Sparkles as SparklesIcon
} from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider';

type StudioTool = 'hooks' | 'scripts' | 'captions' | 'pitches';
type ContentType = 'reel' | 'post' | 'pitch' | 'ideas';

interface OutputItem {
  id: string;
  type: string;
  typeBadgeColor: string;
  title: string;
  description: string;
  tags?: string[];
  image: string;
  duration?: string;
  fullContent: string;
}

export default function InfluencerAIStudioPage() {
  const { user } = useAuth();
  const [activeTool, setActiveTool] = useState<StudioTool>('hooks');
  const [contentType, setContentType] = useState<ContentType>('reel');
  const [promptInput, setPromptInput] = useState('Skincare routine tips for summer');
  const [niche, setNiche] = useState('Beauty & Skincare (Educational & Honest)');
  const [generating, setGenerating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [quickTemplatesOpen, setQuickTemplatesOpen] = useState(false);
  const [nicheDropdownOpen, setNicheDropdownOpen] = useState(false);

  const quickCategories = [
    'Fashion',
    'Beauty',
    'Lifestyle',
    'Travel',
    'Fitness',
    '+ More'
  ];

  const nicheOptions = [
    'Beauty & Skincare (Educational & Honest)',
    'Fashion & Luxury (Aesthetic & Chic)',
    'Lifestyle & Travel (Storytelling & Cinematic)',
    'Fitness & Wellness (Energetic & Motivating)',
    'Tech & Digital Tools (Insightful & Direct)'
  ];

  // 4 Default Output Cards matching Image 2 exactly
  const [outputs, setOutputs] = useState<OutputItem[]>([
    {
      id: '1',
      type: 'Reel Script',
      typeBadgeColor: 'bg-[#f0449b]/25 text-[#ff6fb5] border border-[#f0449b]/40',
      title: 'Skincare Routine in 30 Seconds!',
      description: 'Get glowing skin with these simple steps...',
      tags: ['#Skincare', '#Beauty', '#SelfCare'],
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
      duration: '0:30',
      fullContent: `🎬 30-SECOND REEL SCRIPT: Glowing Skin Routine\n[0:00 - 0:05] HOOK: "Stop buying 10-step skincare routines. Here are the ONLY 3 ingredients my dermatologist told me to use for glass skin."\n[0:06 - 0:20] BODY: Step 1: Gentle Ceramide Cleanser. Step 2: Hyaluronic Acid on damp skin. Step 3: Lightweight SPF 50.\n[0:21 - 0:30] CTA: "Save this for your next morning routine & comment 'GLOW' for product links!"\n#Skincare #Beauty #SelfCare`
    },
    {
      id: '2',
      type: 'Instagram Post',
      typeBadgeColor: 'bg-[#be32ff]/25 text-[#d87aff] border border-[#be32ff]/40',
      title: 'Glow Naturally ✨',
      description: 'Healthy skin, happy you!',
      tags: ['#Beauty', '#Skincare', '#SelfCare'],
      image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',
      fullContent: `Glow Naturally ✨ Healthy skin, happy you!\n\nWhen your skincare routine prioritizes barrier repair over harsh actives, magic happens. Here is what I learned after 30 days of mindful hydration: hydration beats exfoliation every single time.\n\nDrop a 🤍 if you are focusing on simple, clean beauty this season!\n\n#Beauty #Skincare #SelfCare #CleanBeauty #GlowFromWithin`
    },
    {
      id: '3',
      type: 'Brand Pitch',
      typeBadgeColor: 'bg-[#7c3aed]/25 text-[#c4b5fd] border border-[#7c3aed]/40',
      title: 'Collab Proposal – Skincare Brand',
      description: "Let's create something amazing together!",
      image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80',
      fullContent: `Subject: Collaboration Proposal: Authentic Summer Beauty Campaign x Sejal Sharma\n\nHi Brand Partnerships Team,\n\nI’ve been using your botanical barrier serum for the past month and genuinely love the formulation. My 85.4K community is highly engaged (4.82% ER) with a dedicated focus on tier-1 Indian beauty & lifestyle lovers.\n\nI’d love to pitch a dedicated high-production 30s Reel and 2 Story frames showcasing real results. Attached is my verified Media Kit. Let's create something amazing together!\n\nBest,\nSejal Sharma`
    },
    {
      id: '4',
      type: 'Content Idea',
      typeBadgeColor: 'bg-[#9333ea]/25 text-[#e9d5ff] border border-[#9333ea]/40',
      title: 'Top 5 Skincare Tips You Must Know!',
      description: 'Engage your audience with these tips...',
      image: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=600&q=80',
      fullContent: `💡 CONTENT CONCEPT: 5 Skincare Truths That Save Money\n1. You don't need a ₹3,000 cleanser—it sits on your face for 60 seconds.\n2. Sunscreen indoors is mandatory if you sit next to big windows.\n3. Niacinamide + Vitamin C together is no longer a myth—they work wonders together.\n4. Apply moisturizer to damp skin to lock in 3x hydration.\n5. Consistency beats expensive salon facials every time.`
    }
  ]);

  const handleGenerate = () => {
    if (!promptInput.trim()) return;
    setGenerating(true);

    setTimeout(() => {
      const topic = promptInput.trim();
      setOutputs([
        {
          id: '1',
          type: 'Reel Script',
          typeBadgeColor: 'bg-[#f0449b]/25 text-[#ff6fb5] border border-[#f0449b]/40',
          title: `${topic} in 30 Seconds!`,
          description: `Viral 3-act script tailored for ${niche.split(' ')[0]}...`,
          tags: ['#Trending', '#ViralReels', '#CreatorHacks'],
          image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
          duration: '0:30',
          fullContent: `🎬 30-SECOND REEL SCRIPT: ${topic}\n[0:00 - 0:04] HOOK: "If you're still doing ${topic.toLowerCase()} the old way, you are wasting so much time..."\n[0:05 - 0:22] ACTION: Fast aesthetic cuts revealing the 3 key tips.\n[0:23 - 0:30] CTA: "Save this reel and tap link in bio for the exact breakdown!"`
        },
        {
          id: '2',
          type: 'Instagram Post',
          typeBadgeColor: 'bg-[#be32ff]/25 text-[#d87aff] border border-[#be32ff]/40',
          title: `${topic} ✨`,
          description: 'High-converting aesthetic caption & tags...',
          tags: ['#Aesthetic', '#Lifestyle', '#CreatorGrowth'],
          image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',
          fullContent: `Mastering ${topic} ✨\n\nWhen you focus on quality over quantity, your results compound. Here is everything you need to know about ${topic.toLowerCase()} broken down simply.\n\nSave this for your next planning session! 🤍`
        },
        {
          id: '3',
          type: 'Brand Pitch',
          typeBadgeColor: 'bg-[#7c3aed]/25 text-[#c4b5fd] border border-[#7c3aed]/40',
          title: `Collab Proposal – ${topic}`,
          description: 'Persuasive sponsorship proposal template...',
          image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80',
          fullContent: `Subject: High-Impact Partnership Concept: ${topic} Campaign\n\nHi Partnerships Team,\n\nI’ve developed a 3-part aesthetic video concept centered around ${topic.toLowerCase()} that aligns seamlessly with your brand identity.\n\nLet's connect to discuss deliverables and rate packages!`
        },
        {
          id: '4',
          type: 'Content Idea',
          typeBadgeColor: 'bg-[#9333ea]/25 text-[#e9d5ff] border border-[#9333ea]/40',
          title: `Top 5 Tips for ${topic}!`,
          description: 'Interactive carousel hook and bullet points...',
          image: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=600&q=80',
          fullContent: `💡 CAROUSEL OUTLINE: 5 Things Nobody Tells You About ${topic}\nSlide 1: The Harsh Truth\nSlide 2: Mistake #1 to avoid\nSlide 3: The step-by-step fix\nSlide 4: Recommended tools\nSlide 5: Summary & Save CTA`
        }
      ]);
      setGenerating(false);
    }, 750);
  };

  const handleCopy = (text: string, id: string) => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleDownload = (item: OutputItem) => {
    if (typeof window !== 'undefined') {
      const blob = new Blob([`${item.title}\n\n${item.fullContent}`], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setDownloadedId(item.id);
      setTimeout(() => setDownloadedId(null), 2000);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-4 font-sans antialiased text-white">
      
      {/* ========================================================
          CUSTOM STYLES (Glowing animations)
         ======================================================== */}
      <style>{`
        .font-script {
          font-family: var(--font-sora), 'Sora', sans-serif;
        }
        @keyframes subtlePulseGlow {
          0%, 100% {
            box-shadow: 0 0 25px rgba(190, 50, 255, 0.25);
          }
          50% {
            box-shadow: 0 0 40px rgba(190, 50, 255, 0.45);
          }
        }
      `}</style>

      {/* ========================================================
          TOP HEADER BANNER (Matching Image 2)
         ======================================================== */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-2">
        
        {/* Left Title & Subtitle with Glowing Magic Wand Icon (Single Line Title) */}
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#9333ea] via-[#c084fc] to-[#f472b6] p-0.5 shadow-lg shadow-purple-500/30 shrink-0">
            <div className="w-full h-full bg-[#0e0f19] rounded-[14px] flex items-center justify-center">
              <Wand2 className="w-6 h-6 text-[#7c3aed] dark:text-[#be32ff] dark:drop-shadow-[0_0_8px_#be32ff]" />
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-lg sm:text-xl lg:text-2xl font-medium text-white tracking-tight flex items-center gap-2">
              <span>Creator AI Content Studio</span>
            </h1>
            <p className="text-xs sm:text-sm text-neutral-400 font-normal leading-relaxed max-w-2xl">
              Generate viral reel hooks, high-converting brand integration scripts, and persuasive brand pitches with AI.
            </p>
          </div>
        </div>

        {/* Right Calligraphy Script + Actions */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0 self-start sm:self-end xl:self-center">
          {/* Elegant Calligraphy Script from Image 2 */}
          <div className="hidden 2xl:flex items-center gap-1.5 text-right pr-2 shrink-0">
            <span className="font-script text-2xl text-transparent bg-clip-text bg-gradient-to-r from-[#f5d0fe] via-[#fbcfe8] to-[#f472b6] tracking-wide drop-shadow-[0_0_12px_rgba(240,68,155,0.4)]">
              Create Amazing Content with AI
            </span>
            <Sparkles className="w-4 h-4 text-pink-300 animate-pulse" />
          </div>

          {/* Download Portfolio Button */}
          <Link
            href="/influencer/portfolio"
            className="h-9 px-4 rounded-full bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] hover:opacity-90 text-white text-xs font-medium flex items-center gap-1.5 shadow-md shadow-purple-500/20 transition-all cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Portfolio</span>
          </Link>

          {/* Notification Bell with Badge */}
          <Link
            href="/influencer/notifications"
            aria-label="Notifications"
            title="View Notifications"
            className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-neutral-300 hover:text-white relative transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#f0449b] text-white text-[9px] font-medium flex items-center justify-center">
              2
            </span>
          </Link>

          {/* User Profile Avatar */}
          <div className="w-9 h-9 rounded-full p-0.5 bg-gradient-to-tr from-[#38bdf8] via-[#be32ff] to-[#f0449b] shadow-md shrink-0 overflow-hidden">
            <img
              src={(user as any)?.profileImageUrl || (user as any)?.profile_image || (user as any)?.avatar || '/team/avatar-sejal-gupta.webp'}
              alt={user?.name || 'Creator Profile'}
              className="w-full h-full object-cover rounded-full"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80';
              }}
            />
          </div>
        </div>

      </div>

      {/* ========================================================
          4 TOP FEATURE CARDS (Exact Replica of Image 2)
         ======================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        
        {/* Card 1: Viral Reel Hooks (Active / Featured with Popular badge & 3D clapper graphic) */}
        <div
          onClick={() => { setActiveTool('hooks'); setPromptInput('Summer styling viral reel hooks'); }}
          className={`p-4 rounded-2xl cursor-pointer transition-all duration-300 relative overflow-hidden flex flex-col justify-between min-h-[110px] group ${
            activeTool === 'hooks'
              ? 'bg-gradient-to-r from-[#6b1cb0] via-[#851eb3] to-[#9d24bd] border border-purple-400/50 shadow-xl shadow-purple-500/25'
              : 'bg-[#0e0f19] border border-white/10 hover:border-white/20'
          }`}
          style={activeTool === 'hooks' ? { animation: 'subtlePulseGlow 3s ease-in-out infinite' } : {}}
        >
          {/* Card Top: Icon + Popular Badge */}
          <div className="flex items-center justify-between relative z-10">
            <div className="w-8 h-8 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center text-white shadow-inner">
              <Zap className="w-4 h-4 text-amber-300 fill-amber-300" />
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#f0449b] to-[#fc9a5d] text-white text-[10px] font-medium tracking-wider uppercase shadow-md">
              Popular
            </span>
          </div>

          {/* Card Bottom: Text info & Clapper Graphic */}
          <div className="flex items-end justify-between relative z-10 mt-3">
            <div>
              <h3 className={`text-sm font-medium transition-colors ${activeTool === 'hooks' ? '!text-white' : 'text-white group-hover:text-purple-300'}`}>
                Viral Reel Hooks
              </h3>
              <p className={`text-[11px] mt-0.5 ${activeTool === 'hooks' ? '!text-white/85' : 'text-neutral-400'}`}>
                Stop the scroll in 3 seconds
              </p>
            </div>

            {/* 3D Clapperboard Graphic on right (Image 2 signature) */}
            <div className="w-10 h-10 -mb-1 -mr-1 flex items-center justify-center opacity-95 group-hover:scale-110 transition-transform duration-300">
              <div className="w-9 h-9 rounded-xl bg-white/95 dark:bg-purple-950/75 border border-purple-200 dark:border-purple-400/40 flex items-center justify-center shadow-lg relative transform -rotate-6">
                <Clapperboard className="w-5 h-5 !text-purple-700 dark:!text-purple-200" />
                <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#f0449b] animate-ping" />
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Brand Scriptwriter */}
        <div
          onClick={() => { setActiveTool('scripts'); setPromptInput('3-act brand integration script'); }}
          className={`p-4 rounded-2xl cursor-pointer transition-all duration-300 relative overflow-hidden flex flex-col justify-between min-h-[110px] group ${
            activeTool === 'scripts'
              ? 'bg-gradient-to-r from-[#6b1cb0] via-[#851eb3] to-[#9d24bd] border border-purple-400/50 shadow-xl shadow-purple-500/25'
              : 'bg-[#0e0f19] border border-white/10 hover:border-white/20 hover:-translate-y-0.5'
          }`}
        >
          <div className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-colors ${
            activeTool === 'scripts'
              ? 'bg-white/15 border-white/25 !text-white'
              : 'bg-blue-500/15 border-blue-400/20 text-blue-400'
          }`}>
            <FileText className="w-4 h-4" />
          </div>

          <div className="flex items-end justify-between mt-3">
            <div>
              <h3 className={`text-sm font-medium transition-colors ${activeTool === 'scripts' ? '!text-white' : 'text-white group-hover:text-purple-300'}`}>
                Brand Scriptwriter
              </h3>
              <p className={`text-[11px] mt-0.5 ${activeTool === 'scripts' ? '!text-white/85' : 'text-neutral-400'}`}>
                3-act reel structure
              </p>
            </div>
            <div className={`w-7 h-7 rounded-full border flex items-center justify-center transition-all ${
              activeTool === 'scripts'
                ? 'bg-white/20 border-white/30 !text-white'
                : 'bg-white/5 border-white/10 text-neutral-400 group-hover:text-white group-hover:bg-[#be32ff] group-hover:border-transparent'
            }`}>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>

        {/* Card 3: Captions & Tags */}
        <div
          onClick={() => { setActiveTool('captions'); setPromptInput('Aesthetic fashion caption and viral hashtags'); }}
          className={`p-4 rounded-2xl cursor-pointer transition-all duration-300 relative overflow-hidden flex flex-col justify-between min-h-[110px] group ${
            activeTool === 'captions'
              ? 'bg-gradient-to-r from-[#6b1cb0] via-[#851eb3] to-[#9d24bd] border border-purple-400/50 shadow-xl shadow-purple-500/25'
              : 'bg-[#0e0f19] border border-white/10 hover:border-white/20 hover:-translate-y-0.5'
          }`}
        >
          <div className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-colors ${
            activeTool === 'captions'
              ? 'bg-white/15 border-white/25 !text-white'
              : 'bg-purple-500/15 border-purple-400/20 text-[#be32ff]'
          }`}>
            <Hash className="w-4 h-4" />
          </div>

          <div className="flex items-end justify-between mt-3">
            <div>
              <h3 className={`text-sm font-medium transition-colors ${activeTool === 'captions' ? '!text-white' : 'text-white group-hover:text-purple-300'}`}>
                Captions &amp; Tags
              </h3>
              <p className={`text-[11px] mt-0.5 ${activeTool === 'captions' ? '!text-white/85' : 'text-neutral-400'}`}>
                SEO optimized engagement
              </p>
            </div>
            <div className={`w-7 h-7 rounded-full border flex items-center justify-center transition-all ${
              activeTool === 'captions'
                ? 'bg-white/20 border-white/30 !text-white'
                : 'bg-white/5 border-white/10 text-neutral-400 group-hover:text-white group-hover:bg-[#be32ff] group-hover:border-transparent'
            }`}>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>

        {/* Card 4: Brand Pitch Proposal */}
        <div
          onClick={() => { setActiveTool('pitches'); setPromptInput('High-ticket sponsor pitch proposal'); }}
          className={`p-4 rounded-2xl cursor-pointer transition-all duration-300 relative overflow-hidden flex flex-col justify-between min-h-[110px] group ${
            activeTool === 'pitches'
              ? 'bg-gradient-to-r from-[#6b1cb0] via-[#851eb3] to-[#9d24bd] border border-purple-400/50 shadow-xl shadow-purple-500/25'
              : 'bg-[#0e0f19] border border-white/10 hover:border-white/20 hover:-translate-y-0.5'
          }`}
        >
          <div className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-colors ${
            activeTool === 'pitches'
              ? 'bg-white/15 border-white/25 !text-white'
              : 'bg-cyan-500/15 border-cyan-400/20 text-cyan-400'
          }`}>
            <Send className="w-4 h-4" />
          </div>

          <div className="flex items-end justify-between mt-3">
            <div>
              <h3 className={`text-sm font-medium transition-colors ${activeTool === 'pitches' ? '!text-white' : 'text-white group-hover:text-purple-300'}`}>
                Brand Pitch Proposal
              </h3>
              <p className={`text-[11px] mt-0.5 ${activeTool === 'pitches' ? '!text-white/85' : 'text-neutral-400'}`}>
                Land high-ticket sponsors
              </p>
            </div>
            <div className={`w-7 h-7 rounded-full border flex items-center justify-center transition-all ${
              activeTool === 'pitches'
                ? 'bg-white/20 border-white/30 !text-white'
                : 'bg-white/5 border-white/10 text-neutral-400 group-hover:text-white group-hover:bg-[#be32ff] group-hover:border-transparent'
            }`}>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>

      </div>

      {/* ========================================================
          MAIN WORKSPACE GRID (Left: Prompt Brief | Right: Generated Outputs)
         ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* ==================== LEFT PANEL: PROMPT & CREATIVE BRIEF ==================== */}
        <div className="lg:col-span-5 p-5 sm:p-6 rounded-3xl bg-[#0e0f19] border border-white/10 shadow-xl space-y-5 flex flex-col justify-between">
          
          <div className="space-y-4">
            {/* Header: Wand + Title + Quick Templates */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/5">
              <div className="flex items-center gap-2 min-w-0">
                <Wand2 className="w-4 h-4 text-[#be32ff] shrink-0" />
                <h2 className="text-sm sm:text-base font-medium text-white">
                  Prompt &amp; Creative Brief
                </h2>
              </div>

              {/* Quick Templates Dropdown */}
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setQuickTemplatesOpen(!quickTemplatesOpen)}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-neutral-300 flex items-center gap-1.5 transition-colors cursor-pointer !whitespace-nowrap shrink-0"
                >
                  <span className="!whitespace-nowrap">Quick Templates</span>
                  <ChevronDown className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                </button>

                {quickTemplatesOpen && (
                  <div className="absolute right-0 top-full mt-1.5 z-40 w-48 rounded-xl bg-[#141523] border border-white/10 shadow-2xl py-1 backdrop-blur-md">
                    <button
                      type="button"
                      onClick={() => { setPromptInput('3 Summer Outfits for Beach Vacation'); setQuickTemplatesOpen(false); }}
                      className="w-full text-left px-3 py-1.5 text-xs text-neutral-300 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      🏖️ Summer Outfits Reel
                    </button>
                    <button
                      type="button"
                      onClick={() => { setPromptInput('Honest 7-Day Skincare Barrier Repair Test'); setQuickTemplatesOpen(false); }}
                      className="w-full text-left px-3 py-1.5 text-xs text-neutral-300 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      ✨ Skincare Test Reel
                    </button>
                    <button
                      type="button"
                      onClick={() => { setPromptInput('Exclusive Fashion Capsule Sponsor Pitch'); setQuickTemplatesOpen(false); }}
                      className="w-full text-left px-3 py-1.5 text-xs text-neutral-300 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      💼 Brand Deal Pitch
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Step 1: Topic or Campaign Concept */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-neutral-200">
                <span className="w-4 h-4 rounded-full bg-[#be32ff] text-white text-[10px] flex items-center justify-center font-medium">
                  1
                </span>
                <span>Topic or Campaign Concept</span>
              </div>

              <div className="relative">
                <input
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder="e.g. Skincare tips, Fashion haul, or Brand demo..."
                  className="w-full h-11 pl-4 pr-10 rounded-2xl bg-[#141523] border border-white/10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#be32ff] transition-colors"
                />
                <Lightbulb className="w-4 h-4 text-amber-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none drop-shadow-[0_0_6px_#fbbf24]" />
              </div>

              {/* Quick Category Filter Pills (Exact Image 2) */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {quickCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      if (cat !== '+ More') {
                        setPromptInput(`${cat} trends and recommendations`);
                      }
                    }}
                    className="px-3 py-1 rounded-full text-[11px] font-medium bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Your Primary Niche / Tone */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-neutral-200">
                <span className="w-4 h-4 rounded-full bg-[#be32ff] text-white text-[10px] flex items-center justify-center font-medium">
                  2
                </span>
                <span>Your Primary Niche / Tone</span>
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNicheDropdownOpen(!nicheDropdownOpen)}
                  className="w-full h-11 px-4 rounded-2xl bg-[#141523] border border-white/10 text-xs text-white flex items-center justify-between cursor-pointer hover:border-white/20 transition-colors"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-sm">👗</span>
                    <span className="truncate">{niche}</span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-neutral-400 shrink-0" />
                </button>

                {nicheDropdownOpen && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 z-40 rounded-2xl bg-[#141523] border border-white/10 shadow-2xl py-1.5 backdrop-blur-md">
                    {nicheOptions.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => { setNiche(opt); setNicheDropdownOpen(false); }}
                        className={`w-full text-left px-4 py-2 text-xs transition-colors cursor-pointer ${
                          niche === opt ? 'text-[#be32ff] bg-purple-500/10 font-medium' : 'text-neutral-300 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Step 3: Content Type (4 Selectable Buttons - Exact Image 2) */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-neutral-200">
                <span className="w-4 h-4 rounded-full bg-[#be32ff] text-white text-[10px] flex items-center justify-center font-medium">
                  3
                </span>
                <span>Content Type</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {/* 1. Reel Script */}
                <button
                  type="button"
                  onClick={() => setContentType('reel')}
                  className={`py-2 px-2.5 rounded-xl text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    contentType === 'reel'
                      ? 'bg-gradient-to-r from-[#6b1cb0] to-[#be32ff] text-white border border-purple-400/40 shadow-md shadow-purple-500/20'
                      : 'bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300'
                  }`}
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Reel Script</span>
                </button>

                {/* 2. Social Post */}
                <button
                  type="button"
                  onClick={() => setContentType('post')}
                  className={`py-2 px-2.5 rounded-xl text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    contentType === 'post'
                      ? 'bg-gradient-to-r from-[#6b1cb0] to-[#be32ff] text-white border border-purple-400/40 shadow-md shadow-purple-500/20'
                      : 'bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Social Post</span>
                </button>

                {/* 3. Brand Pitch */}
                <button
                  type="button"
                  onClick={() => setContentType('pitch')}
                  className={`py-2 px-2.5 rounded-xl text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    contentType === 'pitch'
                      ? 'bg-gradient-to-r from-[#6b1cb0] to-[#be32ff] text-white border border-purple-400/40 shadow-md shadow-purple-500/20'
                      : 'bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300'
                  }`}
                >
                  <Megaphone className="w-3.5 h-3.5" />
                  <span>Brand Pitch</span>
                </button>

                {/* 4. Content Ideas */}
                <button
                  type="button"
                  onClick={() => setContentType('ideas')}
                  className={`py-2 px-2.5 rounded-xl text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    contentType === 'ideas'
                      ? 'bg-gradient-to-r from-[#6b1cb0] to-[#be32ff] text-white border border-purple-400/40 shadow-md shadow-purple-500/20'
                      : 'bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300'
                  }`}
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>Content Ideas</span>
                </button>
              </div>
            </div>
          </div>

          {/* Action Button & AI Disclaimer */}
          <div className="pt-2 space-y-2.5">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="w-full h-12 rounded-full bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] hover:opacity-95 disabled:opacity-50 text-white font-medium text-xs sm:text-sm shadow-xl shadow-purple-500/30 flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95"
            >
              {generating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Generating Creative Content...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Creative Content</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <p className="text-[11px] text-neutral-400 font-medium text-center flex items-center justify-center gap-1.5">
              <Zap className="w-3 h-3 text-amber-400 fill-amber-400" />
              <span>Powered by Advanced AI • Get high-quality, on-brand content in seconds</span>
            </p>
          </div>

        </div>

        {/* ==================== RIGHT PANEL: GENERATED OUTPUTS ==================== */}
        <div className="lg:col-span-7 p-5 sm:p-6 rounded-3xl bg-[#0e0f19] border border-white/10 shadow-xl space-y-4">
          
          {/* Header: Sparkle + Title + View All */}
          <div className="flex items-center justify-between pb-3 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <h2 className="text-sm sm:text-base font-medium text-white">
                Generated Outputs
              </h2>
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              className="text-xs font-medium text-[#be32ff] hover:text-[#d87aff] flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 4 Rich Output Cards (2x2 Grid - Exact Image 2) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {outputs.map((card) => (
              <div
                key={card.id}
                className="p-3 sm:p-3.5 rounded-2xl bg-[#121320] border border-white/10 hover:border-purple-500/40 transition-all duration-300 flex flex-col justify-between space-y-3 group"
              >
                {/* Top Image Box */}
                <div className="relative w-full h-36 sm:h-40 rounded-xl overflow-hidden bg-black/40">
                  <img
                    src={card.image}
                    alt={card.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />

                  {/* Video Duration Badge (if applicable) */}
                  {card.duration && (
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-[10px] font-medium text-white">
                      {card.duration}
                    </span>
                  )}

                  {/* Play icon overlay for Reels */}
                  {card.type === 'Reel Script' && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-9 h-9 rounded-full bg-white/25 backdrop-blur-md flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
                        <Play className="w-4 h-4 fill-white ml-0.5" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Info Content */}
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${card.typeBadgeColor}`}>
                      {card.type}
                    </span>
                  </div>

                  <h3 className="text-xs sm:text-sm font-medium text-white truncate group-hover:text-purple-300 transition-colors">
                    {card.title}
                  </h3>

                  <p className="text-[11px] text-neutral-300 line-clamp-2 leading-relaxed">
                    {card.description}
                  </p>

                  {card.tags && (
                    <p className="text-[10px] text-purple-400 font-medium truncate pt-0.5">
                      {card.tags.join(' ')}
                    </p>
                  )}
                </div>

                {/* Card Bottom Actions: Copy & Download */}
                <div className="flex items-center gap-2 pt-2 border-t border-white/5">
                  {/* Copy Button */}
                  <button
                    type="button"
                    onClick={() => handleCopy(card.fullContent, card.id)}
                    className="flex-1 py-1.5 px-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-medium text-neutral-300 hover:text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedId === card.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-neutral-400" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>

                  {/* Download Button */}
                  <button
                    type="button"
                    onClick={() => handleDownload(card)}
                    className="flex-1 py-1.5 px-2.5 rounded-xl bg-gradient-to-r from-[#8b23c2] to-[#be32ff] hover:opacity-90 text-[11px] font-medium text-white flex items-center justify-center gap-1 shadow-md transition-all cursor-pointer"
                  >
                    {downloadedId === card.id ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Saved!</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                        <ChevronDown className="w-3 h-3 opacity-70" />
                      </>
                    )}
                  </button>
                </div>

              </div>
            ))}
          </div>

        </div>

      </div>

    </div>
  );
}
