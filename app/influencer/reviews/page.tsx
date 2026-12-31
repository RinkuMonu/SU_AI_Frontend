"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Briefcase,
  CheckCircle2,
  MessageSquare,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react";
import api from "@/lib/api";
import { parseUtcTimestamp } from "@/services/chat.service";

interface ReviewItem {
  id: string;
  collaboration_id: string;
  business_id: string;
  business_name: string;
  campaign_title: string;
  rating: number;
  review_text: string;
  created_at?: string;
}

interface CompletedDealItem {
  id: string;
  status: string;
  campaign_title: string;
  business_name: string;
  agreed_budget: number;
  completed_at?: string;
  reviewed: boolean;
}

interface ReputationBreakdown {
  rating_points: number;
  rating_max: number;
  review_volume_points: number;
  review_volume_max: number;
  completion_points: number;
  completion_max: number;
  profile_points: number;
  profile_max: number;
}

const STAR_FILTERS = ["all", "5", "4", "3-below"] as const;
type StarFilter = (typeof STAR_FILTERS)[number];

function getReputationTier(score: number) {
  if (score >= 90) return { label: "Elite Creator", color: "text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 border-emerald-500/30" };
  if (score >= 75) return { label: "Top Rated", color: "text-purple-700 dark:text-purple-300 bg-purple-500/15 border-purple-500/30" };
  if (score >= 50) return { label: "Trusted Partner", color: "text-sky-700 dark:text-sky-300 bg-sky-500/15 border-sky-500/30" };
  if (score > 0) return { label: "Rising Creator", color: "text-amber-700 dark:text-amber-300 bg-amber-500/15 border-amber-500/30" };
  return { label: "New Profile", color: "text-slate-700 dark:text-neutral-300 bg-white/5 border-white/10" };
}

export default function InfluencerReviewsPage() {
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [reputationScore, setReputationScore] = useState(0);
  const [completedCollaborations, setCompletedCollaborations] = useState(0);
  const [activeCollaborations, setActiveCollaborations] = useState(0);
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [socialVerifiedCount, setSocialVerifiedCount] = useState(0);
  const [completedDeals, setCompletedDeals] = useState<CompletedDealItem[]>([]);
  const [reputationBreakdown, setReputationBreakdown] = useState<ReputationBreakdown>({
    rating_points: 0,
    rating_max: 60,
    review_volume_points: 0,
    review_volume_max: 10,
    completion_points: 0,
    completion_max: 15,
    profile_points: 0,
    profile_max: 15,
  });
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [starFilter, setStarFilter] = useState<StarFilter>("all");

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/api/v1/influencer/reviews");
      const d = res.data?.data;
      if (d) {
        setAverageRating(Number(d.average_rating || 0));
        setTotalReviews(Number(d.total_reviews || 0));
        setReputationScore(Number(d.reputation_score || 0));
        setCompletedCollaborations(Number(d.completed_collaborations || 0));
        setActiveCollaborations(Number(d.active_collaborations || 0));
        setProfileCompletion(Number(d.profile_completion || 0));
        setSocialVerifiedCount(Number(d.social_verified_count || 0));
        setCompletedDeals(Array.isArray(d.completed_deals) ? d.completed_deals : []);
        if (d.reputation_breakdown) {
          setReputationBreakdown({
            rating_points: Number(d.reputation_breakdown.rating_points || 0),
            rating_max: Number(d.reputation_breakdown.rating_max || 60),
            review_volume_points: Number(d.reputation_breakdown.review_volume_points || 0),
            review_volume_max: Number(d.reputation_breakdown.review_volume_max || 10),
            completion_points: Number(d.reputation_breakdown.completion_points || 0),
            completion_max: Number(d.reputation_breakdown.completion_max || 15),
            profile_points: Number(d.reputation_breakdown.profile_points || 0),
            profile_max: Number(d.reputation_breakdown.profile_max || 15),
          });
        }
        setReviews(Array.isArray(d.reviews) ? d.reviews : []);
      }
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setError(detail || "Failed to load reviews & reputation.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  const ratingDistribution = useMemo(() => {
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const r of reviews) {
      const rounded = Math.min(5, Math.max(1, Math.round(Number(r.rating || 0))));
      counts[rounded] = (counts[rounded] || 0) + 1;
    }
    const base = reviews.length || 1;
    return [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: counts[star] || 0,
      percent: reviews.length ? Math.round(((counts[star] || 0) / base) * 100) : 0,
    }));
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reviews.filter((rev) => {
      const rating = Number(rev.rating || 0);
      if (starFilter === "5" && rating < 5) return false;
      if (starFilter === "4" && (rating < 4 || rating >= 5)) return false;
      if (starFilter === "3-below" && rating > 3) return false;
      if (!q) return true;
      return (
        rev.business_name?.toLowerCase().includes(q) ||
        rev.campaign_title?.toLowerCase().includes(q) ||
        rev.review_text?.toLowerCase().includes(q)
      );
    });
  }, [reviews, searchQuery, starFilter]);

  const clampedScore = Math.min(100, Math.max(0, reputationScore));
  const ringRadius = 26;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (clampedScore / 100) * ringCircumference;
  const tier = getReputationTier(clampedScore);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 w-full min-w-0 text-white animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div className="flex items-start gap-3">
          <Link
            href="/influencer"
            className="mt-0.5 p-2 rounded-xl bg-white/5 border border-white/10 text-neutral-300 hover:text-white hover:bg-white/10 transition-colors shrink-0"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#fc9a5d] via-[#f0449b] to-[#be32ff] flex items-center justify-center shadow-lg shadow-purple-500/25">
                  <Star className="w-4 h-4 text-white fill-white" />
                </span>
                Reviews &amp; Reputation
              </h1>
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${tier.color}`}>
                <Sparkles className="w-3 h-3" />
                {tier.label}
              </span>
            </div>
            <p className="text-xs text-neutral-400 mt-1">
              Verified ratings, written reviews, and reputation score from completed brand collaborations.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadReviews()}
          disabled={loading}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-neutral-200 hover:bg-white/10 hover:border-white/20 transition-all disabled:opacity-50 cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-[#be32ff]" : ""}`} />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="rounded-2xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-xs text-rose-200 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadReviews()}
            className="px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-100 font-medium transition-colors shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* 3 Top Reputation Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Average Rating */}
        <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#3b2509] via-[#1f1407] to-[#0e0f19] border border-amber-500/25 hover:border-amber-400/50 p-5 transition-all duration-300 hover:-translate-y-1 shadow-xl">
          <div className="absolute -top-10 -right-10 w-28 h-28 rounded-full bg-amber-500/15 blur-2xl pointer-events-none group-hover:bg-amber-500/25 transition-colors" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-300">Average Rating</span>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center shadow-lg shadow-amber-500/25">
              <Star className="w-4 h-4 text-white fill-white" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-white">
              {averageRating > 0 ? averageRating.toFixed(1) : "0.0"}
            </span>
            <span className="text-xs text-neutral-400">/ 5.0</span>
          </div>
          <div className="mt-3 flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`w-3.5 h-3.5 ${
                  s <= Math.round(averageRating)
                    ? "text-amber-400 fill-amber-400"
                    : "text-neutral-600"
                }`}
              />
            ))}
            <span className="text-[11px] text-neutral-400 ml-1.5">
              {totalReviews > 0 ? `Across ${totalReviews} review${totalReviews === 1 ? "" : "s"}` : "No ratings yet"}
            </span>
          </div>
        </div>

        {/* Reputation Score with Circular Ring */}
        <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#2a0e54] via-[#170b2e] to-[#0e0f19] border border-purple-500/30 hover:border-purple-400/60 p-5 transition-all duration-300 hover:-translate-y-1 shadow-xl">
          <div className="absolute -top-10 -right-10 w-28 h-28 rounded-full bg-[#be32ff]/20 blur-2xl pointer-events-none group-hover:bg-[#be32ff]/30 transition-colors" />
          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="text-xs font-medium text-neutral-300 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-[#f0449b]" />
                Reputation Score
              </span>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-3xl font-bold tracking-tight text-white">{clampedScore}</span>
                <span className="text-xs text-neutral-400">/ 100</span>
              </div>
              <p className="text-[11px] text-purple-700 dark:text-purple-200/80 mt-2 flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-[#f0449b]" />
                {completedCollaborations > 0 || activeCollaborations > 0
                  ? `${completedCollaborations} completed · ${activeCollaborations} active deal${activeCollaborations === 1 ? "" : "s"}`
                  : "Boosted by verified brand completions"}
              </p>
            </div>

            {/* SVG Circular Gauge */}
            <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
              <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                <defs>
                  <linearGradient id="reputationRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fc9a5d" />
                    <stop offset="50%" stopColor="#f0449b" />
                    <stop offset="100%" stopColor="#be32ff" />
                  </linearGradient>
                </defs>
                <circle
                  cx="32"
                  cy="32"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  className="text-slate-200 dark:text-white/10"
                  strokeWidth="6"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={ringRadius}
                  fill="none"
                  stroke="url(#reputationRingGrad)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-700 ease-out"
                />
              </svg>
              <span className="absolute text-xs font-bold text-white">{clampedScore}%</span>
            </div>
          </div>
        </div>

        {/* Total Verified Reviews */}
        <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#0b422f] via-[#08291d] to-[#0e0f19] border border-emerald-500/25 hover:border-emerald-400/50 p-5 transition-all duration-300 hover:-translate-y-1 shadow-xl">
          <div className="absolute -top-10 -right-10 w-28 h-28 rounded-full bg-emerald-500/15 blur-2xl pointer-events-none group-hover:bg-emerald-500/25 transition-colors" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-300">Total Verified Reviews</span>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/25">
              <ShieldCheck className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-white">{totalReviews}</span>
            <span className="text-xs text-emerald-600 dark:text-emerald-300/80">Verified</span>
          </div>
          <p className="text-[11px] text-neutral-400 mt-3 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            {completedCollaborations > 0
              ? `${completedCollaborations} completed collaboration${completedCollaborations === 1 ? "" : "s"} verified`
              : "100% tied to completed collaborations"}
          </p>
        </div>
      </div>

      {/* Live Reputation Breakdown & Completed Deals Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 rounded-2xl bg-[#0e0f19] border border-white/10 p-5 space-y-3.5 shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#be32ff]" />
                Live Reputation Pillars
              </h2>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Calculated dynamically from verified brand reviews, completed campaigns, and profile trust.
              </p>
            </div>
            <span className="text-xs font-bold text-[#f0449b] shrink-0">{clampedScore} / 100</span>
          </div>

          <div className="space-y-3">
            {[
              {
                label: "Verified Brand Ratings",
                detail: totalReviews > 0 ? `${averageRating.toFixed(1)} avg star score` : "Awaiting first brand rating",
                pts: reputationBreakdown.rating_points,
                max: reputationBreakdown.rating_max,
                barClass: "from-amber-500 to-orange-500",
              },
              {
                label: "Review Volume",
                detail: `${totalReviews} verified review${totalReviews === 1 ? "" : "s"}`,
                pts: reputationBreakdown.review_volume_points,
                max: reputationBreakdown.review_volume_max,
                barClass: "from-[#f0449b] to-[#be32ff]",
              },
              {
                label: "Completed Collaborations",
                detail: `${completedCollaborations} completed · ${activeCollaborations} active`,
                pts: reputationBreakdown.completion_points,
                max: reputationBreakdown.completion_max,
                barClass: "from-emerald-500 to-teal-500",
              },
              {
                label: "Profile & Social Verification",
                detail: `${profileCompletion}% profile · ${socialVerifiedCount} social linked`,
                pts: reputationBreakdown.profile_points,
                max: reputationBreakdown.profile_max,
                barClass: "from-sky-500 to-indigo-500",
              },
            ].map((item) => {
              const pct = item.max > 0 ? Math.min(100, Math.round((item.pts / item.max) * 100)) : 0;
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-medium text-white">{item.label}</span>
                    <span className="text-[11px] text-neutral-400">
                      {item.detail} <strong className="text-white ml-1">({item.pts}/{item.max})</strong>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${item.barClass} transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl bg-[#0e0f19] border border-white/10 p-5 flex flex-col justify-between gap-3 shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-emerald-400" />
                Completed Brand Deals
              </h2>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Brands can publish a verified rating right after marking a collaboration completed.
              </p>
            </div>
            <Link
              href="/influencer/collaborations"
              className="text-[11px] font-medium text-[#be32ff] hover:underline shrink-0"
            >
              View Pipeline →
            </Link>
          </div>

          {completedDeals.length === 0 ? (
            <div className="rounded-xl bg-white/[0.02] border border-white/5 p-5 text-center space-y-1.5 my-auto">
              <p className="text-xs font-medium text-white">
                {activeCollaborations > 0
                  ? `${activeCollaborations} active collaboration${activeCollaborations === 1 ? "" : "s"} currently in progress`
                  : "No completed collaborations yet"}
              </p>
              <p className="text-[11px] text-neutral-400">
                Finish deliverables and get brand approval to unlock verified brand ratings here.
              </p>
            </div>
          ) : (
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {completedDeals.map((deal) => (
                <div
                  key={deal.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.03] border border-white/10 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">{deal.campaign_title}</p>
                    <p className="text-[11px] text-neutral-400 truncate">
                      {deal.business_name} · ₹{Number(deal.agreed_budget || 0).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold border ${
                      deal.reviewed
                        ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                        : "bg-amber-500/15 border-amber-500/30 text-amber-700 dark:text-amber-300"
                    }`}
                  >
                    {deal.reviewed ? "Reviewed" : "Awaiting Review"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Rating Breakdown + Search & Filter Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 rounded-2xl bg-[#0e0f19] border border-white/10 p-5 space-y-3 shadow-lg">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Rating Breakdown</h2>
            <span className="text-[11px] text-neutral-400">{reviews.length} total</span>
          </div>
          <div className="space-y-2.5">
            {ratingDistribution.map((row) => (
              <div key={row.star} className="flex items-center gap-3 text-xs">
                <span className="w-10 flex items-center gap-1 text-neutral-300 font-medium shrink-0">
                  {row.star}
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                </span>
                <div className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] transition-all duration-500"
                    style={{ width: `${row.percent}%` }}
                  />
                </div>
                <span className="w-10 text-right text-[11px] text-neutral-400 shrink-0">
                  {row.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-[#0e0f19] border border-white/10 p-5 flex flex-col justify-between gap-4 shadow-lg">
          <div>
            <h2 className="text-sm font-semibold text-white">Filter Brand Reviews</h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              Search by brand name, campaign title, or feedback keywords.
            </p>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search brand, campaign, or review..."
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#be32ff] transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all" as const, label: "All Reviews" },
              { id: "5" as const, label: "5 Stars" },
              { id: "4" as const, label: "4 Stars" },
              { id: "3-below" as const, label: "3 Stars & Below" },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStarFilter(pill.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                  starFilter === pill.id
                    ? "bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] text-white border-transparent shadow-md shadow-purple-500/20"
                    : "bg-white/5 text-neutral-300 border-white/10 hover:bg-white/10 hover:text-white"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Reviews List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="rounded-2xl bg-[#0e0f19] border border-white/10 p-5 space-y-3 animate-pulse"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10" />
                  <div className="space-y-1.5">
                    <div className="h-3.5 w-32 rounded bg-white/10" />
                    <div className="h-2.5 w-24 rounded bg-white/5" />
                  </div>
                </div>
                <div className="h-6 w-14 rounded-full bg-white/10" />
              </div>
              <div className="h-12 rounded-xl bg-white/5" />
            </div>
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#0e0f19] p-10 sm:p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/25 flex items-center justify-center mx-auto">
            <MessageSquare className="w-6 h-6 text-[#be32ff]" />
          </div>
          <h3 className="text-base font-semibold text-white">No reviews received yet</h3>
          <p className="text-xs text-neutral-400 max-w-md mx-auto leading-relaxed">
            Complete brand collaborations to receive verified ratings and written feedback that boost your reputation score.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
            <Link
              href="/influencer/opportunities"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] text-xs font-semibold text-white shadow-lg shadow-purple-500/20 hover:opacity-95 transition-opacity"
            >
              <Briefcase className="w-3.5 h-3.5" />
              Browse Opportunities
            </Link>
            <Link
              href="/influencer/collaborations"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-neutral-200 hover:bg-white/10 transition-colors"
            >
              View Collaborations
            </Link>
          </div>
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#0e0f19] p-10 text-center space-y-2">
          <Search className="w-7 h-7 text-neutral-500 mx-auto" />
          <h3 className="text-sm font-semibold text-white">No matching reviews</h3>
          <p className="text-xs text-neutral-400">
            Try clearing your search query or switching the star filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredReviews.map((rev) => {
            const ratingVal = Math.min(5, Math.max(0, Number(rev.rating || 0)));
            const initial = (rev.business_name || "B").charAt(0).toUpperCase();
            return (
              <div
                key={rev.id}
                className="group rounded-2xl bg-[#0e0f19] border border-white/10 hover:border-purple-500/35 p-5 space-y-3.5 transition-all duration-300 hover:-translate-y-0.5 shadow-lg"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#fc9a5d]/25 via-[#f0449b]/25 to-[#be32ff]/25 border border-white/10 flex items-center justify-center text-sm font-bold text-purple-900 dark:text-white shrink-0">
                      {initial}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold text-white truncate">
                        {rev.business_name}
                      </h4>
                      <p className="text-xs text-[#fc9a5d] truncate">{rev.campaign_title}</p>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold shrink-0">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {ratingVal.toFixed(1)}
                  </div>
                </div>

                {rev.review_text && (
                  <p className="text-xs text-neutral-300 leading-relaxed bg-white/[0.02] border border-white/5 rounded-xl p-3.5">
                    &ldquo;{rev.review_text}&rdquo;
                  </p>
                )}

                <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-neutral-400">
                  <span className="inline-flex items-center gap-1 text-emerald-400">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified Collaboration
                  </span>
                  {rev.created_at && (
                    <span>
                      {(parseUtcTimestamp(rev.created_at) || new Date(rev.created_at)).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
