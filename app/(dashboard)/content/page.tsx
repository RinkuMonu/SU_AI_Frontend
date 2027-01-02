"use client";

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ContentGenerator } from '@/components/content/ContentGenerator';
import { ContentPreview } from '@/components/content/ContentPreview';
import { contentService } from '@/services/content.service';
import { GenerateContentRequest, GeneratedContent } from '@/types/content';
import { Sparkles, Library, Loader2, X, Calendar, Layers, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ActivityService } from '@/services/activity.service';
import { InsufficientCreditsAlert } from '@/components/ui/InsufficientCreditsAlert';
import { CornerDialog } from '@/components/ui/CornerDialog';

function ContentStudioContent() {
  const searchParams = useSearchParams();
  const typeParam = searchParams.get('type');
  const productIdParam = searchParams.get('productId');

  const [isLoading, setIsLoading] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent | null>(null);
  const [lastRequest, setLastRequest] = useState<GenerateContentRequest | null>(null);
  const [hasInsufficientCredits, setHasInsufficientCredits] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [isLoadingLibrary, setIsLoadingLibrary] = useState(false);
  const [libraryItems, setLibraryItems] = useState<GeneratedContent[]>([]);

  const handleOpenLibrary = async () => {
    setIsLibraryOpen(true);
    setIsLoadingLibrary(true);
    try {
      const res = await contentService.getContents();
      const items = Array.isArray(res?.data) ? res.data : [];
      setLibraryItems(items);
    } catch (err) {
      console.error("Failed to load content history:", err);
      setLibraryItems([]);
    } finally {
      setIsLoadingLibrary(false);
    }
  };

  const initialType = typeParam === 'reel' ? 'Reel Script' : typeParam === 'post' ? 'Instagram Post' : 'Instagram Post';

  const handleGenerate = async (data: GenerateContentRequest): Promise<boolean> => {
    setIsLoading(true);
    setHasInsufficientCredits(false);
    setErrorMessage(null);
    setLastRequest(data);

    try {
      const response = await contentService.generateContent(data);
      let finalContent = response.data;
      try {
        const saved = await contentService.saveContent(response.data);
        if (saved?.data) finalContent = saved.data;
      } catch (saveErr) {
        console.warn("Auto-save generated content to history failed:", saveErr);
      }
      setGeneratedContent(finalContent);
      window.dispatchEvent(new Event("credit-update"));

      ActivityService.logActivity({
        title: `Generated ${data.type || "AI Post"}`,
        description: response.data.title || `Created engaging ${data.platform} ${data.type} with AI.`,
        category: "content",
        platform: (data.platform?.toLowerCase() as any) || "ai",
        status: "Draft",
        actionUrl: "/content",
      });
      return true;
    } catch (error: any) {
      const errMsg = (error?.message || error?.response?.data?.detail || "").toString();
      const isCreditOrLimitError =
        error?.response?.status === 402 ||
        error?.response?.status === 403 ||
        errMsg.toLowerCase().includes("credit") ||
        errMsg.includes("INSUFFICIENT_CREDITS") ||
        errMsg.includes("USAGE_LIMIT_REACHED") ||
        errMsg.toLowerCase().includes("monthly limit") ||
        errMsg.toLowerCase().includes("limit of");

      if (isCreditOrLimitError) {
        console.warn("Content generation blocked due to credits/limit:", errMsg);
        setHasInsufficientCredits(true);
      } else {
        console.error("Failed to generate content:", error);
        setErrorMessage(error?.response?.data?.detail || error?.message || "Failed to generate content. Please try again.");
      }
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (editedContent: GeneratedContent) => {
    try {
      const response = await contentService.saveContent(editedContent);
      const savedItem = response.data || editedContent;
      setGeneratedContent(savedItem);
      ActivityService.logActivity({
        title: `${savedItem.status === 'Scheduled' ? 'Scheduled' : 'Saved'} ${savedItem.type || "Content"}`,
        description: savedItem.title || "Saved changes to content library item.",
        category: "content",
        platform: (savedItem.platform?.toLowerCase() as any) || "ai",
        status: savedItem.status || "Completed",
        actionUrl: "/content-library",
      });
    } catch (error) {
      console.error("Failed to save content:", error);
      throw error;
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6 animate-in fade-in duration-500 pb-12 max-w-7xl 2xl:max-w-[1520px] min-[1920px]:max-w-[1760px] mx-auto px-2 min-[375px]:px-3 sm:px-4 lg:px-6 w-full">
      {/* Top Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border/80 pb-5">
        <div className="flex items-center gap-3.5">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-tr from-brand-purple to-pink-500 flex items-center justify-center text-white [&_*]:!text-white shadow-lg shadow-purple-500/20 shrink-0">
            <Sparkles className="h-6 w-6 !text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-normal tracking-tight text-white">
                AI Content Generation
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-brand-purple/20 text-brand-purple text-xs font-normal uppercase tracking-wider border border-brand-purple/30">
                Product Studio
              </span>
            </div>
            <p className="text-xs sm:text-sm text-text-muted mt-0.5">
              Turn your product details into high-converting captions and hashtags.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <Button
            type="button"
            variant="outline"
            onClick={handleOpenLibrary}
            className="border-border bg-surface hover:bg-surface-elevated text-slate-200 hover:text-white rounded-xl shadow-sm text-xs font-normal h-10 px-4 cursor-pointer"
          >
            <Library className="h-4 w-4 mr-2 text-brand-purple" />
            Content Library
          </Button>
        </div>
      </div>

      {/* Inline Content Library History Modal (no navigation) */}
      {isLibraryOpen && (
        <div
          onClick={() => setIsLibraryOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[80vh] flex flex-col rounded-2xl bg-white dark:bg-[#0e1526] border border-slate-200 dark:border-white/15 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-300">
                  <Library className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    Content History
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Your previously generated captions and content
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsLibraryOpen(false)}
                aria-label="Close content history"
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-2.5">
              {isLoadingLibrary ? (
                <div className="py-12 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 gap-2">
                  <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
                  <span className="text-xs">Loading your content history...</span>
                </div>
              ) : libraryItems.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                  No generated content found in your history yet.
                </div>
              ) : (
                libraryItems.map((item, idx) => {
                  const thumb = item.imageUrl || item.image_url || item.media_url;
                  return (
                    <div
                      key={item._id || item.id || idx}
                      onClick={() => {
                        setGeneratedContent(item);
                        setIsLibraryOpen(false);
                      }}
                      className="bg-slate-50/70 dark:bg-white/5 hover:bg-purple-50 dark:hover:bg-[#7C3AED]/15 border border-slate-200 dark:border-white/10 rounded-xl p-3 flex items-center gap-3.5 cursor-pointer transition-colors"
                    >
                      {thumb ? (
                        <div className="w-14 h-14 rounded-lg bg-purple-100 dark:bg-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-300 shrink-0 overflow-hidden border border-slate-200 dark:border-white/10">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={thumb}
                            alt={item.title || "Generated content"}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        </div>
                      ) : (
                        <div className="w-14 h-14 rounded-lg bg-purple-100 dark:bg-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-300 shrink-0">
                          <Layers className="w-5 h-5" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {item.title || item.type || "Generated Content"}
                          </h3>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 shrink-0">
                            {item.status || "Draft"}
                          </span>
                        </div>
                        {item.caption && (
                          <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-1 mt-0.5">
                            {item.caption}
                          </p>
                        )}
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                          <span>{item.platform || "Social"}</span>
                          {item.type && (
                            <>
                              <span>•</span>
                              <span>{item.type}</span>
                            </>
                          )}
                          {item.createdAt && (
                            <>
                              <span>•</span>
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {new Date(item.createdAt).toLocaleDateString()}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {hasInsufficientCredits && <InsufficientCreditsAlert />}

      {/* Main Content: Full-width Step-by-Step Generator, or 2-column when result is generated */}
      {generatedContent ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 xl:gap-8 items-start">
          {/* Left Column: Product-based Generator Form (7 cols) */}
          <div className="lg:col-span-7 w-full space-y-6">
            <ContentGenerator 
              initialType={initialType} 
              initialProductId={productIdParam || ''} 
              onGenerate={async (req) => { await handleGenerate(req); }} 
              isLoading={isLoading} 
            />
          </div>

          {/* Right Column: Generated Content Preview & Actions (5 cols) */}
          <div className="lg:col-span-5 w-full lg:sticky lg:top-6 space-y-4">
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              <ContentPreview 
                content={generatedContent} 
                isGenerating={isLoading}
                onRegenerate={async () => {
                  if (lastRequest) {
                    return await handleGenerate(lastRequest);
                  } else if (generatedContent) {
                    return await handleGenerate({
                      type: generatedContent.type,
                      platform: generatedContent.platform,
                      language: generatedContent.language,
                      tone: generatedContent.tone,
                      productId: generatedContent.productId,
                      targetAudience: generatedContent.targetAudience,
                      topic: generatedContent.topic,
                      callToAction: generatedContent.callToAction,
                      additionalInstructions: generatedContent.additionalInstructions,
                    });
                  }
                  return false;
                }} 
                onSave={handleSave} 
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full space-y-6">
          <ContentGenerator 
            initialType={initialType} 
            initialProductId={productIdParam || ''} 
            onGenerate={async (req) => { await handleGenerate(req); }} 
            isLoading={isLoading} 
          />
        </div>
      )}

      <CornerDialog
        open={!!errorMessage}
        onClose={() => setErrorMessage(null)}
        type="error"
        title="Generation Failed"
        message={errorMessage || ""}
      />
    </div>
  );
}

export default function ContentStudioPage() {
  return (
    <Suspense fallback={<div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-brand-purple" /></div>}>
      <ContentStudioContent />
    </Suspense>
  );
}
