"use client";

import { useSiteTheme } from "@/components/theme/SiteThemeToggle";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DashboardSkeleton } from "@/components/ui/DashboardSkeleton";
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
  const { siteDark } = useSiteTheme();
  const isLight = !siteDark;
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

  const handleGenerateReport = async () => {
    try {
      setGeneratingReport(true);
      setUpgradeError(null);
      const reportData = await subscriptionService.getBillingReport();
      const blob = new Blob([JSON.stringify(reportData, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `billing-report-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setUpgradeSuccess("Billing report generated and downloaded successfully!");
    } catch (err: any) {
      console.warn("Failed to generate billing report:", err?.response?.status || err?.message);
      setUpgradeError(
        err?.response?.data?.detail ||
          err?.response?.data?.message ||
          "Failed to generate billing report from server."
      );
    } finally {
      setGeneratingReport(false);
    }
  };

  const toggleFeatures = (planId: string) => {
    setExpandedFeatures((prev) => ({
      [planId]: !prev[planId],
    }));
  };

  if (loading) {
    return <DashboardSkeleton route="/subscription" />;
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
  const creditsRemaining = Math.max(0, subscription.credits_remaining ?? 0);
  const creditsTotal = Math.max(
    creditsRemaining,
    subscription.credits_total ?? subscription.plan_details?.credits ?? 0
  );
  const postCreditCost = Math.max(1, subscription.credit_costs?.ai_post ?? 20);
  const reelCreditCost = Math.max(1, subscription.credit_costs?.ai_reel ?? 40);
  const postsRemainingPossible = Math.floor(creditsRemaining / postCreditCost);
  const postsTotalPossible = Math.floor(creditsTotal / postCreditCost);
  const reelsRemainingPossible = Math.floor(creditsRemaining / reelCreditCost);
  const reelsTotalPossible = Math.floor(creditsTotal / reelCreditCost);

  return (
    <div className="max-w-[1650px] w-full mx-auto space-y-8 animate-in fade-in duration-500 py-6 px-2 sm:px-4 lg:px-6">
      {/* Top Header */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-text-muted mb-2">
            <span className="whitespace-nowrap">Billing &amp; Plans</span>
            <span>/</span>
            <span className="text-white font-medium whitespace-nowrap">All Subscription Plans</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Crown className="w-5 h-5 sm:w-6 sm:h-6 text-brand-purple shrink-0" />
            <span>All Subscription Plans</span>
          </h1>
          <p className="text-text-muted text-xs sm:text-sm mt-1">
            Choose the ideal AI plan for your business scale. Upgrade, renew, or manage your active subscription.
          </p>
        </div>

        {/* Navigation Tabs (1st: Plan, 2nd: Transaction & AutoPay, 3rd: Credit) */}
        <div className="flex flex-wrap items-center gap-2 xl:justify-end min-w-0 max-w-full">
          <Link
            href="/subscription"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-white bg-brand-purple/20 border border-brand-purple/50 shadow-sm transition-all"
          >
            <Crown className="w-3.5 h-3.5 text-brand-purple" />
            <span>Plan</span>
          </Link>

          <Link
            href="/subscription/transactions"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white bg-[#0B1630] border border-white/10 hover:border-brand-purple/40 transition-all cursor-pointer shadow-sm"
          >
            <FileText className="w-3.5 h-3.5 text-brand-purple" />
            <span>Transaction &amp; AutoPay</span>
          </Link>

          <Link
            href="/subscription/credits"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white bg-[#0B1630] border border-white/10 hover:border-brand-purple/40 transition-all cursor-pointer shadow-sm"
          >
            <Zap className="w-3.5 h-3.5 text-brand-purple fill-brand-purple" />
            <span>Credit</span>
          </Link>

          <Button
            onClick={handleGenerateReport}
            disabled={generatingReport}
            variant="outline"
            className="border-white/15 bg-[#0B1630] hover:bg-[#142343] text-white text-xs shrink-0 flex items-center gap-1.5 cursor-pointer"
          >
            {generatingReport ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-400" />
            ) : (
              <Download className="w-3.5 h-3.5 text-purple-400" />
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
      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="bg-[#0B1630] border-white/10 shadow-md">
          <CardHeader className="pb-1.5 pt-3.5 px-4 sm:pt-5 sm:px-6">
            <CardTitle className="text-[11px] sm:text-xs font-medium text-slate-400 uppercase tracking-wider">Current Active Plan</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-3.5 sm:px-6 sm:pb-5">
            <div className="text-lg sm:text-2xl font-bold text-white uppercase flex items-center gap-2">
              <span>{currentPlanName}</span>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-brand-purple/20 text-purple-300 border border-brand-purple/30">
                {subscription.status}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
              Active Tier: <span className="font-semibold text-white">{subscription.plan_details?.name || currentPlanId}</span>
            </p>
          </CardContent>
        </Card>

        <Card className="bg-[#0B1630] border-white/10 shadow-md relative overflow-hidden">
          <div className="absolute right-0 top-0 w-16 h-16 bg-brand-purple/10 rounded-bl-full blur-xl pointer-events-none" />
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-400 uppercase tracking-wider">
              Credits Remaining
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-brand-purple flex items-center gap-2">
              <Zap className="h-6 w-6 fill-brand-purple" />
              {subscription.credits_remaining}
              <span className="text-sm text-slate-400 font-normal">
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

        <Card className="bg-[#0B1630] border-white/10 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-400 uppercase tracking-wider">Posts Possible</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {postsRemainingPossible}
              <span className="text-sm text-slate-400 font-normal ml-1">
                / {postsTotalPossible}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1.5">
              1 post = {postCreditCost} credits • {subscription.usage?.posts_created ?? 0} created
            </p>
          </CardContent>
        </Card>

        <Card className="bg-[#0B1630] border-white/10 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-400 uppercase tracking-wider">Reels Possible</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {reelsRemainingPossible}
              <span className="text-sm text-slate-400 font-normal ml-1">
                / {reelsTotalPossible}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1.5">
              1 reel = {reelCreditCost} credits • {subscription.usage?.reels_created ?? 0} created
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Available Plans Section */}
      <div id="available-plans-section" className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-purple shrink-0" />
              <span>Available Subscription Tiers</span>
            </h2>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              Choose the best plan for your brand and business scale. Instant activation via UPI &amp; Cards.
            </p>
          </div>

          {/* Billing Cycle Switcher */}
          <div className="bg-[#1C1335] p-1.5 rounded-2xl sm:rounded-full border border-white/10 flex flex-wrap sm:flex-nowrap items-center gap-1 w-full lg:w-auto shrink-0 shadow-inner">
            <button
              type="button"
              onClick={() => setSelectedCycle("monthly")}
              className={`flex-1 sm:flex-initial py-1.5 px-3 sm:px-4 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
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
              className={`flex-1 sm:flex-initial py-1.5 px-3 sm:px-4 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                selectedCycle === "quarterly"
                  ? "bg-gradient-to-r from-[#C026D3] to-[#9333EA] text-white shadow-md"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <span>Quarterly</span>
              <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-1.5 py-0.5 rounded-full font-bold whitespace-nowrap shrink-0">
                10% OFF
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedCycle("yearly")}
              className={`flex-1 sm:flex-initial py-1.5 px-3 sm:px-4 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                selectedCycle === "yearly"
                  ? "bg-gradient-to-r from-[#C026D3] to-[#9333EA] text-white shadow-md"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <span>Yearly</span>
              <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-1.5 py-0.5 rounded-full font-bold whitespace-nowrap shrink-0">
                20% OFF
              </span>
            </button>
          </div>
        </div>

        {/* Plan Cards Grid - Responsive 1 -> 2 -> 3 -> 5 columns with generous vertical gap for floating badges */}
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5 gap-x-4 gap-y-7 sm:gap-x-5 sm:gap-y-7 pt-4 ${
            Object.values(expandedFeatures).some(Boolean) ? "items-start" : "items-stretch"
          }`}
        >
          {mergedPlans.map((plan) => {
            const isCurrent = currentPlanId === plan.id.toUpperCase();
            const isHighlighted = highlightedPlanId === plan.id.toUpperCase();
            const priceInfo = calculatePlanPrice(plan.monthlyPrice, selectedCycle);
            const isExpanded = expandedFeatures[plan.id];
            const isProcessing = upgradingPlan === plan.id;

            return (
              <div
                key={plan.id}
                className={`group relative min-w-0 rounded-2xl xl:rounded-3xl p-5 pt-6 flex flex-col justify-between transition-all duration-300 cursor-pointer hover:-translate-y-1.5 hover:border-[#C026D3] hover:shadow-[0_12px_36px_rgba(192,38,211,0.22)] ${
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

                <div className="flex-1 flex flex-col">
                  <div className="mb-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-purple-400 uppercase tracking-wider block">
                        {plan.planBadge || "Plan"}
                      </span>
                      {isCurrent && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300 uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 shrink-0">
                          <Check className="w-3 h-3 text-emerald-400" />
                          Active
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-white mt-1 leading-snug">{plan.name}</h3>
                    <div className="mt-2.5 inline-flex items-center gap-1.5 bg-white/10 text-white text-[11px] font-medium px-2.5 py-1 rounded-xl border border-white/10 max-w-full">
                      <Zap className="w-3.5 h-3.5 text-brand-purple fill-brand-purple shrink-0" />
                      <span className="leading-snug">{plan.creditBadge}</span>
                    </div>
                  </div>

                  <p className="text-xs text-gray-400 sm:min-h-[44px] mb-3.5 leading-relaxed">
                    {plan.tagline}
                  </p>

                  {/* Pricing (Base Price) */}
                  <div className="mb-4 pb-3.5 border-b border-white/10 sm:min-h-[72px] flex flex-col justify-center">
                    {plan.monthlyPrice === 0 ? (
                      <div>
                        <div className="flex flex-wrap items-baseline gap-x-1 gap-y-0.5">
                          <span className="text-xl xl:text-2xl font-extrabold text-white">₹0</span>
                          <span className="text-[11px] text-gray-400 font-medium whitespace-nowrap">free forever</span>
                        </div>
                        <p className="text-[10.5px] text-gray-400 mt-1">No payment or card required.</p>
                      </div>
                    ) : (
                      <div>
                        <div className="flex flex-wrap items-baseline gap-x-1 gap-y-0.5">
                          <span className="text-xl xl:text-2xl font-extrabold text-white tracking-tight">
                            {formatCurrencyINR(priceInfo.displayPrice)}
                          </span>
                          <span className="text-[11px] text-gray-400 font-medium whitespace-nowrap">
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
                    <button
                      type="button"
                      title="You are currently on this plan"
                      className={`w-full h-10 px-4 py-2 border cursor-default flex items-center justify-center gap-1.5 text-xs font-bold rounded-full shadow-none transition-colors ${
                        isLight
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-white/10 text-gray-300 border-white/10"
                      }`}
                    >
                      <Check
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isLight ? "text-emerald-600" : "text-emerald-400"
                        }`}
                        strokeWidth={2.5}
                      />
                      <span>Active Plan</span>
                    </button>
                  ) : (
                    <Button
                      variant={plan.isPopular ? "default" : "outline"}
                      onClick={() => handleSelectPlan(plan)}
                      disabled={isProcessing}
                      className={`w-full py-2 rounded-full text-xs font-bold transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer ${
                        plan.isPopular
                          ? "bg-gradient-to-r from-[#C026D3] to-[#9333EA] hover:opacity-90 text-white [&_*]:!text-white shadow-md border-0"
                          : isLight
                            ? "bg-slate-100 hover:bg-slate-200 !text-slate-800 [&_*]:!text-slate-800 border border-slate-200 shadow-sm"
                            : "bg-white/10 hover:bg-white/20 text-white border-white/10 shadow-none"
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
    </div>
  );
}
