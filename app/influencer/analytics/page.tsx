"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  Eye,
  FolderGit2,
  Handshake,
  Loader2,
  MapPin,
  RefreshCw,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import api from "@/lib/api";

interface AnalyticsData {
  profile_views: number;
  portfolio_views: number;
  portfolio_count: number;
  social_engagement: {
    total_followers: number;
    engagement_rate: number;
    connected_platforms_count: number;
    platforms: Array<{
      platform: string;
      username: string;
      followers: number;
      engagement_rate: number;
      connected: boolean;
    }>;
  };
  audience_insights: {
    location: string;
    niches: string[];
    has_verified_metrics: boolean;
  };
  collaboration_performance: {
    active_collaborations: number;
    completed_collaborations: number;
    collaboration_requests: number;
    total_earnings: number;
    pending_payouts: number;
  };
  monthly_growth: Array<{
    key: string;
    label: string;
    collaborations: number;
    earnings: number;
    portfolio_items: number;
  }>;
}

export default function InfluencerAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/api/v1/influencer/analytics");
      if (res.data?.success && res.data?.data) {
        setData(res.data.data);
      } else {
        setError("Unable to load analytics.");
      }
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Failed to fetch analytics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const maxCollab = Math.max(
    1,
    ...(data?.monthly_growth || []).map((m) => m.collaborations)
  );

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
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-[#be32ff]" />
            Creator Analytics
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Live profile visibility, social engagement, collaboration performance, and monthly growth.
          </p>
        </div>
        <button
          onClick={() => void loadAnalytics()}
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

      {loading && !data ? (
        <div className="rounded-2xl bg-[#0e101c] border border-white/10 p-16 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#be32ff]" />
          <p className="text-sm text-slate-400">Loading real-time analytics...</p>
        </div>
      ) : data ? (
        <>
          {/* Top KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-gradient-to-br from-[#1b1233] to-[#0e101c] border border-purple-500/25 p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Profile Views</span>
                <Eye className="w-4 h-4 text-[#be32ff]" />
              </div>
              <div className="text-2xl font-bold">{data.profile_views.toLocaleString()}</div>
              <div className="text-[11px] text-slate-400">
                Portfolio Views: {data.portfolio_views.toLocaleString()}
              </div>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-[#15182b] to-[#0e101c] border border-white/10 p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Total Followers</span>
                <Users className="w-4 h-4 text-sky-400" />
              </div>
              <div className="text-2xl font-bold">
                {data.social_engagement.total_followers > 0
                  ? data.social_engagement.total_followers.toLocaleString()
                  : "0"}
              </div>
              <div className="text-[11px] text-slate-400">
                Engagement Rate: {data.social_engagement.engagement_rate}%
              </div>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-[#15182b] to-[#0e101c] border border-white/10 p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Collaborations</span>
                <Handshake className="w-4 h-4 text-[#ec4899]" />
              </div>
              <div className="text-2xl font-bold">
                {data.collaboration_performance.active_collaborations +
                  data.collaboration_performance.completed_collaborations}
              </div>
              <div className="text-[11px] text-slate-400">
                {data.collaboration_performance.active_collaborations} active ·{" "}
                {data.collaboration_performance.completed_collaborations} completed
              </div>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-[#15182b] to-[#0e101c] border border-white/10 p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Total Earnings</span>
                <Wallet className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-bold">
                ₹{data.collaboration_performance.total_earnings.toLocaleString("en-IN")}
              </div>
              <div className="text-[11px] text-slate-400">
                Pending: ₹{data.collaboration_performance.pending_payouts.toLocaleString("en-IN")}
              </div>
            </div>
          </div>

          {/* Monthly Growth & Audience Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 rounded-2xl bg-[#0e101c] border border-white/10 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#be32ff]" />
                  Monthly Growth (Last 6 Months)
                </h2>
              </div>
              <div className="grid grid-cols-6 gap-3 items-end h-44 pt-4">
                {data.monthly_growth.map((m) => {
                  const pct = Math.max(8, Math.round((m.collaborations / maxCollab) * 100));
                  return (
                    <div key={m.key} className="flex flex-col items-center gap-2 h-full justify-end">
                      <span className="text-[11px] text-slate-300 font-semibold">
                        {m.collaborations}
                      </span>
                      <div className="w-full max-w-[36px] rounded-t-lg bg-gradient-to-t from-[#7c3aed] to-[#ec4899]" style={{ height: `${pct}%` }} />
                      <span className="text-[10px] text-slate-400 text-center">{m.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl bg-[#0e101c] border border-white/10 p-5 space-y-4">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-[#ec4899]" />
                Audience &amp; Social Insights
              </h2>
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between py-2 border-b border-white/5">
                  <span className="text-slate-400 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> Location
                  </span>
                  <span className="text-white font-medium">
                    {data.audience_insights.location || "Not set"}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-white/5">
                  <span className="text-slate-400">Portfolio Samples</span>
                  <span className="text-white font-medium">{data.portfolio_count}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-white/5">
                  <span className="text-slate-400">Connected Platforms</span>
                  <span className="text-white font-medium">
                    {data.social_engagement.connected_platforms_count}
                  </span>
                </div>
                {data.social_engagement.platforms.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {data.social_engagement.platforms.map((p) => (
                      <div
                        key={p.platform}
                        className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.03] border border-white/5"
                      >
                        <span className="capitalize font-medium">{p.platform}</span>
                        <span className="text-slate-300">
                          {p.followers.toLocaleString()} · {p.engagement_rate}%
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
