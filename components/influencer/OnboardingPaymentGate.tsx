"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Loader2,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import api from "@/lib/api";
import { launchCashfreeCheckout } from "@/lib/cashfree";

interface OnboardingPaymentGateProps {
  onSuccess: () => void;
}

type PaymentMethodOption = "upi" | "dc" | "cc";

export function OnboardingPaymentGate({ onSuccess }: OnboardingPaymentGateProps) {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodOption>("upi");
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);

  const verifyOrder = async (orderId: string) => {
    setLoading(true);
    setError(null);
    setStatusMessage("Verifying payment with server...");
    try {
      const verifyRes = await api.post("/api/v1/payments/cashfree/order/verify", {
        order_id: orderId,
      });

      if (verifyRes.data?.status === "success") {
        setStatusMessage("Payment verified! Unlocking your Creator Dashboard...");
        setPendingOrderId(null);
        onSuccess();
      } else if (verifyRes.data?.status === "pending") {
        setPendingOrderId(orderId);
        setError(
          "Payment is still pending confirmation. Please wait a moment and click Retry Verification."
        );
        setStatusMessage(null);
      } else {
        setPendingOrderId(null);
        setError(
          verifyRes.data?.message || "Payment verification failed. No amount was charged."
        );
        setStatusMessage(null);
      }
    } catch (err: any) {
      if (err?.response?.status === 409) {
        onSuccess();
        return;
      }
      setError(
        err?.response?.data?.detail ||
          err?.message ||
          "Unable to verify payment status."
      );
      setStatusMessage(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const returnedOrderId = params.get("order_id");
    if (returnedOrderId) {
      window.history.replaceState({}, document.title, window.location.pathname);
      void verifyOrder(returnedOrderId);
    }
  }, []);

  const handlePayNow = async () => {
    setLoading(true);
    setError(null);
    setPendingOrderId(null);
    setStatusMessage("Creating secure Cashfree order...");
    try {
      const returnUrl =
        typeof window !== "undefined"
          ? `${window.location.origin}/influencer?order_id={order_id}`
          : undefined;

      const createRes = await api.post("/api/v1/payments/cashfree/order/create", {
        plan_id: "INFLUENCER_ONBOARDING",
        billing_cycle: "monthly",
        return_url: returnUrl,
        preferred_method: selectedMethod,
      });

      const orderId = createRes.data?.order_id;
      const paymentSessionId = createRes.data?.payment_session_id;
      if (!orderId || !paymentSessionId) {
        throw new Error("Unable to initialize Cashfree payment session.");
      }

      setStatusMessage("Opening Cashfree Checkout...");
      const checkoutResult = await launchCashfreeCheckout({
        paymentSessionId,
        redirectTarget: "_modal",
      });

      if (checkoutResult?.error) {
        const errMsg =
          typeof checkoutResult.error === "string"
            ? checkoutResult.error
            : (checkoutResult.error as { message?: string })?.message;
        setError(
          errMsg || "Payment was cancelled or failed. Please try again."
        );
        setStatusMessage(null);
        return;
      }

      await verifyOrder(orderId);
    } catch (err: any) {
      if (err?.response?.status === 409) {
        onSuccess();
        return;
      }
      setError(
        err?.response?.data?.detail ||
          err?.message ||
          "Unable to process ₹199 onboarding payment."
      );
      setStatusMessage(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl bg-[#0e101c] border border-white/15 p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="space-y-2 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#be32ff]/15 border border-[#be32ff]/30 text-[#e7b5ff] text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Final Onboarding Step
          </div>
          <h2 className="text-2xl font-bold text-white">
            Activate Your Creator Dashboard
          </h2>
          <p className="text-xs text-slate-400">
            One-time ₹199 onboarding activation fee to unlock marketplace discovery, brand collaborations, portfolio showcase, and payouts.
          </p>
        </div>

        <div className="rounded-xl bg-white/[0.03] border border-white/10 p-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400">One-Time Activation Fee</div>
            <div className="text-xl font-bold text-white mt-0.5">₹199</div>
          </div>
          <span className="text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
            Lifetime Access
          </span>
        </div>

        {/* Payment Method Selection */}
        <div className="space-y-2.5">
          <div className="text-xs font-medium text-slate-300">
            Select Payment Method
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { id: "upi" as const, label: "UPI", icon: Smartphone },
              { id: "dc" as const, label: "Debit Card", icon: CreditCard },
              { id: "cc" as const, label: "Credit Card", icon: CreditCard },
            ].map((opt) => {
              const Icon = opt.icon;
              const active = selectedMethod === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedMethod(opt.id)}
                  className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition ${
                    active
                      ? "bg-[#be32ff]/15 border-[#be32ff] text-white"
                      : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.06]"
                  }`}
                >
                  <Icon className="w-4 h-4 text-[#d877ff]" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-xs text-rose-200 flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
            {pendingOrderId && (
              <button
                type="button"
                disabled={loading}
                onClick={() => void verifyOrder(pendingOrderId)}
                className="shrink-0 px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-white font-semibold cursor-pointer"
              >
                Retry Verification
              </button>
            )}
          </div>
        )}

        {statusMessage && (
          <div className="rounded-xl bg-[#be32ff]/10 border border-[#be32ff]/30 px-3.5 py-2.5 text-xs text-[#e7b5ff] flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => void handlePayNow()}
          disabled={loading}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-sm font-semibold text-white shadow-lg shadow-purple-500/25 hover:opacity-95 transition disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Processing...
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4" /> Pay ₹199 via Cashfree
            </>
          )}
        </button>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Secured by Cashfree Payments (UPI, Debit Card, Credit Card)</span>
        </div>
      </div>
    </div>
  );
}
