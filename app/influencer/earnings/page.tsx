"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Download,
  IndianRupee,
  Loader2,
  Receipt,
  RefreshCw,
  Wallet,
} from "lucide-react";
import api from "@/lib/api";

interface EarningRow {
  id: string;
  collaboration_id: string;
  campaign_name: string;
  business_name: string;
  amount: number;
  status: string;
  created_at?: string;
}

interface CashfreeTxRow {
  id: string;
  transaction_id: string;
  order_id: string;
  plan_id: string;
  plan_name: string;
  amount: number;
  currency: string;
  status: string;
  payment_mode: string;
  receipt_url: string;
  created_at?: string;
}

export default function InfluencerEarningsPage() {
  const [earnings, setEarnings] = useState<EarningRow[]>([]);
  const [cashfreeTxs, setCashfreeTxs] = useState<CashfreeTxRow[]>([]);
  const [summary, setSummary] = useState({
    total_earned: 0,
    total_paid: 0,
    total_pending: 0,
    completed_collaborations: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadEarnings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/api/v1/influencer/earnings");
      const d = res.data?.data;
      if (d) {
        setEarnings(d.collaboration_earnings || d.earnings || []);
        setCashfreeTxs(d.cashfree_transactions || []);
        setSummary(
          d.summary || {
            total_earned: 0,
            total_paid: 0,
            total_pending: 0,
            completed_collaborations: 0,
          }
        );
      }
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Failed to load earnings & payment history.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEarnings();
  }, [loadEarnings]);

  const handleDownloadInvoice = (receiptUrl: string) => {
    const base = (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");
    const fullUrl = receiptUrl.startsWith("http") ? receiptUrl : `${base}${receiptUrl}`;
    window.open(fullUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="space-y-6 text-white">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Wallet className="w-6 h-6 text-[#be32ff]" />
            Earnings &amp; Payments
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Collaboration earnings, pending payouts, Cashfree payment history, and invoices.
          </p>
        </div>
        <button
          onClick={() => void loadEarnings()}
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-gradient-to-br from-[#1b1233] to-[#0e101c] border border-purple-500/25 p-5">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Total Earnings</span>
            <IndianRupee className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold mt-2">
            ₹{Number(summary.total_earned || 0).toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Completed Collaborations: {summary.completed_collaborations || 0}
          </div>
        </div>

        <div className="rounded-2xl bg-[#0e101c] border border-white/10 p-5">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Completed Payouts</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold mt-2">
            ₹{Number(summary.total_paid || 0).toLocaleString("en-IN")}
          </div>
        </div>

        <div className="rounded-2xl bg-[#0e101c] border border-white/10 p-5">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Pending Payments</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold mt-2">
            ₹{Number(summary.total_pending || 0).toLocaleString("en-IN")}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-[#0e101c] border border-white/10 p-12 flex items-center justify-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-[#be32ff]" />
          <span className="text-sm text-slate-400">Loading earnings &amp; transactions...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Collaboration-wise Earnings */}
          <div className="rounded-2xl bg-[#0e101c] border border-white/10 p-5 space-y-4">
            <h2 className="text-sm font-bold">Collaboration-wise Earnings</h2>
            {earnings.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                No collaboration earnings recorded yet.
              </p>
            ) : (
              <div className="space-y-3">
                {earnings.map((e) => (
                  <div
                    key={e.id}
                    className="rounded-xl bg-white/[0.03] border border-white/5 p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        {e.campaign_name}
                      </div>
                      <div className="text-[11px] text-slate-400">{e.business_name}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold text-white">
                        ₹{Number(e.amount || 0).toLocaleString("en-IN")}
                      </div>
                      <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-white/10 text-slate-300">
                        {e.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cashfree Payment Transaction History & Invoices */}
          <div className="rounded-2xl bg-[#0e101c] border border-white/10 p-5 space-y-4">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#ec4899]" />
              Cashfree Payment History &amp; Invoices
            </h2>
            {cashfreeTxs.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                No Cashfree payment transactions found.
              </p>
            ) : (
              <div className="space-y-3">
                {cashfreeTxs.map((tx) => (
                  <div
                    key={tx.id}
                    className="rounded-xl bg-white/[0.03] border border-white/5 p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-xs font-semibold text-white truncate">
                        {tx.plan_name}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        TXN: {tx.transaction_id} · Order: {tx.order_id}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="text-sm font-bold text-white">
                          ₹{Number(tx.amount || 0).toLocaleString("en-IN")}
                        </div>
                        <span
                          className={`text-[10px] uppercase px-2 py-0.5 rounded-full ${
                            tx.status === "success"
                              ? "bg-emerald-500/15 text-emerald-300"
                              : tx.status === "failed"
                              ? "bg-rose-500/15 text-rose-300"
                              : "bg-amber-500/15 text-amber-300"
                          }`}
                        >
                          {tx.status}
                        </span>
                      </div>
                      {tx.status === "success" && tx.receipt_url && (
                        <button
                          onClick={() => handleDownloadInvoice(tx.receipt_url)}
                          title="Download Invoice"
                          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-[#d877ff]"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
