"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck, Lock, ArrowRight, ArrowLeft, RefreshCw,
  AlertCircle, Sparkles, Zap, CheckCircle2, Building,
  UserCheck, Crown, Gem, BadgeCheck, Receipt, X,
} from "lucide-react";
import { paymentService }        from "@/services/payment.service";
import { launchCashfreeCheckout } from "@/lib/cashfree";
import {
  AVAILABLE_PLANS, BillingCycle, PlanDefinition,
  calculatePlanPriceWithGST, formatCurrencyINR,
} from "@/lib/plan-onboarding";
import { useAuth } from "@/components/auth/AuthProvider";

/* ─── tiny keyframe injection ─────────────────────────────────── */
const STYLES = `
@keyframes float-y {
  0%,100% { transform: translateY(0px);   }
  50%      { transform: translateY(-18px); }
}
@keyframes float-x {
  0%,100% { transform: translateX(0px);  }
  50%      { transform: translateX(14px); }
}
@keyframes spin-slow {
  from { transform: rotate(0deg);   }
  to   { transform: rotate(360deg); }
}
@keyframes shimmer-move {
  from { transform: translateX(-100%); }
  to   { transform: translateX(100%);  }
}
@keyframes glow-pulse {
  0%,100% { opacity: 0.5; }
  50%      { opacity: 1;   }
}
@keyframes count-up {
  from { opacity: 0; transform: translateY(8px) scale(0.95); }
  to   { opacity: 1; transform: translateY(0)   scale(1);    }
}
`;

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router       = useRouter();
  const { user, isLoading } = useAuth();

  const paramSessionId = searchParams.get("session_id") || searchParams.get("payment_session_id") || "";
  const paramOrderId   = searchParams.get("order_id")   || searchParams.get("reference") || searchParams.get("sub_id") || "";
  const paramPlan      = (searchParams.get("plan")  || "PRO_STARTER").toUpperCase().trim();
  const paramCycle     = (searchParams.get("cycle") || searchParams.get("billing_cycle") || "monthly").toLowerCase() as BillingCycle;
  const paramAmount    = searchParams.get("amount") ? parseFloat(searchParams.get("amount") || "0") : 0;

  const [selectedPlanId, setSelectedPlanId] = useState(paramPlan);
  const [selectedCycle,  setSelectedCycle]  = useState<BillingCycle>(paramCycle);
  const [sessionId,      setSessionId]      = useState(paramSessionId);
  const [orderId,        setOrderId]        = useState(paramOrderId);
  const [isProcessing,   setIsProcessing]   = useState(false);
  const [errorMessage,   setErrorMessage]   = useState<string | null>(null);
  const [phone,          setPhone]          = useState("");
  const [mounted,        setMounted]        = useState(false);
  const [btnHover,       setBtnHover]       = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!isLoading && !user) {
      const red = `/checkout?plan=${encodeURIComponent(selectedPlanId)}&cycle=${encodeURIComponent(selectedCycle)}`;
      router.push(`/login/user?redirect=${encodeURIComponent(red)}`);
    }
  }, [user, isLoading, selectedPlanId, selectedCycle, router]);

  const activePlan: PlanDefinition =
    AVAILABLE_PLANS.find((p) => p.id === selectedPlanId) ||
    AVAILABLE_PLANS.find((p) => p.id === "PRO_STARTER") ||
    AVAILABLE_PLANS[1];

  const priceInfo    = calculatePlanPriceWithGST(activePlan.monthlyPrice, selectedCycle);
  const displayTotal = paramAmount > 0 && paramSessionId ? paramAmount : priceInfo.totalPayable;
  const displayBase  = priceInfo.basePrice;
  const displayGst   = priceInfo.gstAmount;

  useEffect(() => {
    if (user) {
      const raw   = user.phone || (user as any).phone_number || (user as any).mobile || "";
      const clean = String(raw).replace(/\D/g, "");
      if (clean) setPhone(clean.slice(-10));
    }
  }, [user]);

  const handleProceedToPayment = async () => {
    if (isProcessing) return;
    setErrorMessage(null);
    setIsProcessing(true);
    try {
      let activeSession = sessionId;
      let activeOrder   = orderId;

      if (!activeSession) {
        const res = await paymentService.createPayment(selectedPlanId, selectedCycle, phone || undefined, "AUTOPAY");
        activeSession = (res.payment_session_id || res.subscription_session_id || "").trim();
        activeOrder   = res.order_id || res.subscription_id || "";

        if (res.payment_url?.includes("cashfree.com")) {
          if (typeof window !== "undefined" && activeOrder)
            sessionStorage.setItem("pending_payment_order_id", activeOrder);
          window.location.href = res.payment_url;
          return;
        }
        if (!activeSession) throw new Error("Unable to create payment session.");
        setSessionId(activeSession);
        setOrderId(activeOrder);
      }

      if (typeof window !== "undefined" && activeOrder)
        sessionStorage.setItem("pending_payment_order_id", activeOrder);

      if (activeSession.startsWith("sub_session_")) {
        window.location.href = `https://api.cashfree.com/checkout/subscriptions?pt=${encodeURIComponent(activeSession)}`;
        return;
      }

      const result = await launchCashfreeCheckout({ paymentSessionId: activeSession, environment: "production", redirectTarget: "_self" });
      if (result.status === "SUCCESS")   { router.push(`/payment/success?order_id=${encodeURIComponent(activeOrder)}`); return; }
      if (result.status === "CANCELLED") setErrorMessage("Payment cancelled. You have not been charged.");
      if (result.status === "FAILED")    setErrorMessage(result.error || "Payment failed. Try another method.");
      setIsProcessing(false);
    } catch (err: any) {
      setErrorMessage(err?.response?.data?.detail || err?.message || "Failed to launch checkout.");
      setIsProcessing(false);
    }
  };

  const trustItems = [
    { icon: ShieldCheck, color: "text-emerald-400", border: "border-emerald-500/20", glow: "rgba(16,185,129,0.15)",  label: "RBI Compliant" },
    { icon: Zap,         color: "text-amber-400",   border: "border-amber-500/20",   glow: "rgba(245,158,11,0.15)", label: "Instant Activation" },
    { icon: Building,    color: "text-fuchsia-400",  border: "border-fuchsia-500/20", glow: "rgba(217,70,255,0.15)", label: "GST Invoice" },
    { icon: BadgeCheck,  color: "text-sky-400",      border: "border-sky-500/20",     glow: "rgba(14,165,233,0.15)", label: "256-bit SSL" },
  ];

  /* ── stagger helper ── */
  const delay = (ms: number) => ({ style: { transitionDelay: `${ms}ms`, animationDelay: `${ms}ms` } });

  return (
    <>
      <style>{STYLES}</style>

      {/* ═══ FULL-VIEWPORT NO-SCROLL SHELL ═══════════════════════════════════ */}
      <div className="fixed inset-0 bg-[#06080f] text-white overflow-hidden select-none">

        {/* ── Layered background ───────────────────────────────────────────── */}
        <div className="pointer-events-none absolute inset-0">
          {/* purple top-left */}
          <div style={{ animation: "float-y 7s ease-in-out infinite", width: 700, height: 700 }}
               className="absolute -top-48 -left-48 rounded-full bg-purple-700/12 blur-[180px]" />
          {/* pink bottom-right */}
          <div style={{ animation: "float-y 9s ease-in-out infinite", animationDelay: "3s", width: 700, height: 700 }}
               className="absolute -bottom-48 -right-48 rounded-full bg-pink-600/12 blur-[180px]" />
          {/* center indigo */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[600px] rounded-full bg-indigo-700/5 blur-[200px]" />
          {/* slow-spin ring decoration */}
          <div style={{ animation: "spin-slow 40s linear infinite" }}
               className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] rounded-full border border-white/[0.025]" />
          <div style={{ animation: "spin-slow 60s linear infinite reverse" }}
               className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full border border-white/[0.02]" />
          {/* dot grid */}
          <div className="absolute inset-0 opacity-[0.025]"
               style={{ backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.6) 1px, transparent 1px)", backgroundSize: "36px 36px" }} />
        </div>

        {/* ── Scrollable inner ─────────────────────────────────────────────── */}
        <div className="relative z-10 h-full overflow-y-auto">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-full flex flex-col">

            {/* ── Nav ─────────────────────────────────────────────────────── */}
            <div className={`flex items-center justify-between mb-8 transition-all duration-700 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-5"}`}>
              <Link href="/subscription"
                className="inline-flex items-center gap-2.5 text-sm text-gray-400 hover:text-white transition-all duration-300 group">
                <span className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center
                  group-hover:bg-white/[0.08] group-hover:border-white/20 group-hover:scale-110 transition-all duration-300">
                  <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-x-0.5" />
                </span>
                <span className="font-medium">Back to Plans</span>
              </Link>

              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/8 border border-emerald-500/20
                text-emerald-400 text-xs font-semibold backdrop-blur-sm"
                style={{ boxShadow: "0 0 20px rgba(16,185,129,0.1)" }}>
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>256-Bit SSL Secured</span>
              </div>
            </div>

            {/* ── Hero ────────────────────────────────────────────────────── */}
            <div className={`text-center mb-10 transition-all duration-700 delay-100 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-pink-500/20
                bg-gradient-to-r from-orange-500/6 via-pink-500/6 to-purple-500/6
                text-pink-400 text-xs font-bold mb-5 backdrop-blur-sm"
                style={{ boxShadow: "0 0 24px rgba(240,68,155,0.08)" }}>
                <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                DhandaGrow AI &bull; Official Secure Checkout
              </div>
              <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-none mb-1">
                Complete Your
              </h1>
              <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-tight"
                style={{ backgroundImage: "linear-gradient(90deg,#fc9a5d 0%,#f0449b 45%,#be32ff 100%)",
                         WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                Subscription Upgrade
              </h1>
              <p className="text-gray-500 text-sm mt-3 max-w-sm mx-auto leading-relaxed">
                Unlock Post Maker, HD Photoshoots, CRM automation &amp; viral reels — instantly.
              </p>
            </div>

            {/* ── Error banner ────────────────────────────────────────────── */}
            {errorMessage && (
              <div className="mb-6 p-4 rounded-2xl bg-red-500/8 border border-red-500/20 flex items-start gap-3
                text-red-300 text-sm animate-in fade-in slide-in-from-top-2 duration-300 backdrop-blur-sm">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold text-red-200">Payment Notice</p>
                  <p className="mt-0.5 text-xs text-red-300/80">{errorMessage}</p>
                </div>
                <button onClick={() => setErrorMessage(null)} className="text-red-400 hover:text-white cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* ── Main grid ───────────────────────────────────────────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start flex-1">

              {/* ════ LEFT ════ */}
              <div className={`lg:col-span-7 space-y-4 transition-all duration-700 delay-200
                ${mounted ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-8"}`}>

                {/* ── Account card ── */}
                <div
                  className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.025]
                    backdrop-blur-xl p-5 group
                    hover:border-emerald-500/30 hover:bg-white/[0.04]
                    hover:shadow-[0_8px_40px_rgba(16,185,129,0.08)]
                    transition-all duration-500 animate-in fade-in slide-in-from-left-4"
                  style={{ animationDelay: "250ms", animationFillMode: "both" }}
                >
                  {/* animated corner bloom */}
                  <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full blur-3xl pointer-events-none
                    bg-emerald-500/6 group-hover:bg-emerald-500/12 group-hover:scale-110
                    transition-all duration-700" />
                  {/* bottom-left accent */}
                  <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full blur-2xl pointer-events-none
                    bg-teal-500/4 group-hover:bg-teal-500/8 transition-all duration-700" />

                  {/* ── header row ── */}
                  <div className="flex items-center justify-between mb-5 relative z-10">
                    <div className="flex items-center gap-3">
                      {/* icon box with ring animation */}
                      <div className="relative">
                        <span className="w-9 h-9 rounded-xl flex items-center justify-center
                          bg-gradient-to-br from-emerald-500/20 to-teal-500/10
                          border border-emerald-500/25
                          group-hover:scale-110 group-hover:border-emerald-500/50
                          group-hover:shadow-[0_0_16px_rgba(16,185,129,0.3)]
                          transition-all duration-300 relative z-10 block">
                          <UserCheck className="w-4 h-4 text-emerald-400" />
                        </span>
                        {/* ping ring */}
                        <span className="absolute inset-0 rounded-xl border border-emerald-500/20 animate-ping opacity-0
                          group-hover:opacity-100 transition-opacity duration-300"
                          style={{ animationDuration: "2s" }} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white leading-none
                          group-hover:text-emerald-100 transition-colors duration-300">
                          Logged-in Account
                        </p>
                        <p className="text-[10px] text-gray-600 mt-0.5">Session verified</p>
                      </div>
                    </div>

                    {/* Active badge */}
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold
                      bg-emerald-500/10 border border-emerald-500/20 text-emerald-300
                      group-hover:border-emerald-500/40 group-hover:bg-emerald-500/15
                      group-hover:shadow-[0_0_14px_rgba(16,185,129,0.2)]
                      transition-all duration-300">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
                      </span>
                      Active
                    </div>
                  </div>

                  {/* ── info tiles ── */}
                  <div className="grid grid-cols-2 gap-3 relative z-10">
                    {[
                      { label: "Name",  value: user?.name || (user as any)?.fullName || "Valued Subscriber", icon: "👤", delay: "350ms" },
                      { label: "Email", value: user?.email || "user@example.com",                            icon: "✉️", delay: "420ms" },
                    ].map(({ label, value, icon, delay: d }) => (
                      <div key={label}
                        className="relative overflow-hidden rounded-xl p-3.5 border border-white/[0.06]
                          bg-white/[0.03]
                          hover:border-emerald-500/20 hover:bg-white/[0.055]
                          hover:-translate-y-1 hover:shadow-[0_6px_20px_rgba(16,185,129,0.06)]
                          transition-all duration-300 group/tile
                          animate-in fade-in slide-in-from-bottom-2"
                        style={{ animationDelay: d, animationFillMode: "both" }}>
                        {/* subtle inner glow on hover */}
                        <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/0
                          group-hover/tile:bg-emerald-500/5 blur-xl rounded-full
                          transition-all duration-500 pointer-events-none" />
                        {/* label row */}
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <span className="text-[9px] text-gray-600 uppercase tracking-widest font-semibold">{label}</span>
                        </div>
                        {/* value */}
                        <span className="font-bold text-white text-sm truncate block leading-snug
                          group-hover/tile:text-emerald-50 transition-colors duration-300">
                          {value}
                        </span>
                        {/* bottom accent line */}
                        <div className="absolute bottom-0 left-0 h-[2px] w-0
                          group-hover/tile:w-full bg-gradient-to-r from-emerald-500/40 to-teal-500/20
                          transition-all duration-500 rounded-b-xl" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* ── Plan card ── */}
                <div
                  className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.025]
                    backdrop-blur-xl p-6 group
                    hover:border-purple-500/30
                    hover:shadow-[0_16px_60px_rgba(139,92,246,0.14)]
                    transition-all duration-500 animate-in fade-in slide-in-from-left-4"
                  style={{ animationDelay: "350ms", animationFillMode: "both" }}
                >
                  {/* bg glows — intensify on hover */}
                  <div className="absolute -top-16 -right-16 w-64 h-64 bg-gradient-to-bl from-pink-500/12 via-purple-500/6 to-transparent rounded-full blur-3xl
                    group-hover:from-pink-500/22 group-hover:via-purple-500/12 transition-all duration-700 pointer-events-none" />
                  <div className="absolute -bottom-16 -left-16 w-56 h-56 bg-gradient-to-tr from-orange-500/8 via-amber-500/4 to-transparent rounded-full blur-3xl
                    group-hover:from-orange-500/16 transition-all duration-700 pointer-events-none" />
                  {/* center shimmer band on hover */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
                    style={{ background: "linear-gradient(135deg,rgba(139,92,246,0.04) 0%,transparent 50%,rgba(240,68,155,0.03) 100%)" }} />

                  {/* ── Plan header ── */}
                  <div className="flex items-start justify-between relative z-10 mb-5
                    animate-in fade-in slide-in-from-top-2"
                    style={{ animationDelay: "420ms", animationFillMode: "both" }}>
                    <div className="flex items-start gap-3">
                      {/* Crown icon with ping ring */}
                      <div className="relative shrink-0 mt-0.5">
                        <span className="w-9 h-9 rounded-xl flex items-center justify-center relative z-10
                          bg-gradient-to-br from-amber-500/25 to-orange-500/15
                          border border-amber-500/30
                          group-hover:scale-110 group-hover:border-amber-500/55
                          group-hover:shadow-[0_0_20px_rgba(245,158,11,0.4)]
                          transition-all duration-300 block">
                          <Crown className="w-4 h-4 text-amber-400" />
                        </span>
                        <span className="absolute inset-0 rounded-xl border border-amber-400/30 opacity-0
                          group-hover:opacity-100 animate-ping"
                          style={{ animationDuration: "2.5s" }} />
                      </div>

                      <div>
                        {/* Plan badge */}
                        <span className="inline-flex items-center text-[10px] font-black uppercase tracking-widest
                          text-pink-400 bg-pink-500/10 border border-pink-500/20 px-2.5 py-0.5 rounded-full mb-2
                          group-hover:border-pink-500/40 group-hover:bg-pink-500/16
                          group-hover:shadow-[0_0_14px_rgba(240,68,155,0.22)]
                          transition-all duration-300 animate-in fade-in slide-in-from-left-2"
                          style={{ animationDelay: "460ms", animationFillMode: "both" }}>
                          {activePlan.planBadge}
                        </span>
                        <h3 className="text-2xl font-black tracking-tight leading-none
                          text-white group-hover:text-transparent
                          transition-all duration-500"
                          style={{ backgroundImage: "linear-gradient(90deg,#ffffff 0%,#e9d5ff 100%)",
                                   WebkitBackgroundClip: "text" }}>
                          {activePlan.name} Plan
                        </h3>
                        <p className="text-xs text-gray-500 mt-1.5 max-w-[260px] leading-relaxed
                          group-hover:text-gray-400 transition-colors duration-300">
                          {activePlan.tagline}
                        </p>
                      </div>
                    </div>

                    {/* Credit badge with Sparkles icon */}
                    <div className="shrink-0 ml-2 animate-in fade-in slide-in-from-right-3"
                      style={{ animationDelay: "500ms", animationFillMode: "both" }}>
                      <span className="inline-flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-full font-bold
                        text-fuchsia-300 border border-fuchsia-500/25 whitespace-nowrap
                        bg-gradient-to-r from-fuchsia-500/12 to-purple-500/10
                        group-hover:border-fuchsia-500/50 group-hover:text-fuchsia-200
                        group-hover:shadow-[0_0_22px_rgba(217,70,255,0.28)]
                        transition-all duration-300"
                        style={{ boxShadow: "0 0 14px rgba(217,70,255,0.1)" }}>
                        <Sparkles className="w-3 h-3 animate-pulse" />
                        {activePlan.creditBadge}
                      </span>
                    </div>
                  </div>

                  {/* gradient divider — brightens on hover */}
                  <div className="h-px relative z-10 mb-4
                    bg-gradient-to-r from-transparent via-purple-500/20 to-transparent
                    group-hover:via-purple-500/45 transition-all duration-500" />

                  {/* ── Feature rows — staggered with hover effects ── */}
                  <div className="space-y-1.5 relative z-10">
                    {activePlan.highlights.map((h, i) => (
                      <div key={i}
                        className="flex items-center gap-3 py-2.5 px-3 -mx-1 rounded-xl
                          text-xs text-gray-400
                          hover:text-white hover:bg-white/[0.04] hover:translate-x-1.5
                          hover:shadow-[inset_0_0_14px_rgba(16,185,129,0.05)]
                          transition-all duration-200 group/item cursor-default
                          animate-in fade-in slide-in-from-left-3"
                        style={{ animationDelay: `${i * 70 + 520}ms`, animationFillMode: "both" }}>
                        {/* check icon */}
                        <span className="w-5 h-5 rounded-full flex items-center justify-center shrink-0
                          bg-emerald-500/12 border border-emerald-500/22
                          group-hover/item:scale-110 group-hover/item:bg-emerald-500/22
                          group-hover/item:border-emerald-500/55
                          group-hover/item:shadow-[0_0_12px_rgba(16,185,129,0.35)]
                          transition-all duration-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        </span>
                        <span className="leading-snug flex-1">{h}</span>
                        {/* arrow reveals on row hover */}
                        <ArrowRight className="w-3 h-3 text-emerald-500/0 shrink-0
                          group-hover/item:text-emerald-500/60 group-hover/item:translate-x-0.5
                          transition-all duration-200" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* ── Cashfree strip ── */}
                <div
                  className="flex items-center justify-between gap-4 px-4 py-3 rounded-xl
                    bg-white/[0.015] border border-white/[0.05] text-xs text-gray-600
                    hover:border-emerald-500/20 hover:text-gray-400
                    hover:bg-emerald-500/[0.02] hover:shadow-[0_4px_20px_rgba(16,185,129,0.05)]
                    transition-all duration-300 group
                    animate-in fade-in slide-in-from-bottom-2"
                  style={{ animationDelay: "600ms", animationFillMode: "both" }}
                >
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0
                      group-hover:scale-110 group-hover:text-emerald-400 transition-all duration-300" />
                    UPI AutoPay, Cards &amp; Net Banking — on Cashfree secure page
                  </div>
                  <span className="shrink-0 text-[10px] font-bold px-2.5 py-1 rounded-full
                    bg-emerald-500/8 text-emerald-500 border border-emerald-500/18
                    group-hover:border-emerald-500/35 group-hover:shadow-[0_0_10px_rgba(16,185,129,0.15)]
                    transition-all duration-300">
                    Cashfree Hosted
                  </span>
                </div>
              </div>

              {/* ════ RIGHT ════ */}
              <div className={`lg:col-span-5 space-y-4 transition-all duration-700 delay-300
                ${mounted ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"}`}>

                {/* ── Order Summary card ── */}
                <div
                  className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025]
                    backdrop-blur-xl p-6 group
                    hover:border-purple-500/30
                    hover:shadow-[0_16px_70px_rgba(139,92,246,0.14)]
                    transition-all duration-500
                    animate-in fade-in slide-in-from-right-4"
                  style={{ animationDelay: "300ms", animationFillMode: "both" }}
                >
                  {/* bg glows — kept top-right only, no bottom blob near button */}
                  <div className="absolute -top-16 -right-16 w-56 h-56 bg-gradient-to-bl from-pink-500/10 to-transparent rounded-full blur-3xl
                    group-hover:from-pink-500/18 transition-all duration-700 pointer-events-none" />
                  {/* center shimmer on hover */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
                    style={{ background: "linear-gradient(135deg,rgba(139,92,246,0.03) 0%,transparent 50%,rgba(240,68,155,0.02) 100%)" }} />

                  {/* ── Header ── */}
                  <div className="flex items-center gap-3 mb-6 relative z-10
                    animate-in fade-in slide-in-from-top-2"
                    style={{ animationDelay: "380ms", animationFillMode: "both" }}>
                    <div className="relative">
                      <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0
                        bg-gradient-to-br from-amber-500/25 to-orange-500/15
                        border border-amber-500/30 relative z-10 block
                        group-hover:scale-110 group-hover:border-amber-500/55
                        group-hover:shadow-[0_0_20px_rgba(245,158,11,0.35)]
                        transition-all duration-300"
                        style={{ boxShadow: "0 0 14px rgba(245,158,11,0.14)" }}>
                        <Receipt className="w-4 h-4 text-amber-400" />
                      </span>
                      <span className="absolute inset-0 rounded-xl border border-amber-400/25 opacity-0
                        group-hover:opacity-100 animate-ping"
                        style={{ animationDuration: "2.5s" }} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white leading-none
                        group-hover:text-amber-50 transition-colors duration-300">
                        Order Summary
                      </h3>
                      <p className="text-[10px] text-gray-600 mt-0.5">Review before payment</p>
                    </div>
                  </div>

                  {/* ── Plan banner ── */}
                  <div className="relative z-10 mb-5 p-4 rounded-2xl border border-white/[0.07] overflow-hidden
                    hover:border-fuchsia-500/25 hover:shadow-[0_6px_24px_rgba(217,70,255,0.1)]
                    transition-all duration-300 group/plan
                    animate-in fade-in zoom-in-95"
                    style={{ animationDelay: "440ms", animationFillMode: "both",
                             background: "linear-gradient(135deg,rgba(109,40,217,0.14) 0%,rgba(217,70,255,0.07) 50%,rgba(240,68,155,0.09) 100%)" }}>
                    {/* inner shimmer */}
                    <div className="absolute inset-0 opacity-0 group-hover/plan:opacity-100 transition-opacity duration-500 pointer-events-none"
                      style={{ background: "linear-gradient(135deg,rgba(217,70,255,0.05) 0%,rgba(240,68,155,0.04) 100%)" }} />
                    {/* top highlight */}
                    <div className="absolute top-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

                    <div className="flex items-center justify-between relative z-10">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-xl bg-fuchsia-500/18 border border-fuchsia-500/28
                          flex items-center justify-center shrink-0
                          group-hover/plan:scale-110 group-hover/plan:border-fuchsia-500/50
                          group-hover/plan:shadow-[0_0_14px_rgba(217,70,255,0.35)]
                          transition-all duration-300">
                          <Gem className="w-4 h-4 text-fuchsia-400" />
                        </span>
                        <div>
                          <span className="text-sm font-bold text-white leading-none">{activePlan.name} Plan</span>
                          <p className="text-[10px] text-gray-500 mt-0.5 leading-snug">
                            {activePlan.tagline?.split(" ").slice(0, 5).join(" ")}…
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] text-purple-300 capitalize font-bold
                        bg-purple-500/12 px-3 py-1 rounded-full border border-purple-500/22
                        group-hover/plan:border-purple-500/45 group-hover/plan:bg-purple-500/18
                        group-hover/plan:shadow-[0_0_10px_rgba(139,92,246,0.2)]
                        transition-all duration-300">
                        {selectedCycle}
                      </span>
                    </div>
                  </div>

                  {/* ── Price breakdown ── */}
                  <div className="relative z-10 animate-in fade-in slide-in-from-bottom-2"
                    style={{ animationDelay: "500ms", animationFillMode: "both" }}>

                    {/* Base row */}
                    <div className="flex justify-between items-center py-3.5 px-3 -mx-1 rounded-xl
                      border-b border-white/[0.05]
                      hover:bg-white/[0.025] hover:border-b-white/[0.08]
                      transition-all duration-200 group/row">
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-400/50 group-hover/row:bg-purple-400 transition-colors duration-200" />
                        <span className="text-sm text-gray-400 group-hover/row:text-gray-200 transition-colors duration-200">
                          Base Price
                        </span>
                      </div>
                      <span className="text-sm font-bold text-white tabular-nums">{formatCurrencyINR(displayBase)}</span>
                    </div>

                    {/* GST row */}
                    <div className="flex justify-between items-center py-3.5 px-3 -mx-1 rounded-xl
                      border-b border-white/[0.04]
                      hover:bg-white/[0.02] transition-all duration-200 group/row">
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-400/40 group-hover/row:bg-orange-400/70 transition-colors duration-200" />
                        <span className="text-xs text-gray-500 group-hover/row:text-gray-400 transition-colors duration-200">
                          GST 18%
                        </span>
                        <span className="text-[10px] text-gray-700">(CGST 9% + SGST 9%)</span>
                      </div>
                      <span className="text-xs text-gray-400 font-semibold tabular-nums">+{formatCurrencyINR(displayGst)}</span>
                    </div>

                    {/* Total row */}
                    <div className="mt-3 p-4 rounded-2xl border border-white/[0.06] relative overflow-hidden
                      hover:border-pink-500/15 hover:shadow-[0_4px_20px_rgba(240,68,155,0.08)]
                      transition-all duration-300"
                      style={{ background: "linear-gradient(135deg,rgba(139,92,246,0.08) 0%,rgba(240,68,155,0.05) 100%)" }}>
                      {/* top highlight */}
                      <div className="absolute top-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-white/12 to-transparent" />
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-0.5">Total Payable</p>
                          <p className="text-[10px] text-gray-700">Incl. all taxes &amp; GST</p>
                        </div>
                        <span className="text-3xl font-black leading-none tabular-nums"
                          style={{
                            backgroundImage: "linear-gradient(90deg,#fc9a5d 0%,#f0449b 50%,#be32ff 100%)",
                            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                            animation: "count-up 0.7s 0.6s both",
                            filter: "drop-shadow(0 0 14px rgba(240,68,155,0.45))",
                          }}>
                          {formatCurrencyINR(displayTotal)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* ── CTA Pay button ── */}
                  <div className="mt-5 relative z-10
                    animate-in fade-in slide-in-from-bottom-3"
                    style={{ animationDelay: "580ms", animationFillMode: "both" }}>
                    {/* static gradient border — no glow bleed */}
                    <div className="relative rounded-2xl p-[1.5px]"
                      style={{ background: "linear-gradient(90deg,#7d36fa 0%,#f0449b 50%,#fc9a5d 100%)" }}>
                      <button
                        type="button"
                        onClick={handleProceedToPayment}
                        disabled={isProcessing}
                        onMouseEnter={() => setBtnHover(true)}
                        onMouseLeave={() => setBtnHover(false)}
                        className="relative w-full py-4 px-8 rounded-[14px] font-black text-base text-white overflow-hidden
                          cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed tracking-wide
                          transition-all duration-300"
                        style={{
                          background: "linear-gradient(95deg,#7d36fa 0%,#a020f0 25%,#d6246e 65%,#fc9a5d 100%)",
                          boxShadow: btnHover
                            ? "0 8px 32px rgba(240,68,155,0.45), inset 0 1px 0 rgba(255,255,255,0.15)"
                            : "inset 0 1px 0 rgba(255,255,255,0.12)",
                          transform: btnHover && !isProcessing ? "translateY(-2px) scale(1.015)" : "translateY(0) scale(1)",
                        }}>
                        {/* shimmer sweep */}
                        <span
                          className="pointer-events-none absolute inset-0 rounded-[14px]"
                          style={{
                            background: "linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.22) 50%, transparent 65%)",
                            transform: btnHover ? "translateX(100%)" : "translateX(-100%)",
                            transition: "transform 0.65s ease-in-out",
                          }} />
                        {/* top specular line */}
                        <span className="pointer-events-none absolute top-0 left-8 right-8 h-px rounded-full
                          bg-gradient-to-r from-transparent via-white/35 to-transparent" />

                        <span className="relative z-10 flex items-center justify-center gap-3">
                          {isProcessing ? (
                            <><RefreshCw className="w-4 h-4 animate-spin" />Opening Secure Checkout…</>
                          ) : (
                            <>
                              <Lock
                                className="w-4 h-4"
                                style={{
                                  transition: "transform 0.3s ease",
                                  transform: btnHover ? "scale(1.12) rotate(-6deg)" : "scale(1) rotate(0deg)",
                                }} />
                              <span>Pay {formatCurrencyINR(displayTotal)} Securely</span>
                              <ArrowRight
                                className="w-4 h-4"
                                style={{
                                  transition: "transform 0.3s ease",
                                  transform: btnHover ? "translateX(5px)" : "translateX(0)",
                                }} />
                            </>
                          )}
                        </span>
                      </button>
                    </div>
                    <div className="flex items-center justify-center gap-1.5 mt-2.5">
                      <ShieldCheck className="w-3 h-3 text-emerald-500/50" />
                      <p className="text-[11px] text-gray-700">Redirects to Cashfree secure payment page</p>
                      <ShieldCheck className="w-3 h-3 text-emerald-500/50" />
                    </div>
                  </div>

                  {/* ── Trust badges ── */}
                  <div className="mt-6 pt-5 border-t border-white/[0.05] relative z-10
                    animate-in fade-in slide-in-from-bottom-2"
                    style={{ animationDelay: "660ms", animationFillMode: "both" }}>
                    <div className="flex items-center gap-2 justify-center mb-3">
                      <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/[0.06]" />
                      <p className="text-[10px] text-gray-700 uppercase tracking-widest font-semibold px-2">Secured &amp; Certified</p>
                      <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/[0.06]" />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {trustItems.map(({ icon: Icon, color, border, glow, label }, i) => (
                        <div key={i}
                          className={`relative overflow-hidden flex items-center gap-2.5 p-3 rounded-xl border ${border}
                            bg-white/[0.02] backdrop-blur-sm cursor-default group/trust
                            hover:scale-[1.04] hover:-translate-y-0.5 hover:bg-white/[0.045]
                            transition-all duration-250 animate-in fade-in zoom-in-95`}
                          style={{
                            boxShadow: `0 0 14px ${glow}`,
                            animationDelay: `${i * 65 + 720}ms`,
                            animationFillMode: "both",
                          }}>
                          {/* inner glow on hover */}
                          <div className="absolute inset-0 opacity-0 group-hover/trust:opacity-100 transition-opacity duration-300 pointer-events-none rounded-xl"
                            style={{ background: `radial-gradient(circle at 20% 50%, ${glow.replace("0.15","0.08")} 0%, transparent 70%)` }} />
                          <span className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 relative z-10
                            group-hover/trust:scale-110 transition-transform duration-200"
                            style={{ background: `${glow.replace("0.15","0.1")}`, border: `1px solid ${glow.replace("0.15","0.3")}` }}>
                            <Icon className={`w-3.5 h-3.5 ${color}`} />
                          </span>
                          <span className="text-[11px] text-gray-400 leading-tight font-medium relative z-10
                            group-hover/trust:text-white transition-colors duration-200">
                            {label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* ── Help box ── */}
                <div
                  className="relative overflow-hidden p-4 rounded-xl border border-white/[0.05]
                    bg-white/[0.01] text-center text-xs text-gray-600
                    hover:border-pink-500/18 hover:bg-pink-500/[0.025]
                    hover:shadow-[0_4px_20px_rgba(240,68,155,0.06)]
                    transition-all duration-300 group
                    animate-in fade-in slide-in-from-bottom-2"
                  style={{ animationDelay: "760ms", animationFillMode: "both" }}
                >
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{ background: "radial-gradient(ellipse at center, rgba(240,68,155,0.04) 0%, transparent 70%)" }} />
                  <span className="relative z-10">
                    Need help?{" "}
                    <a href="mailto:support@dhandagrow.com"
                      className="text-pink-500 hover:text-pink-300 hover:underline transition-colors duration-200 font-semibold">
                      support@dhandagrow.com
                    </a>
                  </span>
                </div>
              </div>
            </div>

          </div>{/* /inner */}
        </div>{/* /scrollable */}
      </div>{/* /fixed shell */}
    </>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="fixed inset-0 bg-[#06080f] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-6 h-6 animate-spin text-pink-400" />
          <span className="text-sm text-gray-400">Loading Checkout...</span>
        </div>
      </div>
    }>
      <CheckoutContent />
    </Suspense>
  );
}
