"use client";

import React from "react";
import { RefreshCw } from "lucide-react";

export function MaintenanceScreen() {
  return (
    <div className="fixed inset-0 z-[99999] min-h-screen w-full bg-black text-white flex flex-col items-center justify-center p-6 select-none text-center space-y-5">
      <div className="space-y-2">
        <p className="text-xs font-mono uppercase tracking-[0.25em] text-amber-400">
          HTTP 503
        </p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
          Oops! Our API has exploded!
        </h1>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          Something went terribly wrong. Please try again later.
        </p>
      </div>

      <button
        type="button"
        onClick={() => window.location.reload()}
        className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-medium transition-colors cursor-pointer"
      >
        <RefreshCw className="w-3.5 h-3.5" />
        <span>Retry</span>
      </button>
    </div>
  );
}
