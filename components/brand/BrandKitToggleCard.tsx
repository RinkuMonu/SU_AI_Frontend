"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  ExternalLink, 
  Palette, 
  Type, 
  MessageSquare, 
  Loader2, 
  ChevronRight,
  ShieldCheck,
  Building2
} from "lucide-react";
import { listBrandKits } from "@/services/brand.service";
import { businessService } from "@/services/business.service";
import { BrandKit } from "@/types/brand";
import { Business } from "@/types";
import { isBrandKitComplete } from "@/lib/brand-kit";
import { useAuth } from "@/components/auth/AuthProvider";

export interface BrandKitToggleCardProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  onBrandKitLoaded?: (brandKit: BrandKit | null, isComplete: boolean) => void;
  compact?: boolean;
  title?: string;
  description?: string;
  className?: string;
}

function AnimatedBrandSwitch({
  enabled,
  onToggle,
  showLabel = true,
}: {
  enabled: boolean;
  onToggle: () => void;
  showLabel?: boolean;
}) {
  const [pulseKey, setPulseKey] = useState(0);

  const handleClick = () => {
    setPulseKey((k) => k + 1);
    onToggle();
  };

  return (
    <div className="flex items-center gap-2.5 self-end sm:self-auto shrink-0">
      {showLabel && (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider border transition-all duration-300 ${
            enabled
              ? "brandkit-on-badge text-purple-800 bg-purple-100 border-purple-300 shadow-xs dark:text-fuchsia-200 dark:bg-purple-500/20 dark:border-purple-400/45 dark:shadow-[0_0_14px_rgba(192,38,211,0.3)]"
              : "text-slate-600 bg-slate-100 border-slate-300 dark:text-slate-400 dark:bg-white/[0.04] dark:border-white/10"
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
              enabled
                ? "bg-purple-600 dark:bg-fuchsia-300 shadow-[0_0_8px_rgba(147,51,234,0.55)] dark:shadow-[0_0_8px_rgba(240,171,252,0.95)] animate-pulse scale-110"
                : "bg-slate-500 scale-90"
            }`}
          />
          <span>{enabled ? "ON" : "OFF"}</span>
        </span>
      )}

      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label="Toggle Brand Kit auto-apply"
        onClick={handleClick}
        className={`group relative inline-flex h-7 w-12 sm:h-8 sm:w-14 shrink-0 cursor-pointer items-center rounded-full p-1 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-[1.04] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400/70 ${
          enabled
            ? "bg-gradient-to-r from-[#8b5cf6] via-[#c026d3] to-[#ec4899] border border-fuchsia-300/45 shadow-[0_0_22px_rgba(192,38,211,0.52),inset_0_1px_1px_rgba(255,255,255,0.28)]"
            : "bg-[#141726] border border-white/15 hover:border-purple-400/45 shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)]"
        }`}
      >
        {/* Expanding Ripple Glow Ring on Toggle */}
        {pulseKey > 0 && (
          <span
            key={pulseKey}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 rounded-full animate-ping opacity-35 ${
              enabled ? "bg-fuchsia-400" : "bg-slate-400"
            }`}
            style={{ animationIterationCount: 1, animationDuration: "450ms" }}
          />
        )}

        {/* Shimmer sweep when ON */}
        {enabled && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
          >
            <span className="block h-full w-full -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/30 to-transparent" />
          </span>
        )}

        {/* Spring-animated Thumb with Stretch on Press */}
        <span
          aria-hidden="true"
          className={`pointer-events-none relative z-10 flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.4),0_0_10px_rgba(255,255,255,0.45)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-active:w-6 sm:group-active:w-7 ${
            enabled
              ? "translate-x-5 sm:translate-x-6 group-active:translate-x-4 sm:group-active:translate-x-5"
              : "translate-x-0"
          }`}
        >
          <Sparkles
            className={`w-3 h-3 transition-all duration-300 ${
              enabled
                ? "text-fuchsia-600 scale-100 rotate-0 opacity-100"
                : "text-slate-400 scale-75 -rotate-90 opacity-0 absolute"
            }`}
          />
          <span
            className={`h-1.5 w-1.5 rounded-full bg-slate-400 transition-all duration-300 ${
              enabled ? "scale-0 opacity-0 absolute" : "scale-100 opacity-75"
            }`}
          />
        </span>
      </button>
    </div>
  );
}

export function BrandKitToggleCard({
  enabled,
  onChange,
  onBrandKitLoaded,
  compact = false,
  title = "Use My Brand Kit",
  description = "Automatically apply your brand's colors, typography, tone, and logo to this generation.",
  className = "",
}: BrandKitToggleCardProps) {
  const { user } = useAuth();
  const [brandKits, setBrandKits] = useState<BrandKit[]>([]);
  const [brandKit, setBrandKit] = useState<BrandKit | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const mountedRef = useRef(true);
  const lastUserIdRef = useRef<string | undefined>(user?.id);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Fetch Brand Kit whenever enabled becomes true or user changes
  useEffect(() => {
    // Reset if user changed
    if (user?.id !== lastUserIdRef.current) {
      lastUserIdRef.current = user?.id;
      setBrandKits([]);
      setBrandKit(null);
      setBusiness(null);
      setHasLoaded(false);
    }

    if (!enabled && hasLoaded) {
      return;
    }

    let isSubscribed = true;

    async function loadData() {
      setIsLoading(true);
      setFetchError(null);
      try {
        const [kitsRes, bizRes] = await Promise.allSettled([
          listBrandKits(),
          businessService.getMyBusiness(),
        ]);

        if (!isSubscribed || !mountedRef.current) return;

        const kitsList = kitsRes.status === "fulfilled" && Array.isArray(kitsRes.value) ? kitsRes.value : [];
        const savedId = typeof window !== "undefined" ? localStorage.getItem("su_selected_brand_kit_id") : null;
        const matchedKit = savedId
          ? kitsList.find((k) => String(k.id || (k as any)._id || "") === savedId)
          : undefined;
        const loadedBrand = matchedKit || kitsList[0] || null;
        const loadedBiz = bizRes.status === "fulfilled" ? bizRes.value : null;

        setBrandKits(kitsList);
        setBrandKit(loadedBrand);
        setBusiness(loadedBiz);
        setHasLoaded(true);

        const loadedPresence =
          (typeof window !== "undefined"
            ? localStorage.getItem("business_online_presence") || sessionStorage.getItem("business_online_presence")
            : null) ||
          (user as any)?.online_presence ||
          (user as any)?.business_online_presence ||
          (loadedBiz as any)?.online_presence ||
          (loadedBiz as any)?.business_online_presence ||
          "";

        const isPresenceLinked =
          loadedPresence === "website" ||
          loadedPresence === "google_maps" ||
          loadedPresence === "marketplace" ||
          loadedPresence === "b2b" ||
          Boolean(loadedBiz?.website) ||
          Boolean((user as any)?.google_maps_url) ||
          Boolean((loadedBiz as any)?.google_maps_url);

        const complete = isBrandKitComplete(loadedBrand, loadedBiz) || isPresenceLinked;
        if (onBrandKitLoaded) {
          onBrandKitLoaded(loadedBrand, complete);
        }
      } catch (err: any) {
        if (!isSubscribed || !mountedRef.current) return;
        console.warn("Failed to load Brand Kit:", err);
        setFetchError("Unable to load Brand Kit details.");
        if (onBrandKitLoaded) {
          onBrandKitLoaded(null, false);
        }
      } finally {
        if (isSubscribed && mountedRef.current) {
          setIsLoading(false);
        }
      }
    }

    loadData();

    return () => {
      isSubscribed = false;
    };
  }, [enabled, user?.id]);

  // Online presence detection (website, google_maps, marketplace, b2b)
  const currentPresence =
    (typeof window !== "undefined"
      ? localStorage.getItem("business_online_presence") || sessionStorage.getItem("business_online_presence")
      : null) ||
    (user as any)?.online_presence ||
    (user as any)?.business_online_presence ||
    (business as any)?.online_presence ||
    "";

  const isOnlinePresenceLinked =
    currentPresence === "website" ||
    currentPresence === "google_maps" ||
    currentPresence === "marketplace" ||
    currentPresence === "b2b" ||
    Boolean(business?.website) ||
    Boolean((user as any)?.google_maps_url) ||
    Boolean((business as any)?.google_maps_url);

  const handleSelectBrandKit = (kitId: string) => {
    const selected = brandKits.find((k) => String(k.id || (k as any)._id || "") === kitId) || null;
    setBrandKit(selected);
    if (typeof window !== "undefined" && kitId) {
      localStorage.setItem("su_selected_brand_kit_id", kitId);
    }
    const nextComplete = isBrandKitComplete(selected, business) || isOnlinePresenceLinked;
    if (onBrandKitLoaded) {
      onBrandKitLoaded(selected, nextComplete);
    }
  };

  // Fallbacks from business profile / user / onboarding cached data
  const cachedBrandPrefs = typeof window !== "undefined" ? (() => {
    try {
      const stored = sessionStorage.getItem("brand_preferences_data") || localStorage.getItem("brand_preferences_data");
      return stored ? JSON.parse(stored) : null;
    } catch { return null; }
  })() : null;

  const complete = isBrandKitComplete(brandKit, business) || isOnlinePresenceLinked;
  const effectiveBusinessName =
    brandKit?.business_name ||
    business?.name ||
    user?.businessName ||
    user?.name ||
    "My Brand";

  const primaryColor =
    brandKit?.primary_color ||
    cachedBrandPrefs?.palette?.[0] ||
    (business as any)?.brand_colors?.[0] ||
    "#8B5CF6";

  const secondaryColor =
    brandKit?.secondary_color ||
    cachedBrandPrefs?.palette?.[1] ||
    (business as any)?.brand_colors?.[1] ||
    "#EC4899";

  const accentColor =
    brandKit?.accent_color ||
    cachedBrandPrefs?.palette?.[2] ||
    (business as any)?.brand_colors?.[2] ||
    "#F59E0B";

  const effectiveLogoUrl =
    brandKit?.logo_url ||
    (business as any)?.logo_url ||
    (user as any)?.businessLogo ||
    (user as any)?.avatar ||
    (typeof window !== "undefined" ? sessionStorage.getItem("brand_kit_logo") : null);

  const fontName =
    brandKit?.font ||
    (typeof window !== "undefined" ? sessionStorage.getItem("selected_font") : null) ||
    "Inter";

  const toneName =
    brandKit?.tone ||
    (cachedBrandPrefs?.tones ? cachedBrandPrefs.tones.join(", ") : "Professional");

  if (compact) {
    return (
      <div
        style={{
          backgroundColor: "rgba(177, 177, 177, 0.12)",
          borderColor: "#693780",
          boxShadow: "inset 0px 4px 22.3px -2px #693780",
          borderRadius: "12px",
        }}
        className={`border p-4 sm:p-5 flex items-center justify-between transition-all ${className}`}
      >
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-white/10 border border-white/10 flex items-center justify-center text-[#da8aff] shrink-0 shadow-inner">
            <svg className="w-5 h-5 text-[#da8aff]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3c0 4.5-3.5 8-8 8 4.5 0 8 3.5 8 8 0-4.5 3.5-8 8-8-4.5 0-8-3.5-8-8z" />
              <circle cx="6" cy="18" r="1.5" fill="currentColor" stroke="none" />
              <path d="M19 4v4m-2-2h4" strokeWidth="2" />
            </svg>
          </div>

          <div>
            <h3 className="font-normal text-white text-base sm:text-lg tracking-wide">
              {title}
            </h3>
            <p className="text-xs text-slate-300 mt-1 leading-normal">
              {description}
            </p>
          </div>
        </div>

        {/* Animated Purple Toggle Switch */}
        <AnimatedBrandSwitch
          enabled={enabled}
          onToggle={() => onChange(!enabled)}
          showLabel={false}
        />
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
        enabled
          ? "bg-[#0b1630] border-brand-purple/40 shadow-lg shadow-purple-500/10 ring-1 ring-brand-purple/20"
          : "bg-surface/80 border-border hover:border-border/80"
      } ${className}`}
    >
      {/* Top Banner Row */}
      <div className="p-3.5 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-start sm:items-center gap-3 sm:gap-3.5 min-w-0">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] shadow-inner ${
              enabled
                ? "bg-gradient-to-tr from-brand-purple to-pink-500 !text-white shadow-purple-500/30 scale-105"
                : "bg-purple-50 dark:bg-surface border border-purple-200 dark:border-border text-[#8b5cf6] dark:text-text-muted scale-100"
            }`}
          >
            <Sparkles className={`w-5 h-5 transition-transform duration-300 ${enabled ? "rotate-0 !text-white" : "-rotate-12 text-[#8b5cf6] dark:text-purple-400"}`} />
          </div>

          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="font-semibold text-white text-base tracking-tight">
                {title}
              </h3>
              {enabled && (
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider animate-in fade-in zoom-in-95 duration-200 ${
                    complete
                      ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                      : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                  }`}
                >
                  {complete ? (
                    <>
                      <CheckCircle2 className="w-3 h-3" /> Brand Style Applied
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3 h-3" /> Setup Needed
                    </>
                  )}
                </span>
              )}
            </div>
            <p className="text-xs text-text-muted mt-0.5 leading-normal">
              {description}
            </p>
          </div>
        </div>

        {/* Toggle Switch */}
        <AnimatedBrandSwitch
          enabled={enabled}
          onToggle={() => onChange(!enabled)}
        />
      </div>

      {/* Expanded Details when Enabled */}
      {enabled && (
        <div className="border-t border-border/60 bg-[#081125]/90 px-3.5 py-3.5 sm:px-5 sm:py-4 transition-all animate-in fade-in slide-in-from-top-2 duration-300 space-y-3">
          {brandKits.length > 1 && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-surface/50 border border-brand-purple/25 rounded-xl px-3 py-2.5 min-w-0">
              <div className="flex items-center gap-2 text-xs font-medium text-purple-200 min-w-0">
                <Building2 className="w-3.5 h-3.5 text-brand-purple shrink-0" />
                <span className="truncate">Choose Brand Kit ({brandKits.length})</span>
              </div>
              <select
                value={String(brandKit?.id || (brandKit as any)?._id || "")}
                onChange={(e) => handleSelectBrandKit(e.target.value)}
                className="w-full sm:w-auto sm:min-w-[210px] max-w-full rounded-lg bg-[#0b1630] border border-brand-purple/35 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-brand-purple cursor-pointer truncate"
              >
                {brandKits.map((kit, idx) => {
                  const kid = String(kit.id || (kit as any)._id || idx);
                  const label = kit.business_name || `Brand Kit ${idx + 1}`;
                  const sub = kit.business_category || kit.tone || "";
                  return (
                    <option key={kid} value={kid}>
                      {sub ? `${label} (${sub})` : label}
                    </option>
                  );
                })}
              </select>
            </div>
          )}
          {isLoading && !hasLoaded ? (
            <div className="flex items-center justify-center py-4 gap-3 text-text-muted text-xs">
              <Loader2 className="w-4 h-4 animate-spin text-brand-purple" />
              <span>Fetching your saved Brand Kit settings...</span>
            </div>
          ) : complete ? (
            <div className="space-y-3.5 animate-in fade-in duration-200">
              {/* Brand Summary Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface/60 border border-border/80 rounded-xl p-3 sm:p-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  {effectiveLogoUrl ? (
                    <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                      <img
                        src={effectiveLogoUrl}
                        alt={effectiveBusinessName}
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-brand-purple/40 to-pink-500/40 border border-brand-purple/30 flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {effectiveBusinessName.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white text-sm truncate">
                        {effectiveBusinessName}
                      </span>
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    </div>
                    <p className="text-[11px] text-text-muted truncate">
                      {brandKit?.business_category ||
                        brandKit?.business_type ||
                        (business as any)?.category ||
                        "Business Identity Active"}
                    </p>
                  </div>
                </div>

                {/* View / Edit Brand Kit Action */}
                <Link
                  href="/brand"
                  className="inline-flex items-center gap-1.5 text-xs text-brand-purple hover:text-purple-300 font-semibold self-start sm:self-auto hover:underline px-2.5 py-1 rounded-lg bg-brand-purple/10 border border-brand-purple/20 transition-colors"
                >
                  <span>View Brand Kit</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Color Swatches & Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                {/* Colors */}
                <div className="min-w-0 overflow-hidden p-2.5 sm:p-3 rounded-xl bg-surface/40 border border-border/60 flex flex-col justify-between gap-1.5">
                  <span className="text-[11px] text-text-muted font-medium flex items-center gap-1.5 whitespace-nowrap">
                    <Palette className="w-3.5 h-3.5 text-brand-purple shrink-0" />
                    <span>Colors</span>
                  </span>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <div
                      className="w-4 h-4 rounded-full border border-white/30 shadow-sm shrink-0"
                      style={{ backgroundColor: primaryColor }}
                      title={`Primary: ${primaryColor}`}
                    />
                    <div
                      className="w-4 h-4 rounded-full border border-white/30 shadow-sm shrink-0"
                      style={{ backgroundColor: secondaryColor }}
                      title={`Secondary: ${secondaryColor}`}
                    />
                    <div
                      className="w-4 h-4 rounded-full border border-white/30 shadow-sm shrink-0"
                      style={{ backgroundColor: accentColor }}
                      title={`Accent: ${accentColor}`}
                    />
                    <span className="text-[11px] text-text-muted font-mono ml-0.5 truncate">
                      {primaryColor}
                    </span>
                  </div>
                </div>

                {/* Typography */}
                <div className="min-w-0 overflow-hidden p-2.5 sm:p-3 rounded-xl bg-surface/40 border border-border/60 flex flex-col justify-between gap-1.5">
                  <span className="text-[11px] text-text-muted font-medium flex items-center gap-1.5 whitespace-nowrap">
                    <Type className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                    <span>Typography</span>
                  </span>
                  <span className="font-semibold text-white text-xs truncate block" title={fontName}>
                    {fontName}
                  </span>
                </div>

                {/* Tone / Voice */}
                <div className="min-w-0 overflow-hidden p-2.5 sm:p-3 rounded-xl bg-surface/40 border border-border/60 flex flex-col justify-between gap-1.5">
                  <span className="text-[11px] text-text-muted font-medium flex items-center gap-1.5 whitespace-nowrap">
                    <MessageSquare className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Brand Tone</span>
                  </span>
                  <span className="font-semibold text-white text-xs capitalize truncate block" title={toneName}>
                    {toneName}
                  </span>
                </div>
              </div>

              {/* Reassurance text */}
              <p className="text-[11px] text-emerald-400/90 flex items-center gap-1.5 pt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {isOnlinePresenceLinked
                    ? "Brand style from your business profile is automatically applied to generation."
                    : "Saved colors, logo, font, and brand voice will be automatically applied to generation."}
                </span>
              </p>
            </div>
          ) : (
            /* Incomplete or Missing Brand Kit for paths that require manual setup */
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 space-y-2 animate-in fade-in duration-200">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div className="text-[11px]">
                  <h4 className="font-semibold text-amber-300 text-xs">
                    No Complete Brand Kit Found
                  </h4>
                  <p className="text-amber-200/80 mt-0.5 leading-snug">
                    Set up your business name, brand colors, typography, and logo to enable 1-click automatic brand alignment.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-amber-500/20">
                <span className="text-[11px] text-text-muted">
                  Manual customization controls below will be used in the meantime.
                </span>
                <Link
                  href="/brand"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300 hover:text-white bg-amber-500/20 hover:bg-amber-500/30 px-2.5 py-1 rounded-lg border border-amber-500/30 transition-colors"
                >
                  <span>Complete Brand Kit</span>
                  <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
