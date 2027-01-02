"use client";

import { useAuth } from "@/components/auth/AuthProvider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import {
  Sparkles,
  Image as ImageIcon,
  Video,
  Camera,
  TrendingUp,
  Wand2,
  ArrowRight,
  Zap,
  FileText,
  CheckCircle2
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { analyticsService } from "@/services/analytics.service";
import { creditService } from "@/services/credit.service";
import { businessService } from "@/services/business.service";
import { AnalyticsData } from "@/types/analytics";
import { CreditBalance } from "@/types/credits";
import { normalizePlanId } from "@/lib/plan-onboarding";
import { sanitizeUserNames } from "@/lib/user-name";
import { AIInsights } from "@/components/ai/AIInsights";
import { Insight } from "@/types/insights";
import { TodaysMarketing } from "@/components/dashboard/TodaysMarketing";
import { RecentActivityList } from "@/components/dashboard/RecentActivityList";
import { BillingReportModal } from "@/components/dashboard/BillingReportModal";
import { DashboardTour } from "@/components/tour/DashboardTour";

function ReceiptFilledIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M4 2L6 3.5L8 2L10 3.5L12 2L14 3.5L16 2L18 3.5L20 2V22L18 20.5L16 22L14 20.5L12 22L10 20.5L8 22L6 20.5L4 22V2Z"
        fill="#a855f7"
        fillOpacity="0.25"
        stroke="#c084fc"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="8" y1="8" x2="16" y2="8" stroke="#c084fc" strokeWidth="2" strokeLinecap="round" />
      <line x1="8" y1="12" x2="16" y2="12" stroke="#c084fc" strokeWidth="2" strokeLinecap="round" />
      <line x1="8" y1="16" x2="16" y2="16" stroke="#c084fc" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [creditBalance, setCreditBalance] = useState<CreditBalance | null>(null);
  const [businessProfile, setBusinessProfile] = useState<any>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [paymentSuccessMsg, setPaymentSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    analyticsService
      .getAnalyticsOverview(7)
      .then(setAnalytics)
      .catch((e) => console.error("Failed to load analytics", e))
      .finally(() => setLoadingAnalytics(false));

    creditService
      .getCredits()
      .then(setCreditBalance)
      .catch(() => null);

    businessService.getMyBusiness()
      .then((biz) => {
        if (biz) setBusinessProfile(biz);
      })
      .catch(() => null);

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("payment") === "success" || params.get("order_id")) {
        const orderId = params.get("order_id");
        setPaymentSuccessMsg(
          orderId
            ? `Your payment for order ${orderId} has been verified and plan activated!`
            : "Your payment has been verified successfully! Your active plan and AI credits have been updated."
        );
      }
    }
  }, []);

  const topTool = analytics?.top_tool;
  const recType = analytics?.recommendation?.type;
  const recFallbackMap: Record<string, { label: string; route: string }> = {
    products: { label: "Open Brand Kit", route: "/brand" },
    content: { label: "Open AI Content", route: "/content" },
    reels: { label: "Create Reel", route: "/create/reel" },
    photoshoots: { label: "Open AI Avatar", route: "/ai-photoshoot/avatar" },
    images: { label: "Open AI Post", route: "/ai-post" },
    calendar: { label: "Open AI Calendar", route: "/ai-calendar" },
  };
  const resolvedAction =
    topTool && topTool.count > 0
      ? { label: topTool.label, route: topTool.route }
      : recFallbackMap[recType || ""] || { label: "Open AI Post", route: "/ai-post" };

  const insights: Insight[] = [
    {
      _id: "rec-1",
      title: "AI Recommendation",
      description: analytics?.recommendation?.text || "Create a new reel or post today to boost your weekly engagement.",
      priority: "High",
      recommendedAction:
        topTool && topTool.count > 0
          ? `Continue with your most-used tool (${topTool.label.replace(/^Open |^Create /, "")}) to improve your marketing score.`
          : "Take action now to improve your marketing score.",
      actionType: resolvedAction.label,
      actionTarget: resolvedAction.route,
    },
  ];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";

  // Stat values with intelligent fallback to reference designs
  const postsCount = analytics?.content.posts ?? 0;
  const reelsCount = analytics?.content.reels ?? 0;
  const aiGensCount = analytics?.ai_usage.total_generations ?? 0;
  const marketingScore = analytics?.marketing_score.score ?? 60;

  return (
    <div className="relative space-y-8 animate-in fade-in duration-500 overflow-x-hidden max-w-full">
      {/* Subtle Background Glows contained inside overflow-hidden to prevent scrollbars */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-20 -left-20 w-96 h-96 bg-[#7d36fa]/10 rounded-full blur-[140px] dash-glow-drift" />
        <div className="absolute top-1/3 -right-24 w-[28rem] h-[28rem] bg-[#be32ff]/10 rounded-full blur-[150px] dash-glow-drift-delayed" />
        <div className="absolute bottom-10 left-1/4 w-80 h-80 bg-[#f0449b]/10 rounded-full blur-[140px] dash-glow-drift" />
      </div>
      <DashboardTour />

      {paymentSuccessMsg && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg animate-in slide-in-from-top-2 duration-300">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm text-white">Payment Successful!</p>
              <p className="text-xs text-emerald-300/90 break-words">{paymentSuccessMsg}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/subscription?tab=transactions"
              className="text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-md transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>View Transaction Report</span>
            </Link>
            <button
              onClick={() => setPaymentSuccessMsg(null)}
              className="text-gray-400 hover:text-white text-xs px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Top Welcome Header with Gradient Name & Billing / Credits Pills */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 dash-fade-up">
        <div>
          <h1 className="text-xl sm:text-2xl font-normal tracking-tight text-white">
            {greeting},{" "}
            <span className="bg-gradient-to-r from-[#7d36fa] via-[#be32ff] via-[#f0449b] to-[#fc9a5d] bg-[length:200%_auto] dash-gradient-shift bg-clip-text text-transparent font-normal">
              {
                sanitizeUserNames(user).fullName ||
                businessProfile?.name ||
                businessProfile?.business_name ||
                businessProfile?.businessName ||
                user?.business_name ||
                user?.businessName ||
                (typeof window !== "undefined" &&
                  (localStorage.getItem("business_name") ||
                    localStorage.getItem("onboarding_business_name"))) ||
                "Business Owner"
              }
            </span>
            !
          </h1>
          <p className="text-slate-400 mt-1 text-xs sm:text-sm">
            Here is your AI marketing summary for the last 7 days.
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 self-start sm:self-auto flex-wrap w-full sm:w-auto">
          {/* Billing report pill matching Image 1 */}
          <button
            type="button"
            onClick={() => setShowReportModal(true)}
            className="group relative overflow-hidden inline-flex items-center gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full bg-[#181132] hover:bg-[#201742] border border-[#5b21b6]/40 text-white text-xs sm:text-sm font-normal shadow-md hover:-translate-y-0.5 active:scale-95 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] cursor-pointer whitespace-nowrap shrink-0"
            title="View & Download Billing & Payment Report"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/15 to-transparent"
            />
            <ReceiptFilledIcon className="relative z-10 w-4 h-4 text-[#c084fc] shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" />
            <span className="relative z-10">Billing report</span>
          </button>

          {/* Plan - GROWTH | 1331 Credits pill matching Image 1 */}
          <Link
            href="/subscription"
            className="relative overflow-hidden inline-flex items-center gap-2 sm:gap-2.5 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full bg-[#181132] hover:bg-[#201742] border border-[#5b21b6]/40 shadow-md hover:-translate-y-0.5 active:scale-95 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group cursor-pointer text-xs sm:text-sm font-normal whitespace-nowrap shrink-0"
            title="View Plan Details & Upgrade"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/15 to-transparent"
            />
            <div className="relative z-10 flex items-center gap-1.5 sm:gap-2">
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-400 shrink-0 animate-pulse" />
              <span className="text-white font-normal">Plan -</span>
              <span className="font-normal uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff]">
                {normalizePlanId(creditBalance?.plan || "Pro Plus")
                  .replace("PRO_STARTER", "PRO")
                  .replace("PRO_PLUS", "Pro Plus")
                  .replace("BUSINESS_PREMIUM", "BUSINESS PREMIUM")}
              </span>
            </div>
            <span className="relative z-10 text-slate-500 font-normal">|</span>
            <div className="relative z-10 flex items-center gap-1 text-[#c084fc] font-normal">
              <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-[#c084fc] text-[#c084fc] shrink-0 transition-transform duration-300 group-hover:scale-125 group-hover:rotate-12" />
              <span>{creditBalance ? creditBalance.credits_remaining : 0} Credits</span>
            </div>
          </Link>
        </div>
      </div>

      {/* 4 Stats Cards matching Reference Image 1, 2 (2F1262 & 071023) & 3 */}
      <div className="grid grid-cols-1 min-[375px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 xl:gap-5">
        {/* 1. Post Created */}
        <div
          style={{ animationDelay: "60ms" }}
          className="relative overflow-hidden rounded-2xl p-3.5 sm:p-5 bg-gradient-to-br from-[#1d103a]/90 via-[#100c24]/95 to-[#071023] border border-[#2F1262]/60 hover:border-[#b18cf8]/50 hover:shadow-[0_8px_25px_rgba(47,18,98,0.35)] hover:-translate-y-1.5 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group shadow-sm dash-fade-up"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/[0.06] to-transparent"
          />
          <div className="relative flex items-start justify-between">
            <span className="text-2xl sm:text-3xl font-normal text-[#b18cf8] tracking-tight dash-count-pop">
              {postsCount}
            </span>
            <ImageIcon className="w-5 h-5 text-[#b18cf8] mt-0.5 transition-transform duration-300 ease-out group-hover:scale-115 group-hover:-rotate-6" />
          </div>
          <h3 className="relative text-sm sm:text-base font-normal text-white mt-3 leading-tight">Post Created</h3>
          <p className="relative text-xs text-slate-400 mt-1">In the last 7 days</p>
        </div>

        {/* 2. Reel Created */}
        <div
          style={{ animationDelay: "120ms" }}
          className="relative overflow-hidden rounded-2xl p-3.5 sm:p-5 bg-gradient-to-br from-[#1d103a]/90 via-[#100c24]/95 to-[#071023] border border-[#2F1262]/60 hover:border-[#b18cf8]/50 hover:shadow-[0_8px_25px_rgba(47,18,98,0.35)] hover:-translate-y-1.5 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group shadow-sm dash-fade-up"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/[0.06] to-transparent"
          />
          <div className="relative flex items-start justify-between">
            <span className="text-2xl sm:text-3xl font-normal text-[#b18cf8] tracking-tight dash-count-pop">
              {reelsCount}
            </span>
            <svg className="w-5 h-5 text-[#b18cf8] mt-0.5 transition-transform duration-300 ease-out group-hover:scale-115 group-hover:rotate-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="m15.5 10-3 2v-1.5a.5.5 0 0 0-.5-.5h-3.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5H12a.5.5 0 0 0 .5-.5V12l3 2v-4z" fill="currentColor" stroke="none" />
            </svg>
          </div>
          <h3 className="relative text-sm sm:text-base font-normal text-white mt-3 leading-tight">Reel Created</h3>
          <p className="relative text-xs text-slate-400 mt-1">In the last 7 days</p>
        </div>

        {/* 3. AI Generations */}
        <div
          style={{ animationDelay: "180ms" }}
          className="relative overflow-hidden rounded-2xl p-3.5 sm:p-5 bg-gradient-to-br from-[#1d103a]/90 via-[#100c24]/95 to-[#071023] border border-[#2F1262]/60 hover:border-[#b18cf8]/50 hover:shadow-[0_8px_25px_rgba(47,18,98,0.35)] hover:-translate-y-1.5 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group shadow-sm dash-fade-up"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/[0.06] to-transparent"
          />
          <div className="relative flex items-start justify-between">
            <span className="text-2xl sm:text-3xl font-normal text-[#b18cf8] tracking-tight dash-count-pop">
              {aiGensCount}
            </span>
            <Wand2 className="w-5 h-5 text-[#b18cf8] mt-0.5 transition-transform duration-300 ease-out group-hover:scale-115 group-hover:rotate-12" />
          </div>
          <h3 className="relative text-sm sm:text-base font-normal text-white mt-3 leading-tight">AI Generations</h3>
          <p className="relative text-xs text-slate-400 mt-1">Total AI uses this week</p>
        </div>

        {/* 4. Marketing Score */}
        <Link href="/analytics" style={{ animationDelay: "240ms" }} className="block group dash-fade-up">
          <div className="relative overflow-hidden rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-[#1d103a]/90 via-[#100c24]/95 to-[#071023] border border-[#2F1262]/60 hover:border-[#b18cf8]/50 hover:shadow-[0_8px_25px_rgba(47,18,98,0.35)] hover:-translate-y-1.5 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] h-full shadow-sm">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/[0.06] to-transparent"
            />
            <div className="relative flex items-start justify-between">
              <span className="text-2xl sm:text-3xl font-normal text-[#b18cf8] tracking-tight dash-count-pop">
                {marketingScore}/100
              </span>
              <TrendingUp className="w-5 h-5 text-[#b18cf8] mt-0.5 transition-transform duration-300 ease-out group-hover:scale-115 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
            <h3 className="relative text-sm sm:text-base font-normal text-white mt-3 leading-tight">Marketing Score</h3>
            <p className="relative text-xs text-slate-400 mt-1 group-hover:text-purple-300 transition-colors">
              View full analytics
            </p>
          </div>
        </Link>
      </div>

      {/* Quick Actions with User Attached Images matching Reference Image 2 */}
      <div style={{ animationDelay: "260ms" }} className="space-y-3.5 dash-fade-up">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#7c3aed] to-[#a855f7] flex items-center justify-center text-white shadow-lg shadow-purple-500/35 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                Quick <span className="text-purple-400">Actions</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                Create stunning content with the power of AI
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Card 1: Post Created */}
          <Link href="/ai-post" style={{ animationDelay: "300ms" }} className="block group dash-fade-up">
            <div className="relative rounded-2xl overflow-hidden border border-purple-400/40 aspect-[16/9] sm:aspect-auto sm:h-44 shadow-[0_10px_30px_rgba(124,58,237,0.25)] hover:border-purple-300/80 hover:shadow-[0_18px_45px_rgba(190,50,255,0.45)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 hover:scale-[1.02] active:scale-[0.99]">
              <Image
                src="/images/dashboard/quick-action-post-v3.webp"
                alt="Post Created"
                fill
                priority
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-3.5 pt-8">
                <h3 className="text-sm sm:text-base font-semibold text-white !text-white leading-tight">Post Created</h3>
                <p className="text-[11px] sm:text-xs text-slate-200 !text-slate-200 mt-0.5 line-clamp-1">Festive &amp; product creatives in 1 click</p>
              </div>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/15 to-transparent"
              />
            </div>
          </Link>

          {/* Card 2: Reel Created */}
          <Link href="/create/reel" style={{ animationDelay: "360ms" }} className="block group dash-fade-up">
            <div className="relative rounded-2xl overflow-hidden border border-cyan-400/40 aspect-[16/9] sm:aspect-auto sm:h-44 shadow-[0_10px_30px_rgba(56,189,248,0.2)] hover:border-cyan-300/80 hover:shadow-[0_18px_45px_rgba(56,189,248,0.4)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 hover:scale-[1.02] active:scale-[0.99]">
              <Image
                src="/images/dashboard/quick-action-reel-v3.webp"
                alt="Reel Created"
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-3.5 pt-8">
                <h3 className="text-sm sm:text-base font-semibold text-white !text-white leading-tight">Reel Created</h3>
                <p className="text-[11px] sm:text-xs text-slate-200 !text-slate-200 mt-0.5 line-clamp-1">Trending audio, hooks &amp; AI captions</p>
              </div>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/20 to-transparent"
              />
            </div>
          </Link>

          {/* Card 3: AI Avatar */}
          <Link href="/fashion-ai/photoshoot" style={{ animationDelay: "420ms" }} className="block group dash-fade-up">
            <div className="relative rounded-2xl overflow-hidden border border-amber-400/40 aspect-[16/9] sm:aspect-auto sm:h-44 shadow-[0_10px_30px_rgba(245,158,11,0.2)] hover:border-amber-300/80 hover:shadow-[0_18px_45px_rgba(245,158,11,0.4)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 hover:scale-[1.02] active:scale-[0.99]">
              <Image
                src="/images/dashboard/quick-action-avatar-v3.webp"
                alt="AI Avatar"
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover object-top sm:object-center group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-3.5 pt-8">
                <h3 className="text-sm sm:text-base font-semibold text-white !text-white leading-tight">AI Avatar</h3>
                <p className="text-[11px] sm:text-xs text-slate-200 !text-slate-200 mt-0.5 line-clamp-1">Realistic Indian presenters &amp; models</p>
              </div>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/20 to-transparent"
              />
            </div>
          </Link>
        </div>
      </div>

      {/* Today's Marketing Section */}
      <div style={{ animationDelay: "340ms" }} className="dash-fade-up">
        <TodaysMarketing />
      </div>

      {/* Bottom Section: Recent Activity & AI Insights */}
      <div style={{ animationDelay: "400ms" }} className="grid gap-6 grid-cols-1 lg:grid-cols-7 dash-fade-up">
        <div id="tour-recent-activity" className="col-span-1 lg:col-span-4 min-w-0">
          <RecentActivityList />
        </div>

        <div className="col-span-1 lg:col-span-3 min-w-0">
          <Card className="h-full bg-gradient-to-br from-[#12162e]/90 via-[#0c1020]/95 to-[#080d1e] border-white/10 backdrop-blur-xl rounded-2xl hover:border-purple-500/40 hover:shadow-[0_10px_30px_rgba(190,50,255,0.15)] transition-all duration-500 relative overflow-hidden flex flex-col shadow-sm">
            <CardHeader className="p-4 sm:p-6 pb-3">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-white text-xl sm:text-2xl font-normal tracking-tight">
                  AI Insights
                </CardTitle>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-500/15 text-[#be32ff] border border-purple-500/30 animate-pulse">
                  High Priority
                </span>
              </div>
              <CardDescription className="text-slate-400 text-xs sm:text-sm mt-1">
                Personalised recommendations based on your activity.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 p-4 sm:p-6 pt-0">
              <AIInsights insights={insights} />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Billing Report Modal */}
      {showReportModal && (
        <BillingReportModal isOpen={showReportModal} onClose={() => setShowReportModal(false)} />
      )}

      <style jsx>{`
        @keyframes dashFadeUp {
          0% {
            opacity: 0;
            transform: translateY(14px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes dashCountPop {
          0% {
            opacity: 0;
            transform: scale(0.86);
          }
          70% {
            opacity: 1;
            transform: scale(1.04);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
        @keyframes dashGradientShift {
          0%,
          100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }
        @keyframes dashGlowDrift {
          0%,
          100% {
            transform: translate3d(0, 0, 0) scale(1);
            opacity: 0.85;
          }
          50% {
            transform: translate3d(18px, -14px, 0) scale(1.08);
            opacity: 1;
          }
        }
        .dash-fade-up {
          animation: dashFadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .dash-count-pop {
          animation: dashCountPop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }
        .dash-gradient-shift {
          animation: dashGradientShift 5s ease infinite;
        }
        .dash-glow-drift {
          animation: dashGlowDrift 9s ease-in-out infinite;
        }
        .dash-glow-drift-delayed {
          animation: dashGlowDrift 11s ease-in-out 2s infinite;
        }
      `}</style>
    </div>
  );
}
