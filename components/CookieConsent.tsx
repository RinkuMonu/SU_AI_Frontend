'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Cookie, Settings2, X } from 'lucide-react';

interface CookiePreferences {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
  timestamp: string;
}

const STORAGE_KEY = 'dhandagrow_cookie_consent';

function saveCookieConsent(prefs: CookiePreferences) {
  const value = encodeURIComponent(JSON.stringify(prefs));
  const maxAge = 60 * 60 * 24 * 365; // 1 year
  document.cookie = `${STORAGE_KEY}=${value}; max-age=${maxAge}; path=/; SameSite=Lax`;
  document.cookie = `dhandagrow_cookie_essential=${prefs.essential}; max-age=${maxAge}; path=/; SameSite=Lax`;
  document.cookie = `dhandagrow_cookie_analytics=${prefs.analytics}; max-age=${maxAge}; path=/; SameSite=Lax`;
  document.cookie = `dhandagrow_cookie_marketing=${prefs.marketing}; max-age=${maxAge}; path=/; SameSite=Lax`;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

function hasCookieConsent(): boolean {
  if (typeof document === 'undefined') return true;
  if (document.cookie.split('; ').some((row) => row.startsWith(`${STORAGE_KEY}=`))) {
    return true;
  }
  try {
    return Boolean(localStorage.getItem(STORAGE_KEY));
  } catch {
    return false;
  }
}

export function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    if (!hasCookieConsent()) {
      setVisible(true);
    }
  }, []);

  if (!visible) {
    return (
      <button
        type="button"
        onClick={() => {
          setShowCustomize(true);
          setVisible(true);
        }}
        aria-label="Manage cookie preferences"
        className="fixed bottom-4 right-20 z-[9998] flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0B1222]/90 hover:bg-[#141e38] border border-purple-500/30 text-xs text-slate-300 hover:text-white shadow-lg backdrop-blur-md transition-all cursor-pointer"
      >
        <Cookie className="w-3.5 h-3.5 text-purple-300" />
        <span>Cookies</span>
      </button>
    );
  }

  const handleAcceptAll = () => {
    saveCookieConsent({
      essential: true,
      analytics: true,
      marketing: true,
      timestamp: new Date().toISOString(),
    });
    setVisible(false);
  };

  const handleEssentialOnly = () => {
    saveCookieConsent({
      essential: true,
      analytics: false,
      marketing: false,
      timestamp: new Date().toISOString(),
    });
    setVisible(false);
  };

  const handleSavePreferences = () => {
    saveCookieConsent({
      essential: true,
      analytics,
      marketing,
      timestamp: new Date().toISOString(),
    });
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="fixed bottom-3 left-4 right-4 sm:left-6 sm:right-6 z-[9999] rounded-2xl rounded-bl-sm bg-gradient-to-br from-[#0e172e]/95 via-[#0B1222]/95 to-[#160f29]/95 backdrop-blur-xl border border-purple-500/35 p-3 sm:p-3.5 text-white shadow-[0_25px_70px_rgba(109,40,217,0.35)] transition-all duration-300"
    >
      {/* Speech-bubble tail on bottom-left */}
      <div className="hidden sm:block absolute -left-2 bottom-4 w-4 h-4 rotate-45 bg-[#0B1222] border-l border-b border-purple-500/35 pointer-events-none" />
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center shrink-0 hover:scale-110 hover:bg-purple-500/30 transition-all duration-300">
            <Cookie className="w-4 h-4 text-purple-300" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">We use cookies</h3>
            <p className="text-[11px] text-slate-400">Manage your privacy preferences</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleEssentialOnly}
          aria-label="Close cookie banner"
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 hover:rotate-90 transition-all duration-300 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="mt-2 text-xs text-slate-300 leading-relaxed">
        We use cookies to keep your session secure, remember preferences, and improve your experience. Read our{' '}
        <Link href="/privacy" className="text-purple-300 hover:text-purple-200 underline underline-offset-2">
          Privacy Policy
        </Link>
        .
      </p>

      {showCustomize && (
        <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
          <div className="flex items-center justify-between rounded-xl bg-white/[0.04] border border-white/10 p-3 hover:bg-white/[0.07] hover:border-purple-400/30 transition-all duration-200">
            <div>
              <div className="font-medium text-white">Essential Cookies</div>
              <div className="text-[11px] text-slate-400">Required for login &amp; core features</div>
            </div>
            <span className="text-[10px] font-medium text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full shrink-0 ml-2">
              Always On
            </span>
          </div>

          <label className="flex items-center justify-between cursor-pointer rounded-xl bg-white/[0.04] border border-white/10 p-3 hover:bg-white/[0.07] hover:border-purple-400/30 transition-all duration-200">
            <div>
              <div className="font-medium text-white">Analytics</div>
              <div className="text-[11px] text-slate-400">Helps us improve performance</div>
            </div>
            <input
              type="checkbox"
              checked={analytics}
              onChange={(e) => setAnalytics(e.target.checked)}
              className="accent-purple-500 w-4 h-4 cursor-pointer shrink-0 ml-2"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer rounded-xl bg-white/[0.04] border border-white/10 p-3 hover:bg-white/[0.07] hover:border-purple-400/30 transition-all duration-200">
            <div>
              <div className="font-medium text-white">Marketing</div>
              <div className="text-[11px] text-slate-400">Personalized offers &amp; updates</div>
            </div>
            <input
              type="checkbox"
              checked={marketing}
              onChange={(e) => setMarketing(e.target.checked)}
              className="accent-purple-500 w-4 h-4 cursor-pointer shrink-0 ml-2"
            />
          </label>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={handleAcceptAll}
          className="flex-1 md:flex-none px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 hover:-translate-y-0.5 hover:scale-[1.02] active:scale-95 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] cursor-pointer"
        >
          Accept All
        </button>
        {showCustomize ? (
          <button
            type="button"
            onClick={handleSavePreferences}
            className="flex-1 md:flex-none px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 hover:border-purple-400/40 text-white text-xs font-medium hover:-translate-y-0.5 hover:scale-[1.02] active:scale-95 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] cursor-pointer"
          >
            Save Preferences
          </button>
        ) : (
          <button
            type="button"
            onClick={handleEssentialOnly}
            className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 hover:border-purple-400/40 text-slate-200 text-xs font-medium hover:-translate-y-0.5 hover:scale-[1.02] active:scale-95 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] cursor-pointer"
          >
            Essential Only
          </button>
        )}
        <button
          type="button"
          onClick={() => setShowCustomize((prev) => !prev)}
          aria-label="Customize cookie settings"
          className="group p-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 hover:border-purple-400/40 text-slate-300 hover:text-white hover:-translate-y-0.5 active:scale-95 transition-all duration-300 cursor-pointer"
          title="Customize"
        >
          <Settings2 className="w-4 h-4 group-hover:rotate-45 transition-transform duration-300" />
        </button>
      </div>
    </div>
  );
}
