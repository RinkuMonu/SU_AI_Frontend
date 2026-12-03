"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  BarChart3, 
  BarChart2,
  TrendingUp, 
  Users, 
  Eye, 
  Heart, 
  Share2, 
  Sparkles, 
  Star,
  Bell, 
  Calendar,
  ArrowRight,
  ChevronDown,
  Info,
  Play,
  MessageCircle,
  Send,
  Video
} from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider';

type Timeframe = '7D' | '30D' | '90D' | '1Y';

export default function InfluencerAnalyticsPage() {
  const { user } = useAuth();
  const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>('30D');
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);
  const [selectedDateRange, setSelectedDateRange] = useState('Last 30 Days');

  const dateRangeOptions = [
    'Last 7 Days',
    'Last 30 Days',
    'Last 90 Days',
    'Year to Date',
    'All Time'
  ];

  // 4 Top Stats matching Image 2
  const statCards = [
    {
      id: 'followers',
      label: 'Total Followers',
      value: '25,000',
      growth: '+12.5% vs last month',
      growthColor: 'text-[#38bdf8]',
      icon: Users,
      cardBg: 'bg-gradient-to-b from-[#2a0e54] via-[#1a0b36] to-[#0e0f19]',
      border: 'border-purple-500/30 hover:border-purple-500/60 shadow-purple-950/40',
      iconBg: 'bg-gradient-to-tr from-[#6b21a8] to-[#a855f7]',
      iconShadow: 'shadow-lg shadow-purple-500/30',
      waveColor: '#be32ff',
      wavePath: 'M 0,25 C 20,32 35,14 55,22 C 75,30 90,8 110,18 C 122,26 130,10 140,4',
    },
    {
      id: 'engagement',
      label: 'Avg Engagement Rate',
      value: '4.2%',
      growth: '+0.8% vs last month',
      growthColor: 'text-emerald-400',
      icon: Heart,
      cardBg: 'bg-gradient-to-b from-[#0c3666] via-[#092244] to-[#0e0f19]',
      border: 'border-cyan-500/30 hover:border-cyan-500/60 shadow-cyan-950/40',
      iconBg: 'bg-gradient-to-tr from-[#0284c7] to-[#38bdf8]',
      iconShadow: 'shadow-lg shadow-cyan-500/30',
      waveColor: '#00d2ff',
      wavePath: 'M 0,28 C 22,20 38,32 58,16 C 78,28 92,12 112,24 C 124,14 132,8 140,6',
    },
    {
      id: 'reach',
      label: 'Total Reach',
      value: '8,750',
      growth: '+18.3% vs last month',
      growthColor: 'text-emerald-400',
      icon: BarChart2,
      cardBg: 'bg-gradient-to-b from-[#552e0c] via-[#381d07] to-[#0e0f19]',
      border: 'border-amber-500/30 hover:border-amber-500/60 shadow-amber-950/40',
      iconBg: 'bg-gradient-to-tr from-[#b45309] to-[#fbbf24]',
      iconShadow: 'shadow-lg shadow-amber-500/30',
      waveColor: '#f59e0b',
      wavePath: 'M 0,24 C 20,30 35,16 55,24 C 75,32 90,14 110,22 C 122,28 130,14 140,8',
    },
    {
      id: 'monthlyReach',
      label: 'Estimated Monthly Reach',
      value: '18,000',
      growth: '+22.1% vs last month',
      growthColor: 'text-emerald-400',
      icon: Eye,
      cardBg: 'bg-gradient-to-b from-[#0b4832] via-[#082e20] to-[#0e0f19]',
      border: 'border-emerald-500/30 hover:border-emerald-500/60 shadow-emerald-950/40',
      iconBg: 'bg-gradient-to-tr from-[#047857] to-[#34d399]',
      iconShadow: 'shadow-lg shadow-emerald-500/30',
      waveColor: '#10b981',
      wavePath: 'M 0,28 C 20,22 38,30 58,18 C 78,26 92,10 112,20 C 124,12 132,6 140,4',
    },
  ];

  // Activities timeline
  const recentActivities = [
    {
      id: '1',
      text: 'Your post got 12.5K likes',
      time: '2h ago',
    },
    {
      id: '2',
      text: 'New collaboration opportunity',
      time: '3h ago',
    },
    {
      id: '3',
      text: 'You reached 18K people',
      time: '1 day ago',
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-4 w-full min-w-0 overflow-x-hidden font-sans antialiased text-white">
      
      {/* Dynamic Keyframes for Neon Curves & Pulses */}
      <style>{`
        @keyframes laserFlowAnalytics {
          0% {
            stroke-dashoffset: 260;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }
        @keyframes chartLaserStream {
          0% {
            stroke-dashoffset: 650;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }
        @keyframes areaBreatheAnalytics {
          0%, 100% {
            opacity: 0.6;
          }
          50% {
            opacity: 0.95;
          }
        }
      `}</style>

      {/* ========================================================
          TOP HEADER BANNER (Matching Image 2)
         ======================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-medium text-white tracking-tight flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-[#be32ff] drop-shadow-[0_0_8px_#be32ff]" />
            <span>
              Influencer <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#f0449b] to-[#be32ff]">Analytics</span>
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 font-normal mt-0.5">
            Track your performance, grow your audience and unlock new opportunities
          </p>
        </div>

        {/* Right Action Controls: Date Range Dropdown + Notification Bell */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Date Range Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setDateDropdownOpen(!dateDropdownOpen)}
              className="h-9 px-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-neutral-300 hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-neutral-400" />
              <span>{selectedDateRange}</span>
              <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
            </button>

            {dateDropdownOpen && (
              <div className="absolute right-0 top-full mt-1.5 z-40 w-44 rounded-xl bg-[#141523] border border-white/10 shadow-2xl py-1 backdrop-blur-md">
                {dateRangeOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => { setSelectedDateRange(opt); setDateDropdownOpen(false); }}
                    className={`w-full text-left px-3.5 py-1.5 text-xs transition-colors cursor-pointer ${
                      selectedDateRange === opt ? 'text-[#be32ff] bg-purple-500/10 font-medium' : 'text-neutral-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notification Bell with Badge */}
          <button 
            type="button"
            aria-label="Notifications"
            className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-neutral-300 hover:text-white relative transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#f0449b] text-white text-[9px] font-medium flex items-center justify-center shadow-md">
              3
            </span>
          </button>
        </div>
      </div>

      {/* ========================================================
          4 TOP METRIC CARDS (Matching Image 2 - Glowing Liquid Waves)
         ======================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className={`p-4 sm:p-5 rounded-2xl ${card.cardBg} border ${card.border} transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[125px] group cursor-default`}
            >
              {/* Top Row: Squircle Icon + Label */}
              <div className="flex items-center gap-3 relative z-10">
                <div className={`w-10 h-10 rounded-2xl ${card.iconBg} ${card.iconShadow} flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform`}>
                  <Icon className="w-4 h-4 stroke-[2.2]" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs text-neutral-300 font-medium truncate block">
                    {card.label}
                  </span>
                  <span className="text-2xl font-medium text-white tracking-tight leading-tight block mt-0.5">
                    {card.value}
                  </span>
                </div>
              </div>

              {/* Bottom Row: Growth indicator & Neon Flowing Sparkline */}
              <div className="flex items-end justify-between pt-3 relative z-10">
                <span className={`text-[11px] ${card.growthColor} font-medium flex items-center gap-1 shrink-0`}>
                  <span>&uarr;</span> {card.growth}
                </span>

                {/* Animated Glowing Dual-Layer Wave Line */}
                <div className="w-24 sm:w-28 h-8 -mb-1 shrink-0">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 140 36" fill="none">
                    {/* Layer 1: Glow shadow */}
                    <path
                      d={card.wavePath}
                      stroke={card.waveColor}
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="opacity-40 blur-[3px]"
                    />
                    {/* Layer 2: Sharp Line */}
                    <path
                      d={card.wavePath}
                      stroke={card.waveColor}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Layer 3: Running White Laser Pulse */}
                    <path
                      d={card.wavePath}
                      stroke="#ffffff"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="36 140"
                      style={{
                        animation: 'laserFlowAnalytics 2.2s linear infinite',
                        filter: `drop-shadow(0 0 6px ${card.waveColor})`
                      }}
                    />
                  </svg>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ========================================================
          MIDDLE ROW (Left: Performance Overview Chart | Right: Top Performing Content)
         ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Column (8 cols): Performance Overview Chart Card (Exact Replica of dc4be9b9.jpg) */}
        <div className="lg:col-span-8 p-5 sm:p-6 rounded-2xl bg-[#0e0c1b] border border-white/10 shadow-2xl space-y-4">
          
          {/* Header Row: Title + Timeframe Capsule */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Title with 3-bar icon and info circle */}
            <div className="flex items-center gap-2.5">
              {/* 3-bar glowing chart icon matching dc4be9b9.jpg */}
              <div className="flex items-end gap-1 p-0.5">
                <div className="w-1.5 h-3.5 rounded-full bg-[#be32ff] shadow-[0_0_6px_#be32ff]" />
                <div className="w-1.5 h-5 rounded-full bg-[#be32ff] shadow-[0_0_8px_#be32ff]" />
                <div className="w-1.5 h-4 rounded-full bg-[#be32ff] shadow-[0_0_6px_#be32ff]" />
              </div>
              <h2 className="text-base sm:text-lg font-medium text-white flex items-center gap-2">
                <span>Performance Overview</span>
                <span className="w-4 h-4 rounded-full border border-neutral-500/70 text-neutral-400 flex items-center justify-center text-[10px] font-normal leading-none cursor-pointer hover:text-white hover:border-neutral-300 transition-colors" title="Performance metrics over time">
                  i
                </span>
              </h2>
            </div>

            {/* Timeframe Capsule: 7D, 30D, 90D, 1Y */}
            <div className="flex items-center p-1 rounded-full bg-[#181528] border border-white/10 text-xs shadow-inner">
              {(['7D', '30D', '90D', '1Y'] as Timeframe[]).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setSelectedTimeframe(tf)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    selectedTimeframe === tf
                      ? 'bg-gradient-to-r from-[#7c3aed] to-[#9333ea] text-white shadow-md shadow-purple-500/30'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          {/* Legend Row (Directly below header - matching dc4be9b9.jpg) */}
          <div className="flex items-center justify-center gap-5 sm:gap-7 pt-1 text-xs text-neutral-200">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#be32ff] shadow-[0_0_6px_#be32ff]" />
              <span className="text-neutral-300">Followers</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#f43f5e] shadow-[0_0_6px_#f43f5e]" />
              <span className="text-neutral-300">Reach</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00d2ff] shadow-[0_0_6px_#00d2ff]" />
              <span className="text-neutral-300">Engagement Rate</span>
            </span>
          </div>

          {/* Glowing SVG Multi-Line Chart (Exact Replica of dc4be9b9.jpg) */}
          <div className="w-full pt-1">
            <svg className="w-full h-56 sm:h-64 overflow-visible" viewBox="0 0 650 250" preserveAspectRatio="none">
              <defs>
                {/* Purple Area Gradient for Followers */}
                <linearGradient id="analyticsPurpleArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#be32ff" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#be32ff" stopOpacity="0.0" />
                </linearGradient>
                {/* Pink Area Gradient for Reach */}
                <linearGradient id="analyticsPinkArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Horizontal Grid Lines (Solid Faint Lines matching dc4be9b9.jpg) */}
              <line x1="50" y1="45" x2="635" y2="45" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
              <line x1="50" y1="85" x2="635" y2="85" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
              <line x1="50" y1="125" x2="635" y2="125" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
              <line x1="50" y1="165" x2="635" y2="165" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
              <line x1="50" y1="205" x2="635" y2="205" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />

              {/* Vertical Grid Lines at dates (matching dc4be9b9.jpg) */}
              <line x1="205" y1="45" x2="205" y2="205" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
              <line x1="345" y1="45" x2="345" y2="205" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
              <line x1="485" y1="45" x2="485" y2="205" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
              <line x1="625" y1="45" x2="625" y2="205" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />

              {/* Y-axis Labels on Left */}
              <text x="42" y="49" textAnchor="end" fill="rgba(255,255,255,0.45)" fontSize="11" fontFamily="sans-serif">20K</text>
              <text x="42" y="89" textAnchor="end" fill="rgba(255,255,255,0.45)" fontSize="11" fontFamily="sans-serif">15K</text>
              <text x="42" y="129" textAnchor="end" fill="rgba(255,255,255,0.45)" fontSize="11" fontFamily="sans-serif">10K</text>
              <text x="42" y="169" textAnchor="end" fill="rgba(255,255,255,0.45)" fontSize="11" fontFamily="sans-serif">5K</text>
              <text x="42" y="209" textAnchor="end" fill="rgba(255,255,255,0.45)" fontSize="11" fontFamily="sans-serif">0K</text>

              {/* Area Fills */}
              {/* Followers Area */}
              <path
                d="M 65,153 C 110,135 160,121 205,117 C 250,113 300,97 345,93 C 395,89 445,71 485,65 C 525,59 575,75 625,53 L 625,205 L 65,205 Z"
                fill="url(#analyticsPurpleArea)"
                style={{ animation: 'areaBreatheAnalytics 3.5s ease-in-out infinite' }}
              />
              {/* Reach Area */}
              <path
                d="M 65,183 C 110,171 160,155 205,149 C 250,143 300,141 345,137 C 395,133 445,105 485,97 C 525,89 575,105 625,93 L 625,205 L 65,205 Z"
                fill="url(#analyticsPinkArea)"
                className="opacity-70"
              />

              {/* ================= Line 1: Followers (Purple) ================= */}
              {/* Glow Blur Layer */}
              <path
                d="M 65,153 C 110,135 160,121 205,117 C 250,113 300,97 345,93 C 395,89 445,71 485,65 C 525,59 575,75 625,53"
                fill="none"
                stroke="#be32ff"
                strokeWidth="6"
                strokeLinecap="round"
                className="opacity-40 blur-[3px]"
              />
              {/* Solid Line */}
              <path
                d="M 65,153 C 110,135 160,121 205,117 C 250,113 300,97 345,93 C 395,89 445,71 485,65 C 525,59 575,75 625,53"
                fill="none"
                stroke="#be32ff"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              {/* Running Neon Electric Laser Pulse */}
              <path
                d="M 65,153 C 110,135 160,121 205,117 C 250,113 300,97 345,93 C 395,89 445,71 485,65 C 525,59 575,75 625,53"
                fill="none"
                stroke="#ffffff"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeDasharray="45 580"
                style={{
                  animation: 'chartLaserStream 2.8s linear infinite',
                  filter: 'drop-shadow(0 0 7px #be32ff)'
                }}
              />

              {/* ================= Line 2: Reach (Pink) ================= */}
              {/* Glow Blur Layer */}
              <path
                d="M 65,183 C 110,171 160,155 205,149 C 250,143 300,141 345,137 C 395,133 445,105 485,97 C 525,89 575,105 625,93"
                fill="none"
                stroke="#f43f5e"
                strokeWidth="5"
                strokeLinecap="round"
                className="opacity-40 blur-[3px]"
              />
              {/* Solid Line */}
              <path
                d="M 65,183 C 110,171 160,155 205,149 C 250,143 300,141 345,137 C 395,133 445,105 485,97 C 525,89 575,105 625,93"
                fill="none"
                stroke="#f43f5e"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Running Neon Electric Laser Pulse */}
              <path
                d="M 65,183 C 110,171 160,155 205,149 C 250,143 300,141 345,137 C 395,133 445,105 485,97 C 525,89 575,105 625,93"
                fill="none"
                stroke="#ffffff"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="40 580"
                style={{
                  animation: 'chartLaserStream 3.2s linear infinite',
                  animationDelay: '0.6s',
                  filter: 'drop-shadow(0 0 7px #f43f5e)'
                }}
              />

              {/* ================= Line 3: Engagement Rate (Cyan) ================= */}
              {/* Glow Blur Layer */}
              <path
                d="M 65,198 C 105,192 145,188 175,177 C 190,171 200,167 210,169 C 235,177 265,181 295,173 C 320,165 335,159 355,163 C 385,175 415,175 445,161 C 465,151 475,145 495,147 C 525,157 555,155 585,143 C 605,137 615,135 625,135"
                fill="none"
                stroke="#00d2ff"
                strokeWidth="4"
                strokeLinecap="round"
                className="opacity-40 blur-[3px]"
              />
              {/* Solid Line */}
              <path
                d="M 65,198 C 105,192 145,188 175,177 C 190,171 200,167 210,169 C 235,177 265,181 295,173 C 320,165 335,159 355,163 C 385,175 415,175 445,161 C 465,151 475,145 495,147 C 525,157 555,155 585,143 C 605,137 615,135 625,135"
                fill="none"
                stroke="#00d2ff"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Running Neon Electric Laser Pulse */}
              <path
                d="M 65,198 C 105,192 145,188 175,177 C 190,171 200,167 210,169 C 235,177 265,181 295,173 C 320,165 335,159 355,163 C 385,175 415,175 445,161 C 465,151 475,145 495,147 C 525,157 555,155 585,143 C 605,137 615,135 625,135"
                fill="none"
                stroke="#ffffff"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="35 580"
                style={{
                  animation: 'chartLaserStream 2.6s linear infinite',
                  animationDelay: '1.2s',
                  filter: 'drop-shadow(0 0 6px #00d2ff)'
                }}
              />

              {/* Intermediate Data Point Dots matching dc4be9b9.jpg */}
              {/* Oct 7 */}
              <circle cx="205" cy="117" r="3.5" fill="#be32ff" stroke="#ffffff" strokeWidth="0.8" />
              <circle cx="205" cy="149" r="3.5" fill="#f43f5e" stroke="#ffffff" strokeWidth="0.8" />
              
              {/* Oct 14 */}
              <circle cx="345" cy="137" r="3.5" fill="#f43f5e" stroke="#ffffff" strokeWidth="0.8" />

              {/* Oct 21 */}
              <circle cx="485" cy="65" r="3.5" fill="#be32ff" stroke="#ffffff" strokeWidth="0.8" />
              <circle cx="485" cy="97" r="3.5" fill="#f43f5e" stroke="#ffffff" strokeWidth="0.8" />
              <circle cx="485" cy="145" r="3" fill="#00d2ff" stroke="#ffffff" strokeWidth="0.8" />

              {/* ================= Oct 30 Active Endpoints with Radar Rings ================= */}
              {/* Followers Endpoint (Purple) */}
              <circle cx="625" cy="53" r="6" fill="none" stroke="#be32ff" strokeWidth="2.5">
                <animate attributeName="r" values="6;22" dur="2.2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0" dur="2.2s" repeatCount="indefinite" />
              </circle>
              <circle cx="625" cy="53" r="6" fill="none" stroke="#ffffff" strokeWidth="1.5">
                <animate attributeName="r" values="6;22" dur="2.2s" begin="0.7s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.8;0" dur="2.2s" begin="0.7s" repeatCount="indefinite" />
              </circle>
              <circle cx="625" cy="53" r="6.5" fill="#be32ff" stroke="#ffffff" strokeWidth="2.5" className="filter drop-shadow-[0_0_10px_#be32ff]" />

              {/* Reach Endpoint (Pink) */}
              <circle cx="625" cy="93" r="5.5" fill="none" stroke="#f43f5e" strokeWidth="2">
                <animate attributeName="r" values="5.5;18" dur="2.5s" begin="0.4s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.85;0" dur="2.5s" begin="0.4s" repeatCount="indefinite" />
              </circle>
              <circle cx="625" cy="93" r="6" fill="#f43f5e" stroke="#ffffff" strokeWidth="2" className="filter drop-shadow-[0_0_8px_#f43f5e]" />

              {/* Engagement Rate Endpoint (Cyan) */}
              <circle cx="625" cy="135" r="5.5" fill="none" stroke="#00d2ff" strokeWidth="2">
                <animate attributeName="r" values="5.5;16" dur="2.7s" begin="0.8s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.85;0" dur="2.7s" begin="0.8s" repeatCount="indefinite" />
              </circle>
              <circle cx="625" cy="135" r="6" fill="#00d2ff" stroke="#ffffff" strokeWidth="2" className="filter drop-shadow-[0_0_8px_#00d2ff]" />

              {/* X-axis Labels */}
              <text x="65" y="228" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="11" fontFamily="sans-serif">Oct 1</text>
              <text x="205" y="228" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="11" fontFamily="sans-serif">Oct 7</text>
              <text x="345" y="228" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="11" fontFamily="sans-serif">Oct 14</text>
              <text x="485" y="228" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="11" fontFamily="sans-serif">Oct 21</text>
              <text x="625" y="228" textAnchor="middle" fill="rgba(255,255,255,0.9)" fontSize="11" fontWeight="500" fontFamily="sans-serif">Oct 30</text>
            </svg>
          </div>
        </div>

        {/* Right Column (4 cols): Top Performing Content Card */}
        <div className="lg:col-span-4 p-5 sm:p-6 rounded-2xl bg-[#0e0f19] border border-white/10 shadow-xl space-y-4 flex flex-col justify-between">
          
          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <h2 className="text-sm sm:text-base font-medium text-white">
                  Top Performing Content
                </h2>
              </div>
              <Link
                href="/influencer/content"
                className="text-xs font-medium text-[#be32ff] hover:text-[#d87aff] flex items-center gap-1 transition-colors"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Split Content: Video Thumbnail + Metrics Details */}
            <div className="flex items-start gap-3.5">
              
              {/* Creator Festive Look Thumbnail */}
              <div className="relative w-28 sm:w-32 aspect-[4/5] rounded-2xl overflow-hidden bg-black/40 shrink-0 border border-white/10 shadow-lg group cursor-pointer">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80"
                  alt="Diwali Special Look"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />

                {/* Centered Play Button */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-9 h-9 rounded-full bg-white/25 backdrop-blur-md flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
                    <Play className="w-4 h-4 fill-white ml-0.5" />
                  </div>
                </div>

                {/* Bottom View Count Badge */}
                <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-[10px] font-medium text-white flex items-center gap-1">
                  <Eye className="w-3 h-3 text-neutral-300" />
                  <span>125K</span>
                </span>
              </div>

              {/* Right Post Stats */}
              <div className="min-w-0 space-y-2 flex-1">
                <div>
                  <h3 className="text-sm font-medium text-white truncate">
                    Diwali Special Look ✨
                  </h3>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-medium border border-emerald-500/30">
                    +32.5% Reach
                  </span>
                </div>

                {/* Likes, Comments, Shares */}
                <div className="flex items-center gap-2.5 text-xs text-neutral-300 pt-1">
                  <span className="flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
                    <span>12.5K</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageCircle className="w-3.5 h-3.5 text-[#38bdf8]" />
                    <span>542</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Send className="w-3.5 h-3.5 text-purple-400" />
                    <span>1.2K</span>
                  </span>
                </div>

                <p className="text-[10px] text-neutral-400 pt-1">
                  Published • 2 days ago
                </p>
              </div>

            </div>
          </div>

          {/* View Details Button */}
          <Link
            href="/influencer/content"
            className="w-full py-2 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-purple-500/30 text-xs font-medium text-white text-center flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#be32ff]" />
          </Link>

        </div>

      </div>

      {/* ========================================================
          BOTTOM ROW (3 Columns: Audience Insights | Growth Summary | Recent Activities)
         ======================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
        
        {/* Card 1 (4 cols): Audience Insights (Donut Chart) */}
        <div className="lg:col-span-4 p-5 sm:p-6 rounded-2xl bg-[#0e0f19] border border-white/10 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#be32ff]" />
              <h2 className="text-sm font-medium text-white">Audience Insights</h2>
            </div>
            <button type="button" className="text-xs font-medium text-[#be32ff] hover:text-[#d87aff] flex items-center gap-1 transition-colors">
              <span>View Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 pt-1">
            {/* SVG Donut Chart */}
            <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                {/* Background Track */}
                <circle cx="50" cy="50" r="38" stroke="rgba(255,255,255,0.06)" strokeWidth="12" fill="none" />
                {/* Male Segment (Cyan 32%) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  stroke="#00d2ff"
                  strokeWidth="12"
                  strokeDasharray="76.5 162"
                  strokeDashoffset="-162.5"
                  fill="none"
                  strokeLinecap="round"
                />
                {/* Female Segment (Pink 68%) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  stroke="#f0449b"
                  strokeWidth="12"
                  strokeDasharray="162.5 76.5"
                  strokeDashoffset="0"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
              {/* Donut Center Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-base font-medium text-white leading-tight">68%</span>
                <span className="text-[10px] text-neutral-400">Female</span>
              </div>
            </div>

            {/* Legend Stats Table */}
            <div className="space-y-2 flex-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-neutral-300">
                  <span className="w-2 h-2 rounded-full bg-[#f0449b]" />
                  <span>Female</span>
                </span>
                <span className="font-medium text-white">68%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-neutral-300">
                  <span className="w-2 h-2 rounded-full bg-[#00d2ff]" />
                  <span>Male</span>
                </span>
                <span className="font-medium text-white">32%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-neutral-300">
                  <span className="w-2 h-2 rounded-full bg-[#be32ff]" />
                  <span>Others</span>
                </span>
                <span className="font-medium text-white">0%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Card 2 (4 cols): Growth Summary */}
        <div className="lg:col-span-4 p-5 sm:p-6 rounded-2xl bg-[#0e0f19] border border-white/10 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-white/5">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#f0449b]" />
              <h2 className="text-sm font-medium text-white">Growth Summary</h2>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
            {/* Followers Growth */}
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 text-center space-y-1">
              <div className="w-7 h-7 mx-auto rounded-lg bg-purple-500/10 text-[#be32ff] flex items-center justify-center">
                <Users className="w-3.5 h-3.5" />
              </div>
              <p className="text-xs font-medium text-white">+12.5%</p>
              <p className="text-[10px] text-neutral-400">Followers</p>
            </div>

            {/* Reach Growth */}
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 text-center space-y-1">
              <div className="w-7 h-7 mx-auto rounded-lg bg-pink-500/10 text-pink-400 flex items-center justify-center">
                <Heart className="w-3.5 h-3.5" />
              </div>
              <p className="text-xs font-medium text-white">+18.3%</p>
              <p className="text-[10px] text-neutral-400">Reach</p>
            </div>

            {/* Video Views Growth */}
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 text-center space-y-1">
              <div className="w-7 h-7 mx-auto rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                <Play className="w-3.5 h-3.5 fill-cyan-400" />
              </div>
              <p className="text-xs font-medium text-white">+20.1%</p>
              <p className="text-[10px] text-neutral-400">Video Views</p>
            </div>

            {/* Engagement Growth */}
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 text-center space-y-1">
              <div className="w-7 h-7 mx-auto rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Share2 className="w-3.5 h-3.5" />
              </div>
              <p className="text-xs font-medium text-white">+15.7%</p>
              <p className="text-[10px] text-neutral-400">Engagement</p>
            </div>
          </div>
        </div>

        {/* Card 3 (4 cols): Recent Activities */}
        <div className="lg:col-span-4 p-5 sm:p-6 rounded-2xl bg-[#0e0f19] border border-white/10 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-pink-400" />
              <h2 className="text-sm font-medium text-white">Recent Activities</h2>
            </div>
            <button type="button" className="text-xs font-medium text-[#be32ff] hover:text-[#d87aff] flex items-center gap-1 transition-colors">
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3 pt-1 relative">
            {/* Timeline line */}
            <div className="absolute top-2 bottom-2 left-2 w-[1.5px] bg-purple-500/30" />

            {recentActivities.map((act) => (
              <div key={act.id} className="flex items-center justify-between pl-6 relative text-xs">
                {/* Purple glowing beacon dot */}
                <div className="absolute left-1 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#be32ff] border-2 border-[#0e0f19] shadow-sm shadow-purple-500/50" />
                <span className="text-neutral-200 truncate pr-2">{act.text}</span>
                <span className="text-[10px] text-neutral-400 shrink-0">{act.time}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
