'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Sparkles,
  Upload,
  X,
  Check,
  Loader2,
  Building2,
  Pin,
  LayoutGrid,
  Plus,
  Search,
} from 'lucide-react';
import { BrandKit } from '@/types/brand';
import { listBrandKits } from '@/services/brand.service';
import { reelService } from '@/services/reel.service';

export interface PinnedPromptImage {
  id: string;
  url: string;
  source: 'brand' | 'upload';
  label?: string;
  brandKitId?: string;
  brandName?: string;
  brandCategory?: string;
  brandDescription?: string;
  brandLogoUrl?: string;
  brandColors?: {
    primary?: string;
    secondary?: string;
    accent?: string;
  };
  brandFont?: string;
  brandTone?: string;
}

interface PromptImagePinPickerProps {
  pinnedImages: PinnedPromptImage[];
  onChange: (images: PinnedPromptImage[]) => void;
  maxImages?: number;
  disabled?: boolean;
  helperText?: string;
}

export function normalizeMediaUrl(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  return `/${trimmed}`;
}

export function getBrandImages(kit: BrandKit): { url: string; label: string }[] {
  const seen = new Set<string>();
  const items: { url: string; label: string }[] = [];

  const productUrls = [
    ...(Array.isArray(kit.product_images) ? kit.product_images : []),
    ...(Array.isArray(kit.selected_photos) ? kit.selected_photos : []),
  ];

  productUrls.forEach((raw, idx) => {
    const clean = normalizeMediaUrl(raw);
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      items.push({ url: clean, label: `Product ${idx + 1}` });
    }
  });

  const logo = normalizeMediaUrl(kit.logo_url);
  if (logo && !seen.has(logo)) {
    seen.add(logo);
    items.push({ url: logo, label: 'Brand Logo' });
  }

  return items;
}

function buildPinnedFromBrand(kit: BrandKit, imgUrl: string, label: string, idx: number): PinnedPromptImage {
  const brandName = kit.business_name || kit.brand_name || 'Brand';
  return {
    id: `brand-${kit.id}-${idx}`,
    url: imgUrl,
    source: 'brand',
    label,
    brandKitId: kit.id,
    brandName,
    brandCategory: kit.business_category || undefined,
    brandDescription: kit.business_description || kit.brand_description || undefined,
    brandLogoUrl: normalizeMediaUrl(kit.logo_url) || undefined,
    brandColors: {
      primary: kit.primary_color || undefined,
      secondary: kit.secondary_color || undefined,
      accent: kit.accent_color || undefined,
    },
    brandFont: kit.font || kit.heading_font || undefined,
    brandTone: kit.brand_voice || kit.tone || undefined,
  };
}

export function PromptImagePinPicker({
  pinnedImages,
  onChange,
  maxImages = 5,
  disabled = false,
  helperText,
}: PromptImagePinPickerProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [brandKits, setBrandKits] = useState<BrandKit[]>([]);
  const [loadingBrands, setLoadingBrands] = useState(false);
  const [selectedBrandFilter, setSelectedBrandFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let active = true;
    const fetchBrands = async () => {
      setLoadingBrands(true);
      try {
        const kits = await listBrandKits();
        if (!active) return;
        const completed = (kits || []).filter(
          (k) =>
            k &&
            (k.business_name || k.brand_name) &&
            (getBrandImages(k).length > 0 || k.brand_kit_completed || !k.is_draft)
        );
        setBrandKits(completed);
      } catch {
        // Silently degrade if brands cannot be fetched
      } finally {
        if (active) setLoadingBrands(false);
      }
    };
    fetchBrands();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen]);

  const handleSelectBrandImage = (kit: BrandKit, url: string, label: string, idx: number) => {
    const newItem = buildPinnedFromBrand(kit, url, label, idx);
    const exists = pinnedImages.some((p) => p.url === url);

    if (exists) {
      onChange(pinnedImages.filter((p) => p.url !== url));
      return;
    }

    if (maxImages <= 1) {
      onChange([newItem]);
      setIsModalOpen(false);
      return;
    }

    const next = [...pinnedImages, newItem].slice(0, maxImages);
    onChange(next);
  };

  const removeImage = (id: string) => {
    onChange(pinnedImages.filter((p) => p.id !== id));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setUploadError(null);
    setIsUploading(true);
    try {
      const uploadedItems: PinnedPromptImage[] = [];
      for (const file of files.slice(0, maxImages)) {
        if (!file.type.startsWith('image/')) {
          setUploadError('Please select a valid image file (PNG, JPG, WebP).');
          continue;
        }
        const url = await reelService.uploadImage(file);
        if (url) {
          uploadedItems.push({
            id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            url: normalizeMediaUrl(url),
            source: 'upload',
            label: file.name.slice(0, 24),
          });
        }
      }
      if (uploadedItems.length > 0) {
        if (maxImages <= 1) {
          onChange([uploadedItems[0]]);
        } else {
          const merged = [...pinnedImages, ...uploadedItems];
          const deduped = merged.filter(
            (item, idx, arr) => arr.findIndex((x) => x.url === item.url) === idx
          );
          onChange(deduped.slice(0, maxImages));
        }
        setIsModalOpen(false);
      }
    } catch (err: any) {
      setUploadError(err?.message || 'Image upload failed. Please try again.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const totalBrandPhotos = brandKits.reduce((sum, k) => sum + getBrandImages(k).length, 0);

  const visibleBrands = brandKits.filter((kit) => {
    if (selectedBrandFilter !== 'all' && kit.id !== selectedBrandFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const name = (kit.business_name || kit.brand_name || '').toLowerCase();
    const cat = (kit.business_category || '').toLowerCase();
    return name.includes(q) || cat.includes(q);
  });

  const modalContent = isModalOpen ? (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={() => setIsModalOpen(false)}
    >
      <div
        className="w-full max-w-4xl max-h-[86vh] flex flex-col rounded-3xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141322] shadow-[0_24px_80px_rgba(15,23,42,0.45)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-100 dark:border-white/10 bg-gradient-to-r from-purple-50/70 via-white to-fuchsia-50/60 dark:from-purple-950/30 dark:via-[#141322] dark:to-fuchsia-950/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#8b5cf6] to-[#ec4899] text-white flex items-center justify-center shadow-md shrink-0">
              <LayoutGrid className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Brand Media Studio
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select any brand image to attach it to your prompt — its brand identity syncs automatically
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsModalOpen(false)}
            className="w-8 h-8 rounded-xl border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="px-5 py-3 border-b border-slate-100 dark:border-white/10 flex flex-col sm:flex-row sm:items-center gap-3 bg-slate-50/60 dark:bg-white/[0.02]">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 flex-1">
            <button
              type="button"
              onClick={() => setSelectedBrandFilter('all')}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                selectedBrandFilter === 'all'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-purple-300'
              }`}
            >
              All Brands ({totalBrandPhotos})
            </button>
            {brandKits.map((kit) => {
              const name = kit.business_name || kit.brand_name || 'Brand';
              const logo = normalizeMediaUrl(kit.logo_url);
              const count = getBrandImages(kit).length;
              const active = selectedBrandFilter === kit.id;
              return (
                <button
                  key={kit.id}
                  type="button"
                  onClick={() => setSelectedBrandFilter(kit.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    active
                      ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                      : 'bg-white dark:bg-white/[0.05] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-purple-300'
                  }`}
                >
                  {logo && (
                    <img
                      src={logo}
                      alt={name}
                      className="w-4 h-4 rounded object-cover shrink-0"
                    />
                  )}
                  <span className="truncate max-w-[120px]">{name}</span>
                  <span className={`text-[10px] ${active ? 'text-purple-100' : 'text-slate-400'}`}>
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative sm:w-52 shrink-0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter brand..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0d0c18] text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>

        {/* Scrollable Brand Images Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {loadingBrands ? (
            <div className="py-16 flex flex-col items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
              Loading all brand assets...
            </div>
          ) : visibleBrands.length === 0 ? (
            <div className="py-14 px-6 rounded-2xl border border-dashed border-slate-200 dark:border-white/10 text-center space-y-3">
              <Building2 className="w-8 h-8 text-slate-400 mx-auto" />
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-white">
                  No matching brand photos found
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  You can still upload any photo directly from your device.
                </p>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold hover:bg-purple-700 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload from Device
              </button>
            </div>
          ) : (
            visibleBrands.map((kit) => {
              const brandName = kit.business_name || kit.brand_name || 'Brand';
              const brandLogo = normalizeMediaUrl(kit.logo_url);
              const photos = getBrandImages(kit);
              if (photos.length === 0) return null;

              return (
                <div key={kit.id} className="space-y-3">
                  {/* Brand Group Header */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      {brandLogo ? (
                        <img
                          src={brandLogo}
                          alt={brandName}
                          className="w-8 h-8 rounded-xl object-cover border border-slate-200 dark:border-white/10 shadow-xs"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-600 to-fuchsia-600 text-white text-xs font-bold flex items-center justify-center">
                          {brandName.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          {brandName}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {kit.business_category || 'Saved Brand'} • {photos.length} assets
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Images Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                    {photos.map((img, idx) => {
                      const isPinned = pinnedImages.some((p) => p.url === img.url);
                      return (
                        <div
                          key={`${kit.id}-grid-${idx}`}
                          onClick={() => handleSelectBrandImage(kit, img.url, img.label, idx)}
                          className={`group relative rounded-2xl overflow-hidden border-2 bg-slate-100 dark:bg-white/[0.03] cursor-pointer transition-all ${
                            isPinned
                              ? 'border-purple-600 ring-4 ring-purple-500/20 shadow-lg'
                              : 'border-slate-200/80 dark:border-white/10 hover:border-purple-400 hover:shadow-md'
                          }`}
                        >
                          <div className="aspect-square w-full overflow-hidden">
                            <img
                              src={img.url}
                              alt={`${brandName} - ${img.label}`}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>

                          {/* Top Status Pill */}
                          <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1 pointer-events-none">
                            <span className="px-2 py-0.5 rounded-full bg-black/65 backdrop-blur-xs text-[10px] font-medium text-white truncate max-w-[115px]">
                              {img.label}
                            </span>
                            {isPinned && (
                              <span className="w-6 h-6 rounded-full bg-purple-600 text-white flex items-center justify-center shadow">
                                <Check className="w-3.5 h-3.5" />
                              </span>
                            )}
                          </div>

                          {/* Bottom Action Bar */}
                          <div className="p-2 bg-white dark:bg-[#1b1a2d] flex items-center justify-between gap-2 border-t border-slate-100 dark:border-white/10">
                            <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 truncate">
                              {brandName}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold shrink-0 transition-colors ${
                                isPinned
                                  ? 'bg-purple-600 text-white'
                                  : 'bg-purple-50 dark:bg-purple-500/15 text-purple-700 dark:text-purple-200 group-hover:bg-purple-600 group-hover:text-white'
                              }`}
                            >
                              {isPinned ? (
                                <>
                                  <Check className="w-3 h-3" />
                                  Added
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3 h-3" />
                                  Add Prompt
                                </>
                              )}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 border-t border-slate-100 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.02] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.04] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-purple-400 cursor-pointer"
          >
            {isUploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-600" />
            ) : (
              <Upload className="w-3.5 h-3.5 text-purple-600" />
            )}
            {isUploading ? 'Uploading...' : 'Or Upload Image from Device'}
          </button>

          <div className="flex items-center gap-2.5">
            {pinnedImages.length > 0 && (
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {pinnedImages.length}/{maxImages} {pinnedImages.length === 1 ? 'image' : 'images'} pinned
              </span>
            )}
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#8b5cf6] to-[#ec4899] text-white text-xs font-semibold shadow-sm hover:opacity-95 cursor-pointer"
            >
              {pinnedImages.length > 0 ? `Done (${pinnedImages.length}/${maxImages})` : 'Close'}
            </button>
          </div>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <div className="space-y-2.5">
      {/* Pinned Image Preview Chips */}
      {pinnedImages.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {pinnedImages.map((item) => (
            <div
              key={item.id}
              className="group relative flex items-center gap-2.5 pr-8 pl-1.5 py-1.5 rounded-xl border border-purple-200 dark:border-purple-500/30 bg-purple-50/75 dark:bg-purple-500/10 shadow-xs"
            >
              <img
                src={item.url}
                alt={item.label || 'Pinned image'}
                className="w-10 h-10 rounded-lg object-cover border border-white/80 dark:border-white/10 shrink-0"
              />
              <div className="flex flex-col min-w-0 max-w-[180px]">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-700 dark:text-purple-200 truncate">
                  <Pin className="w-3 h-3 shrink-0" />
                  {item.brandName || item.label || 'Pinned Image'}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  {item.source === 'brand'
                    ? `${item.label || 'Brand Photo'} • Brand Synced`
                    : 'Direct Upload'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => removeImage(item.id)}
                disabled={disabled}
                aria-label="Remove pinned image"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white/95 dark:bg-slate-800 border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-500 hover:text-rose-600 hover:border-rose-300 transition-colors cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={disabled || isUploading}
            onClick={() => setIsModalOpen(true)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
              pinnedImages.length > 0
                ? 'bg-purple-50 dark:bg-purple-500/15 border-purple-300 dark:border-purple-500/40 text-purple-700 dark:text-purple-200 shadow-xs'
                : 'bg-gradient-to-r from-purple-50 to-fuchsia-50 dark:from-purple-500/15 dark:to-fuchsia-500/15 border-purple-200 dark:border-purple-500/30 text-purple-700 dark:text-purple-200 hover:border-purple-400'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            Import from Brand Studio
          </button>

          <button
            type="button"
            disabled={disabled || isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-purple-300 hover:text-purple-600 transition-colors cursor-pointer"
          >
            {isUploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-600" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            {isUploading ? 'Uploading...' : 'Upload Image'}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple={maxImages > 1}
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        <span className="text-[11px] text-slate-400 dark:text-slate-500">
          {helperText || 'Hindi, Hinglish, or English • Short prompts supported'}
        </span>
      </div>

      {uploadError && (
        <p className="text-xs text-rose-500 font-medium">{uploadError}</p>
      )}

      {mounted && modalContent ? createPortal(modalContent, document.body) : null}
    </div>
  );
}
