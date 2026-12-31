"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Handshake,
  Headphones,
  RefreshCw,
  Settings,
  TrendingUp,
  Trophy,
  Wallet,
  Zap,
} from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/components/auth/AuthProvider";
import { useSiteTheme } from "@/components/theme/SiteThemeToggle";
import { parseUtcTimestamp } from "@/services/chat.service";

interface EarningRow {
  id: string;
  collaboration_id: string;
  campaign_name: string;
  business_name: string;
  amount: number;
  status: string;
  stage_label?: string;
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

type Timeframe = "7D" | "30D" | "3M" | "1Y";
type TxFilter = "all" | "pending" | "settled";

function buildMiniSparkPath(values: number[]): { line: string; area: string } {
  const pts = values.length >= 2 ? values : [0, 0, 0, 0];
  const max = Math.max(1, ...pts);
  const coords = pts.map((v, idx) => {
    const x = (100 * idx) / Math.max(1, pts.length - 1);
    const y = pts.every((n) => n === 0) ? 32 : 34 - (Math.max(0, v) / max) * 26;
    return { x, y };
  });
  const line = coords.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const area = `${line} L 100 40 L 0 40 Z`;
  return { line, area };
}

export default function InfluencerEarningsPage() {
  const { user } = useAuth();
  const { siteDark } = useSiteTheme();
  const [earnings, setEarnings] = useState<EarningRow[]>([]);
  const [cashfreeTxs, setCashfreeTxs] = useState<CashfreeTxRow[]>([]);
  const [summary, setSummary] = useState({
    total_earned: 0,
    total_paid: 0,
    total_pending: 0,
    escrow_held: 0,
    wallet_balance: 0,
    settled_count: 0,
    pending_count: 0,
    completed_collaborations: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeframe, setTimeframe] = useState<Timeframe>("3M");
  const [txFilter, setTxFilter] = useState<TxFilter>("all");
  const [showAllTx, setShowAllTx] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const loadEarnings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/api/v1/influencer/earnings");
      const d = res.data?.data;
      if (d) {
        setEarnings(d.collaboration_earnings || d.earnings || []);
        setCashfreeTxs(d.cashfree_transactions || []);
        setSummary({
          total_earned: Number(d.summary?.total_earned || 0),
          total_paid: Number(d.summary?.total_paid || 0),
          total_pending: Number(d.summary?.total_pending || 0),
          escrow_held: Number(d.summary?.escrow_held || 0),
          wallet_balance: Number(d.summary?.wallet_balance || 0),
          settled_count: Number(d.summary?.settled_count || 0),
          pending_count: Number(d.summary?.pending_count || 0),
          completed_collaborations: Number(d.summary?.completed_collaborations || 0),
        });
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

  const displayName = user?.name || user?.full_name || "Creator";

  // Combine collaboration earnings & Cashfree transactions into unified Transaction Reports rows
  const transactions = useMemo(() => {
    const collabRows = earnings.map((e) => {
      const parsed = e.created_at ? parseUtcTimestamp(e.created_at) : null;
      return {
        id: `earn-${e.id}`,
        date: parsed
          ? parsed.toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "Recent",
        rawDate: parsed ? parsed.getTime() : 0,
        description: e.campaign_name || "Collaboration Payout",
        brandName: e.business_name || "Brand Partner",
        amount: Number(e.amount || 0),
        isDeduction: false,
        status: e.status || "pending",
        stageLabel: e.stage_label || e.status || "Pending",
        receiptUrl: "",
      };
    });

    const txRows = cashfreeTxs.map((t) => {
      const parsed = t.created_at ? parseUtcTimestamp(t.created_at) : null;
      return {
        id: `tx-${t.id}`,
        date: parsed
          ? parsed.toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "Recent",
        rawDate: parsed ? parsed.getTime() : 0,
        description: t.plan_name || "Platform Fee",
        brandName: t.payment_mode || "Cashfree",
        amount: Number(t.amount || 0),
        isDeduction: true,
        status: t.status || "completed",
        stageLabel: "Deducted",
        receiptUrl: t.receipt_url || "",
      };
    });

    return [...collabRows, ...txRows].sort((a, b) => b.rawDate - a.rawDate);
  }, [earnings, cashfreeTxs]);

  const filteredTransactions = useMemo(() => {
    if (txFilter === "all") return transactions;
    return transactions.filter((t) => {
      const st = String(t.status || "").toLowerCase();
      const isSettled = st === "paid" || st === "completed" || st === "success" || st === "released";
      return txFilter === "settled" ? isSettled : !isSettled;
    });
  }, [transactions, txFilter]);

  const visibleTransactions = showAllTx ? filteredTransactions : filteredTransactions.slice(0, 5);

  const exportTransactionsCsv = () => {
    if (!filteredTransactions.length) return;
    const headers = ["Date", "Campaign / Plan", "Brand / Mode", "Type", "Amount (INR)", "Status"];
    const rows = filteredTransactions.map((t) => [
      t.date,
      `"${String(t.description || "").replace(/"/g, '""')}"`,
      `"${String(t.brandName || "").replace(/"/g, '""')}"`,
      t.isDeduction ? "Debit" : "Credit",
      String(t.amount || 0),
      `"${String(t.stageLabel || t.status || "").replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `dhandhagrow-earnings-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Dynamic 6-month series for top KPI sparklines
  const kpiSparklines = useMemo(() => {
    const now = new Date();
    const totalSeries: number[] = [];
    const paidSeries: number[] = [];
    const pendingSeries: number[] = [];
    for (let i = 5; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1).getTime();
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1).getTime();
      const inMonth = earnings.filter((e) => {
        const ts = e.created_at ? (parseUtcTimestamp(e.created_at)?.getTime() || 0) : 0;
        return ts >= start && ts < end;
      });
      const paidVal = inMonth
        .filter((e) => ["paid", "completed", "settled", "released", "success"].includes(String(e.status || "").toLowerCase()))
        .reduce((acc, e) => acc + Number(e.amount || 0), 0);
      const pendVal = inMonth
        .filter((e) => !["paid", "completed", "settled", "released", "success", "cancelled", "failed"].includes(String(e.status || "").toLowerCase()))
        .reduce((acc, e) => acc + Number(e.amount || 0), 0);
      paidSeries.push(paidVal);
      pendingSeries.push(pendVal);
      totalSeries.push(paidVal + pendVal);
    }
    return {
      total: buildMiniSparkPath(totalSeries),
      paid: buildMiniSparkPath(paidSeries),
      pending: buildMiniSparkPath(pendingSeries),
    };
  }, [earnings]);

  const formatINR = (val: number) => `₹${Number(val || 0).toLocaleString("en-IN")}`;

  return (
    <div className="space-y-5 max-w-7xl mx-auto pb-8 w-full min-w-0 font-sans antialiased text-slate-900 dark:text-white">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-50 via-fuchsia-50 to-indigo-50 dark:from-[#1a0f35] dark:via-[#2c1557] dark:to-[#4c1d95] border border-purple-200 dark:border-purple-500/30 p-5 sm:p-6 shadow-xl">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-fuchsia-500/15 dark:bg-fuchsia-500/20 blur-3xl" />
        <div className="pointer-events-none absolute left-1/3 -bottom-20 h-56 w-56 rounded-full bg-violet-500/15 dark:bg-violet-500/20 blur-3xl" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-xl">
            <div className="flex flex-wrap items-center gap-2 text-sm text-purple-700 dark:text-purple-200/90 font-medium">
              <span className="text-lg">👋</span>
              <span>Welcome back,</span>
              {summary.escrow_held > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                  Escrow Protected: {formatINR(summary.escrow_held)}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {displayName}!
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-purple-100/80">
              Keep creating amazing content and grow your earnings with DhandhaGrow.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href="/influencer/opportunities"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#ec4899] to-[#d946ef] hover:from-[#f472b6] hover:to-[#e879f9] text-xs sm:text-sm font-semibold text-white shadow-lg shadow-pink-500/30 transition-all"
              >
                Explore Opportunities
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => void loadEarnings()}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/80 dark:bg-white/10 hover:bg-white dark:hover:bg-white/15 border border-purple-200 dark:border-white/15 text-xs font-medium text-slate-800 dark:text-white transition disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* 3 Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Earnings */}
        <div className="relative overflow-hidden rounded-2xl bg-[#101223] border border-purple-500/25 p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#6366f1] flex items-center justify-center shrink-0 shadow-lg shadow-purple-500/25">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-400 font-medium whitespace-nowrap">Total Earnings</p>
              <p className="text-xl sm:text-2xl font-bold text-white mt-0.5 tracking-tight whitespace-nowrap">
                {formatINR(summary.total_earned)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1 font-medium whitespace-nowrap">
                {summary.completed_collaborations} completed collab{summary.completed_collaborations === 1 ? "" : "s"}
              </p>
            </div>
          </div>
          <svg viewBox="0 0 100 40" className="w-16 sm:w-20 h-10 sm:h-11 shrink-0 overflow-visible">
            <defs>
              <linearGradient id="earnSpark" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a855f7" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d={kpiSparklines.total.area}
              fill="url(#earnSpark)"
            />
            <path
              d={kpiSparklines.total.line}
              fill="none"
              stroke="#a855f7"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Completed Payouts */}
        <div className="relative overflow-hidden rounded-2xl bg-[#101223] border border-emerald-500/25 p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#10b981] to-[#059669] flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/25">
              <CheckCircle2 className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-400 font-medium whitespace-nowrap">Completed Payouts</p>
              <p className="text-xl sm:text-2xl font-bold text-white mt-0.5 tracking-tight whitespace-nowrap">
                {formatINR(summary.total_paid)}
              </p>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 font-medium whitespace-nowrap">
                {summary.settled_count || earnings.filter((e) => ["paid", "completed", "settled", "released", "success"].includes(String(e.status || "").toLowerCase())).length}{" "}
                <span className="text-slate-400 font-normal">settled payouts</span>
              </p>
            </div>
          </div>
          <svg viewBox="0 0 100 40" className="w-16 sm:w-20 h-10 sm:h-11 shrink-0 overflow-visible">
            <defs>
              <linearGradient id="paidSpark" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d={kpiSparklines.paid.area}
              fill="url(#paidSpark)"
            />
            <path
              d={kpiSparklines.paid.line}
              fill="none"
              stroke="#10b981"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Pending Payments */}
        <div className="relative overflow-hidden rounded-2xl bg-[#101223] border border-amber-500/25 p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#f59e0b] to-[#d97706] flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/25">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-400 font-medium whitespace-nowrap">Pending Payments</p>
              <p className="text-xl sm:text-2xl font-bold text-white mt-0.5 tracking-tight whitespace-nowrap">
                {formatINR(summary.total_pending)}
              </p>
              <p className="text-[11px] text-amber-600 dark:text-amber-300 mt-1 font-medium whitespace-nowrap">
                {summary.pending_count || earnings.filter((e) => !["paid", "completed", "settled", "released", "success", "cancelled", "failed"].includes(String(e.status || "").toLowerCase())).length}{" "}
                <span className="text-slate-400 font-normal">pending items</span>
              </p>
            </div>
          </div>
          <svg viewBox="0 0 100 40" className="w-16 sm:w-20 h-10 sm:h-11 shrink-0 overflow-visible">
            <defs>
              <linearGradient id="pendSpark" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d={kpiSparklines.pending.area}
              fill="url(#pendSpark)"
            />
            <path
              d={kpiSparklines.pending.line}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Middle Section: Earnings Overview & Transaction Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Earnings Overview */}
        <div className="lg:col-span-7 rounded-2xl bg-[#101223] border border-white/10 p-4 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
                <BarChart3 className="w-3.5 h-3.5 text-purple-400" />
              </div>
              <h2 className="text-sm font-semibold text-white">Earnings Overview</h2>
            </div>

            <div className="flex items-center gap-0.5 bg-white/5 p-0.5 rounded-lg border border-white/10">
              {(["7D", "30D", "3M", "1Y"] as Timeframe[]).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                    timeframe === tf
                      ? "bg-[#6366f1] text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 text-[11px] text-slate-300 mb-2">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#a855f7]" />
              Earnings
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#6366f1]" />
              Collaborations
            </span>
          </div>

          {/* Dynamic Area + Collaboration Dual-Series Chart computed from live earnings records */}
          {(() => {
            const nowMs = Date.now();
            const bucketDefs: { label: string; startMs: number; endMs: number }[] = [];
            if (timeframe === "7D") {
              for (let i = 6; i >= 0; i--) {
                const d = new Date(nowMs - i * 86400000);
                const start = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
                bucketDefs.push({
                  label: d.toLocaleDateString("en-IN", { weekday: "short" }),
                  startMs: start,
                  endMs: start + 86400000,
                });
              }
            } else if (timeframe === "30D") {
              for (let i = 3; i >= 0; i--) {
                const end = nowMs - i * 7 * 86400000;
                bucketDefs.push({ label: `Wk ${4 - i}`, startMs: end - 7 * 86400000, endMs: end });
              }
            } else if (timeframe === "3M") {
              const now = new Date();
              for (let i = 3; i >= 0; i--) {
                const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                const nextD = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
                bucketDefs.push({
                  label: d.toLocaleDateString("en-IN", { month: "short" }),
                  startMs: d.getTime(),
                  endMs: nextD.getTime(),
                });
              }
            } else {
              const now = new Date();
              for (let i = 5; i >= 0; i--) {
                const d = new Date(now.getFullYear(), now.getMonth() - i * 2, 1);
                const nextD = new Date(now.getFullYear(), now.getMonth() - i * 2 + 2, 1);
                bucketDefs.push({
                  label: d.toLocaleDateString("en-IN", { month: "short" }),
                  startMs: d.getTime(),
                  endMs: nextD.getTime(),
                });
              }
            }

            const buckets = bucketDefs.map((b) => {
              const matching = earnings.filter((e) => {
                const ts = e.created_at ? (parseUtcTimestamp(e.created_at)?.getTime() || 0) : 0;
                return ts >= b.startMs && ts < b.endMs;
              });
              return {
                label: b.label,
                amount: matching.reduce((acc, e) => acc + Number(e.amount || 0), 0),
                collabs: matching.length,
              };
            });

            const periodTotal = buckets.reduce((a, b) => a + b.amount, 0);
            const periodCollabs = buckets.reduce((a, b) => a + b.collabs, 0);
            const maxVal = Math.max(100, ...buckets.map((b) => b.amount));
            const maxCollabs = Math.max(1, ...buckets.map((b) => b.collabs));
            const xStart = 18;
            const xEnd = 482;
            const yTop = 32;
            const yBot = 160;
            const pts = buckets.map((b, idx) => ({
              x: xStart + ((xEnd - xStart) * idx) / Math.max(1, buckets.length - 1),
              y: yBot - (Math.max(0, b.amount) / maxVal) * (yBot - yTop),
              yCollab: yBot - (Math.max(0, b.collabs) / maxCollabs) * ((yBot - yTop) * 0.72),
              label: b.label,
              val: b.amount,
              collabs: b.collabs,
            }));
            const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
            const collabPath = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.yCollab.toFixed(1)}`).join(" ");
            const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${yBot} L ${pts[0].x.toFixed(1)} ${yBot} Z`;
            const activePt = hoverIdx !== null && pts[hoverIdx] ? pts[hoverIdx] : pts[pts.length - 1];

            return (
              <>
                <div className="relative w-full h-44 mt-1">
                  <div className="absolute right-3 top-1 z-10 rounded-lg bg-white dark:bg-[#1a1d36] border border-purple-200 dark:border-purple-500/40 px-2.5 py-1.5 shadow-lg text-right">
                    <p className="text-[11px] font-bold text-slate-900 dark:text-white">
                      {hoverIdx !== null && activePt ? formatINR(activePt.val) : formatINR(periodTotal)}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      {hoverIdx !== null && activePt
                        ? `${activePt.label} · ${activePt.collabs} collab${activePt.collabs === 1 ? "" : "s"}`
                        : `${timeframe} · ${periodCollabs} collab${periodCollabs === 1 ? "" : "s"}`}
                    </p>
                  </div>

                  <svg viewBox="0 0 500 180" className="w-full h-full overflow-visible">
                    <defs>
                      <linearGradient id="overviewArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#9333ea" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#9333ea" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>

                    {[30, 75, 120, 160].map((y) => (
                      <line
                        key={y}
                        x1="0"
                        y1={y}
                        x2="500"
                        y2={y}
                        stroke={siteDark ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.08)"}
                        strokeDasharray="4 4"
                      />
                    ))}

                    <path d={areaPath} fill="url(#overviewArea)" />
                    <path d={collabPath} fill="none" stroke="#6366f1" strokeWidth="2" strokeDasharray="5 4" strokeLinecap="round" />
                    <path d={linePath} fill="none" stroke="#c084fc" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

                    {pts.map((p, idx) => (
                      <g
                        key={p.label}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoverIdx(idx)}
                        onMouseLeave={() => setHoverIdx(null)}
                      >
                        <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
                        <circle cx={p.x} cy={p.yCollab} r={hoverIdx === idx ? 4.5 : 3} fill="#6366f1" />
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r={hoverIdx === idx || (hoverIdx === null && idx === pts.length - 1) ? 5.5 : 4}
                          fill="#fff"
                          stroke="#a855f7"
                          strokeWidth="2.5"
                        />
                      </g>
                    ))}
                  </svg>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-white/5 px-2">
                  {pts.map((p) => (
                    <span key={p.label}>{p.label}</span>
                  ))}
                </div>
              </>
            );
          })()}
        </div>

        {/* Right: Transaction Reports */}
        <div className="lg:col-span-5 rounded-2xl bg-[#101223] border border-white/10 p-4 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-fuchsia-500/20 border border-fuchsia-500/30 flex items-center justify-center">
                <FileText className="w-3.5 h-3.5 text-fuchsia-400" />
              </div>
              <h2 className="text-sm font-semibold text-white">Transaction Reports</h2>
            </div>
            <div className="flex items-center gap-2">
              {filteredTransactions.length > 0 && (
                <button
                  type="button"
                  onClick={exportTransactionsCsv}
                  title="Export CSV"
                  className="text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-purple-600 dark:hover:text-white inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 border border-white/10 cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  CSV
                </button>
              )}
              {filteredTransactions.length > 5 && (
                <button
                  type="button"
                  onClick={() => setShowAllTx((prev) => !prev)}
                  className="text-[11px] font-medium text-purple-600 dark:text-purple-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  {showAllTx ? "Show Less" : "View All"}
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 mb-3">
            {([
              { id: "all", label: "All" },
              { id: "pending", label: "Pending" },
              { id: "settled", label: "Settled" },
            ] as const).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setTxFilter(pill.id)}
                className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border transition cursor-pointer ${
                  txFilter === pill.id
                    ? "bg-[#6366f1] text-white border-transparent"
                    : "bg-white/5 text-slate-500 dark:text-slate-400 border-white/10 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {visibleTransactions.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-8 text-center text-slate-400 text-xs">
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-2">
                <Wallet className="w-5 h-5 text-slate-500" />
              </div>
              {txFilter === "all" ? "No transactions recorded yet." : `No ${txFilter} transactions yet.`}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-400 border-b border-white/10">
                    <th className="pb-2.5 font-medium">Date</th>
                    <th className="pb-2.5 font-medium">Description</th>
                    <th className="pb-2.5 font-medium">Amount</th>
                    <th className="pb-2.5 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {visibleTransactions.map((tx) => {
                    const st = tx.status.toLowerCase();
                    const isCompleted =
                      st === "completed" ||
                      st === "paid" ||
                      st === "settled" ||
                      st === "released" ||
                      st === "success";
                    const isDeducted = tx.isDeduction;

                    return (
                      <tr key={tx.id} className="hover:bg-white/[0.02] transition">
                        <td className="py-3 text-slate-300 whitespace-nowrap pr-2">{tx.date}</td>
                        <td className="py-3 text-slate-200 max-w-[155px] pr-2">
                          <div className="flex items-center gap-1.5">
                            <div className="min-w-0">
                              <p className="truncate font-medium text-slate-900 dark:text-white">{tx.description}</p>
                              <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">{tx.brandName}</p>
                            </div>
                            {tx.receiptUrl && (
                              <button
                                type="button"
                                onClick={() => handleDownloadInvoice(tx.receiptUrl)}
                                title="Download Invoice"
                                className="text-purple-400 hover:text-purple-300 shrink-0 cursor-pointer"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                        <td
                          className={`py-3 font-semibold whitespace-nowrap pr-2 ${
                            isDeducted ? "text-rose-500 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"
                          }`}
                        >
                          {isDeducted ? `- ${formatINR(tx.amount)}` : `+ ${formatINR(tx.amount)}`}
                        </td>
                        <td className="py-3 text-right whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                              isDeducted
                                ? "bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/25"
                                : isCompleted
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25"
                                : "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25"
                            }`}
                          >
                            {isDeducted ? "Deducted" : tx.stageLabel}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Section: Grow More, Earn More! & Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Grow More, Earn More! */}
        <div className="lg:col-span-6 relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#2e1065] via-[#4c1d95] to-[#5b21b6] border border-purple-500/30 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 z-10">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center shrink-0">
              <Trophy className="w-7 h-7 sm:w-9 sm:h-9 text-amber-400" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg sm:text-xl font-bold text-white">Grow More, Earn More!</h3>
              <p className="text-xs text-purple-100/80 max-w-xs">
                Collaborate with top brands and turn your creativity into income.
              </p>
              <div className="pt-1.5">
                <Link
                  href="/influencer/opportunities"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-600 text-white hover:bg-purple-700 dark:bg-white dark:text-[#2e1065] dark:hover:bg-purple-50 text-xs font-bold shadow transition"
                >
                  Explore Opportunities
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Rising Bars Decorative */}
          <div className="hidden sm:flex items-end gap-1.5 h-16 pr-2 opacity-60">
            <div className="w-2.5 h-5 rounded-t bg-purple-300/60" />
            <div className="w-2.5 h-8 rounded-t bg-purple-300/70" />
            <div className="w-2.5 h-11 rounded-t bg-purple-200/80" />
            <div className="w-2.5 h-14 rounded-t bg-white" />
          </div>
        </div>

        {/* Right: Quick Links */}
        <div className="lg:col-span-6 rounded-2xl bg-[#101223] border border-white/10 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-purple-400" />
              <h2 className="text-base font-bold text-white">Quick Links</h2>
            </div>
            <Link
              href="/influencer"
              className="text-xs font-medium text-purple-300 hover:text-white inline-flex items-center gap-1"
            >
              View All
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link
              href="/influencer/opportunities"
              className="rounded-xl bg-[#161930] hover:bg-[#1d2140] border border-white/10 p-3.5 flex flex-col items-center justify-center text-center gap-2 transition"
            >
              <div className="w-9 h-9 rounded-lg bg-purple-500/20 flex items-center justify-center">
                <Handshake className="w-4 h-4 text-purple-400" />
              </div>
              <span className="text-[11px] font-medium text-slate-200 leading-tight">
                Browse Opportunities
              </span>
            </Link>

            <Link
              href="/influencer/analytics"
              className="rounded-xl bg-[#161930] hover:bg-[#1d2140] border border-white/10 p-3.5 flex flex-col items-center justify-center text-center gap-2 transition"
            >
              <div className="w-9 h-9 rounded-lg bg-sky-500/20 flex items-center justify-center">
                <BarChart3 className="w-4 h-4 text-sky-400" />
              </div>
              <span className="text-[11px] font-medium text-slate-200 leading-tight">
                View Analytics
              </span>
            </Link>

            <Link
              href="/influencer/support"
              className="rounded-xl bg-[#161930] hover:bg-[#1d2140] border border-white/10 p-3.5 flex flex-col items-center justify-center text-center gap-2 transition"
            >
              <div className="w-9 h-9 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                <Headphones className="w-4 h-4 text-emerald-400" />
              </div>
              <span className="text-[11px] font-medium text-slate-200 leading-tight">
                Contact Support
              </span>
            </Link>

            <Link
              href="/influencer/profile"
              className="rounded-xl bg-[#161930] hover:bg-[#1d2140] border border-white/10 p-3.5 flex flex-col items-center justify-center text-center gap-2 transition"
            >
              <div className="w-9 h-9 rounded-lg bg-pink-500/20 flex items-center justify-center">
                <Settings className="w-4 h-4 text-pink-400" />
              </div>
              <span className="text-[11px] font-medium text-slate-200 leading-tight">
                Update Profile
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
