"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import {
  FileText,
  Download,
  Loader2,
  X,
  CreditCard,
  Zap,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowUpRight,
  Crown,
  Sparkles,
} from "lucide-react";
import { subscriptionService } from "@/services/subscription.service";
import Link from "next/link";

interface BillingReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BillingReportModal({ isOpen, onClose }: BillingReportModalProps) {
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [report, setReport] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchReport = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await subscriptionService.getBillingReport();
      setReport(data);
    } catch (err: any) {
      console.warn("Failed to load billing report:", err?.response?.status || err?.message);
      setError(
        err?.response?.data?.detail ||
          err?.response?.data?.message ||
          "Failed to load billing report from server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && !report && !loading && !error) {
      fetchReport();
    }
    if (isOpen) {
      setIsClosing(false);
    }
  }, [isOpen]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 210);
  };

  const handleDownload = () => {
    if (!report) return;
    try {
      setDownloading(true);
      const blob = new Blob([JSON.stringify(report, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `dhandagrow-billing-report-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download failed", err);
    } finally {
      setDownloading(false);
    }
  };

  if (!isOpen) return null;

  const currentSub = report?.current_subscription;
  const transactions = report?.payment_transactions || report?.transactions || [];

  return (
    <div
      onClick={handleClose}
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 ${
        isClosing ? "billing-backdrop-out" : "billing-backdrop-in"
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-2xl bg-gradient-to-b from-[#13172b]/95 via-[#0f1322]/98 to-[#0a0d18] border border-white/15 rounded-3xl shadow-[0_24px_80px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.08)] overflow-hidden flex flex-col max-h-[90vh] ${
          isClosing ? "billing-dialog-out" : "billing-dialog-in"
        }`}
      >
        {/* Top Glowing Accent Strip */}
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-indigo-500/70 via-fuchsia-500/85 to-pink-500/75" />

        {/* Top Header */}
        <div className="relative p-5 sm:p-6 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-[#24133e]/85 via-[#17122b]/90 to-[#29132e]/80">
          <div className="flex items-center gap-3.5">
            <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-br from-purple-500/25 via-fuchsia-500/20 to-pink-500/20 border border-purple-400/35 flex items-center justify-center text-fuchsia-300 shadow-[0_0_20px_rgba(168,85,247,0.28)]">
              <FileText className="w-5 h-5" />
              <Sparkles className="w-3 h-3 text-amber-300 absolute -top-1 -right-1 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-white tracking-tight">
                Billing &amp; Payment Report
              </h2>
              <p className="text-xs text-slate-300/80 mt-0.5">
                Audit transactions, active subscription &amp; credit ledger
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close billing report"
            onClick={handleClose}
            className="group w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-white/15 border border-white/10 hover:border-white/25 flex items-center justify-center text-slate-300 hover:text-white transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
          >
            <X className="w-4 h-4 transition-transform duration-300 group-hover:rotate-90" />
          </button>
        </div>

        {/* Modal Body */}
        <div
          data-lenis-prevent
          className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-6 custom-scrollbar"
        >
          {loading && (
            <div className="py-16 flex flex-col items-center justify-center text-center space-y-3">
              <Loader2 className="w-8 h-8 text-fuchsia-400 animate-spin" />
              <p className="text-sm text-slate-400">Generating audit report from database...</p>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-400 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
              <button
                type="button"
                onClick={fetchReport}
                className="text-xs font-semibold underline hover:no-underline ml-4 shrink-0 cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && report && (
            <>
              {/* Current Status Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {/* 1. Current Plan */}
                <div className="group relative overflow-hidden p-4 rounded-2xl bg-gradient-to-br from-[#14172b]/95 via-[#101222]/95 to-[#0b0d17] border border-white/10 hover:border-emerald-400/45 shadow-[0_8px_24px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.05)] hover:shadow-[0_12px_28px_rgba(16,185,129,0.18)] hover:-translate-y-1 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] flex flex-col justify-between">
                  <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400/80 via-teal-400/70 to-transparent" />
                  <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-300/90">Current Plan</span>
                    <span className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                      <Crown className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <div className="text-xl font-semibold text-white mt-2.5 uppercase tracking-tight">
                    {currentSub?.plan_name || currentSub?.plan_id || "FREE"}
                  </div>
                  <span className="text-[11px] text-emerald-400 mt-1.5 inline-flex items-center gap-1.5 font-medium uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
                    {currentSub?.status || "Active"}
                  </span>
                </div>

                {/* 2. AI Credits */}
                <div className="group relative overflow-hidden p-4 rounded-2xl bg-gradient-to-br from-[#1b142d]/95 via-[#111122]/95 to-[#0b0d17] border border-white/10 hover:border-purple-400/50 shadow-[0_8px_24px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.05)] hover:shadow-[0_12px_28px_rgba(192,38,211,0.22)] hover:-translate-y-1 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] flex flex-col justify-between">
                  <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-purple-500/80 via-fuchsia-500/80 to-transparent" />
                  <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-300/90">AI Credits</span>
                    <span className="w-7 h-7 rounded-lg bg-purple-500/15 border border-purple-400/35 flex items-center justify-center text-fuchsia-400 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12">
                      <Zap className="w-3.5 h-3.5 fill-fuchsia-400" />
                    </span>
                  </div>
                  <div className="text-xl font-semibold text-fuchsia-300 mt-2.5 flex items-center gap-1.5 tracking-tight">
                    <Zap className="w-4 h-4 fill-fuchsia-400 text-fuchsia-400" />
                    <span>{currentSub?.credits_remaining ?? 0}</span>
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1.5">Available for creations</span>
                </div>

                {/* 3. Billing Cycle */}
                <div className="group relative overflow-hidden p-4 rounded-2xl bg-gradient-to-br from-[#14172b]/95 via-[#101222]/95 to-[#0b0d17] border border-white/10 hover:border-indigo-400/45 shadow-[0_8px_24px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.05)] hover:shadow-[0_12px_28px_rgba(99,102,241,0.18)] hover:-translate-y-1 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] flex flex-col justify-between">
                  <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-indigo-500/80 via-blue-400/70 to-transparent" />
                  <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-300/90">Billing Cycle</span>
                    <span className="w-7 h-7 rounded-lg bg-indigo-500/15 border border-indigo-400/30 flex items-center justify-center text-indigo-300 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12">
                      <Clock className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <div className="text-xl font-semibold text-white mt-2.5 capitalize tracking-tight">
                    {currentSub?.billing_cycle || "Monthly"}
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1.5">Auto-renew cycle</span>
                </div>
              </div>

              {/* Payment Transactions Table */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-white flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-fuchsia-400" />
                    <span>Recent Payment Transactions</span>
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-purple-500/15 border border-purple-400/30 text-purple-200 font-medium">
                    {transactions.length} record{transactions.length === 1 ? "" : "s"}
                  </span>
                </div>

                {transactions.length === 0 ? (
                  <div className="relative overflow-hidden py-10 px-4 text-center rounded-2xl bg-gradient-to-b from-white/[0.03] to-white/[0.01] border border-white/10 space-y-2.5">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-35 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_75%)] bg-[radial-gradient(rgba(168,85,247,0.25)_1px,transparent_1px)] [background-size:18px_18px]"
                    />
                    <div className="relative w-11 h-11 mx-auto rounded-xl bg-purple-500/15 border border-purple-400/30 flex items-center justify-center text-fuchsia-300 shadow-[0_0_20px_rgba(168,85,247,0.22)]">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <p className="relative text-xs font-medium text-slate-200">
                      No transactions recorded yet
                    </p>
                    <p className="relative text-[11px] text-slate-400 max-w-xs mx-auto">
                      Choose any subscription plan to initiate your first payment and track invoices here.
                    </p>
                  </div>
                ) : (
                  <div
                    data-lenis-prevent
                    className="space-y-2 max-h-60 overflow-y-auto overscroll-contain pr-1 custom-scrollbar"
                  >
                    {transactions.map((tx: any, idx: number) => {
                      const isSuccess = tx.status === "success";
                      const isPending = tx.status === "pending" || tx.status === "initiated";
                      return (
                        <div
                          key={tx.order_id || tx.id}
                          style={{ animationDelay: `${idx * 40}ms` }}
                          className="p-3 rounded-xl bg-white/[0.025] hover:bg-white/[0.055] border border-white/10 hover:border-purple-400/35 flex items-center justify-between text-xs transition-all duration-200 hover:-translate-y-0.5 animate-in fade-in slide-in-from-bottom-1"
                        >
                          <div className="space-y-0.5">
                            <div className="font-mono text-slate-200 font-semibold flex items-center gap-2">
                              <span>{tx.order_id || tx.id}</span>
                              {tx.purchased_credits && (
                                <span className="text-[10px] text-purple-300 font-semibold bg-purple-500/10 px-1.5 py-0.2 rounded-full border border-purple-500/20">
                                  {tx.purchased_credits} Credits
                                </span>
                              )}
                            </div>
                            <div className="text-text-muted text-[11px]">
                              {tx.plan_name || tx.plan_id || "Plan"} &bull;{" "}
                              {tx.created_at
                                ? format(new Date(tx.created_at), "MMM d, yyyy h:mm a")
                                : "Recent"}
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="font-bold text-white text-sm">
                              ₹{(tx.amount || 0).toLocaleString("en-IN")}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${
                                isSuccess
                                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                                  : isPending
                                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                                  : "bg-red-500/20 text-red-300 border border-red-500/30"
                              }`}
                            >
                              {isSuccess ? (
                                <CheckCircle2 className="w-3 h-3" />
                              ) : isPending ? (
                                <Clock className="w-3 h-3" />
                              ) : (
                                <AlertTriangle className="w-3 h-3" />
                              )}
                              <span>{tx.status}</span>
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#090c17]/95">
          <Link
            href="/subscription"
            onClick={handleClose}
            className="group text-xs text-purple-300 hover:text-fuchsia-300 font-medium flex items-center gap-1.5 transition-colors"
          >
            <span>Manage All Subscriptions &amp; Plans</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white bg-white/[0.05] hover:bg-white/10 border border-white/10 transition-all duration-200 hover:-translate-y-0.5 active:scale-95 cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!report || downloading}
              className="group relative overflow-hidden flex-1 sm:flex-none px-3 sm:px-5 py-2 rounded-full text-[11px] sm:text-xs font-semibold text-white bg-gradient-to-r from-[#8b5cf6] via-[#c026d3] to-[#ec4899] hover:brightness-110 shadow-[0_6px_22px_rgba(192,38,211,0.4)] hover:shadow-[0_8px_28px_rgba(236,72,153,0.55)] hover:-translate-y-0.5 active:scale-95 flex items-center justify-center gap-1.5 whitespace-nowrap transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] cursor-pointer disabled:opacity-50"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 billing-btn-shimmer bg-gradient-to-r from-transparent via-white/25 to-transparent"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent"
              />
              {downloading ? (
                <Loader2 className="relative z-10 w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="relative z-10 w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
              )}
              <span className="relative z-10">Download Audit Report (JSON)</span>
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes billingBackdropIn {
          from {
            opacity: 0;
            backdrop-filter: blur(0px);
          }
          to {
            opacity: 1;
            backdrop-filter: blur(10px);
          }
        }
        @keyframes billingBackdropOut {
          from {
            opacity: 1;
            backdrop-filter: blur(10px);
          }
          to {
            opacity: 0;
            backdrop-filter: blur(0px);
          }
        }
        @keyframes billingDialogIn {
          0% {
            opacity: 0;
            transform: scale(0.84) translateY(10px);
            filter: blur(8px);
          }
          65% {
            opacity: 1;
            transform: scale(1.02) translateY(0);
            filter: blur(0px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
            filter: blur(0px);
          }
        }
        @keyframes billingDialogOut {
          0% {
            opacity: 1;
            transform: scale(1);
            filter: blur(0px);
          }
          100% {
            opacity: 0;
            transform: scale(0.86);
            filter: blur(6px);
          }
        }
        @keyframes billingBtnShimmer {
          0% {
            transform: translateX(-120%);
          }
          45%,
          100% {
            transform: translateX(120%);
          }
        }
        .billing-backdrop-in {
          animation: billingBackdropIn 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .billing-backdrop-out {
          animation: billingBackdropOut 0.21s cubic-bezier(0.4, 0, 1, 1) forwards;
        }
        .billing-dialog-in {
          animation: billingDialogIn 0.36s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .billing-dialog-out {
          animation: billingDialogOut 0.21s cubic-bezier(0.4, 0, 1, 1) forwards;
        }
        .billing-btn-shimmer {
          animation: billingBtnShimmer 3.8s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
