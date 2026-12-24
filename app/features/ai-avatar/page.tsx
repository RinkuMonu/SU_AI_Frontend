'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import {
  Play,
  Pause,
  Languages,
  Video,
  UserPlus,
  Sparkles,
  MoveRight,
  Volume2,
  VolumeX,
  Globe,
} from 'lucide-react';
import { FeatureExpansionSections } from '@/components/FeatureExpansionSections';
import { FeatureShowcaseSection } from '@/components/FeatureShowcaseSection';

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const WORKFLOW_ACTORS = [
  {
    id: 'vikram',
    name: 'Vikram Mehta',
    image: '/images/raw-selfie-man.jpg',
    alt: 'Vikram AI Actor',
    script:
      '“Namaste! Looking to double your festive store sales? DhandaGrow creates your reels & ads in seconds...”',
  },
  {
    id: 'sejal',
    name: 'Sejal Kapoor',
    image: '/images/creator-sejal-avatar.jpg',
    alt: 'Sejal AI Actor',
    script:
      '“Namaste! Are you looking to grow your business online? DhandaGrow can help you...”',
  },
  {
    id: 'ananya',
    name: 'Ananya Verma',
    image: '/images/raw-selfie-woman.jpg',
    alt: 'Ananya AI Actor',
    script:
      '“Hi creators! Launch studio-quality product explainers in Hindi, Tamil & English with 1 click...”',
  },
] as const;

export default function AIAvatarPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30);
  const [isSeeking, setIsSeeking] = useState(false);
  const [selectedActorIndex, setSelectedActorIndex] = useState(1);

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      try {
        await video.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const video = videoRef.current;
    const nextMuted = !isMuted;
    if (video) {
      video.muted = nextMuted;
    }
    setIsMuted(nextMuted);
  };

  const seekAtClientX = (clientX: number) => {
    const bar = progressBarRef.current;
    const video = videoRef.current;
    if (!bar || !video || !duration) return;
    const rect = bar.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
    const targetTime = ratio * duration;
    video.currentTime = targetTime;
    setCurrentTime(targetTime);
  };

  const progressPercent = duration > 0 ? Math.min((currentTime / duration) * 100, 100) : 0;

  const selectedActor = WORKFLOW_ACTORS[selectedActorIndex] ?? WORKFLOW_ACTORS[1];

  return (
    <main className="min-h-screen overflow-x-clip bg-slate-50 dark:bg-background selection:bg-blue-200 selection:text-blue-900 font-sans">
      <Navbar />

      {/* Hero Section (Video Studio Vibe) */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="pt-20 sm:pt-24 lg:pt-24 pb-8 sm:pb-10 lg:pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col-reverse lg:flex-row items-center gap-8 lg:gap-10"
      >
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="w-full lg:w-1/2 flex flex-col items-start text-left relative z-10 min-w-0"
        >
          <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-blue-100/50 dark:bg-blue-500/20 border border-blue-200 dark:border-blue-400/30 mb-4 max-w-full">
            <Video className="w-4 h-4 text-blue-600 dark:text-blue-300 shrink-0" />
            <span className="text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-200 tracking-wide">
              AI Spokesperson Studio
            </span>
          </div>

          <h1 className="text-[28px] min-[375px]:text-3xl sm:text-4xl lg:text-[42px] xl:text-[46px] font-bold text-slate-900 dark:text-white mb-3.5 tracking-tight leading-[1.1]">
            Your Brand&apos;s <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
              New Face.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-200 leading-relaxed max-w-lg font-medium mb-5">
            Create professional presenter videos in minutes. Just type your script, choose an AI actor (or clone yourself!), and let our engine generate a studio-quality video with perfect lip-sync.
          </p>

          {/* Feature Value Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-6 w-full max-w-xl">
            {[
              { label: 'Studio-Grade AI Lip-Sync', icon: Sparkles, bg: 'bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-300' },
              { label: '12+ Indian & Regional Voices', icon: Languages, bg: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300' },
              { label: 'Custom Founder Face Clone', icon: UserPlus, bg: 'bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300' },
              { label: '4K Presenter Video Export', icon: Video, bg: 'bg-cyan-100 text-cyan-600 dark:bg-cyan-500/20 dark:text-cyan-300' },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.08 + idx * 0.08 }}
                whileHover={{ y: -4, scale: 1.02 }}
                className="flex items-center gap-2.5 px-3 py-2 rounded-full bg-white/95 dark:bg-white/[0.04] border border-blue-200/70 dark:border-white/10 shadow-xs hover:border-blue-300 hover:shadow-md transition-all min-w-0"
              >
                  <div className={`w-6 h-6 rounded-full ${item.bg} flex items-center justify-center shrink-0`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[11px] sm:text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap truncate">
                    {item.label}
                  </span>
                </motion.div>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-nowrap items-stretch sm:items-center gap-3 w-full sm:w-auto max-w-full">
            <Link
              href="/download"
              className="w-full sm:w-auto h-auto min-h-12 sm:h-13 py-3 sm:py-0 px-5 sm:px-6 lg:px-5 xl:px-7 text-sm sm:text-base rounded-xl sm:rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/50 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 inline-flex items-center justify-center gap-2 whitespace-normal sm:whitespace-nowrap cursor-pointer group shrink-0"
            >
              <span>Create First Video</span>
              <Play className="w-4 h-4 fill-current shrink-0 group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
            <Link
              href="/features/ai-reel-maker"
              className="w-full sm:w-auto h-auto min-h-12 sm:h-13 py-3 sm:py-0 px-5 sm:px-6 lg:px-5 xl:px-7 text-sm sm:text-base font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-blue-50/70 hover:text-blue-700 hover:border-blue-300 rounded-xl sm:rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 inline-flex items-center justify-center gap-2 whitespace-normal sm:whitespace-nowrap cursor-pointer text-center group shrink-0"
            >
              <span>View Reels Example</span>
              <MoveRight className="w-4 h-4 text-slate-500 group-hover:text-blue-600 group-hover:translate-x-1 transition-all duration-300 shrink-0" />
            </Link>
          </div>
        </motion.div>

        {/* Interactive Video Player (Enhanced Animated Studio UI) */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="w-full lg:w-1/2 relative min-w-0"
        >
          {/* Breathing Ambient Blue-Indigo Glow */}
          <motion.div
            animate={{ scale: [1, 1.05, 1], opacity: [0.45, 0.75, 0.45] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -inset-4 bg-gradient-to-tr from-blue-500/25 via-indigo-500/20 to-cyan-400/20 blur-2xl rounded-[40px] z-0 pointer-events-none"
          />

          <motion.div
            animate={{ y: [-4, 4, -4] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="relative z-10 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-xl rounded-[24px] sm:rounded-[30px] p-2.5 sm:p-3.5 shadow-[0_25px_70px_-15px_rgba(37,99,235,0.28)] border border-blue-200/70 dark:border-blue-400/20"
          >
            {/* Studio Window Header */}
            <div className="flex items-center justify-between gap-2 px-2 pb-2.5 mb-2 border-b border-slate-100 dark:border-white/10">
              <div className="flex items-center gap-2 min-w-0">
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400/90" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400/90" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/90" />
                </div>
                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 truncate ml-1">
                  AI Spokesperson Studio
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-500/15 border border-blue-200/70 dark:border-blue-400/30 text-[10px] font-bold text-blue-700 dark:text-blue-300">
                  <span className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-emerald-500 animate-ping' : 'bg-blue-500 animate-pulse'}`} />
                  {isPlaying ? 'Playing 4K' : 'Studio Ready'}
                </span>
              </div>
            </div>

            <div
              onClick={togglePlay}
              className="relative aspect-video rounded-2xl sm:rounded-[22px] overflow-hidden bg-slate-900 group cursor-pointer ring-1 ring-slate-900/10 dark:ring-white/10"
            >
              <video
                ref={videoRef}
                src="/videos/dhandagrow-demo.mp4"
                poster="/images/ai-avatar-hero-poster.jpg"
                playsInline
                preload="metadata"
                muted={isMuted}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onLoadedMetadata={(e) => {
                  const vidDuration = e.currentTarget.duration;
                  if (Number.isFinite(vidDuration) && vidDuration > 0) {
                    setDuration(vidDuration);
                  }
                }}
                onDurationChange={(e) => {
                  const vidDuration = e.currentTarget.duration;
                  if (Number.isFinite(vidDuration) && vidDuration > 0) {
                    setDuration(vidDuration);
                  }
                }}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onEnded={() => setIsPlaying(false)}
                className={`w-full h-full transition-transform duration-700 ${
                  isPlaying || currentTime > 0
                    ? 'object-contain bg-slate-950'
                    : 'object-cover object-center group-hover:scale-[1.02]'
                }`}
              />

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-slate-950/15" />

              {/* Brand Logo Watermark (Responsive across mobile, tablet & desktop) */}
              <div className="pointer-events-none absolute top-2 right-2 sm:top-3.5 sm:right-3.5 z-10 inline-flex items-center rounded-lg sm:rounded-xl bg-white/95 backdrop-blur-md px-2 py-1 sm:px-2.5 sm:py-1.5 shadow-md border border-white/80">
                <Image
                  src="/images/logo-horizontal-light.png"
                  alt="DhandaGrow AI"
                  width={139}
                  height={32}
                  className="h-3.5 sm:h-4 md:h-5 w-auto object-contain"
                />
              </div>

              {/* Play / Pause Button Overlay (lifted above lower-thirds on mobile to prevent overlap) */}
              <div
                className={`absolute inset-0 flex items-center justify-center pb-12 sm:pb-0 transition-opacity duration-300 ${
                  isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'
                }`}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePlay();
                  }}
                  aria-label={isPlaying ? 'Pause AI Avatar video' : 'Play AI Avatar video'}
                  className="relative w-11 h-11 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-blue-600/80 hover:bg-blue-600 backdrop-blur-md rounded-full flex items-center justify-center border border-white/50 shadow-[0_0_40px_rgba(37,99,235,0.55)] hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  {!isPlaying && (
                    <span className="absolute inset-0 rounded-full bg-blue-400/50 animate-ping pointer-events-none" />
                  )}
                  {isPlaying ? (
                    <Pause className="w-5 h-5 sm:w-7 sm:h-7 md:w-8 md:h-8 text-white fill-white" />
                  ) : (
                    <Play className="w-5 h-5 sm:w-7 sm:h-7 md:w-8 md:h-8 text-white fill-white ml-0.5 sm:ml-1" />
                  )}
                </button>
              </div>

              {/* Lower Thirds UI */}
              <div className="absolute bottom-2 left-2 right-2 sm:bottom-4 sm:left-4 sm:right-4 flex items-end justify-between gap-2 pointer-events-none">
                <div className="bg-white/95 backdrop-blur px-2.5 py-1.5 sm:px-4 sm:py-2.5 rounded-xl sm:rounded-2xl shadow-lg min-w-0">
                  <p className="text-[11px] sm:text-sm font-bold text-slate-900 leading-tight truncate">
                    &ldquo;Welcome to DhandaGrow!&rdquo;
                  </p>
                  <div className="flex items-center gap-1.5 sm:gap-2 mt-1 sm:mt-1.5">
                    <div className="flex gap-0.5 sm:gap-1">
                      {[...Array(5)].map((_, i) => (
                        <div
                          key={i}
                          className={`w-0.5 sm:w-1 h-2 sm:h-3 bg-blue-600 rounded-full ${
                            isPlaying ? 'animate-pulse' : 'opacity-60'
                          }`}
                          style={isPlaying ? { animationDelay: `${i * 0.1}s` } : undefined}
                        />
                      ))}
                    </div>
                    <span className="text-[9px] sm:text-xs font-semibold text-slate-500 uppercase">
                      Hindi (India)
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                  className="pointer-events-auto w-8 h-8 sm:w-10 sm:h-10 bg-black/55 hover:bg-blue-600 backdrop-blur rounded-full flex items-center justify-center border border-white/25 hover:border-white/50 hover:scale-105 active:scale-95 transition-all duration-200 shrink-0 cursor-pointer"
                >
                  {isMuted ? (
                    <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                  )}
                </button>
              </div>
            </div>

            {/* Interactive Timeline Controls (40px touch hit target around 8px track) */}
            <div className="flex items-center gap-2.5 sm:gap-3 px-2 sm:px-4 pt-2 pb-1 sm:pt-2.5 sm:pb-1.5">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause video' : 'Play video'}
                className="w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-blue-100 dark:hover:bg-blue-500/20 text-slate-700 dark:text-white hover:text-blue-600 dark:hover:text-blue-300 flex items-center justify-center shrink-0 transition-colors duration-200 cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                )}
              </button>
              <div
                ref={progressBarRef}
                role="slider"
                tabIndex={0}
                aria-label="Video timeline"
                aria-valuemin={0}
                aria-valuemax={Math.round(duration)}
                aria-valuenow={Math.round(currentTime)}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setIsSeeking(true);
                  seekAtClientX(e.clientX);
                }}
                onPointerMove={(e) => {
                  if (isSeeking) {
                    seekAtClientX(e.clientX);
                  }
                }}
                onPointerUp={() => setIsSeeking(false)}
                onPointerCancel={() => setIsSeeking(false)}
                onKeyDown={(e) => {
                  const video = videoRef.current;
                  if (!video) return;
                  if (e.key === 'ArrowRight') {
                    const next = Math.min(video.currentTime + 5, duration);
                    video.currentTime = next;
                    setCurrentTime(next);
                  } else if (e.key === 'ArrowLeft') {
                    const prev = Math.max(video.currentTime - 5, 0);
                    video.currentTime = prev;
                    setCurrentTime(prev);
                  }
                }}
                className="relative flex-1 h-10 flex items-center cursor-pointer group/bar touch-none"
              >
                <div className="w-full h-2 bg-slate-100 group-hover/bar:bg-slate-200/80 rounded-full transition-colors relative flex items-center">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full relative transition-[width] duration-100"
                    style={{ width: `${progressPercent}%` }}
                  >
                    <span className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3.5 h-3.5 rounded-full bg-blue-600 border-2 border-white shadow opacity-100 sm:opacity-0 sm:group-hover/bar:opacity-100 transition-opacity" />
                  </div>
                </div>
              </div>
              <span className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-300 font-mono tabular-nums shrink-0">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            {/* Bottom Studio Metadata Strip */}
            <div className="mt-1.5 pt-2 px-2 border-t border-slate-100 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <UserPlus className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                Presenter: <strong className="text-slate-800 dark:text-white">Vikram Mehta</strong>
              </span>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 font-bold">
                  Hindi / Hinglish
                </span>
                <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 font-bold">
                  4K Export
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.section>

      {/* Floating UI Elements Grid */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-12 sm:py-16 bg-white border-t border-slate-100"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-center mb-8 sm:mb-10"
          >
            <h2 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl lg:text-[40px] font-bold text-slate-900 tracking-tight mb-3 sm:mb-4 leading-tight">
              Everything in one studio.
            </h2>
            <p className="text-slate-500 text-sm sm:text-base max-w-2xl mx-auto">
              Replace expensive equipment, actors, and editors with a simple text box.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8">
            {/* Feature Box 1 */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.45, delay: 0, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -8, scale: 1.02, rotateX: 3, rotateY: -3 }}
              style={{ transformPerspective: 1000 }}
              className="group relative overflow-hidden bg-slate-50 hover:bg-white rounded-3xl sm:rounded-[32px] p-6 sm:p-8 border border-slate-200/80 hover:border-blue-300 flex flex-col h-full shadow-sm hover:shadow-[0_20px_45px_-10px_rgba(59,130,246,0.25)] transition-all duration-300 ease-out cursor-pointer"
            >
              <div className="pointer-events-none absolute inset-0 rounded-3xl sm:rounded-[32px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 ring-2 ring-inset ring-blue-400/50" />
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-blue-400 via-sky-500 to-indigo-500 opacity-75 group-hover:opacity-100 transition-opacity duration-300 overflow-hidden">
                <motion.div
                  animate={{ x: ['-100%', '200%'] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', repeatDelay: 0.6 }}
                  className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/90 to-transparent"
                />
              </div>
              <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full blur-3xl bg-blue-400/20 opacity-30 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none" />
              <div className="relative z-10 flex flex-col flex-1">
                <div className="flex items-start justify-between gap-3 mb-5 sm:mb-6">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center group-hover:scale-110 group-hover:-rotate-3 group-hover:bg-blue-50 group-hover:border-blue-200 group-hover:shadow-md transition-all duration-300 ease-out">
                    <Globe className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500 group-hover:text-blue-600 transition-colors duration-300" />
                  </div>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200">
                    100+ Actors
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2 sm:mb-3 group-hover:text-blue-600 transition-colors duration-300">
                  100+ Diverse Avatars
                </h3>
                <p className="text-[13px] sm:text-sm text-slate-600 leading-relaxed flex-1">
                  Choose from a vast library of professional AI actors of different ages, ethnicities, and professional attire. Perfect for training videos, sales pitches, or social media.
                </p>
              </div>
            </motion.div>

            {/* Feature Box 2 */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -8, scale: 1.02, rotateX: 3, rotateY: -3 }}
              style={{ transformPerspective: 1000 }}
              className="group relative overflow-hidden bg-slate-50 hover:bg-white rounded-3xl sm:rounded-[32px] p-6 sm:p-8 border border-slate-200/80 hover:border-indigo-300 flex flex-col h-full shadow-sm hover:shadow-[0_20px_45px_-10px_rgba(99,102,241,0.25)] transition-all duration-300 ease-out cursor-pointer"
            >
              <div className="pointer-events-none absolute inset-0 rounded-3xl sm:rounded-[32px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 ring-2 ring-inset ring-indigo-400/50" />
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-indigo-400 via-violet-500 to-purple-500 opacity-75 group-hover:opacity-100 transition-opacity duration-300 overflow-hidden">
                <motion.div
                  animate={{ x: ['-100%', '200%'] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: 0.4, repeatDelay: 0.6 }}
                  className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/90 to-transparent"
                />
              </div>
              <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full blur-3xl bg-indigo-400/20 opacity-30 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none" />
              <div className="relative z-10 flex flex-col flex-1">
                <div className="flex items-start justify-between gap-3 mb-5 sm:mb-6">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center group-hover:scale-110 group-hover:-rotate-3 group-hover:bg-indigo-50 group-hover:border-indigo-200 group-hover:shadow-md transition-all duration-300 ease-out">
                    <UserPlus className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-500 group-hover:text-indigo-600 transition-colors duration-300" />
                  </div>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
                    Digital Twin
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2 sm:mb-3 group-hover:text-indigo-600 transition-colors duration-300">
                  Clone Yourself
                </h3>
                <p className="text-[13px] sm:text-sm text-slate-600 leading-relaxed flex-1">
                  Upload a 2-minute video of yourself speaking, and our AI will create your exact digital twin. Type a script anytime, and your clone will say it with your voice and gestures.
                </p>
              </div>
            </motion.div>

            {/* Feature Box 3 */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.45, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -8, scale: 1.02, rotateX: 3, rotateY: -3 }}
              style={{ transformPerspective: 1000 }}
              className="group relative overflow-hidden bg-slate-50 hover:bg-white rounded-3xl sm:rounded-[32px] p-6 sm:p-8 border border-slate-200/80 hover:border-cyan-300 flex flex-col h-full shadow-sm hover:shadow-[0_20px_45px_-10px_rgba(6,182,212,0.25)] transition-all duration-300 ease-out cursor-pointer md:col-span-2 lg:col-span-1"
            >
              <div className="pointer-events-none absolute inset-0 rounded-3xl sm:rounded-[32px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 ring-2 ring-inset ring-cyan-400/50" />
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-500 opacity-75 group-hover:opacity-100 transition-opacity duration-300 overflow-hidden">
                <motion.div
                  animate={{ x: ['-100%', '200%'] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: 0.8, repeatDelay: 0.6 }}
                  className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/90 to-transparent"
                />
              </div>
              <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full blur-3xl bg-cyan-400/20 opacity-30 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none" />
              <div className="relative z-10 flex flex-col flex-1">
                <div className="flex items-start justify-between gap-3 mb-5 sm:mb-6">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center group-hover:scale-110 group-hover:-rotate-3 group-hover:bg-cyan-50 group-hover:border-cyan-200 group-hover:shadow-md transition-all duration-300 ease-out">
                    <Languages className="w-5 h-5 sm:w-6 sm:h-6 text-cyan-500 group-hover:text-cyan-600 transition-colors duration-300" />
                  </div>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-cyan-50 text-cyan-700 border border-cyan-200">
                    50+ Languages
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2 sm:mb-3 group-hover:text-cyan-600 transition-colors duration-300">
                  Speak 50+ Languages
                </h3>
                <p className="text-[13px] sm:text-sm text-slate-600 leading-relaxed flex-1">
                  Type in English and have your avatar speak perfect Hindi, Marathi, Tamil, or Telugu. Expand your business reach without hiring translators or dubbing artists.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Interactive Workflow Simulation */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-12 sm:py-16 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white overflow-hidden"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-8 sm:mb-10"
        >
          <h2 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl lg:text-[40px] font-bold tracking-tight mb-3 sm:mb-4 leading-tight">
            From script to screen in 3 steps.
          </h2>
          <p className="text-slate-400 text-sm sm:text-base font-light">It literally takes 2 minutes.</p>
        </motion.div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          {/* Step 1 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.45, delay: 0, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -5 }}
            className="flex flex-col md:flex-row items-center gap-5 sm:gap-8 md:gap-10 bg-white dark:bg-slate-800/50 p-5 sm:p-8 rounded-3xl sm:rounded-[32px] border border-slate-700/50 mb-5 sm:mb-8 backdrop-blur-sm transition-shadow hover:shadow-xl"
          >
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xl sm:text-2xl shrink-0">
              1
            </div>
            <div className="flex-1 text-center md:text-left">
              <h3 className="text-lg sm:text-xl font-bold mb-1.5 sm:mb-2">Select your Actor</h3>
              <p className="text-[13px] sm:text-sm text-slate-400">
                Active presenter: <span className="text-blue-300 font-semibold">{selectedActor.name}</span> — tap any actor to preview.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 sm:gap-4 shrink-0">
              {WORKFLOW_ACTORS.map((actor, idx) => {
                const isSelected = idx === selectedActorIndex;
                return (
                  <motion.button
                    key={actor.id}
                    type="button"
                    whileHover={{ scale: 1.08, y: -3 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setSelectedActorIndex(idx)}
                    aria-pressed={isSelected}
                    aria-label={`Select actor ${actor.name}`}
                    className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-slate-700 overflow-hidden transition-colors duration-200 cursor-pointer focus:outline-none ${
                      isSelected
                        ? 'border-2 border-blue-500 ring-4 ring-blue-500/30 scale-105'
                        : 'border-2 border-slate-600 opacity-80 hover:opacity-100 hover:border-slate-400'
                    }`}
                  >
                    <Image
                      src={actor.image}
                      alt={actor.alt}
                      width={64}
                      height={64}
                      className="w-full h-full object-cover"
                    />
                  </motion.button>
                );
              })}
            </div>
          </motion.div>

          {/* Step 2 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -5 }}
            className="flex flex-col md:flex-row items-center gap-5 sm:gap-8 md:gap-10 bg-white dark:bg-slate-800/50 p-5 sm:p-8 rounded-3xl sm:rounded-[32px] border border-slate-700/50 mb-5 sm:mb-8 backdrop-blur-sm transition-shadow hover:shadow-xl"
          >
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xl sm:text-2xl shrink-0">
              2
            </div>
            <div className="flex-1 text-center md:text-left">
              <h3 className="text-lg sm:text-xl font-bold mb-1.5 sm:mb-2">Type your script</h3>
              <p className="text-[13px] sm:text-sm text-slate-400">Or use our AI to write an engaging script for you.</p>
            </div>
            <div className="w-full md:w-80 bg-slate-900 rounded-xl p-3.5 sm:p-4 border border-slate-700 shrink-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedActor.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="text-xs sm:text-sm text-slate-300 font-mono leading-relaxed"
                >
                  {selectedActor.script}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Step 3 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.45, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -5 }}
            className="flex flex-col md:flex-row items-center gap-5 sm:gap-8 md:gap-10 bg-white dark:bg-slate-800/50 p-5 sm:p-8 rounded-3xl sm:rounded-[32px] border border-slate-700/50 backdrop-blur-sm transition-shadow hover:shadow-xl"
          >
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-xl sm:text-2xl shrink-0">
              3
            </div>
            <div className="flex-1 text-center md:text-left">
              <h3 className="text-lg sm:text-xl font-bold mb-1.5 sm:mb-2">Generate Video</h3>
              <p className="text-[13px] sm:text-sm text-slate-400">The AI handles lip-sync, gestures, and rendering instantly.</p>
            </div>
            <Button
              className="w-full md:w-auto h-auto min-h-12 sm:min-h-13 py-3 px-6 sm:px-8 rounded-xl bg-white text-black dark:bg-slate-800 dark:text-white dark:border dark:border-white/20 hover:bg-blue-50 dark:hover:bg-slate-700 hover:shadow-lg hover:shadow-white/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 font-bold text-sm sm:text-base whitespace-normal text-center shrink-0 cursor-pointer group"
              asChild
            >
              <Link href="/download">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 mr-2 shrink-0 text-blue-600 group-hover:rotate-12 transition-transform duration-300" />{' '}
                <span>Generate Now</span>
              </Link>
            </Button>
          </motion.div>
        </div>
      </motion.section>

      {/* CTA Section */}
      <FeatureShowcaseSection feature="ai-avatar" />
      <FeatureExpansionSections feature="ai-avatar" />
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-12 sm:py-16 bg-white relative"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
        >
          <h2 className="text-2xl min-[375px]:text-[26px] sm:text-3xl md:text-4xl lg:text-[40px] font-bold text-slate-900 mb-3 sm:mb-4 tracking-tight leading-tight">
            Stop filming. Start creating.
          </h2>
          <p className="text-slate-500 text-sm sm:text-base max-w-2xl mx-auto mb-6">
            Join modern creators and businesses who use AI Avatars to scale their video production by 100x.
          </p>
          <Button
            size="lg"
            className="h-auto min-h-13 sm:min-h-14 py-3 px-6 sm:px-10 text-sm sm:text-base w-full sm:w-auto max-w-full whitespace-normal text-center rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-xl shadow-blue-500/25 hover:shadow-2xl hover:shadow-blue-500/50 hover:-translate-y-1 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 border-0 cursor-pointer"
            asChild
          >
            <Link href="/download">Get Started for Free</Link>
          </Button>
        </motion.div>
      </motion.section>

      <Footer />
    </main>
  );
}
