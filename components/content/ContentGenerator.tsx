"use client";

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  Loader2, 
  Sparkles, 
  Wand2, 
  ChevronDown, 
  Share2, 
  Globe, 
  Smile, 
  Package, 
  Users, 
  FileText, 
  Target, 
  MousePointerClick, 
  MessageSquare,
  Sliders,
  Flame,
  Zap,
  ShoppingBag,
  Upload,
  X,
  RefreshCw,
  Image as ImageIcon,
  Tag,
  Check,
  CheckCircle2,
  AlertCircle,
  Film,
  Megaphone,
  Layers,
  IndianRupee,
  Plus,
  ArrowLeft,
  ArrowRight
} from 'lucide-react';
import { ContentStepper, ContentWizardStep } from '@/components/content/ContentStepper';
import { GenerateContentRequest } from '@/types/content';
import { getProducts } from '@/services/product.service';
import { BrandKitToggleCard } from '@/components/brand/BrandKitToggleCard';
import { BrandKit } from '@/types/brand';
import api from '@/lib/api';
import { VoiceInputButton } from '@/components/ui/VoiceInput';

interface ContentGeneratorProps {
  initialType?: string;
  initialProductId?: string;
  onGenerate: (data: GenerateContentRequest) => Promise<void>;
  isLoading: boolean;
}

interface ContentTypeItem {
  id: string;
  label: string;
  category: 'social' | 'caption' | 'ad' | 'promo' | 'reel';
  icon: any;
  defaultPlatform: string;
  desc: string;
  comingSoon?: boolean;
}

const CONTENT_TYPES: ContentTypeItem[] = [
  // Social Posts
  { id: "Instagram Post", label: "Instagram Post", category: "social", icon: Share2, defaultPlatform: "Instagram", desc: "Engaging visual post with hook & copy" },
  { id: "Facebook Post", label: "Facebook Post", category: "social", icon: Share2, defaultPlatform: "Facebook", desc: "Community-driven high engagement post" },
  { id: "LinkedIn Post", label: "LinkedIn Post", category: "social", icon: Share2, defaultPlatform: "LinkedIn", desc: "Thought leadership & business post" },
  // Captions
  { id: "Instagram Caption", label: "Instagram Caption", category: "caption", icon: FileText, defaultPlatform: "Instagram", desc: "Catchy caption with emojis & hashtags" },
  { id: "Ad Copy", label: "Short & Punchy Copy", category: "caption", icon: Zap, defaultPlatform: "Instagram", desc: "High conversion micro-copy" },
  // Advertisements
  { id: "Product Advertisement", label: "Product Advertisement", category: "ad", icon: Megaphone, defaultPlatform: "Instagram", desc: "Conversion-optimized commercial ad copy", comingSoon: true },
  // Promotional
  { id: "Promotional Content", label: "Promotional Content", category: "promo", icon: Tag, defaultPlatform: "Instagram", desc: "Flash sale, offer & discount launch", comingSoon: true },
  { id: "Festival Post", label: "Festival Post", category: "promo", icon: Sparkles, defaultPlatform: "Instagram", desc: "Cultural festive greeting & holiday special" },
  // Reels
  { id: "Reel Script", label: "Reel / Video Script", category: "reel", icon: Film, defaultPlatform: "Instagram", desc: "Multi-scene script with hook, visual cue & CTA" },
];

const CAMPAIGN_OBJECTIVES = [
  { value: "product_promotion", label: "Product Promotion", desc: "Showcase product traits & premium quality" },
  { value: "sales_conversion", label: "Flash Sale / Offer", desc: "Urgency, discount pricing & limited stock" },
  { value: "brand_awareness", label: "Brand Awareness", desc: "Story, craft, trustworthiness & reputation" },
  { value: "festival_special", label: "Festival Special", desc: "Cultural celebration & festive greetings" },
  { value: "new_arrival", label: "New Arrival Launch", desc: "Fresh seasonal drop & early bird access" },
];

const QUICK_FEATURE_SUGGESTIONS = [
  "100% Pure & Authentic",
  "Handcrafted with Care",
  "Premium Luxury Feel",
  "Limited Festive Edition",
  "Free Express Shipping",
  "Eco-Friendly Materials",
  "Easy 7-Day Exchange"
];

const QUICK_AUDIENCES = [
  "Festive & Wedding Shoppers",
  "Young Working Professionals",
  "Luxury Fashion Lovers",
  "Students & Gen-Z Trendsetters",
  "Families & Homemakers"
];

const QUICK_CTAS = [
  "Shop now link in bio",
  "DM us 'ORDER' to buy",
  "Limited stock — tap link",
  "Claim your exclusive 20% off",
  "Comment YES for pricing details"
];

const MANUAL_TONES = [
  "Professional",
  "Friendly",
  "Luxury & Premium",
  "Urgent & Direct",
  "Emotional & Warm",
  "Funny & Relatable",
  "Storytelling"
];

export function ContentGenerator({ initialType, initialProductId, onGenerate, isLoading }: ContentGeneratorProps) {
  // Brand Kit State
  const [useBrandKit, setUseBrandKit] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("su_content_use_brand_kit");
      return stored !== "false";
    }
    return true;
  });
  const [loadedBrandKit, setLoadedBrandKit] = useState<BrandKit | null>(null);
  const [isBrandKitComplete, setIsBrandKitComplete] = useState<boolean>(false);

  // Content Selection
  const [selectedType, setSelectedType] = useState<string>(initialType || "Instagram Post");
  const [platform, setPlatform] = useState<string>("Instagram");
  const [language, setLanguage] = useState<string>("English");
  const [manualTone, setManualTone] = useState<string>("Professional");

  // Product Fields
  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [features, setFeatures] = useState("");
  const [price, setPrice] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [campaignObjective, setCampaignObjective] = useState("product_promotion");
  const [callToAction, setCallToAction] = useState("");
  const [additionalInstructions, setAdditionalInstructions] = useState("");

  // Product Image Uploads
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [replaceIndex, setReplaceIndex] = useState<number | null>(null);

  // Product Catalog Integration
  const [products, setProducts] = useState<any[]>([]);
  const [selectedCatalogId, setSelectedCatalogId] = useState<string>(initialProductId || "");
  const [showCatalogSelector, setShowCatalogSelector] = useState(false);

  // Form Validation & Feedback
  const [validationError, setValidationError] = useState<string | null>(null);

  // Step-by-step Wizard State
  const [currentStep, setCurrentStep] = useState<ContentWizardStep>(1);
  const [highestStepReached, setHighestStepReached] = useState<number>(1);

  const goToStep = (step: ContentWizardStep) => {
    setValidationError(null);
    setCurrentStep(step);
    setHighestStepReached((prev) => Math.max(prev, step));
  };

  const canNavigateToStep = (targetStep: ContentWizardStep): boolean => {
    if (targetStep === 1) return true;
    // Lock remaining steps until at least one product photo is uploaded
    if (uploadedImages.length === 0) return false;
    if (targetStep <= currentStep || targetStep <= highestStepReached) return true;
    if (targetStep === currentStep + 1) {
      if (currentStep === 2) {
        return Boolean(productName.trim() || productDescription.trim() || uploadedImages.length > 0);
      }
      return true;
    }
    return false;
  };

  const handleNextFromStep1 = () => {
    if (uploadedImages.length === 0) {
      setValidationError("Please upload at least one product photo before proceeding to the next step.");
      return;
    }
    goToStep(2);
  };

  const handleNextFromStep2 = () => {
    if (!productName.trim() && !productDescription.trim() && uploadedImages.length === 0) {
      setValidationError("Please provide a Product Name, Description, or upload at least one product photo.");
      return;
    }
    goToStep(3);
  };

  const handleNextFromStep3 = () => {
    goToStep(4);
  };

  const handleResetWizard = () => {
    setValidationError(null);
    setCurrentStep(1);
    setHighestStepReached(1);
    setSelectedType(initialType || "Instagram Post");
    setPlatform("Instagram");
    setLanguage("English");
    setManualTone("Professional");
    setProductName("");
    setProductDescription("");
    setFeatures("");
    setPrice("");
    setTargetAudience("");
    setCampaignObjective("product_promotion");
    setCallToAction("");
    setAdditionalInstructions("");
    setUploadedImages([]);
    setSelectedCatalogId("");
    setShowCatalogSelector(false);
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  // Load existing products from catalog
  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await getProducts();
        if (data && data.length > 0) {
          setProducts(data);
          if (initialProductId) {
            const found = data.find((p: any) => p.id === initialProductId);
            if (found) {
              setProductName(found.name || "");
              setProductDescription(found.description || "");
              if (found.price) setPrice(String(found.price));
              if (found.images && found.images.length > 0) {
                setUploadedImages(found.images);
              }
            }
          }
        }
      } catch (err) {
        console.warn("Catalog fetch fallback", err);
      }
    }
    loadProducts();
  }, [initialProductId]);

  const handleToggleBrandKit = (enabled: boolean) => {
    setUseBrandKit(enabled);
    if (typeof window !== "undefined") {
      localStorage.setItem("su_content_use_brand_kit", enabled ? "true" : "false");
    }
  };

  const handleCatalogSelect = (productId: string) => {
    setSelectedCatalogId(productId);
    const prod = products.find(p => p.id === productId);
    if (prod) {
      setProductName(prod.name || "");
      if (prod.description) setProductDescription(prod.description);
      if (prod.price) setPrice(String(prod.price));
      if (prod.images && prod.images.length > 0) {
        setUploadedImages(prod.images.slice(0, 4));
      }
      setValidationError(null);
    }
  };

  // Image Upload Handling (supports both direct API upload and local preview fallback)
  const processFiles = async (files: File[]) => {
    if (files.length === 0) return;
    if (uploadedImages.length + files.length > 4) {
      alert("You can upload a maximum of 4 product images.");
      return;
    }

    setIsUploading(true);
    setValidationError(null);

    const newUrls: string[] = [];

    for (const file of files) {
      try {
        const formData = new FormData();
        formData.append("file", file);

        const response = await api.post("/api/v1/fashion/products/upload-image", formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });

        if (response.data?.success && response.data?.image_url) {
          newUrls.push(response.data.image_url);
        } else {
          // Local fallback preview URL
          newUrls.push(URL.createObjectURL(file));
        }
      } catch (err) {
        console.warn("Upload API fallback to local URL preview", err);
        newUrls.push(URL.createObjectURL(file));
      }
    }

    setUploadedImages(prev => [...prev, ...newUrls]);
    setIsUploading(false);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(Array.from(e.target.files));
      e.target.value = "";
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(Array.from(e.dataTransfer.files));
    }
  };

  const removeImage = (index: number) => {
    setUploadedImages(prev => {
      const next = prev.filter((_, i) => i !== index);
      if (next.length === 0) {
        setHighestStepReached(1);
      }
      return next;
    });
  };

  const startReplaceImage = (index: number) => {
    setReplaceIndex(index);
    replaceInputRef.current?.click();
  };

  const handleReplaceFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0 || replaceIndex === null) return;
    const file = e.target.files[0];
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await api.post("/api/v1/fashion/products/upload-image", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      const url = response.data?.image_url || URL.createObjectURL(file);
      setUploadedImages(prev => {
        const next = [...prev];
        next[replaceIndex] = url;
        return next;
      });
    } catch {
      const fallbackUrl = URL.createObjectURL(file);
      setUploadedImages(prev => {
        const next = [...prev];
        next[replaceIndex] = fallbackUrl;
        return next;
      });
    } finally {
      setIsUploading(false);
      setReplaceIndex(null);
      e.target.value = "";
    }
  };

  const splitDelimitedValues = (value: string, delimiter: string) =>
    value
      .split(delimiter.trim() === "•" ? /\s*•\s*/ : /\s*,\s*/)
      .map((item) => item.trim())
      .filter(Boolean);

  const toggleDelimitedChip = (
    currentValue: string,
    setValue: React.Dispatch<React.SetStateAction<string>>,
    chip: string,
    delimiter: string
  ) => {
    setValue((prev) => {
      const parts = splitDelimitedValues(prev, delimiter);
      if (parts.includes(chip)) {
        return parts.filter((item) => item !== chip).join(delimiter);
      }
      return parts.length > 0 ? `${parts.join(delimiter)}${delimiter}${chip}` : chip;
    });
  };

  const handleToggleFeatureChip = (chip: string) => {
    toggleDelimitedChip(features, setFeatures, chip, " • ");
  };

  const handleToggleAudienceChip = (chip: string) => {
    toggleDelimitedChip(targetAudience, setTargetAudience, chip, ", ");
  };

  // Submission validation
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentStep !== 4) {
      if (currentStep === 1) handleNextFromStep1();
      else if (currentStep === 2) handleNextFromStep2();
      else if (currentStep === 3) handleNextFromStep3();
      return;
    }
    setValidationError(null);

    // Ensure user provided either a product name, description, or at least one image
    if (!productName.trim() && !productDescription.trim() && uploadedImages.length === 0) {
      setValidationError("Please provide a Product Name, Description, or upload at least one product photo.");
      return;
    }

    const payload: GenerateContentRequest = {
      type: selectedType,
      platform,
      language,
      tone: useBrandKit && loadedBrandKit?.tone ? loadedBrandKit.tone : manualTone,
      productId: selectedCatalogId || undefined,
      productName: productName.trim() || undefined,
      productDescription: productDescription.trim() || undefined,
      features: features.trim() || undefined,
      price: price.trim() || undefined,
      targetAudience: targetAudience.trim() || undefined,
      campaignObjective,
      productImages: uploadedImages,
      callToAction: callToAction.trim() || undefined,
      additionalInstructions: additionalInstructions.trim() || undefined,
      // Brand Kit parameters
      use_brand_kit: useBrandKit && isBrandKitComplete,
      brand_kit_id: (useBrandKit && loadedBrandKit) ? loadedBrandKit.id : undefined,
      brand_name: (useBrandKit && loadedBrandKit) ? loadedBrandKit.business_name : undefined,
      brand_colors: (useBrandKit && loadedBrandKit) ? {
        primary: loadedBrandKit.primary_color,
        secondary: loadedBrandKit.secondary_color,
        accent: loadedBrandKit.accent_color,
      } : undefined,
      brand_font: (useBrandKit && loadedBrandKit) ? loadedBrandKit.font : undefined,
      brand_tone: (useBrandKit && loadedBrandKit) ? loadedBrandKit.tone : undefined,
      logo_url: (useBrandKit && loadedBrandKit?.logo_url) ? loadedBrandKit.logo_url : undefined,
      include_logo: Boolean(useBrandKit && loadedBrandKit?.logo_url),
    };

    await onGenerate(payload);
  };

  return (
    <div className="space-y-5">
      {/* ══════════════════════════════════════════
          BOX 1: Product-Based AI Studio & Brand Kit
         ══════════════════════════════════════════ */}
      <Card className="border border-border/80 bg-surface/90 backdrop-blur-xl shadow-lg rounded-2xl relative overflow-hidden transition-all">
        <CardHeader className="p-3.5 sm:p-6 pb-3.5 sm:pb-4 border-b border-border/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-brand-purple/20 flex items-center justify-center text-brand-purple border border-brand-purple/30 shadow-inner shrink-0">
                <ShoppingBag className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="min-w-0">
                <CardTitle className="text-lg sm:text-xl font-normal text-white tracking-tight flex items-center gap-2">
                  Product-Based AI Studio
                </CardTitle>
                <CardDescription className="text-xs text-text-muted mt-0.5">
                  Generate high-converting posts, captions, ads &amp; reels from your product details.
                </CardDescription>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-purple/10 border border-brand-purple/20 text-brand-purple text-[11px] font-normal whitespace-nowrap shrink-0">
                <Sparkles className="w-3 h-3 animate-pulse shrink-0" />
                <span>AI Copywriter &amp; Visuals</span>
              </div>
              <button
                type="button"
                onClick={handleResetWizard}
                title="Reset workflow"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-border/80 bg-surface hover:border-brand-purple/50 text-text-muted hover:text-white text-[11px] font-normal transition-all cursor-pointer shrink-0"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-3.5 sm:p-6 pt-4 sm:pt-5 space-y-4">
          {/* Prominent Use My Brand Kit Toggle */}
          <BrandKitToggleCard
            enabled={useBrandKit}
            onChange={handleToggleBrandKit}
            onBrandKitLoaded={(brand, complete) => {
              setLoadedBrandKit(brand);
              setIsBrandKitComplete(complete);
            }}
            title="Use My Brand Kit"
            description="Automatically infuse your brand's colors, typography, logo, and brand tone into this content."
          />

          {/* Validation Warning Alert */}
          {validationError && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 flex items-center justify-between gap-3 animate-in fade-in">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
                <span className="font-semibold">{validationError}</span>
              </div>
              <button
                type="button"
                onClick={() => setValidationError(null)}
                className="text-amber-400 hover:text-white p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Step-by-Step Progress Stepper */}
      <ContentStepper
        currentStep={currentStep}
        onStepClick={(s) => goToStep(s)}
        canNavigateToStep={canNavigateToStep}
      />

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* ══════════════════════════════════════════
            BOX 2 (STEP 1): Product Photos & Uploads
           ══════════════════════════════════════════ */}
        {currentStep === 1 && (
        <Card className="border border-border/80 bg-surface/90 backdrop-blur-xl shadow-lg rounded-2xl relative overflow-hidden transition-all animate-in fade-in slide-in-from-bottom-4 duration-300">
          <CardContent className="p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <Label className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-brand-purple/20 text-brand-purple text-xs font-bold flex items-center justify-center shrink-0">1</span>
                  Product Photos (Up to 4)
                </Label>
                <p className="text-[11px] text-text-muted mt-1 leading-relaxed">
                  Drag &amp; drop product photos or select from your catalog. Vision models analyze color, cut &amp; style.
                </p>
              </div>

              {products.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowCatalogSelector(!showCatalogSelector)}
                  className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all self-start cursor-pointer ${
                    showCatalogSelector
                      ? "bg-brand-purple text-white border-brand-purple shadow-sm"
                      : "bg-brand-purple/10 hover:bg-brand-purple/20 text-brand-purple border-brand-purple/30"
                  }`}
                >
                  <Package className="w-3.5 h-3.5 shrink-0" />
                  <span>{showCatalogSelector ? "Hide Catalog" : "Pick from Catalog"}</span>
                </button>
              )}
            </div>

            {/* Catalog Selector Dropdown */}
            {showCatalogSelector && products.length > 0 && (
              <div className="p-3 rounded-xl bg-surface border border-border space-y-2 animate-in fade-in duration-200">
                <span className="text-xs font-semibold text-white block">Select a saved product:</span>
                <div className="relative">
                  <select
                    value={selectedCatalogId}
                    onChange={(e) => handleCatalogSelect(e.target.value)}
                    className="w-full bg-[#0a142c] border border-border rounded-xl py-2.5 pl-3 pr-9 text-xs text-white focus:outline-none focus:border-brand-purple cursor-pointer appearance-none"
                  >
                    <option value="">-- Choose from your catalog --</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} {p.price ? `(₹${p.price})` : ""}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                </div>
              </div>
            )}

            {/* Hidden File Inputs */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileInputChange}
              className="hidden"
            />
            <input
              ref={replaceInputRef}
              type="file"
              accept="image/*"
              onChange={handleReplaceFile}
              className="hidden"
            />

            {/* Drag & Drop Upload Area */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => {
                if (uploadedImages.length < 4) fileInputRef.current?.click();
              }}
              className={`rounded-xl border-2 border-dashed p-4 sm:p-5 text-center transition-all cursor-pointer ${
                isDragging
                  ? "border-brand-purple bg-brand-purple/10"
                  : "border-border/80 hover:border-brand-purple/50 bg-[#060d1d]/80 hover:bg-[#060d1d]"
              }`}
            >
              <div className="flex flex-col items-center justify-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-brand-purple/15 flex items-center justify-center text-brand-purple">
                  {isUploading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Upload className="w-5 h-5" />
                  )}
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-white">
                    {isUploading ? "Uploading photos..." : "Click or drag & drop product photos here"}
                  </p>
                  <p className="text-[11px] text-text-muted">
                    Supports JPG, PNG, WEBP (Max 4 images • {uploadedImages.length}/4 added)
                  </p>
                </div>
              </div>
            </div>

            {/* Uploaded Images Thumbnails Grid */}
            {uploadedImages.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                {uploadedImages.map((url, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-square rounded-xl overflow-hidden bg-black/50 border border-border group shadow-sm"
                  >
                    <img
                      src={url}
                      alt={`Product photo ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />

                    {/* Primary Badge */}
                    {idx === 0 && (
                      <span className="absolute top-1.5 left-1.5 bg-brand-purple text-white text-[9px] font-black px-1.5 py-0.5 rounded shadow">
                        MAIN
                      </span>
                    )}

                    {/* Hover Overlay Actions */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          startReplaceImage(idx);
                        }}
                        title="Replace this image"
                        className="p-1.5 rounded-lg bg-white/20 hover:bg-white/40 text-white transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeImage(idx);
                        }}
                        title="Remove image"
                        className="p-1.5 rounded-lg bg-rose-500/80 hover:bg-rose-600 text-white transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {/* Step 1 Navigation */}
            <div className="pt-3 border-t border-border/60 flex flex-col-reverse min-[425px]:flex-row items-stretch min-[425px]:items-center justify-between gap-2.5 sm:gap-3">
              {uploadedImages.length === 0 ? (
                <span className="text-[11px] text-text-muted text-center min-[425px]:text-left">
                  Upload at least 1 product photo to unlock the next steps.
                </span>
              ) : (
                <span className="hidden min-[425px]:inline" />
              )}
              <Button
                type="button"
                onClick={handleNextFromStep1}
                disabled={uploadedImages.length === 0 || isUploading}
                className="h-10 px-5 bg-brand-gradient hover:opacity-95 text-white font-semibold text-xs rounded-xl shadow-lg shadow-brand-purple/20 transition-all cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>Next: Product Details</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
        )}

        {/* ══════════════════════════════════════════
            BOX 3 (STEP 2): Product Information
           ══════════════════════════════════════════ */}
        {currentStep === 2 && (
        <Card className="border border-border/80 bg-surface/90 backdrop-blur-xl shadow-lg rounded-2xl relative overflow-hidden transition-all animate-in fade-in slide-in-from-bottom-4 duration-300">
          <CardContent className="p-3.5 sm:p-4 space-y-3">
            <Label className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-brand-purple/20 text-brand-purple text-xs font-bold flex items-center justify-center shrink-0">2</span>
              Product Details &amp; Highlights
            </Label>

            {/* Product Name & Price Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
              <div className="sm:col-span-2 space-y-1">
                <Label htmlFor="prodName" className="text-xs font-semibold text-slate-200 whitespace-nowrap block">
                  Product Name <span className="text-rose-400">*</span>
                </Label>
                <Input
                  id="prodName"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="e.g. Royal Kanjivaram Silk Saree"
                  className="h-9 rounded-xl bg-surface border-border text-white text-xs placeholder:text-text-muted/60 focus:border-brand-purple"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="prodPrice" className="text-xs font-semibold text-slate-200 whitespace-nowrap block">
                  Price <span className="text-text-muted font-normal">(Optional)</span>
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-xs font-semibold">₹</span>
                  <Input
                    id="prodPrice"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="4,999"
                    className="h-9 pl-7 rounded-xl bg-surface border-border text-white text-xs placeholder:text-text-muted/60 focus:border-brand-purple"
                  />
                </div>
              </div>
            </div>

            {/* Product Description */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <Label htmlFor="prodDesc" className="text-xs font-semibold text-slate-200">
                  Product Description
                </Label>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-text-muted font-mono">{productDescription.length}/400 chars</span>
                  <VoiceInputButton
                    onTranscript={(text) => setProductDescription(text)}
                    currentValue={productDescription}
                    size="sm"
                    tooltip="Speak product description"
                  />
                </div>
              </div>
              <div className="relative">
                <textarea
                  id="prodDesc"
                  rows={2}
                  maxLength={400}
                  value={productDescription}
                  onChange={(e) => setProductDescription(e.target.value)}
                  placeholder="e.g. Traditional pure silk saree woven with intricate golden zari motifs and regal contrast pallu..."
                  className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-white placeholder:text-text-muted/60 focus:outline-none focus:border-brand-purple leading-snug"
                />
              </div>
            </div>

            {/* Features / Key Selling Points */}
            <div className="space-y-1">
              <Label htmlFor="prodFeatures" className="text-xs font-semibold text-slate-200">
                Key Features / Bullet Points <span className="text-text-muted font-normal">(Optional)</span>
              </Label>
              <div className="relative">
                <Input
                  id="prodFeatures"
                  value={features}
                  onChange={(e) => setFeatures(e.target.value)}
                  placeholder="e.g. 100% Pure Mulberry Silk • Zari Woven Border • Lightweight Festive Drape"
                  className="h-9 rounded-xl bg-surface border-border text-white text-xs placeholder:text-text-muted/60 focus:border-brand-purple pr-8"
                />
                {features && (
                  <button
                    type="button"
                    onClick={() => setFeatures('')}
                    aria-label="Clear key features"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1 pt-0.5">
                <span className="text-[10px] text-text-muted mr-0.5">Suggestions:</span>
                {QUICK_FEATURE_SUGGESTIONS.map((feat) => {
                  const isSelected = splitDelimitedValues(features, " • ").includes(feat);
                  return (
                    <button
                      key={feat}
                      type="button"
                      onClick={() => handleToggleFeatureChip(feat)}
                      aria-pressed={isSelected}
                      className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full border transition-colors cursor-pointer leading-tight ${
                        isSelected
                          ? "bg-brand-purple/10 border-brand-purple text-brand-purple font-medium"
                          : "bg-surface border-border/80 text-text-muted hover:text-white hover:border-brand-purple"
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <span>{feat}</span>
                          <X className="w-2.5 h-2.5 shrink-0" />
                        </>
                      ) : (
                        <>+ {feat}</>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Target Audience & Campaign Objective */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <Label htmlFor="prodAudience" className="text-xs font-semibold text-slate-200">
                  Target Audience <span className="text-text-muted font-normal">(Optional)</span>
                </Label>
                <div className="relative">
                  <Input
                    id="prodAudience"
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    placeholder="e.g. Brides &amp; wedding shoppers in India"
                    className="h-9 rounded-xl bg-surface border-border text-white text-xs placeholder:text-text-muted/60 focus:border-brand-purple pr-8"
                  />
                  {targetAudience && (
                    <button
                      type="button"
                      onClick={() => setTargetAudience('')}
                      aria-label="Clear target audience"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-white transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {QUICK_AUDIENCES.map((aud) => {
                    const isSelected = splitDelimitedValues(targetAudience, ", ").includes(aud);
                    return (
                      <button
                        key={aud}
                        type="button"
                        onClick={() => handleToggleAudienceChip(aud)}
                        aria-pressed={isSelected}
                        className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full border transition-colors cursor-pointer leading-tight ${
                          isSelected
                            ? "bg-brand-purple/10 border-brand-purple text-brand-purple font-medium"
                            : "bg-surface border-border/80 text-text-muted hover:text-white hover:border-brand-purple"
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <span>{aud}</span>
                            <X className="w-2.5 h-2.5 shrink-0" />
                          </>
                        ) : (
                          <>+ {aud}</>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="campaignObj" className="text-xs font-semibold text-slate-200">
                  Campaign Objective
                </Label>
                <div className="relative">
                  <select
                    id="campaignObj"
                    value={campaignObjective}
                    onChange={(e) => setCampaignObjective(e.target.value)}
                    className="w-full h-9 appearance-none rounded-xl border border-border bg-surface px-3 text-xs text-white focus:outline-none focus:border-brand-purple cursor-pointer pr-8"
                  >
                    {CAMPAIGN_OBJECTIVES.map((obj) => (
                      <option key={obj.value} value={obj.value}>
                        {obj.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted" />
                </div>
              </div>
            </div>
            {/* Step 2 Navigation */}
            <div className="pt-3 border-t border-border/60 flex items-center justify-between gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => goToStep(1)}
                className="h-10 px-4 rounded-xl border-border bg-surface hover:bg-surface-elevated text-slate-200 hover:text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </Button>
              <Button
                type="button"
                onClick={handleNextFromStep2}
                className="h-10 px-5 bg-brand-gradient hover:opacity-95 text-white font-semibold text-xs rounded-xl shadow-lg shadow-brand-purple/20 transition-all cursor-pointer inline-flex items-center gap-2"
              >
                <span>Next: Content Type</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
        )}

        {/* ══════════════════════════════════════════
            BOX 4 (STEP 3): Content Type Selection
           ══════════════════════════════════════════ */}
        {currentStep === 3 && (
        <Card className="border border-border/80 bg-surface/90 backdrop-blur-xl shadow-lg rounded-2xl relative overflow-hidden transition-all animate-in fade-in slide-in-from-bottom-4 duration-300">
          <CardContent className="p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-brand-purple/20 text-brand-purple text-xs font-bold flex items-center justify-center shrink-0">3</span>
                Select Content Type
              </Label>
              <span className="text-[11px] text-text-muted">Choose your desired output format</span>
            </div>

            <div className="grid grid-cols-1 min-[425px]:grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-3">
              {CONTENT_TYPES.map((type) => {
                const Icon = type.icon;
                const isComingSoon = Boolean(type.comingSoon);
                const isSelected = !isComingSoon && selectedType === type.id;
                return (
                  <button
                    key={type.id}
                    type="button"
                    disabled={isComingSoon}
                    aria-disabled={isComingSoon}
                    onClick={() => {
                      if (isComingSoon) return;
                      setSelectedType(type.id);
                      setPlatform(type.defaultPlatform);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between group ${
                      isComingSoon
                        ? "bg-surface/60 border-border/50 opacity-65 cursor-not-allowed"
                        : isSelected
                          ? "bg-brand-purple/15 border-brand-purple ring-1 ring-brand-purple cursor-pointer"
                          : "bg-surface border-border hover:border-border/80 cursor-pointer"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                        isSelected ? "bg-brand-purple text-white" : "bg-white/5 text-text-muted group-hover:text-white"
                      }`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      {isComingSoon ? (
                        <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                          Coming Soon
                        </span>
                      ) : isSelected ? (
                        <Check className="w-3.5 h-3.5 text-brand-purple" />
                      ) : null}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white tracking-tight">{type.label}</h4>
                      <p className="text-[10px] text-text-muted leading-tight mt-0.5 line-clamp-1">{type.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
            {/* Step 3 Navigation */}
            <div className="pt-3 border-t border-border/60 flex items-center justify-between gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => goToStep(2)}
                className="h-10 px-4 rounded-xl border-border bg-surface hover:bg-surface-elevated text-slate-200 hover:text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </Button>
              <Button
                type="button"
                onClick={handleNextFromStep3}
                className="h-10 px-5 bg-brand-gradient hover:opacity-95 text-white font-semibold text-xs rounded-xl shadow-lg shadow-brand-purple/20 transition-all cursor-pointer inline-flex items-center gap-2"
              >
                <span>Next: Platform &amp; Generate</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
        )}

        {/* ══════════════════════════════════════════
            BOX 5 (STEP 4): Platform, Language & Tone
           ══════════════════════════════════════════ */}
        {currentStep === 4 && (
        <Card className="border border-border/80 bg-surface/90 backdrop-blur-xl shadow-lg rounded-2xl relative overflow-hidden transition-all animate-in fade-in slide-in-from-bottom-4 duration-300">
          <CardContent className="p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-brand-purple/20 text-brand-purple text-xs font-bold flex items-center justify-center shrink-0">4</span>
                Platform &amp; Language Options
              </Label>
              {useBrandKit && isBrandKitComplete && (
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full flex items-center gap-1 shrink-0 whitespace-nowrap">
                  <CheckCircle2 className="w-3 h-3 shrink-0" /> Brand Voice Applied
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Target Platform */}
              <div className="space-y-1.5">
                <Label htmlFor="platformSelect" className="text-xs font-semibold text-slate-200">
                  Target Social Platform
                </Label>
                <div className="relative">
                  <select
                    id="platformSelect"
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    className="w-full h-10 rounded-xl border border-border bg-surface pl-3 pr-9 text-xs text-white focus:outline-none focus:border-brand-purple cursor-pointer appearance-none"
                  >
                    <option value="Instagram">Instagram</option>
                    <option value="Facebook">Facebook</option>
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="YouTube">YouTube</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                </div>
              </div>

              {/* Copywriting Language */}
              <div className="space-y-1.5">
                <Label htmlFor="languageSelect" className="text-xs font-semibold text-slate-200">
                  Copywriting Language
                </Label>
                <div className="relative">
                  <select
                    id="languageSelect"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full h-10 rounded-xl border border-border bg-surface pl-3 pr-9 text-xs text-white focus:outline-none focus:border-brand-purple cursor-pointer appearance-none"
                  >
                    <option value="English">English (Global Luxury &amp; Professional)</option>
                    <option value="Hinglish">🇮🇳 Hinglish (Most Popular for Conversions)</option>
                    <option value="Hindi">हिंदी (Hindi)</option>
                    <option value="Gujarati">ગુજરાતી (Gujarati)</option>
                    <option value="Marathi">मराठी (Marathi)</option>
                    <option value="Punjabi">ਪੰਜਾਬੀ (Punjabi)</option>
                    <option value="Tamil">தமிழ் (Tamil)</option>
                    <option value="Telugu">తెలుగు (Telugu)</option>
                    <option value="Bengali">বাংলা (Bengali)</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                </div>
              </div>
            </div>

            {/* Manual Tone Selection when Brand Kit is OFF */}
            {!useBrandKit && (
              <div className="pt-2 border-t border-border/50 space-y-2 animate-in fade-in">
                <Label className="text-xs font-semibold text-slate-200">Brand Voice &amp; Tone (Manual)</Label>
                <div className="flex flex-wrap gap-1.5">
                  {MANUAL_TONES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setManualTone(t)}
                      className={`text-xs px-2.5 py-1 rounded-xl border font-medium transition-all cursor-pointer ${
                        manualTone === t
                          ? "bg-brand-purple/20 border-brand-purple text-white ring-1 ring-brand-purple"
                          : "bg-surface border-border text-text-muted hover:text-white"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Call To Action */}
            <div className="space-y-1.5 pt-1">
              <Label htmlFor="ctaInput" className="text-xs font-semibold text-slate-200">
                Call to Action (CTA) <span className="text-text-muted font-normal">(Optional)</span>
              </Label>
              <Input
                id="ctaInput"
                value={callToAction}
                onChange={(e) => setCallToAction(e.target.value)}
                placeholder="e.g. Shop now link in bio"
                className="h-10 rounded-xl bg-surface border-border text-white text-xs placeholder:text-text-muted/60 focus:border-brand-purple"
              />
              <div className="flex flex-wrap gap-1 pt-1">
                {QUICK_CTAS.map((c) => {
                  const isSelected = callToAction.trim() === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCallToAction(isSelected ? "" : c)}
                      aria-pressed={isSelected}
                      className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full border transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-brand-purple/10 border-brand-purple text-brand-purple font-medium"
                          : "bg-surface border-border/80 text-text-muted hover:text-white hover:border-brand-purple"
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <span>{c}</span>
                          <X className="w-2.5 h-2.5 shrink-0" />
                        </>
                      ) : (
                        <>+ {c}</>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Additional Custom Instructions */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between">
                <Label htmlFor="addInst" className="text-xs font-semibold text-slate-200">
                  Additional Custom Instructions <span className="text-text-muted font-normal">(Optional)</span>
                </Label>
                <VoiceInputButton
                  onTranscript={(text) => setAdditionalInstructions(text)}
                  currentValue={additionalInstructions}
                  size="sm"
                  tooltip="Speak instructions (English/Hindi)"
                />
              </div>
              <div className="relative">
                <textarea
                  id="addInst"
                  rows={2}
                  value={additionalInstructions}
                  onChange={(e) => setAdditionalInstructions(e.target.value)}
                  placeholder="Any special offers, hashtags, emojis, or styling nuances you want AI to include?"
                  className="w-full rounded-xl border border-border bg-surface p-2.5 text-xs text-white placeholder:text-text-muted/60 focus:outline-none focus:border-brand-purple leading-relaxed"
                />
                
              </div>
            </div>
            {/* Step 4 Navigation & Generate Button */}
            <div className="pt-3 border-t border-border/60 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => goToStep(3)}
                className="h-12 px-5 rounded-xl border-border bg-surface hover:bg-surface-elevated text-slate-200 hover:text-white text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </Button>

              <Button
                type="submit"
                disabled={isLoading || (!productName.trim() && !productDescription.trim() && uploadedImages.length === 0)}
                className="flex-1 h-12 bg-brand-gradient hover:opacity-95 text-white font-bold text-sm rounded-xl shadow-xl shadow-brand-purple/20 transition-all duration-200 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin text-white" />
                    Generating AI Content &amp; Visuals...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4 text-white animate-pulse" />
                    Generate {selectedType}
                    <span className="text-xs font-normal opacity-80 ml-1">
                      ({useBrandKit && isBrandKitComplete ? "With Brand Kit" : "Standard"})
                    </span>
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
        )}
      </form>
    </div>
  );
}
