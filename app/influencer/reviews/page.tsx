"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Award, Loader2, MessageSquare, RefreshCw, ShieldCheck, Star } from "lucide-react";
import api from "@/lib/api";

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

export default function InfluencerReviewsPage() {
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [reputationScore, setReputationScore] = useState(0);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
        setReviews(Array.isArray(d.reviews) ? d.reviews : []);
      }
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Failed to load reviews & reputation.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  return (
    <div className="space-y-6 text-white">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Star className="w-6 h-6 text-[#be32ff]" />
            Reviews &amp; Reputation
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Verified ratings, written reviews, and reputation score from completed brand collaborations.
          </p>
        </div>
        <button
          onClick={() => void loadReviews()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-slate-200 hover:bg-white/10 transition disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* Reputation Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-gradient-to-br from-[#1b1233] to-[#0e101c] border border-purple-500/25 p-5">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Average Rating</span>
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
          </div>
          <div className="text-2xl font-bold mt-2">
            {averageRating > 0 ? `${averageRating.toFixed(1)} / 5.0` : "0.0 / 5.0"}
          </div>
        </div>

        <div className="rounded-2xl bg-[#0e101c] border border-white/10 p-5">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Reputation Score</span>
            <Award className="w-4 h-4 text-[#be32ff]" />
          </div>
          <div className="text-2xl font-bold mt-2">{reputationScore} / 100</div>
        </div>

        <div className="rounded-2xl bg-[#0e101c] border border-white/10 p-5">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Total Verified Reviews</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold mt-2">{totalReviews}</div>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-[#0e101c] border border-white/10 p-12 flex items-center justify-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-[#be32ff]" />
          <span className="text-sm text-slate-400">Loading reviews...</span>
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#0e101c] p-12 text-center space-y-2">
          <MessageSquare className="w-8 h-8 text-slate-500 mx-auto" />
          <h3 className="text-base font-semibold">No reviews received yet</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Complete brand collaborations to receive verified ratings and reviews from partner businesses.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="rounded-2xl bg-[#0e101c] border border-white/10 p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-white">{rev.business_name}</h4>
                  <p className="text-xs text-slate-400">{rev.campaign_title}</p>
                </div>
                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {rev.rating}.0
                </div>
              </div>
              {rev.review_text && (
                <p className="text-xs text-slate-300 leading-relaxed">{rev.review_text}</p>
              )}
              {rev.created_at && (
                <div className="text-[11px] text-slate-500">
                  {new Date(rev.created_at).toLocaleDateString()}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
