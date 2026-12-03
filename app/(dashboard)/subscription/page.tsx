"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Loader2,
  Zap,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  ArrowRight,
  Check,
  ChevronDown,
  Crown,
  Download,
  FileText,
  CreditCard,
  Sparkles,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { subscriptionService } from "@/services/subscription.service";
import { format } from "date-fns";
import { paymentService, CreatePaymentResponse } from "@/services/payment.service";
import { Subscription, PlanConfig } from "@/types/subscription";
import {
  AVAILABLE_PLANS,
  BillingCycle,
  PlanDefinition,
  calculatePlanPrice,
  calculatePlanPriceWithGST,
  formatCurrencyINR,
  normalizePlanId,
} from "@/lib/plan-onboarding";
import { launchCashfreeCheckout } from "@/lib/cashfree";

export default function SubscriptionPage() {
  const router = useRouter();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [plans, setPlans] = useState<Record<string, PlanConfig>>({});
  const [mergedPlans, setMergedPlans] = useState<PlanDefinition[]>(AVAILABLE_PLANS);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selectedCycle, setSelectedCycle] = useState<BillingCycle>("monthly");
  const [highlightedPlanId, setHighlightedPlanId] = useState<string | null>(null);
  const [shouldScrollToPlans, setShouldScrollToPlans] = useState(false);
  const [expandedFeatures, setExpandedFeatures] = useState<Record<string, boolean>>({});
  const [upgradingPlan, setUpgradingPlan] = useState<string | null>(null);
  const [upgradeSuccess, setUpgradeSuccess] = useState<string | null>(null);
  const [upgradeError, setUpgradeError] = useState<string | null>(null);
  const [generatingReport, setGeneratingReport] = useState<boolean>(false);
  const [isExportStatementOpen, setIsExportStatementOpen] = useState<boolean>(false);
  const [isClosingExportStatement, setIsClosingExportStatement] = useState<boolean>(false);
  const [exportStatementSuccess, setExportStatementSuccess] = useState<boolean>(false);
  const [isCreatingPayment, setIsCreatingPayment] = useState<boolean>(false);
  const [paymentFailurePopup, setPaymentFailurePopup] = useState<{
    open: boolean;
    title: string;
    message: string;
  } | null>(null);

  // Reset processing and listen for Back Button / bfcache restoration
  useEffect(() => {
    if (typeof window === "undefined") return;

    const resetProcessing = () => {
      setUpgradingPlan(null);
      setIsCreatingPayment(false);
    };

    const handlePageShow = (e: PageTransitionEvent) => {
      resetProcessing();
      const pendingOrder = sessionStorage.getItem("pending_payment_order_id");
      if (pendingOrder) {
        sessionStorage.removeItem("pending_payment_order_id");
        // User pressed back button or cancelled without completing payment
        setPaymentFailurePopup({
          open: true,
          title: "Payment Not Completed",
          message: "Transaction was not completed. No amount was deducted. You can try again anytime.",
        });
      }
    };

    const handlePopState = () => {
      resetProcessing();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        setUpgradingPlan((curr) => (curr === "VERIFYING" ? curr : null));
        setIsCreatingPayment(false);
      }
    };

    window.addEventListener("pageshow", handlePageShow);
    window.addEventListener("popstate", handlePopState);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("pageshow", handlePageShow);
      window.removeEventListener("popstate", handlePopState);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(false);
      const [sub, availablePlans] = await Promise.all([
        subscriptionService.getMySubscription(),
        subscriptionService.getPlans().catch(() => null),
      ]);
      setSubscription(sub);
      setPlans(availablePlans || {});

      // Merge backend pricing dynamically
      const plansObj = availablePlans || {};
      const updated = AVAILABLE_PLANS.map((def) => {
        const beKey = Object.keys(plansObj).find(
          (k) => k.toUpperCase() === def.id.toUpperCase()
        );
        const bePlan = beKey ? plansObj[beKey] : null;
        if (bePlan && typeof bePlan.price === "number") {
          return {
            ...def,
            monthlyPrice: bePlan.price,
          };
        }
        return def;
      });
      setMergedPlans(updated);
    } catch (err) {
      console.error("Failed to load subscription data", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle URL parameters for legacy tab routing and payment status verification
  useEffect(() => {
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab");
    const planParam = params.get("plan");
    const billingParam = params.get("billing") || params.get("cycle");
    const orderId = params.get("order_id") || params.get("orderId");
    const paymentStatus = params.get("status");

    // Seamlessly redirect legacy tab query params to their dedicated subroutes
    if (tabParam === "transactions" || tabParam === "transaction") {
      router.replace("/subscription/transactions");
      return;
    } else if (tabParam === "credits" || tabParam === "usage") {
      router.replace("/subscription/credits");
      return;
    }

    if (billingParam === "monthly" || billingParam === "quarterly" || billingParam === "yearly") {
      setSelectedCycle(billingParam);
    }

    if (planParam) {
      setHighlightedPlanId(normalizePlanId(planParam));
    }

    if (
      planParam ||
      billingParam ||
      window.location.hash === "#available-plans-section"
    ) {
      setShouldScrollToPlans(true);
    }

    if (orderId) {
      verifyPaymentOrder(orderId);
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (paymentStatus === "failed" || paymentStatus === "cancelled") {
      setUpgradeError("Payment was not completed. Please try again or choose another plan.");
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [router]);

  // Smoothly scroll to available plans section once loaded when linked from pricing page
  useEffect(() => {
    if (loading || !shouldScrollToPlans) return;
    const timer = setTimeout(() => {
      const el = document.getElementById("available-plans-section");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      setShouldScrollToPlans(false);
    }, 100);
    return () => clearTimeout(timer);
  }, [loading, shouldScrollToPlans]);

  const verifyPaymentOrder = async (orderId: string) => {
    setUpgradingPlan("VERIFYING");
    setUpgradeError(null);

    try {
      const verifyRes = await paymentService.verifyPayment(orderId);
      const st = (verifyRes.status || "").toLowerCase();
      if (verifyRes.verified || st === "success" || st === "active" || st === "completed") {
        await loadData();
        setUpgradeSuccess(`Payment for order ${orderId} verified! Your plan is active.`);
      } else if (verifyRes.status === "pending") {
        setUpgradeError("Payment is currently being processed by your bank. Please check back shortly.");
      } else {
        setUpgradeError(verifyRes.message || "Payment verification failed. Please try again.");
      }
    } catch (err: any) {
      console.error("Failed to verify payment status", err);
      try {
        const latestSub = await subscriptionService.getMySubscription();
        if (latestSub && (latestSub.status || "").toLowerCase() === "active") {
          setSubscription(latestSub);
          setUpgradeSuccess("Your plan is verified and active!");
        } else {
          setUpgradeError("Unable to verify payment with server. Please retry.");
        }
      } catch (_) {
        setUpgradeError("Unable to verify payment status.");
      }
    } finally {
      setUpgradingPlan(null);
    }
  };

  const handleSelectPlan = async (plan: PlanDefinition, mode?: "ALL" | "AUTOPAY") => {
    if (isCreatingPayment) return;

    if (plan.monthlyPrice === 0 || plan.id === "FREE") {
      try {
        setIsCreatingPayment(true);
        setUpgradingPlan(plan.id);
        setUpgradeError(null);
        setUpgradeSuccess(null);
        setPaymentFailurePopup(null);

        await subscriptionService.upgradePlan("FREE");
        const updatedSub = await subscriptionService.getMySubscription();
        setSubscription(updatedSub);
        setUpgradeSuccess("Free Plan activated successfully!");
      } catch (err: any) {
        setUpgradeError(err?.message || "Failed to activate Free plan.");
      } finally {
        setIsCreatingPayment(false);
        setUpgradingPlan(null);
      }
      return;
    }

    // Navigate to dedicated checkout page where user session is loaded and verified
    router.push(`/checkout?plan=${encodeURIComponent(plan.id)}&cycle=${encodeURIComponent(selectedCycle)}`);
  };

  const openExportStatementDialog = () => {
    setExportStatementSuccess(false);
    setUpgradeError(null);
    setIsClosingExportStatement(false);
    setIsExportStatementOpen(true);
  };

  const closeExportStatementDialog = () => {
    if (generatingReport) return;
    setIsClosingExportStatement(true);
    setTimeout(() => {
      setIsExportStatementOpen(false);
      setIsClosingExportStatement(false);
      setExportStatementSuccess(false);
    }, 220);
  };

  const handleGenerateReport = async () => {
    try {
      setGeneratingReport(true);
      setUpgradeError(null);
      setExportStatementSuccess(false);

      const reportData = await subscriptionService.getBillingReport();
      const txList: any[] = Array.isArray(reportData?.payment_transactions)
        ? reportData.payment_transactions
        : [];
      const activeSub = reportData?.subscription || subscription || {};
      const planLabel = String(
        activeSub?.plan_display_name || activeSub?.plan_name || "Free Plan"
      );
      const billingStatus = String(activeSub?.status || "active");
      const billingCycle = String(activeSub?.billing_cycle || "monthly");
      const creditsRemaining =
        reportData?.credits_remaining ??
        activeSub?.credits_remaining ??
        0;

      const { default: jsPDF } = await import("jspdf");
      const { default: autoTable } = await import("jspdf-autotable");

      const doc = new jsPDF({
        orientation: "landscape",
        unit: "pt",
        format: "a4",
      });

      const pageWidth = doc.internal.pageSize.getWidth();

      // Header Banner
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, pageWidth, 84, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.text("DhandaGrow AI - Billing & Subscription Statement", 40, 38);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(203, 213, 225);
      doc.text(
        `Generated: ${format(new Date(), "dd MMM yyyy, hh:mm a")}  |  Plan: ${planLabel} (${billingCycle})  |  Status: ${billingStatus}  |  Credits Remaining: ${Number(creditsRemaining).toLocaleString()}`,
        40,
        60
      );

      // Summary Pills Row
      const totalPaid = txList
        .filter((tx) => {
          const s = String(tx?.status || "").toLowerCase();
          return s === "paid" || s === "captured" || s === "success" || s === "completed";
        })
        .reduce((acc, tx) => acc + Number(tx?.amount_rupees || 0), 0);

      autoTable(doc, {
        startY: 102,
        head: [["Current Plan", "Billing Cycle", "Account Status", "Credits Remaining", "Transactions Count", "Total Settled"]],
        body: [[
          planLabel,
          billingCycle.toUpperCase(),
          billingStatus.toUpperCase(),
          Number(creditsRemaining).toLocaleString(),
          String(txList.length),
          `Rs. ${totalPaid.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        ]],
        styles: {
          fontSize: 9,
          cellPadding: 7,
          textColor: [30, 41, 59],
          fontStyle: "bold",
        },
        headStyles: {
          fillColor: [124, 58, 237],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
        margin: { left: 40, right: 40 },
      });

      const summaryEndY = (doc as any).lastAutoTable?.finalY || 165;

      const tableRows =
        txList.length > 0
          ? txList.map((tx: any, idx: number) => {
              const dt = tx?.created_at
                ? format(new Date(tx.created_at), "dd MMM yyyy, HH:mm")
                : "-";
              const amt = Number(tx?.amount_rupees || 0).toFixed(2);
              return [
                String(idx + 1),
                dt,
                String(tx?.razorpay_order_id || tx?.order_id || tx?.id || "-"),
                String(tx?.plan_display_name || tx?.plan_name || planLabel),
                String(tx?.billing_cycle || billingCycle),
                String(tx?.payment_type || "subscription"),
                String(tx?.payment_method || tx?.method || "Online"),
                `Rs. ${amt}`,
                String(tx?.status || "pending").toUpperCase(),
              ];
            })
          : [[
              "1",
              format(new Date(), "dd MMM yyyy, HH:mm"),
              "-",
              planLabel,
              billingCycle,
              "subscription",
              "-",
              "Rs. 0.00",
              "NO TRANSACTIONS YET",
            ]];

      autoTable(doc, {
        startY: summaryEndY + 18,
        head: [["#", "Date", "Order / Ref ID", "Plan", "Cycle", "Type", "Method", "Amount", "Status"]],
        body: tableRows,
        styles: {
          fontSize: 8.5,
          cellPadding: 6,
          textColor: [30, 41, 59],
          lineColor: [226, 232, 240],
          lineWidth: 0.5,
        },
        headStyles: {
          fillColor: [30, 41, 59],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252],
        },
        margin: { left: 40, right: 40 },
      });

      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text(
          `DhandaGrow AI Billing Statement - Page ${i} of ${pageCount}`,
          40,
          doc.internal.pageSize.getHeight() - 18
        );
      }

      const fileName = `DhandaGrow_Billing_Statement_${format(new Date(), "yyyyMMdd_HHmm")}.pdf`;
      doc.save(fileName);

      setExportStatementSuccess(true);
      setUpgradeSuccess("Billing statement PDF generated and downloaded successfully!");
      setTimeout(() => {
        closeExportStatementDialog();
      }, 850);
    } catch (err: any) {
      console.error("Failed to generate billing report", err);
      setUpgradeError(
        err?.response?.data?.detail || "Failed to generate PDF billing statement."
      );
    } finally {
      setGeneratingReport(false);
    }
  };

  const toggleFeatures = (planId: string) => {
    setExpandedFeatures((prev) => ({
      ...prev,
      [planId]: !prev[planId],
    }));
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[400px] space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-brand-purple" />
        <p className="text-xs text-text-muted">Loading available subscription plans...</p>
      </div>
    );
  }

  if (error || !subscription) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-text-muted space-y-4">
        <AlertCircle className="w-12 h-12 text-red-400" />
        <p className="text-lg text-white">Unable to load subscription plans. Please try again.</p>
        <Button onClick={loadData} variant="outline" className="border-border hover:bg-surface-elevated text-white">
          Retry
        </Button>
      </div>
    );
  }

  const currentPlanId = normalizePlanId(subscription.plan_id || "FREE");
  const currentPlanName =
    mergedPlans.find((plan) => plan.id === currentPlanId)?.name || currentPlanId;

  return (
    <div className="max-w-[1650px] w-full mx-auto space-y-8 animate-in fade-in duration-500 py-6 px-2 sm:px-4 lg:px-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-text-muted mb-2">
            <span>Billing &amp; Plans</span>
            <span>/</span>
            <span className="text-white font-medium">All Subscription Plans</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Crown className="w-7 h-7 text-brand-purple" />
            <span>All Subscription Plans</span>
          </h1>
          <p className="text-text-muted text-xs sm:text-sm mt-1">
            Choose the ideal AI plan for your business scale. Upgrade, renew, or manage your active subscription.
          </p>
        </div>

        {/* Navigation Tabs (1st: Plan, 2nd: Transaction & AutoPay, 3rd: Credit) */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/subscription"
            className="group inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-white bg-brand-purple/20 border border-brand-purple/50 shadow-[0_0_16px_rgba(168,85,247,0.28)] hover:shadow-[0_0_22px_rgba(168,85,247,0.45)] transition-all duration-300 ease-out hover:-translate-y-0.5 active:scale-95"
          >
            <Crown className="w-3.5 h-3.5 text-brand-purple transition-transform duration-300 group-hover:scale-110" />
            <span>Plan</span>
          </Link>

          <Link
            href="/subscription/transactions"
            className="group inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-text-muted hover:text-white bg-surface border border-border hover:border-brand-purple/50 hover:bg-brand-purple/10 hover:shadow-[0_4px_16px_rgba(168,85,247,0.18)] transition-all duration-300 ease-out hover:-translate-y-0.5 active:scale-95 cursor-pointer shadow-sm"
          >
            <FileText className="w-3.5 h-3.5 text-brand-purple transition-transform duration-300 group-hover:scale-110" />
            <span>Transaction &amp; AutoPay</span>
          </Link>

          <Link
            href="/subscription/credits"
            className="group inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-text-muted hover:text-white bg-surface border border-border hover:border-brand-purple/50 hover:bg-brand-purple/10 hover:shadow-[0_4px_16px_rgba(168,85,247,0.18)] transition-all duration-300 ease-out hover:-translate-y-0.5 active:scale-95 cursor-pointer shadow-sm"
          >
            <Zap className="w-3.5 h-3.5 text-brand-purple fill-brand-purple transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6" />
            <span>Credit</span>
          </Link>

          <Button
            onClick={openExportStatementDialog}
            disabled={generatingReport}
            variant="outline"
            className="group border-border hover:border-purple-400/50 bg-surface hover:bg-purple-500/15 hover:shadow-[0_4px_18px_rgba(168,85,247,0.22)] text-white text-xs font-semibold shrink-0 flex items-center gap-1.5 cursor-pointer transition-all duration-300 ease-out hover:-translate-y-0.5 active:scale-95"
          >
            {generatingReport ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-400" />
            ) : (
              <Download className="w-3.5 h-3.5 text-purple-400 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110" />
            )}
            <span>Export Statement</span>
          </Button>
        </div>
      </div>

      {upgradeSuccess && (
        <div className="p-4 bg-green-500/10 border border-green-500/30 text-green-400 rounded-xl flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span className="font-medium text-sm">{upgradeSuccess}</span>
          </div>
          <Link
            href="/subscription/transactions"
            className="text-xs font-semibold underline underline-offset-2 hover:text-green-300"
          >
            View in Transaction Report →
          </Link>
        </div>
      )}

      {upgradeError && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span className="font-medium text-sm">{upgradeError}</span>
        </div>
      )}

      {/* Overview Cards Section */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-surface border-border shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-text-muted uppercase tracking-wider">Current Active Plan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white uppercase flex items-center gap-2">
              <span>{currentPlanName}</span>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-brand-purple/20 text-purple-300 border border-brand-purple/30">
                {subscription.status}
              </span>
            </div>
            <p className="text-xs text-text-muted mt-1.5 flex items-center gap-1">
              Active Tier: <span className="font-semibold text-white">{subscription.plan_details?.name || currentPlanId}</span>
            </p>
          </CardContent>
        </Card>

        <Card className="bg-surface border-border shadow-md relative overflow-hidden">
          <div className="absolute right-0 top-0 w-16 h-16 bg-brand-purple/10 rounded-bl-full blur-xl pointer-events-none" />
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-text-muted uppercase tracking-wider">
              Credits Remaining
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-brand-purple flex items-center gap-2">
              <Zap className="h-6 w-6 fill-brand-purple" />
              {subscription.credits_remaining}
              <span className="text-sm text-text-muted font-normal">
                / {subscription.credits_total ?? subscription.plan_details?.credits ?? 0}
              </span>
            </div>
            <Link
              href="/subscription/credits"
              className="text-[11px] text-purple-400 hover:text-purple-300 font-medium inline-flex items-center gap-1 mt-1"
            >
              <span>View Usage Breakdown</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </CardContent>
        </Card>

        <Card className="bg-surface border-border shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-text-muted uppercase tracking-wider">Posts Generated</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {subscription.usage?.posts_created ?? 0}
              <span className="text-sm text-text-muted font-normal ml-1">
                /{" "}
                {subscription.plan_details?.post_limit === -1
                  ? "∞"
                  : (subscription.plan_details?.post_limit ?? 0)}
              </span>
            </div>
            <p className="text-xs text-text-muted mt-1.5">
              Available this monthly cycle
            </p>
          </CardContent>
        </Card>

        <Card className="bg-surface border-border shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-text-muted uppercase tracking-wider">Reels Generated</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {subscription.usage?.reels_created ?? 0}
              <span className="text-sm text-text-muted font-normal ml-1">
                /{" "}
                {subscription.plan_details?.reel_limit === -1
                  ? "∞"
                  : (subscription.plan_details?.reel_limit ?? 0)}
              </span>
            </div>
            <p className="text-xs text-text-muted mt-1.5">
              AI videos created
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Available Plans Section */}
      <div id="available-plans-section" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-purple" />
              <span>Available Subscription Tiers</span>
            </h2>
            <p className="text-xs text-text-muted mt-0.5">
              Choose the best plan for your brand and business scale. Instant activation via UPI &amp; Cards.
            </p>
          </div>

          {/* Billing Cycle Switcher */}
          <div className="bg-[#1C1335] p-1.5 rounded-full border border-white/10 flex items-center gap-1 w-full sm:w-auto shadow-inner">
            <button
              type="button"
              onClick={() => setSelectedCycle("monthly")}
              className={`py-1.5 px-4 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                selectedCycle === "monthly"
                  ? "bg-gradient-to-r from-[#C026D3] to-[#9333EA] text-white shadow-md"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setSelectedCycle("quarterly")}
              className={`py-1.5 px-4 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                selectedCycle === "quarterly"
                  ? "bg-gradient-to-r from-[#C026D3] to-[#9333EA] text-white shadow-md"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <span>Quarterly</span>
              <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                10% OFF
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedCycle("yearly")}
              className={`py-1.5 px-4 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                selectedCycle === "yearly"
                  ? "bg-gradient-to-r from-[#C026D3] to-[#9333EA] text-white shadow-md"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <span>Yearly</span>
              <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                20% OFF
              </span>
            </button>
          </div>
        </div>

        {/* Plan Cards Grid - 5 Columns in Single Line */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 xl:gap-4">
          {mergedPlans.map((plan) => {
            const isCurrent = currentPlanId === plan.id.toUpperCase();
            const isHighlighted = highlightedPlanId === plan.id.toUpperCase();
            const priceInfo = calculatePlanPrice(plan.monthlyPrice, selectedCycle);
            const isExpanded = expandedFeatures[plan.id];
            const isProcessing = upgradingPlan === plan.id;

            return (
              <div
                key={plan.id}
                className={`relative rounded-3xl p-4.5 pt-6 xl:p-5 xl:pt-6 flex flex-col justify-between transition-all duration-300 ${
                  isHighlighted && !isCurrent
                    ? "bg-gradient-to-b from-[#251545] to-[#120B24] border-2 border-[#f0449b] ring-2 ring-[#f0449b]/40 shadow-[0_0_32px_rgba(240,68,155,0.28)]"
                    : plan.isPopular
                    ? "bg-gradient-to-b from-[#251545] to-[#120B24] border-2 border-[#C026D3] shadow-[0_0_30px_rgba(192,38,211,0.2)]"
                    : isCurrent
                    ? "bg-[#18102E] border-2 border-emerald-500/50 shadow-lg"
                    : "bg-[#140D26] border border-white/10 hover:border-white/20 shadow-md"
                }`}
              >
                {/* Popular or Current Badge */}
                {plan.isPopular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#C026D3] to-[#9333EA] text-white text-[10px] font-extrabold uppercase px-3 py-0.5 rounded-full shadow-md tracking-wider whitespace-nowrap z-10">
                    Most Popular
                  </div>
                )}
                {isCurrent && !plan.isPopular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-500 text-black text-[10px] font-extrabold uppercase px-3 py-0.5 rounded-full shadow-md tracking-wider whitespace-nowrap z-10">
                    Current Plan
                  </div>
                )}

                <div>
                  <div className="mb-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-purple-400 uppercase tracking-wider block">
                        {plan.planBadge || "Plan"}
                      </span>
                      {isCurrent && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300 uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30">
                          <Check className="w-3 h-3 text-emerald-400" />
                          Active
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-bold text-white mt-0.5">{plan.name}</h3>
                    <div className="mt-2 inline-flex items-center gap-1.5 bg-white/10 text-white text-[10.5px] xl:text-[11px] font-medium px-2.5 py-1 rounded-full border border-white/10 max-w-full">
                      <Zap className="w-3 h-3 text-brand-purple fill-brand-purple shrink-0" />
                      <span className="truncate">{plan.creditBadge}</span>
                    </div>
                  </div>

                  <p className="text-[11.5px] xl:text-xs text-gray-400 min-h-[34px] mb-3 leading-snug line-clamp-2">
                    {plan.tagline}
                  </p>

                  {/* Pricing (Base Price) */}
                  <div className="mb-4 pb-3.5 border-b border-white/10">
                    {plan.monthlyPrice === 0 ? (
                      <div>
                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl xl:text-3xl font-extrabold text-white">₹0</span>
                          <span className="text-xs text-gray-400 font-medium">free forever</span>
                        </div>
                        <p className="text-[11px] text-gray-400 mt-1">No payment or card required.</p>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl xl:text-3xl font-extrabold text-white tracking-tight">
                            {formatCurrencyINR(priceInfo.displayPrice)}
                          </span>
                          <span className="text-[11px] xl:text-xs text-gray-400 font-medium">
                            {selectedCycle === "monthly"
                              ? "/month"
                              : selectedCycle === "quarterly"
                              ? "/quarter"
                              : "/year"}
                          </span>
                        </div>

                        {selectedCycle !== "monthly" && (
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="text-[11px] text-gray-500 line-through">
                              {formatCurrencyINR(plan.monthlyPrice)}/mo
                            </span>
                            <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                              {selectedCycle === "quarterly" ? "Save 10%" : "Save 20%"}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Feature Highlights */}
                  <div className="space-y-2 mb-4">
                    <span className="text-[10.5px] font-bold text-gray-400 uppercase tracking-wider block">
                      Key Highlights
                    </span>
                    {plan.highlights.map((highlight, idx) => (
                      <div key={idx} className="flex items-start gap-1.5 text-[11.5px] xl:text-xs text-gray-300">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span className="leading-tight">{highlight}</span>
                      </div>
                    ))}
                  </div>

                  {/* Expanded Features */}
                  {isExpanded && (
                    <div className="space-y-1.5 mb-4 pt-3 border-t border-white/10 animate-in fade-in duration-200">
                      <span className="text-[10.5px] font-bold text-purple-400 uppercase tracking-wider block">
                        All Features Included
                      </span>
                      {plan.allFeatures.map((feat, idx) => (
                        <div key={idx} className="flex items-start gap-1.5 text-[11.5px] xl:text-xs text-gray-300">
                          <Check className="w-3.5 h-3.5 text-[#C026D3] shrink-0 mt-0.5" />
                          <span className="leading-tight">{feat}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-3 pt-4 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => toggleFeatures(plan.id)}
                    className="text-purple-400 hover:text-purple-300 text-xs font-medium flex items-center justify-between w-full cursor-pointer transition-colors"
                  >
                    <span>{isExpanded ? "Hide features" : "View all features"}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isCurrent ? (
                    <Button
                      disabled
                      className="w-full py-2 bg-white/10 text-gray-300 border border-white/10 cursor-default flex items-center justify-center gap-1.5 text-xs font-bold rounded-full"
                    >
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Active Plan
                    </Button>
                  ) : (
                    <Button
                      onClick={() => handleSelectPlan(plan)}
                      disabled={isProcessing}
                      className={`w-full py-2 rounded-full text-xs font-bold transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer ${
                        plan.isPopular
                          ? "bg-gradient-to-r from-[#C026D3] to-[#9333EA] hover:opacity-90 text-white"
                          : "bg-white/10 hover:bg-white/20 text-white"
                      }`}
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                          <span>Processing...</span>
                        </>
                      ) : (
                        <span>{plan.monthlyPrice === 0 ? "Select Free" : "Upgrade"}</span>
                      )}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Payment Failure / Cancelled Popup Dialog */}
      {paymentFailurePopup?.open && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-sm bg-[#151124] border border-red-500/30 rounded-2xl p-6 shadow-2xl text-center space-y-4 animate-in zoom-in-95">
            <div className="w-12 h-12 mx-auto rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400">
              <AlertCircle className="w-6 h-6 text-red-400" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-white">
                {paymentFailurePopup.title}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {paymentFailurePopup.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setPaymentFailurePopup(null);
                setUpgradingPlan(null);
                setIsCreatingPayment(false);
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-xs font-semibold shadow-lg transition-all active:scale-98 cursor-pointer"
            >
              OK, Try Again
            </button>
          </div>
        </div>
      )}

      {/* Animated Export Statement PDF Dialog (Scale Pop + Soft Focus) */}
      {isExportStatementOpen && (
        <div
          onClick={closeExportStatementDialog}
          className={`fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/65 ${
            isClosingExportStatement ? "sub-export-backdrop-out" : "sub-export-backdrop-in"
          }`}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-[360px] rounded-3xl bg-[#111322]/95 border border-white/15 p-6 text-center shadow-[0_24px_70px_rgba(0,0,0,0.65)] ${
              isClosingExportStatement ? "sub-export-dialog-out" : "sub-export-dialog-in"
            }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center mx-auto mb-3.5">
              {exportStatementSuccess ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 animate-in zoom-in duration-200" />
              ) : generatingReport ? (
                <Loader2 className="w-5 h-5 text-purple-400 animate-spin" />
              ) : (
                <FileText className="w-5 h-5 text-purple-400" />
              )}
            </div>

            <h3 className="text-base font-bold text-white tracking-tight">
              {exportStatementSuccess ? "Statement Downloaded!" : "Export Statement as PDF?"}
            </h3>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              {exportStatementSuccess ? (
                "Your billing & subscription statement PDF has been downloaded."
              ) : (
                <>
                  Download your{" "}
                  <span className="text-slate-200 font-medium">
                    Billing &amp; Subscription Statement
                  </span>{" "}
                  including active plan, credits, and transaction history as a formatted PDF file.
                </>
              )}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={closeExportStatementDialog}
                disabled={generatingReport}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition-all duration-200 hover:-translate-y-0.5 active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleGenerateReport}
                disabled={generatingReport || exportStatementSuccess}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-fuchsia-500 hover:from-purple-400 hover:to-fuchsia-400 text-xs font-semibold text-white shadow-lg shadow-purple-500/30 transition-all duration-200 hover:-translate-y-0.5 active:scale-95 disabled:opacity-60 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {generatingReport ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Exporting...</span>
                  </>
                ) : exportStatementSuccess ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Exported</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span>Export PDF</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes subExportBackdropIn {
          from {
            opacity: 0;
            backdrop-filter: blur(0px);
          }
          to {
            opacity: 1;
            backdrop-filter: blur(10px);
          }
        }
        @keyframes subExportBackdropOut {
          from {
            opacity: 1;
            backdrop-filter: blur(10px);
          }
          to {
            opacity: 0;
            backdrop-filter: blur(0px);
          }
        }
        @keyframes subExportScalePopIn {
          0% {
            opacity: 0;
            transform: scale(0.72);
            filter: blur(8px);
          }
          65% {
            opacity: 1;
            transform: scale(1.035);
            filter: blur(0px);
          }
          100% {
            opacity: 1;
            transform: scale(1);
            filter: blur(0px);
          }
        }
        @keyframes subExportScalePopOut {
          0% {
            opacity: 1;
            transform: scale(1);
            filter: blur(0px);
          }
          100% {
            opacity: 0;
            transform: scale(0.72);
            filter: blur(6px);
          }
        }
        .sub-export-backdrop-in {
          animation: subExportBackdropIn 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .sub-export-backdrop-out {
          animation: subExportBackdropOut 0.22s cubic-bezier(0.4, 0, 1, 1) forwards;
        }
        .sub-export-dialog-in {
          animation: subExportScalePopIn 0.36s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .sub-export-dialog-out {
          animation: subExportScalePopOut 0.22s cubic-bezier(0.4, 0, 1, 1) forwards;
        }
      `}</style>
    </div>
  );
}
