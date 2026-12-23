'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { FeatureExpansionSections } from '@/components/FeatureExpansionSections';
import { FeatureShowcaseSection } from '@/components/FeatureShowcaseSection';
import {
  Calendar as CalendarIcon,
  Clock,
  CheckCircle2,
  LayoutGrid,
  CalendarDays,
  Bell,
  ListTodo,
  Plus,
  MoreHorizontal,
  Sparkles,
} from 'lucide-react';

type ViewMode = 'calendar' | 'board';
type TimeRange = 'month' | 'week';

interface CalendarPost {
  day: number;
  title: string;
  time: string;
  status: 'scheduled' | 'optimal' | 'published';
  platform: string;
}

const INITIAL_POSTS: CalendarPost[] = [
  {
    day: 2,
    title: 'Product Launch Carousel',
    time: '10:00 AM',
    status: 'scheduled',
    platform: 'Instagram',
  },
  {
    day: 4,
    title: 'Diwali Mega Sale Announcement Reel',
    time: '6:00 PM (Optimal)',
    status: 'optimal',
    platform: 'Instagram & FB',
  },
  {
    day: 6,
    title: 'Customer Testimonial',
    time: 'Published',
    status: 'published',
    platform: 'LinkedIn',
  },
  {
    day: 9,
    title: 'Festive Bundle Behind-the-Scenes',
    time: '7:30 PM',
    status: 'scheduled',
    platform: 'Instagram',
  },
  {
    day: 12,
    title: 'Weekend Flash Offer Story',
    time: '11:30 AM (Optimal)',
    status: 'optimal',
    platform: 'Facebook',
  },
];

const QUICK_AI_IDEAS = [
  { title: 'AI Festive Offer Poster', time: '5:30 PM (Optimal)', platform: 'Instagram' },
  { title: 'Founder Story & Brand Reel', time: '8:00 PM', platform: 'LinkedIn & IG' },
  { title: 'Customer Review Spotlight', time: '12:00 PM', platform: 'Facebook' },
];

export default function SocialCalendarPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [timeRange, setTimeRange] = useState<TimeRange>('month');
  const [selectedDay, setSelectedDay] = useState<number>(4);
  const [posts, setPosts] = useState<CalendarPost[]>(INITIAL_POSTS);
  const [ideaIndex, setIdeaIndex] = useState<number>(0);

  const visibleDays = timeRange === 'week' ? 7 : 14;

  const handleAddSamplePost = () => {
    const targetDay =
      posts.some((p) => p.day === selectedDay)
        ? Array.from({ length: visibleDays }, (_, idx) => idx + 1).find(
            (d) => !posts.some((p) => p.day === d)
          ) ?? selectedDay
        : selectedDay;

    const template = QUICK_AI_IDEAS[ideaIndex % QUICK_AI_IDEAS.length];
    setIdeaIndex((prev) => prev + 1);
    setPosts((prev) => [
      ...prev.filter((p) => p.day !== targetDay),
      {
        day: targetDay,
        title: template.title,
        time: template.time,
        status: 'optimal',
        platform: template.platform,
      },
    ]);
    setSelectedDay(targetDay);
    setViewMode('calendar');
  };

  return (
    <main className="min-h-screen overflow-x-clip bg-white dark:bg-background text-slate-900 dark:text-white font-sans selection:bg-orange-500/20">
      <Navbar />

      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="pt-24 sm:pt-28 lg:pt-28 pb-10 lg:pb-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center relative"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 dark:bg-orange-500/15 border border-orange-200 dark:border-orange-500/30 mb-5 sm:mb-6 mx-auto shadow-xs">
          <CalendarIcon className="w-4 h-4 text-orange-600 dark:text-orange-400 shrink-0" />
          <span className="text-xs font-bold text-orange-700 dark:text-orange-300 uppercase tracking-wider">Social Media Calendar</span>
        </div>

        <h1 className="text-3xl min-[375px]:text-[32px] sm:text-4xl lg:text-[52px] font-black mb-4 sm:mb-5 tracking-tight text-slate-900 dark:text-white leading-[1.12]">
          Plan a month of content. <br className="hidden sm:inline" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500">In exactly 5 minutes.</span>
        </h1>

        <p className="text-sm sm:text-base md:text-[17px] text-slate-600 dark:text-slate-300 leading-relaxed mb-7 sm:mb-8 font-normal max-w-2xl mx-auto">
          A visual, drag-and-drop calendar powered by AI. It suggests when to post, writes the captions, and auto-publishes to Instagram, Facebook, and LinkedIn.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-6">
          <Button
            size="lg"
            className="w-full sm:w-auto h-12 sm:h-13 px-7 sm:px-8 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white font-bold shadow-lg shadow-orange-500/25 border-0"
            asChild
          >
            <Link href="/download">Start Planning (Free) →</Link>
          </Button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.2 }}
          whileHover={{ y: -4 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300 font-medium"
        >
          <span>Loved by 15,000+ creators &amp; brands</span>
          <span className="text-amber-400 tracking-tighter">★★★★★</span>
          <span className="font-bold text-slate-800 dark:text-white">(4.9/5)</span>
        </motion.div>
      </motion.section>

      {/* Massive Calendar UI Mockup */}
      <motion.section
        id="calendar-preview"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="pb-16 sm:pb-24 px-4 sm:px-6 lg:px-8 max-w-[1400px] mx-auto"
      >
        <motion.div
          animate={{ y: [0, -7, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
          className="w-full bg-white dark:bg-surface rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-white/15 hover:border-orange-400/50 shadow-2xl shadow-slate-200/50 dark:shadow-[0_24px_70px_rgba(249,115,22,0.12)] overflow-hidden flex flex-col transition-all duration-300"
        >
          {/* Calendar Header */}
          <div className="border-b border-slate-100 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 bg-slate-50 dark:bg-white/5">
            <div className="flex flex-wrap items-center justify-between sm:justify-start gap-3 sm:gap-4">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">October 2026</h3>
              <div className="flex items-center gap-1 bg-white dark:bg-white/10 border border-slate-200 dark:border-white/15 rounded-lg p-1 shadow-sm">
                <button
                  type="button"
                  onClick={() => {
                    setTimeRange('month');
                    setViewMode('calendar');
                  }}
                  className={`px-2.5 sm:px-3 py-1 rounded text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    timeRange === 'month' && viewMode === 'calendar'
                      ? 'bg-slate-100 text-slate-900'
                      : 'text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  2 Weeks
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimeRange('week');
                    setViewMode('calendar');
                  }}
                  className={`px-2.5 sm:px-3 py-1 rounded text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    timeRange === 'week' && viewMode === 'calendar'
                      ? 'bg-slate-100 text-slate-900 font-semibold'
                      : 'text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  Week
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setViewMode((prev) => (prev === 'calendar' ? 'board' : 'calendar'))}
                className={`h-9 gap-2 font-semibold cursor-pointer flex-1 sm:flex-initial transition-all ${
                  viewMode === 'board'
                    ? 'border-orange-300 bg-orange-50 text-orange-700 hover:bg-orange-100'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="w-4 h-4 shrink-0" />
                <span>{viewMode === 'board' ? 'Calendar View' : 'Board View'}</span>
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleAddSamplePost}
                className="h-9 gap-2 bg-orange-600 hover:bg-orange-500 font-semibold text-white cursor-pointer flex-1 sm:flex-initial"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>AI New Post</span>
              </Button>
            </div>
          </div>

          <AnimatePresence mode="wait">
          {viewMode === 'calendar' ? (
            <motion.div
              key={`calendar-${timeRange}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="flex-1 bg-slate-50/50 p-3 sm:p-6"
            >
              <p className="text-[11px] font-medium text-slate-400 mb-2.5 md:hidden">
                Swipe horizontally to view all 7 days or switch to Board View
              </p>
              <div className="overflow-x-auto pb-2">
                <div className="min-w-[680px] grid grid-cols-7 gap-3 lg:gap-4">
                  {/* Days Header */}
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                    <div
                      key={day}
                      className="text-xs font-bold text-slate-400 uppercase tracking-wider text-center mb-1"
                    >
                      {day}
                    </div>
                  ))}

                  {/* Calendar Cells */}
                  {Array.from({ length: visibleDays }).map((_, i) => {
                    const dayNum = i + 1;
                    const post = posts.find((p) => p.day === dayNum);
                    const isSelected = selectedDay === dayNum;

                    return (
                      <button
                        type="button"
                        key={dayNum}
                        onClick={() => setSelectedDay(dayNum)}
                        className={`min-h-[118px] text-left bg-white rounded-xl border p-2.5 flex flex-col justify-between gap-2 transition-all cursor-pointer group relative ${
                          isSelected
                            ? 'border-orange-400 ring-2 ring-orange-500/80 ring-offset-1'
                            : 'border-slate-100 hover:border-orange-200'
                        }`}
                      >
                        <div className="flex justify-between items-start w-full">
                          <span
                            className={`text-xs sm:text-sm font-bold ${
                              isSelected
                                ? 'text-orange-600 bg-orange-50 w-6 h-6 rounded-full flex items-center justify-center'
                                : 'text-slate-400'
                            }`}
                          >
                            {dayNum}
                          </span>
                          <MoreHorizontal className="w-4 h-4 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>

                        {post ? (
                          <div
                            className={`rounded-lg p-2 flex flex-col gap-1 border transition-all duration-200 hover:scale-[1.03] hover:shadow-md ${
                              post.status === 'optimal'
                                ? 'bg-orange-50 border-orange-200 shadow-xs'
                                : post.status === 'published'
                                  ? 'bg-emerald-50 border-emerald-100'
                                  : 'bg-blue-50 border-blue-100'
                            }`}
                          >
                            <div
                              className={`flex items-center gap-1 text-[10px] font-bold uppercase ${
                                post.status === 'optimal'
                                  ? 'text-orange-600'
                                  : post.status === 'published'
                                    ? 'text-emerald-600'
                                    : 'text-blue-600'
                              }`}
                            >
                              {post.status === 'optimal' ? (
                                <Bell className="w-3 h-3 shrink-0" />
                              ) : post.status === 'published' ? (
                                <CheckCircle2 className="w-3 h-3 shrink-0" />
                              ) : (
                                <Clock className="w-3 h-3 shrink-0" />
                              )}
                              <span className="truncate">{post.time}</span>
                            </div>
                            <span className="text-xs font-semibold !text-slate-900 line-clamp-2 leading-snug">
                              {post.title}
                            </span>
                          </div>
                        ) : (
                          <span className="text-[11px] font-medium text-slate-300 group-hover:text-orange-500 transition-colors">
                            + Select day
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="board-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="flex-1 bg-slate-50/50 p-4 sm:p-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { label: 'Optimal AI Slots', status: 'optimal' as const, badge: 'bg-orange-100 text-orange-700' },
                  { label: 'Scheduled Queue', status: 'scheduled' as const, badge: 'bg-blue-100 text-blue-700' },
                  { label: 'Published', status: 'published' as const, badge: 'bg-emerald-100 text-emerald-700' },
                ].map((col, colIdx) => {
                  const colPosts = posts.filter((p) => p.status === col.status);
                  return (
                    <motion.div
                      key={col.status}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: colIdx * 0.08 }}
                      whileHover={{ y: -4 }}
                      className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <span className="text-sm font-bold text-slate-900">{col.label}</span>
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${col.badge}`}>
                          {colPosts.length}
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        {colPosts.map((post) => (
                          <div
                            key={`${post.day}-${post.title}`}
                            className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/70 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500">
                              <span>Oct {post.day}</span>
                              <span>{post.platform}</span>
                            </div>
                            <p className="text-sm font-bold text-slate-900">{post.title}</p>
                            <div className="flex items-center gap-1.5 text-xs font-medium text-orange-600">
                              <Sparkles className="w-3.5 h-3.5 shrink-0" />
                              <span>{post.time}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
          </AnimatePresence>
        </motion.div>

        {/* Calendar Legend Footer */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="mt-4 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 rounded-2xl bg-white dark:bg-surface border border-slate-200/80 dark:border-white/10 shadow-xs text-xs font-semibold text-slate-600 dark:text-slate-300"
        >
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              Scheduled
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              Published
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
              Optimal Time
            </span>
          </div>
          <span className="text-[11px] font-bold text-orange-600 dark:text-orange-400">
            ✨ AI Auto-Pilot Active
          </span>
        </motion.div>
      </motion.section>

      {/* Grid Features */}
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-16 sm:py-24 bg-slate-50 border-y border-slate-200"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.45, delay: 0 * 0.08, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -5 }}
              className="group relative overflow-hidden bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-orange-300 hover:shadow-orange-500/10 transition-all duration-300 ease-out"
            >
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-orange-400 via-amber-500 to-rose-500 opacity-55 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full blur-3xl bg-orange-400/20 opacity-30 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none" />
              <div className="relative z-10">
                <div className="flex items-start justify-between gap-3 mb-5">
                  <div className="w-12 h-12 bg-orange-50 border border-orange-200/70 rounded-2xl flex items-center justify-center text-orange-600 group-hover:scale-110 group-hover:-rotate-3 group-hover:bg-orange-100 transition-all duration-300 ease-out">
                    <Clock className="w-5 h-5" />
                  </div>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-orange-50 text-orange-700 border border-orange-200">
                    Smart Timing
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2.5 group-hover:text-orange-600 transition-colors duration-300">Optimal Post Times</h3>
                <p className="text-slate-500 leading-relaxed text-sm">
                  AI analyzes your followers&apos; activity to suggest the exact minute you should post for maximum reach and engagement.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.45, delay: 1 * 0.08, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -5 }}
              className="group relative overflow-hidden bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-blue-300 hover:shadow-blue-500/10 transition-all duration-300 ease-out"
            >
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-400 via-indigo-500 to-sky-500 opacity-55 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full blur-3xl bg-blue-400/20 opacity-30 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none" />
              <div className="relative z-10">
                <div className="flex items-start justify-between gap-3 mb-5">
                  <div className="w-12 h-12 bg-blue-50 border border-blue-200/70 rounded-2xl flex items-center justify-center text-blue-600 group-hover:scale-110 group-hover:-rotate-3 group-hover:bg-blue-100 transition-all duration-300 ease-out">
                    <ListTodo className="w-5 h-5" />
                  </div>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200">
                    1-Click Plan
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2.5 group-hover:text-blue-600 transition-colors duration-300">Auto-Generated Plans</h3>
                <p className="text-slate-500 leading-relaxed text-sm">
                  Click &quot;Fill my month&quot; and the AI will populate your entire calendar with a mix of promotional, educational, and engaging posts.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.45, delay: 2 * 0.08, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -5 }}
              className="group relative overflow-hidden bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-emerald-300 hover:shadow-emerald-500/10 transition-all duration-300 ease-out md:col-span-2 lg:col-span-1"
            >
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-500 opacity-55 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full blur-3xl bg-emerald-400/20 opacity-30 group-hover:opacity-75 transition-opacity duration-300 pointer-events-none" />
              <div className="relative z-10">
                <div className="flex items-start justify-between gap-3 mb-5">
                  <div className="w-12 h-12 bg-emerald-50 border border-emerald-200/70 rounded-2xl flex items-center justify-center text-emerald-600 group-hover:scale-110 group-hover:-rotate-3 group-hover:bg-emerald-100 transition-all duration-300 ease-out">
                    <CalendarDays className="w-5 h-5" />
                  </div>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Auto Sync
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2.5 group-hover:text-emerald-600 transition-colors duration-300">Multi-Platform Sync</h3>
                <p className="text-slate-500 leading-relaxed text-sm">
                  Plan once, publish everywhere. Drag a post to a new date and it automatically reschedules across Instagram, Facebook, and LinkedIn.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Aesthetic CTA */}
      <FeatureShowcaseSection feature="social-calendar" />
      <FeatureExpansionSections feature="social-calendar" />
      <motion.section
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="py-16 sm:py-24 bg-white relative"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-slate-900 mb-6 tracking-tight">
            Take control of your content.
          </h2>
          <Button
            size="lg"
            className="h-12 sm:h-14 px-8 sm:px-10 text-sm sm:text-base font-semibold rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white shadow-lg shadow-orange-500/25 border-0"
            asChild
          >
            <Link href="/download">Open Calendar</Link>
          </Button>
        </motion.div>
      </motion.section>

      <Footer />
    </main>
  );
}
