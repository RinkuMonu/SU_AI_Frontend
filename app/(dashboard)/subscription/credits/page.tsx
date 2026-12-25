"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { format } from "date-fns";
import {
    Zap,
    ArrowLeft,
    RefreshCw,
    Download,
    Search,
    ChevronLeft,
    ChevronRight,
    TrendingDown,
    TrendingUp,
    Sparkles,
    Layers,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Calendar,
    Crown,
    FileText,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { subscriptionService } from "@/services/subscription.service";
import { Subscription, CreditTransaction } from "@/types/subscription";
import { SubscriptionHeaderNav } from "@/components/plans/SubscriptionHeaderNav";

export default function CreditUsagePage() {
    const [subscription, setSubscription] = useState<Subscription | null>(null);
    const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Search & Filter state
    const [searchTerm, setSearchTerm] = useState("");
    const [typeFilter, setTypeFilter] = useState<"ALL" | "DEBITS" | "CREDITS">("ALL");
    const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 12;

    // Export JSON Dialog state (Scale Pop + Soft Focus animation)
    const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);
    const [isClosingExportDialog, setIsClosingExportDialog] = useState(false);
    const [exportSuccess, setExportSuccess] = useState(false);

    const fetchCreditData = async () => {
        try {
            setLoading(true);
            setError(null);
            const [sub, history] = await Promise.all([
                subscriptionService.getMySubscription(),
                subscriptionService.getCreditTransactions(),
            ]);
            setSubscription(sub);
            setTransactions(history || []);
        } catch (err: any) {
            console.error("Failed to load credit usage data", err);
            setError(err?.response?.data?.detail || "Failed to load AI token and credit usage records.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCreditData();
    }, []);

    const openExportDialog = () => {
        setExportSuccess(false);
        setIsClosingExportDialog(false);
        setIsExportDialogOpen(true);
    };

    const closeExportDialog = () => {
        if (isClosingExportDialog) return;
        setIsClosingExportDialog(true);
        setTimeout(() => {
            setIsExportDialogOpen(false);
            setIsClosingExportDialog(false);
            setExportSuccess(false);
        }, 220);
    };

    const handleExportJSON = () => {
        const payload =
            filteredTransactions.length > 0
                ? filteredTransactions
                : {
                    exported_at: new Date().toISOString(),
                    plan_id: subscription?.plan_id || "FREE",
                    summary: {
                        credits_remaining: stats.totalRemaining,
                        credits_allocated: stats.totalAllocated,
                        credits_used: stats.totalUsed,
                        posts_created: stats.postsCreated,
                        reels_created: stats.reelsCreated,
                    },
                    transactions: [],
                };
        const blob = new Blob([JSON.stringify(payload, null, 2)], {
            type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `ai-credit-usage-${new Date().toISOString().split("T")[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        setExportSuccess(true);
        setTimeout(() => {
            closeExportDialog();
        }, 450);
    };

    // Filter & Search logic
    const filteredTransactions = useMemo(() => {
        return transactions
            .filter((tx) => {
                // Filter type
                if (typeFilter === "DEBITS" && tx.amount >= 0) return false;
                if (typeFilter === "CREDITS" && tx.amount < 0) return false;

                // Search term
                if (searchTerm.trim()) {
                    const q = searchTerm.toLowerCase();
                    const matchAction = (tx.action || tx.transaction_type || tx.feature || "").toLowerCase().includes(q);
                    const matchDesc = (tx.description || "").toLowerCase().includes(q);
                    const matchId = (tx.id || "").toLowerCase().includes(q);
                    return matchAction || matchDesc || matchId;
                }

                return true;
            })
            .sort((a, b) => {
                const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
                const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
                return sortOrder === "desc" ? timeB - timeA : timeA - timeB;
            });
    }, [transactions, typeFilter, searchTerm, sortOrder]);

    // Pagination calculation
    const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / pageSize));
    const paginatedTransactions = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredTransactions.slice(start, start + pageSize);
    }, [filteredTransactions, currentPage]);

    // Statistics calculation
    const stats = useMemo(() => {
        const totalRemaining = subscription?.credits_remaining ?? 0;
        const totalAllocated = subscription?.plan_details?.credits || (totalRemaining > 0 ? totalRemaining : 100);
        const totalUsed = Math.max(0, totalAllocated - totalRemaining);
        const usedPercent = totalAllocated > 0 ? Math.min(100, Math.round((totalUsed / totalAllocated) * 100)) : 0;

        const debits = transactions.filter((t) => t.amount < 0);
        const creditsAdded = transactions.filter((t) => t.amount > 0);
        const totalTokensConsumed = Math.abs(debits.reduce((acc, t) => acc + t.amount, 0));
        const totalTokensCredited = creditsAdded.reduce((acc, t) => acc + t.amount, 0);

        return {
            totalRemaining,
            totalAllocated,
            totalUsed,
            usedPercent,
            totalTokensConsumed,
            totalTokensCredited,
            postsCreated: subscription?.usage?.posts_created ?? 0,
            reelsCreated: subscription?.usage?.reels_created ?? 0,
        };
    }, [subscription, transactions]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px] space-y-3">
                <Loader2 className="w-8 h-8 animate-spin text-brand-purple" />
                <p className="text-xs text-text-muted">Loading AI Token &amp; Credit usage records...</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-6 py-6 px-2 sm:px-4 lg:px-6 animate-in fade-in duration-300">
            {/* Top Breadcrumb & Header */}
            <div className="flex flex-col 2xl:flex-row 2xl:items-center 2xl:justify-between gap-4">
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-text-muted mb-2">
                        <Link href="/subscription" className="hover:text-white transition-colors flex items-center gap-1 whitespace-nowrap">
                            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                            <span>Billing &amp; Plans</span>
                        </Link>
                        <span>/</span>
                        <span className="text-white font-medium whitespace-nowrap">AI Token/Credit Usage</span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white flex items-center gap-2.5">
                        <Zap className="w-6 h-6 sm:w-7 sm:h-7 text-brand-purple fill-brand-purple shrink-0" />
                        <span>AI Token/Credit Usage</span>
                    </h1>
                    <p className="text-xs sm:text-sm text-text-muted mt-1.5 font-normal max-w-2xl leading-relaxed">
                        Audit your AI token consumption, remaining credit reserves, and deduction ledger per AI feature.
                    </p>
                </div>

                <div className="shrink-0">
                    <SubscriptionHeaderNav
                        activeTab="credits"
                        onRefresh={fetchCreditData}
                        refreshing={loading}
                        exportLabel="Export JSON"
                        onExport={openExportDialog}
                        showGetCredits
                    />
                </div>
            </div>

            {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl flex items-center gap-2.5">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <span className="font-normal text-sm">{error}</span>
                </div>
            )}

            {/* KPI Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Remaining Credits Card */}
                <Card className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#19132b]/95 via-[#10111f]/95 to-[#0b0d16]/95 backdrop-blur-md border border-white/10 hover:border-purple-400/50 shadow-[0_8px_28px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,255,255,0.06)] hover:shadow-[0_14px_34px_rgba(192,38,211,0.24)] hover:-translate-y-1 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]">
                    <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-purple-500/80 via-fuchsia-500/80 to-transparent opacity-85" />
                    <div className="pointer-events-none absolute -right-8 -top-8 w-24 h-24 rounded-full bg-purple-500/15 blur-2xl group-hover:bg-fuchsia-500/25 transition-colors duration-300" />
                    <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
                    <CardContent className="relative p-5 space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-300/90">Available Balance</span>
                            <span className="text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 inline-flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                Active
                            </span>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-medium text-white flex items-center gap-1.5 tracking-tight">
                                <Zap className="w-6 h-6 text-fuchsia-400 fill-fuchsia-400 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12" />
                                {stats.totalRemaining}
                            </span>
                            <span className="text-xs text-slate-400">/ {stats.totalAllocated} Total</span>
                        </div>
                        {/* Visual Bar */}
                        <div className="w-full bg-white/[0.06] h-2 rounded-full overflow-hidden border border-white/5">
                            <div
                                className="bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500 h-full rounded-full transition-all duration-500 shadow-[0_0_12px_rgba(217,70,239,0.5)]"
                                style={{
                                    width: `${stats.totalAllocated > 0 ? Math.min(100, Math.round((stats.totalRemaining / stats.totalAllocated) * 100)) : 100}%`,
                                }}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Used Credits Card */}
                <Card className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1f1714]/95 via-[#11111b]/95 to-[#0b0d16]/95 backdrop-blur-md border border-white/10 hover:border-amber-400/45 shadow-[0_8px_28px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,255,255,0.06)] hover:shadow-[0_14px_34px_rgba(245,158,11,0.18)] hover:-translate-y-1 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]">
                    <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-400/80 via-orange-400/70 to-transparent opacity-85" />
                    <div className="pointer-events-none absolute -right-8 -top-8 w-24 h-24 rounded-full bg-amber-500/15 blur-2xl group-hover:bg-amber-400/25 transition-colors duration-300" />
                    <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
                    <CardContent className="relative p-5 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-medium text-slate-300/90">Credits Consumed</span>
                            <span className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-400 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                                <TrendingDown className="w-4 h-4" />
                            </span>
                        </div>
                        <div className="text-2xl font-medium text-amber-400 flex items-baseline gap-1.5 tracking-tight">
                            <span>{stats.totalUsed}</span>
                            <span className="text-xs text-slate-400 font-normal">({stats.usedPercent}% used)</span>
                        </div>
                        <span className="text-[11px] text-slate-400 block">
                            Deducted across posts, reels, and AI tools
                        </span>
                    </CardContent>
                </Card>

                {/* Plan Allocation Card */}
                <Card className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#141728]/95 via-[#0f111c]/95 to-[#0b0d16]/95 backdrop-blur-md border border-white/10 hover:border-indigo-400/45 shadow-[0_8px_28px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,255,255,0.06)] hover:shadow-[0_14px_34px_rgba(99,102,241,0.2)] hover:-translate-y-1 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]">
                    <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-indigo-500/80 via-blue-400/70 to-transparent opacity-85" />
                    <div className="pointer-events-none absolute -right-8 -top-8 w-24 h-24 rounded-full bg-indigo-500/15 blur-2xl group-hover:bg-indigo-400/25 transition-colors duration-300" />
                    <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
                    <CardContent className="relative p-5 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-medium text-slate-300/90">Plan Credit Limit</span>
                            <span className="w-8 h-8 rounded-xl bg-indigo-500/15 border border-indigo-400/30 flex items-center justify-center text-indigo-300 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                                <Layers className="w-4 h-4" />
                            </span>
                        </div>
                        <div className="text-2xl font-medium text-white flex items-center gap-1.5 tracking-tight">
                            <span>{stats.totalAllocated}</span>
                        </div>
                        <span className="text-[11px] text-slate-400 block">
                            Plan: <span className="text-white uppercase font-medium">{subscription?.plan_id || "Free"}</span>
                        </span>
                    </CardContent>
                </Card>

                {/* Generations Summary */}
                <Card className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#101c1a]/95 via-[#0f131b]/95 to-[#0b0d16]/95 backdrop-blur-md border border-white/10 hover:border-emerald-400/45 shadow-[0_8px_28px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,255,255,0.06)] hover:shadow-[0_14px_34px_rgba(16,185,129,0.2)] hover:-translate-y-1 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]">
                    <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400/80 via-teal-400/70 to-transparent opacity-85" />
                    <div className="pointer-events-none absolute -right-8 -top-8 w-24 h-24 rounded-full bg-emerald-500/15 blur-2xl group-hover:bg-emerald-400/25 transition-colors duration-300" />
                    <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
                    <CardContent className="relative p-5 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-medium text-slate-300/90">AI Output Produced</span>
                            <span className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12">
                                <Sparkles className="w-4 h-4" />
                            </span>
                        </div>
                        <div className="text-2xl font-medium text-white flex items-baseline gap-2 tracking-tight">
                            <span>{stats.postsCreated + stats.reelsCreated}</span>
                            <span className="text-xs font-normal text-slate-400">creatives</span>
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-3">
                            <span>Posts: <span className="text-white font-medium">{stats.postsCreated}</span></span>
                            <span>•</span>
                            <span>Reels: <span className="text-white font-medium">{stats.reelsCreated}</span></span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filter and Search Bar */}
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-surface p-4 rounded-2xl border border-border">
                {/* Search */}
                <div className="relative flex-1 min-w-[220px]">
                    <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                        }}
                        placeholder="Search by action, AI feature name, or transaction description..."
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 rounded-xl text-xs text-slate-900 dark:text-white placeholder-text-muted focus:outline-none focus:border-brand-purple"
                    />
                </div>

                {/* Type Filter Buttons */}
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#150F26] p-1 rounded-xl border border-slate-200 dark:border-white/10 shrink-0 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                    {(["ALL", "DEBITS", "CREDITS"] as const).map((filter) => {
                        const label = filter === "ALL" ? "All Activity" : filter === "DEBITS" ? "Usage / Debits (-)" : "Allocations / Credits (+)";
                        return (
                            <button
                                key={filter}
                                type="button"
                                onClick={() => {
                                    setTypeFilter(filter);
                                    setCurrentPage(1);
                                }}
                                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-normal transition-all cursor-pointer whitespace-nowrap ${typeFilter === filter
                                    ? "bg-brand-purple !text-white shadow-md"
                                    : "text-slate-600 dark:text-text-muted hover:text-slate-900 dark:hover:text-white"
                                    }`}
                            >
                                {label}
                            </button>
                        );
                    })}
                </div>

                {/* Sort Order Toggle */}
                <button
                    type="button"
                    onClick={() => setSortOrder(prev => prev === "desc" ? "asc" : "desc")}
                    className="px-3 py-2 rounded-xl text-xs font-normal text-text-muted hover:text-white bg-white/[0.03] border border-white/10 transition-colors cursor-pointer shrink-0"
                >
                    {sortOrder === "desc" ? "Newest First" : "Oldest First"}
                </button>
            </div>

            {/* Credit Usage Ledger Table */}
            <Card className="bg-surface border-border overflow-hidden shadow-lg">
                {filteredTransactions.length === 0 ? (
                    <CardContent className="py-16 text-center text-text-muted space-y-3">
                        <Zap className="w-10 h-10 text-text-muted/40 mx-auto" />
                        <h3 className="text-base font-normal text-white">No credit activity found</h3>
                        <p className="text-xs text-text-muted/70 max-w-sm mx-auto">
                            {searchTerm || typeFilter !== "ALL"
                                ? "No transactions match your current search or filter criteria. Try resetting filters."
                                : "Generate AI posts, video reels, or marketing avatars to see deductions recorded in real-time."}
                        </p>
                        {(searchTerm || typeFilter !== "ALL") && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    setSearchTerm("");
                                    setTypeFilter("ALL");
                                    setCurrentPage(1);
                                }}
                                className="mt-2 text-xs border-border text-white hover:bg-surface-elevated"
                            >
                                Reset Filters
                            </Button>
                        )}
                    </CardContent>
                ) : (
                    <div className="overflow-x-auto custom-scrollbar">
                        <table className="w-full text-sm text-left text-text-muted">
                            <thead className="text-[11px] sm:text-xs uppercase bg-surface-elevated/50 text-text-muted border-b border-border">
                                <tr>
                                    <th className="px-3 py-3 sm:px-6 sm:py-4 font-normal whitespace-nowrap">Date &amp; Time</th>
                                    <th className="px-3 py-3 sm:px-6 sm:py-4 font-normal whitespace-nowrap">Feature / Activity</th>
                                    <th className="px-3 py-3 sm:px-6 sm:py-4 font-normal whitespace-nowrap">Change</th>
                                    <th className="px-3 py-3 sm:px-6 sm:py-4 font-normal whitespace-nowrap">Balance After</th>
                                    <th className="px-3 py-3 sm:px-6 sm:py-4 font-normal whitespace-nowrap text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/40">
                                {paginatedTransactions.map((tx, idx) => {
                                    const isDebit = tx.amount < 0;
                                    const displayAction = tx.action || tx.transaction_type || tx.feature || tx.description || "Credit Adjustment";

                                    return (
                                        <tr
                                            key={tx.id || idx}
                                            className="hover:bg-surface-elevated/20 transition-colors"
                                        >
                                            <td className="px-3 py-3 sm:px-6 sm:py-4 text-[11px] sm:text-xs font-mono whitespace-nowrap text-text-muted">
                                                {tx.created_at
                                                    ? format(new Date(tx.created_at), "MMM d, yyyy h:mm a")
                                                    : "Recent"}
                                            </td>
                                            <td className="px-3 py-3 sm:px-6 sm:py-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-normal text-white text-xs sm:text-sm whitespace-nowrap">
                                                        {displayAction}
                                                    </span>
                                                    {tx.description && tx.description !== displayAction && (
                                                        <span className="text-[11px] text-text-muted/70 hidden sm:inline truncate max-w-xs">
                                                            ({tx.description})
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-3 py-3 sm:px-6 sm:py-4 whitespace-nowrap">
                                                <span
                                                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-normal ${isDebit
                                                        ? "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                                                        : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                                        }`}
                                                >
                                                    {isDebit ? (
                                                        <TrendingDown className="w-3 h-3 shrink-0" />
                                                    ) : (
                                                        <TrendingUp className="w-3 h-3 shrink-0" />
                                                    )}
                                                    <span>
                                                        {tx.amount > 0 ? `+${tx.amount}` : tx.amount} Credits
                                                    </span>
                                                </span>
                                            </td>
                                            <td className="px-3 py-3 sm:px-6 sm:py-4 whitespace-nowrap">
                                                <span className="font-normal text-white font-mono text-xs">
                                                    {tx.balance_after}
                                                </span>
                                                <span className="text-[10px] text-text-muted ml-1">remaining</span>
                                            </td>
                                            <td className="px-3 py-3 sm:px-6 sm:py-4 text-right whitespace-nowrap">
                                                <span className="inline-flex items-center gap-1 text-[11px] font-normal text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                                                    <CheckCircle2 className="w-3 h-3" />
                                                    Recorded
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination Controls */}
                {filteredTransactions.length > pageSize && (
                    <div className="flex items-center justify-between px-6 py-4 bg-surface-elevated/20 border-t border-border text-xs text-text-muted">
                        <div>
                            Showing <span className="text-white">{(currentPage - 1) * pageSize + 1}</span> to{" "}
                            <span className="text-white">
                                {Math.min(currentPage * pageSize, filteredTransactions.length)}
                            </span>{" "}
                            of <span className="text-white">{filteredTransactions.length}</span> activity records
                        </div>

                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="h-8 px-2.5 border-border hover:bg-surface-elevated text-white cursor-pointer disabled:opacity-40"
                            >
                                <ChevronLeft className="w-3.5 h-3.5 mr-1" />
                                Previous
                            </Button>

                            <span className="px-2 font-normal text-white">
                                {currentPage} / {totalPages}
                            </span>

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                disabled={currentPage >= totalPages}
                                className="h-8 px-2.5 border-border hover:bg-surface-elevated text-white cursor-pointer disabled:opacity-40"
                            >
                                Next
                                <ChevronRight className="w-3.5 h-3.5 ml-1" />
                            </Button>
                        </div>
                    </div>
                )}
            </Card>

            {/* Export JSON Dialog with Scale Pop & Soft Focus animation */}
            {isExportDialogOpen && (
                <div
                    onClick={closeExportDialog}
                    style={{
                        animation: isClosingExportDialog
                            ? "exportBackdropOut 220ms ease-in forwards"
                            : "exportBackdropIn 260ms ease-out forwards",
                    }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
                >
                    <style>{`
            @keyframes exportBackdropIn {
              from { opacity: 0; backdrop-filter: blur(0px); }
              to { opacity: 1; backdrop-filter: blur(8px); }
            }
            @keyframes exportBackdropOut {
              from { opacity: 1; backdrop-filter: blur(8px); }
              to { opacity: 0; backdrop-filter: blur(0px); }
            }
            @keyframes exportScalePopIn {
              0% {
                opacity: 0;
                transform: scale(0.72) translateY(8px);
                filter: blur(6px);
              }
              70% {
                opacity: 1;
                transform: scale(1.035) translateY(-1px);
                filter: blur(0px);
              }
              100% {
                opacity: 1;
                transform: scale(1) translateY(0px);
                filter: blur(0px);
              }
            }
            @keyframes exportScalePopOut {
              0% {
                opacity: 1;
                transform: scale(1);
                filter: blur(0px);
              }
              100% {
                opacity: 0;
                transform: scale(0.72) translateY(6px);
                filter: blur(4px);
              }
            }
          `}</style>

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="export-json-dialog-title"
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            animation: isClosingExportDialog
                                ? "exportScalePopOut 220ms cubic-bezier(0.4, 0, 1, 1) forwards"
                                : "exportScalePopIn 340ms cubic-bezier(0.22, 1, 0.36, 1) forwards",
                        }}
                        className="relative w-full max-w-sm rounded-3xl bg-[#111322]/95 border border-white/15 p-6 text-center shadow-[0_24px_70px_rgba(0,0,0,0.85),0_0_45px_rgba(168,85,247,0.18)]"
                    >
                        <div className="w-11 h-11 mx-auto rounded-full bg-purple-500/15 border border-purple-400/35 flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.25)]">
                            {exportSuccess ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                            ) : (
                                <Download className="w-5 h-5 text-purple-400" />
                            )}
                        </div>

                        <h3
                            id="export-json-dialog-title"
                            className="mt-4 text-lg font-normal text-white tracking-tight"
                        >
                            {exportSuccess ? "JSON Exported" : "Export credit usage?"}
                        </h3>
                        <p className="mt-1.5 text-xs font-normal text-slate-400 leading-relaxed">
                            {filteredTransactions.length > 0
                                ? `${filteredTransactions.length} credit ledger records will be saved to "ai-credit-usage-${new Date().toISOString().split("T")[0]}.json".`
                                : `Your current plan summary and ledger snapshot will be saved as JSON.`}
                        </p>

                        <div className="mt-5 grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={closeExportDialog}
                                className="h-10 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-normal text-slate-200 hover:text-white active:scale-95 transition-all cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleExportJSON}
                                className="h-10 rounded-full bg-gradient-to-r from-[#7d36fa] via-[#be32ff] to-[#f0449b] hover:opacity-95 text-xs font-normal text-white shadow-[0_6px_22px_rgba(190,50,255,0.35)] active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                            >
                                {exportSuccess ? (
                                    <>
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        <span>Downloaded</span>
                                    </>
                                ) : (
                                    <>
                                        <Download className="w-3.5 h-3.5" />
                                        <span>Export</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}