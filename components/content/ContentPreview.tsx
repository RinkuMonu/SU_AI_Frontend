"use client";

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GeneratedContent } from '@/types/content';
import { usePublishPermission } from '@/hooks/usePublishPermission';
import { 
  Copy, 
  RefreshCw, 
  Save, 
  Calendar, 
  Check, 
  Edit2, 
  X, 
  Sparkles, 
  Hash, 
  CheckCircle2, 
  Lightbulb,
  Loader2,
  Clock,
  ArrowRight,
  Download
} from 'lucide-react';
import Link from 'next/link';
import { resolveImageUrl, handleImageError } from '@/lib/imageUtils';

interface ContentPreviewProps {
  content: GeneratedContent;
  onRegenerate: () => boolean | void | Promise<boolean | void>;
  onSave: (editedContent: GeneratedContent) => void | Promise<void>;
  isGenerating?: boolean;
}

export function ContentPreview({ content, onRegenerate, onSave, isGenerating = false }: ContentPreviewProps) {
  const { canPublish } = usePublishPermission();
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState<GeneratedContent>(content);
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isScheduling, setIsScheduling] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);

  // Schedule modal state
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDateStr = tomorrow.toISOString().split('T')[0];
  const [scheduleDate, setScheduleDate] = useState(defaultDateStr);
  const [scheduleTime, setScheduleTime] = useState("10:00");
  const [schedulePlatform, setSchedulePlatform] = useState(content.platform || "Instagram");

  const [notification, setNotification] = useState<{ 
    type: 'success' | 'error' | 'info'; 
    message: string; 
    actionUrl?: string; 
    actionLabel?: string; 
  } | null>(null);

  // Synchronize state when the content prop changes (e.g., when regenerated or when a new card is selected)
  useEffect(() => {
    setEditedContent(content);
    setSchedulePlatform(content.platform || "Instagram");
    setIsEditing(false);
  }, [content]);

  const showNotification = (
    message: string, 
    type: 'success' | 'error' | 'info' = 'success', 
    actionUrl?: string, 
    actionLabel?: string
  ) => {
    setNotification({ type, message, actionUrl, actionLabel });
    setTimeout(() => setNotification(null), 4500);
  };

  const typeLower = (editedContent.type || "").toLowerCase();
  const isReelScript = typeLower.includes("reel");
  const isMicroCopy = typeLower.includes("ad copy") || typeLower.includes("punchy");

  const handleCopyAll = () => {
    let textToCopy = `${editedContent.title}\n\n${editedContent.caption}\n\n${(editedContent.hashtags || []).join(' ')}`;
    if (isReelScript) {
      const scenesText = (editedContent.scenes || [])
        .map((s, i) => `Scene ${s.scene_number || i + 1}${s.duration_seconds ? ` (${s.duration_seconds}s)` : ''}:\nVisual: ${s.visual || ''}\nVoiceover: ${s.voiceover || ''}${s.on_screen_text ? `\nText: ${s.on_screen_text}` : ''}`)
        .join('\n\n');
      textToCopy = `${editedContent.title || 'Reel Script'}\n\n0-3s Hook: ${editedContent.hook || ''}\n\n${scenesText}\n\nCTA: ${editedContent.callToAction || ''}`.trim();
    } else if (isMicroCopy && Array.isArray(editedContent.copy_variants) && editedContent.copy_variants.length > 0) {
      textToCopy = `${editedContent.title || 'Short & Punchy Copy'}\n\n${editedContent.copy_variants.map(v => `${v.label}: ${v.text}`).join('\n')}`.trim();
    }
    navigator.clipboard?.writeText(textToCopy);
    setCopiedAll(true);
    showNotification("Full content copied to clipboard!");
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleCopyCaptionOnly = () => {
    navigator.clipboard?.writeText(editedContent.caption);
    setCopiedCaption(true);
    showNotification("Caption text copied!");
    setTimeout(() => setCopiedCaption(false), 2000);
  };

  const handleDownloadImage = async () => {
    const imgUrl = (editedContent as any).media_url || (editedContent as any).imageUrl || (editedContent as any).image_url;
    if (!imgUrl) {
      showNotification("No image URL available to download.", "info");
      return;
    }
    try {
      const response = await fetch(imgUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `creative-${Date.now()}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      showNotification("Image downloaded successfully!", "success");
    } catch {
      window.open(imgUrl, "_blank");
    }
  };

  const handleDownloadText = () => {
    const textContent = `${editedContent.title || 'Untitled Post'}\n\n${editedContent.caption || ''}\n\n${(editedContent.hashtags || []).map(t => t.startsWith('#') ? t : `#${t}`).join(' ')}\n\nCall to Action: ${editedContent.callToAction || 'None'}`;
    const blob = new Blob([textContent], { type: "text/plain;charset=utf-8" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `copy-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    showNotification("Content text file downloaded!", "success");
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const toSave: GeneratedContent = {
        ...editedContent,
        updatedAt: new Date().toISOString(),
      };
      await onSave(toSave);
      setEditedContent(toSave);
      setIsEditing(false);
      showNotification("Content saved to Content Library!", "success", "/content-library", "View in Library");
    } catch (err: any) {
      console.error("Failed to save content:", err);
      showNotification("Failed to save content. Please try again.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleRegenerateClick = async () => {
    if (isRegenerating || isGenerating || isSaving) return;
    setIsRegenerating(true);
    try {
      const result = await onRegenerate();
      if (result === false) {
        showNotification("Could not regenerate: insufficient credits or generation failed.", "error");
        return;
      }
      showNotification("New variation generated successfully!", "success");
    } catch (err: any) {
      console.warn("Failed to regenerate:", err);
      showNotification(err?.message || "Failed to generate new variation.", "error");
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleConfirmSchedule = async () => {
    setIsScheduling(true);
    try {
      const scheduledIso = new Date(`${scheduleDate}T${scheduleTime}`).toISOString();
      const scheduledContent: GeneratedContent = {
        ...editedContent,
        platform: schedulePlatform,
        status: 'Scheduled',
        scheduledAt: scheduledIso,
        updatedAt: new Date().toISOString(),
      };
      await onSave(scheduledContent);
      setEditedContent(scheduledContent);
      setShowScheduleModal(false);
      setIsEditing(false);
      showNotification(`Post scheduled for ${scheduleDate} at ${scheduleTime}!`, "success", "/content-library", "View in Library");
    } catch (err) {
      console.error("Failed to schedule:", err);
      showNotification("Failed to schedule post.", "error");
    } finally {
      setIsScheduling(false);
    }
  };

  const getPlatformBadgeColor = (platform: string) => {
    const p = (platform || '').toLowerCase();
    if (p.includes('instagram')) return 'bg-gradient-to-r from-pink-500/15 to-purple-500/15 text-pink-600 dark:text-pink-400 border-pink-500/30';
    if (p.includes('linkedin')) return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30';
    if (p.includes('facebook')) return 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30';
    if (p.includes('youtube')) return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30';
    return 'bg-brand-purple/10 text-brand-pink border-brand-purple/30';
  };

  const busy = isSaving || isRegenerating || isGenerating || isScheduling;

  return (
    <>
      <Card className="border border-border/80 shadow-2xl bg-surface/90 backdrop-blur-xl rounded-2xl relative overflow-hidden transition-all">
        {/* Feedback Toast Banner */}
        {notification && (
          <div className={`absolute top-3 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl border shadow-2xl flex items-center gap-2.5 animate-in fade-in slide-in-from-top-2 backdrop-blur-xl max-w-[90%] sm:max-w-md ${
            notification.type === 'error' 
              ? 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/95 dark:border-rose-500/50 dark:text-rose-200' 
              : 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/95 dark:border-emerald-500/50 dark:text-emerald-200'
          }`}>
            {notification.type === 'error' ? (
              <X className="w-4 h-4 text-rose-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span className="text-xs font-medium truncate">{notification.message}</span>
            {notification.actionUrl && (
              <Link 
                href={notification.actionUrl} 
                className="text-xs font-bold text-white underline hover:text-brand-pink transition-colors ml-auto whitespace-nowrap flex items-center gap-1"
              >
                <span>{notification.actionLabel || 'View'}</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            )}
          </div>
        )}

        <CardHeader className="bg-surface-elevated/40 border-b border-border/60 pb-4">
          <div className="flex flex-col gap-3">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <CardTitle className="text-lg sm:text-xl font-bold text-white flex items-center gap-2 whitespace-nowrap">
                  <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-brand-purple shrink-0" />
                  <span>Generated Result</span>
                </CardTitle>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border whitespace-nowrap ${getPlatformBadgeColor(editedContent.platform)}`}>
                  {editedContent.type || 'Post'}
                </span>
                {editedContent.status && (
                  <span className={`text-[11px] px-2 py-0.5 rounded-md font-semibold whitespace-nowrap ${
                    editedContent.status === 'Scheduled' 
                      ? 'bg-sky-50 text-sky-700 border border-sky-200 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-500/30'
                      : editedContent.status === 'Published'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30'
                      : 'bg-slate-100 text-slate-700 border border-slate-300 dark:bg-slate-700/40 dark:text-slate-300 dark:border-slate-600/40'
                  }`}>
                    {editedContent.status}
                  </span>
                )}
              </div>
              <p className="text-xs text-text-muted font-medium leading-relaxed">
                Platform: <span className="text-slate-200">{editedContent.platform}</span> • Tone: <span className="text-slate-200">{editedContent.tone}</span> • Language: <span className="text-slate-200">{editedContent.language}</span>
              </p>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5">
              <Button 
                variant="outline" 
                size="sm" 
                disabled={busy}
                onClick={() => setIsEditing(!isEditing)} 
                className="border-border text-slate-200 hover:text-white hover:bg-surface-secondary text-[11px] h-8 px-2.5 gap-1 whitespace-nowrap"
              >
                {isEditing ? (
                  <>
                    <X className="h-3.5 w-3.5 text-rose-400 shrink-0" /> Cancel
                  </>
                ) : (
                  <>
                    <Edit2 className="h-3.5 w-3.5 text-brand-pink shrink-0" /> Edit
                  </>
                )}
              </Button>

              <Button 
                variant="outline" 
                size="sm" 
                disabled={busy}
                onClick={handleCopyAll} 
                className="border-border text-slate-200 hover:text-white hover:bg-surface-secondary text-[11px] h-8 px-2.5 gap-1 whitespace-nowrap"
              >
                {copiedAll ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-brand-coral shrink-0" /> Copy All
                  </>
                )}
              </Button>

              <Button 
                variant="outline" 
                size="sm" 
                disabled={busy}
                onClick={handleDownloadText} 
                title="Download post as text file"
                className="border-border text-slate-200 hover:text-white hover:bg-surface-secondary text-[11px] h-8 px-2.5 gap-1 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5 text-brand-pink shrink-0" />
                <span>Download Copy</span>
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="pt-6 space-y-6">
          {/* Optional Media Preview */}
          {((editedContent as any).media_url || (editedContent as any).imageUrl || (editedContent as any).image_url) && (
            <div className="rounded-xl overflow-hidden border border-border shadow-md relative group bg-slate-100/80 dark:bg-black/40 p-2 flex flex-col items-center">
              <img 
                src={resolveImageUrl(
                  (editedContent as any).media_url || (editedContent as any).imageUrl || (editedContent as any).image_url,
                  editedContent.title || editedContent.caption
                )} 
                alt="Generated Creative" 
                className="w-full max-w-md h-auto rounded-lg object-contain" 
                onError={(e) => handleImageError(e, editedContent.title || editedContent.caption)}
              />
              <button
                type="button"
                onClick={handleDownloadImage}
                title="Download Image"
                className="absolute top-4 right-4 bg-white/90 hover:bg-white text-slate-800 border-slate-200 dark:bg-black/70 dark:hover:bg-black dark:text-white p-2 rounded-xl border dark:border-white/20 shadow-lg transition-all flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-brand-purple" />
                <span>Download Image</span>
              </button>
            </div>
          )}

          {/* Short & Punchy Copy Variants */}
          {Array.isArray(editedContent.copy_variants) && editedContent.copy_variants.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider">
                Short &amp; Punchy Copy Options
              </h3>
              <div className="space-y-2">
                {editedContent.copy_variants.map((variant, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-border/70 bg-surface-elevated/60 p-3 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-brand-pink">
                        {variant.label}
                      </span>
                      <p className="text-sm text-white leading-snug">{variant.text}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(variant.text);
                        showNotification(`Copied ${variant.label}!`, 'success');
                      }}
                      className="shrink-0 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-200 flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reel / Video Script Hook & Scenes */}
          {(editedContent.hook || (Array.isArray(editedContent.scenes) && editedContent.scenes.length > 0)) && (
            <div className="space-y-3">
              {editedContent.hook && (
                <div className="rounded-xl border-l-4 border-amber-500 bg-amber-500/10 p-3 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                    0-3s Thumb-Stopping Hook
                  </span>
                  <p className="text-sm font-semibold text-white">&ldquo;{editedContent.hook}&rdquo;</p>
                </div>
              )}
              {Array.isArray(editedContent.scenes) && editedContent.scenes.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider">
                    Scene-by-Scene Script ({editedContent.scenes.length} Scenes)
                  </h3>
                  <div className="space-y-2">
                    {editedContent.scenes.map((scene, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-border/70 bg-surface-elevated/60 p-3 space-y-1 text-xs"
                      >
                        <div className="flex items-center justify-between text-[10px] font-bold text-brand-purple">
                          <span>Scene {scene.scene_number || idx + 1}</span>
                          {scene.duration_seconds && <span>{scene.duration_seconds}s</span>}
                        </div>
                        {scene.visual && (
                          <p className="text-slate-300"><span className="text-text-muted font-medium">Visual:</span> {scene.visual}</p>
                        )}
                        {scene.voiceover && (
                          <p className="text-purple-200"><span className="text-text-muted font-medium">Voiceover:</span> &ldquo;{scene.voiceover}&rdquo;</p>
                        )}
                        {scene.on_screen_text && (
                          <p className="text-emerald-400 font-medium">On-Screen Text: {scene.on_screen_text}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Title / Headline */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider">Headline / Title</h3>
            {isEditing ? (
              <input 
                className="w-full p-3 rounded-xl border border-border bg-surface-elevated text-white text-base font-semibold focus:outline-none focus:ring-2 focus:ring-brand-purple/40"
                value={editedContent.title}
                onChange={(e) => setEditedContent({...editedContent, title: e.target.value})}
              />
            ) : (
              <h2 className="text-lg font-bold text-white tracking-tight leading-snug">
                {editedContent.title}
              </h2>
            )}
          </div>

          {/* Caption Card & Hashtags (hidden for Reel Script & Short Micro-Copy) */}
          {!isReelScript && !isMicroCopy && (
            <>
              <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider">Social Caption</h3>
              <button
                type="button"
                onClick={handleCopyCaptionOnly}
                className="text-xs text-brand-pink hover:underline flex items-center gap-1 cursor-pointer font-medium"
              >
                {copiedCaption ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedCaption ? "Copied" : "Copy Caption"}</span>
              </button>
            </div>

            {isEditing ? (
              <textarea 
                rows={6}
                className="w-full p-3.5 rounded-xl border border-border bg-surface-elevated text-white text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-brand-purple/40"
                value={editedContent.caption}
                onChange={(e) => setEditedContent({...editedContent, caption: e.target.value})}
              />
            ) : (
              <div className="rounded-xl border border-border/70 bg-surface-elevated/60 p-4 text-sm text-slate-200 whitespace-pre-wrap leading-relaxed shadow-inner">
                {editedContent.caption}
              </div>
            )}
          </div>

          {/* Hashtags */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-1">
              <Hash className="w-3.5 h-3.5 text-brand-purple" /> Recommended Hashtags
            </h3>
            {isEditing ? (
              <input 
                className="w-full p-2.5 rounded-xl border border-border bg-surface-elevated text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple/40"
                value={(editedContent.hashtags || []).join(' ')}
                onChange={(e) => setEditedContent({...editedContent, hashtags: e.target.value.split(/\s+/).filter(Boolean)})}
              />
            ) : (
              <div className="flex flex-wrap gap-2">
                {(editedContent.hashtags || []).map((tag, i) => (
                  <span 
                    key={i} 
                    className="text-xs font-medium px-2.5 py-1 rounded-lg bg-brand-purple/10 text-brand-pink border border-brand-purple/20 hover:bg-brand-purple/20 transition-colors cursor-pointer"
                    onClick={() => {
                      navigator.clipboard?.writeText(tag);
                      showNotification(`Copied ${tag}`);
                    }}
                    title="Click to copy hashtag"
                  >
                    {tag.startsWith('#') ? tag : `#${tag}`}
                  </span>
                ))}
              </div>
            )}
          </div>
            </>
          )}

          {/* AI Suggestions / Recommendations */}
          {editedContent.suggestions && editedContent.suggestions.length > 0 && !isEditing && (
            <div className="space-y-2.5 p-4 rounded-xl bg-amber-500/5 border border-amber-500/20">
              <h3 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                AI Creative Direction
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {editedContent.suggestions.map((suggestion, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-amber-400 mt-0.5">•</span>
                    <span>{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>

        <CardFooter className="bg-surface-elevated/40 border-t border-border/60 p-4 flex flex-col items-center gap-2.5">
          <div className="w-full flex items-center justify-between gap-2.5">
            <Button 
              variant="outline" 
              onClick={() => setShowScheduleModal(true)} 
              disabled={busy || !canPublish}
              title={!canPublish ? "Draft-Only mode: Ask your Business Owner to enable publishing permission" : undefined}
              className="border-border text-slate-200 hover:text-white hover:bg-surface-secondary text-xs h-9 px-3.5 font-medium whitespace-nowrap flex-1 sm:flex-initial disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Calendar className="h-3.5 w-3.5 mr-1.5 text-sky-400" />
              <span>Schedule Post</span>
            </Button>

            <Button 
              onClick={handleSave} 
              disabled={busy}
              className="bg-brand-gradient hover:opacity-95 text-white font-semibold text-xs h-9 px-4 shadow-md shadow-brand-purple/20 transition-all whitespace-nowrap flex-1 sm:flex-initial"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5 mr-1.5" />
                  <span>Save Content</span>
                </>
              )}
            </Button>
          </div>

          <Button 
            variant="ghost" 
            onClick={handleRegenerateClick} 
            disabled={busy}
            className="text-text-muted hover:text-white hover:bg-surface-secondary text-xs h-8 px-4 transition-all font-medium disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${(isRegenerating || isGenerating) ? 'animate-spin text-brand-purple' : ''}`} />
            {isRegenerating || isGenerating ? "Generating..." : "Regenerate"}
          </Button>
        </CardFooter>
      </Card>

      {/* Schedule Post Modal rendered via Portal above Navbar & Sidebar */}
      {showScheduleModal && typeof document !== "undefined" && createPortal(
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isScheduling) {
              setShowScheduleModal(false);
            }
          }}
        >
          <div className="w-full max-w-lg bg-surface-elevated border border-border/80 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-5 border-b border-border/60 flex items-center justify-between bg-surface/60">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Schedule AI Post</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">Choose when to automatically publish this post.</p>
                </div>
              </div>
              <button 
                type="button" 
                disabled={isScheduling}
                onClick={() => setShowScheduleModal(false)}
                className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-surface-secondary transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-5">
              {/* Post Preview Snippet */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-surface border border-slate-200 dark:border-border/70 space-y-1">
                <span className="text-[10px] font-bold text-brand-pink uppercase tracking-wider">Post Preview</span>
                <p className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-1">{editedContent.title}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{editedContent.caption}</p>
              </div>

              {/* Target Platform */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">Target Social Platform</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { name: 'Instagram', enabled: true },
                    { name: 'Facebook', enabled: true },
                    { name: 'LinkedIn', enabled: false },
                    { name: 'YouTube', enabled: false },
                  ].map(({ name: plat, enabled }) => {
                    const isSelected = enabled && schedulePlatform.toLowerCase() === plat.toLowerCase();
                    return (
                      <button
                        key={plat}
                        type="button"
                        disabled={!enabled}
                        aria-disabled={!enabled}
                        onClick={() => {
                          if (enabled) setSchedulePlatform(plat);
                        }}
                        title={enabled ? `Schedule to ${plat}` : `${plat} coming soon`}
                        className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-all text-center flex items-center justify-center gap-1 ${
                          !enabled
                            ? 'bg-slate-100 dark:bg-white/[0.03] border-slate-200 dark:border-white/10 text-slate-400 dark:text-slate-500 opacity-60 cursor-not-allowed'
                            : isSelected
                              ? 'bg-purple-600/15 dark:bg-brand-purple/25 border-purple-600 dark:border-brand-purple text-purple-700 dark:text-white shadow-sm cursor-pointer'
                              : 'bg-white dark:bg-surface border-slate-300 dark:border-border text-slate-700 dark:text-slate-200 hover:border-purple-500 hover:text-purple-700 dark:hover:text-white cursor-pointer'
                        }`}
                      >
                        <span>{plat}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Date & Time Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-sky-500 dark:text-sky-400" />
                    <span>Publish Date</span>
                  </label>
                  <input
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 dark:border-border bg-white dark:bg-surface text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-purple-600 dark:text-brand-purple" />
                    <span>Publish Time</span>
                  </label>
                  <input
                    type="time"
                    value={scheduleTime}
                    onChange={(e) => setScheduleTime(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 dark:border-border bg-white dark:bg-surface text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand-purple/40"
                  />
                </div>
              </div>

              {/* Recommended Timing Info */}
              <div className="flex items-center gap-2 p-3 rounded-xl bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/25 text-xs text-sky-700 dark:text-sky-300 font-medium">
                <Sparkles className="w-4 h-4 text-sky-500 dark:text-sky-400 shrink-0" />
                <span>Peak engagement window: 10:00 AM – 1:00 PM for {schedulePlatform}.</span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 dark:bg-surface/80 border-t border-slate-200 dark:border-border/60 flex items-center justify-end gap-2.5">
              <Button
                variant="outline"
                type="button"
                disabled={isScheduling}
                onClick={() => setShowScheduleModal(false)}
                className="border-slate-300 dark:border-border text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white h-9 text-xs font-medium cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="button"
                disabled={isScheduling}
                onClick={handleConfirmSchedule}
                className="bg-brand-gradient hover:opacity-95 text-white font-semibold text-xs h-9 px-4 shadow-md shadow-brand-purple/20"
              >
                {isScheduling ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                    <span>Scheduling...</span>
                  </>
                ) : (
                  <>
                    <Calendar className="w-3.5 h-3.5 mr-1.5" />
                    <span>Confirm & Schedule</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

