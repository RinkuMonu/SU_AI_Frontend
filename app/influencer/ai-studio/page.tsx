"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import influencerService from '@/services/influencer.service';
import {
  Sparkles,
  Copy,
  Check,
  RefreshCw,
  Wand2,
  FileText,
  Hash,
  Send,
  Zap,
  ChevronDown,
  Download,
  Bell,
  Play,
  Pause,
  Lightbulb,
  Megaphone,
  Image as ImageIcon,
  ArrowRight,
  Video,
  Clapperboard,
  Eye,
  X,
  History,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider';
import { useSiteTheme } from '@/components/theme/SiteThemeToggle';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

type StudioTool = 'hooks' | 'scripts' | 'captions' | 'pitches';
type ContentType = 'reel' | 'post' | 'pitch' | 'ideas';
type LanguageMode = 'English' | 'Hinglish' | 'Hindi';

interface ScriptAct {
  label: string;
  time: string;
  line: string;
}

interface OutputItem {
  id: string;
  cardKey: 'reel_script' | 'instagram_post' | 'brand_pitch' | 'content_idea';
  matchType: ContentType;
  type: string;
  typeBadgeColor: string;
  gradientClass: string;
  gradientCss: string;
  title: string;
  description: string;
  tags?: string[];
  image?: string | null;
  duration?: string;
  acts?: ScriptAct[];
  fullContent: string;
}

interface HistoryEntry {
  id: string;
  topic: string;
  niche: string;
  tool: StudioTool;
  content_type: ContentType;
  language: LanguageMode;
  data: Record<string, any>;
  created_at?: string;
}

const resolveMediaUrl = (url?: string | null) => {
  if (!url) return '';
  const t = String(url).trim();
  if (t.startsWith('http://') || t.startsWith('https://') || t.startsWith('data:') || t.startsWith('blob:')) {
    return t;
  }
  const base = (process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');
  return `${base}${t.startsWith('/') ? '' : '/'}${t}`;
};

const NICHE_OPTIONS = [
  'Beauty & Skincare (Educational & Honest)',
  'Fashion & Luxury (Aesthetic & Chic)',
  'Lifestyle & Travel (Storytelling & Cinematic)',
  'Fitness & Wellness (Energetic & Motivating)',
  'Tech & Digital Tools (Insightful & Direct)',
  'Food & Dining (Crave-Worthy & Local)',
  'Finance & Business (Clear & Actionable)',
];

const BASE_CATEGORIES = ['Fashion', 'Beauty', 'Lifestyle', 'Travel', 'Fitness'];
const EXTRA_CATEGORIES = ['Tech', 'Food', 'Finance', 'Education', 'Gaming'];

export default function InfluencerAIStudioPage() {
  const { user } = useAuth();
  const { siteDark } = useSiteTheme();
  const isLight = !siteDark;

  const [activeTool, setActiveTool] = useState<StudioTool>('hooks');
  const [contentType, setContentType] = useState<ContentType>('reel');
  const [language, setLanguage] = useState<LanguageMode>('English');
  const [promptInput, setPromptInput] = useState('');
  const [niche, setNiche] = useState(NICHE_OPTIONS[0]);
  const [showMoreCategories, setShowMoreCategories] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [quickTemplatesOpen, setQuickTemplatesOpen] = useState(false);
  const [nicheDropdownOpen, setNicheDropdownOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [genError, setGenError] = useState<string | null>(null);

  const [outputs, setOutputs] = useState<OutputItem[]>([]);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);
  const [historyList, setHistoryList] = useState<HistoryEntry[]>([]);
  const [generatingVisualKey, setGeneratingVisualKey] = useState<string | null>(null);
  const [liveRec, setLiveRec] = useState<{
    topic: string;
    reason: string;
    tool: StudioTool;
    content_type: ContentType;
    language: LanguageMode;
    format_label: string;
    peak_window: string;
  } | null>(null);
  const [recLoading, setRecLoading] = useState(false);
  const [seenRecTopics, setSeenRecTopics] = useState<string[]>([]);

  // Full Preview / Teleprompter Modal
  const [previewItem, setPreviewItem] = useState<OutputItem | null>(null);
  const [editedContent, setEditedContent] = useState('');
  const [teleprompterRunning, setTeleprompterRunning] = useState(false);
  const [teleprompterSec, setTeleprompterSec] = useState(0);

  const creatorDisplayName =
    (user as any)?.fullName || (user as any)?.name || 'Creator';
  const rawAvatar =
    (user as any)?.profileImageUrl ||
    (user as any)?.profile_image ||
    (user as any)?.avatar ||
    '';

  const mapRawToOutputs = (
    data: Record<string, any>,
    topic: string,
    nicheVal: string
  ): OutputItem[] => {
    const cleanTopic = topic.trim() || 'Your Campaign';
    const nicheWord = nicheVal.split(' ')[0] || 'Creator';
    return [
      {
        id: '1',
        cardKey: 'reel_script',
        matchType: 'reel',
        type: 'Reel Script',
        typeBadgeColor: 'bg-[#f0449b]/15 text-pink-700 dark:text-[#ff6fb5] border border-[#f0449b]/40',
        gradientClass: 'from-[#6b1cb0] via-[#a21caf] to-[#ec4899]',
        gradientCss: 'linear-gradient(135deg, #4c1d95 0%, #9d174d 55%, #db2777 100%)',
        title: data.reel_script?.title || `${cleanTopic} in 30 Seconds!`,
        description:
          data.reel_script?.description ||
          `Viral 3-act script tailored for ${nicheWord}.`,
        tags: Array.isArray(data.reel_script?.tags)
          ? data.reel_script.tags
          : ['#Trending', '#ViralReels', '#CreatorTips'],
        image: data.reel_script?.image || null,
        duration: data.reel_script?.duration || '0:30',
        acts: Array.isArray(data.reel_script?.acts) ? data.reel_script.acts : undefined,
        fullContent:
          data.reel_script?.fullContent ||
          `30-second reel script for ${cleanTopic}`,
      },
      {
        id: '2',
        cardKey: 'instagram_post',
        matchType: 'post',
        type: 'Instagram Post',
        typeBadgeColor: 'bg-[#be32ff]/15 text-purple-700 dark:text-[#d87aff] border border-[#be32ff]/40',
        gradientClass: 'from-[#4f46e5] via-[#7c3aed] to-[#be32ff]',
        gradientCss: 'linear-gradient(135deg, #312e81 0%, #6d28d9 52%, #a21caf 100%)',
        title: data.instagram_post?.title || `${cleanTopic} ✨`,
        description:
          data.instagram_post?.description ||
          'Publish-ready Instagram caption & curated hashtags.',
        tags: Array.isArray(data.instagram_post?.tags)
          ? data.instagram_post.tags
          : ['#CreatorGrowth', '#Lifestyle'],
        image: data.instagram_post?.image || null,
        fullContent:
          data.instagram_post?.fullContent ||
          `${cleanTopic} caption ready to publish.`,
      },
      {
        id: '3',
        cardKey: 'brand_pitch',
        matchType: 'pitch',
        type: 'Brand Pitch',
        typeBadgeColor: 'bg-[#4f46e5]/15 text-indigo-700 dark:text-[#c4b5fd] border border-[#6366f1]/40',
        gradientClass: 'from-[#0284c7] via-[#4f46e5] to-[#7c3aed]',
        gradientCss: 'linear-gradient(135deg, #1d4ed8 0%, #4338ca 52%, #7c3aed 100%)',
        title: data.brand_pitch?.title || `Collab Proposal – ${cleanTopic}`,
        description:
          data.brand_pitch?.description ||
          `Outreach proposal by ${creatorDisplayName}.`,
        tags: Array.isArray(data.brand_pitch?.tags)
          ? data.brand_pitch.tags
          : ['#BrandCollab', '#Partnership'],
        image: data.brand_pitch?.image || null,
        fullContent:
          data.brand_pitch?.fullContent ||
          `Partnership proposal for ${cleanTopic}`,
      },
      {
        id: '4',
        cardKey: 'content_idea',
        matchType: 'ideas',
        type: 'Content Idea',
        typeBadgeColor: 'bg-[#9333ea]/15 text-fuchsia-700 dark:text-[#e9d5ff] border border-[#9333ea]/40',
        gradientClass: 'from-[#ea580c] via-[#f0449b] to-[#be32ff]',
        gradientCss: 'linear-gradient(135deg, #9a3412 0%, #be185d 52%, #7e22ce 100%)',
        title: data.content_idea?.title || `Top 5 Angles for ${cleanTopic}`,
        description:
          data.content_idea?.description ||
          'Carousel & short-form video hooks ready to film.',
        tags: Array.isArray(data.content_idea?.tags)
          ? data.content_idea.tags
          : ['#ContentIdeas', '#ReelsStrategy'],
        image: data.content_idea?.image || null,
        fullContent:
          data.content_idea?.fullContent ||
          `5 content ideas for ${cleanTopic}`,
      },
    ];
  };

  useEffect(() => {
    influencerService
      .getUnreadNotificationCount()
      .then((c) => setUnreadCount(Number(c || 0)))
      .catch(() => {});

    influencerService
      .getMyProfile()
      .then((res) => {
        const pNiche = res?.data?.primary_niche || res?.data?.category;
        if (pNiche) {
          const match = NICHE_OPTIONS.find((opt) =>
            opt.toLowerCase().includes(String(pNiche).toLowerCase().split(' ')[0])
          );
          if (match) setNiche(match);
        }
      })
      .catch(() => {});

    setHistoryLoading(true);
    api
      .get('/api/v1/influencer/ai-studio/history?limit=8')
      .then((res) => {
        const items: HistoryEntry[] = Array.isArray(res.data?.data) ? res.data.data : [];
        setHistoryList(items);
        if (items.length > 0) {
          const latest = items[0];
          setActiveHistoryId(latest.id);
          setPromptInput(latest.topic || '');
          if (latest.niche) setNiche(latest.niche);
          if (latest.language) setLanguage(latest.language);
          setOutputs(mapRawToOutputs(latest.data || {}, latest.topic, latest.niche));
        }
      })
      .catch(() => {})
      .finally(() => setHistoryLoading(false));
  }, []);

  const fetchFreshRecommendation = async (
    targetNiche = niche,
    targetLang = language,
    targetType = contentType,
    extraExclude: string[] = []
  ) => {
    setRecLoading(true);
    try {
      const excludeList = Array.from(
        new Set([...seenRecTopics, ...extraExclude, ...(liveRec?.topic ? [liveRec.topic] : [])])
      ).slice(-12);
      const res = await api.get('/api/v1/influencer/ai-studio/recommendation', {
        params: {
          niche: targetNiche,
          language: targetLang,
          content_type: targetType,
          exclude: excludeList.join('|'),
        },
      });
      const rec = res.data?.data;
      if (rec?.topic) {
        setLiveRec({
          topic: rec.topic,
          reason: rec.reason || '',
          tool: (rec.tool || 'scripts') as StudioTool,
          content_type: (rec.content_type || 'reel') as ContentType,
          language: (rec.language || targetLang) as LanguageMode,
          format_label: rec.format_label || `30s Reel Script · ${targetLang}`,
          peak_window: rec.peak_window || '7:00 PM – 9:30 PM IST',
        });
        setSeenRecTopics((prev) => [...prev.slice(-11), rec.topic]);
      }
    } catch {
      // Keep current/fallback recommendation
    } finally {
      setRecLoading(false);
    }
  };

  useEffect(() => {
    void fetchFreshRecommendation(niche, language, contentType);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [niche, language, contentType]);

  // Teleprompter timer while modal is running
  useEffect(() => {
    if (!previewItem || !teleprompterRunning) return;
    const t = window.setInterval(() => {
      setTeleprompterSec((prev) => {
        if (prev >= 30) {
          setTeleprompterRunning(false);
          return 30;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [previewItem, teleprompterRunning]);

  const handleGenerate = async (
    overrideTopic?: string,
    overrideOpts?: { tool?: StudioTool; contentType?: ContentType; language?: LanguageMode }
  ) => {
    const topicToUse = (overrideTopic ?? promptInput).trim();
    if (!topicToUse) {
      setGenError('Please enter a topic or campaign concept first.');
      return;
    }
    if (generating) return;

    const toolToUse = overrideOpts?.tool ?? activeTool;
    const typeToUse = overrideOpts?.contentType ?? contentType;
    const langToUse = overrideOpts?.language ?? language;

    setGenerating(true);
    setGenError(null);

    try {
      const res = await api.post('/api/v1/influencer/ai-studio/generate', {
        topic: topicToUse,
        niche,
        tool: toolToUse,
        content_type: typeToUse,
        language: langToUse,
      });
      const data = res.data?.data || {};
      const newHistoryId = res.data?.history_id || null;
      const mapped = mapRawToOutputs(data, topicToUse, niche);
      setOutputs(mapped);
      setActiveHistoryId(newHistoryId);

      if (newHistoryId) {
        const entry: HistoryEntry = {
          id: newHistoryId,
          topic: topicToUse,
          niche,
          tool: toolToUse,
          content_type: typeToUse,
          language: langToUse,
          data,
          created_at: res.data?.created_at,
        };
        setHistoryList((prev) => [entry, ...prev.filter((h) => h.id !== newHistoryId)].slice(0, 8));
      }
      // Rotate to a brand-new next plan automatically right after generation
      void fetchFreshRecommendation(niche, langToUse, typeToUse, [topicToUse]);
    } catch (err: any) {
      setGenError(
        err?.response?.data?.detail ||
          err?.message ||
          'Unable to generate AI content right now.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleGenerateVisual = async (card: OutputItem, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (generatingVisualKey) return;
    setGeneratingVisualKey(card.cardKey);
    setGenError(null);
    try {
      const res = await api.post('/api/v1/influencer/ai-studio/generate-visual', {
        topic: promptInput.trim() || card.title,
        niche,
        card_type: card.type,
        history_id: activeHistoryId || undefined,
        card_key: card.cardKey,
      });
      const imgUrl = res.data?.image_url;
      if (imgUrl) {
        setOutputs((prev) =>
          prev.map((o) => (o.cardKey === card.cardKey ? { ...o, image: imgUrl } : o))
        );
        if (previewItem?.cardKey === card.cardKey) {
          setPreviewItem((prev) => (prev ? { ...prev, image: imgUrl } : null));
        }
      }
    } catch (err: any) {
      setGenError(err?.response?.data?.detail || 'Visual generation failed. Please try again.');
    } finally {
      setGeneratingVisualKey(null);
    }
  };

  const openPreviewModal = (card: OutputItem, autoPlay = false) => {
    setPreviewItem(card);
    setEditedContent(card.fullContent);
    setTeleprompterSec(0);
    setTeleprompterRunning(autoPlay && card.cardKey === 'reel_script');
  };

  const handleCopy = (item: OutputItem, overrideText?: string) => {
    if (typeof window === 'undefined') return;
    const text = overrideText ?? item.fullContent;
    const tagsPart = item.tags && item.tags.length > 0 ? `\n\n${item.tags.join(' ')}` : '';
    navigator.clipboard.writeText(`${item.title}\n\n${text}${tagsPart}`);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownload = (item: OutputItem, overrideText?: string) => {
    if (typeof window === 'undefined') return;
    const text = overrideText ?? item.fullContent;
    const tagsPart = item.tags && item.tags.length > 0 ? `\n\nHashtags: ${item.tags.join(' ')}` : '';
    const blob = new Blob([`${item.title}\n${'='.repeat(item.title.length)}\n\n${text}${tagsPart}`], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setDownloadedId(item.id);
    setTimeout(() => setDownloadedId(null), 2000);
  };

  const loadFromHistory = (entry: HistoryEntry) => {
    setActiveHistoryId(entry.id);
    setPromptInput(entry.topic);
    if (entry.niche) setNiche(entry.niche);
    if (entry.tool) setActiveTool(entry.tool);
    if (entry.content_type) setContentType(entry.content_type);
    if (entry.language) setLanguage(entry.language);
    setOutputs(mapRawToOutputs(entry.data || {}, entry.topic, entry.niche));
  };

  // Spotlight selected Content Type first in outputs grid
  const orderedOutputs = [...outputs].sort((a, b) => {
    if (a.matchType === contentType && b.matchType !== contentType) return -1;
    if (b.matchType === contentType && a.matchType !== contentType) return 1;
    return 0;
  });

  const visibleCategories = showMoreCategories
    ? [...BASE_CATEGORIES, ...EXTRA_CATEGORIES]
    : BASE_CATEGORIES;

  const activeTeleprompterAct =
    teleprompterSec < 4 ? 0 : teleprompterSec < 22 ? 1 : 2;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-6 font-sans antialiased text-white">
      <style>{`
        @keyframes subtlePulseGlow {
          0%, 100% { box-shadow: 0 0 25px rgba(190, 50, 255, 0.25); }
          50% { box-shadow: 0 0 40px rgba(190, 50, 255, 0.45); }
        }
        .ai-studio-cover-text,
        .ai-studio-cover-text *,
        html[data-site-theme="light"] .portal-shell .ai-studio-cover-text,
        html[data-site-theme="light"] .portal-shell .ai-studio-cover-text :is(p, span, div, h3, svg) {
          color: #ffffff !important;
        }
        html[data-site-theme="light"] .portal-shell .ai-studio-tool-active,
        html[data-site-theme="light"] .portal-shell .ai-studio-tool-active :is(h3, p, span, svg) {
          color: #ffffff !important;
        }
      `}</style>

      {/* TOP HEADER BANNER */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-2">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#9333ea] via-[#c084fc] to-[#f472b6] p-0.5 shadow-lg shadow-purple-500/30 shrink-0">
            <div className={`w-full h-full rounded-[14px] flex items-center justify-center ${isLight ? 'bg-white' : 'bg-[#0e0f19]'}`}>
              <Wand2 className="w-6 h-6 text-[#7c3aed] dark:text-[#be32ff]" />
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-lg sm:text-xl lg:text-2xl font-semibold text-white tracking-tight">
              Creator AI Content Studio
            </h1>
            <p className="text-xs sm:text-sm text-neutral-400 font-normal leading-relaxed max-w-2xl">
              Generate viral reel hooks, high-converting scripts, captions, and brand pitches powered by AI.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 self-start sm:self-end xl:self-center">
          <Link
            href="/influencer/portfolio"
            className="h-9 px-4 rounded-full bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] hover:opacity-90 text-white text-xs font-medium flex items-center gap-1.5 shadow-md shadow-purple-500/20 transition-all cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Portfolio</span>
          </Link>

          <Link
            href="/influencer/notifications"
            aria-label="Notifications"
            title="View Notifications"
            className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-neutral-300 hover:text-white relative transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#f0449b] text-white text-[9px] font-medium flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Link>

          <div className="w-9 h-9 rounded-full p-0.5 bg-gradient-to-tr from-[#38bdf8] via-[#be32ff] to-[#f0449b] shadow-md shrink-0 overflow-hidden">
            {rawAvatar ? (
              <img
                src={resolveMediaUrl(rawAvatar)}
                alt={creatorDisplayName}
                className="w-full h-full object-cover rounded-full"
              />
            ) : (
              <div className="w-full h-full rounded-full bg-[#121320] flex items-center justify-center text-xs font-bold text-white">
                {creatorDisplayName.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4 TOP FEATURE CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div
          onClick={() => {
            setActiveTool('hooks');
            setContentType('reel');
            if (!promptInput.trim()) setPromptInput('Viral 3-second reel hooks for my niche');
          }}
          className={`p-4 rounded-2xl cursor-pointer transition-all duration-300 relative overflow-hidden flex flex-col justify-between min-h-[110px] group ${
            activeTool === 'hooks'
              ? 'ai-studio-tool-active bg-gradient-to-r from-[#6b1cb0] via-[#851eb3] to-[#9d24bd] border border-purple-400/50 shadow-xl shadow-purple-500/25'
              : 'bg-[#0e0f19] border border-white/10 hover:border-white/20'
          }`}
          style={activeTool === 'hooks' ? { animation: 'subtlePulseGlow 3s ease-in-out infinite' } : {}}
        >
          <div className="flex items-center justify-between relative z-10">
            <div className="w-8 h-8 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center text-white shadow-inner">
              <Zap className="w-4 h-4 text-amber-300 fill-amber-300" />
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#f0449b] to-[#fc9a5d] text-white text-[10px] font-medium tracking-wider uppercase shadow-md">
              Popular
            </span>
          </div>
          <div className="flex items-end justify-between relative z-10 mt-3">
            <div>
              <h3 className={`text-sm font-medium ${activeTool === 'hooks' ? '!text-white' : 'text-white group-hover:text-purple-300'}`}>
                Viral Reel Hooks
              </h3>
              <p className={`text-[11px] mt-0.5 ${activeTool === 'hooks' ? '!text-white/85' : 'text-neutral-400'}`}>
                Stop the scroll in 3 seconds
              </p>
            </div>
            <div
              className="w-9 h-9 rounded-xl border flex items-center justify-center shadow-lg relative transform -rotate-6"
              style={{
                backgroundColor: activeTool === 'hooks' ? 'rgba(255,255,255,0.18)' : 'rgba(139,92,246,0.14)',
                borderColor: activeTool === 'hooks' ? 'rgba(255,255,255,0.35)' : 'rgba(139,92,246,0.3)',
              }}
            >
              <Clapperboard className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div
          onClick={() => {
            setActiveTool('scripts');
            setContentType('reel');
            if (!promptInput.trim()) setPromptInput('3-act brand integration reel script');
          }}
          className={`p-4 rounded-2xl cursor-pointer transition-all duration-300 relative overflow-hidden flex flex-col justify-between min-h-[110px] group ${
            activeTool === 'scripts'
              ? 'ai-studio-tool-active bg-gradient-to-r from-[#6b1cb0] via-[#851eb3] to-[#9d24bd] border border-purple-400/50 shadow-xl shadow-purple-500/25'
              : 'bg-[#0e0f19] border border-white/10 hover:border-white/20 hover:-translate-y-0.5'
          }`}
        >
          <div className={`w-8 h-8 rounded-xl border flex items-center justify-center ${
            activeTool === 'scripts' ? 'bg-white/15 border-white/25 !text-white' : 'bg-blue-500/15 border-blue-400/20 text-blue-400'
          }`}>
            <FileText className="w-4 h-4" />
          </div>
          <div className="flex items-end justify-between mt-3">
            <div>
              <h3 className={`text-sm font-medium ${activeTool === 'scripts' ? '!text-white' : 'text-white group-hover:text-purple-300'}`}>
                Brand Scriptwriter
              </h3>
              <p className={`text-[11px] mt-0.5 ${activeTool === 'scripts' ? '!text-white/85' : 'text-neutral-400'}`}>
                3-act reel structure
              </p>
            </div>
            <div className={`w-7 h-7 rounded-full border flex items-center justify-center ${
              activeTool === 'scripts' ? 'bg-white/20 border-white/30 !text-white' : 'bg-white/5 border-white/10 text-neutral-400'
            }`}>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>

        <div
          onClick={() => {
            setActiveTool('captions');
            setContentType('post');
            if (!promptInput.trim()) setPromptInput('Engaging Instagram caption and niche hashtags');
          }}
          className={`p-4 rounded-2xl cursor-pointer transition-all duration-300 relative overflow-hidden flex flex-col justify-between min-h-[110px] group ${
            activeTool === 'captions'
              ? 'ai-studio-tool-active bg-gradient-to-r from-[#6b1cb0] via-[#851eb3] to-[#9d24bd] border border-purple-400/50 shadow-xl shadow-purple-500/25'
              : 'bg-[#0e0f19] border border-white/10 hover:border-white/20 hover:-translate-y-0.5'
          }`}
        >
          <div className={`w-8 h-8 rounded-xl border flex items-center justify-center ${
            activeTool === 'captions' ? 'bg-white/15 border-white/25 !text-white' : 'bg-purple-500/15 border-purple-400/20 text-[#be32ff]'
          }`}>
            <Hash className="w-4 h-4" />
          </div>
          <div className="flex items-end justify-between mt-3">
            <div>
              <h3 className={`text-sm font-medium ${activeTool === 'captions' ? '!text-white' : 'text-white group-hover:text-purple-300'}`}>
                Captions &amp; Tags
              </h3>
              <p className={`text-[11px] mt-0.5 ${activeTool === 'captions' ? '!text-white/85' : 'text-neutral-400'}`}>
                SEO optimized engagement
              </p>
            </div>
            <div className={`w-7 h-7 rounded-full border flex items-center justify-center ${
              activeTool === 'captions' ? 'bg-white/20 border-white/30 !text-white' : 'bg-white/5 border-white/10 text-neutral-400'
            }`}>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>

        <div
          onClick={() => {
            setActiveTool('pitches');
            setContentType('pitch');
            if (!promptInput.trim()) setPromptInput('High-converting brand sponsor collaboration pitch');
          }}
          className={`p-4 rounded-2xl cursor-pointer transition-all duration-300 relative overflow-hidden flex flex-col justify-between min-h-[110px] group ${
            activeTool === 'pitches'
              ? 'ai-studio-tool-active bg-gradient-to-r from-[#6b1cb0] via-[#851eb3] to-[#9d24bd] border border-purple-400/50 shadow-xl shadow-purple-500/25'
              : 'bg-[#0e0f19] border border-white/10 hover:border-white/20 hover:-translate-y-0.5'
          }`}
        >
          <div className={`w-8 h-8 rounded-xl border flex items-center justify-center ${
            activeTool === 'pitches' ? 'bg-white/15 border-white/25 !text-white' : 'bg-cyan-500/15 border-cyan-400/20 text-cyan-400'
          }`}>
            <Send className="w-4 h-4" />
          </div>
          <div className="flex items-end justify-between mt-3">
            <div>
              <h3 className={`text-sm font-medium ${activeTool === 'pitches' ? '!text-white' : 'text-white group-hover:text-purple-300'}`}>
                Brand Pitch Proposal
              </h3>
              <p className={`text-[11px] mt-0.5 ${activeTool === 'pitches' ? '!text-white/85' : 'text-neutral-400'}`}>
                Land high-ticket sponsors
              </p>
            </div>
            <div className={`w-7 h-7 rounded-full border flex items-center justify-center ${
              activeTool === 'pitches' ? 'bg-white/20 border-white/30 !text-white' : 'bg-white/5 border-white/10 text-neutral-400'
            }`}>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </div>

      {/* MAIN WORKSPACE GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT PANEL: PROMPT & CREATIVE BRIEF */}
        <div className="lg:col-span-5 p-5 sm:p-6 rounded-3xl bg-[#0e0f19] border border-white/10 shadow-xl space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-[#be32ff]" />
                <h2 className="text-sm sm:text-base font-medium text-white">
                  Prompt &amp; Creative Brief
                </h2>
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setQuickTemplatesOpen((prev) => !prev);
                    setNicheDropdownOpen(false);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-neutral-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>Quick Templates</span>
                  <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
                </button>

                {quickTemplatesOpen && (
                  <div
                    className={`absolute right-0 top-full mt-1.5 z-40 w-56 rounded-xl border shadow-2xl py-1 ${
                      isLight
                        ? 'bg-white border-slate-200 text-slate-800'
                        : 'bg-[#141523] border-white/10 text-neutral-300'
                    }`}
                  >
                    {[
                      { label: '🏖️ 3 Summer Outfits Reel', topic: '3 Summer Outfits for Beach & City', type: 'reel' as ContentType },
                      { label: '✨ 7-Day Skincare Routine Test', topic: 'Honest 7-Day Skincare Barrier Repair Test', type: 'reel' as ContentType },
                      { label: '📱 Top 5 AI Apps For Students', topic: 'Top 5 Free AI Productivity Tools for Daily Workflow', type: 'ideas' as ContentType },
                      { label: '💼 Brand Sponsor Pitch', topic: 'Exclusive Product Launch Reel & Story Sponsorship', type: 'pitch' as ContentType },
                    ].map((tpl) => (
                      <button
                        key={tpl.label}
                        type="button"
                        onClick={() => {
                          setPromptInput(tpl.topic);
                          setContentType(tpl.type);
                          setQuickTemplatesOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs transition-colors cursor-pointer ${
                          isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        {tpl.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Step 1: Topic */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-neutral-200">
                <span className="w-4 h-4 rounded-full bg-[#be32ff] text-white text-[10px] flex items-center justify-center font-medium">
                  1
                </span>
                <span>Topic or Campaign Concept</span>
              </div>

              <div className="relative">
                <input
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void handleGenerate();
                    }
                  }}
                  placeholder="e.g. Skincare tips, Fashion haul, Tech review, Brand demo..."
                  className="w-full h-11 pl-4 pr-10 rounded-2xl bg-[#141523] border border-white/10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#be32ff] transition-colors"
                />
                <Lightbulb className="w-4 h-4 text-amber-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {visibleCategories.map((cat) => {
                  const isActiveCat = promptInput.toLowerCase().includes(cat.toLowerCase());
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setPromptInput(`${cat} trends, tips and product recommendations`);
                        const matchedNiche = NICHE_OPTIONS.find((opt) =>
                          opt.toLowerCase().includes(cat.toLowerCase())
                        );
                        if (matchedNiche) setNiche(matchedNiche);
                      }}
                      className={`px-3 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                        isActiveCat
                          ? 'bg-[#be32ff]/20 border-[#be32ff]/50 text-[#be32ff] dark:text-[#e9b3ff]'
                          : 'bg-white/5 hover:bg-white/10 border-white/10 text-neutral-300 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setShowMoreCategories((v) => !v)}
                  className="px-3 py-1 rounded-full text-[11px] font-medium bg-[#be32ff]/15 hover:bg-[#be32ff]/25 border border-[#be32ff]/30 text-[#d87aff] transition-colors cursor-pointer"
                >
                  {showMoreCategories ? 'Show Less' : '+ More'}
                </button>
              </div>
            </div>

            {/* Step 2: Niche */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-neutral-200">
                <span className="w-4 h-4 rounded-full bg-[#be32ff] text-white text-[10px] flex items-center justify-center font-medium">
                  2
                </span>
                <span>Your Primary Niche / Tone</span>
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNicheDropdownOpen((prev) => !prev);
                    setQuickTemplatesOpen(false);
                  }}
                  className="w-full h-11 px-4 rounded-2xl bg-[#141523] border border-white/10 text-xs text-white flex items-center justify-between cursor-pointer hover:border-white/20 transition-colors"
                >
                  <span className="truncate">{niche}</span>
                  <ChevronDown className="w-4 h-4 text-neutral-400 shrink-0" />
                </button>

                {nicheDropdownOpen && (
                  <div
                    className={`absolute left-0 right-0 top-full mt-1.5 z-40 rounded-2xl border shadow-2xl py-1.5 ${
                      isLight
                        ? 'bg-white border-slate-200 text-slate-800'
                        : 'bg-[#141523] border-white/10 text-neutral-300'
                    }`}
                  >
                    {NICHE_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setNiche(opt);
                          setNicheDropdownOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-xs transition-colors cursor-pointer ${
                          niche === opt
                            ? 'text-[#be32ff] bg-purple-500/10 font-medium'
                            : isLight
                              ? 'hover:bg-slate-100 text-slate-700'
                              : 'hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Step 3: Content Type + Language */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-medium text-neutral-200">
                  <span className="w-4 h-4 rounded-full bg-[#be32ff] text-white text-[10px] flex items-center justify-center font-medium">
                    3
                  </span>
                  <span>Focus Output &amp; Language</span>
                </div>
                <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-lg border border-white/10">
                  {(['English', 'Hinglish', 'Hindi'] as LanguageMode[]).map((langOpt) => (
                    <button
                      key={langOpt}
                      type="button"
                      onClick={() => setLanguage(langOpt)}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-medium transition-colors cursor-pointer ${
                        language === langOpt
                          ? 'bg-[#be32ff] text-white'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {langOpt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { id: 'reel' as ContentType, label: 'Reel Script', icon: Video },
                  { id: 'post' as ContentType, label: 'Social Post', icon: ImageIcon },
                  { id: 'pitch' as ContentType, label: 'Brand Pitch', icon: Megaphone },
                  { id: 'ideas' as ContentType, label: 'Content Ideas', icon: Lightbulb },
                ].map((ct) => {
                  const Icon = ct.icon;
                  const active = contentType === ct.id;
                  return (
                    <button
                      key={ct.id}
                      type="button"
                      onClick={() => setContentType(ct.id)}
                      className={`py-2 px-2.5 rounded-xl text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-[#6b1cb0] to-[#be32ff] text-white border border-purple-400/40 shadow-md shadow-purple-500/20'
                          : 'bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{ct.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dynamic Fresh AI Recommendation Card (Auto-rotates brand-new plans) */}
            {(() => {
              const activeRec = liveRec || {
                topic: `Trending ${niche.split(' ')[0]} 3-Act Reel + Brand Hook`,
                reason: `AI-curated next content angle tailored for your ${niche.split(' ')[0]} audience.`,
                tool: 'scripts' as StudioTool,
                content_type: contentType,
                language,
                format_label: `30s Reel Script · ${language}`,
                peak_window: '7:00 PM – 9:30 PM IST',
              };
              const topOutput = orderedOutputs[0];
              const topCoverUrl = resolveMediaUrl(topOutput?.image);
              return (
                <div
                  className={`rounded-2xl border p-4 space-y-3 transition-all ${
                    isLight
                      ? 'bg-gradient-to-br from-purple-50 via-pink-50/60 to-amber-50/50 border-purple-200/80'
                      : 'bg-gradient-to-br from-[#be32ff]/12 via-[#f0449b]/8 to-[#fc9a5d]/8 border-[#be32ff]/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#be32ff] dark:text-[#e8a8ff]">
                      <Sparkles className="w-3.5 h-3.5 text-[#f0449b]" />
                      Next Best AI Plan
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={recLoading}
                        onClick={() => void fetchFreshRecommendation(niche, language, contentType)}
                        className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/10 hover:bg-white/20 border border-white/15 text-purple-700 dark:text-purple-200 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        title="Get a brand new AI content plan"
                      >
                        <RefreshCw className={`w-2.5 h-2.5 ${recLoading ? 'animate-spin' : ''}`} />
                        <span>{recLoading ? 'Finding...' : 'New Plan'}</span>
                      </button>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                        Fresh Pick
                      </span>
                    </div>
                  </div>

                  {/* Recommendation Cover Visual Preview */}
                  <div
                    className="relative w-full h-36 rounded-xl overflow-hidden border border-white/15 cursor-pointer group"
                    style={{ background: topOutput?.gradientCss || 'linear-gradient(135deg, #4c1d95 0%, #9d174d 55%, #db2777 100%)' }}
                    onClick={() => {
                      setActiveTool(activeRec.tool);
                      setContentType(activeRec.content_type);
                      setLanguage(activeRec.language);
                      setPromptInput(activeRec.topic);
                      void handleGenerate(activeRec.topic, {
                        tool: activeRec.tool,
                        contentType: activeRec.content_type,
                        language: activeRec.language,
                      });
                    }}
                  >
                    {topCoverUrl ? (
                      <img
                        src={topCoverUrl}
                        alt={activeRec.topic}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="ai-studio-cover-text w-full h-full p-3.5 flex flex-col justify-between relative">
                        <span
                          className="self-start px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider"
                          style={{ backgroundColor: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.3)' }}
                        >
                          Recommended Next Plan
                        </span>
                        <p className="text-xs font-semibold line-clamp-2">
                          {activeRec.topic}
                        </p>
                      </div>
                    )}
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{ background: 'linear-gradient(180deg, transparent 45%, rgba(0,0,0,0.65) 100%)' }}
                    />
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-white leading-snug">
                      {activeRec.topic}
                    </p>
                    <p className="text-[11px] text-neutral-400 leading-relaxed">
                      {activeRec.reason}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                    <span className="px-2 py-0.5 rounded-md bg-white/10 border border-white/10 font-medium text-neutral-200">
                      {activeRec.format_label}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-white/10 border border-white/10 font-medium text-neutral-200">
                      Best Time: {activeRec.peak_window}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      disabled={generating}
                      onClick={() => {
                        setActiveTool(activeRec.tool);
                        setContentType(activeRec.content_type);
                        setLanguage(activeRec.language);
                        setPromptInput(activeRec.topic);
                        void handleGenerate(activeRec.topic, {
                          tool: activeRec.tool,
                          contentType: activeRec.content_type,
                          language: activeRec.language,
                        });
                      }}
                      className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-[#8b23c2] to-[#be32ff] hover:opacity-95 disabled:opacity-50 text-white text-[11px] font-semibold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer transition-all"
                    >
                      <Zap className="w-3.5 h-3.5 fill-white" />
                      <span>Use This New Plan &amp; Generate</span>
                    </button>
                    {topOutput && (
                      <button
                        type="button"
                        onClick={() => openPreviewModal(topOutput, topOutput.cardKey === 'reel_script')}
                        className="py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-medium text-white cursor-pointer transition-colors"
                      >
                        Open Output
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>

          <div className="pt-2 space-y-2.5">
            <button
              type="button"
              onClick={() => void handleGenerate()}
              disabled={generating || !promptInput.trim()}
              className="w-full h-12 rounded-full bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] hover:opacity-95 disabled:opacity-50 text-white font-medium text-xs sm:text-sm shadow-xl shadow-purple-500/30 flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95"
            >
              {generating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Generating Scripts &amp; Visuals...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Creative Content</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <p className="text-[11px] text-neutral-400 font-medium text-center flex items-center justify-center gap-1.5">
              <Zap className="w-3 h-3 text-amber-400 fill-amber-400" />
              <span>Powered by DhandhaGrow AI • Saved automatically to your Studio History</span>
            </p>
          </div>
        </div>

        {/* RIGHT PANEL: GENERATED OUTPUTS */}
        <div className="lg:col-span-7 p-5 sm:p-6 rounded-3xl bg-[#0e0f19] border border-white/10 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <h2 className="text-sm sm:text-base font-medium text-white">
                Generated Outputs
              </h2>
            </div>

            <button
              type="button"
              disabled={generating || !promptInput.trim()}
              onClick={() => void handleGenerate()}
              className="text-xs font-medium text-[#be32ff] hover:text-[#d87aff] disabled:opacity-50 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>Regenerate</span>
              <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Saved History Switcher */}
          {historyList.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <span className="text-[10px] font-medium text-neutral-400 flex items-center gap-1 shrink-0 mr-1">
                <History className="w-3 h-3" /> Recent:
              </span>
              {historyList.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => loadFromHistory(h)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-medium border truncate max-w-[160px] transition-colors cursor-pointer ${
                    activeHistoryId === h.id
                      ? 'bg-[#be32ff]/20 border-[#be32ff]/50 text-[#d87aff]'
                      : 'bg-white/5 border-white/10 text-neutral-400 hover:text-white'
                  }`}
                  title={`${h.topic} (${h.language})`}
                >
                  {h.topic}
                </button>
              ))}
            </div>
          )}

          {genError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
              {genError}
            </div>
          )}

          {historyLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-64 rounded-2xl bg-[#121320] border border-white/10 animate-pulse" />
              ))}
            </div>
          ) : outputs.length === 0 ? (
            <div className="py-16 px-6 rounded-2xl bg-[#121320] border border-white/10 text-center space-y-3">
              <Sparkles className="w-8 h-8 text-[#be32ff] mx-auto" />
              <h3 className="text-sm font-medium text-white">Ready to Generate Custom Content</h3>
              <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                Enter your topic or campaign concept on the left (or pick a Quick Template) and click Generate Creative Content to get tailored Reel Scripts, Captions, Brand Pitches, and Ideas.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {orderedOutputs.map((card) => {
                const isFocused = card.matchType === contentType;
                const isGeneratingVisual = generatingVisualKey === card.cardKey;
                const coverSrc = resolveMediaUrl(card.image);

                return (
                  <div
                    key={card.id}
                    onClick={() => openPreviewModal(card, false)}
                    className={`p-3 sm:p-3.5 rounded-2xl bg-[#121320] border transition-all duration-300 flex flex-col justify-between space-y-3 group cursor-pointer ${
                      isFocused
                        ? 'border-[#be32ff]/60 shadow-lg shadow-purple-500/10'
                        : 'border-white/10 hover:border-purple-500/40'
                    }`}
                  >
                    {/* Card Visual Header (Generated Cover Image OR Rich Dark-Backdrop Preview) */}
                    <div
                      className="relative w-full h-36 sm:h-40 rounded-xl overflow-hidden"
                      style={{ background: card.gradientCss }}
                    >
                      {coverSrc ? (
                        <img
                          src={coverSrc}
                          alt={card.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="ai-studio-cover-text w-full h-full p-3.5 flex flex-col justify-between relative">
                          <div
                            className="absolute inset-0 pointer-events-none"
                            style={{
                              background:
                                'radial-gradient(circle at top right, rgba(255,255,255,0.16), transparent 55%), linear-gradient(180deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.52) 100%)',
                            }}
                          />
                          <div className="relative z-10 flex items-center gap-1.5">
                            <span
                              className="px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider"
                              style={{
                                backgroundColor: 'rgba(255,255,255,0.16)',
                                color: '#ffffff',
                                border: '1px solid rgba(255,255,255,0.25)',
                              }}
                            >
                              {card.cardKey === 'reel_script'
                                ? '3-Act Script'
                                : card.cardKey === 'instagram_post'
                                ? 'Caption Hook'
                                : card.cardKey === 'brand_pitch'
                                ? 'Outreach Pitch'
                                : '5 Viral Angles'}
                            </span>
                          </div>
                          <div className="relative z-10 space-y-1">
                            <p
                              className="text-[11px] font-semibold line-clamp-2 leading-snug"
                              style={{ color: '#ffffff' }}
                            >
                              {card.acts?.[0]?.line || card.description}
                            </p>
                            <p
                              className="text-[10px] line-clamp-1"
                              style={{ color: 'rgba(255,255,255,0.78)' }}
                            >
                              {card.cardKey === 'reel_script'
                                ? 'Click Play for 30s Teleprompter'
                                : 'Click View for full formatted copy • AI Visual to render cover'}
                            </p>
                          </div>
                        </div>
                      )}
                      {coverSrc && (
                        <div
                          className="absolute inset-0 pointer-events-none"
                          style={{
                            background: 'linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.65) 100%)',
                          }}
                        />
                      )}

                      {card.duration && (
                        <span
                          className="absolute top-2 left-2 px-2 py-0.5 rounded-md backdrop-blur-md text-[10px] font-medium"
                          style={{ backgroundColor: 'rgba(0,0,0,0.58)', color: '#ffffff' }}
                        >
                          {card.duration}
                        </span>
                      )}

                      {isFocused && (
                        <span
                          className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-wider shadow"
                          style={{ backgroundColor: '#be32ff', color: '#ffffff' }}
                        >
                          Selected
                        </span>
                      )}

                      {card.cardKey === 'reel_script' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openPreviewModal(card, true);
                          }}
                          title="Play Interactive 30s Script Teleprompter"
                          className="absolute inset-0 flex items-center justify-center cursor-pointer"
                        >
                          <div
                            className="w-10 h-10 rounded-full hover:bg-[#be32ff] backdrop-blur-md border flex items-center justify-center shadow-lg group-hover:scale-110 transition-all"
                            style={{
                              backgroundColor: 'rgba(0,0,0,0.45)',
                              borderColor: 'rgba(255,255,255,0.35)',
                              color: '#ffffff',
                            }}
                          >
                            <Play className="w-4 h-4 fill-white ml-0.5" style={{ color: '#ffffff' }} />
                          </div>
                        </button>
                      )}
                    </div>

                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${card.typeBadgeColor}`}>
                          {card.type}
                        </span>
                        <button
                          type="button"
                          disabled={Boolean(generatingVisualKey)}
                          onClick={(e) => void handleGenerateVisual(card, e)}
                          className="text-[10px] font-medium text-neutral-400 hover:text-[#fc9a5d] flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          title="Generate a custom AI cover visual for this card"
                        >
                          {isGeneratingVisual ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <ImageIcon className="w-3 h-3" />
                          )}
                          <span>{isGeneratingVisual ? 'Creating...' : coverSrc ? 'New Visual' : 'AI Visual'}</span>
                        </button>
                      </div>

                      <h3 className="text-xs sm:text-sm font-medium text-white truncate group-hover:text-purple-300 transition-colors">
                        {card.title}
                      </h3>

                      <p className="text-[11px] text-neutral-300 line-clamp-2 leading-relaxed">
                        {card.description}
                      </p>

                      {card.tags && card.tags.length > 0 && (
                        <p className="text-[10px] text-purple-400 font-medium truncate pt-0.5">
                          {card.tags.join(' ')}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-white/5" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => openPreviewModal(card, false)}
                        className="py-1.5 px-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-medium text-neutral-200 hover:text-white flex items-center justify-center gap-1 transition-colors cursor-pointer"
                        title="Read & Edit Full Script"
                      >
                        <Eye className="w-3.5 h-3.5 text-neutral-400" />
                        <span>View</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopy(card)}
                        className="flex-1 py-1.5 px-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-medium text-neutral-300 hover:text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        {copiedId === card.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-400">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-neutral-400" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownload(card)}
                        className="flex-1 py-1.5 px-2.5 rounded-xl bg-gradient-to-r from-[#8b23c2] to-[#be32ff] hover:opacity-90 text-[11px] font-medium text-white flex items-center justify-center gap-1 shadow-md transition-all cursor-pointer"
                      >
                        {downloadedId === card.id ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Saved!</span>
                          </>
                        ) : (
                          <>
                            <Download className="w-3.5 h-3.5" />
                            <span>Save .txt</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* INTERACTIVE SCRIPT / TELEPROMPTER & FULL EDITOR MODAL */}
      <Dialog
        open={Boolean(previewItem)}
        onOpenChange={(open) => {
          if (!open) {
            setPreviewItem(null);
            setTeleprompterRunning(false);
          }
        }}
      >
        <DialogContent
          className={`max-w-2xl border p-5 sm:p-6 rounded-2xl max-h-[88vh] overflow-y-auto ${
            isLight
              ? 'bg-white border-slate-200 text-slate-900'
              : 'bg-[#0e0f19] border-white/10 text-white'
          }`}
        >
          {previewItem && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium ${previewItem.typeBadgeColor}`}>
                    {previewItem.type}
                  </span>
                  {previewItem.duration && (
                    <span className="text-[11px] text-neutral-400 font-mono">{previewItem.duration}</span>
                  )}
                </div>
                <DialogTitle className={`text-base sm:text-lg font-semibold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {previewItem.title}
                </DialogTitle>
                <DialogDescription className="text-xs text-neutral-400">
                  {previewItem.description}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 mt-2">
                {/* 30-second Teleprompter Mode for Reel Scripts */}
                {previewItem.cardKey === 'reel_script' && previewItem.acts && previewItem.acts.length > 0 && (
                  <div className={`p-3.5 rounded-xl border space-y-2.5 ${isLight ? 'bg-purple-50/70 border-purple-200' : 'bg-white/[0.03] border-white/10'}`}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold flex items-center gap-1.5 text-[#be32ff]">
                        <Clapperboard className="w-4 h-4" /> Reel Script Teleprompter ({teleprompterSec}s / 30s)
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setTeleprompterRunning((r) => !r)}
                          className="px-2.5 py-1 rounded-lg bg-[#be32ff] text-white text-[11px] font-medium flex items-center gap-1 cursor-pointer"
                        >
                          {teleprompterRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                          <span>{teleprompterRunning ? 'Pause' : 'Play Cue'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTeleprompterRunning(false);
                            setTeleprompterSec(0);
                          }}
                          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs cursor-pointer"
                          title="Reset timer"
                        >
                          <RotateCcw className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {previewItem.acts.map((act, idx) => {
                        const active = teleprompterRunning && activeTeleprompterAct === idx;
                        return (
                          <div
                            key={idx}
                            className={`p-2.5 rounded-lg border text-xs transition-all ${
                              active
                                ? 'border-[#be32ff] bg-[#be32ff]/15 shadow-sm'
                                : isLight
                                  ? 'border-slate-200 bg-white'
                                  : 'border-white/10 bg-black/20'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[10px] font-semibold text-[#fc9a5d] mb-0.5">
                              <span>{act.label}</span>
                              <span className="font-mono">{act.time}</span>
                            </div>
                            <p className={isLight ? 'text-slate-800' : 'text-neutral-200'}>{act.line}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {previewItem.image && (
                  <div className="rounded-xl overflow-hidden border border-white/10 max-h-60">
                    <img
                      src={resolveMediaUrl(previewItem.image)}
                      alt={previewItem.title}
                      className="w-full h-56 object-cover"
                    />
                  </div>
                )}

                {/* Full Editable Content */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-neutral-400 block">
                    Full Content (Editable)
                  </label>
                  <textarea
                    rows={8}
                    value={editedContent}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      setEditedContent(nextVal);
                      setOutputs((prev) =>
                        prev.map((o) =>
                          o.cardKey === previewItem.cardKey ? { ...o, fullContent: nextVal } : o
                        )
                      );
                    }}
                    className={`w-full rounded-xl border p-3.5 text-xs leading-relaxed focus:outline-none focus:border-[#be32ff] ${
                      isLight
                        ? 'bg-slate-50 border-slate-200 text-slate-900'
                        : 'bg-[#141523] border-white/10 text-neutral-100'
                    }`}
                  />
                </div>

                {previewItem.tags && previewItem.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {previewItem.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded-full text-[11px] bg-purple-500/15 text-[#be32ff] border border-purple-500/25"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={Boolean(generatingVisualKey)}
                      onClick={() => void handleGenerateVisual(previewItem)}
                      className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {generatingVisualKey === previewItem.cardKey ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <ImageIcon className="w-3.5 h-3.5 text-[#fc9a5d]" />
                      )}
                      <span>{generatingVisualKey === previewItem.cardKey ? 'Generating Cover...' : 'Generate AI Cover'}</span>
                    </button>
                    {previewItem.image && (
                      <a
                        href={resolveMediaUrl(previewItem.image)}
                        download={`${previewItem.cardKey}_cover.png`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Download Image</span>
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(previewItem, editedContent)}
                      className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedId === previewItem.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId === previewItem.id ? 'Copied!' : 'Copy Full Text'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(previewItem, editedContent)}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#8b23c2] to-[#be32ff] text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download .txt</span>
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
