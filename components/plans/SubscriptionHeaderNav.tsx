"use client";

import React from "react";
import Link from "next/link";
import { Crown, Download, FileText, Loader2, RefreshCw, Sparkles, Zap } from "lucide-react";

export type SubscriptionNavTab = "plan" | "transactions" | "credits";

interface SubscriptionHeaderNavProps {
  activeTab: SubscriptionNavTab;
  onRefresh?: () => void;
  refreshing?: boolean;
  exportLabel?: string;
  onExport?: () => void;
  exporting?: boolean;
  showGetCredits?: boolean;
}

const NAV_TABS: Array<{
  id: SubscriptionNavTab;
  href: string;
  label: string;
  icon: "crown" | "file" | "zap";
}> = [
  { id: "plan", href: "/subscription", label: "Plan", icon: "crown" },
  {
    id: "transactions",
    href: "/subscription/transactions",
    label: "Transaction & AutoPay",
    icon: "file",
  },
  { id: "credits", href: "/subscription/credits", label: "Credit", icon: "zap" },
];

function TabIcon({ icon, active }: { icon: "crown" | "file" | "zap"; active: boolean }) {
  const colorCls = active ? "text-white" : "text-purple-400 group-hover:text-fuchsia-300";
  if (icon === "crown") {
    return (
      <Crown
        className={`w-3.5 h-3.5 transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-6 ${colorCls}`}
      />
    );
  }
  if (icon === "file") {
    return (
      <FileText
        className={`w-3.5 h-3.5 transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-3 ${colorCls}`}
      />
    );
  }
  return (
    <Zap
      className={`w-3.5 h-3.5 fill-current transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-12 ${colorCls}`}
    />
  );
}

/**
 * Shared animated navigation dock and action pill buttons for Subscription pages.
 */
export function SubscriptionHeaderNav({
  activeTab,
  onRefresh,
  refreshing = false,
  exportLabel,
  onExport,
  exporting = false,
  showGetCredits = false,
}: SubscriptionHeaderNavProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5 xl:justify-end min-w-0 max-w-full">
      {/* Frosted Segmented Navigation Dock */}
      <nav
        aria-label="Billing sections"
        className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-[#0e101d]/90 backdrop-blur-md border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_10px_28px_rgba(0,0,0,0.38)]"
      >
        {NAV_TABS.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <Link
              key={tab.id}
              href={tab.href}
              className={`group relative overflow-hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-95 ${
                isActive
                  ? "font-semibold text-white bg-gradient-to-r from-purple-600/95 via-fuchsia-600/90 to-purple-500/95 border border-fuchsia-300/35 shadow-[0_4px_18px_rgba(192,38,211,0.42),inset_0_1px_0_rgba(255,255,255,0.22)] hover:-translate-y-0.5 hover:shadow-[0_6px_24px_rgba(217,70,239,0.58)]"
                  : "font-medium text-slate-300 hover:text-white border border-transparent hover:border-purple-400/30 hover:bg-white/[0.07] hover:-translate-y-0.5"
              }`}
            >
              {/* Subtle shimmer beam on hover */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/20 to-transparent"
              />
              <TabIcon icon={tab.icon} active={isActive} />
              <span className="relative z-10">{tab.label}</span>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="relative z-10 w-1.5 h-1.5 rounded-full bg-fuchsia-200 shadow-[0_0_8px_rgba(245,208,254,0.95)] animate-pulse ml-0.5"
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Action Buttons Group */}
      <div className="inline-flex flex-wrap items-center gap-2">
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="group relative overflow-hidden inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl text-xs font-medium text-slate-100 hover:text-white bg-white/[0.045] hover:bg-cyan-500/15 backdrop-blur-md border border-white/15 hover:border-cyan-400/55 shadow-[0_4px_14px_rgba(0,0,0,0.25)] hover:shadow-[0_6px_22px_rgba(34,211,238,0.26)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-0.5 active:scale-95 disabled:opacity-55 cursor-pointer"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-cyan-200/15 to-transparent"
            />
            <RefreshCw
              className={`relative z-10 w-3.5 h-3.5 text-cyan-300 transition-transform duration-500 ease-out ${
                refreshing ? "animate-spin" : "group-hover:rotate-180"
              }`}
            />
            <span className="relative z-10">Refresh</span>
          </button>
        )}

        {onExport && exportLabel && (
          <button
            type="button"
            onClick={onExport}
            disabled={exporting}
            className="sub-export-btn group relative overflow-hidden inline-flex items-center gap-1.5 h-9 px-4 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-purple-600/35 via-fuchsia-600/30 to-indigo-600/35 hover:from-purple-500/55 hover:via-fuchsia-500/50 hover:to-pink-500/50 backdrop-blur-md border border-purple-400/45 hover:border-fuchsia-300/80 shadow-[0_4px_18px_rgba(168,85,247,0.28),inset_0_1px_0_rgba(255,255,255,0.14)] hover:shadow-[0_8px_26px_rgba(217,70,239,0.48)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-0.5 active:scale-95 disabled:opacity-55 cursor-pointer whitespace-nowrap"
          >
            {/* Ambient subtle sweep + brighter hover sweep */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 sub-btn-shimmer bg-gradient-to-r from-transparent via-white/15 to-transparent"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent"
            />
            {exporting ? (
              <Loader2 className="relative z-10 w-3.5 h-3.5 animate-spin text-fuchsia-200" />
            ) : (
              <Download className="relative z-10 w-3.5 h-3.5 text-fuchsia-300 transition-transform duration-300 ease-out group-hover:translate-y-0.5 group-hover:scale-110" />
            )}
            <span className="relative z-10">{exportLabel}</span>
          </button>
        )}

        {showGetCredits && (
          <Link
            href="/subscription"
            className="group relative overflow-hidden inline-flex items-center gap-1.5 h-9 px-4 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#C026D3] via-[#A855F7] to-[#9333EA] border border-fuchsia-300/35 shadow-[0_4px_18px_rgba(192,38,211,0.35),inset_0_1px_0_rgba(255,255,255,0.22)] hover:brightness-110 hover:-translate-y-0.5 hover:shadow-[0_8px_26px_rgba(192,38,211,0.52)] active:scale-95 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] cursor-pointer"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent"
            />
            <Sparkles className="relative z-10 w-3.5 h-3.5 transition-transform duration-300 ease-out group-hover:rotate-12 group-hover:scale-110" />
            <span className="relative z-10">Get More Credits</span>
          </Link>
        )}
      </div>

      <style jsx>{`
        @keyframes subBtnShimmer {
          0% {
            transform: translateX(-120%);
          }
          45%,
          100% {
            transform: translateX(120%);
          }
        }
        .sub-btn-shimmer {
          animation: subBtnShimmer 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
