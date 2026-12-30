"use client";

import React, { useEffect, useState, useCallback, useRef, useMemo, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  Briefcase,
  Clock,
  CheckCircle2,
  Search,
  RefreshCw,
  Send,
  MapPin,
  Tag,
  AlertCircle,
  X,
  Layers,
  ChevronRight,
  ShieldCheck,
  Check,
  Heart,
  Wallet,
  Megaphone,
  Bell,
  MessageSquare,
  FolderGit2,
  ArrowRight,
  Crown,
  BarChart3,
  Camera,
  Upload,
  Store,
  TrendingUp,
  Edit3,
  CheckCheck,
  Activity,
  FileText
} from 'lucide-react';

import { InfluencerSocialConnectionModal } from '@/components/influencer/InfluencerSocialConnectionModal';
import { normalizeRole } from '@/lib/role-routing';
import { influencerSocialService, InfluencerSocialStatus } from '@/services/influencer-social.service';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import marketplaceService, { HiringRequest } from '@/services/marketplace.service';
import influencerService, {
  InfluencerProfile,
  InfluencerDashboardData,
  DashboardBrandOffer,
  OpportunityItem,
  InfluencerNotificationItem,
  RecommendedBusinessItem
} from '@/services/influencer.service';
import { useAuth } from '@/components/auth/AuthProvider';
import { creatorOnboardingService } from '@/services/creator-onboarding.service';
import { chatService } from '@/services/chat.service';

export interface BusinessOpportunity {
  id: string;
  business_id?: string;
  business_user_id?: string;
  campaign_id?: string;
  business_name: string;
  business_logo: string;
  campaign_title: string;
  cover_image?: string;
  category: string;
  location: string;
  format: string;
  compensation_range: string;
  budget_num: number;
  deliverables: string[];
  platforms: string[];
  duration?: string;
  description: string;
  is_verified: boolean;
  collaboration_type: string;
  is_applied?: boolean;
  application_status?: string | null;
}

interface DashboardNotification {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  href: string;
  type: 'offer' | 'collaboration' | 'message' | 'activity';
}

interface ActivityFeedItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  type: 'profile' | 'collaboration' | 'notification' | 'content' | 'social';
  href?: string;
}

interface ContentSubmissionRecord {
  id?: string;
  _id?: string;
  status?: string;
  caption?: string;
  content_type?: string;
  platform?: string;
  submitted_at?: string;
  updated_at?: string;
  created_at?: string;
}

interface PortfolioRecord {
  id?: string;
  title?: string;
  description?: string;
  platform?: string;
  created_at?: string;
  updated_at?: string;
}

interface AuthUserExtras {
  id?: string;
  _id?: string;
  username?: string;
  profileImageUrl?: string;
  image?: string;
}

const emptySubscribe = () => () => {};

const SMB_CATEGORIES = [
  'All',
  'Café and Restaurant',
  'Boutique and Fashion',
  'Salon and Beauty',
  'Fitness and Gym',
  'Local Shop',
  'Travel and Hospitality',
  'Education and Coaching',
  'Home and Lifestyle',
  'Startup and Other Services'
];

// Curated Creator Cover Banner Presets
const BANNER_PRESETS = [
  {
    id: 'aurora',
    name: 'Cosmic Violet Nebula',
    url: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=1400&q=80'
  },
  {
    id: 'neon',
    name: 'Neon Cyber Horizon',
    url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1400&q=80'
  },
  {
    id: 'luxe',
    name: 'Midnight Luxe Sheen',
    url: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=1400&q=80'
  },
  {
    id: 'minimal',
    name: 'Dark Studio Gradient',
    url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1400&q=80'
  }
];

const resolveAssetUrl = (url?: string | null): string => {
  if (!url || typeof url !== 'string' || url === 'null' || url === 'undefined') return '';
  const trimmed = url.trim();
  if (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://')
  ) {
    return trimmed;
  }
  const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
  const cleanBase = backendUrl.replace(/\/+$/, '');
  return `${cleanBase}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
};

const formatINR = (amount?: number | null): string => {
  const numeric = Number(amount);
  const safeVal = Number.isFinite(numeric) && numeric >= 0 ? numeric : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(safeVal);
};

const formatCompactNumber = (num?: number | null): string => {
  const n = Number(num || 0);
  if (!Number.isFinite(n) || n <= 0) return '0';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return n.toLocaleString('en-IN');
};

const formatRelativeTime = (ts?: string | null): string => {
  if (!ts) return 'Recently';
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return ts;
  const diffMs = Date.now() - date.getTime();
  if (diffMs < 60_000) return 'Just now';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

const normalizeTextValue = (val?: string | null): string => {
  if (!val || typeof val !== 'string') return '';
  const trimmed = val.trim();
  const lower = trimmed.toLowerCase();
  if (!trimmed || lower === 'none' || lower === 'null' || lower === 'undefined') return '';
  return trimmed;
};

const matchesCategoryFilter = (oppCategory: string, selectedCategory: string): boolean => {
  if (!selectedCategory || selectedCategory === 'All') return true;
  const cat = (oppCategory || '').toLowerCase();
  const sel = selectedCategory.toLowerCase();
  if (cat === sel) return true;
  if (sel.includes('café') || sel.includes('restaurant')) return cat.includes('caf') || cat.includes('restaurant') || cat.includes('food');
  if (sel.includes('boutique') || sel.includes('fashion')) return cat.includes('boutique') || cat.includes('fashion');
  if (sel.includes('salon') || sel.includes('beauty')) return cat.includes('salon') || cat.includes('beauty');
  if (sel.includes('fitness') || sel.includes('gym')) return cat.includes('fitness') || cat.includes('gym') || cat.includes('health');
  if (sel.includes('local')) return cat.includes('local') || cat.includes('shop') || cat.includes('retail');
  if (sel.includes('travel') || sel.includes('hospitality')) return cat.includes('travel') || cat.includes('hospitality') || cat.includes('hotel');
  if (sel.includes('education') || sel.includes('coaching')) return cat.includes('educat') || cat.includes('coach');
  if (sel.includes('home') || sel.includes('lifestyle')) return cat.includes('home') || cat.includes('lifestyle');
  if (sel.includes('startup') || sel.includes('other')) return cat.includes('startup') || cat.includes('other') || cat.includes('tech');
  return cat.includes(sel);
};

const mapDashboardOfferToCard = (offer: DashboardBrandOffer): BusinessOpportunity => {
  const budget = Number(offer.budget || 0);
  return {
    id: offer.id,
    business_id: offer.business_id || undefined,
    business_user_id: (offer as any).business_user_id || undefined,
    campaign_id: (offer as any).campaign_id || (offer.business_id && offer.id !== offer.business_id ? offer.id : undefined),
    business_name: offer.business_name || 'Business Partner',
    business_logo: resolveAssetUrl(offer.business_logo),
    campaign_title: offer.title || 'Collaboration Opportunity',
    category: offer.business_category || offer.niche?.[0] || 'Startup and Other Services',
    location: normalizeTextValue(offer.business_location) || 'India',
    format: offer.platforms?.length ? offer.platforms.join(' • ') : 'Instagram',
    compensation_range: offer.budget_display || (budget > 0 ? formatINR(budget) : 'Performance / Barter'),
    budget_num: budget,
    deliverables: Array.isArray(offer.deliverables) && offer.deliverables.length > 0 ? offer.deliverables : ['1 Dedicated Deliverable'],
    platforms: Array.isArray(offer.platforms) ? offer.platforms : ['Instagram'],
    duration: offer.duration || undefined,
    description: `Collaborate with ${offer.business_name || 'this business'} on "${offer.title || 'upcoming campaign'}".`,
    is_verified: true,
    collaboration_type: offer.collaboration_type || 'Paid',
    is_applied: offer.is_applied,
    application_status: offer.application_status
  };
};

const mapOpportunityItemToCard = (item: OpportunityItem): BusinessOpportunity => {
  const budget = Number(item.campaign?.budget || 0);
  return {
    id: item.id,
    business_id: item.business?.id,
    business_user_id: (item.business as any)?.user_id || undefined,
    campaign_id: item.campaign?.id || undefined,
    business_name: item.business?.name || 'Business Partner',
    business_logo: resolveAssetUrl(item.business?.logo),
    campaign_title: item.campaign?.title || 'Collaboration Opportunity',
    category: item.business?.category || item.campaign?.niche?.[0] || 'Startup and Other Services',
    location: normalizeTextValue(item.business?.location) || 'India',
    format: item.campaign?.platforms?.length ? item.campaign.platforms.join(' • ') : 'Instagram',
    compensation_range: item.campaign?.budget_display || (budget > 0 ? formatINR(budget) : 'Performance / Barter'),
    budget_num: budget,
    deliverables:
      Array.isArray(item.campaign?.deliverables) && item.campaign.deliverables.length > 0
        ? item.campaign.deliverables
        : ['1 Dedicated Deliverable'],
    platforms: Array.isArray(item.campaign?.platforms) ? item.campaign.platforms : ['Instagram'],
    duration: item.campaign?.duration,
    description: item.campaign?.description || item.business?.description || 'Commercial collaboration brief.',
    is_verified: true,
    collaboration_type: item.campaign?.collaboration_type || 'Paid',
    is_applied: item.is_applied,
    application_status: item.application_status
  };
};

const formatCollabStatusLabel = (status?: string | null): string => {
  if (!status) return 'Pending';
  return status
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
};

export default function InfluencerDashboard() {
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuth();
  const userExtras = user as (typeof user & AuthUserExtras) | null;
  const userId = userExtras?.id || userExtras?._id;
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  const bannerFileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedAvatarUrl, setUploadedAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setUploadedAvatarUrl('');
      return;
    }
    try {
      const saved = localStorage.getItem(`creator_avatar_${userId}`);
      setUploadedAvatarUrl(saved || '');
    } catch {
      setUploadedAvatarUrl('');
    }
  }, [userId]);
  const notificationRef = useRef<HTMLDivElement>(null);

  // Backend Data States
  const [dashboard, setDashboard] = useState<InfluencerDashboardData | null>(null);
  const [profile, setProfile] = useState<InfluencerProfile | null>(null);
  const [socialStatus, setSocialStatus] = useState<InfluencerSocialStatus | null>(null);
  const [opportunities, setOpportunities] = useState<BusinessOpportunity[]>([]);
  const [hiringRequests, setHiringRequests] = useState<HiringRequest[]>([]);
  const [contentSubmissions, setContentSubmissions] = useState<ContentSubmissionRecord[]>([]);
  const [unreadChatCount, setUnreadChatCount] = useState<number>(0);

  // Loading & Error States
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const [opportunitiesError, setOpportunitiesError] = useState<string | null>(null);

  // Interactive Filters & UI States
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchInput, setShowSearchInput] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [locationFilter, setLocationFilter] = useState('');
  const [refreshingBusinesses, setRefreshingBusinesses] = useState(false);
  const [businessRefreshFeedback, setBusinessRefreshFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [failedLogoIds, setFailedLogoIds] = useState<Record<string, boolean>>({});
  const [failedCoverIds, setFailedCoverIds] = useState<Record<string, boolean>>({});
  const [avatarLoadError, setAvatarLoadError] = useState(false);

  // Sync live search from global Influencer Layout header
  useEffect(() => {
    const handleHeaderSearch = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      setSearchQuery(typeof detail === 'string' ? detail : '');
    };
    window.addEventListener('influencer-header-search', handleHeaderSearch);
    return () => window.removeEventListener('influencer-header-search', handleHeaderSearch);
  }, []);

  // Banner Customization States
  const [bannerImage, setBannerImage] = useState<string>('');
  const [showBannerModal, setShowBannerModal] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);

  // Modals
  const [showSocialModal, setShowSocialModal] = useState(false);
  const [selectedOpp, setSelectedOpp] = useState<BusinessOpportunity | null>(null);
  const [showPitchModal, setShowPitchModal] = useState(false);
  const [pitchMessage, setPitchMessage] = useState('');
  const [proposedBudget, setProposedBudget] = useState<number | ''>('');
  const [submittingPitch, setSubmittingPitch] = useState(false);
  const [pitchSuccess, setPitchSuccess] = useState(false);
  const [pitchError, setPitchError] = useState<string | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [serverNotifications, setServerNotifications] = useState<any[]>([]);
  const [readNotificationIds, setReadNotificationIds] = useState<Record<string, boolean>>({});

  // Close notification panel on click-outside or Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowNotifications(false);
    };
    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [showNotifications]);

  // Load Real Backend Dashboard & Related Data
  const loadDashboardData = useCallback(async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setDashboardError(null);
      setOpportunitiesError(null);
      setAvatarLoadError(false);

      if (typeof window !== 'undefined') {
        try {
          const savedFavs = localStorage.getItem(`creator_favorites_${userId || 'guest'}`);
          if (savedFavs) {
            const parsed = JSON.parse(savedFavs);
            if (parsed && typeof parsed === 'object') setFavorites(parsed);
          }
          const savedReads = localStorage.getItem(`creator_read_notifications_${userId || 'guest'}`);
          if (savedReads) {
            const parsedReads = JSON.parse(savedReads);
            if (parsedReads && typeof parsedReads === 'object') setReadNotificationIds(parsedReads);
          }
        } catch {
          // Ignore storage errors
        }
      }

      const [
        dashboardRes,
        profileRes,
        socialRes,
        oppsRes,
        recBizRes,
        notifRes,
        hiringRes,
        contentRes
      ] = await Promise.allSettled([
        influencerService.getDashboard(),
        influencerService.getMyProfile(),
        influencerSocialService.getStatus(),
        influencerService.getOpportunities({ limit: 8 }),
        influencerService.getRecommendedBusinesses({ limit: 8 }),
        influencerService.getNotifications(1, 15),
        marketplaceService.getMyHiringRequests(),
        influencerService.getMyContentSubmissions()
      ]);

      let loadedDashboard: InfluencerDashboardData | null = null;
      if (dashboardRes.status === 'fulfilled' && dashboardRes.value?.data) {
        loadedDashboard = dashboardRes.value.data;
        setDashboard(loadedDashboard);
        setUnreadChatCount(Number(loadedDashboard.unread_chat_count ?? 0));
      } else if (dashboardRes.status === 'rejected') {
        const errObj = dashboardRes.reason as { response?: { data?: { detail?: string } }; message?: string };
        setDashboardError(
          errObj?.response?.data?.detail ||
          errObj?.message ||
          'Unable to load dashboard metrics from the server.'
        );
      }

      if (profileRes.status === 'fulfilled' && profileRes.value?.data) {
        const p = profileRes.value.data;
        setProfile(p);
        const savedBanner =
          p.cover_image ||
          p.coverImageUrl ||
          p.banner_image ||
          (typeof window !== 'undefined' && userId ? localStorage.getItem(`creator_banner_${userId}`) || '' : '');
        if (savedBanner) setBannerImage(savedBanner);
        if (typeof window !== 'undefined' && userId) {
          const savedBanner = localStorage.getItem(`creator_banner_${userId}`);
          if (savedBanner) setBannerImage(savedBanner);
        }
      }

      if (socialRes.status === 'fulfilled') {
        setSocialStatus(socialRes.value);
        if (socialRes.value?.should_show_prompt) {
          setShowSocialModal(true);
        }
      }

      if (hiringRes.status === 'fulfilled' && hiringRes.value?.success && Array.isArray(hiringRes.value.data)) {
        setHiringRequests(hiringRes.value.data);
      }

      if (contentRes.status === 'fulfilled' && contentRes.value?.success && Array.isArray(contentRes.value.data)) {
        setContentSubmissions(contentRes.value.data as ContentSubmissionRecord[]);
      }

      // Build Recommended Businesses & Opportunities list strictly from backend APIs
      const mergedMap = new Map<string, BusinessOpportunity>();
      if (loadedDashboard?.recommended_business_opportunities?.length) {
        for (const offer of loadedDashboard.recommended_business_opportunities) {
          const card = mapDashboardOfferToCard(offer);
          mergedMap.set(card.id, card);
        }
      }
      if (oppsRes.status === 'fulfilled' && oppsRes.value?.data?.items?.length) {
        for (const item of oppsRes.value.data.items) {
          const mapped = mapOpportunityItemToCard(item);
          const existing = mergedMap.get(mapped.id);
          mergedMap.set(mapped.id, existing ? { ...existing, ...mapped, description: mapped.description || existing.description } : mapped);
        }
      }
      if (recBizRes.status === 'fulfilled' && recBizRes.value?.data?.businesses?.length) {
        const savedFavPatch: Record<string, boolean> = {};
        for (const biz of recBizRes.value.data.businesses as RecommendedBusinessItem[]) {
          const bizId = biz.business_id || biz.id;
          if (biz.is_saved) savedFavPatch[bizId] = true;
          if (!mergedMap.has(bizId)) {
            mergedMap.set(bizId, {
              id: bizId,
              business_id: bizId,
              business_name: biz.business_name,
              business_logo: resolveAssetUrl(biz.logo_url),
              campaign_title: biz.tagline || `${biz.business_name} Partnership`,
              category: biz.category || 'Local Business',
              location: normalizeTextValue(biz.location) || 'India',
              format: 'Collaboration',
              compensation_range: 'Open Brief',
              budget_num: 0,
              deliverables: [],
              platforms: biz.social_links ? Object.keys(biz.social_links) : [],
              description: biz.description || `Explore brand partnership opportunities with ${biz.business_name}.`,
              is_verified: Boolean(biz.is_verified),
              collaboration_type: 'Open',
              is_applied: false,
            });
          }
        }
        if (Object.keys(savedFavPatch).length > 0) {
          setFavorites((prev) => ({ ...prev, ...savedFavPatch }));
        }
      }

      if (notifRes.status === 'fulfilled' && Array.isArray(notifRes.value?.notifications)) {
        setServerNotifications(notifRes.value.notifications);
        const serverReads: Record<string, boolean> = {};
        for (const n of notifRes.value.notifications) {
          if (n.is_read) serverReads[`srv-${n.id}`] = true;
        }
        setReadNotificationIds((prev) => ({ ...prev, ...serverReads }));
      }

      if (
        mergedMap.size === 0 &&
        dashboardRes.status === 'rejected' &&
        (oppsRes.status === 'rejected' || !oppsRes.value?.success)
      ) {
        setOpportunitiesError('Could not load business opportunities right now.');
      }
      setOpportunities(Array.from(mergedMap.values()));

      // Fallback chat unread check only if dashboard endpoint didn't provide it
      if (!loadedDashboard) {
        chatService.getTotalUnreadCount(userId).then((count) => {
          setUnreadChatCount(count || 0);
        }).catch(() => {});
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unexpected error while loading dashboard.';
      setDashboardError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user, userId]);

  useEffect(() => {
    if (isAuthLoading) return;
    const normRole = normalizeRole(user?.role);
    if (!user || (normRole !== 'influencer' && normRole !== 'admin')) return;
    const timer = window.setTimeout(() => {
      void loadDashboardData(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isAuthLoading, user, loadDashboardData]);

  // Controlled background polling for live two-way updates when tab is visible
  useEffect(() => {
    if (isAuthLoading) return;
    const normRole = normalizeRole(user?.role);
    if (!user || (normRole !== 'influencer' && normRole !== 'admin')) return;
    const intervalId = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible' && !loading && !refreshing && !refreshingBusinesses) {
        void loadDashboardData(true);
      }
    }, 45000);
    return () => window.clearInterval(intervalId);
  }, [isAuthLoading, user, loading, refreshing, refreshingBusinesses, loadDashboardData]);

  const handleRefreshBusinesses = async () => {
    if (refreshingBusinesses) return;
    setRefreshingBusinesses(true);
    setBusinessRefreshFeedback(null);
    setOpportunitiesError(null);
    try {
      const [recBizRes, oppsRes] = await Promise.allSettled([
        influencerService.getRecommendedBusinesses({ limit: 12 }),
        influencerService.getOpportunities({ limit: 8 }),
      ]);

      const mergedMap = new Map<string, BusinessOpportunity>();
      if (oppsRes.status === 'fulfilled' && oppsRes.value?.data?.items?.length) {
        for (const item of oppsRes.value.data.items) {
          const mapped = mapOpportunityItemToCard(item);
          mergedMap.set(mapped.id, mapped);
        }
      }
      if (recBizRes.status === 'fulfilled' && recBizRes.value?.data?.businesses?.length) {
        const savedPatch: Record<string, boolean> = {};
        for (const biz of recBizRes.value.data.businesses as RecommendedBusinessItem[]) {
          const bizId = biz.business_id || biz.id;
          if (userId && bizId === userId) continue;
          if (biz.is_saved) savedPatch[bizId] = true;
          if (!mergedMap.has(bizId)) {
            mergedMap.set(bizId, {
              id: bizId,
              business_id: bizId,
              business_name: biz.business_name,
              business_logo: resolveAssetUrl(biz.logo_url),
              campaign_title: biz.tagline || `${biz.business_name} Partnership`,
              category: biz.category || 'Local Business',
              location: normalizeTextValue(biz.location) || 'India',
              format: 'Collaboration',
              compensation_range: 'Open Brief',
              budget_num: 0,
              deliverables: [],
              platforms: biz.social_links ? Object.keys(biz.social_links) : [],
              description: biz.description || `Explore brand partnership opportunities with ${biz.business_name}.`,
              is_verified: Boolean(biz.is_verified),
              collaboration_type: 'Open',
              is_applied: false,
            });
          }
        }
        if (Object.keys(savedPatch).length > 0) {
          setFavorites((prev) => ({ ...prev, ...savedPatch }));
        }
      }

      if (recBizRes.status === 'rejected' && oppsRes.status === 'rejected') {
        throw new Error('Could not refresh business recommendations.');
      }

      setOpportunities(Array.from(mergedMap.values()));
      setBusinessRefreshFeedback({ type: 'success', text: 'Updated with latest businesses' });
      window.setTimeout(() => setBusinessRefreshFeedback(null), 3000);
    } catch {
      setBusinessRefreshFeedback({ type: 'error', text: 'Failed to refresh businesses' });
    } finally {
      setRefreshingBusinesses(false);
    }
  };

  // Banner Upload
  const handleBannerFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBannerError(null);

    if (!file.type.startsWith('image/')) {
      setBannerError('Please select a valid PNG, JPG, or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setBannerError('Banner image must be 5 MB or smaller.');
      return;
    }

    setUploadingBanner(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setBannerImage(dataUrl);
        if (typeof window !== 'undefined' && userId) {
          try {
            localStorage.setItem(`creator_banner_${userId}`, dataUrl);
          } catch {
            // Quota fallback
          }
        }
        try {
          await influencerService.updateMyProfile({
            cover_image: dataUrl,
            banner_image: dataUrl
          });
        } catch {
          setBannerError('Saved locally, but could not sync banner with server.');
        }
      }
      setUploadingBanner(false);
      setShowBannerModal(false);
    };
    reader.onerror = () => {
      setBannerError('Could not read the selected file.');
      setUploadingBanner(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSelectPresetBanner = async (presetUrl: string) => {
    setBannerError(null);
    setBannerImage(presetUrl);
    if (typeof window !== 'undefined' && userId) {
      localStorage.setItem(`creator_banner_${userId}`, presetUrl);
    }
    setShowBannerModal(false);
    try {
      await influencerService.updateMyProfile({
        cover_image: presetUrl,
        banner_image: presetUrl
      });
    } catch {
      // Keep local update
    }
  };

  const handleResetBanner = async () => {
    setBannerError(null);
    setBannerImage('');
    if (typeof window !== 'undefined' && userId) {
      localStorage.removeItem(`creator_banner_${userId}`);
    }
    setShowBannerModal(false);
    try {
      await influencerService.updateMyProfile({
        cover_image: '',
        banner_image: ''
      });
    } catch {
      // Keep reset state
    }
  };

  const toggleFavorite = async (oppId: string) => {
    const matched = opportunities.find((o) => o.id === oppId);
    const bizId = matched?.business_id || oppId;
    const currentlySaved = Boolean(favorites[oppId]);

    setFavorites((prev) => {
      const updated = { ...prev, [oppId]: !currentlySaved };
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`creator_favorites_${userId || 'guest'}`, JSON.stringify(updated));
        } catch {}
      }
      return updated;
    });

    if (bizId) {
      try {
        if (currentlySaved) {
          await influencerService.unsaveBusiness(bizId);
        } else {
          await influencerService.saveBusiness(bizId);
        }
      } catch {
        // Revert optimistic state if backend rejects
        setFavorites((prev) => ({ ...prev, [oppId]: currentlySaved }));
      }
    }
  };

  const handleOpenPitch = (opp: BusinessOpportunity) => {
    setSelectedOpp(opp);
    setPitchMessage(
      `Hi ${opp.business_name} Team! I would love to collaborate on "${opp.campaign_title}". My audience engages well with authentic local content and reels.`
    );
    setProposedBudget(opp.budget_num > 0 ? opp.budget_num : '');
    setPitchSuccess(false);
    setPitchError(null);
    setShowPitchModal(true);
  };

  const handleSubmitPitch = async () => {
    if (!selectedOpp) return;
    if (!pitchMessage.trim() || pitchMessage.trim().length < 10) {
      setPitchError('Please enter a creative proposal (at least 10 characters).');
      return;
    }

    try {
      setSubmittingPitch(true);
      setPitchError(null);

      const finalBudget = typeof proposedBudget === 'number' ? proposedBudget : (selectedOpp.budget_num || 0);
      const targetBizId = selectedOpp.business_id || selectedOpp.id;

      // Persist the collaboration proposal in MongoDB
      if (selectedOpp.campaign_id && selectedOpp.campaign_id !== targetBizId) {
        await influencerService.applyForOpportunity(selectedOpp.campaign_id, {
          pitch_message: pitchMessage.trim(),
          proposed_budget: finalBudget > 0 ? finalBudget : undefined,
          deliverables: selectedOpp.deliverables,
        });
      } else {
        await influencerService.sendInfluencerCollaborationRequest({
          business_id: targetBizId,
          collaboration_title: selectedOpp.campaign_title || `${selectedOpp.business_name} Collaboration`,
          message: pitchMessage.trim(),
          collaboration_type: selectedOpp.collaboration_type || 'Paid Collaboration',
          proposed_budget: finalBudget,
          deliverables: selectedOpp.deliverables || ['1 Reel'],
        });
      }

      setPitchSuccess(true);
      await loadDashboardData(true);
      setTimeout(() => {
        setShowPitchModal(false);
        router.push('/influencer/opportunities');
      }, 1200);
    } catch (err: any) {
      const msg = err?.response?.data?.detail || (err instanceof Error ? err.message : 'Failed to submit proposal.');
      setPitchError(msg);
    } finally {
      setSubmittingPitch(false);
    }
  };

  // Resolved Creator Identity & Profile Data (no hardcoded personal details)
  const rawName =
    normalizeTextValue(profile?.fullName) ||
    normalizeTextValue(profile?.full_name) ||
    normalizeTextValue(dashboard?.profile?.full_name) ||
    (user?.fullName && !user.fullName.startsWith('User ') ? normalizeTextValue(user.fullName) : '') ||
    (user?.name && !user.name.startsWith('User ') ? normalizeTextValue(user.name) : '');

  const displayName = mounted ? rawName : '';
  const firstName = displayName ? displayName.split(' ')[0] : '';

  const rawUsername =
    normalizeTextValue(profile?.username) ||
    normalizeTextValue(dashboard?.profile?.username) ||
    normalizeTextValue(userExtras?.username);
  const displayUsername = mounted ? rawUsername.replace(/^@+/, '') : '';

  const rawLocation =
    normalizeTextValue(profile?.location) ||
    normalizeTextValue(dashboard?.profile?.location);
  const displayLocation = mounted ? rawLocation : '';

  const resolvedAvatarUrl = mounted
    ? resolveAssetUrl(
        profile?.profile_image ||
          profile?.profileImageUrl ||
          profile?.avatar_url ||
          dashboard?.profile?.profile_image ||
          userExtras?.profileImageUrl ||
          userExtras?.image
      )
    : '';

  const creatorNiches = useMemo(() => {
    const list: string[] = [];
    if (Array.isArray(profile?.niches)) {
      for (const n of profile.niches) {
        const clean = normalizeTextValue(n);
        if (clean && !list.includes(clean)) list.push(clean);
      }
    }
    const primary = normalizeTextValue(profile?.primary_niche) || normalizeTextValue(profile?.category) || normalizeTextValue(dashboard?.profile?.primary_niche);
    if (primary && list.length === 0) {
      list.push(primary);
    }
    return list;
  }, [profile, dashboard]);

  // Real Social Verification & Connection Status
  const totalVerified = socialStatus?.total_verified ?? 0;
  const totalConnected = socialStatus?.total_connected ?? 0;
  const dashboardVerification = dashboard?.verification_status;
  const isVerified = dashboardVerification === 'VERIFIED' || totalVerified > 0;
  const isPending = !isVerified && (dashboardVerification === 'PENDING' || totalConnected > 0);

  const connectedPlatformsList = useMemo(() => {
    const platforms: { key: string; label: string; status: string }[] = [];
    if (socialStatus?.platforms) {
      (['instagram', 'facebook', 'linkedin'] as const).forEach((key) => {
        const p = socialStatus.platforms[key];
        if (p && (p.is_verified || (p.status && p.status !== 'NOT_CONNECTED'))) {
          platforms.push({
            key,
            label: key.charAt(0).toUpperCase() + key.slice(1),
            status: p.is_verified ? 'Verified' : formatCollabStatusLabel(p.status)
          });
        }
      });
    } else if (dashboard?.social_account_status) {
      Object.entries(dashboard.social_account_status).forEach(([key, val]) => {
        if (val?.connected || (val?.status && val.status !== 'NOT_CONNECTED')) {
          platforms.push({
            key,
            label: key.charAt(0).toUpperCase() + key.slice(1),
            status: val.status === 'VERIFIED' ? 'Verified' : formatCollabStatusLabel(val.status)
          });
        }
      });
    }
    return platforms;
  }, [socialStatus, dashboard]);

  // Dynamic Profile Completion Calculated Strictly From Saved Fields (0% base)
  const { completionPercent, missingProfileFields } = useMemo(() => {
    let score = 0;
    const missing: string[] = [];

    if (rawName) score += 15;
    else missing.push('Full Name');

    if (rawUsername) score += 15;
    else missing.push('Username');

    if (resolvedAvatarUrl) score += 15;
    else missing.push('Profile Photo');

    const bio = normalizeTextValue(profile?.bio || dashboard?.profile?.bio);
    if (bio.length >= 3) score += 15;
    else missing.push('Bio');

    if (creatorNiches.length > 0) score += 15;
    else missing.push('Niche');

    if (rawLocation) score += 10;
    else missing.push('Location');

    const hasSocialHandle = Boolean(
      normalizeTextValue(profile?.instagram_url) ||
        normalizeTextValue(profile?.facebook_url) ||
        normalizeTextValue(profile?.linkedin_url) ||
        normalizeTextValue(profile?.youtube_url) ||
        connectedPlatformsList.length > 0
    );

    if (isVerified) {
      score += 15;
    } else if (hasSocialHandle) {
      score += 8;
      missing.push('Verified Social Account');
    } else {
      missing.push('Social Connection');
    }

    return {
      completionPercent: Math.min(100, Math.max(0, score)),
      missingProfileFields: missing
    };
  }, [rawName, rawUsername, resolvedAvatarUrl, profile, dashboard, creatorNiches, rawLocation, isVerified, connectedPlatformsList]);

  // Real Dashboard Metric Values (Handle zero values accurately)
  const activeCollaborationsCount = dashboard?.active_collaborations_count ?? 0;
  const collaborationRequestsCount = dashboard?.collaboration_requests_count ?? 0;
  const totalEarningsAmount = dashboard?.earnings?.total_earnings ?? 0;
  const pendingPayoutAmount = dashboard?.earnings?.pending_payout ?? 0;
  const completedDealsCount = dashboard?.earnings?.completed_deals_count ?? 0;

  // Filtered Opportunities
  const filteredOpportunities = useMemo(() => {
    return opportunities.filter((opp) => {
      if (!matchesCategoryFilter(opp.category, selectedCategory)) {
        return false;
      }
      if (locationFilter.trim()) {
        const locQ = locationFilter.trim().toLowerCase();
        if (!(opp.location || '').toLowerCase().includes(locQ)) {
          return false;
        }
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchBiz = opp.business_name.toLowerCase().includes(q);
        const matchTitle = opp.campaign_title.toLowerCase().includes(q);
        const matchLoc = opp.location.toLowerCase().includes(q);
        const matchCat = opp.category.toLowerCase().includes(q);
        if (!matchBiz && !matchTitle && !matchLoc && !matchCat) return false;
      }
      return true;
    });
  }, [opportunities, selectedCategory, locationFilter, searchQuery]);


  // Real Notifications Built Strictly from Backend Events (No fake notifications)
  const notifications = useMemo<DashboardNotification[]>(() => {
    const items: DashboardNotification[] = [];

    for (const sn of serverNotifications) {
      const lowerType = (sn.type || '').toLowerCase();
      items.push({
        id: `srv-${sn.id}`,
        title: sn.title || 'Marketplace Notification',
        description: sn.message || '',
        timestamp: sn.created_at || '',
        href:
          sn.action_url ||
          (lowerType.includes('chat') || lowerType.includes('message')
            ? '/influencer/chats'
            : lowerType.includes('collab') || lowerType.includes('offer')
            ? '/influencer/opportunities'
            : '/influencer/notifications'),
        type:
          lowerType.includes('chat') || lowerType.includes('message')
            ? 'message'
            : lowerType.includes('offer') || lowerType.includes('invite')
            ? 'offer'
            : 'collaboration',
      });
    }

    for (const hr of hiringRequests) {
      items.push({
        id: `hr-${hr.id || hr.hiring_request_id}`,
        title: `Campaign Offer: ${hr.campaign_name || 'Collaboration'}`,
        description: `${hr.business_name || 'Business'} • Status: ${formatCollabStatusLabel(hr.status)}`,
        timestamp: hr.updated_at || hr.created_at || '',
        href: '/influencer/brand-offers',
        type: 'offer'
      });
    }

    if (dashboard?.recent_activity?.length && serverNotifications.length === 0) {
      for (const act of dashboard.recent_activity) {
        items.push({
          id: `act-${act.id}`,
          title: act.title,
          description: act.description,
          timestamp: act.timestamp,
          href: '/influencer/collaborations',
          type: 'collaboration'
        });
      }
    }

    if (unreadChatCount > 0) {
      items.push({
        id: `unread-chats-${unreadChatCount}`,
        title: `${unreadChatCount} Unread Chat Message${unreadChatCount === 1 ? '' : 's'}`,
        description: 'You have unread brand messages awaiting your reply.',
        timestamp: new Date().toISOString(),
        href: '/influencer/chats',
        type: 'message'
      });
    }

    items.sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime());
    return items.slice(0, 12);
  }, [serverNotifications, hiringRequests, dashboard, unreadChatCount]);

  const unreadNotificationCount = useMemo(
    () => notifications.filter((n) => !readNotificationIds[n.id]).length,
    [notifications, readNotificationIds]
  );

  const markNotificationRead = (id: string) => {
    setReadNotificationIds((prev) => {
      const updated = { ...prev, [id]: true };
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`creator_read_notifications_${userId || 'guest'}`, JSON.stringify(updated));
        } catch {}
      }
      return updated;
    });
    if (id.startsWith('srv-')) {
      const rawId = id.slice(4);
      influencerService.markNotificationRead(rawId).catch(() => {});
    }
  };

  const markAllNotificationsRead = () => {
    const updated: Record<string, boolean> = { ...readNotificationIds };
    for (const n of notifications) {
      updated[n.id] = true;
    }
    setReadNotificationIds(updated);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(`creator_read_notifications_${userId || 'guest'}`, JSON.stringify(updated));
      } catch {}
    }
    influencerService.markAllNotificationsRead().catch(() => {});
  };

  // Real Recent Activity Timeline Strictly from Real Data (No fake items)
  const recentActivities = useMemo<ActivityFeedItem[]>(() => {
    const list: ActivityFeedItem[] = [];
    const seen = new Set<string>();

    // 1. Real collaboration/application events from /api/v1/influencer/dashboard
    if (dashboard?.recent_activity?.length) {
      for (const act of dashboard.recent_activity) {
        const key = `dash-${act.id}`;
        if (!seen.has(key)) {
          seen.add(key);
          list.push({
            id: key,
            title: act.title,
            description: act.description,
            timestamp: act.timestamp,
            type: 'collaboration',
            href: '/influencer/collaborations'
          });
        }
      }
    }

    // 2. Real hiring request status changes
    for (const hr of hiringRequests) {
      const key = `hr-act-${hr.id || hr.hiring_request_id}`;
      if (!seen.has(key)) {
        seen.add(key);
        list.push({
          id: key,
          title: `${hr.campaign_name || 'Brand Offer'}`,
          description: `With ${hr.business_name || 'Business'} — Status: ${formatCollabStatusLabel(hr.status)}`,
          timestamp: hr.updated_at || hr.created_at || '',
          type: 'notification',
          href: '/influencer/brand-offers'
        });
      }
    }

    // 3. Real content submissions (/api/v1/influencer/content)
    for (const sub of contentSubmissions) {
      const key = `content-${sub.id || sub._id}`;
      if (!seen.has(key)) {
        seen.add(key);
        list.push({
          id: key,
          title: `Content ${formatCollabStatusLabel(sub.status || 'submitted')}`,
          description: sub.caption
            ? `${sub.caption.slice(0, 80)}${sub.caption.length > 80 ? '...' : ''}`
            : `Submitted ${sub.content_type || 'media'} for ${sub.platform || 'social'} review`,
          timestamp: sub.submitted_at || sub.updated_at || sub.created_at || '',
          type: 'content',
          href: '/influencer/collaborations'
        });
      }
    }

    // 4. Real portfolio items saved with timestamps
    if (Array.isArray(profile?.portfolio)) {
      (profile.portfolio as PortfolioRecord[]).forEach((pItem, idx) => {
        if (pItem && (pItem.created_at || pItem.updated_at)) {
          const key = `portfolio-${pItem.id || idx}`;
          if (!seen.has(key)) {
            seen.add(key);
            list.push({
              id: key,
              title: pItem.title || 'Portfolio Item Added',
              description: pItem.description || pItem.platform || 'Added showcase item to your creator portfolio.',
              timestamp: pItem.updated_at || pItem.created_at || '',
              type: 'content',
              href: '/influencer/portfolio'
            });
          }
        }
      });
    }

    // 5. Real verified/connected social account timestamps
    if (socialStatus?.platforms) {
      Object.values(socialStatus.platforms).forEach((plat) => {
        const ts = plat.verified_at || plat.connected_at;
        if (ts && plat.status !== 'NOT_CONNECTED') {
          const key = `social-${plat.platform}-${ts}`;
          if (!seen.has(key)) {
            seen.add(key);
            list.push({
              id: key,
              title: `${plat.platform.charAt(0).toUpperCase() + plat.platform.slice(1)} ${plat.is_verified ? 'Verified' : 'Connected'}`,
              description: plat.platform_username
                ? `Account @${plat.platform_username.replace(/^@/, '')} linked`
                : 'Social account connection updated',
              timestamp: ts,
              type: 'social',
              href: '/influencer/social-accounts'
            });
          }
        }
      });
    }

    // 6. Real profile update timestamp if present
    if (profile?.updated_at) {
      const key = `profile-updated-${profile.updated_at}`;
      if (!seen.has(key)) {
        seen.add(key);
        list.push({
          id: key,
          title: 'Creator Profile Updated',
          description: `Profile completion is currently ${completionPercent}%.`,
          timestamp: profile.updated_at,
          type: 'profile',
          href: '/influencer/profile'
        });
      }
    }

    list.sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime());
    return list.slice(0, 8);
  }, [dashboard, hiringRequests, contentSubmissions, profile, socialStatus, completionPercent]);

  const activeCollaborations = dashboard?.active_collaborations ?? [];
  const perfMetrics = dashboard?.performance_metrics;

  return (
    <div className="influencer-dashboard-root space-y-5 sm:space-y-6 animate-in fade-in duration-300 font-sans pb-12 w-full max-w-full min-w-0 overflow-x-clip">
      {/* Hidden File Input for Banner Upload */}
      <input
        type="file"
        ref={bannerFileInputRef}
        onChange={handleBannerFileChange}
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
      />

      {/* Error Notice Banner (when dashboard API fails) */}
      {dashboardError && (
        <div
          role="alert"
          className="rounded-2xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-200"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span className="truncate">{dashboardError}</span>
          </div>
          <button
            type="button"
            onClick={() => loadDashboardData(true)}
            className="px-3 py-1.5 rounded-full bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-xs font-medium text-white flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
          >
            <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* ========================================================
          1. CREATOR HERO WITH CUSTOMIZABLE COVER BANNER & STATS
         ======================================================== */}
      <section className="creator-hero-banner relative overflow-visible rounded-2xl sm:rounded-3xl border border-purple-500/20 shadow-2xl p-4 sm:p-5 md:p-6 lg:p-7 space-y-5 sm:space-y-6 w-full min-w-0 group/banner">
        {/* Background Layer Clipped to Rounded Card */}
        <div className="absolute inset-0 rounded-2xl sm:rounded-3xl overflow-hidden pointer-events-none">
          {bannerImage ? (
            <img
              src={bannerImage}
              alt="Creator Cover Banner"
              className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover/banner:scale-[1.01]"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-r from-[#0d0722] via-[#1a0c33] to-[#120622]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0d0722]/95 via-[#180a32]/90 to-[#0d0722]/85" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080516] via-transparent to-black/50" />
        </div>

        {/* Top Header Utilities */}
        <div className="relative z-20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0">
          <div className="min-w-0 sm:flex-1">
            <span className="text-[11px] font-medium text-purple-300/80 tracking-wider block mb-0.5 uppercase">
              Creator Dashboard
            </span>
            {loading ? (
              <div className="space-y-1.5 py-1">
                <div className="h-7 w-44 rounded-lg bg-white/10 animate-pulse" />
                <div className="h-3.5 w-60 rounded bg-white/5 animate-pulse" />
              </div>
            ) : (
              <>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-medium text-white tracking-tight flex items-center gap-2">
                  <span className="truncate">
                    {firstName ? `Hey ${firstName}!` : 'Welcome to Creator Hub!'}
                  </span>
                </h1>
                <p className="text-xs text-neutral-400 font-normal">
                  Here&apos;s your creator activity, collaborations, and earnings at a glance.
                </p>
              </>
            )}
          </div>

          {/* Right Action Utilities */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {/* Refresh Data Button */}
            <button
              type="button"
              onClick={() => loadDashboardData(true)}
              disabled={refreshing}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-neutral-300 hover:text-white transition-colors cursor-pointer shrink-0 disabled:opacity-50"
              title="Refresh dashboard"
              aria-label="Refresh dashboard"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-[#be32ff]' : ''}`} />
            </button>

            {/* Change Banner */}
            <button
              type="button"
              onClick={() => {
                setBannerError(null);
                setShowBannerModal(true);
              }}
              className="h-8 sm:h-9 px-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-medium flex items-center gap-1.5 backdrop-blur-md transition-all shadow-md cursor-pointer hover:scale-[1.02] shrink-0"
              title="Upload or change cover banner"
            >
              <Camera className="w-3.5 h-3.5 text-[#f0449b]" />
              <span className="whitespace-nowrap">Change Banner</span>
            </button>

            {/* Expandable Search */}
            <div className="relative flex items-center">
              {showSearchInput ? (
                <div className="relative animate-in fade-in duration-200">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search businesses..."
                    aria-label="Search recommended businesses"
                    className="w-32 sm:w-44 h-8 sm:h-9 pl-7 pr-6 rounded-full bg-black/80 border border-white/20 text-xs text-white placeholder:text-neutral-400 focus:outline-none focus:border-[#be32ff] backdrop-blur-md"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setShowSearchInput(false);
                      setSearchQuery('');
                    }}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSearchInput(true)}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-neutral-300 hover:text-white transition-colors cursor-pointer shrink-0"
                  title="Search opportunities"
                  aria-label="Search opportunities"
                >
                  <Search className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Notification Bell + Interactive Dropdown Panel */}
            <div className="relative" ref={notificationRef}>
              <button
                type="button"
                onClick={() => setShowNotifications((prev) => !prev)}
                aria-expanded={showNotifications}
                aria-haspopup="true"
                aria-label="Notifications"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-neutral-300 hover:text-white transition-colors relative shrink-0 cursor-pointer"
                title="Notifications"
              >
                <Bell className="w-3.5 h-3.5" />
                {unreadNotificationCount > 0 && (
                  <span
                    aria-label={`${unreadNotificationCount} unread notifications`}
                    className="min-w-[16px] h-4 px-1 rounded-full bg-[#f0449b] text-[9px] font-semibold text-white flex items-center justify-center absolute -top-1 -right-1 ring-2 ring-[#0d0722]"
                  >
                    {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div
                  role="region"
                  aria-label="Notifications panel"
                  className="absolute right-0 mt-2 w-80 sm:w-96 max-w-[calc(100vw-2rem)] rounded-2xl bg-[#0e0f19] border border-white/15 shadow-2xl shadow-black/70 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                >
                  <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 bg-white/[0.02]">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-[#f0449b]" />
                      <h3 className="text-xs font-semibold text-white">Notifications</h3>
                      {unreadNotificationCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-[#f0449b]/20 text-[#f0449b] border border-[#f0449b]/30 text-[10px] font-medium">
                          {unreadNotificationCount} new
                        </span>
                      )}
                    </div>
                    {notifications.length > 0 && unreadNotificationCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-[11px] text-purple-300 hover:text-white font-medium flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <CheckCheck className="w-3 h-3" />
                        <span>Mark all read</span>
                      </button>
                    )}
                  </div>

                  <div data-lenis-prevent className="max-h-80 overflow-y-auto overscroll-contain divide-y divide-white/5 custom-scrollbar">
                    {loading ? (
                      <div className="p-4 space-y-3">
                        {[1, 2, 3].map((idx) => (
                          <div key={idx} className="flex items-start gap-2.5">
                            <div className="w-7 h-7 rounded-lg bg-white/10 animate-pulse shrink-0" />
                            <div className="flex-1 space-y-1.5">
                              <div className="h-3 w-3/4 rounded bg-white/10 animate-pulse" />
                              <div className="h-2.5 w-full rounded bg-white/5 animate-pulse" />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : notifications.length === 0 ? (
                      <div className="py-8 px-4 text-center space-y-1.5">
                        <Bell className="w-7 h-7 text-neutral-600 mx-auto" />
                        <p className="text-xs font-medium text-white">All caught up</p>
                        <p className="text-[11px] text-neutral-400">
                          No new notifications right now. Collaboration offers and updates will show here.
                        </p>
                      </div>
                    ) : (
                      notifications.map((notif) => {
                        const isRead = Boolean(readNotificationIds[notif.id]);
                        return (
                          <Link
                            key={notif.id}
                            href={notif.href}
                            onClick={() => {
                              markNotificationRead(notif.id);
                              setShowNotifications(false);
                            }}
                            className={`flex items-start gap-3 p-3.5 hover:bg-white/[0.04] transition-colors ${
                              isRead ? 'opacity-70' : 'bg-purple-500/[0.04]'
                            }`}
                          >
                            <div className="w-7 h-7 rounded-lg bg-purple-500/15 border border-purple-500/30 flex items-center justify-center shrink-0 mt-0.5">
                              {notif.type === 'message' ? (
                                <MessageSquare className="w-3.5 h-3.5 text-[#be32ff]" />
                              ) : notif.type === 'offer' ? (
                                <Sparkles className="w-3.5 h-3.5 text-[#f0449b]" />
                              ) : (
                                <Briefcase className="w-3.5 h-3.5 text-emerald-400" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-medium text-white truncate">{notif.title}</p>
                                {!isRead && <span className="w-2 h-2 rounded-full bg-[#f0449b] shrink-0" />}
                              </div>
                              <p className="text-[11px] text-neutral-400 line-clamp-2">{notif.description}</p>
                              <span className="text-[10px] text-neutral-500 block pt-0.5">
                                {formatRelativeTime(notif.timestamp)}
                              </span>
                            </div>
                          </Link>
                        );
                      })
                    )}
                  </div>

                  <div className="px-4 py-2.5 border-t border-white/10 bg-white/[0.02] flex items-center justify-between">
                    <Link
                      href="/influencer/notifications"
                      onClick={() => setShowNotifications(false)}
                      className="text-[11px] font-medium text-[#be32ff] hover:text-[#d87aff] flex items-center gap-1 transition-colors"
                    >
                      <span>View all notifications</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      className="text-[11px] text-neutral-400 hover:text-white cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar Thumbnail */}
            <Link
              href="/influencer/profile"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full p-0.5 bg-gradient-to-tr from-[#fc9a5d] via-[#f0449b] to-[#be32ff] shadow-md shrink-0 cursor-pointer hover:scale-105 transition-transform"
              title="Edit Profile"
            >
              <div className="w-full h-full rounded-full bg-[#0b0c13] overflow-hidden flex items-center justify-center">
                {(uploadedAvatarUrl || (resolvedAvatarUrl && !avatarLoadError)) ? (
                  <img
                    src={uploadedAvatarUrl || resolvedAvatarUrl || ""}
                    alt={displayName || 'Creator avatar'}
                    className="w-full h-full object-cover"
                    onError={() => setAvatarLoadError(true)}
                  />
                ) : (
                  <span className="text-[11px] font-semibold text-white">
                    {(displayName || 'C').charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
            </Link>
          </div>
        </div>

        {/* Middle Row: Creator Profile Details */}
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5 pt-1 min-w-0">
          {loading ? (
            <>
              <div className="w-18 h-18 sm:w-22 sm:h-22 rounded-full bg-white/10 animate-pulse shrink-0" />
              <div className="flex-1 space-y-2.5 w-full min-w-0">
                <div className="h-6 w-48 rounded-lg bg-white/10 animate-pulse" />
                <div className="h-4 w-32 rounded bg-white/5 animate-pulse" />
                <div className="flex gap-2">
                  <div className="h-6 w-28 rounded-full bg-white/10 animate-pulse" />
                  <div className="h-6 w-24 rounded-full bg-white/10 animate-pulse" />
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Profile Avatar with Ring & Verification Indicator (Click to Upload Photo) */}
              <div className="relative shrink-0">
                <label
                  htmlFor="influencer-avatar-upload"
                  title="Upload / Change Profile Photo"
                  className="block w-18 h-18 sm:w-22 sm:h-22 rounded-full p-1 bg-gradient-to-tr from-[#fc9a5d] via-[#f0449b] to-[#be32ff] shadow-[0_0_25px_rgba(190,50,255,0.5)] cursor-pointer hover:scale-105 transition-transform"
                >
                  <div className="w-full h-full rounded-full bg-[#0b0c13] overflow-hidden flex items-center justify-center">
                    {(uploadedAvatarUrl || (resolvedAvatarUrl && !avatarLoadError)) ? (
                      <img
                        src={uploadedAvatarUrl || resolvedAvatarUrl || ""}
                        alt={displayName || 'Creator'}
                        className="w-full h-full object-cover"
                        onError={() => setAvatarLoadError(true)}
                      />
                    ) : (
                      <span className="text-xl sm:text-2xl font-semibold text-white">
                        {(displayName || 'C').charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <input
                    id="influencer-avatar-upload"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const localPreview = URL.createObjectURL(file);
                      setUploadedAvatarUrl(localPreview);
                      setAvatarLoadError(false);
                      try {
                        const persistedUrl = await creatorOnboardingService.uploadAvatar(file);
                        if (persistedUrl && !persistedUrl.startsWith("blob:")) {
                          setUploadedAvatarUrl(persistedUrl);
                          await influencerService.updateMyProfile({
                            profile_image: persistedUrl,
                            profileImageUrl: persistedUrl,
                          }).catch(() => {});
                          if (userId) {
                            try {
                              localStorage.setItem(`creator_avatar_${userId}`, persistedUrl);
                            } catch {}
                          }
                        }
                      } catch {}
                    }}
                  />
                </label>

                {isVerified && (
                  <div
                    className="absolute -top-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-tr from-[#f0449b] to-[#ff6baf] text-white flex items-center justify-center shadow-lg shadow-pink-500/50 ring-2 ring-[#0d0722]"
                    title="Verified Creator"
                  >
                    <Crown className="w-3 h-3 fill-white stroke-none" />
                  </div>
                )}

                {isVerified ? (
                  <div
                    className="absolute -bottom-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#10b981] text-white flex items-center justify-center shadow-lg shadow-emerald-500/50 ring-2 ring-[#0d0722]"
                    title="Verified Creator Profile"
                  >
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                ) : isPending ? (
                  <div
                    className="absolute -bottom-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/50 ring-2 ring-[#0d0722]"
                    title="Verification Pending"
                  >
                    <Clock className="w-3 h-3 stroke-[2.5]" />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowSocialModal(true)}
                    className="absolute -bottom-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#1e1136] hover:bg-[#be32ff] border border-pink-500/40 text-pink-300 hover:text-white flex items-center justify-center shadow-lg ring-2 ring-[#0d0722] transition-colors cursor-pointer group"
                    title="Unverified - Click to connect social accounts"
                    aria-label="Connect social accounts for verification"
                  >
                    <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 group-hover:scale-110 transition-transform" />
                  </button>
                )}
              </div>

              {/* Identity Details */}
              <div className="space-y-2 min-w-0 flex-1 w-full">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <h2 className="text-lg sm:text-xl md:text-2xl font-medium text-white tracking-tight truncate">
                      {displayName || 'Name not set'}
                    </h2>

                    {isVerified ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 shadow-sm backdrop-blur-sm">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Verified Creator</span>
                      </span>
                    ) : isPending ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/20 border border-amber-500/40 text-amber-300 shadow-sm backdrop-blur-sm">
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        <span>Verification Pending</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/10 border border-white/20 text-neutral-300 shadow-sm backdrop-blur-sm">
                        <AlertCircle className="w-3.5 h-3.5 text-neutral-400" />
                        <span>Unverified</span>
                      </span>
                    )}
                  </div>

                  {/* Edit Profile Navigation */}
                  <Link
                    href="/influencer/profile"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-medium text-white transition-all shrink-0"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-[#f0449b]" />
                    <span>Edit Profile</span>
                  </Link>
                </div>

                {/* Username */}
                <div className="text-xs sm:text-sm font-medium">
                  {displayUsername ? (
                    <span className="text-neutral-300">@{displayUsername}</span>
                  ) : (
                    <Link
                      href="/influencer/profile"
                      className="text-amber-300/90 hover:text-amber-200 underline underline-offset-2 text-xs"
                    >
                      Add @username in Profile
                    </Link>
                  )}
                </div>

                {/* Niches + Location + Social Status */}
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-xs">
                  {creatorNiches.length > 0 ? (
                    creatorNiches.map((n, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/10 text-neutral-200 font-medium text-[11px] backdrop-blur-sm"
                      >
                        <Tag className="w-2.5 h-2.5 text-[#be32ff]" />
                        <span>{n}</span>
                      </span>
                    ))
                  ) : (
                    <Link
                      href="/influencer/profile"
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/5 border border-dashed border-white/20 text-neutral-400 hover:text-white text-[11px]"
                    >
                      <Tag className="w-2.5 h-2.5" />
                      <span>No niches added</span>
                    </Link>
                  )}

                  {displayLocation ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-neutral-300 font-medium text-xs">
                      <MapPin className="w-3 h-3 text-[#f0449b]" />
                      <span>{displayLocation}</span>
                    </span>
                  ) : (
                    <Link
                      href="/influencer/profile"
                      className="inline-flex items-center gap-1 text-neutral-400 hover:text-white text-xs ml-0.5"
                    >
                      <MapPin className="w-3 h-3 text-neutral-500" />
                      <span>Location not set</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowSocialModal(true)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-[11px] font-medium text-purple-200 transition-colors cursor-pointer ml-1"
                    title="Manage connected social accounts"
                  >
                    <Sparkles className="w-3 h-3 text-[#f0449b]" />
                    <span>
                      {connectedPlatformsList.length > 0
                        ? `${connectedPlatformsList.map((p) => p.label).join(', ')} Connected`
                        : 'Connect Social'}
                    </span>
                  </button>
                </div>

                {/* Inline Profile Completion Progress */}
                <div className="pt-3 w-full max-w-xl space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-neutral-400">
                      Profile Completion{' '}
                      {missingProfileFields.length > 0 && (
                        <span className="text-neutral-500">
                          &bull; Missing: {missingProfileFields.slice(0, 2).join(', ')}
                          {missingProfileFields.length > 2 ? ` +${missingProfileFields.length - 2}` : ''}
                        </span>
                      )}
                    </span>
                    <span className="font-semibold text-white tabular-nums transition-all duration-500 animate-pulse">{completionPercent}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-200/80 dark:bg-white/10 overflow-hidden relative">
                    <div
                      className="relative h-full rounded-full bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] transition-all duration-1000 ease-out shadow-[0_0_12px_rgba(240,68,155,0.55)] overflow-hidden"
                      style={{ width: `${completionPercent}%` }}
                    >
                      <span
                        aria-hidden="true"
                        className="profile-progress-shimmer absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/55 to-transparent"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Bottom Row: 4 Dynamic Statistics Cards */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 pt-2 min-w-0 w-full">
          {loading ? (
            [1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl sm:rounded-2xl bg-[#140e2b]/80 border border-white/10 flex items-center gap-3 min-w-0"
              >
                <div className="w-11 h-11 rounded-xl bg-white/10 animate-pulse shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-6 w-16 rounded bg-white/10 animate-pulse" />
                  <div className="h-3 w-28 rounded bg-white/5 animate-pulse" />
                </div>
              </div>
            ))
          ) : (
            <>
              {/* Card 1: Active Collaborations */}
              <Link
                href="/influencer/collaborations"
                className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-[#140e2b]/80 backdrop-blur-md border border-white/10 hover:border-purple-500/40 transition-all flex items-center gap-3 shadow-lg min-w-0 group"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-purple-50 dark:bg-[#26133d] border border-purple-200 dark:border-[#be32ff]/30 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
                  <Megaphone className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600 dark:text-[#d87aff]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xl sm:text-2xl font-medium text-white leading-none tracking-tight truncate">
                    {activeCollaborationsCount}
                  </div>
                  <p className="text-[11px] text-neutral-300 font-medium mt-1 truncate">Active Collaborations</p>
                  <p className="text-[10px] text-neutral-500 truncate">
                    {activeCollaborationsCount > 0 ? 'Ongoing brand campaigns' : 'No active deals yet'}
                  </p>
                </div>
              </Link>

              {/* Card 2: Collaboration Requests */}
              <Link
                href="/influencer/opportunities"
                className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-[#140e2b]/80 backdrop-blur-md border border-white/10 hover:border-purple-500/40 transition-all flex items-center gap-3 shadow-lg min-w-0 group"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-purple-50 dark:bg-[#26133d] border border-purple-200 dark:border-[#be32ff]/30 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
                  <Layers className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600 dark:text-[#d87aff]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xl sm:text-2xl font-medium text-white leading-none tracking-tight truncate">
                    {collaborationRequestsCount}
                  </div>
                  <p className="text-[11px] text-neutral-300 font-medium mt-1 truncate">Collaboration Requests</p>
                  <p className="text-[10px] text-neutral-500 truncate">
                    {collaborationRequestsCount > 0 ? 'Pending pitches & invites' : 'No pending requests'}
                  </p>
                </div>
              </Link>

              {/* Card 3: Total Earnings (INR formatted, exact backend amount) */}
              <Link
                href="/influencer/earnings"
                className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-[#140e2b]/80 backdrop-blur-md border border-white/10 hover:border-amber-500/40 transition-all flex items-center gap-3 shadow-lg min-w-0 group"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-amber-50 dark:bg-[#361f18] border border-amber-200 dark:border-[#f59e0b]/30 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
                  <Wallet className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 dark:text-[#fbbf24]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xl sm:text-2xl font-medium text-white leading-none tracking-tight truncate">
                    {formatINR(totalEarningsAmount)}
                  </div>
                  <p className="text-[11px] text-neutral-300 font-medium mt-1 truncate">Total Earnings</p>
                  <p className="text-[10px] text-neutral-500 truncate">
                    {pendingPayoutAmount > 0
                      ? `${formatINR(pendingPayoutAmount)} pending payout`
                      : completedDealsCount > 0
                      ? `From ${completedDealsCount} completed deal${completedDealsCount === 1 ? '' : 's'}`
                      : 'No payouts credited yet'}
                  </p>
                </div>
              </Link>

              {/* Card 4: Profile Score (Calculated dynamically from saved profile fields) */}
              <Link
                href="/influencer/profile"
                className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-[#140e2b]/80 backdrop-blur-md border border-white/10 hover:border-cyan-500/40 transition-all flex items-center gap-3 shadow-lg min-w-0 group"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-cyan-50 dark:bg-[#0f2838] border border-cyan-200 dark:border-[#06b6d4]/30 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
                  <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-600 dark:text-[#22d3ee]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xl sm:text-2xl font-medium text-white leading-none tracking-tight truncate">
                    {completionPercent}%
                  </div>
                  <p className="text-[11px] text-neutral-300 font-medium mt-1 truncate">Profile Score</p>
                  <p className="text-[10px] text-neutral-500 truncate">
                    {completionPercent === 100
                      ? 'Complete & verified'
                      : `${missingProfileFields.length} item${missingProfileFields.length === 1 ? '' : 's'} to complete`}
                  </p>
                </div>
              </Link>
            </>
          )}
        </div>
      </section>

      {/* ========================================================
          2. RECOMMENDED BUSINESSES & OPPORTUNITIES
         ======================================================== */}
      <section className="space-y-4 sm:space-y-5 pt-2 sm:pt-4 min-w-0 w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-0.5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-base sm:text-lg font-medium text-white tracking-tight flex items-center gap-2">
                <Store className="w-5 h-5 text-[#f0449b]" />
                Recommended Businesses &amp; Opportunities
              </h2>
              <button
                type="button"
                onClick={handleRefreshBusinesses}
                disabled={refreshingBusinesses}
                title="Refresh recommended businesses"
                aria-label="Refresh recommended businesses"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.04] hover:bg-white/10 border border-white/10 text-[11px] font-medium text-neutral-300 hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${refreshingBusinesses ? 'animate-spin text-[#be32ff]' : ''}`} />
                <span>{refreshingBusinesses ? 'Refreshing...' : 'Refresh'}</span>
              </button>
              {businessRefreshFeedback && (
                <span
                  className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                    businessRefreshFeedback.type === 'success'
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {businessRefreshFeedback.text}
                </span>
              )}
            </div>
            <p className="text-xs text-neutral-400">
              Commercial collaboration briefs from local boutiques, cafes, fitness clubs, and growing brands.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto shrink-0">
            <div className="relative">
              <MapPin className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                placeholder="Filter location..."
                aria-label="Filter businesses by location"
                className="h-8 w-36 sm:w-40 rounded-full bg-[#0e0f19] border border-white/10 pl-7 pr-3 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#be32ff]"
              />
            </div>
            <Link
              href="/influencer/opportunities"
              className="text-xs text-[#be32ff] hover:text-[#d87aff] font-medium flex items-center gap-1.5 transition-colors shrink-0"
            >
              <span>Explore All Businesses</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="w-full max-w-full overflow-x-auto overscroll-x-contain touch-pan-x custom-scrollbar py-1 pb-2 flex items-center gap-2 text-xs min-w-0">
          {SMB_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap text-xs font-medium shrink-0 ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] text-white shadow-md shadow-pink-500/20'
                  : 'bg-[#0e0f19] text-neutral-400 hover:text-white border border-white/5 hover:border-white/15'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Opportunities Content: Loading | Error | Empty | Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 min-w-0 w-full">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-[#0d0e17] border border-white/10 p-3.5 space-y-3"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-white/10 animate-pulse shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 w-32 rounded bg-white/10 animate-pulse" />
                    <div className="h-2.5 w-20 rounded bg-white/5 animate-pulse" />
                  </div>
                </div>
                <div className="h-28 rounded-xl bg-white/5 animate-pulse" />
                <div className="space-y-1.5">
                  <div className="h-3.5 w-3/4 rounded bg-white/10 animate-pulse" />
                  <div className="h-3 w-1/3 rounded bg-white/5 animate-pulse" />
                </div>
                <div className="h-8 rounded-full bg-white/10 animate-pulse" />
              </div>
            ))}
          </div>
        ) : opportunitiesError ? (
          <div className="py-10 px-4 text-center space-y-3 rounded-2xl bg-[#0c0d15] border border-rose-500/20">
            <AlertCircle className="w-9 h-9 text-rose-400 mx-auto" />
            <div className="space-y-1">
              <p className="text-xs font-medium text-white">{opportunitiesError}</p>
              <p className="text-[11px] text-neutral-400">
                Please check your connection or retry fetching business recommendations.
              </p>
            </div>
            <button
              type="button"
              onClick={() => loadDashboardData(true)}
              className="px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-medium text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        ) : filteredOpportunities.length === 0 ? (
          <div className="py-12 px-4 text-center space-y-2.5 rounded-2xl bg-[#0c0d15] border border-white/10">
            <Store className="w-10 h-10 text-neutral-600 mx-auto" />
            <p className="text-xs font-medium text-white">
              {opportunities.length === 0
                ? 'No business opportunities available right now'
                : 'No opportunities found for this filter'}
            </p>
            <p className="text-[11px] text-neutral-400">
              {opportunities.length === 0
                ? 'Check back soon or browse the Opportunities marketplace.'
                : 'Switch categories or clear your search filter to see available businesses.'}
            </p>
            {(selectedCategory !== 'All' || searchQuery.trim()) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="mt-1 px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-medium text-white cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 min-w-0 w-full">
            {filteredOpportunities.map((opp) => {
              const isFav = Boolean(favorites[opp.id]);
              return (
                <div
                  key={opp.id}
                  className="rounded-2xl bg-[#0d0e17] border border-white/10 hover:border-purple-500/40 transition-all p-3.5 flex flex-col justify-between group shadow-lg min-w-0 w-full overflow-hidden"
                >
                  <div className="space-y-2.5 min-w-0">
                    {/* Business Header + Save Button */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#be32ff]/25 to-[#f0449b]/25 border border-white/10 shrink-0 overflow-hidden flex items-center justify-center">
                          {opp.business_logo && !failedLogoIds[opp.id] ? (
                            <img
                              src={opp.business_logo}
                              alt={opp.business_name}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover"
                              onError={() => setFailedLogoIds((prev) => ({ ...prev, [opp.id]: true }))}
                            />
                          ) : (
                            <Store className="w-4 h-4 text-[#f0449b]" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-medium text-white truncate block">{opp.business_name}</span>
                          <span className="text-[10px] text-neutral-400 truncate block">{opp.category}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(opp.id)}
                        aria-label={isFav ? `Remove ${opp.business_name} from saved` : `Save ${opp.business_name}`}
                        aria-pressed={isFav}
                        className="p-1.5 rounded-full text-slate-400 dark:text-neutral-400 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer shrink-0"
                        title={isFav ? 'Saved' : 'Save business'}
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 !text-rose-500 !stroke-rose-500' : ''}`} />
                      </button>
                    </div>

                    {/* Visual Showcase Preview + Location & Collaboration Type */}
                    <div className="h-32 md:h-28 rounded-xl overflow-hidden bg-gradient-to-br from-[#191230] via-[#120d22] to-[#0b0d17] relative border border-white/5 w-full min-w-0 flex items-center justify-center">
                      {(opp.cover_image || opp.business_logo) && !failedCoverIds[opp.id] ? (
                        <img
                          src={opp.cover_image || opp.business_logo}
                          alt={opp.campaign_title}
                          loading="lazy"
                          decoding="async"
                          className={`group-hover:scale-105 transition-transform duration-300 ${
                            opp.cover_image
                              ? 'w-full h-full object-cover object-center'
                              : 'max-h-20 max-w-[70%] object-contain'
                          }`}
                          onError={() => setFailedCoverIds((prev) => ({ ...prev, [opp.id]: true }))}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Store className="w-8 h-8 text-purple-400/30" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />

                      <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-sm text-[10px] font-medium text-emerald-300 border border-emerald-500/30">
                        {opp.collaboration_type}
                      </span>

                      <span className="absolute bottom-2 left-2 max-w-[88%] px-2 py-0.5 rounded-full bg-black/75 backdrop-blur-sm text-[10px] font-medium text-white border border-white/10 flex items-center gap-1 truncate">
                        <MapPin className="w-2.5 h-2.5 text-[#f0449b] shrink-0" />
                        <span className="truncate">{opp.location}</span>
                      </span>
                    </div>

                    {/* Campaign Title & Budget */}
                    <div className="space-y-1 min-w-0">
                      <h3 className="text-xs font-medium text-white group-hover:text-purple-300 transition-colors line-clamp-1">
                        {opp.campaign_title}
                      </h3>
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-medium text-emerald-400 truncate">{opp.compensation_range}</span>
                        {opp.duration && (
                          <span className="text-[10px] text-neutral-400 shrink-0">{opp.duration}</span>
                        )}
                      </div>
                    </div>

                    {/* Deliverables */}
                    <div className="text-[10px] text-neutral-400 space-y-0.5">
                      {opp.deliverables.slice(0, 2).map((deliv, idx) => (
                        <div key={idx} className="truncate text-neutral-300 flex items-center gap-1.5">
                          <span className="w-1 h-1 rounded-full bg-[#be32ff] shrink-0" />
                          <span className="truncate">{deliv}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="pt-2.5 mt-2.5 border-t border-white/5 flex items-center gap-2">
                    {opp.is_applied ? (
                      <Link
                        href="/influencer/collaborations"
                        className="w-full h-8 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-medium text-xs flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Applied ({formatCollabStatusLabel(opp.application_status)})</span>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleOpenPitch(opp)}
                        className="w-full h-8 rounded-full bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] hover:opacity-95 text-white font-medium text-xs shadow-md shadow-purple-500/20 flex items-center justify-center gap-1.5 transition-all cursor-pointer hover:scale-[1.01]"
                      >
                        <span>Collaborate Now</span>
                        <ArrowRight className="w-3 h-3 stroke-[2]" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ========================================================
          3. MIDDLE SECTION: MY COLLABORATIONS & PERFORMANCE OVERVIEW
         ======================================================== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-w-0">
        {/* Left Column (7 cols): Active Business Collaborations */}
        <div className="lg:col-span-7 space-y-3 min-w-0">
          <div className="rounded-2xl bg-[#0e0f19] border border-white/10 p-4 sm:p-5 space-y-3.5 shadow-lg min-w-0 h-full flex flex-col justify-between">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm sm:text-base font-medium text-white tracking-tight flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-[#be32ff]" />
                    My Business Collaborations
                  </h2>
                  <p className="text-[11px] text-neutral-400">Active contracts &amp; deliverable milestones</p>
                </div>
                <Link
                  href="/influencer/collaborations"
                  className="text-xs text-[#be32ff] hover:text-[#d87aff] font-medium flex items-center gap-1 shrink-0"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              {loading ? (
                <div className="space-y-2.5">
                  {[1, 2, 3].map((idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/10 animate-pulse shrink-0" />
                      <div className="flex-1 space-y-1.5">
                        <div className="h-3.5 w-48 rounded bg-white/10 animate-pulse" />
                        <div className="h-2.5 w-32 rounded bg-white/5 animate-pulse" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : activeCollaborations.length === 0 ? (
                <div className="py-8 px-4 text-center space-y-2.5 rounded-xl bg-white/[0.02] border border-dashed border-white/10">
                  <Briefcase className="w-8 h-8 text-neutral-600 mx-auto" />
                  <p className="text-xs font-medium text-white">No active collaborations yet</p>
                  <p className="text-[11px] text-neutral-400 max-w-sm mx-auto">
                    Explore open campaigns from verified businesses and send pitches to begin collaborating.
                  </p>
                  <Link
                    href="/influencer/opportunities"
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium text-white transition-colors mt-1"
                  >
                    <span>Browse Opportunities</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {activeCollaborations.slice(0, 4).map((deal) => (
                    <div
                      key={deal.id}
                      className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between gap-2.5 hover:bg-white/[0.04] transition-colors min-w-0"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div className="w-8 h-8 rounded-lg bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-xs font-medium text-white shrink-0 overflow-hidden">
                          {deal.business_logo ? (
                            <img
                              src={resolveAssetUrl(deal.business_logo)}
                              alt={deal.business_name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            (deal.business_name || 'B').charAt(0).toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs font-medium text-white truncate">
                            {deal.business_name} &ndash; {deal.title}
                          </h4>
                          <span className="text-[10px] text-emerald-400 font-normal block truncate">
                            {formatCollabStatusLabel(deal.status)} &bull; {deal.budget > 0 ? formatINR(deal.budget) : deal.budget_display || 'Barter'}
                            {deal.deadline ? ` • Due ${formatRelativeTime(deal.deadline)}` : ''}
                          </span>
                        </div>
                      </div>
                      <Link
                        href={`/influencer/collaborations`}
                        className="h-7 px-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-medium text-neutral-200 hover:text-white flex items-center gap-1 transition-colors shrink-0"
                      >
                        <span>Details</span>
                        <ChevronRight className="w-3 h-3" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Performance Overview (Real Backend Metrics) */}
        <div className="lg:col-span-5 space-y-3 min-w-0">
          <div className="rounded-2xl bg-[#0e0f19] border border-white/10 p-4 sm:p-5 space-y-3.5 shadow-xl min-w-0 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-medium text-white tracking-tight flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-[#f0449b] shrink-0">
                    <TrendingUp className="w-3.5 h-3.5" />
                  </span>
                  <span>Performance Overview</span>
                </h2>
                <p className="text-[11px] text-neutral-400 mt-0.5">Audience reach &amp; collaboration metrics</p>
              </div>

              <Link
                href="/influencer/analytics"
                className="text-xs text-[#be32ff] hover:text-[#d87aff] font-medium flex items-center gap-1 shrink-0"
              >
                <span>Analytics</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 gap-2.5">
                {[1, 2, 3, 4].map((idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-white/[0.02] border border-white/5 space-y-2">
                    <div className="h-2.5 w-20 rounded bg-white/10 animate-pulse" />
                    <div className="h-5 w-14 rounded bg-white/10 animate-pulse" />
                    <div className="h-2 w-24 rounded bg-white/5 animate-pulse" />
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-emerald-500/30 space-y-0.5 min-w-0 transition-all">
                    <span className="text-[10px] text-neutral-400 font-medium truncate block">Total Reach</span>
                    <p className="text-base sm:text-lg font-semibold text-white truncate">
                      {formatCompactNumber(perfMetrics?.total_reach ?? profile?.follower_count ?? 0)}
                    </p>
                    <span className="text-[9px] text-neutral-400 block truncate">
                      {(perfMetrics?.total_reach ?? profile?.follower_count ?? 0) > 0 ? 'Audience size' : 'No reach synced yet'}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-pink-500/30 space-y-0.5 min-w-0 transition-all">
                    <span className="text-[10px] text-neutral-400 font-medium truncate block">Avg. Engagement</span>
                    <p className="text-base sm:text-lg font-semibold text-[#f0449b] truncate">
                      {Number(perfMetrics?.engagement_rate ?? profile?.engagement_rate ?? 0).toFixed(1)}%
                    </p>
                    <span className="text-[9px] text-neutral-400 block truncate">Saved engagement rate</span>
                  </div>

                  <div className="p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-purple-500/30 space-y-0.5 min-w-0 transition-all">
                    <span className="text-[10px] text-neutral-400 font-medium truncate block">Completed Deals</span>
                    <p className="text-base sm:text-lg font-semibold text-white truncate">
                      {perfMetrics?.completed_collaborations ?? completedDealsCount}
                    </p>
                    <span className="text-[9px] text-neutral-400 block truncate">Delivered campaigns</span>
                  </div>

                  <div className="p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-purple-500/30 space-y-0.5 min-w-0 transition-all">
                    <span className="text-[10px] text-neutral-400 font-medium truncate block">Acceptance Rate</span>
                    <p className="text-base sm:text-lg font-semibold text-[#be32ff] truncate">
                      {Number(perfMetrics?.acceptance_rate ?? 0).toFixed(1)}%
                    </p>
                    <span className="text-[9px] text-neutral-400 block truncate">
                      {perfMetrics?.active_collaborations ?? activeCollaborationsCount} active right now
                    </span>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-white/5 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] text-neutral-400 font-medium">
                    <span>Verification &amp; Profile Readiness</span>
                    <span className="text-white">{completionPercent}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-black/40 border border-white/5 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#be32ff] via-[#d946ef] to-[#f0449b] transition-all duration-500"
                      style={{ width: `${completionPercent}%` }}
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ========================================================
          4. RECENT ACTIVITY & QUICK ACTIONS
         ======================================================== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-w-0">
        {/* Left Column (7 cols): Recent Activity Feed (Real Data Only) */}
        <div className="lg:col-span-7 min-w-0">
          <div className="rounded-2xl bg-[#0e0f19] border border-white/10 p-4 sm:p-5 space-y-3.5 shadow-lg min-w-0 h-full">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-medium text-white tracking-tight flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#fc9a5d]" />
                Recent Activity
              </h2>
              {recentActivities.length > 0 && (
                <span className="text-[11px] text-neutral-400">
                  {recentActivities.length} update{recentActivities.length === 1 ? '' : 's'}
                </span>
              )}
            </div>

            {loading ? (
              <div className="space-y-2.5">
                {[1, 2, 3].map((idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg bg-white/10 animate-pulse shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3 w-44 rounded bg-white/10 animate-pulse" />
                      <div className="h-2.5 w-60 rounded bg-white/5 animate-pulse" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recentActivities.length === 0 ? (
              <div className="py-8 px-4 text-center space-y-2 rounded-xl bg-white/[0.02] border border-dashed border-white/10">
                <Clock className="w-8 h-8 text-neutral-600 mx-auto" />
                <p className="text-xs font-medium text-white">No recent activity yet</p>
                <p className="text-[11px] text-neutral-400 max-w-sm mx-auto">
                  Profile updates, collaboration status changes, notifications, and portfolio additions will show up here.
                </p>
              </div>
            ) : (
              <div className="space-y-2 text-xs">
                {recentActivities.map((item) => {
                  const rowContent = (
                    <div className="flex items-start justify-between gap-3 p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 transition-colors min-w-0">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                          {item.type === 'profile' ? (
                            <Edit3 className="w-3.5 h-3.5 text-[#22d3ee]" />
                          ) : item.type === 'notification' ? (
                            <Bell className="w-3.5 h-3.5 text-[#f0449b]" />
                          ) : item.type === 'content' ? (
                            <FileText className="w-3.5 h-3.5 text-emerald-400" />
                          ) : item.type === 'social' ? (
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Briefcase className="w-3.5 h-3.5 text-[#be32ff]" />
                          )}
                        </div>
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-xs font-medium text-white truncate">{item.title}</p>
                          <p className="text-[11px] text-neutral-400 line-clamp-1">{item.description}</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-neutral-500 shrink-0 pt-0.5">
                        {formatRelativeTime(item.timestamp)}
                      </span>
                    </div>
                  );

                  return item.href ? (
                    <Link key={item.id} href={item.href} className="block">
                      {rowContent}
                    </Link>
                  ) : (
                    <div key={item.id}>{rowContent}</div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (5 cols): Quick Actions */}
        <div className="lg:col-span-5 min-w-0">
          <div className="rounded-2xl bg-[#0e0f19] border border-white/10 p-4 sm:p-5 space-y-3.5 shadow-lg min-w-0 h-full">
            <h2 className="text-sm sm:text-base font-medium text-white tracking-tight">
              Quick Actions
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Link
                href="/influencer/opportunities"
                className="p-3 rounded-xl bg-[#11121d] hover:bg-white/[0.05] border border-white/10 text-xs font-medium text-white flex items-center gap-2 transition-all group min-w-0"
              >
                <Send className="w-3.5 h-3.5 text-[#f0449b] group-hover:scale-110 transition-transform shrink-0" />
                <span className="truncate">Explore Businesses</span>
              </Link>

              <Link
                href="/influencer/chats"
                className="p-3 rounded-xl bg-[#11121d] hover:bg-white/[0.05] border border-white/10 text-xs font-medium text-white flex items-center justify-between transition-all group min-w-0"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <MessageSquare className="w-3.5 h-3.5 text-[#be32ff] group-hover:scale-110 transition-transform shrink-0" />
                  <span className="truncate">Open Chats</span>
                </div>
                {unreadChatCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-[#f0449b] text-white shrink-0">
                    {unreadChatCount}
                  </span>
                )}
              </Link>

              <Link
                href="/influencer/portfolio"
                className="p-3 rounded-xl bg-[#11121d] hover:bg-white/[0.05] border border-white/10 text-xs font-medium text-white flex items-center gap-2 transition-all group min-w-0"
              >
                <FolderGit2 className="w-3.5 h-3.5 text-emerald-400 group-hover:scale-110 transition-transform shrink-0" />
                <span className="truncate">Update Portfolio</span>
              </Link>

              <Link
                href="/influencer/ai-studio"
                className="p-3 rounded-xl bg-gradient-to-r from-[#be32ff]/20 to-[#f0449b]/20 hover:from-[#be32ff]/30 hover:to-[#f0449b]/30 border border-[#be32ff]/40 text-xs font-medium text-purple-900 dark:text-white flex items-center gap-2 transition-all group min-w-0"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#be32ff] dark:text-[#fc9a5d] group-hover:rotate-12 transition-transform shrink-0" />
                <span className="truncate">Create with AI</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          5. MODAL: BANNER UPLOAD & PRESETS
         ======================================================== */}
      <Dialog open={showBannerModal} onOpenChange={() => setShowBannerModal(false)}>
        <DialogContent data-lenis-prevent className="sm:max-w-lg max-h-[90vh] overflow-y-auto overscroll-contain custom-scrollbar bg-[#0e0f19] border border-white/15 text-white rounded-2xl p-6 shadow-2xl">
          <DialogHeader className="space-y-1">
            <DialogTitle className="text-base sm:text-lg font-medium flex items-center gap-2">
              <Camera className="w-5 h-5 text-[#f0449b]" />
              Customize Creator Cover Banner
            </DialogTitle>
            <DialogDescription className="text-xs text-neutral-400">
              Upload a wide banner image from your device or choose from curated creator presets.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 pt-3">
            {bannerError && (
              <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{bannerError}</span>
              </div>
            )}

            <div>
              <label className="text-xs font-medium text-neutral-300 block mb-2">
                Upload from Your Computer or Phone
              </label>
              <button
                type="button"
                onClick={() => bannerFileInputRef.current?.click()}
                disabled={uploadingBanner}
                className="w-full py-6 rounded-2xl border-2 border-dashed border-white/20 hover:border-purple-500/50 bg-white/[0.02] hover:bg-white/[0.04] transition-all flex flex-col items-center justify-center gap-2 cursor-pointer group disabled:opacity-50"
              >
                <div className="w-10 h-10 rounded-full bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-[#be32ff] group-hover:scale-110 transition-transform">
                  <Upload className="w-5 h-5" />
                </div>
                <div className="text-center">
                  <p className="text-xs font-medium text-white group-hover:text-purple-300 transition-colors">
                    {uploadingBanner ? 'Uploading banner...' : 'Click to select an image file'}
                  </p>
                  <p className="text-[10px] text-neutral-400 mt-0.5">PNG, JPG, or WebP (Max 5 MB)</p>
                </div>
              </button>
            </div>

            <div>
              <label className="text-xs font-medium text-neutral-300 block mb-2">
                Or Select a Curated Creator Preset
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {BANNER_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPresetBanner(preset.url)}
                    className="relative h-18 rounded-xl overflow-hidden border border-white/10 hover:border-[#be32ff] group cursor-pointer text-left transition-all"
                  >
                    <img
                      src={preset.url}
                      alt={preset.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-2">
                      <span className="text-[10px] font-medium text-white truncate">{preset.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-white/10 flex items-center justify-between">
              <button
                type="button"
                onClick={handleResetBanner}
                className="text-xs text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                Reset to Default
              </button>
              <button
                type="button"
                onClick={() => setShowBannerModal(false)}
                className="h-8 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ========================================================
          6. MODALS: SOCIAL CONNECTION & PROPOSAL
         ======================================================== */}
      <InfluencerSocialConnectionModal
        isOpen={showSocialModal}
        onClose={() => setShowSocialModal(false)}
        userId={userId}
        onRefreshProfile={() => loadDashboardData(true)}
      />

      {selectedOpp && (
        <Dialog open={showPitchModal} onOpenChange={() => setShowPitchModal(false)}>
          <DialogContent data-lenis-prevent className="sm:max-w-md max-h-[90vh] overflow-y-auto overscroll-contain custom-scrollbar bg-white dark:bg-[#0e0f19] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white rounded-2xl p-5 sm:p-6">
            <DialogHeader className="space-y-1">
              <DialogTitle className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#f0449b] shrink-0" />
                <span>Collaborate with {selectedOpp.business_name}</span>
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-600 dark:text-neutral-400">
                {selectedOpp.campaign_title} &bull; Expected: {selectedOpp.compensation_range}
              </DialogDescription>
            </DialogHeader>

            {pitchSuccess ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-500/15 dark:bg-emerald-500/20 border border-emerald-500/40 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
                  <Check className="w-6 h-6 stroke-[3]" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Proposal Submitted!</h3>
                <p className="text-xs text-slate-600 dark:text-neutral-400">
                  Sent to {selectedOpp.business_name}. Chat unlocks automatically as soon as they approve!
                </p>
              </div>
            ) : (
              <div className="space-y-4 pt-2">
                {pitchError && (
                  <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{pitchError}</span>
                  </div>
                )}

                <div>
                  <label className="text-xs font-medium text-slate-700 dark:text-neutral-300 block mb-1.5">
                    Your Proposed Compensation (₹ INR)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={proposedBudget}
                    onKeyDown={(e) => {
                      if (
                        !/^[0-9]$/.test(e.key) &&
                        !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End'].includes(e.key) &&
                        !e.ctrlKey && !e.metaKey
                      ) {
                        e.preventDefault();
                      }
                    }}
                    onChange={(e) => {
                      const clean = e.target.value.replace(/[^0-9]/g, '');
                      setProposedBudget(clean ? Number(clean) : '');
                    }}
                    className="w-full h-10 px-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#be32ff]"
                    placeholder="Enter amount in ₹ (numbers only)"
                  />
                  <span className="text-[11px] text-slate-500 dark:text-neutral-400 mt-1 block">
                    Recommended range: {selectedOpp.compensation_range}
                  </span>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-700 dark:text-neutral-300 block mb-1.5">
                    Your Creative Concept &amp; Pitch
                  </label>
                  <textarea
                    rows={4}
                    value={pitchMessage}
                    onChange={(e) => setPitchMessage(e.target.value)}
                    className="w-full p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#be32ff] resize-none"
                    placeholder="Describe your shooting concept, hook idea, and why your audience is the perfect match..."
                  />
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 text-xs space-y-1.5">
                  <span className="text-slate-700 dark:text-neutral-300 font-medium block">Required Deliverables:</span>
                  {selectedOpp.deliverables.map((deliv, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-slate-800 dark:text-neutral-200">
                      <Check className="w-3.5 h-3.5 text-[#be32ff] shrink-0" />
                      <span>{deliv}</span>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleSubmitPitch}
                  disabled={submittingPitch || !pitchMessage.trim()}
                  className="w-full h-10 rounded-full bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] hover:opacity-95 disabled:opacity-40 !text-white font-semibold text-xs shadow-lg shadow-purple-500/20 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5 !text-white shrink-0" />
                  <span>{submittingPitch ? 'Sending Proposal...' : 'Send Proposal & Message Business'}</span>
                </button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
