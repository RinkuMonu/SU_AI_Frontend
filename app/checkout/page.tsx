"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  CreditCard,
  Check,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  AlertCircle,
  Sparkles,
  Zap,
  Smartphone,
  CheckCircle2,
  Building,
  UserCheck,
  Mail,
  Phone,
  Star,
  Crown,
} from "lucide-react";
import { paymentService } from "@/services/payment.service";
import { subscriptionService } from "@/services/subscription.service";
import { launchCashfreeCheckout } from "@/lib/cashfree";
import {
  AVAILABLE_PLANS,
  BillingCycle,
  PlanDefinition,
  calculatePlanPriceWithGST,
  formatCurrencyINR,
} from "@/lib/plan-onboarding";
import { useAuth } from "@/components/auth/AuthProvider";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const paramSessionId = searchParams.get("session_id") || searchParams.get("payment_session_id") || "";
  const paramOrderId = searchParams.get("order_id") || searchParams.get("reference") || searchParams.get("sub_id") || "";
  const paramPlan = (searchParams.get("plan") || "PRO_STARTER").toUpperCase().trim();
  const paramCycle = (searchParams.get("cycle") || searchParams.get("billing_cycle") || "monthly").toLowerCase() as BillingCycle;
  const paramAmount = searchParams.get("amount") ? parseFloat(searchParams.get("amount") || "0") : 0;
  const paramMode = (searchParams.get("mode") || "AUTOPAY").toUpperCase() as "ALL" | "AUTOPAY";

  const [selectedPlanId, setSelectedPlanId] = useState<string>(paramPlan);
  const [selectedCycle, setSelectedCycle] = useState<BillingCycle>(paramCycle);
  const [paymentMode, setPaymentMode] = useState<"ALL" | "AUTOPAY">(paramMode);
  const [sessionId, setSessionId] = useState<string>(paramSessionId);
  const [orderId, setOrderId] = useState<string>(paramOrderId);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [phone, setPhone] = useState<string>("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!isLoading && !user) {
      const redirectUrl = `/checkout?plan=${encodeURIComponent(selectedPlanId)}&cycle=${encodeURIComponent(selectedCycle)}`;
      router.push(`/login/user?redirect=${encodeURIComponent(redirectUrl)}`);
    }
  }, [user, isLoading, selectedPlanId, selectedCycle, router]);

  const activePlan: PlanDefinition =
    AVAILABLE_PLANS.find((p) => p.id === selectedPlanId) ||
    AVAILABLE_PLANS.find((p) => p.id === "PRO_STARTER") ||
    AVAILABLE_PLANS[1];

  const priceInfo = calculatePlanPriceWithGST(activePlan.monthlyPrice, selectedCycle);
  const displayTotal = paramAmount > 0 && paramSessionId ? paramAmount : priceInfo.totalPayable;
  const displayBase = priceInfo.basePrice;
  const displayGst = priceInfo.gstAmount;

  useEffect(() => {
    if (user) {
      const rawUserPhone = user.phone || (user as any).phone_number || (user as any).mobile || "";
      const uPhone = String(rawUserPhone).replace(/\D/g, "");
      if (uPhone) setPhone(uPhone.slice(-10));
    }
  }, [user]);

  const handleProceedToPayment = async () => {
    if (isProcessing) return;
    setErrorMessage(null);
    setIsProcessing(true);

    try {
      let activeSession = sessionId;
      let activeOrder = orderId;

      if (!activeSession) {
        const createRes = await paymentService.createPayment(
          selectedPlanId,
          selectedCycle,
          phone || undefined,
          "AUTOPAY"
        );

        activeSession = (createRes.payment_session_id || createRes.subscription_session_id || "").trim();
        activeOrder = createRes.order_id || createRes.subscription_id || "";

        if (createRes.payment_url && createRes.payment_url.includes("cashfree.com")) {
          if (typeof window !== "undefined" && activeOrder) {
            sessionStorage.setItem("pending_payment_order_id", activeOrder);
          }
          window.location.href = createRes.payment_url;
          return;
        }

        if (activeSession) {
          setSessionId(activeSession);
          setOrderId(activeOrder);
        } else {
          throw new Error("Unable to create Cashfree payment session. Please retry.");
        }
      }

      if (typeof window !== "undefined" && activeOrder) {
        sessionStorage.setItem("pending_payment_order_id", activeOrder);
      }

      if (activeSession.startsWith("sub_session_")) {
        window.location.href = `https://api.cashfree.com/checkout/subscriptions?pt=${encodeURIComponent(activeSession)}`;
        return;
      }

      const result = await launchCashfreeCheckout({
        paymentSessionId: activeSession,
        environment: "production",
        redirectTarget: "_self",
      });

      if (result.status === "SUCCESS") {
        router.push(`/payment/success?order_id=${encodeURIComponent(activeOrder)}`);
        return;
      }
      if (result.status === "CANCELLED") {
        setErrorMessage("Payment was cancelled. You have not been charged. You can retry whenever ready.");
        setIsProcessing(false);
        return;
      }
      if (result.status === "FAILED") {
        setErrorMessage(result.error || "Payment was not successful. Please try another card or UPI.");
        setIsProcessing(false);
        return;
      }
    } catch (err: any) {
      console.error("Checkout execution error:", err);
      const detail = err?.response?.data?.detail || err?.message || "Failed to launch payment checkout.";
      setErrorMessage(detail);
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070913] text-white py-10 px-4 sm:px-6 lg:px-8 relative overflow-hidden selection:bg-pink-500 selection:text-white">
      {/* Background Ambience */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-fuchsia-600/10 blur-[160px] rounded-full pointer-events-none animate-pulse" style={{ animationDuration: "6s" }} />
      <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-orange-500/10 blur-[160px] rounded-full pointer-events-none animate-pulse" style={{ animationDuration: "8s", animationDelay: "2s" }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-purple-600/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Navigation / Header */}
        <div
          className={`flex items-center justify-between pb-8 border-b border-white/10 mb-8 transition-all duration-700 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}`}
        >
          <Link
            href="/subscription"
            className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-all duration-200 group hover:-translate-x-0.5"
          >
            <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" />
            <span>Back to Plans</span>
          </Link>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold shadow-[0_0_12px_rgba(16,185,129,0.15)]">
            <Lock className="w-3.5 h-3.5" />
            <span>256-Bit SSL Bank Grade Security</span>
          </div>
        </div>

        {/* Title & Subtitle */}
        <div
          className={`text-center mb-10 transition-all duration-700 delay-100 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-orange-500/10 via-pink-500/10 to-purple-500/10 border border-pink-500/20 text-pink-400 text-xs font-bold mb-4 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>DhandaGrow AI • Official Checkout</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Complete Your{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff]">
              Subscription Upgrade
            </span>
          </h1>
          <p className="text-gray-400 text-sm sm:text-base mt-3 max-w-lg mx-auto leading-relaxed">
            Unlock AI Post Maker, HD Photoshoots, CRM automation, and high-conversion reels for your business.
          </p>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-start gap-3 text-red-300 text-sm animate-in fade-in slide-in-from-top-2 duration-300">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">Payment Notification</p>
              <p className="mt-0.5 text-xs text-red-200/90">{errorMessage}</p>
            </div>
          </div>
        )}

        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Left Column */}
          <div
            className={`md:col-span-7 space-y-6 transition-all duration-700 delay-200 ${mounted ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-6"}`}
          >
            {/* Account Card */}
            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-xl space-y-3 hover:border-white/20 hover:bg-white/[0.05] transition-all duration-300 group">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-300 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform duration-300" />
                  <span>Logged in Account Session</span>
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/20 shadow-[0_0_8px_rgba(16,185,129,0.15)]">
                  ● Active Session
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                <div>
                  <span className="text-gray-400 block text-[11px] mb-0.5">Subscriber Name</span>
                  <span className="font-semibold text-white">{user?.name || (user as any)?.fullName || "Valued Subscriber"}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[11px] mb-0.5">Email Address</span>
                  <span className="font-semibold text-white truncate block">{user?.email || "user@example.com"}</span>
                </div>
              </div>
            </div>

            {/* Plan Details Card */}
            <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-xl relative overflow-hidden hover:border-purple-500/30 hover:shadow-[0_0_30px_rgba(190,50,255,0.1)] transition-all duration-300 group">
              {/* Glow top-right */}
              <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-pink-500/10 to-transparent rounded-full blur-2xl pointer-events-none" />

              <div className="flex items-start justify-between relative z-10">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Crown className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform duration-300" />
                    <span className="text-xs font-bold uppercase tracking-wider text-pink-400">
                      {activePlan.planBadge}
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold text-white">{activePlan.name} Plan</h3>
                  <p className="text-xs text-gray-400 mt-1">{activePlan.tagline}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs px-2.5 py-1 rounded-full bg-fuchsia-500/10 text-fuchsia-300 border border-fuchsia-500/20 font-semibold shadow-[0_0_10px_rgba(217,70,255,0.15)]">
                    {activePlan.creditBadge}
                  </span>
                </div>
              </div>

              {/* Highlights with stagger */}
              <div className="mt-5 pt-5 border-t border-white/10 space-y-2.5 relative z-10">
                {activePlan.highlights.map((h, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2.5 text-xs text-gray-300 hover:text-white transition-colors duration-200"
                    style={{ animationDelay: `${i * 60 + 300}ms` }}
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Cashfree info strip */}
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between text-xs text-gray-400 hover:border-white/10 transition-all duration-300">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Payment options (UPI AutoPay, Cards, Bank Account) are selected on Cashfree</span>
              </div>
              <span className="text-[11px] font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 shrink-0 ml-2">
                Cashfree Hosted
              </span>
            </div>
          </div>

          {/* Right Column — Order Summary */}
          <div
            className={`md:col-span-5 space-y-6 transition-all duration-700 delay-300 ${mounted ? "opacity-100 translate-x-0" : "opacity-0 translate-x-6"}`}
          >
            <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-xl relative overflow-hidden hover:border-purple-500/20 hover:shadow-[0_0_40px_rgba(190,50,255,0.08)] transition-all duration-300">
              {/* Background glow inside card */}
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-purple-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />

              <h3 className="text-base font-bold text-white mb-4 pb-3 border-b border-white/10 relative z-10 flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-400" />
                Order Summary
              </h3>

              {/* Price Breakdown */}
              <div className="space-y-3 text-xs relative z-10">
                <div className="flex justify-between text-gray-300 hover:text-white transition-colors duration-200">
                  <span>{activePlan.name} Plan ({selectedCycle})</span>
                  <span className="font-semibold text-white">{formatCurrencyINR(displayBase)}</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>18% GST (CGST 9% + SGST 9%)</span>
                  <span>{formatCurrencyINR(displayGst)}</span>
                </div>
                <div className="pt-3 border-t border-white/10 flex justify-between items-baseline">
                  <div>
                    <span className="text-sm font-bold text-white block">Total Payable</span>
                    <span className="text-[11px] text-gray-400">Inclusive of all taxes</span>
                  </div>
                  <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff]">
                    {formatCurrencyINR(displayTotal)}
                  </span>
                </div>
              </div>

              {/* Pay Now Button */}
              <div className="mt-6 pt-2 relative z-10">
                <button
                  type="button"
                  onClick={handleProceedToPayment}
                  disabled={isProcessing}
                  className="w-full py-3.5 px-6 rounded-xl font-bold text-sm text-white relative overflow-hidden
                    bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff]
                    hover:shadow-[0_0_30px_rgba(240,68,155,0.5)] hover:scale-[1.02]
                    active:scale-[0.98] transition-all duration-300
                    shadow-lg shadow-pink-500/25
                    flex items-center justify-center gap-2 cursor-pointer
                    disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 group"
                >
                  {/* Shimmer sweep */}
                  <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out bg-gradient-to-r from-transparent via-white/15 to-transparent" />

                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin relative z-10" />
                      <span className="relative z-10">Opening Secure Checkout...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 relative z-10 group-hover:scale-110 transition-transform duration-300" />
                      <span className="relative z-10">Proceed to Pay {formatCurrencyINR(displayTotal)}</span>
                      <ArrowRight className="w-4 h-4 relative z-10 transition-transform duration-300 group-hover:translate-x-0.5" />
                    </>
                  )}
                </button>
              </div>

              {/* Guarantee Notes */}
              <div className="mt-5 space-y-2.5 text-[11px] text-gray-400 border-t border-white/10 pt-4 relative z-10">
                {[
                  { icon: ShieldCheck, color: "text-emerald-400", text: "RBI Compliant Cashfree Payment Gateway" },
                  { icon: Zap, color: "text-amber-400", text: "Instant Plan Activation & Credits Credited" },
                  { icon: Building, color: "text-fuchsia-400", text: "Official GST Tax Invoice sent to your email" },
                ].map(({ icon: Icon, color, text }, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 hover:text-gray-200 transition-colors duration-200"
                    style={{ animationDelay: `${i * 80 + 400}ms` }}
                  >
                    <Icon className={`w-3.5 h-3.5 ${color} shrink-0`} />
                    <span>{text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Help Box */}
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 text-center text-xs text-gray-400 hover:border-pink-500/20 hover:bg-pink-500/5 transition-all duration-300">
              Need assistance? Email us at{" "}
              <a href="mailto:support@dhandagrow.com" className="text-pink-400 hover:text-pink-300 hover:underline transition-colors duration-200">
                support@dhandagrow.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#070913] flex items-center justify-center text-white">
          <div className="flex items-center gap-3 text-sm text-gray-400">
            <RefreshCw className="w-5 h-5 animate-spin text-pink-400" />
            <span>Loading Checkout...</span>
          </div>
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
