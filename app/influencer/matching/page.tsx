"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import api from "@/lib/api";

interface MatchedBusiness {
  id: string;
  business_id: string;
  business_name: string;
  category: string;
  location: string;
  description?: string;
  logo_url?: string | null;
  is_verified?: boolean;
  match_score: number;
  match_percentage?: number;
  match_reasons?: string[];
}

export default function SmartBusinessMatchingPage() {
  const [businesses, setBusinesses] = useState<MatchedBusiness[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("");

  // Collaboration Request Modal
  const [selectedBiz, setSelectedBiz] = useState<MatchedBusiness | null>(null);
  const [campaignTitle, setCampaignTitle] = useState("");
  const [proposedBudget, setProposedBudget] = useState("10000");
  const [pitchNote, setPitchNote] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sentSuccess, setSentSuccess] = useState<string | null>(null);

  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [debouncedLocation, setDebouncedLocation] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setDebouncedLocation(locationFilter.trim());
    }, 350);
    return () => window.clearTimeout(timer);
  }, [search, locationFilter]);

  const loadMatches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("limit", "24");
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (debouncedLocation) params.set("location", debouncedLocation);
      const res = await api.get(`/api/v1/influencer/recommended-businesses?${params.toString()}`);
      const list = res.data?.businesses || res.data?.data?.businesses || [];
      setBusinesses(Array.isArray(list) ? list : []);
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Failed to load smart business matches.");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, debouncedLocation]);

  useEffect(() => {
    void loadMatches();
  }, [loadMatches]);

  const handleSendPitch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBiz) return;
    if (campaignTitle.trim().length < 3) {
      setSendError("Campaign title must be at least 3 characters.");
      return;
    }
    setSending(true);
    setSendError(null);
    try {
      await api.post("/api/v1/marketplace/hiring/to-business", {
        business_id: selectedBiz.business_id || selectedBiz.id,
        campaign_title: campaignTitle.trim(),
        campaign_description: pitchNote.trim(),
        proposed_budget: Number(proposedBudget) || 0,
        deliverables: ["1 Sponsored Post"],
      });
      setSentSuccess(`Collaboration request sent to ${selectedBiz.business_name}!`);
      setSelectedBiz(null);
      setCampaignTitle("");
      setPitchNote("");
    } catch (err: any) {
      setSendError(err?.response?.data?.detail || "Failed to send collaboration request.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto overflow-x-clip space-y-4 sm:space-y-6 text-white pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2">
            <Target className="w-5 h-5 sm:w-6 sm:h-6 text-[#be32ff] shrink-0" />
            Smart Business Matching
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Personalized business recommendations ranked by niche, category, profile quality, and verification.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadMatches()}
          disabled={loading}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-slate-200 hover:bg-white/10 transition disabled:opacity-50 cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Matches
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 sm:left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search businesses or categories..."
            className="w-full rounded-xl bg-[#0e101c] border border-white/10 pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-2.5 text-xs text-white focus:outline-none focus:border-[#be32ff]"
          />
        </div>
        <div className="relative">
          <MapPin className="w-4 h-4 text-slate-400 absolute left-3 sm:left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            placeholder="Filter by city or location..."
            className="w-full rounded-xl bg-[#0e101c] border border-white/10 pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-2.5 text-xs text-white focus:outline-none focus:border-[#be32ff]"
          />
        </div>
      </div>

      {sentSuccess && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-3 text-xs text-emerald-200 flex items-center justify-between">
          <span>{sentSuccess}</span>
          <button onClick={() => setSentSuccess(null)} className="underline">Dismiss</button>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-xs text-rose-200 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadMatches()}
            className="px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-700 dark:text-rose-100 font-medium transition shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl bg-[#0e101c] border border-white/10 p-12 flex items-center justify-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-[#be32ff]" />
          <span className="text-sm text-slate-400">Finding best business matches...</span>
        </div>
      ) : businesses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#0e101c] p-12 text-center space-y-2">
          <Building2 className="w-8 h-8 text-slate-500 mx-auto" />
          <h3 className="text-base font-semibold">No matching businesses found</h3>
          <p className="text-xs text-slate-400">Try clearing your search or location filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 w-full min-w-0 pb-6">
          {businesses.map((biz) => {
            const pct = biz.match_percentage ?? biz.match_score ?? 50;
            const reasons = biz.match_reasons && biz.match_reasons.length > 0
              ? biz.match_reasons
              : [`Category: ${biz.category}`];
            return (
              <div
                key={biz.id}
                className="w-full max-w-[420px] mx-auto sm:max-w-none min-w-0 overflow-hidden rounded-xl sm:rounded-2xl bg-[#0e101c] border border-white/10 p-3 sm:p-4 flex flex-col justify-between gap-2.5 sm:gap-3 hover:border-[#be32ff]/40 transition-all"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <h3 className="text-xs sm:text-sm font-bold text-white truncate">
                          {biz.business_name}
                        </h3>
                        {biz.is_verified && (
                          <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        {biz.category} · {biz.location || "India"}
                      </p>
                    </div>
                    <span className="matching-pct-badge inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-[#be32ff]/20 to-[#ec4899]/20 border border-[#be32ff]/40 text-[10px] sm:text-[11px] font-semibold shrink-0 whitespace-nowrap">
                      <Sparkles className="w-3 h-3" /> {pct}% Match
                    </span>
                  </div>

                  {biz.description && (
                    <p className="text-[11px] sm:text-xs text-slate-300 leading-snug line-clamp-2">
                      {biz.description}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-1">
                    {reasons.map((r, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-300 truncate max-w-full"
                      >
                        {r}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSelectedBiz(biz);
                    setCampaignTitle(`Collaboration with ${biz.business_name}`);
                    setSendError(null);
                  }}
                  className="w-full h-8 sm:h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-lg sm:rounded-xl bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-[11px] sm:text-xs font-semibold text-white hover:opacity-95 transition cursor-pointer shrink-0"
                >
                  <Send className="w-3.5 h-3.5 shrink-0" /> Send Collaboration Request
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Send Collaboration Request Modal */}
      {selectedBiz && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
          onClick={() => !sending && setSelectedBiz(null)}
        >
          <div
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90vh] overflow-y-auto overscroll-contain custom-scrollbar rounded-2xl bg-[#0e101c] border border-white/15 p-4 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-bold truncate">
                Pitch to {selectedBiz.business_name}
              </h3>
              <button
                type="button"
                disabled={sending}
                onClick={() => setSelectedBiz(null)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 shrink-0 disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {sendError && (
              <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-xs text-rose-200">
                {sendError}
              </div>
            )}

            <form onSubmit={handleSendPitch} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Campaign Title *</label>
                <input
                  type="text"
                  value={campaignTitle}
                  onChange={(e) => setCampaignTitle(e.target.value)}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#be32ff]"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Proposed Budget (INR)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={proposedBudget}
                  onKeyDown={(e) => {
                    if (
                      !/^[0-9]$/.test(e.key) &&
                      !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End'].includes(e.key) &&
                      !e.ctrlKey && !e.metaKey
                    ) {
                      e.preventDefault();
                    }
                  }}
                  onChange={(e) => setProposedBudget(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="Enter amount in ₹ (numbers only)"
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#be32ff]"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Pitch / Notes</label>
                <textarea
                  rows={3}
                  value={pitchNote}
                  onChange={(e) => setPitchNote(e.target.value)}
                  placeholder="Share your content idea, audience fit, and deliverables..."
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#be32ff]"
                />
              </div>
              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => setSelectedBiz(null)}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-300 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-xs font-semibold text-white disabled:opacity-50"
                >
                  {sending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Send Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
