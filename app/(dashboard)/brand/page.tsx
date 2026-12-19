"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Store,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Plus,
  Loader2,
  Type,
  Volume2,
  Eye,
  X,
  Pencil,
  Palette,
  Globe,
  ExternalLink,
  MapPin,
  Users,
  Layers,
  FileText,
  Building2,
  Phone,
  Mail,
  AtSign,
  Languages,
  Images,
  Clock,
  Award,
  Package,
  ImagePlus,
  Trash2,
} from "lucide-react";
import { BrandKitRegistrationModal } from "@/components/brand/BrandKitRegistrationModal";
import {
  listBrandKits,
  updateBrandKit,
  uploadBrandProductImage,
} from "@/services/brand.service";
import { BrandKit } from "@/types/brand";
import {
  BUSINESS_CATEGORIES,
  calculateBrandKitCompletion,
  createSvgLogoFallback,
} from "@/lib/brand-kit";

const isDummyBrandName = (name?: string | null): boolean => {
  if (!name) return true;
  const s = name.toLowerCase().trim();
  return (
    !s ||
    s === "my business" ||
    s === "draft business" ||
    s.includes("user's brand") ||
    s.includes("user’s brand") ||
    s.includes("'s brand") ||
    s.includes("’s brand")
  );
};

const getBrandDisplayName = (brand: BrandKit | null): string => {
  if (!brand) return "Saved Brand";
  if (!isDummyBrandName(brand.business_name)) return brand.business_name!.trim();
  if (!isDummyBrandName(brand.brand_name)) return brand.brand_name!.trim();
  return "Saved Brand";
};

const isMeaningfulBrandKit = (brand: BrandKit | null): boolean => {
  if (!brand) return false;
  if (brand.is_draft) return false;
  const isCompleted = Boolean(brand.brand_kit_completed || brand.brand_kit_status === "completed");
  if (!isCompleted) return false;
  const hasRealName =
    (brand.business_name && !isDummyBrandName(brand.business_name)) ||
    (brand.brand_name && !isDummyBrandName(brand.brand_name));
  return Boolean(hasRealName);
};

const formatSectionLabel = (sec: string): string =>
  sec
    .replace(/_/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

const formatBrandDate = (iso?: string | null): string => {
  if (!iso) return "";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const resolveLogoUrl = (url?: string | null): string => {
  if (!url) return "";
  const clean = url.replace(/\\/g, "/").trim();
  if (clean.startsWith("data:") || clean.startsWith("blob:")) return clean;

  const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  if (typeof window !== "undefined" && window.location.hostname === "localhost") {
    if (clean.startsWith("https://api.dhandagrow.com/uploads/")) {
      return clean.replace("https://api.dhandagrow.com", apiBase);
    }
  }
  if (clean.startsWith("http://") || clean.startsWith("https://")) return clean;
  return `${apiBase}${clean.startsWith("/") ? "" : "/"}${clean}`;
};

export default function BrandKitPage() {
  const router = useRouter();
  const sliderRef = useRef<HTMLDivElement>(null);

  const [brandKits, setBrandKits] = useState<BrandKit[]>([]);
  const [selectedBrandKit, setSelectedBrandKit] = useState<BrandKit | null>(null);
  const [drawerBrandKit, setDrawerBrandKit] = useState<BrandKit | null>(null);
  const [forceNew, setForceNew] = useState(true);
  const [loading, setLoading] = useState(true);
  const [failedLogoIds, setFailedLogoIds] = useState<Record<string, boolean>>({});
  const [drawerLogoFailed, setDrawerLogoFailed] = useState(false);
  const [justCreatedBanner, setJustCreatedBanner] = useState(false);
  const [drawerImgUploading, setDrawerImgUploading] = useState(false);
  const [drawerPhotoError, setDrawerPhotoError] = useState<string | null>(null);
  const drawerPhotoInputRef = useRef<HTMLInputElement>(null);

  const fetchBrandKits = useCallback(async (mode: "initial" | "reset-new" | "keep" = "initial") => {
    try {
      const list = await listBrandKits().catch(() => []);
      const valid = list.filter(isMeaningfulBrandKit);
      // Deduplicate by id while preserving order
      const seen = new Set<string>();
      const deduped = valid.filter((item) => {
        if (!item.id) return true;
        if (seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      });
      setBrandKits(deduped);

      if (deduped.length > 0) {
        if (mode === "initial" || mode === "reset-new") {
          // Default to Create New Brand mode so refresh/login never pre-fills old data
          setForceNew(true);
          setSelectedBrandKit(null);
        } else {
          setSelectedBrandKit((prev) => {
            if (!prev?.id) return null;
            return deduped.find((item) => item.id === prev.id) || null;
          });
        }
      } else {
        setForceNew(true);
        setSelectedBrandKit(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBrandKits("initial");
  }, [fetchBrandKits]);

  useEffect(() => {
    const handleUpdated = (ev: Event) => {
      const detail = (ev as CustomEvent<BrandKit>).detail;
      if (!detail || !isMeaningfulBrandKit(detail)) return;
      setBrandKits((prev) => {
        const idx = prev.findIndex((b) => b.id && detail.id && b.id === detail.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = detail;
          return next;
        }
        return [detail, ...prev];
      });
      setDrawerBrandKit((prev) => (prev?.id && detail.id && prev.id === detail.id ? detail : prev));
    };
    window.addEventListener("brandkit:updated", handleUpdated);
    return () => window.removeEventListener("brandkit:updated", handleUpdated);
  }, []);

  // Close drawer on Escape key
  useEffect(() => {
    if (!drawerBrandKit) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerBrandKit(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerBrandKit]);

  const handleWizardComplete = async (createdKit?: BrandKit) => {
    if (createdKit && isMeaningfulBrandKit(createdKit)) {
      setBrandKits((prev) => {
        const idx = prev.findIndex((b) => b.id && createdKit.id && b.id === createdKit.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = createdKit;
          return next;
        }
        return [createdKit, ...prev];
      });
    }
    setForceNew(true);
    setSelectedBrandKit(null);
    setJustCreatedBanner(true);

    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    if (sliderRef.current) {
      sliderRef.current.scrollTo({ left: 0, behavior: "smooth" });
    }

    await fetchBrandKits("reset-new");
    setTimeout(() => setJustCreatedBanner(false), 4500);
  };

  const scrollSlider = (dir: "left" | "right") => {
    if (!sliderRef.current) return;
    sliderRef.current.scrollBy({
      left: dir === "left" ? -300 : 300,
      behavior: "smooth",
    });
  };

  const handleStartNewBrand = () => {
    setForceNew(true);
    setSelectedBrandKit(null);
    setDrawerBrandKit(null);
    if (typeof window !== "undefined") {
      setTimeout(() => {
        document.getElementById("brand-kit-form-section")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 60);
    }
  };

  const handleOpenBrandDrawer = (kit: BrandKit) => {
    setDrawerLogoFailed(false);
    setDrawerPhotoError(null);
    setDrawerBrandKit(kit);
  };

  const handleDrawerAddProductImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !drawerBrandKit) return;

    setDrawerImgUploading(true);
    setDrawerPhotoError(null);

    try {
      const existingRaw = Array.from(
        new Set([
          ...(drawerBrandKit.product_images || []),
          ...(drawerBrandKit.selected_photos || []),
        ].filter((u) => Boolean(u && u.trim())))
      );

      const newUrls: string[] = [];
      for (const file of files) {
        if (file.size > 5 * 1024 * 1024) {
          setDrawerPhotoError(`"${file.name}" exceeds the 5MB limit.`);
          continue;
        }
        const url = await uploadBrandProductImage(file);
        if (url) newUrls.push(url);
      }

      if (newUrls.length > 0) {
        const mergedRaw = Array.from(new Set([...existingRaw, ...newUrls]));
        const updatedKit = await updateBrandKit({
          brand_id: drawerBrandKit.id,
          business_name: drawerBrandKit.business_name || drawerBrandKit.brand_name,
          product_images: mergedRaw,
          selected_photos: mergedRaw,
        });
        const nextKit: BrandKit = {
          ...drawerBrandKit,
          ...updatedKit,
          product_images: updatedKit?.product_images || mergedRaw,
          selected_photos: updatedKit?.selected_photos || mergedRaw,
        };
        setDrawerBrandKit(nextKit);
        setBrandKits((prev) =>
          prev.map((item) => (item.id && nextKit.id && item.id === nextKit.id ? nextKit : item))
        );
      }
    } catch (err: any) {
      setDrawerPhotoError(
        err?.response?.data?.detail || err?.message || "Could not upload product image."
      );
    } finally {
      setDrawerImgUploading(false);
      if (drawerPhotoInputRef.current) drawerPhotoInputRef.current.value = "";
    }
  };

  const handleDrawerRemoveProductImage = async (targetResolvedUrl: string) => {
    if (!drawerBrandKit) return;
    setDrawerImgUploading(true);
    setDrawerPhotoError(null);
    try {
      const existingRaw = Array.from(
        new Set([
          ...(drawerBrandKit.product_images || []),
          ...(drawerBrandKit.selected_photos || []),
        ].filter((u) => Boolean(u && u.trim())))
      );
      const remainingRaw = existingRaw.filter((raw) => resolveLogoUrl(raw) !== targetResolvedUrl);
      const updatedKit = await updateBrandKit({
        brand_id: drawerBrandKit.id,
        business_name: drawerBrandKit.business_name || drawerBrandKit.brand_name,
        product_images: remainingRaw,
        selected_photos: remainingRaw,
      });
      const nextKit: BrandKit = {
        ...drawerBrandKit,
        ...updatedKit,
        product_images: updatedKit?.product_images || remainingRaw,
        selected_photos: updatedKit?.selected_photos || remainingRaw,
      };
      setDrawerBrandKit(nextKit);
      setBrandKits((prev) =>
        prev.map((item) => (item.id && nextKit.id && item.id === nextKit.id ? nextKit : item))
      );
    } catch (err: any) {
      setDrawerPhotoError(
        err?.response?.data?.detail || err?.message || "Could not remove product image."
      );
    } finally {
      setDrawerImgUploading(false);
    }
  };

  const handleEditFromDrawer = (kit: BrandKit) => {
    setForceNew(false);
    setSelectedBrandKit(kit);
    setDrawerBrandKit(null);
    if (typeof window !== "undefined") {
      setTimeout(() => {
        document.getElementById("brand-kit-form-section")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[380px] space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-brand-purple" />
        <p className="text-xs text-slate-400">Loading your Brand Kits...</p>
      </div>
    );
  }

  // Drawer helper values
  const drawerName = getBrandDisplayName(drawerBrandKit);
  const drawerCategory = drawerBrandKit
    ? BUSINESS_CATEGORIES.find((c) => c.value === drawerBrandKit.business_category)?.label ||
      drawerBrandKit.business_category ||
      "Business"
    : "";
  const drawerPrimary = drawerBrandKit?.primary_color || "#BE32FF";
  const drawerSecondary = drawerBrandKit?.secondary_color || "#F0449B";
  const drawerAccent = drawerBrandKit?.accent_color || "#FC9A5D";
  const drawerLogo = drawerBrandKit
    ? !drawerLogoFailed && drawerBrandKit.logo_url
      ? resolveLogoUrl(drawerBrandKit.logo_url)
      : createSvgLogoFallback(drawerName, drawerPrimary, drawerSecondary)
    : "";
  const drawerPct = drawerBrandKit
    ? drawerBrandKit.completion_percentage ??
      calculateBrandKitCompletion(drawerBrandKit).percentage
    : 0;
  const drawerDone = Boolean(
    drawerBrandKit &&
      (drawerBrandKit.brand_kit_completed ||
        drawerBrandKit.brand_kit_status === "completed" ||
        drawerPct >= 100)
  );
  const drawerVoice =
    drawerBrandKit?.brand_voice ||
    (drawerBrandKit?.tones && drawerBrandKit.tones.length > 0
      ? drawerBrandKit.tones.join(", ")
      : "");
  const drawerTone = drawerBrandKit?.tone || drawerVoice || "Professional & Trustworthy";
  const drawerDesc =
    drawerBrandKit?.business_description || drawerBrandKit?.brand_description || "";
  const drawerWebsite =
    drawerBrandKit?.website &&
    (drawerBrandKit.website.startsWith("http://") ||
      drawerBrandKit.website.startsWith("https://"))
      ? drawerBrandKit.website
      : drawerBrandKit?.website
      ? `https://${drawerBrandKit.website}`
      : "";
  const drawerExtendedColors = Array.from(
    new Set(
      [
        ...(drawerBrandKit?.palette || []),
        ...(drawerBrandKit?.brand_colors || []),
      ]
        .map((c) => c?.trim())
        .filter((c): c is string => Boolean(c))
    )
  );
  const drawerBusinessTypes = Array.from(
    new Set(
      [
        drawerBrandKit?.business_type,
        drawerBrandKit?.primary_business_type,
        ...(drawerBrandKit?.business_types || []),
      ]
        .map((t) => t?.trim())
        .filter((t): t is string => Boolean(t))
    )
  );
  const drawerProducts = Array.from(
    new Set(
      [
        ...(drawerBrandKit?.products_services || []),
        ...(drawerBrandKit?.services_products_summary || []),
      ]
        .map((item) => item?.trim())
        .filter((item): item is string => Boolean(item))
    )
  );
  const drawerTonesList = Array.from(
    new Set(
      (drawerBrandKit?.tones || [])
        .map((t) => t?.trim())
        .filter((t): t is string => Boolean(t))
    )
  );
  const drawerAgeGroups = Array.from(
    new Set(
      (drawerBrandKit?.age_groups || [])
        .map((a) => a?.trim())
        .filter((a): a is string => Boolean(a))
    )
  );
  const drawerPhotos = Array.from(
    new Set(
      [
        ...(drawerBrandKit?.product_images || []),
        ...(drawerBrandKit?.selected_photos || []),
      ]
        .filter((u) => Boolean(u && u.trim()))
        .map((u) => resolveLogoUrl(u))
    )
  );
  const drawerLocationText = [
    drawerBrandKit?.location_focus,
    drawerBrandKit?.city && drawerBrandKit.city !== drawerBrandKit.location_focus
      ? drawerBrandKit.city
      : null,
    drawerBrandKit?.location?.city,
    drawerBrandKit?.location?.state,
  ]
    .filter((v, i, arr): v is string => Boolean(v && arr.indexOf(v) === i))
    .join(", ");
  const drawerUpdatedLabel = formatBrandDate(
    drawerBrandKit?.updated_at || drawerBrandKit?.brand_kit_completed_at || drawerBrandKit?.created_at
  );

  return (
    <div className="py-2 space-y-5 max-w-5xl lg:max-w-6xl mx-auto">
      {/* Success Notice after creating/updating */}
      {justCreatedBanner && (
        <div className="px-4 py-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs sm:text-sm flex items-center gap-2.5 animate-in fade-in duration-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Brand Kit saved! Click any card above to inspect full details or edit.</span>
        </div>
      )}

      {/* TOP HORIZONTAL SLIDER OF CREATED BRAND SMALL BOXES (Only when user has saved brand kits) */}
      {brandKits.length > 0 && (
        <div className="rounded-2xl bg-[#090C19]/90 border border-white/10 p-3.5 sm:p-4 space-y-3 shadow-lg animate-in fade-in duration-300">
          {/* Slider Header + Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-brand-purple/20 text-purple-300 border border-brand-purple/30">
                <Sparkles className="w-3 h-3 text-fuchsia-400" />
                Your Brand Kits ({brandKits.length})
              </span>
              <span className="text-[11px] text-slate-400 hidden sm:inline">
                Click any brand card to view full details &amp; edit
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleStartNewBrand}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                  forceNew
                    ? "bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] text-white border-transparent shadow-md"
                    : "bg-white/[0.05] hover:bg-white/[0.1] text-white border-white/15"
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Brand</span>
              </button>

              <button
                type="button"
                onClick={() => scrollSlider("left")}
                aria-label="Scroll brand kits left"
                className="w-8 h-8 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollSlider("right")}
                aria-label="Scroll brand kits right"
                className="w-8 h-8 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Horizontal Scrollable Small Brand Boxes */}
          <div
            ref={sliderRef}
            className="flex gap-3 overflow-x-auto pb-1 scroll-smooth [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/15 [&::-webkit-scrollbar-track]:bg-transparent"
          >
            {brandKits.map((kit, idx) => {
              const keyId = kit.id || `brand-${idx}`;
              const isSelected = !forceNew && selectedBrandKit?.id === kit.id;
              const name = getBrandDisplayName(kit);
              const category =
                BUSINESS_CATEGORIES.find((c) => c.value === kit.business_category)?.label ||
                kit.business_category ||
                "Business";
              const pCol = kit.primary_color || "#BE32FF";
              const sCol = kit.secondary_color || "#F0449B";
              const aCol = kit.accent_color || "#FC9A5D";
              const logoSrc =
                !failedLogoIds[keyId] && kit.logo_url
                  ? resolveLogoUrl(kit.logo_url)
                  : createSvgLogoFallback(name, pCol, sCol);

              const pct =
                kit.completion_percentage ??
                calculateBrandKitCompletion(kit).percentage;
              const done =
                Boolean(kit.brand_kit_completed) ||
                kit.brand_kit_status === "completed" ||
                pct >= 100;
              const toneLabel =
                kit.tone ||
                (kit as unknown as { brand_voice?: string }).brand_voice ||
                "Modern";
              const kitPhotos = Array.from(
                new Set(
                  [...(kit.product_images || []), ...(kit.selected_photos || [])]
                    .filter((u) => Boolean(u && u.trim()))
                    .map((u) => resolveLogoUrl(u))
                )
              );

              return (
                <button
                  key={keyId}
                  type="button"
                  onClick={() => handleOpenBrandDrawer(kit)}
                  className={`group text-left w-[250px] sm:w-[275px] shrink-0 rounded-2xl p-3.5 transition-all duration-200 cursor-pointer relative overflow-hidden border ${
                    isSelected
                      ? "bg-gradient-to-br from-[#1d1438] via-[#121329] to-[#0b0d1b] border-[#f0449b]/70 ring-1 ring-[#f0449b]/40 shadow-[0_8px_24px_rgba(240,68,155,0.2)]"
                      : "bg-[#0E1122]/90 hover:bg-[#141830] border-white/10 hover:border-purple-400/50"
                  }`}
                >
                  <div
                    className="absolute inset-x-0 top-0 h-[2px] opacity-85"
                    style={{
                      background: `linear-gradient(90deg, ${pCol}, ${sCol}, ${aCol})`,
                    }}
                  />

                  {/* Top Row: Logo + Name + Status */}
                  <div className="flex items-start gap-2.5">
                    <div className="w-11 h-11 rounded-xl bg-[#070913] border border-white/15 flex items-center justify-center overflow-hidden shrink-0 p-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={logoSrc}
                        alt={name}
                        onError={() =>
                          setFailedLogoIds((prev) => ({ ...prev, [keyId]: true }))
                        }
                        className="w-full h-full object-contain rounded-lg"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <h3 className="text-sm font-semibold text-white truncate">
                          {name}
                        </h3>
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full shrink-0 border ${
                            done
                              ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                              : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                          }`}
                        >
                          {done ? "Saved" : `${pct}%`}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 text-[11px] text-slate-400 truncate mt-0.5">
                        <Store className="w-3 h-3 text-brand-pink shrink-0" />
                        <span className="truncate">{category}</span>
                      </div>
                    </div>
                  </div>

                  {kitPhotos.length > 0 && (
                    <div className="mt-2.5 flex items-center gap-1.5">
                      {kitPhotos.slice(0, 4).map((pUrl, pIdx) => (
                        <div
                          key={`${keyId}-p-${pIdx}`}
                          className="w-9 h-9 rounded-lg bg-[#070913] border border-white/10 overflow-hidden shrink-0"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={pUrl} alt={`${name} product ${pIdx + 1}`} className="w-full h-full object-cover" />
                        </div>
                      ))}
                      {kitPhotos.length > 4 && (
                        <span
                          className="w-9 h-9 rounded-lg bg-purple-500/20 border border-purple-400/40 text-[11px] font-bold text-purple-200 flex items-center justify-center shrink-0"
                          title={`${kitPhotos.length - 4} more product photos`}
                        >
                          +{kitPhotos.length - 4}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Bottom Meta Row: Color Dots + Font + View Prompt */}
                  <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 text-[10.5px] text-slate-300">
                    <div className="flex items-center gap-1 shrink-0" title="Brand Colors">
                      {[pCol, sCol, aCol].map((hex, cIdx) => (
                        <span
                          key={`${keyId}-c-${cIdx}`}
                          className="w-3.5 h-3.5 rounded-full border border-white/25"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-2 min-w-0 text-slate-400">
                      <span className="inline-flex items-center gap-1 truncate">
                        <Type className="w-3 h-3 text-purple-400 shrink-0" />
                        <span className="truncate">{kit.font || "Inter"}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-fuchsia-300 font-medium shrink-0 group-hover:translate-x-0.5 transition-transform">
                        <Eye className="w-3 h-3" />
                        <span>View</span>
                      </span>
                    </div>
                  </div>

                  <span className="sr-only">{toneLabel}</span>
                </button>
              );
            })}

            {/* Add New Brand Quick Card inside Slider */}
            <button
              type="button"
              onClick={handleStartNewBrand}
              className={`w-[200px] sm:w-[220px] shrink-0 rounded-2xl p-3.5 border border-dashed transition-all duration-200 cursor-pointer flex flex-col items-center justify-center gap-2 text-center ${
                forceNew
                  ? "bg-purple-500/10 border-purple-400/60 text-white"
                  : "bg-white/[0.02] hover:bg-white/[0.06] border-white/20 hover:border-purple-400/50 text-slate-300 hover:text-white"
              }`}
            >
              <span className="w-9 h-9 rounded-full bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] flex items-center justify-center text-white shadow-md">
                <Plus className="w-4 h-4" />
              </span>
              <div>
                <span className="text-xs font-semibold block">Add Another Brand</span>
                <span className="text-[10.5px] text-slate-400 block">
                  Create new brand card
                </span>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* RIGHT SLIDE-OVER DRAWER ("SLIPER") — SHOWS FULL SAVED BRAND DETAILS + EDIT ACTION */}
      {drawerBrandKit && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setDrawerBrandKit(null)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={`${drawerName} Full Details`}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg h-full bg-[#090C19] border-l border-white/15 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300"
          >
            {/* Brand Gradient Top Strip */}
            <div
              className="h-1 w-full shrink-0"
              style={{
                background: `linear-gradient(90deg, ${drawerPrimary}, ${drawerSecondary}, ${drawerAccent})`,
              }}
            />

            {/* Drawer Header */}
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/10 bg-[#0D1123]">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-brand-purple/20 text-purple-300 border border-brand-purple/30">
                  <Sparkles className="w-3 h-3 text-fuchsia-400" />
                  Brand Kit Details
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                    drawerDone
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                      : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  {drawerDone ? `Completed (${drawerPct}%)` : `${drawerPct}% Complete`}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setDrawerBrandKit(null)}
                aria-label="Close brand details"
                className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.14] flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
              {/* Brand Hero */}
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                <div className="w-20 h-20 rounded-2xl bg-[#060812] border border-white/15 flex items-center justify-center overflow-hidden shrink-0 p-1.5 shadow-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={drawerLogo}
                    alt={drawerName}
                    onError={() => setDrawerLogoFailed(true)}
                    className="w-full h-full object-contain rounded-xl"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <h2 className="text-lg sm:text-xl font-bold text-white leading-tight">
                    {drawerName}
                  </h2>
                  {drawerBrandKit.tagline && (
                    <p className="text-xs sm:text-sm text-purple-300 font-medium">
                      &ldquo;{drawerBrandKit.tagline}&rdquo;
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[11px] text-slate-200">
                      <Store className="w-3 h-3 text-brand-pink" />
                      {drawerCategory}
                    </span>
                    {drawerBrandKit.sub_category && (
                      <span className="px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/10 text-[11px] text-slate-300">
                        {drawerBrandKit.sub_category}
                      </span>
                    )}
                    {drawerBusinessTypes.map((bt) => (
                      <span
                        key={bt}
                        className="px-2.5 py-0.5 rounded-full bg-purple-500/10 border border-purple-400/25 text-[11px] text-purple-200"
                      >
                        {bt}
                      </span>
                    ))}
                    {drawerBrandKit.language && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/10 text-[11px] text-slate-300">
                        <Languages className="w-3 h-3 text-sky-400" />
                        {drawerBrandKit.language}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Colors & Visual Identity */}
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                  <Palette className="w-4 h-4 text-brand-pink" />
                  <span>Color Palette, Typography &amp; Voice</span>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { label: "Primary", hex: drawerPrimary },
                    { label: "Secondary", hex: drawerSecondary },
                    { label: "Accent", hex: drawerAccent },
                  ].map((c) => (
                    <div
                      key={c.label}
                      className="p-2.5 rounded-xl bg-[#060914] border border-white/10 flex items-center gap-2.5"
                    >
                      <span
                        className="w-7 h-7 rounded-full border border-white/25 shrink-0 shadow-sm"
                        style={{ backgroundColor: c.hex }}
                      />
                      <div className="min-w-0">
                        <span className="text-xs font-medium text-slate-200 block">{c.label}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {drawerBrandKit.gradient && (
                  <div className="p-2.5 rounded-xl bg-[#060914] border border-white/10 space-y-1.5">
                    <span className="text-[10px] text-slate-400 block">Brand Gradient</span>
                    <div
                      className="h-3 w-full rounded-full border border-white/15"
                      style={{ background: drawerBrandKit.gradient }}
                    />
                  </div>
                )}

                {drawerExtendedColors.length > 0 && (
                  <div className="p-2.5 rounded-xl bg-[#060914] border border-white/10 space-y-2">
                    <span className="text-[10px] text-slate-400 block">
                      Extended Brand Palette
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {drawerExtendedColors.map((hex, idx) => (
                        <span
                          key={`${hex}-${idx}`}
                          className="w-6 h-6 rounded-full border border-white/25 shrink-0 shadow-xs"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3 rounded-xl bg-[#060914] border border-white/10 space-y-1">
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Type className="w-3 h-3 text-purple-400" />
                      Typography
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-white block">
                      {drawerBrandKit.font || "Inter"}
                    </span>
                    {(drawerBrandKit.heading_font || drawerBrandKit.body_font) && (
                      <div className="flex flex-wrap gap-1.5 pt-1 text-[10px] text-slate-300">
                        {drawerBrandKit.heading_font && (
                          <span className="px-2 py-0.5 rounded bg-white/[0.05] border border-white/10">
                            Heading: {drawerBrandKit.heading_font}
                          </span>
                        )}
                        {drawerBrandKit.body_font && (
                          <span className="px-2 py-0.5 rounded bg-white/[0.05] border border-white/10">
                            Body: {drawerBrandKit.body_font}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="p-3 rounded-xl bg-[#060914] border border-white/10 space-y-1">
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Volume2 className="w-3 h-3 text-amber-400" />
                      Brand Voice &amp; Tone
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-white block">
                      {drawerTone}
                    </span>
                    {drawerVoice && drawerVoice !== drawerTone && (
                      <span className="text-[11px] text-purple-300 block">
                        Voice: {drawerVoice}
                      </span>
                    )}
                    {drawerTonesList.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {drawerTonesList.map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-400/25 text-[10px] text-amber-200"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {(() => {
                  const cleanSocialStyle = (drawerBrandKit.social_style || "")
                    .replace(/Theme:\s*#[0-9a-fA-F-]+\s*\|\s*/gi, "")
                    .replace(/#[0-9a-fA-F]{3,8}\b/g, "")
                    .trim();
                  if (!cleanSocialStyle) return null;
                  return (
                    <div className="p-2.5 rounded-xl bg-[#060914] border border-white/10 text-[11px] text-slate-300 flex items-center justify-between gap-2">
                      <span className="text-slate-400 shrink-0">Social Style</span>
                      <span className="text-slate-200 font-medium text-right truncate">
                        {cleanSocialStyle}
                      </span>
                    </div>
                  );
                })()}
              </div>

              {/* Business, Market & Contact Details */}
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                  <Building2 className="w-4 h-4 text-purple-400" />
                  <span>Business, Market &amp; Contact</span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#060914] border border-white/10">
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Layers className="w-3 h-3 text-indigo-400" />
                      Business Model
                    </span>
                    <span className="text-white font-medium mt-1 block">
                      {drawerBrandKit.business_model || "Not set"}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#060914] border border-white/10">
                    <span className="text-[10px] text-slate-400 block">Selling Model</span>
                    <span className="text-white font-medium mt-1 block">
                      {drawerBrandKit.selling_model || "Not set"}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#060914] border border-white/10">
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-emerald-400" />
                      Location Focus
                    </span>
                    <span className="text-white font-medium mt-1 block">
                      {drawerLocationText || "Pan-India"}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#060914] border border-white/10">
                    <span className="text-[10px] text-slate-400 block">Reg. / GSTIN</span>
                    <span className="text-white font-medium mt-1 block truncate">
                      {drawerBrandKit.registration_number || "Optional / Not provided"}
                    </span>
                  </div>
                  {drawerBrandKit.online_presence && (
                    <div className="p-3 rounded-xl bg-[#060914] border border-white/10 col-span-2 flex items-center justify-between gap-2">
                      <span className="text-[10px] text-slate-400">Online Presence</span>
                      <span className="text-xs font-medium text-emerald-300 capitalize">
                        {drawerBrandKit.online_presence}
                      </span>
                    </div>
                  )}
                </div>

                {(drawerWebsite ||
                  drawerBrandKit.instagram ||
                  drawerBrandKit.contact?.phone ||
                  drawerBrandKit.contact?.email) && (
                  <div className="space-y-2 pt-0.5">
                    {drawerWebsite && (
                      <a
                        href={drawerWebsite}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#060914] border border-white/10 hover:border-purple-400/50 text-xs text-purple-300 hover:text-white transition-colors"
                      >
                        <span className="flex items-center gap-2 truncate">
                          <Globe className="w-3.5 h-3.5 text-brand-purple shrink-0" />
                          <span className="truncate">{drawerBrandKit.website}</span>
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {drawerBrandKit.contact?.phone && (
                        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#060914] border border-white/10 text-xs text-slate-200">
                          <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span className="truncate">{drawerBrandKit.contact.phone}</span>
                        </div>
                      )}
                      {drawerBrandKit.contact?.email && (
                        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#060914] border border-white/10 text-xs text-slate-200">
                          <Mail className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                          <span className="truncate">{drawerBrandKit.contact.email}</span>
                        </div>
                      )}
                      {drawerBrandKit.instagram && (
                        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#060914] border border-white/10 text-xs text-pink-300 sm:col-span-2">
                          <AtSign className="w-3.5 h-3.5 text-brand-pink shrink-0" />
                          <span className="truncate">{drawerBrandKit.instagram}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Target Audience */}
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                  <Users className="w-4 h-4 text-fuchsia-400" />
                  <span>Target Audience</span>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-lg bg-[#060914] border border-white/10 text-slate-200">
                    Age: {drawerBrandKit.age_group || "25 - 35"}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#060914] border border-white/10 text-slate-200">
                    {drawerBrandKit.gender || "All"}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#060914] border border-white/10 text-slate-200">
                    {drawerBrandKit.customer_type || "General Customers"}
                  </span>
                  {drawerAgeGroups.map((ag) => (
                    <span
                      key={ag}
                      className="px-2.5 py-1 rounded-lg bg-fuchsia-500/10 border border-fuchsia-400/25 text-fuchsia-200"
                    >
                      {ag}
                    </span>
                  ))}
                </div>
                {(drawerBrandKit.target_audience_summary || drawerBrandKit.target_audience) && (
                  <p className="text-xs text-slate-300 leading-relaxed pt-1 border-t border-white/10">
                    {drawerBrandKit.target_audience_summary || drawerBrandKit.target_audience}
                  </p>
                )}
              </div>

              {/* Description */}
              {drawerDesc && (
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                    <FileText className="w-4 h-4 text-slate-400" />
                    <span>Business Description</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {drawerDesc}
                  </p>
                </div>
              )}

              {/* Products / Services, Differentiators & Content Focus */}
              {(drawerProducts.length > 0 ||
                (drawerBrandKit.differentiators && drawerBrandKit.differentiators.length > 0) ||
                (drawerBrandKit.generating_for && drawerBrandKit.generating_for.length > 0)) && (
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                    <Package className="w-4 h-4 text-indigo-400" />
                    <span>Offerings &amp; Positioning</span>
                  </div>

                  {drawerProducts.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[10px] text-slate-400 block">
                        Products &amp; Services
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {drawerProducts.map((p) => (
                          <span
                            key={p}
                            className="px-2.5 py-1 rounded-lg bg-[#060914] border border-white/10 text-xs text-slate-200"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {drawerBrandKit.differentiators && drawerBrandKit.differentiators.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Award className="w-3 h-3 text-amber-400" />
                        Key Differentiators
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {drawerBrandKit.differentiators.map((d) => (
                          <span
                            key={d}
                            className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-400/25 text-xs text-amber-200"
                          >
                            {d}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {drawerBrandKit.generating_for && drawerBrandKit.generating_for.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[10px] text-slate-400 block">Generating For</span>
                      <div className="flex flex-wrap gap-1.5">
                        {drawerBrandKit.generating_for.map((g) => (
                          <span
                            key={g}
                            className="px-2.5 py-1 rounded-lg bg-purple-500/10 border border-purple-400/25 text-xs text-purple-200"
                          >
                            {g}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Product & Brand Visual Assets (Live add/remove inside right drawer) */}
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
                  <span className="flex items-center gap-2">
                    <Images className="w-4 h-4 text-sky-400" />
                    <span>Product Photos ({drawerPhotos.length})</span>
                  </span>

                  <input
                    ref={drawerPhotoInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/jpg"
                    multiple
                    onChange={handleDrawerAddProductImages}
                    className="hidden"
                  />

                  <button
                    type="button"
                    disabled={drawerImgUploading}
                    onClick={() => drawerPhotoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#be32ff] to-[#f0449b] hover:brightness-110 text-white text-[11px] font-semibold normal-case tracking-normal shadow-sm disabled:opacity-50 cursor-pointer"
                  >
                    {drawerImgUploading ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <ImagePlus className="w-3 h-3" />
                        <span>Add More</span>
                      </>
                    )}
                  </button>
                </div>

                {drawerPhotoError && (
                  <p className="text-[11px] text-red-400">{drawerPhotoError}</p>
                )}

                {drawerPhotos.length > 0 ? (
                  <div className="grid grid-cols-4 gap-2">
                    {drawerPhotos.map((photoUrl, pIdx) => (
                      <div
                        key={`${photoUrl}-${pIdx}`}
                        className="group relative aspect-square rounded-xl bg-[#060914] border border-white/10 hover:border-purple-400/50 overflow-hidden flex items-center justify-center p-1 transition-colors"
                      >
                        <a
                          href={photoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="w-full h-full flex items-center justify-center"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photoUrl}
                            alt={`${drawerName} asset ${pIdx + 1}`}
                            onError={(e) => {
                              (e.currentTarget.parentElement?.parentElement as HTMLElement).style.display = "none";
                            }}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        </a>
                        <button
                          type="button"
                          disabled={drawerImgUploading}
                          onClick={() => handleDrawerRemoveProductImage(photoUrl)}
                          title="Remove photo"
                          aria-label={`Remove product photo ${pIdx + 1}`}
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600/90 hover:bg-red-500 text-white flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">
                    No product photos yet. Click &ldquo;Add More&rdquo; to upload.
                  </p>
                )}
              </div>

              {/* Completed Sections & Timestamp */}
              {((drawerBrandKit.completed_sections &&
                drawerBrandKit.completed_sections.length > 0) ||
                drawerUpdatedLabel) && (
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-2.5">
                  {drawerBrandKit.completed_sections &&
                    drawerBrandKit.completed_sections.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                          Completed Setup Sections
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {drawerBrandKit.completed_sections.map((sec) => (
                            <span
                              key={sec}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-[10.5px] text-emerald-300"
                            >
                              <CheckCircle2 className="w-2.5 h-2.5" />
                              {formatSectionLabel(sec)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  {drawerUpdatedLabel && (
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400 pt-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span>Last updated: {drawerUpdatedLabel}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Drawer Sticky Footer */}
            <div className="p-4 border-t border-white/10 bg-[#0D1123] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setDrawerBrandKit(null)}
                className="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-semibold text-slate-200 hover:text-white transition-colors cursor-pointer"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => handleEditFromDrawer(drawerBrandKit)}
                className="flex-1 py-2.5 px-5 rounded-xl bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] hover:brightness-110 text-white text-xs sm:text-sm font-bold shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Brand Kit Below</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* BOTTOM CREATION / EDIT FORM (ALWAYS SHOWN JUST LIKE BEFORE) */}
      <div id="brand-kit-form-section" className="scroll-mt-4 space-y-3">
        {brandKits.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-[#090C19]/90 border border-white/10 text-xs">
            {!forceNew && selectedBrandKit ? (
              <>
                <div className="flex items-center gap-2 text-slate-200">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 font-semibold text-[11px]">
                    <Pencil className="w-3 h-3" />
                    Editing
                  </span>
                  <span className="font-semibold text-white">
                    {getBrandDisplayName(selectedBrandKit)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleStartNewBrand}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] text-white font-semibold text-[11px] hover:brightness-110 transition-all cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Create New Brand Instead</span>
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2 text-slate-300">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-500/15 border border-purple-400/30 text-purple-300 font-semibold text-[11px]">
                  <Plus className="w-3 h-3" />
                  New Brand Mode
                </span>
                <span>
                  Create a new brand kit below — it will appear alongside your{" "}
                  <span className="text-white font-semibold">{brandKits.length}</span> saved{" "}
                  {brandKits.length === 1 ? "brand" : "brands"} above.
                </span>
              </div>
            )}
          </div>
        )}

        <BrandKitRegistrationModal
          isOpen={true}
          onClose={() => {}}
          onComplete={handleWizardComplete}
          selectedBrandKit={selectedBrandKit}
          forceNew={forceNew}
          isModal={false}
        />
      </div>
    </div>
  );
}
