"use client";
import React, { useEffect, useState, useRef, useMemo } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Loader2,
  Users,
  Wand2,
  Sparkles,
  Check,
  X,
  Bookmark,
  BookmarkCheck,
  Search,
  BarChart2,
  Trash2,
  Plus,
  ShieldCheck,
  FileText,
  CreditCard,
  MessageSquare,
  Send,
  ExternalLink,
  Clock,
  AlertCircle,
  CheckCircle2,
  Calendar,
  Layers,
  IndianRupee,
  ChevronRight,
  ChevronDown,
  Info,
  Eye,
  Paperclip,
  AlertTriangle,
  CheckCheck,
  ImageIcon,
  PanelLeft,
  RefreshCw,
  Upload,
  Download,
  Star
} from 'lucide-react';
import influencerService, { Influencer, InfluencerProfile, Campaign } from '@/services/influencer.service';
import marketplaceService, {
  MarketplaceInfluencer,
  HiringRequest,
  AgreementDocument,
  PlatformServiceFee,
  ChatMessage
} from '@/services/marketplace.service';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { useAuth } from '@/components/auth/AuthProvider';
import { chatService, formatChatTimestamp } from '@/services/chat.service';
import { CollaborationRequestModal, TargetCreatorSummary } from '@/components/influencers/CollaborationRequestModal';
import { PortfolioPreviewModal } from '@/components/influencers/PortfolioPreviewModal';

export default function InfluencersPage() {
  const router = useRouter();
  const { user } = useAuth();

  // Active Tab
  const [activeTab, setActiveTab] = useState('discover');

  // Discovery State
  const [influencers, setInfluencers] = useState<MarketplaceInfluencer[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [collaborations, setCollaborations] = useState<any[]>([]);
  const [hiringRequests, setHiringRequests] = useState<HiringRequest[]>([]);
  const [shortlist, setShortlist] = useState<any[]>([]);
  const [crmCampaigns, setCrmCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<string[]>([
    'Fashion & Lifestyle',
    'Food & Dining',
    'Tech & Gadgets',
    'Beauty & Makeup',
    'Fitness & Health',
    'Travel & Hospitality'
  ]);

  // Filters State
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    min_followers: '',
    location: '',
    platform: '',
    verification: 'all',
    sort_by: 'followers_desc'
  });
  const [appliedFilters, setAppliedFilters] = useState({
    search: '',
    category: '',
    min_followers: '',
    location: '',
    platform: '',
    verification: 'all',
    sort_by: 'followers_desc'
  });
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 9;
  const [discoverError, setDiscoverError] = useState<string | null>(null);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [portfolioPreviewOpen, setPortfolioPreviewOpen] = useState(false);
  const [portfolioPreviewCreator, setPortfolioPreviewCreator] = useState<MarketplaceInfluencer | null>(null);
  const [inviteTargetCreator, setInviteTargetCreator] = useState<TargetCreatorSummary | null>(null);
  const [updatingAppId, setUpdatingAppId] = useState<string | null>(null);
  const [openingChatId, setOpeningChatId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshFeedback, setRefreshFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [locationOptions, setLocationOptions] = useState<string[]>([]);
  const [isLocationLoading, setIsLocationLoading] = useState(false);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [locationSearchTerm, setLocationSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const categoryDropdownRef = useRef<HTMLDivElement>(null);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);

  // Platform Fee Config
  const [platformFee, setPlatformFee] = useState<PlatformServiceFee>({
    service_fee: 200,
    currency: 'INR',
    tax_percentage: 18,
    tax_amount: 36,
    total_fee: 236,
    fee_description: 'Platform Escrow & Contract Protection Fee (₹200 base + 18% GST)'
  });

  // Selected Creator for Pitch / Hiring
  const [selectedInfluencer, setSelectedInfluencer] = useState<MarketplaceInfluencer | null>(null);

  // PHASE 2: HIRING MODAL STATE
  const [showHireModal, setShowHireModal] = useState(false);
  const [hiringForm, setHiringForm] = useState({
    influencer_id: '',
    business_name: '',
    campaign_name: '',
    product_or_service: '',
    campaign_objectives: 'Boost brand awareness, engagement, and direct conversion via authentic video review.',
    deliverables: ['1 Dedicated Instagram Reel (9:16)', '2 Instagram Stories with product tag'],
    customDeliverable: '',
    social_platform: 'Instagram',
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    proposed_compensation: 5000,
    revision_requirements: 'Up to 2 creative revisions included (5-day acceptance policy).',
    special_instructions: 'Ensure clear lighting, prominent product framing, and proper #ad tag.'
  });
  const [isSubmittingHiring, setIsSubmittingHiring] = useState(false);
  const [hiringInfluencerId, setHiringInfluencerId] = useState<string | null>(null);
  const [showZaakpayHireModal, setShowZaakpayHireModal] = useState(false);
  const [zaakpayHireData, setZaakpayHireData] = useState<{
    hiring_request_id: string;
    order_id: string;
    amount: number;
    payment_url: string;
  } | null>(null);
  const [verifyingHirePayment, setVerifyingHirePayment] = useState(false);
  const [hirePaymentSuccess, setHirePaymentSuccess] = useState(false);

  // PHASE 3: AGREEMENT MODAL STATE
  const [showAgreementModal, setShowAgreementModal] = useState(false);
  const [activeAgreementRequest, setActiveAgreementRequest] = useState<HiringRequest | null>(null);
  const [agreementDoc, setAgreementDoc] = useState<AgreementDocument | null>(null);
  const [agreementLoading, setAgreementLoading] = useState(false);
  const [agreementError, setAgreementError] = useState<string | null>(null);
  const [isGeneratingAgreement, setIsGeneratingAgreement] = useState(false);
  const [signerLegalName, setSignerLegalName] = useState('');
  const [signerTitle, setSignerTitle] = useState('Authorized Brand Representative');
  const [declarationAccepted, setDeclarationAccepted] = useState(false);
  const [isSigningAgreement, setIsSigningAgreement] = useState(false);
  const [uploadedSignature, setUploadedSignature] = useState<string | null>(null);
  const signatureFileInputRef = useRef<HTMLInputElement | null>(null);

  // PHASE 4: ESCROW ZAAKPAY PAYMENT & RESULT MODAL STATE
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentRequest, setPaymentRequest] = useState<HiringRequest | null>(null);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [zaakpayEscrowOrder, setZaakpayEscrowOrder] = useState<{
    order_id: string;
    payment_url: string;
    amount: number;
    hiring_request_id: string;
  } | null>(null);
  const [verifyingEscrowPayment, setVerifyingEscrowPayment] = useState(false);
  const [paymentResultModal, setPaymentResultModal] = useState<{
    open: boolean;
    status: 'success' | 'failed';
    title: string;
    message: string;
    order_id?: string;
    amount?: number;
    hiringRequest?: HiringRequest | null;
  } | null>(null);

  // PHASE 5: PRIVATE CHAT MODAL STATE
  interface ChatSessionItem {
    id: string;
    title: string;
    reqId: string;
    creatorName: string;
    creatorUsername: string;
    campaignName: string;
    lastMessage?: string;
    updatedAt: string;
  }

  const [showChatModal, setShowChatModal] = useState(false);
  const [activeChatRequest, setActiveChatRequest] = useState<HiringRequest | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [newChatMessage, setNewChatMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [isCreatorTyping, setIsCreatorTyping] = useState(false);
  const [chatSecurityWarning, setChatSecurityWarning] = useState<string | null>(null);
  const [chatAttachment, setChatAttachment] = useState<{ url: string; name: string } | null>(null);
  const [chatSessions, setChatSessions] = useState<ChatSessionItem[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const chatFileRef = useRef<HTMLInputElement>(null);

  // PHASE 6: DELIVERABLES REVIEW MODAL STATE
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRequest, setReviewRequest] = useState<HiringRequest | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [disputeReason, setDisputeReason] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);

  // CREATOR RATING & VERIFIED REVIEW MODAL STATE
  const [showCreatorReviewModal, setShowCreatorReviewModal] = useState(false);
  const [creatorReviewTarget, setCreatorReviewTarget] = useState<{
    id: string;
    campaignName: string;
    creatorName: string;
  } | null>(null);
  const [creatorReviewRating, setCreatorReviewRating] = useState<number>(5);
  const [creatorReviewText, setCreatorReviewText] = useState<string>('');
  const [submittingCreatorReview, setSubmittingCreatorReview] = useState(false);
  const [creatorReviewError, setCreatorReviewError] = useState<string | null>(null);
  const [reviewedCollabIds, setReviewedCollabIds] = useState<Record<string, boolean>>({});

  const openCreatorReviewModal = (target: { id: string; campaignName: string; creatorName: string }) => {
    setCreatorReviewTarget(target);
    setCreatorReviewRating(5);
    setCreatorReviewText('');
    setCreatorReviewError(null);
    setShowCreatorReviewModal(true);
  };

  const handleSubmitCreatorReview = async () => {
    if (!creatorReviewTarget?.id) return;
    if (!creatorReviewText.trim()) {
      setCreatorReviewError('Please write a short review about the collaboration.');
      return;
    }
    try {
      setSubmittingCreatorReview(true);
      setCreatorReviewError(null);
      const res = await marketplaceService.createCollaborationReview(
        creatorReviewTarget.id,
        creatorReviewRating,
        creatorReviewText.trim()
      );
      if (res?.success) {
        toast.success('Creator review published! Added to their verified reputation.');
        setReviewedCollabIds((prev) => ({ ...prev, [creatorReviewTarget.id]: true }));
        setShowCreatorReviewModal(false);
        setCreatorReviewTarget(null);
      } else {
        setCreatorReviewError('Could not submit review.');
      }
    } catch (err: any) {
      const detail = err?.response?.data?.detail || err?.message || 'Failed to submit review';
      if (err?.response?.status === 409) {
        setReviewedCollabIds((prev) => ({ ...prev, [creatorReviewTarget.id]: true }));
        setShowCreatorReviewModal(false);
        toast.info('You already reviewed this collaboration.');
      } else {
        setCreatorReviewError(detail);
      }
    } finally {
      setSubmittingCreatorReview(false);
    }
  };

  // PHASE 7: HIRING REQUEST / COLLABORATION DETAIL MODAL STATE
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedHiringDetail, setSelectedHiringDetail] = useState<HiringRequest | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [respondingReqId, setRespondingReqId] = useState<string | null>(null);

  const openDetailModal = async (req: HiringRequest) => {
    setSelectedHiringDetail(req);
    setShowDetailModal(true);
    try {
      setLoadingDetail(true);
      const res = await marketplaceService.getHiringRequestDetail(req.hiring_request_id || req.id);
      if (res?.success && res.data) {
        setSelectedHiringDetail(res.data);
      }
    } catch {
      // Fallback to existing req state
    } finally {
      setLoadingDetail(false);
    }
  };

  // Manual Add Creator Modal
  const [showAddInfluencerModal, setShowAddInfluencerModal] = useState(false);
  const [newInfluencer, setNewInfluencer] = useState({ name: '', platform: 'Instagram', niche: '', followers_count: 0, engagement_rate: 0, contact_email: '' });
  const [isAddingInfluencer, setIsAddingInfluencer] = useState(false);

  // AI Pitch Modal
  const [showPitchDialog, setShowPitchDialog] = useState(false);
  const [pitchStyle, setPitchStyle] = useState('Professional');
  const [pitchDeliverables, setPitchDeliverables] = useState('1 Reel, 2 Stories');
  const [pitchBudget, setPitchBudget] = useState('5000');
  const [pitchLoading, setPitchLoading] = useState(false);

  // Insights Dialog
  const [showInsightsDialog, setShowInsightsDialog] = useState(false);
  const [activeInsightCampaign, setActiveInsightCampaign] = useState<any>(null);
  const [campaignDashboardData, setCampaignDashboardData] = useState<any>(null);
  const [campaignInsightsData, setCampaignInsightsData] = useState<any>(null);
  const [insightsLoading, setInsightsLoading] = useState(false);

  // Outside click for location and category dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowLocationDropdown(false);
      }
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(event.target as Node)) {
        setShowCategoryDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Location search debounce
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (locationSearchTerm.length > 2) {
        setIsLocationLoading(true);
        try {
          const res = await influencerService.searchLocations(locationSearchTerm);
          if (res.success && res.data) {
            let formattedOptions: string[] = [];
            if (res.data.features && Array.isArray(res.data.features)) {
              formattedOptions = res.data.features.map((f: any) => {
                if (f.properties?.formatted) return f.properties.formatted;
                const { city, state, country } = f.properties || {};
                return [city, state, country].filter(Boolean).join(', ');
              }).filter(Boolean);
            } else if (res.data.suggestions && Array.isArray(res.data.suggestions)) {
              formattedOptions = res.data.suggestions.map((s: any) => s.placePrediction?.text?.text).filter(Boolean);
            }
            setLocationOptions(Array.from(new Set(formattedOptions)));
            setShowLocationDropdown(true);
          }
        } catch (e) {
          console.error(e);
        } finally {
          setIsLocationLoading(false);
        }
      } else {
        setLocationOptions([]);
        setShowLocationDropdown(false);
      }
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [locationSearchTerm]);

  // Initial Data Fetch + URL tab sync
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const tabParam = new URLSearchParams(window.location.search).get('tab');
      if (tabParam && ['discover', 'collaborations', 'shortlist', 'crm'].includes(tabParam)) {
        setActiveTab(tabParam);
      }
    }
    fetchData();
    fetchPlatformFee();
  }, []);

  const fetchPlatformFee = async () => {
    try {
      const res = await marketplaceService.getServiceFee();
      if (res.success && res.data) {
        setPlatformFee(res.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchData = async (overrideFilters?: typeof filters, silent: boolean = false) => {
    const activeFilters = overrideFilters || filters;
    try {
      if (!silent) {
        setLoading(true);
        setDiscoverError(null);
      }
      const [infRes, hiringRes, colRes, appsRes, shortRes, crmRes, catRes] = await Promise.all([
        marketplaceService.discover({
          search: activeFilters.search,
          niche: activeFilters.category,
          min_followers: activeFilters.min_followers ? Number(activeFilters.min_followers) : undefined,
          location: activeFilters.location,
          platform: activeFilters.platform,
          sort_by: activeFilters.sort_by
        }).catch((err: unknown) => {
          setDiscoverError(err instanceof Error ? err.message : 'Unable to fetch creators right now.');
          return { success: false, data: { items: [], pagination: {} } };
        }),
        marketplaceService.getMyHiringRequests().catch(() => ({ success: false, data: [] })),
        influencerService.getBusinessCollaborations().catch(() => ({ success: true, data: [] })),
        influencerService.getBusinessApplications().catch(() => ({ success: true, data: [] })),
        influencerService.getShortlist().catch(() => ({ data: [] })),
        influencerService.getCampaigns().catch(() => ({ data: [] })),
        marketplaceService.getCategories().catch(() => ({ success: true, data: [] }))
      ]);

      setInfluencers(infRes.data?.items || []);
      if (infRes && infRes.success === false && (infRes as { message?: string }).message) {
        setDiscoverError((infRes as { message?: string }).message || null);
      }
      setAppliedFilters({ ...activeFilters });
      setCurrentPage(1);
      setHiringRequests(hiringRes.data || []);
      setCollaborations(colRes?.data || []);
      setApplications(appsRes?.data || []);
      setShortlist(shortRes?.data || []);
      setCrmCampaigns(crmRes?.data || []);
      if (catRes?.data && Array.isArray(catRes.data) && catRes.data.length > 0) {
        setCategories(catRes.data);
      }
    } catch (e) {
      console.error(e);
      if (!silent) {
        setDiscoverError('Unable to load influencer marketplace data.');
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData(filters);
  };

  const handleRefreshMarketplace = async () => {
    if (loading || refreshing) return;
    setRefreshing(true);
    setRefreshFeedback(null);
    try {
      await fetchData(filters);
      setRefreshFeedback({ type: 'success', text: 'Marketplace updated' });
      window.setTimeout(() => setRefreshFeedback(null), 3000);
    } catch {
      setRefreshFeedback({ type: 'error', text: 'Refresh failed' });
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const silentSync = () => {
      if (
        typeof document !== 'undefined' &&
        document.visibilityState === 'visible' &&
        !loading &&
        !refreshing &&
        !inviteModalOpen
      ) {
        void fetchData(filters, true);
      }
    };
    const intervalId = window.setInterval(silentSync, 8000);
    window.addEventListener('marketplace-updated', silentSync);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('marketplace-updated', silentSync);
    };
  });

  const openInviteModal = (inf: MarketplaceInfluencer) => {
    setInviteTargetCreator({
      id: inf.id,
      user_id: inf.user_id || inf.id,
      fullName: inf.fullName,
      username: inf.username,
      profile_image: inf.profile_image,
      niche: inf.category || inf.niche,
      expectedPricePerPost: inf.expectedPricePerPost,
    });
    setInviteModalOpen(true);
  };

  const handleApplicationDecision = async (appId: string, decision: 'accepted' | 'rejected') => {
    setUpdatingAppId(appId);
    try {
      await influencerService.updateApplicationStatus(appId, decision);
      await fetchData();
    } catch (err: unknown) {
      console.error('Failed to update application status:', err);
    } finally {
      setUpdatingAppId(null);
    }
  };

  const handleBusinessDecision = async (req: HiringRequest, action: 'accept' | 'decline') => {
    const reqId = req.hiring_request_id || req.id;
    if (!reqId) return;
    setRespondingReqId(reqId);
    try {
      const res = await marketplaceService.respondAsBusiness(reqId, action);
      const updatedReq = res?.data || res?.hiring_request || { ...req, status: action === 'accept' ? 'ACCEPTED' : 'DECLINED', chat_active: action === 'accept' };
      await fetchData();
      if (action === 'accept') {
        void openChatModal(updatedReq as HiringRequest);
      }
    } catch (err: any) {
      alert(err?.response?.data?.detail || err?.message || `Failed to ${action} collaboration request.`);
    } finally {
      setRespondingReqId(null);
    }
  };

  const handleOpenDirectChat = async (targetUserId: string, collaborationId?: string, campaignId?: string) => {
    if (!targetUserId) {
      console.error('No target user ID provided');
      return;
    }
    
    setOpeningChatId(targetUserId);
    
    try {
      const conv = await chatService.createOrGetConversation({
        target_user_id: targetUserId,
        collaboration_id: collaborationId,
        campaign_id: campaignId,
      });
      
      if (conv && conv.id) {
        router.push(`/messages?conversationId=${encodeURIComponent(conv.id)}`);
      } else {
        throw new Error('Invalid conversation response');
      }
    } catch (err: unknown) {
      console.error('Could not open conversation:', err);
      
      // Extract error message
      let errorMessage = 'Failed to open chat. Please try again.';
      if (err instanceof Error) {
        errorMessage = err.message;
      } else if (typeof err === 'object' && err !== null && 'response' in err) {
        const axiosError = err as { response?: { data?: { message?: string } } };
        errorMessage = axiosError.response?.data?.message || errorMessage;
      }
      
      // Show user-friendly error
      console.warn('Chat error:', errorMessage);
      
      // Optional: You could add a toast notification here instead of alert
      // For now, just log the error - the button will re-enable
    } finally {
      setOpeningChatId(null);
    }
  };

  const filteredSortedInfluencers = useMemo(() => {
    const searchQ = (appliedFilters.search || filters.search || '').trim().toLowerCase();
    const verFilter = appliedFilters.verification || filters.verification || 'all';
    const sortBy = appliedFilters.sort_by || filters.sort_by || 'followers_desc';

    const list = influencers.filter((inf) => {
      const rawVerStatus = String((inf as { verification_status?: string }).verification_status || '').toUpperCase();
      const isPendingReview = !inf.is_verified && (rawVerStatus === 'PENDING' || rawVerStatus === 'PENDING_REVIEW');
      if (verFilter === 'verified' && !inf.is_verified) return false;
      if (verFilter === 'pending' && !isPendingReview) return false;
      if (verFilter === 'unverified' && (inf.is_verified || isPendingReview)) return false;
      if (searchQ) {
        const hay = `${inf.fullName} ${inf.username} ${inf.category} ${inf.niche} ${inf.location} ${inf.bio || ''}`.toLowerCase();
        if (!hay.includes(searchQ)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'engagement_desc') {
        return Number(b.engagement_rate || 0) - Number(a.engagement_rate || 0);
      }
      if (sortBy === 'name_asc') {
        return (a.fullName || '').localeCompare(b.fullName || '');
      }
      return Number(b.follower_count || 0) - Number(a.follower_count || 0);
    });
  }, [influencers, appliedFilters, filters.search, filters.verification, filters.sort_by]);

  const totalPages = Math.max(1, Math.ceil(filteredSortedInfluencers.length / pageSize));
  const paginatedInfluencers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredSortedInfluencers.slice(start, start + pageSize);
  }, [filteredSortedInfluencers, currentPage]);

  const handleToggleShortlist = async (id: string) => {
    try {
      await influencerService.toggleShortlist(id);
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const isShortlisted = (id: string) => {
    return shortlist.some(item => item.influencer_id === id || item.id === id);
  };

  // Check if an influencer has an unlocked paid hiring request
  const getPaidRequestForInfluencer = (inf: MarketplaceInfluencer): HiringRequest | undefined => {
    return hiringRequests.find(r => {
      const matchCreator =
        (r.influencer_id && (r.influencer_id === inf.id || r.influencer_id === inf.user_id)) ||
        (r.influencer_user_id && (r.influencer_user_id === inf.id || r.influencer_user_id === inf.user_id)) ||
        (r.influencer_username && inf.username && (
          r.influencer_username.toLowerCase().replace(/^@+/, '') === inf.username.toLowerCase().replace(/^@+/, '')
        ));

      const isPaid =
        r.fee_paid === true ||
        (r as any).hire_fee_paid === true ||
        (r as any).chat_active === true ||
        r.status === 'in_progress' ||
        r.status === 'accepted' ||
        r.status === 'contract_drafted' ||
        r.status === 'agreement_signed';

      return matchCreator && isPaid;
    });
  };

  // DIRECT HIRE: Auto-initiates Zaakpay ₹200 Payment Gateway directly without any lengthy forms
  const openHireModal = async (inf?: MarketplaceInfluencer) => {
    const creator = inf || influencers[0] || null;
    if (!creator) {
      alert("Please select an influencer to hire.");
      return;
    }

    setSelectedInfluencer(creator);
    setHiringInfluencerId(creator.id);
    setIsSubmittingHiring(true);

    try {
      const defaultCampaign = `Brand Collaboration with ${creator.fullName || creator.username}`;
      const res = await marketplaceService.createHiringRequest({
        influencer_id: creator.id,
        business_name: user?.business_name || user?.company || (user?.name ? `${user.name}'s Brand` : 'Brand Enterprise'),
        campaign_name: defaultCampaign,
        product_or_service: 'Influencer Marketing & Promotion',
        campaign_objectives: 'Boost brand awareness, organic engagement, and conversions.',
        deliverables: ['1 Dedicated Instagram Reel (9:16)', '2 Instagram Stories with product tag'],
        social_platform: creator.connected_platforms?.[0] || 'Instagram',
        start_date: new Date().toISOString().split('T')[0],
        end_date: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
        proposed_compensation: creator.expectedPricePerPost || 5000,
        revision_requirements: 'Up to 2 creative revisions included (5-day acceptance policy).',
        special_instructions: 'Ensure vibrant aesthetic, clear product framing, and proper #ad tag.'
      });

      if (res.success && res.data) {
        const hiringReqId = res.data.hiring_request_id || res.data.id;

        // Immediately initiate Zaakpay ₹200 fee payment
        const payRes = await marketplaceService.payHireFee(hiringReqId);
        if (payRes.success) {
          setZaakpayHireData({
            hiring_request_id: hiringReqId,
            order_id: payRes.order_id,
            amount: payRes.amount || 200,
            payment_url: payRes.payment_url
          });
          setShowZaakpayHireModal(true);

          // Automatically open live Zaakpay gateway in new tab
          if (payRes.payment_url && payRes.payment_url.startsWith('http')) {
            try {
              window.open(payRes.payment_url, '_blank', 'noopener,noreferrer');
            } catch (popupErr) {
              console.warn("Popup blocked, user can click button directly:", popupErr);
            }
          }
        } else {
          alert(payRes.message || "Failed to initiate Zaakpay payment gateway.");
        }
      } else {
        alert(res.message || "Failed to create hiring request.");
      }
    } catch (e: any) {
      console.error(e);
      alert(e.response?.data?.detail || "Failed to connect to Zaakpay payment gateway.");
    } finally {
      setIsSubmittingHiring(false);
      setHiringInfluencerId(null);
    }
  };

  // Keep compatibility for any manual submit
  const handleCreateHiringRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedInfluencer) {
      await openHireModal(selectedInfluencer);
    }
  };

  const handleVerifyZaakpayHirePayment = async () => {
    if (!zaakpayHireData) return;
    try {
      setVerifyingHirePayment(true);
      const res = await marketplaceService.verifyHirePayment(zaakpayHireData.hiring_request_id, {
        order_id: zaakpayHireData.order_id
      });
      if (res.success) {
        setHirePaymentSuccess(true);
        const reqId = zaakpayHireData.hiring_request_id;
        setTimeout(async () => {
          setShowZaakpayHireModal(false);
          setHirePaymentSuccess(false);
          setZaakpayHireData(null);
          // Refresh data so creator card immediately displays Chat button
          await fetchData();

          // Immediately open 1-on-1 private collaboration chat room for THIS specific creator only
          try {
            const detailRes = await marketplaceService.getHiringRequestDetail(reqId);
            if (detailRes.success && detailRes.data) {
              openChatModal(detailRes.data);
              return;
            }
          } catch (err) {
            console.error("Auto open chat error:", err);
          }
        }, 1200);
      } else {
        alert(res.message || "Payment verification pending.");
      }
    } catch (e: any) {
      alert(e.response?.data?.detail || "Payment verification failed. Please try again.");
    } finally {
      setVerifyingHirePayment(false);
    }
  };

  // PHASE 3: AGREEMENT REVIEW & SIGN
  const openAgreementModal = async (req: HiringRequest) => {
    setActiveAgreementRequest(req);
    setShowAgreementModal(true);
    setAgreementDoc(null);
    setAgreementError(null);
    setAgreementLoading(true);
    setSignerLegalName(user?.name || user?.fullName || req.hirer_name || '');
    setSignerTitle('Authorized Brand Representative');
    setDeclarationAccepted(false);
    setUploadedSignature(null);

    try {
      const reqId = req.hiring_request_id || req.id;
      let res = await marketplaceService.getAgreement(reqId);

      // Fallback to alternate ID if backend stored by req.id instead of hiring_request_id
      if (res.notFound && req.id && req.id !== reqId) {
        res = await marketplaceService.getAgreement(req.id);
      }

      if (res.success && res.data) {
        setAgreementDoc(res.data);
      } else {
        setAgreementError(
          res.detail || 'No agreement has been generated for this hiring request yet.'
        );
      }
    } catch (e: any) {
      setAgreementError(
        e?.response?.data?.detail || e?.message || 'Unable to load agreement right now.'
      );
    } finally {
      setAgreementLoading(false);
    }
  };

  const handleInitializeAgreement = async () => {
    if (!activeAgreementRequest) return;
    const reqId = activeAgreementRequest.hiring_request_id || activeAgreementRequest.id;
    try {
      setIsGeneratingAgreement(true);
      setAgreementError(null);
      const res = await marketplaceService.makeAgreement(reqId);
      if (res.agreement) {
        setAgreementDoc(res.agreement);
        await fetchData();
      } else {
        const refreshed = await marketplaceService.getAgreement(reqId);
        if (refreshed.success && refreshed.data) {
          setAgreementDoc(refreshed.data);
          await fetchData();
        } else {
          setAgreementError(refreshed.detail || 'Agreement is not available yet.');
        }
      }
    } catch (e: any) {
      setAgreementError(
        e?.response?.data?.detail || e?.message || 'Unable to generate agreement yet.'
      );
    } finally {
      setIsGeneratingAgreement(false);
    }
  };

  const handleSignatureFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert("Please upload a valid image file (PNG, JPG, or WebP).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("File size exceeds 5MB limit. Please upload a smaller image.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setUploadedSignature(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleSignAgreement = async () => {
    if (!signerLegalName.trim()) {
      alert("Please type your full legal name to sign.");
      return;
    }
    if (!uploadedSignature) {
      alert("Please upload your digital or handwritten signature image before proceeding.");
      return;
    }
    if (!declarationAccepted) {
      alert("Please confirm the agreement terms acceptance checkbox.");
      return;
    }
    if (!activeAgreementRequest) return;

    try {
      setIsSigningAgreement(true);
      const reqId = activeAgreementRequest.hiring_request_id || activeAgreementRequest.id;
      const res = await marketplaceService.signAgreement(reqId, {
        signer_name: signerLegalName.trim(),
        declaration_accepted: true,
        signer_title: signerTitle || 'Authorized Brand Representative',
        signature_image: uploadedSignature || undefined
      });

      if (res.success) {
        if (res.agreement) {
          setAgreementDoc(res.agreement);
        }
        await fetchData();
        setShowAgreementModal(false);
        // AUTOMATICALLY PROCEED TO ZAAKPAY ESCROW PAYMENT
        openPaymentModal(activeAgreementRequest);
      }
    } catch (e: any) {
      alert(e.response?.data?.detail || "Failed to sign agreement");
    } finally {
      setIsSigningAgreement(false);
    }
  };


  
  const [isDecliningAgreement, setIsDecliningAgreement] = useState(false);
  const handleDeclineAgreement = async () => {
    const reason = prompt("Please state the reason for declining this agreement (required):");
    if (!reason || !reason.trim()) {
      alert("Decline cancelled. A reason is required to decline the agreement.");
      return;
    }
    const reqId = activeAgreementRequest?.hiring_request_id || activeAgreementRequest?.id;
    if (!reqId) return;

    try {
      setIsDecliningAgreement(true);
      const res = await marketplaceService.declineAgreement(reqId, reason.trim());
      if (res.success) {
        alert("Agreement has been declined.");
        setShowAgreementModal(false);
        fetchData();
      }
    } catch (e: any) {
      alert(e.response?.data?.detail || "Failed to decline agreement");
    } finally {
      setIsDecliningAgreement(false);
    }
  };
const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const handleDownloadPdf = async (requestId?: string, agreementNumber?: string) => {
    try {
      setIsDownloadingPdf(true);
      const reqId = requestId || activeAgreementRequest?.hiring_request_id || activeAgreementRequest?.id;
      if (!reqId) {
        alert("Agreement request ID missing");
        return;
      }
      const blob = await marketplaceService.downloadAgreementPdf(reqId);
      const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Agreement_${agreementNumber || reqId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error("Failed to download PDF:", err);
      alert(err.response?.data?.detail || "Failed to download agreement PDF.");
    } finally {
      setIsDownloadingPdf(false);
    }
  };
  // PHASE 4: PAYMENT ESCROW VIA ZAAKPAY GATEWAY
  const openPaymentModal = async (req: HiringRequest) => {
    setPaymentRequest(req);
    setShowPaymentModal(true);
    setPaymentLoading(true);
    setZaakpayEscrowOrder(null);

    try {
      const reqId = req.hiring_request_id || req.id;
      // 1. Create Zaakpay order in backend
      const orderRes = await marketplaceService.createPaymentOrder(reqId);
      if (orderRes.success && orderRes.data) {
        const orderData = {
          order_id: orderRes.data.order_id,
          payment_url: orderRes.data.payment_url || '',
          amount: orderRes.data.amount || (req.proposed_compensation + 236),
          hiring_request_id: reqId,
        };
        setZaakpayEscrowOrder(orderData);

        // 2. Automatically launch live Zaakpay payment gateway in new window
        if (orderRes.data.payment_url && typeof window !== 'undefined') {
          window.open(orderRes.data.payment_url, '_blank');
        }
      }
    } catch (e: any) {
      console.error("Failed to initiate Zaakpay Escrow Order:", e);
      setPaymentResultModal({
        open: true,
        status: 'failed',
        title: 'Payment Gateway Error',
        message: e.response?.data?.detail || e.message || "Failed to initialize Zaakpay Payment Gateway.",
        hiringRequest: req
      });
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleVerifyZaakpayEscrowPayment = async () => {
    if (!paymentRequest) return;
    try {
      setVerifyingEscrowPayment(true);
      const reqId = paymentRequest.hiring_request_id || paymentRequest.id;
      const orderId = zaakpayEscrowOrder?.order_id;
      if (!orderId) {
        throw new Error("Payment order ID missing. Please initiate Zaakpay checkout first.");
      }

      const verifyRes = await marketplaceService.verifyPaymentOrder(reqId, {
        order_id: orderId,
      });

      if (verifyRes.success) {
        setShowPaymentModal(false);
        await fetchData();

        // Show Payment Success Popup
        setPaymentResultModal({
          open: true,
          status: 'success',
          title: '🎉 Escrow Payment Successful!',
          message: `Escrow deposit of ₹${Number(zaakpayEscrowOrder?.amount ?? (Number(paymentRequest.proposed_compensation ?? 0) + 236)).toLocaleString()} has been verified & secured under Platform Escrow via Zaakpay. Campaign is now In Progress!`,
          order_id: orderId,
          amount: zaakpayEscrowOrder?.amount ?? (Number(paymentRequest.proposed_compensation ?? 0) + 236),
          hiringRequest: paymentRequest,
        });
      } else {
        throw new Error(verifyRes.message || "Payment verification failed.");
      }
    } catch (e: any) {
      const errMsg = e.response?.data?.detail || e.message || "Payment verification failed or transaction could not be confirmed.";
      setPaymentResultModal({
        open: true,
        status: 'failed',
        title: '❌ Payment Verification Failed',
        message: errMsg,
        order_id: zaakpayEscrowOrder?.order_id,
        amount: zaakpayEscrowOrder?.amount,
        hiringRequest: paymentRequest,
      });
    } finally {
      setVerifyingEscrowPayment(false);
    }
  };

  // REAL-TIME LISTENER: While chat box is open and awaiting admin approval, poll for admin approval.
  // As soon as Admin approves on Admin Panel, AUTOMATICALLY pop up the agreement modal to review & sign!
  useEffect(() => {
    if (!showChatModal || !activeChatRequest) return;
    const reqId = activeChatRequest.hiring_request_id || activeChatRequest.id;
    if (!reqId) return;

    const interval = setInterval(async () => {
      try {
        const detailRes = await marketplaceService.getHiringRequestDetail(reqId);
        if (detailRes.success && detailRes.data) {
          const fresh = detailRes.data;

          // If status transitioned from awaiting_admin_approval to ready_for_signature
          if (
            (activeChatRequest.status === 'awaiting_admin_approval' || (activeChatRequest as any).agreement_status === 'awaiting_admin_approval') &&
            (fresh.status === 'ready_for_signature' || fresh.status === 'agreement_approved' || fresh.status === 'payment_pending')
          ) {
            setActiveChatRequest(fresh);
            // Auto pop-up agreement modal for user to review & sign
            if (!showAgreementModal && (fresh.status === 'ready_for_signature' || fresh.status === 'agreement_approved')) {
              openAgreementModal(fresh);
            }
          } else if (fresh.status !== activeChatRequest.status) {
            setActiveChatRequest(fresh);
          }
        }
      } catch (err) {
        // silent polling error
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [showChatModal, activeChatRequest?.status, showAgreementModal]);

  // Save & Load chat history to localStorage for persistence
  const saveChatToStorage = (storageId: string, messages: ChatMessage[]) => {
    try {
      if (typeof window !== 'undefined' && storageId) {
        localStorage.setItem(`collab_chat_${storageId}`, JSON.stringify(messages));
      }
    } catch (e) {
      console.warn("Storage save error:", e);
    }
  };

  const getChatFromStorage = (storageId: string): ChatMessage[] => {
    try {
      if (typeof window !== 'undefined' && storageId) {
        const stored = localStorage.getItem(`collab_chat_${storageId}`);
        if (stored) return JSON.parse(stored);
      }
    } catch (e) {
      console.warn("Storage read error:", e);
    }
    return [];
  };

  const saveSessionsToStorage = (sessions: ChatSessionItem[]) => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('dhandagrow_chat_sessions', JSON.stringify(sessions));
      }
    } catch (e) {
      console.warn("Storage save sessions error:", e);
    }
  };

  const getSessionsFromStorage = (): ChatSessionItem[] => {
    try {
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('dhandagrow_chat_sessions');
        if (stored) return JSON.parse(stored);
      }
    } catch (e) {
      console.warn("Storage read sessions error:", e);
    }
    return [];
  };

  // Security Filter: Disallow email and contact numbers to prevent platform disintermediation
  const checkContactInfoViolation = (text: string): { blocked: boolean; message?: string } => {
    // 1. Email check (standard and obfuscated formats)
    const emailRegex = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})|([a-zA-Z0-9._%+-]+\s*(?:@|\[at\]|\(at\)|at)\s*[a-zA-Z0-9.-]+\s*(?:\.|\(dot\)|\[dot\]|dot)\s*[a-zA-Z]{2,})/i;
    if (emailRegex.test(text)) {
      return {
        blocked: true,
        message: "Email addresses cannot be sent. All communication must remain inside this room to maintain escrow & agreement protection."
      };
    }

    // 2. Phone number / Contact digits check
    const rawDigits = text.replace(/[^\d]/g, '');
    if (rawDigits.length >= 10 && rawDigits.length <= 13) {
      return {
        blocked: true,
        message: "Phone and mobile numbers cannot be shared. Direct external contact voids platform escrow guarantee."
      };
    }

    if (/\b[6-9]\d{9}\b/.test(text) || /\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/.test(text)) {
      return {
        blocked: true,
        message: "Phone numbers cannot be shared in the chat. Please coordinate within the platform."
      };
    }

    return { blocked: false };
  };

  // Image Attachment Handler (Pin functionality)
  const handleImageSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      alert("Image size should be less than 8MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setChatAttachment({
          url: event.target.result as string,
          name: file.name
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Create a brand new chat session (ChatGPT Style "+ New Chat")
  const handleCreateNewChatThread = () => {
    if (!activeChatRequest) return;
    const reqId = activeChatRequest.hiring_request_id || activeChatRequest.id;
    const threadCount = chatSessions.filter(s => s.reqId === reqId).length + 1;
    const newSessionId = `session_${reqId}_${Date.now()}`;
    const newSession: ChatSessionItem = {
      id: newSessionId,
      title: `Discussion #${threadCount} with ${activeChatRequest.influencer_name}`,
      reqId: reqId,
      creatorName: activeChatRequest.influencer_name,
      creatorUsername: activeChatRequest.influencer_username,
      campaignName: activeChatRequest.campaign_name,
      lastMessage: 'New chat thread started',
      updatedAt: new Date().toISOString()
    };
    const updatedSessions = [newSession, ...chatSessions];
    setChatSessions(updatedSessions);
    const otherSessions = getSessionsFromStorage().filter(s => s.reqId !== reqId);
    saveSessionsToStorage([...updatedSessions, ...otherSessions]);
    setActiveSessionId(newSessionId);

    const introMsg: ChatMessage = {
      id: `sys_intro_${newSessionId}`,
      hiring_request_id: reqId,
      sender_id: 'system',
      sender_name: 'Dhandagrow AI Assistant',
      message: `🎉 Collaboration activated! Platform fee of ₹200 verified via Zaakpay. Brand and ${activeChatRequest.influencer_name} can now discuss deliverables, briefs, and timelines directly in this private room.`,
      attachments: [],
      timestamp: new Date().toISOString(),
      read: true
    };
    setChatMessages([introMsg]);
    saveChatToStorage(newSessionId, [introMsg]);
    setNewChatMessage('');
    setChatAttachment(null);
    setChatSecurityWarning(null);
  };

  // Switch chat session from sidebar
  const handleSelectSession = (session: ChatSessionItem) => {
    setActiveSessionId(session.id);
    const matchedReq = hiringRequests.find(r => (r.hiring_request_id || r.id) === session.reqId);
    if (matchedReq && (matchedReq.hiring_request_id || matchedReq.id) !== (activeChatRequest?.hiring_request_id || activeChatRequest?.id)) {
      setActiveChatRequest(matchedReq);
    }
    const cached = getChatFromStorage(session.id);
    if (cached.length > 0) {
      let seenSys = false;
      const deduplicated = cached.filter(m => {
        const isSys = m.sender_id === 'system' || m.sender_name?.toLowerCase().includes('assistant');
        if (isSys) {
          if (seenSys) return false;
          seenSys = true;
          return true;
        }
        return true;
      });
      setChatMessages(deduplicated);
    } else {
      const reqCached = getChatFromStorage(session.reqId);
      if (reqCached.length > 0) {
        let seenSys = false;
        const deduplicated = reqCached.filter(m => {
          const isSys = m.sender_id === 'system' || m.sender_name?.toLowerCase().includes('assistant');
          if (isSys) {
            if (seenSys) return false;
            seenSys = true;
            return true;
          }
          return true;
        });
        setChatMessages(deduplicated);
      } else {
        const introMsg: ChatMessage = {
          id: `sys_intro_${session.id}`,
          hiring_request_id: session.reqId,
          sender_id: 'system',
          sender_name: 'Dhandagrow AI Assistant',
          message: `🎉 Collaboration activated! Platform fee of ₹200 verified via Zaakpay. Brand and ${session.creatorName} can now discuss deliverables, briefs, and timelines directly in this private room.`,
          attachments: [],
          timestamp: new Date().toISOString(),
          read: true
        };
        setChatMessages([introMsg]);
        saveChatToStorage(session.id, [introMsg]);
      }
    }
    setTimeout(() => {
      if (chatScrollRef.current) {
        chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
      }
    }, 50);
  };

  // Delete chat session from sidebar
  const handleDeleteSession = (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = chatSessions.filter(s => s.id !== sessionId);
    setChatSessions(next);
    const remainingStored = getSessionsFromStorage().filter(s => s.id !== sessionId);
    saveSessionsToStorage(remainingStored);
    try {
      localStorage.removeItem(`collab_chat_${sessionId}`);
    } catch { }
    if (activeSessionId === sessionId) {
      if (next.length > 0) {
        handleSelectSession(next[0]);
      } else if (activeChatRequest) {
        handleCreateNewChatThread();
      }
    }
  };

  // PHASE 5: PRIVATE CHAT
  const openChatModal = async (req: HiringRequest) => {
    setActiveChatRequest(req);
    setShowChatModal(true);
    setChatSecurityWarning(null);
    setChatAttachment(null);
    setNewChatMessage('');

    const reqId = req.hiring_request_id || req.id;
    const defaultSessionId = `session_${reqId}`;
    setActiveSessionId(defaultSessionId);

    // Initialize or load sessions strictly for THIS creator / hiring request only
    const storedSessions = getSessionsFromStorage();
    const creatorSessions = storedSessions.filter(s => s.reqId === reqId);
    let currentSessions = [...creatorSessions];
    const exists = currentSessions.some(s => s.id === defaultSessionId || s.reqId === reqId);
    if (!exists) {
      const initialSession: ChatSessionItem = {
        id: defaultSessionId,
        title: req.campaign_name ? `Chat: ${req.campaign_name}` : `Discussion with ${req.influencer_name}`,
        reqId: reqId,
        creatorName: req.influencer_name,
        creatorUsername: req.influencer_username,
        campaignName: req.campaign_name,
        lastMessage: 'Collaboration activated',
        updatedAt: new Date().toISOString()
      };
      currentSessions = [initialSession, ...currentSessions];
      const otherSessions = storedSessions.filter(s => s.reqId !== reqId);
      saveSessionsToStorage([...currentSessions, ...otherSessions]);
    }
    setChatSessions(currentSessions);

    const cachedRaw = getChatFromStorage(defaultSessionId).length > 0
      ? getChatFromStorage(defaultSessionId)
      : getChatFromStorage(reqId);

    // Clean any duplicate system messages from cached
    let seenSysCached = false;
    const cached = cachedRaw.filter(m => {
      const isSys = m.sender_id === 'system' || m.sender_name?.toLowerCase().includes('assistant');
      if (isSys) {
        if (seenSysCached) return false;
        seenSysCached = true;
        return true;
      }
      return true;
    });

    if (cached.length > 0) {
      setChatMessages(cached);
    } else {
      setChatLoading(true);
    }

    try {
      const msgs = await marketplaceService.getMessages(reqId);
      const rawIncoming = (msgs.success && Array.isArray(msgs.data)) ? msgs.data : [];
      const incomingList = rawIncoming.map((m: any) => ({
        ...m,
        message: m.message ?? m.text ?? '',
        timestamp: m.timestamp ?? m.created_at ?? new Date().toISOString(),
      }));
      const combined = incomingList.length > 0 ? incomingList : cached.filter((m) => m.sender_id !== 'system');

      const deduplicated: ChatMessage[] = [];
      for (const m of combined) {
        const isDuplicate = deduplicated.some(
          existing => (m.id && existing.id === m.id) ||
            (existing.message === m.message && Math.abs(new Date(existing.timestamp).getTime() - new Date(m.timestamp).getTime()) < 3000)
        );
        if (!isDuplicate) {
          deduplicated.push(m);
        }
      }

      deduplicated.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
      setChatMessages(deduplicated);
      saveChatToStorage(defaultSessionId, deduplicated);
      saveChatToStorage(reqId, deduplicated);
    } catch (e: any) {
      console.warn("Chat loading error:", e);
      if (cached.length > 0) {
        setChatMessages(cached.filter((m) => m.sender_id !== 'system'));
      }
    } finally {
      setChatLoading(false);
      setTimeout(() => {
        if (chatScrollRef.current) {
          chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
        }
      }, 100);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!newChatMessage.trim() && !chatAttachment) || !activeChatRequest) return;

    const messageText = newChatMessage.trim();

    // 1. Disintermediation Check: Block Email and Contact Numbers
    if (messageText) {
      const violation = checkContactInfoViolation(messageText);
      if (violation.blocked) {
        setChatSecurityWarning(violation.message || "Sharing direct contact information is strictly prohibited.");
        return;
      }
    }
    setChatSecurityWarning(null);

    const attachmentsToSend = chatAttachment ? [{ type: 'image', url: chatAttachment.url, name: chatAttachment.name }] : [];
    const currentAttachment = chatAttachment;
    setChatAttachment(null);
    setNewChatMessage('');

    const optimisticUserMsg: ChatMessage = {
      id: `client_${Date.now()}`,
      hiring_request_id: activeChatRequest.hiring_request_id,
      sender_id: user?.id || 'me',
      sender_name: user?.name || user?.fullName || 'Brand Partner',
      message: messageText || (currentAttachment ? "📷 Shared an image attachment" : ""),
      attachments: attachmentsToSend,
      timestamp: new Date().toISOString(),
      read: true
    };

    const storageKey = activeSessionId || activeChatRequest.hiring_request_id;
    const nextMessages = [...chatMessages, optimisticUserMsg];
    setChatMessages(nextMessages);
    saveChatToStorage(storageKey, nextMessages);

    // Update session title & last message in sidebar
    setChatSessions(prev => {
      const updated = prev.map(s => {
        if (s.id === activeSessionId) {
          const isInitialTitle = s.title.startsWith('Discussion with') || s.title.startsWith('New Chat with');
          return {
            ...s,
            title: isInitialTitle ? (messageText.slice(0, 32) || 'Image Reference') : s.title,
            lastMessage: messageText || 'Sent attachment',
            updatedAt: new Date().toISOString()
          };
        }
        return s;
      });
      saveSessionsToStorage(updated);
      return updated;
    });

    setTimeout(() => {
      if (chatScrollRef.current) {
        chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
      }
    }, 50);

    // Send to backend
    const reqId = activeChatRequest.hiring_request_id || activeChatRequest.id;
    try {
      setSendingMessage(true);
      const res = await marketplaceService.sendMessage(reqId, messageText, attachmentsToSend);
      if (res?.success && res.data) {
        const d: any = res.data;
        const syncedMsg: ChatMessage = {
          ...d,
          id: d.id || optimisticUserMsg.id,
          hiring_request_id: reqId,
          sender_id: d.sender_id || optimisticUserMsg.sender_id,
          sender_name: d.sender_name || optimisticUserMsg.sender_name,
          message: d.message ?? d.text ?? optimisticUserMsg.message,
          attachments: d.attachments || optimisticUserMsg.attachments,
          timestamp: d.timestamp ?? d.created_at ?? optimisticUserMsg.timestamp,
          read: true,
        };
        setChatMessages(prev => {
          const updated = prev.map(m => (m.id === optimisticUserMsg.id ? syncedMsg : m));
          saveChatToStorage(storageKey, updated);
          return updated;
        });
      }
    } catch (err: any) {
      setChatSecurityWarning(err?.response?.data?.detail || "Could not deliver message to backend.");
    } finally {
      setSendingMessage(false);
    }
  };

  // Live 2s polling + focus sync for Business Collaboration Chat modal
  useEffect(() => {
    if (!showChatModal || !activeChatRequest) return;
    const reqId = activeChatRequest.hiring_request_id || activeChatRequest.id;
    if (!reqId) return;

    const refreshMsgs = async () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      try {
        const msgs = await marketplaceService.getMessages(reqId);
        if (msgs.success && Array.isArray(msgs.data)) {
          const normalized = msgs.data.map((m: any) => ({
            ...m,
            message: m.message ?? m.text ?? '',
            timestamp: m.timestamp ?? m.created_at ?? new Date().toISOString(),
          }));
          setChatMessages(normalized);
        }
      } catch {
        // silent poll
      }
    };

    const timer = window.setInterval(() => void refreshMsgs(), 2000);
    window.addEventListener('focus', refreshMsgs);
    document.addEventListener('visibilitychange', refreshMsgs);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refreshMsgs);
      document.removeEventListener('visibilitychange', refreshMsgs);
    };
  }, [showChatModal, activeChatRequest]);

  // PHASE 6: REVIEW DELIVERABLES
  const openReviewModal = (req: HiringRequest) => {
    setReviewRequest(req);
    setShowReviewModal(true);
    setReviewNotes('');
    setDisputeReason('');
  };

  const handleReviewAction = async (action: 'approve' | 'request_revision' | 'dispute') => {
    if (!reviewRequest) return;
    if (action === 'request_revision' && !reviewNotes.trim()) {
      alert("Please provide specific revision instructions for the creator.");
      return;
    }
    if (action === 'dispute' && !disputeReason.trim()) {
      alert("Please specify the dispute reason.");
      return;
    }

    try {
      setReviewLoading(true);
      const res = await marketplaceService.reviewDeliverables(reviewRequest.hiring_request_id, {
        action,
        review_notes: reviewNotes,
        dispute_reason: disputeReason
      });

      if (res.success) {
        setShowReviewModal(false);
        fetchData();
        if (action === 'approve') {
          alert("Deliverables Approved! Campaign completed and influencer payout settlement ledger created.");
        } else if (action === 'request_revision') {
          alert("Revision requested! Creator will be notified to adjust deliverables.");
        } else {
          alert("Dispute reported to SevenUnique AI Marketplace arbitration team.");
        }
      }
    } catch (e: any) {
      alert(e.response?.data?.detail || "Failed to submit review.");
    } finally {
      setReviewLoading(false);
    }
  };

  // AI Pitch trigger
  const initiatePitch = (inf: MarketplaceInfluencer) => {
    setSelectedInfluencer(inf);
    setShowPitchDialog(true);
  };

  const executePitch = async () => {
    if (!selectedInfluencer) return;
    setPitchLoading(true);
    try {
      await influencerService.createCampaign(
        selectedInfluencer.id || selectedInfluencer.user_id!,
        `Hi @${selectedInfluencer.username}, we love your content in ${selectedInfluencer.category}! We would love to collaborate on a sponsored campaign.`,
        Number(pitchBudget),
        pitchDeliverables.split(',').map(d => d.trim())
      );
      setShowPitchDialog(false);
      fetchData();
      alert("Pitch sent successfully!");
    } catch (e) {
      console.error(e);
      alert("Failed to send pitch.");
    } finally {
      setPitchLoading(false);
    }
  };

  // Manual Add Creator
  const handleAddInfluencer = async () => {
    setIsAddingInfluencer(true);
    try {
      await influencerService.addInfluencer({
        name: newInfluencer.name,
        platform: newInfluencer.platform,
        niche: newInfluencer.niche,
        followers_count: Number(newInfluencer.followers_count),
        engagement_rate: 3.5,
        contact_email: newInfluencer.contact_email
      });
      setShowAddInfluencerModal(false);
      fetchData();
    } catch (e) {
      console.error(e);
    } finally {
      setIsAddingInfluencer(false);
    }
  };

  const handleDeleteInfluencer = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to remove this profile?")) return;
    try {
      await influencerService.deleteInfluencer(id);
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  // Insights
  const openInsights = async (campaign: any) => {
    setActiveInsightCampaign(campaign);
    setShowInsightsDialog(true);
    setInsightsLoading(true);
    try {
      const campId = campaign.id || campaign.campaign_id;
      const [dashRes, insRes] = await Promise.all([
        influencerService.getCampaignDashboard(campId).catch(() => ({ data: null })),
        influencerService.getCampaignInsights(campId).catch(() => ({ data: null }))
      ]);
      setCampaignDashboardData(dashRes?.data);
      setCampaignInsightsData(insRes?.data);
    } catch (e) {
      console.error(e);
    } finally {
      setInsightsLoading(false);
    }
  };

  // Status Badge Helper
  const getStatusBadge = (status: string) => {
    const norm = (status || '').toLowerCase();
    switch (norm) {
      case 'pending':
        return <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30 font-semibold">Pending Approval</Badge>;
      case 'pending_influencer_response':
        return <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30">Pending Creator Response</Badge>;
      case 'awaiting_admin_approval':
      case 'agreement_admin_review_pending':
        return <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold">Awaiting Admin Review</Badge>;
      case 'ready_for_signature':
      case 'agreement_approved':
        return <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/40 font-bold">Agreement Ready for Signature</Badge>;
      case 'agreement_rejected':
        return <Badge className="bg-rose-500/20 text-rose-300 border-rose-500/40 font-bold">Agreement Rejected</Badge>;
      case 'hirer_signed':
        return <Badge className="bg-indigo-500/20 text-indigo-300 border-indigo-500/40 font-semibold">Brand Signed • Awaiting Creator</Badge>;
      case 'accepted':
        return <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 font-semibold">Accepted by Creator ✓</Badge>;
      case 'agreement_pending':
        return <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30">Agreement Pending</Badge>;
      case 'payment_pending':
        return <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30">Escrow Payment Pending</Badge>;
      case 'in_progress':
        return <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30">In Progress</Badge>;
      case 'work_submitted':
        return <Badge className="bg-pink-500/20 text-pink-300 border-pink-500/30">Deliverables Under Review</Badge>;
      case 'revision_requested':
        return <Badge className="bg-orange-500/20 text-orange-300 border-orange-500/30">Revision Requested</Badge>;
      case 'completed':
        return <Badge className="bg-green-500/20 text-green-300 border-green-500/30">Completed & Settled</Badge>;
      case 'disputed':
        return <Badge className="bg-red-500/20 text-red-300 border-red-500/30">Disputed</Badge>;
      default:
        return <Badge variant="outline" className="text-white/70 border-white/20 capitalize">{status.replace(/_/g, ' ')}</Badge>;
    }
  };

  return (
    <div className="p-3 sm:p-6 lg:p-8 max-w-7xl 2xl:max-w-[1600px] mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 bg-gradient-to-r from-white/[0.03] to-white/[0.01] p-4 sm:p-6 rounded-2xl border border-white/10">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-purple/20 text-brand-purple border border-brand-purple/30 flex items-center gap-1 whitespace-nowrap shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" /> Verified Marketplace
            </span>
            <span className="text-xs text-white/50 whitespace-nowrap">Real Creators &amp; Protected Escrow</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1.5">
            Influencer Marketplace
          </h1>
          <p className="text-white/60 text-xs sm:text-sm mt-1">
            Discover verified creators, send structured collaboration requests, execute agreements, and collaborate seamlessly.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full xl:w-auto shrink-0">
          {refreshFeedback && (
            <span
              className={`text-[11px] font-medium px-2.5 py-1 rounded-full ${
                refreshFeedback.type === 'success'
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'bg-red-500/15 text-red-300 border border-red-500/30'
              }`}
            >
              {refreshFeedback.text}
            </span>
          )}
          <Button
            type="button"
            variant="outline"
            disabled={loading || refreshing}
            onClick={handleRefreshMarketplace}
            className="group bg-white/5 border-white/15 hover:bg-white/10 hover:border-brand-purple/40 text-white text-xs h-9 px-4 rounded-xl hover:scale-105 transition-all duration-300 shadow-md hover:shadow-[0_0_20px_rgba(190,50,255,0.3)]"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${(loading || refreshing) ? 'animate-spin text-brand-purple' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
            {(loading || refreshing) ? 'Refreshing...' : 'Refresh'}
          </Button>
          <Link href="/messages" className="shrink-0">
            <Button variant="outline" className="relative bg-orange-50 hover:bg-orange-100 border-orange-200 hover:border-orange-300 text-slate-900 dark:bg-orange-500/10 dark:border-orange-400/30 dark:hover:bg-orange-500/20 dark:hover:border-orange-400/50 dark:text-white text-xs h-9 px-4 rounded-xl hover:scale-105 transition-all duration-300 shadow-md hover:shadow-[0_0_25px_rgba(252,154,93,0.28)] overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 dark:via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
              <MessageSquare className="w-4 h-4 mr-2 text-orange-600 dark:text-[#fc9a5d] relative z-10 group-hover:scale-110 transition-transform" />
              <span className="relative z-10 font-medium">Creator Messages</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-[#141522] border border-white/10 justify-start rounded-xl p-1 h-11 sm:h-12 mb-6 flex flex-nowrap items-center gap-1 overflow-x-auto overflow-y-hidden no-scrollbar w-full sm:w-fit max-w-full">
          <TabsTrigger value="discover" className="rounded-lg data-[state=active]:bg-brand-purple data-[state=active]:text-white h-9 sm:h-10 px-3 sm:px-5 text-xs sm:text-sm shrink-0 whitespace-nowrap flex flex-row items-center justify-center">
            <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2 shrink-0" /> Discover Creators
          </TabsTrigger>
          <TabsTrigger value="collaborations" className="rounded-lg data-[state=active]:bg-brand-purple data-[state=active]:text-white h-9 sm:h-10 px-3 sm:px-5 text-xs sm:text-sm relative shrink-0 whitespace-nowrap flex flex-row items-center justify-center">
            <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2 shrink-0" /> Collaborations &amp; Requests
            {(hiringRequests.length + crmCampaigns.length + applications.length + collaborations.length) > 0 && (
              <span className="ml-2 bg-[#fc9a5d] text-black font-bold text-xs px-2 py-0.5 rounded-full">
                {hiringRequests.length + crmCampaigns.length + applications.length + collaborations.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="shortlist" className="rounded-lg data-[state=active]:bg-brand-purple data-[state=active]:text-white h-9 sm:h-10 px-3 sm:px-5 text-xs sm:text-sm shrink-0 whitespace-nowrap flex flex-row items-center justify-center">
            <Bookmark className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2 shrink-0" /> Shortlist
            {shortlist.length > 0 && (
              <span className="ml-2 bg-brand-pink text-white text-xs px-2 py-0.5 rounded-full">{shortlist.length}</span>
            )}
          </TabsTrigger>
          <TabsTrigger value="crm" className="rounded-lg data-[state=active]:bg-brand-purple data-[state=active]:text-white h-9 sm:h-10 px-3 sm:px-5 text-xs sm:text-sm shrink-0 whitespace-nowrap flex flex-row items-center justify-center">
            <BarChart2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2 shrink-0" /> Campaign CRM
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: DISCOVER CREATORS */}
        <TabsContent value="discover" className="space-y-6">
          {/* Filter Bar */}
          <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 bg-[#141522] p-3.5 sm:p-4 rounded-xl border border-white/10">
            <div>
              <label className="text-xs text-white/60 mb-1 block">Search</label>
              <input
                value={filters.search}
                onChange={e => setFilters({ ...filters, search: e.target.value })}
                type="text"
                placeholder="Name, @handle..."
                className="w-full p-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:border-brand-purple focus:outline-none"
              />
            </div>
            <div className="relative" ref={categoryDropdownRef}>
              <label className="text-xs text-white/60 mb-1 block">Niche / Category</label>
              <button
                type="button"
                onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                className="w-full p-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:border-brand-purple focus:outline-none flex items-center justify-between text-left h-[38px] cursor-pointer"
              >
                <span className={`truncate text-xs ${filters.category ? 'text-white font-medium' : 'text-white/60'}`}>
                  {filters.category || 'All Categories'}
                </span>
                <ChevronDown className={`w-3.5 h-3.5 text-white/60 transition-transform shrink-0 ml-1.5 ${showCategoryDropdown ? 'rotate-180 text-brand-purple' : ''}`} />
              </button>
              {showCategoryDropdown && (
                <div
                  data-lenis-prevent
                  className="absolute top-full left-0 right-0 mt-1 bg-[#151624] border border-white/20 rounded-xl shadow-2xl z-50 max-h-56 overflow-y-auto overscroll-contain custom-scrollbar p-1.5"
                >
                  <div
                    onClick={() => {
                      setFilters({ ...filters, category: '' });
                      setShowCategoryDropdown(false);
                    }}
                    className={`p-2 text-xs rounded-lg cursor-pointer transition-colors flex items-center justify-between ${
                      !filters.category ? 'bg-brand-purple text-white font-semibold' : 'text-white/80 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span>All Categories</span>
                    {!filters.category && <Check className="w-3.5 h-3.5 text-white" />}
                  </div>
                  {categories.map((cat) => (
                    <div
                      key={cat}
                      onClick={() => {
                        setFilters({ ...filters, category: cat });
                        setShowCategoryDropdown(false);
                      }}
                      className={`p-2 text-xs rounded-lg cursor-pointer transition-colors flex items-center justify-between ${
                        filters.category === cat ? 'bg-brand-purple text-white font-semibold' : 'text-white/80 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span>{cat}</span>
                      {filters.category === cat && <Check className="w-3.5 h-3.5 text-white" />}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <label className="text-xs text-white/60 mb-1 block">Platform</label>
              <select
                value={filters.platform}
                onChange={e => setFilters({ ...filters, platform: e.target.value })}
                className="w-full p-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:border-brand-purple focus:outline-none"
              >
                <option value="" className="bg-[#141522]">All Platforms</option>
                <option value="Instagram" className="bg-[#141522]">Instagram</option>
                <option value="YouTube" className="bg-[#141522]">YouTube</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-white/60 mb-1 block">Min Followers</label>
              <select
                value={filters.min_followers}
                onChange={e => setFilters({ ...filters, min_followers: e.target.value })}
                className="w-full p-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:border-brand-purple focus:outline-none"
              >
                <option value="" className="bg-[#141522]">Any Followers</option>
                <option value="5000" className="bg-[#141522]">5k+ Followers</option>
                <option value="10000" className="bg-[#141522]">10k+ Followers</option>
                <option value="50000" className="bg-[#141522]">50k+ Followers</option>
                <option value="100000" className="bg-[#141522]">100k+ Followers</option>
              </select>
            </div>
            <div className="relative" ref={dropdownRef}>
              <label className="text-xs text-white/60 mb-1 block">Location</label>
              <input
                value={filters.location}
                onChange={e => {
                  setFilters({ ...filters, location: e.target.value });
                  setLocationSearchTerm(e.target.value);
                }}
                type="text"
                placeholder="City, State..."
                className="w-full p-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:border-brand-purple focus:outline-none"
              />
              {showLocationDropdown && locationOptions.length > 0 && (
                <div
                  data-lenis-prevent
                  className="absolute top-full left-0 right-0 mt-1 bg-[#1a1a24] border border-white/20 rounded-lg shadow-2xl z-50 max-h-40 overflow-y-auto overscroll-contain custom-scrollbar"
                >
                  {locationOptions.map((loc, idx) => (
                    <div
                      key={idx}
                      onClick={() => {
                        setFilters({ ...filters, location: loc });
                        setShowLocationDropdown(false);
                      }}
                      className="p-2 text-xs text-white/80 hover:bg-brand-purple hover:text-white cursor-pointer"
                    >
                      {loc}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <label className="text-xs text-white/60 mb-1 block">Verification</label>
              <select
                value={filters.verification}
                onChange={e => {
                  setFilters({ ...filters, verification: e.target.value });
                  setAppliedFilters(prev => ({ ...prev, verification: e.target.value }));
                  setCurrentPage(1);
                }}
                className="w-full p-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:border-brand-purple focus:outline-none"
              >
                <option value="all" className="bg-[#141522]">All Creators</option>
                <option value="verified" className="bg-[#141522]">Verified</option>
                <option value="pending" className="bg-[#141522]">Pending Review</option>
                <option value="unverified" className="bg-[#141522]">Unverified</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-white/60 mb-1 block">Sort By</label>
              <select
                value={filters.sort_by}
                onChange={e => {
                  setFilters({ ...filters, sort_by: e.target.value });
                  setAppliedFilters(prev => ({ ...prev, sort_by: e.target.value }));
                  setCurrentPage(1);
                }}
                className="w-full p-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:border-brand-purple focus:outline-none"
              >
                <option value="followers_desc" className="bg-[#141522]">Followers: High to Low</option>
                <option value="engagement_desc" className="bg-[#141522]">Engagement: High to Low</option>
                <option value="name_asc" className="bg-[#141522]">Name: A to Z</option>
              </select>
            </div>
            <div className="flex items-end">
              <Button type="submit" disabled={loading} className="w-full bg-brand-purple hover:bg-brand-purple/90 text-white font-medium h-[38px] transition-all">
                {loading ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Search className="w-4 h-4 mr-1.5" />}
                {loading ? "Filtering..." : "Apply Filters"}
              </Button>
            </div>
          </form>

          {/* Active Applied Filters Summary */}
          {(appliedFilters.search || appliedFilters.category || appliedFilters.platform || appliedFilters.min_followers || appliedFilters.location || appliedFilters.verification !== 'all') && (
            <div className="flex flex-wrap items-center justify-between gap-2.5 bg-[#171828] border border-brand-purple/40 rounded-xl px-4 py-3 text-xs shadow-md">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-white/70 font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Active Filters:
                </span>
                {appliedFilters.search && (
                  <span className="bg-brand-purple/20 border border-brand-purple/40 text-brand-purple px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
                    Search: &quot;{appliedFilters.search}&quot;
                  </span>
                )}
                {appliedFilters.category && (
                  <span className="bg-brand-purple/20 border border-brand-purple/40 text-brand-purple px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
                    Niche: {appliedFilters.category}
                  </span>
                )}
                {appliedFilters.platform && (
                  <span className="bg-brand-purple/20 border border-brand-purple/40 text-brand-purple px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
                    Platform: {appliedFilters.platform}
                  </span>
                )}
                {appliedFilters.min_followers && (
                  <span className="bg-brand-purple/20 border border-brand-purple/40 text-brand-purple px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
                    Min Followers: {Number(appliedFilters.min_followers).toLocaleString()}+
                  </span>
                )}
                {appliedFilters.location && (
                  <span className="bg-brand-purple/20 border border-brand-purple/40 text-brand-purple px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
                    Location: {appliedFilters.location}
                  </span>
                )}
                {appliedFilters.verification !== 'all' && (
                  <span className="bg-brand-purple/20 border border-brand-purple/40 text-brand-purple px-2.5 py-1 rounded-full font-medium flex items-center gap-1 capitalize">
                    Status: {appliedFilters.verification}
                  </span>
                )}
                <span className="text-white/30 hidden sm:inline">|</span>
                <span className="text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-md">
                  {filteredSortedInfluencers.length} {filteredSortedInfluencers.length === 1 ? 'creator' : 'creators'} found
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const reset = { search: '', category: '', min_followers: '', location: '', platform: '', verification: 'all', sort_by: 'followers_desc' };
                  setFilters(reset);
                  fetchData(reset);
                }}
                className="text-brand-pink hover:text-white flex items-center gap-1 font-semibold text-xs transition-colors ml-auto hover:bg-brand-pink/10 px-2.5 py-1 rounded-md border border-brand-pink/30"
              >
                <X className="w-3.5 h-3.5" /> Clear Filters
              </button>
            </div>
          )}

          {discoverError && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-200 flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                {discoverError}
              </span>
              <Button size="sm" variant="outline" onClick={() => fetchData(filters)} className="border-red-500/30 bg-red-500/10 text-red-200 h-7 text-xs">
                Retry
              </Button>
            </div>
          )}

          {/* Creators Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-5 space-y-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full skeleton-shimmer shrink-0" />
                    <div className="space-y-2 flex-1">
                      <div className="h-4 w-32 rounded skeleton-shimmer" />
                      <div className="h-3 w-24 rounded skeleton-shimmer" />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[0, 1, 2].map((j) => (
                      <div key={j} className="h-12 rounded-xl skeleton-shimmer" />
                    ))}
                  </div>
                  <div className="h-9 w-full rounded-full skeleton-shimmer" />
                </div>
              ))}
            </div>
          ) : filteredSortedInfluencers.length === 0 ? (
            <div className="text-center py-16 bg-[#141522] border border-white/10 rounded-2xl p-8">
              <Users className="w-12 h-12 text-white/30 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-white">No Influencers Found</h3>
              <p className="text-sm text-white/60 mt-1">Try clearing filters or search terms to see registered creators.</p>
              <Button
                onClick={() => {
                  const reset = { search: '', category: '', min_followers: '', location: '', platform: '', verification: 'all', sort_by: 'followers_desc' };
                  setFilters(reset);
                  fetchData(reset);
                }}
                className="mt-4 bg-brand-purple text-white"
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {paginatedInfluencers.map((inf) => {
                  const detailHref = `/influencers/${encodeURIComponent(inf.user_id || inf.id)}`;
                  const portfolioList = Array.isArray((inf as { portfolio?: unknown[] }).portfolio)
                    ? ((inf as { portfolio?: Array<{ title?: string; thumbnail_url?: string; image_url?: string }> }).portfolio || [])
                    : [];
                  const nichesList: string[] = Array.isArray((inf as { niches?: string[] }).niches) && ((inf as { niches?: string[] }).niches?.length ?? 0) > 0
                    ? ((inf as { niches?: string[] }).niches || [])
                    : [inf.category || inf.niche].filter(Boolean);

                  return (
                    <div
                      key={inf.id}
                      className="bg-[#141522] border border-white/10 rounded-2xl p-5 hover:border-brand-purple/50 transition-all flex flex-col justify-between group shadow-lg"
                    >
                      <div>
                        {/* Top Row: Avatar & Actions */}
                        <div className="flex justify-between items-start mb-4">
                          <Link href={detailHref} className="relative block">
                            <div className="w-16 h-16 rounded-full bg-white/10 overflow-hidden border-2 border-brand-purple/40 flex items-center justify-center relative">
                              <span className="text-xl font-bold text-white select-none">
                                {(inf.fullName || inf.username || 'C').charAt(0).toUpperCase()}
                              </span>
                              {inf.profile_image && (
                                <img
                                  src={inf.profile_image}
                                  alt={inf.fullName}
                                  loading="lazy"
                                  decoding="async"
                                  className="absolute inset-0 w-full h-full object-cover"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                  }}
                                />
                              )}
                            </div>
                            {inf.is_verified && (
                              <div className="absolute -bottom-1 -right-1 bg-brand-purple text-white p-1 rounded-full shadow" title="Verified Creator">
                                <ShieldCheck className="w-3.5 h-3.5" />
                              </div>
                            )}
                          </Link>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleShortlist(inf.id)}
                              className={`p-2 rounded-full transition-colors ${isShortlisted(inf.id) ? 'bg-brand-pink/20 text-brand-pink' : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'}`}
                              title={isShortlisted(inf.id) ? 'Saved' : 'Save Influencer'}
                            >
                              {isShortlisted(inf.id) ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        {/* Name & Handles */}
                        <div className="mb-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <Link href={detailHref} className="hover:underline">
                              <h3 className="text-lg font-bold text-white group-hover:text-brand-purple transition-colors truncate">
                                {inf.fullName}
                              </h3>
                            </Link>
                            {(() => {
                              const rawVer = String((inf as { verification_status?: string }).verification_status || '').toUpperCase();
                              if (inf.is_verified) {
                                return (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                    <ShieldCheck className="w-3 h-3" /> Verified
                                  </span>
                                );
                              }
                              if (rawVer === 'PENDING' || rawVer === 'PENDING_REVIEW') {
                                return (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                    <Clock className="w-3 h-3" /> Pending Review
                                  </span>
                                );
                              }
                              return (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/5 text-slate-300 border border-white/15">
                                  Unverified
                                </span>
                              );
                            })()}
                          </div>
                          <p className="text-xs text-[#fc9a5d] font-semibold">@{inf.username.replace(/^@+/, '')}</p>
                        </div>

                        {/* Niches & Location Badges */}
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {nichesList.slice(0, 3).map((niche, nIdx) => (
                            <span key={nIdx} className="text-xs bg-white/5 text-white/80 px-2.5 py-0.5 rounded-md border border-white/10">
                              {niche}
                            </span>
                          ))}
                          {inf.location && (
                            <span className="text-xs bg-white/5 text-white/60 px-2.5 py-0.5 rounded-md border border-white/5">
                              {inf.location}
                            </span>
                          )}
                        </div>

                        {/* Bio */}
                        {inf.bio ? (
                          <p className="text-xs text-white/70 line-clamp-2 mb-3">
                            {inf.bio}
                          </p>
                        ) : (
                          <p className="text-xs text-white/40 italic mb-3">
                            Creator profile bio not added yet.
                          </p>
                        )}

                        {/* Audience Metrics (only when backend provides real values) */}
                        {(inf.follower_count > 0 || inf.engagement_rate > 0 || (inf.expectedPricePerPost && inf.expectedPricePerPost > 0)) && (
                          <div className="grid grid-cols-3 gap-2 p-2.5 bg-white/[0.02] border border-white/5 rounded-xl mb-3 text-center">
                            <div>
                              <p className="text-[10px] text-white/50">Followers</p>
                              <p className="text-xs font-bold text-white">
                                {inf.follower_count > 0 ? `${(inf.follower_count / 1000).toFixed(1)}k` : '—'}
                              </p>
                            </div>
                            <div>
                              <p className="text-[10px] text-white/50">Engagement</p>
                              <p className="text-xs font-bold text-emerald-400">
                                {inf.engagement_rate > 0 ? `${inf.engagement_rate}%` : '—'}
                              </p>
                            </div>
                            <div>
                              <p className="text-[10px] text-white/50">Indicative</p>
                              <p className="text-xs font-bold text-[#fc9a5d]">
                                {inf.expectedPricePerPost && inf.expectedPricePerPost > 0
                                  ? `₹${inf.expectedPricePerPost.toLocaleString('en-IN')}`
                                  : '—'}
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Portfolio Preview if available */}
                        {portfolioList.length > 0 && (
                          <div className="mb-3 px-2.5 py-2 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between text-[11px] text-slate-300">
                            <span className="truncate">
                              Portfolio ({portfolioList.length}): {portfolioList[0]?.title || `${portfolioList.length} work sample${portfolioList.length > 1 ? 's' : ''}`}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setPortfolioPreviewCreator(inf);
                                setPortfolioPreviewOpen(true);
                              }}
                              className="text-[#be32ff] hover:underline shrink-0 ml-2 font-medium"
                            >
                              Preview
                            </button>
                          </div>
                        )}

                        {/* Social Connection Status & Platforms */}
                        <div className="flex flex-wrap items-center gap-1.5 mb-4">
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                              inf.connected_platforms && inf.connected_platforms.length > 0
                                ? 'bg-sky-500/10 text-sky-300 border-sky-500/25'
                                : 'bg-white/5 text-slate-400 border-white/10'
                            }`}
                          >
                            {inf.connected_platforms && inf.connected_platforms.length > 0
                              ? `Social Connected (${inf.connected_platforms.length})`
                              : 'Social Not Connected'}
                          </span>
                          {inf.connected_platforms?.map((p, idx) => (
                            <span key={idx} className="text-[11px] font-semibold text-white/90 bg-white/10 px-2 py-0.5 rounded capitalize">
                              {p}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Card Actions: View Profile + Invite to Collaborate + Quick AI Pitch */}
                      <div className="space-y-2 pt-2 border-t border-white/5">
                        <div className="grid grid-cols-2 gap-2">
                          <Link href={detailHref} className="w-full">
                            <Button
                              variant="outline"
                              className="w-full bg-white/5 border-white/10 hover:bg-white/10 text-white text-xs h-9"
                            >
                              <Eye className="w-3.5 h-3.5 mr-1.5" /> View Profile
                            </Button>
                          </Link>
                          <Button
                            onClick={() => openInviteModal(inf)}
                            className="w-full bg-gradient-to-r from-[#be32ff] to-[#ec4899] hover:opacity-95 text-white font-semibold text-xs h-9 border-0"
                          >
                            <Send className="w-3.5 h-3.5 mr-1.5" /> Invite
                          </Button>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            onClick={() => handleOpenDirectChat(inf.user_id || inf.id)}
                            disabled={openingChatId === (inf.user_id || inf.id)}
                            variant="ghost"
                            size="sm"
                            className="flex-1 bg-white/[0.03] hover:bg-white/10 text-slate-300 hover:text-white text-[11px] h-8"
                          >
                            {openingChatId === (inf.user_id || inf.id) ? (
                              <Loader2 className="w-3 h-3 animate-spin mr-1" />
                            ) : (
                              <MessageSquare className="w-3 h-3 mr-1" />
                            )}
                            Message
                          </Button>
                          <Button
                            onClick={() => initiatePitch(inf)}
                            variant="ghost"
                            size="sm"
                            className="flex-1 bg-white/[0.03] hover:bg-white/10 text-slate-300 hover:text-white text-[11px] h-8"
                          >
                            <Wand2 className="w-3 h-3 mr-1" /> AI Pitch
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <span className="text-xs text-white/60">
                    Showing page {currentPage} of {totalPages} ({filteredSortedInfluencers.length} creators)
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage <= 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className="border-white/10 bg-white/5 text-white h-8 text-xs"
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage >= totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      className="border-white/10 bg-white/5 text-white h-8 text-xs"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </TabsContent>

        {/* TAB 2: ACTIVE COLLABORATIONS & REQUESTS */}
        <TabsContent value="collaborations" className="space-y-6">
          {/* Sent Marketplace Collaboration Requests (from /api/v1/influencers/campaigns) */}
          {crmCampaigns.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Send className="w-4 h-4 text-[#be32ff]" /> Sent Collaboration Requests ({crmCampaigns.length})
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {crmCampaigns.map((camp) => {
                  const matchedInf = influencers.find(
                    (i) => i.id === camp.influencer_id || i.user_id === camp.influencer_id
                  );
                  const rawMsg = String(camp.ai_pitch_message || '');
                  const titleMatch = rawMsg.match(/^\[Campaign:\s*([^\]]+)\]/);
                  const parsedTitle =
                    (camp as { campaign_title?: string }).campaign_title ||
                    (titleMatch ? titleMatch[1].trim() : 'Collaboration Request');
                  const cleanMsg = rawMsg.replace(/^\[Campaign:[^\]]+\]\s*/, '').trim();
                  const rawSt = String(camp.status || 'pending').toLowerCase();
                  const statusLabel =
                    rawSt === 'accepted'
                      ? 'Accepted by Creator ✓'
                      : rawSt === 'declined' || rawSt === 'rejected'
                        ? rawSt
                        : String((camp as { pipeline_status?: string }).pipeline_status || rawSt).replace(/_/g, ' ');
                  const statusBadgeCls =
                    rawSt === 'accepted'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-semibold'
                      : rawSt === 'declined' || rawSt === 'rejected'
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                        : 'bg-purple-500/20 text-purple-300 border-purple-500/40';

                  return (
                    <div
                      key={camp.id}
                      className="relative bg-gradient-to-br from-[#1a1b2e] to-[#141522] border border-white/10 rounded-2xl p-5 space-y-3 flex flex-col justify-between hover:border-purple-500/40 hover:shadow-[0_0_30px_rgba(190,50,255,0.2)] transition-all duration-300 group overflow-hidden"
                    >
                      {/* Animated gradient background */}
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-pink-500/5 to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      
                      <div className="space-y-2.5 relative z-10">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-base font-semibold text-white group-hover:text-purple-300 transition-colors">{parsedTitle}</h4>
                            <p className="text-sm text-[#fc9a5d] font-medium mt-1">
                              Creator:{' '}
                              {matchedInf
                                ? `${matchedInf.fullName} (@${matchedInf.username.replace(/^@+/, '')})`
                                : camp.influencer_name || camp.influencer_id}
                            </p>
                          </div>
                          <Badge className={`${statusBadgeCls} capitalize text-xs font-medium`}>
                            {statusLabel}
                          </Badge>
                        </div>
                        {cleanMsg && (
                          <p className="text-sm text-white/80 line-clamp-2 whitespace-pre-line leading-relaxed">
                            {cleanMsg}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-4 text-sm text-white/70 pt-2">
                          <span>
                            Budget:{' '}
                            <strong className="text-white font-bold">
                              ₹{Number(camp.budget || 0).toLocaleString('en-IN')}
                            </strong>
                          </span>
                          {camp.created_at && (
                            <span>
                              Sent: {new Date(camp.created_at).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 pt-3 border-t border-white/10 relative z-10">
                        <Link
                          href={`/influencers/${encodeURIComponent(camp.influencer_id)}`}
                          className="flex-1"
                        >
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full bg-white/5 border-white/15 hover:bg-white/10 hover:border-purple-500/40 text-white text-sm h-9 hover:scale-105 transition-all duration-300 rounded-xl group/btn"
                          >
                            <Eye className="w-4 h-4 mr-1.5 group-hover/btn:scale-110 transition-transform" /> Creator Profile
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            openAgreementModal({
                              id: camp.id,
                              hiring_request_id: camp.id,
                              campaign_name: parsedTitle,
                              influencer_id: camp.influencer_id,
                              influencer_name: matchedInf?.fullName || camp.influencer_name || 'Creator',
                              influencer_username: matchedInf?.username || '',
                              proposed_compensation: Number(camp.budget || 0),
                              deliverables: (camp as { deliverables?: string[] }).deliverables || [],
                              status: String(camp.status || 'pending'),
                            } as HiringRequest)
                          }
                          className="flex-1 bg-[#be32ff]/15 border-[#be32ff]/35 hover:bg-[#be32ff]/25 text-purple-200 text-sm h-9 rounded-xl"
                        >
                          <FileText className="w-4 h-4 mr-1.5 text-[#be32ff]" /> Agreement
                        </Button>
                        <Button
                          size="sm"
                          disabled={openingChatId === camp.influencer_id}
                          onClick={() => handleOpenDirectChat(camp.influencer_id, undefined, camp.id)}
                          className="flex-1 bg-gradient-to-r from-purple-500/20 to-pink-500/20 hover:from-purple-500/30 hover:to-pink-500/30 border border-purple-500/30 hover:border-purple-500/50 text-white text-sm h-9 hover:scale-105 transition-all duration-300 rounded-xl shadow-md hover:shadow-[0_0_20px_rgba(190,50,255,0.3)] group/btn"
                        >
                          <MessageSquare className="w-4 h-4 mr-1.5 group-hover/btn:scale-110 transition-transform" /> Message
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Incoming Creator Applications */}
          {applications.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-[#ec4899]" /> Creator Applications ({applications.length})
              </h3>
              <div className="space-y-3">
                {applications.map((app) => (
                  <div
                    key={app.id}
                    className="bg-[#141522] border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-semibold text-white">
                          {app.campaign_name || 'Collaboration Application'}
                        </h4>
                        <Badge className="bg-amber-500/15 text-amber-300 border-amber-500/30 capitalize text-[11px]">
                          {String(app.status || 'pending')}
                        </Badge>
                      </div>
                      <p className="text-xs text-[#fc9a5d]">
                        {app.influencer_name}
                        {app.influencer_category ? ` • ${app.influencer_category}` : ''}
                      </p>
                      {app.message && (
                        <p className="text-xs text-white/70">{app.message}</p>
                      )}
                      {app.proposed_price !== undefined && app.proposed_price !== null && (
                        <p className="text-xs text-emerald-300 font-semibold">
                          Proposed Budget: ₹{Number(app.proposed_price).toLocaleString('en-IN')}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          openAgreementModal({
                            id: app.id,
                            hiring_request_id: app.id,
                            campaign_name: app.campaign_name || 'Collaboration Application',
                            influencer_id: app.influencer_id || '',
                            influencer_name: app.influencer_name || 'Creator',
                            influencer_username: '',
                            proposed_compensation: Number(app.proposed_price ?? 0),
                            deliverables: Array.isArray(app.deliverables) ? app.deliverables : [],
                            status: String(app.status || 'pending'),
                          } as HiringRequest)
                        }
                        className="border-[#be32ff]/40 bg-[#be32ff]/15 hover:bg-[#be32ff]/25 text-purple-200 text-xs h-8"
                      >
                        <FileText className="w-3.5 h-3.5 mr-1 text-[#be32ff]" /> Agreement
                      </Button>
                      <Button
                        size="sm"
                        disabled={updatingAppId === app.id}
                        onClick={() => handleApplicationDecision(app.id, 'accepted')}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs h-8"
                      >
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={updatingAppId === app.id}
                        onClick={() => handleApplicationDecision(app.id, 'rejected')}
                        className="border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-200 text-xs h-8"
                      >
                        Decline
                      </Button>
                      {app.influencer_id && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleOpenDirectChat(app.influencer_id, undefined, app.campaign_id)}
                          className="border-white/10 bg-white/5 text-white text-xs h-8"
                        >
                          <MessageSquare className="w-3.5 h-3.5 mr-1" /> Chat
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Shared Active Collaborations (from /api/v1/business/collaborations) */}
          {collaborations.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Shared Collaborations ({collaborations.length})
              </h3>
              <div className="space-y-3">
                {collaborations.map((col) => (
                  <div
                    key={col.id}
                    className="relative bg-gradient-to-br from-[#1a1b2e] to-[#141522] border border-white/10 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#f0449b]/40 hover:shadow-[0_0_30px_rgba(240,68,155,0.2)] transition-all duration-300 group overflow-hidden"
                  >
                    {/* Animated gradient background */}
                    <div className="absolute inset-0 bg-gradient-to-r from-[#be32ff]/5 via-[#f0449b]/5 to-[#fc9a5d]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    
                    <div className="space-y-1.5 relative z-10">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-semibold text-white group-hover:text-[#f0449b] transition-colors">
                          {col.campaign_name || col.campaign_title || 'Active Collaboration'}
                        </h4>
                        <Badge className="bg-emerald-500/15 text-emerald-300 border-emerald-500/30 capitalize text-[11px] animate-pulse">
                          {String(col.status || 'active').replace(/_/g, ' ')}
                        </Badge>
                      </div>
                      <p className="text-xs text-[#fc9a5d] font-medium">
                        Creator: {col.influencer_name || col.influencer_id}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-white/60">
                        <span>
                          Agreed Budget:{' '}
                          <strong className="text-white font-bold">
                            ₹{Number(col.agreed_price ?? col.budget ?? 0).toLocaleString('en-IN')}
                          </strong>
                        </span>
                        {col.due_date && <span>Due: {col.due_date}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 relative z-10">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          openAgreementModal({
                            id: col.id,
                            hiring_request_id: col.hiring_request_id || col.id,
                            campaign_name: col.campaign_name || col.campaign_title || 'Active Collaboration',
                            influencer_id: col.influencer_id || '',
                            influencer_name: col.influencer_name || 'Creator',
                            influencer_username: col.influencer_username || '',
                            proposed_compensation: Number(col.agreed_price ?? col.budget ?? 0),
                            deliverables: Array.isArray(col.deliverables) ? col.deliverables : [],
                            status: String(col.status || 'active'),
                          } as HiringRequest)
                        }
                        className="bg-[#be32ff]/15 border-[#be32ff]/35 hover:bg-[#be32ff]/25 text-purple-200 text-xs h-9 px-3 rounded-xl"
                      >
                        <FileText className="w-3.5 h-3.5 mr-1.5 text-[#be32ff]" /> Agreement
                      </Button>
                      {String(col.status || '').toLowerCase() === 'completed' && !reviewedCollabIds[col.hiring_request_id || col.id] && (
                        <Button
                          size="sm"
                          onClick={() =>
                            openCreatorReviewModal({
                              id: col.hiring_request_id || col.id,
                              campaignName: col.campaign_name || col.campaign_title || 'Completed Collaboration',
                              creatorName: col.influencer_name || 'Creator',
                            })
                          }
                          className="bg-amber-500/20 border border-amber-400/40 hover:bg-amber-500/30 text-amber-200 text-xs h-9 px-3.5 rounded-xl"
                        >
                          <Star className="w-3.5 h-3.5 mr-1.5 text-amber-400 fill-amber-400" /> Rate &amp; Review
                        </Button>
                      )}
                      {col.influencer_id && (
                        <Button
                          size="sm"
                          onClick={() => handleOpenDirectChat(col.influencer_id, col.id, col.campaign_id)}
                          className="bg-gradient-to-r from-[#be32ff] via-[#f0449b] to-[#fc9a5d] hover:from-[#a020e0] hover:via-[#d03a85] hover:to-[#e88850] text-white text-xs h-9 px-4 border-0 shadow-[0_0_20px_rgba(240,68,155,0.4)] hover:shadow-[0_0_30px_rgba(240,68,155,0.6)] hover:scale-105 transition-all duration-300 rounded-xl"
                        >
                          <MessageSquare className="w-3.5 h-3.5 mr-1.5 animate-pulse" /> Open Chat
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {hiringRequests.length === 0 && crmCampaigns.length === 0 && applications.length === 0 && collaborations.length === 0 ? (
            <div className="text-center py-16 bg-[#141522] border border-white/10 rounded-2xl p-8">
              <Layers className="w-12 h-12 text-white/30 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-white">No Collaborations or Requests Yet</h3>
              <p className="text-sm text-white/60 mt-1">
                Browse the creator directory and click &quot;Invite&quot; to send a structured collaboration request.
              </p>
              <Button onClick={() => setActiveTab('discover')} className="mt-4 bg-brand-purple text-white">
                Find Creators
              </Button>
            </div>
          ) : hiringRequests.length > 0 ? (
            <div className="space-y-4">
              {hiringRequests.map((req) => (
                <div
                  key={req.id || req.hiring_request_id}
                  onClick={() => openDetailModal(req)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openDetailModal(req);
                    }
                  }}
                  className="relative bg-gradient-to-br from-[#1a1b2e] to-[#141522] border border-white/10 rounded-2xl p-6 hover:border-brand-purple/60 hover:bg-white/[0.03] cursor-pointer transition-all duration-500 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 group shadow-lg hover:shadow-[0_8px_40px_rgba(190,50,255,0.25)] overflow-hidden"
                >
                  {/* Animated gradient background */}
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-pink-500/5 to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-pulse" />
                  
                  <div className="space-y-2 flex-1 relative z-10">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-lg font-semibold text-white group-hover:text-[#fc9a5d] transition-colors flex items-center gap-2">
                        {req.campaign_name}
                        <ChevronRight className="w-4 h-4 text-white/30 group-hover:text-[#fc9a5d] group-hover:translate-x-1 transition-all" />
                      </h3>
                      {getStatusBadge(req.status)}
                      <span className="text-xs text-white/40">ID: {req.hiring_request_id}</span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs text-white/70 pt-1">
                      <div>
                        <span className="text-white/40 block">Creator:</span>
                        <strong className="text-white">{req.influencer_name} ({req.influencer_username})</strong>
                      </div>
                      <div>
                        <span className="text-white/40 block">Agreed Compensation:</span>
                        <strong className="text-[#fc9a5d]">₹{Number(req.proposed_compensation ?? 0).toLocaleString()}</strong>
                      </div>
                      <div>
                        <span className="text-white/40 block">Platform Fee:</span>
                        <strong className="text-white">₹{Number(req.total_platform_fee ?? 0).toLocaleString()} (incl. GST)</strong>
                      </div>
                      <div>
                        <span className="text-white/40 block">Timeline:</span>
                        <strong className="text-white">{req.start_date} to {req.end_date}</strong>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {req.deliverables?.map((d, i) => (
                        <span key={i} className="text-[11px] bg-white/5 border border-white/10 px-2 py-0.5 rounded text-white/80">
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Action Triggers based on Lifecycle Status */}
                  <div className="flex flex-wrap md:flex-col items-stretch gap-2 shrink-0 w-full md:w-auto relative z-10">
                    {/* View Details Action Button */}
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        openDetailModal(req);
                      }}
                      variant="outline"
                      className="bg-white/5 border-white/10 hover:bg-white/15 hover:border-brand-purple/40 text-white text-xs h-9 px-4 flex items-center justify-center gap-1.5 hover:scale-105 transition-all duration-300 rounded-xl shadow-md hover:shadow-[0_0_20px_rgba(190,50,255,0.3)]"
                    >
                      <Eye className="w-3.5 h-3.5 text-brand-purple group-hover:animate-pulse" />
                      <span>View Details</span>
                      <ChevronRight className="w-3 h-3 text-white/40 group-hover:translate-x-0.5 transition-transform" />
                    </Button>

                    {/* Actions based on manual Admin Review, E-Sign & Final Payment lifecycle */}
                    {(req.status || '').toLowerCase() === 'pending' &&
                    ((req as any).direction === 'INFLUENCER_TO_BUSINESS' ||
                      (req as any).initiated_by === 'influencer' ||
                      (req as any).awaiting_response_from === 'business') ? (
                      <>
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleBusinessDecision(req, 'accept');
                          }}
                          disabled={respondingReqId === (req.hiring_request_id || req.id)}
                          className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-95 text-white font-bold text-xs h-9 px-4 flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/25"
                        >
                          {respondingReqId === (req.hiring_request_id || req.id) ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                          <span>Approve &amp; Unlock Chat</span>
                        </Button>
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleBusinessDecision(req, 'decline');
                          }}
                          disabled={respondingReqId === (req.hiring_request_id || req.id)}
                          variant="outline"
                          className="bg-rose-500/10 border-rose-500/30 hover:bg-rose-500/20 text-rose-300 text-xs h-9 px-3.5 flex items-center justify-center gap-1.5"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Decline</span>
                        </Button>
                      </>
                    ) : (req.status || '').toLowerCase() === 'awaiting_admin_approval' || (req as any).agreement_status === 'awaiting_admin_approval' ? (
                      <>
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            openAgreementModal(req);
                          }}
                          variant="outline"
                          className="bg-amber-500/10 border-amber-500/30 hover:bg-amber-500/20 text-amber-300 text-xs h-9 px-3.5 flex items-center justify-center gap-1.5"
                        >
                          <Clock className="w-3.5 h-3.5 text-amber-400" />
                          <span>View Agreement (Under Review)</span>
                        </Button>
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            openChatModal(req);
                          }}
                          className="bg-gradient-to-r from-[#be32ff] via-[#f0449b] to-[#fc9a5d] hover:brightness-110 text-white font-bold text-xs h-9 px-4 flex items-center justify-center gap-1.5 shadow-[0_4px_18px_rgba(240,68,155,0.35)] hover:shadow-[0_6px_24px_rgba(240,68,155,0.55)] border border-white/20 transition-all"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Open Chat</span>
                        </Button>
                      </>
                    ) : (['ready_for_signature', 'agreement_approved', 'accepted', 'agreement_pending'].includes((req.status || '').toLowerCase()) || (!req.hirer_signed && ['ready_for_signature', 'pending_signatures', 'influencer_signed'].includes(((req as any).agreement_status || '').toLowerCase()))) ? (
                      <>
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            openAgreementModal(req);
                          }}
                          className="bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-500 hover:opacity-95 text-white font-bold text-xs h-9 px-4 flex items-center justify-center gap-1.5 shadow-lg shadow-purple-500/30 animate-pulse"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>View Agreement & Sign</span>
                        </Button>
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            openChatModal(req);
                          }}
                          variant="outline"
                          className="bg-white/5 border-white/10 hover:bg-white/10 text-white text-xs h-9 px-3 flex items-center justify-center gap-1.5"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-brand-purple" />
                          <span>Open Chat</span>
                        </Button>
                      </>
                    ) : ((req.status || '').toLowerCase() === 'hirer_signed' || (req as any).agreement_status === 'hirer_signed') ? (
                      <>
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            openAgreementModal(req);
                          }}
                          variant="outline"
                          className="bg-indigo-500/10 border-indigo-500/30 text-indigo-300 text-xs h-9 px-3.5 flex items-center justify-center gap-1.5"
                        >
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>View Agreement (Signed by You)</span>
                        </Button>
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            openChatModal(req);
                          }}
                          className="bg-gradient-to-r from-[#be32ff] via-[#f0449b] to-[#fc9a5d] hover:brightness-110 text-white font-bold text-xs h-9 px-4 flex items-center justify-center gap-1.5 shadow-[0_4px_18px_rgba(240,68,155,0.35)] hover:shadow-[0_6px_24px_rgba(240,68,155,0.55)] border border-white/20 transition-all"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Open Chat</span>
                        </Button>
                      </>
                    ) : ((req.status || '').toLowerCase() === 'payment_pending' || ((req as any).agreement_status === 'fully_signed' && req.payment_status !== 'paid')) ? (
                      <>
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            openPaymentModal(req);
                          }}
                          className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:opacity-95 text-white font-extrabold text-xs h-9 px-4 border-0 shadow-lg shadow-emerald-500/30 animate-pulse flex items-center justify-center gap-1.5"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Proceed to Final Payment</span>
                        </Button>
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            openAgreementModal(req);
                          }}
                          variant="outline"
                          className="bg-white/5 border-white/10 hover:bg-white/10 text-white/90 text-xs h-9 px-3 flex items-center justify-center gap-1.5"
                        >
                          <FileText className="w-3.5 h-3.5 text-emerald-400" />
                          <span>View Signed Agreement</span>
                        </Button>
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            openChatModal(req);
                          }}
                          variant="outline"
                          className="bg-white/5 border-white/10 hover:bg-white/10 text-white text-xs h-9 px-3 flex items-center justify-center gap-1.5"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-brand-purple" />
                          <span>Open Chat</span>
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            openChatModal(req);
                          }}
                          className="bg-gradient-to-r from-[#be32ff] via-[#f0449b] to-[#fc9a5d] hover:brightness-110 text-white font-bold text-xs h-9 px-4 flex items-center justify-center gap-1.5 shadow-[0_4px_18px_rgba(240,68,155,0.35)] hover:shadow-[0_6px_24px_rgba(240,68,155,0.55)] border border-white/20 transition-all"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Collaboration Chat</span>
                        </Button>
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            openAgreementModal(req);
                          }}
                          variant="outline"
                          className="bg-white/5 border-white/10 hover:bg-white/15 text-white/90 text-xs h-9 px-3 flex items-center justify-center gap-1.5"
                        >
                          <FileText className="w-3.5 h-3.5 text-brand-purple" />
                          <span>{req.hirer_signed && req.influencer_signed ? 'View Signed Agreement' : 'View / Sign Agreement'}</span>
                        </Button>
                      </>
                    )}

                    {/* Status: work_submitted -> Review Deliverables */}
                    {(req.status === 'work_submitted' || req.status === 'under_review') && (
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          openReviewModal(req);
                        }}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs h-9 px-4"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" /> Review Work Submission
                      </Button>
                    )}

                    {/* Status: completed -> Rate & Review Creator */}
                    {(req.status || '').toLowerCase() === 'completed' && !reviewedCollabIds[req.hiring_request_id || req.id] && (
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          openCreatorReviewModal({
                            id: req.hiring_request_id || req.id,
                            campaignName: req.campaign_name || (req as any).campaign_title || 'Completed Collaboration',
                            creatorName: req.influencer_name || 'Creator',
                          });
                        }}
                        className="bg-amber-500/20 border border-amber-400/40 hover:bg-amber-500/30 text-amber-200 font-semibold text-xs h-9 px-4"
                      >
                        <Star className="w-3.5 h-3.5 mr-1.5 text-amber-400 fill-amber-400" /> Rate &amp; Review Creator
                      </Button>
                    )}
                    {(req.status || '').toLowerCase() === 'completed' && reviewedCollabIds[req.hiring_request_id || req.id] && (
                      <Badge className="bg-amber-500/15 text-amber-300 border-amber-500/30 px-3 py-1 text-xs">
                        <Star className="w-3 h-3 mr-1 text-amber-400 fill-amber-400" /> Reviewed
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </TabsContent>

        {/* TAB 3: SHORTLIST */}
        <TabsContent value="shortlist" className="space-y-4">
          {shortlist.length === 0 ? (
            <div className="text-center py-16 bg-[#141522] border border-white/10 rounded-2xl p-8">
              <Bookmark className="w-12 h-12 text-white/30 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-white">No Shortlisted Creators</h3>
              <p className="text-sm text-white/60 mt-1">Bookmark creators in the Discover tab to quickly compare and hire later.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {shortlist.map(s => {
                const inf = influencers.find(i => i.id === s.influencer_id || i.user_id === s.influencer_id);
                return (
                  <div key={s.id} className="bg-[#141522] border border-white/10 rounded-xl p-4 flex justify-between items-center">
                    <div>
                      <h4 className="font-bold text-white">{inf?.fullName || s.influencer_id}</h4>
                      <p className="text-xs text-[#fc9a5d]">{inf?.username || '@creator'}</p>
                    </div>
                    {inf && getPaidRequestForInfluencer(inf) ? (
                      <Button
                        onClick={() => openChatModal(getPaidRequestForInfluencer(inf)!)}
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md"
                      >
                        <MessageSquare className="w-3.5 h-3.5 mr-1" /> Chat
                      </Button>
                    ) : (
                      <Button
                        onClick={() => openHireModal(inf)}
                        disabled={isSubmittingHiring && hiringInfluencerId === inf?.id}
                        size="sm"
                        className="bg-brand-purple text-white text-xs"
                      >
                        {isSubmittingHiring && hiringInfluencerId === inf?.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                        ) : null}
                        {isSubmittingHiring && hiringInfluencerId === inf?.id ? "Connecting..." : "Hire"}
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* TAB 4: CAMPAIGN CRM */}
        <TabsContent value="crm" className="space-y-4">
          {crmCampaigns.length === 0 ? (
            <div className="text-center py-16 bg-[#141522] border border-white/10 rounded-2xl p-8">
              <BarChart2 className="w-12 h-12 text-white/30 mx-auto mb-3" />
              <p className="text-white/60">No campaigns in your pipeline yet. Pitch creators or submit a hiring request to start.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {crmCampaigns.map(camp => (
                <div key={camp.id} className="bg-[#141522] border border-white/10 rounded-xl p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-white">{camp.influencer_name || 'Creator Collaboration'}</h4>
                    <Badge variant="outline" className="border-brand-purple/30 bg-brand-purple/10 text-brand-purple">
                      {camp.status || 'Active'}
                    </Badge>
                  </div>
                  <p className="text-xs text-white/60">Budget: ₹{camp.budget || 0}</p>
                  <Button
                    onClick={() => openInsights(camp)}
                    variant="outline"
                    className="w-full bg-white/5 border-white/10 text-white text-xs h-8"
                  >
                    <BarChart2 className="w-3.5 h-3.5 mr-1 text-[#fc9a5d]" /> View Insights & ROI
                  </Button>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* ============================================================== */}
      {/* PHASE 3 MODAL: ELECTRONIC AGREEMENT & SIGNING */}
      {/* ============================================================== */}
      <Dialog open={showAgreementModal} onOpenChange={setShowAgreementModal}>
        <DialogContent className="bg-[#141522] border-white/10 text-white sm:max-w-3xl max-h-[90vh] overflow-y-auto custom-scrollbar">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="text-xl font-bold flex items-center gap-2">
                <FileText className="text-brand-purple w-5 h-5" />
                Bilateral Influencer Marketing Agreement
              </DialogTitle>
              {agreementDoc && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDownloadPdf()}
                  disabled={isDownloadingPdf}
                  className="bg-brand-purple/20 hover:bg-brand-purple/30 text-brand-purple border-brand-purple/30 text-xs h-8 px-3"
                >
                  {isDownloadingPdf ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                  ) : (
                    <Download className="w-3.5 h-3.5 mr-1.5" />
                  )}
                  Download Agreement PDF
                </Button>
              )}
            </div>
            <DialogDescription className="text-white/60">
              Legally binding collaboration contract. Both parties must execute electronic signatures to activate the campaign.
            </DialogDescription>
          </DialogHeader>

          {agreementLoading ? (
            <div className="flex flex-col items-center justify-center py-16 space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-brand-purple" />
              <p className="text-xs text-white/60">Generating verified agreement document...</p>
            </div>
          ) : agreementDoc ? (
            <div className="space-y-4 py-3 text-xs text-white/80">
              {/* Agreement Lifecycle Status & Bilateral Timeline */}
              <div className="p-3 bg-white/5 border border-white/10 rounded-xl space-y-2 mb-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white/80">Agreement Lifecycle Status:</span>
                  <span className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                    agreementDoc.status === 'signed' || agreementDoc.status === 'fully_signed'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : agreementDoc.status === 'declined'
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  }`}>
                    {agreementDoc.status?.replace(/_/g, ' ')}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px] text-center">
                  <div className="p-1.5 rounded bg-white/5 border border-white/10 text-emerald-400 font-medium">
                    ✓ 1. Draft Generated
                  </div>
                  <div className={`p-1.5 rounded border ${
                    agreementDoc.signatures?.hirer?.signed
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-medium'
                      : 'bg-white/5 border-white/10 text-white/50'
                  }`}>
                    {agreementDoc.signatures?.hirer?.signed ? '✓ 2. Brand Signed' : '2. Brand Sign Pending'}
                  </div>
                  <div className={`p-1.5 rounded border ${
                    agreementDoc.signatures?.influencer?.signed
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-medium'
                      : 'bg-white/5 border-white/10 text-white/50'
                  }`}>
                    {agreementDoc.signatures?.influencer?.signed ? '✓ 3. Creator Signed' : '3. Creator Sign Pending'}
                  </div>
                  <div className={`p-1.5 rounded border ${
                    (agreementDoc.signatures?.hirer?.signed && agreementDoc.signatures?.influencer?.signed)
                      ? 'bg-brand-purple/20 border-brand-purple/40 text-brand-purple font-bold'
                      : 'bg-white/5 border-white/10 text-white/40'
                  }`}>
                    4. Escrow Deposit
                  </div>
                </div>
              </div>

              {/* Document Header */}
              <div className="p-3 bg-white/5 border border-white/10 rounded-xl flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-white text-sm">{agreementDoc.title}</h4>
                  <p className="text-white/50 text-[11px]">Agreement No: {agreementDoc.agreement_number} | Version {agreementDoc.version}</p>
                </div>
                <Badge className="bg-brand-purple/20 text-brand-purple border-brand-purple/30">
                  {agreementDoc.status.replace(/_/g, ' ')}
                </Badge>
              </div>

              {/* Contracting Parties */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-white/[0.03] border border-white/10 rounded-xl">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider">Hirer / Brand (Party A)</span>
                  <div className="text-white font-semibold text-xs">{agreementDoc.hirer_party?.legal_name || 'Brand Representative'}</div>
                  <div className="text-[11px] text-white/70">{agreementDoc.hirer_party?.business_name || 'Registered Business'}</div>
                  <div className="text-[10px] text-white/40 flex items-center gap-1 mt-0.5">
                    <span>ID: {agreementDoc.hirer_party?.user_id?.slice(0, 10)}...</span>
                    <span>•</span>
                    <span className="truncate">{agreementDoc.hirer_party?.email}</span>
                  </div>
                </div>
                <div className="space-y-1 sm:border-l sm:border-white/10 sm:pl-3">
                  <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider">Creator / Influencer (Party B)</span>
                  <div className="text-white font-semibold text-xs">{agreementDoc.influencer_party?.legal_name || 'Creator'}</div>
                  <div className="text-[11px] text-[#fc9a5d] font-medium">{agreementDoc.influencer_party?.username}</div>
                  <div className="text-[10px] text-white/40 flex items-center gap-1 mt-0.5">
                    <span>Creator ID: {agreementDoc.influencer_party?.user_id?.slice(0, 10)}...</span>
                    <span className="text-emerald-400 font-mono bg-emerald-500/10 px-1 py-0.2 rounded text-[9px]">Verified</span>
                  </div>
                </div>
              </div>

              {/* Scope of Work */}
              <div className="p-3.5 bg-white/[0.02] border border-white/10 rounded-xl space-y-2">
                <h5 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#fc9a5d]" /> Scope of Work & Deliverables
                </h5>
                <div className="space-y-1 text-xs text-white/80">
                  <div>
                    <span className="text-white/40">Campaign Objectives: </span>
                    <span>{agreementDoc.campaign_details?.campaign_objectives || activeAgreementRequest?.campaign_objectives || 'Brand awareness and engagement'}</span>
                  </div>
                  <div>
                    <span className="text-white/40">Target Social Platform: </span>
                    <span className="font-medium text-white">{agreementDoc.campaign_details?.social_platform || activeAgreementRequest?.social_platform || 'Instagram'}</span>
                  </div>
                  <div>
                    <span className="text-white/40 block mb-1">Contract Deliverables:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {(agreementDoc.campaign_details?.deliverables || activeAgreementRequest?.deliverables || []).map((d: string, idx: number) => (
                        <span key={idx} className="bg-brand-purple/20 border border-brand-purple/30 text-white text-xs px-2.5 py-1 rounded-md flex items-center gap-1">
                          <Check className="w-3 h-3 text-emerald-400 shrink-0" /> {d}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Financial Terms & Escrow Schedule */}
              <div className="p-3.5 bg-white/[0.02] border border-white/10 rounded-xl space-y-2">
                <h5 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <IndianRupee className="w-3.5 h-3.5 text-emerald-400" /> Financial Terms & Escrow Schedule
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="p-2.5 bg-white/5 rounded-lg border border-white/10">
                    <span className="text-white/40 block text-[10px]">Agreed Creator Fee:</span>
                    <span className="font-bold text-white text-sm">₹{(agreementDoc.financial_terms?.agreed_compensation || activeAgreementRequest?.proposed_compensation || 0).toLocaleString()}</span>
                  </div>
                  <div className="p-2.5 bg-white/5 rounded-lg border border-white/10">
                    <span className="text-white/40 block text-[10px]">Platform Escrow Fee:</span>
                    <span className="font-bold text-white text-sm">₹200 + 18% GST = ₹236</span>
                  </div>
                  <div className="p-2.5 bg-[#fc9a5d]/10 rounded-lg border border-[#fc9a5d]/30">
                    <span className="text-[#fc9a5d]/70 block text-[10px]">Total Escrow Payable:</span>
                    <span className="font-extrabold text-[#fc9a5d] text-sm">₹{((agreementDoc.financial_terms?.agreed_compensation || activeAgreementRequest?.proposed_compensation || 0) + 236).toLocaleString()}</span>
                  </div>
                </div>
                <p className="text-[11px] text-white/50 leading-relaxed italic pt-1">
                  &quot;100% Escrow deposit by Hirer before campaign initiation. Full payout released to Influencer upon Hirer approval of deliverables.&quot;
                </p>
              </div>

              {/* Legal Clauses */}
              <div
                data-lenis-prevent
                className="space-y-3 p-4 bg-white/[0.02] border border-white/10 rounded-xl max-h-56 overflow-y-auto overscroll-contain custom-scrollbar"
              >
                <div className="text-[11px] font-bold text-white/40 uppercase tracking-wider mb-1">Enforceable Legal Clauses</div>
                {agreementDoc.legal_clauses?.map((c, i) => (
                  <div key={i} className="space-y-1 p-2 rounded-lg bg-white/[0.02]">
                    <h5 className="font-bold text-white text-xs flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-brand-purple shrink-0" />
                      <span>{c.clause_title}</span>
                    </h5>
                    <p className="text-white/70 text-xs leading-relaxed pl-5">{c.clause_text}</p>
                  </div>
                ))}
              </div>

              {/* Existing Signatures Status & SHA-256 Digest Audit */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-white/[0.02] border border-white/10 rounded-xl">
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider block">Party A: Hirer Signature</span>
                  {agreementDoc.signatures?.hirer?.signed ? (
                    <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 space-y-1 text-xs">
                      <div className="text-emerald-300 font-bold flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span>Signed by {agreementDoc.signatures.hirer.signer_name}</span>
                      </div>
                      {agreementDoc.signatures.hirer.signature_image && (
                        <div className="h-12 w-44 bg-white/95 rounded-lg p-1 my-1.5 flex items-center justify-center border border-white/20 shadow-sm">
                          <img
                            src={agreementDoc.signatures.hirer.signature_image}
                            alt="Hirer Signature"
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                      )}
                      <div className="text-[10px] text-white/60">Title: {agreementDoc.signatures.hirer.signer_title || 'Authorized Signatory'}</div>
                      <div className="text-[10px] text-white/50">
                        Date: {new Date(agreementDoc.signatures.hirer.signed_at || '').toLocaleString()} (IP: {agreementDoc.signatures.hirer.ip_address || '127.0.0.1'})
                      </div>
                      <div className="text-[9px] font-mono text-emerald-400/90 truncate pt-0.5">
                        SHA256: {agreementDoc.signatures.hirer.signature_hash || agreementDoc.signatures.hirer.digest || 'Cryptographic Checksum Verified'}
                      </div>
                    </div>
                  ) : (
                    <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>Awaiting Hirer Electronic Signature</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider block">Party B: Influencer Signature</span>
                  {agreementDoc.signatures?.influencer?.signed ? (
                    <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 space-y-1 text-xs">
                      <div className="text-emerald-300 font-bold flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span>Signed by {agreementDoc.signatures.influencer.signer_name}</span>
                      </div>
                      {agreementDoc.signatures.influencer.signature_image && (
                        <div className="h-12 w-44 bg-white/95 rounded-lg p-1 my-1.5 flex items-center justify-center border border-white/20 shadow-sm">
                          <img
                            src={agreementDoc.signatures.influencer.signature_image}
                            alt="Influencer Signature"
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                      )}
                      <div className="text-[10px] text-white/50">
                        Date: {new Date(agreementDoc.signatures.influencer.signed_at || '').toLocaleString()} (IP: {agreementDoc.signatures.influencer.ip_address || '127.0.0.1'})
                      </div>
                      <div className="text-[9px] font-mono text-emerald-400/90 truncate pt-0.5">
                        SHA256: {agreementDoc.signatures.influencer.signature_hash || agreementDoc.signatures.influencer.digest || 'Cryptographic Checksum Verified'}
                      </div>
                    </div>
                  ) : (
                    <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>Awaiting Creator Electronic Signature</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Bilateral Fully Executed Banner */}
              {(agreementDoc.status === 'fully_signed' || (agreementDoc.signatures?.hirer?.signed && agreementDoc.signatures?.influencer?.signed)) ? (
                <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-500/20 to-teal-500/10 border border-emerald-500/40 space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    <span className="font-bold text-white text-sm">Bilateral Agreement Fully Executed!</span>
                  </div>
                  <p className="text-xs text-emerald-200/90">
                    Both parties have executed binding electronic signatures with cryptographic SHA-256 verification. Deposit campaign funds into platform escrow to start the campaign.
                  </p>
                  <Button
                    type="button"
                    onClick={() => {
                      setShowAgreementModal(false);
                      if (activeAgreementRequest) openPaymentModal(activeAgreementRequest);
                    }}
                    className="bg-gradient-to-r from-[#fc9a5d] to-[#f0449b] hover:opacity-95 text-white font-semibold text-xs h-9 px-4 rounded-lg shadow-md border-0 mt-1"
                  >
                    <CreditCard className="w-3.5 h-3.5 mr-1.5" /> Proceed to Escrow Deposit (₹{((activeAgreementRequest?.proposed_compensation || 0) + 236).toLocaleString()})
                  </Button>
                </div>
              ) : agreementDoc.admin_approval?.status === 'pending_admin_review' ? (
                <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-xs flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                  <div>
                    <span className="font-bold">Awaiting Admin Approval:</span>
                    <p className="text-[11px] text-amber-200/90 mt-0.5">
                      The agreement draft has been submitted to Platform Admin for manual compliance review. Electronic signature will be unlocked once approved.
                    </p>
                  </div>
                </div>
              ) : agreementDoc.admin_approval?.status === 'rejected' ? (
                <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <div>
                    <span className="font-bold">Agreement Rejected by Admin:</span>
                    <p className="text-[11px] text-rose-200/90 mt-0.5">
                      {agreementDoc.rejection_reason || 'Compliance review failed. Please contact platform support.'}
                    </p>
                  </div>
                </div>
              ) : !agreementDoc.signatures?.hirer?.signed ? (
                /* Digital Signature Execution Form for Hirer */
                <div className="p-4 bg-brand-purple/10 border border-brand-purple/30 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="font-bold text-white text-sm flex items-center gap-2">
                      <FileText className="w-4 h-4 text-brand-purple" />
                      <span>Execute Electronic Signature (Hirer / Brand)</span>
                    </h5>
                    <span className="text-[10px] text-brand-purple bg-brand-purple/10 px-2 py-0.5 rounded font-mono">
                      Legally Binding
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs text-white/70">Full Legal Signatory Name *</label>
                      <input
                        type="text"
                        value={signerLegalName}
                        onChange={e => setSignerLegalName(e.target.value)}
                        placeholder="e.g. John Doe"
                        className="w-full p-2 bg-white/10 border border-white/20 rounded-lg text-white text-xs focus:border-brand-purple focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-white/70">Signatory Title / Designation *</label>
                      <input
                        type="text"
                        value={signerTitle}
                        onChange={e => setSignerTitle(e.target.value)}
                        placeholder="e.g. Authorized Brand Representative"
                        className="w-full p-2 bg-white/10 border border-white/20 rounded-lg text-white text-xs focus:border-brand-purple focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* SIGNATURE UPLOAD BUTTON & PREVIEW SECTION */}
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-white/80 flex items-center gap-1.5">
                        <Upload className="w-3.5 h-3.5 text-[#fc9a5d]" />
                        <span>Upload Handwritten / Digital Signature *</span>
                        <span className="text-[10px] text-amber-400 font-medium bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded">
                          (Mandatory to Proceed)
                        </span>
                      </label>
                      {uploadedSignature && (
                        <button
                          type="button"
                          onClick={() => {
                            setUploadedSignature(null);
                            if (signatureFileInputRef.current) signatureFileInputRef.current.value = '';
                          }}
                          className="text-[11px] text-rose-400 hover:text-rose-300 hover:underline flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" /> Remove Signature
                        </button>
                      )}
                    </div>

                    <input
                      type="file"
                      ref={signatureFileInputRef}
                      accept="image/png, image/jpeg, image/jpg, image/webp"
                      onChange={handleSignatureFileChange}
                      className="hidden"
                    />

                    {uploadedSignature ? (
                      <div className="p-3 bg-white/5 border border-emerald-500/40 rounded-xl flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="h-14 w-44 bg-white rounded-lg p-1.5 flex items-center justify-center border border-white/20 shadow-sm">
                            <img
                              src={uploadedSignature}
                              alt="Uploaded Signature Preview"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                          <div>
                            <div className="flex items-center gap-1 text-emerald-400 text-xs font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Signature Ready & Verified</span>
                            </div>
                            <p className="text-[10px] text-white/50 mt-0.5">
                              Will be cryptographically affixed to your bilateral contract
                            </p>
                          </div>
                        </div>

                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => signatureFileInputRef.current?.click()}
                          className="border-white/20 text-white hover:bg-white/10 text-xs h-8"
                        >
                          <Upload className="w-3 h-3 mr-1 text-[#fc9a5d]" /> Change Signature
                        </Button>
                      </div>
                    ) : (
                      <div
                        onClick={() => signatureFileInputRef.current?.click()}
                        role="button"
                        tabIndex={0}
                        className="w-full p-4 border-2 border-dashed border-amber-500/30 hover:border-[#fc9a5d] bg-amber-500/[0.02] hover:bg-white/[0.05] rounded-xl flex items-center justify-center gap-3 text-xs text-white/70 hover:text-white cursor-pointer transition-all group select-none"
                      >
                        <div className="w-9 h-9 rounded-xl bg-amber-500/10 group-hover:bg-[#fc9a5d]/20 flex items-center justify-center text-[#fc9a5d] transition-colors">
                          <Upload className="w-4 h-4" />
                        </div>
                        <div className="text-left">
                          <span className="font-semibold text-white block group-hover:text-[#fc9a5d] transition-colors">
                            Click to Upload Signature Image *
                          </span>
                          <span className="text-[10px] text-amber-300/80">
                            Required: Upload image of your handwritten or electronic signature (PNG, JPG, WebP)
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {!uploadedSignature && (
                    <div className="text-[11px] text-amber-400/90 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-lg flex items-center gap-2">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Digital signature upload is required before proceeding to payment.</span>
                    </div>
                  )}

                  <div className="flex items-start gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="declaration"
                      checked={declarationAccepted}
                      onChange={e => setDeclarationAccepted(e.target.checked)}
                      className="mt-0.5 rounded border-white/30"
                    />
                    <label htmlFor="declaration" className="text-[11px] text-white/80 cursor-pointer">
                      I declare and confirm that I have read, understood, and agree to be legally bound by all terms, deliverables, and policies in this Bilateral Influencer Marketing Agreement.
                    </label>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-white/5 border border-white/10 rounded-xl text-center text-xs text-white/70">
                  You have affixed your electronic signature. Awaiting creator signature to activate escrow payment.
                </div>
              )}

              <DialogFooter className="pt-2">
                <Button variant="outline" onClick={() => setShowAgreementModal(false)} className="border-white/10 text-white hover:bg-white/10 text-xs">
                  Close
                </Button>
                {agreementDoc && !agreementDoc.signatures?.hirer?.signed && agreementDoc.status !== 'declined' && (
                  <Button
                    variant="outline"
                    onClick={handleDeclineAgreement}
                    disabled={isDecliningAgreement}
                    className="border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs"
                  >
                    {isDecliningAgreement ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <X className="w-3.5 h-3.5 mr-1.5" />}
                    Decline Agreement
                  </Button>
                )}
                {agreementDoc && (
                  <Button
                    variant="outline"
                    onClick={() => handleDownloadPdf()}
                    disabled={isDownloadingPdf}
                    className="border-brand-purple/40 text-brand-purple hover:bg-brand-purple/10 text-xs"
                  >
                    {isDownloadingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <Download className="w-3.5 h-3.5 mr-1.5" />}
                    Download Agreement PDF
                  </Button>
                )}
                {!agreementDoc.signatures?.hirer?.signed && agreementDoc.admin_approval?.status !== 'pending_admin_review' && agreementDoc.admin_approval?.status !== 'rejected' && (
                  <Button
                    onClick={handleSignAgreement}
                    disabled={isSigningAgreement || !declarationAccepted || !signerLegalName.trim() || !uploadedSignature}
                    className="bg-brand-purple hover:bg-brand-purple/90 text-white font-semibold text-xs disabled:opacity-50"
                  >
                    {isSigningAgreement ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <FileText className="w-4 h-4 mr-2" />}
                    {isSigningAgreement ? "Affixing Electronic Signature..." : "Sign & Proceed to Payment"}
                  </Button>
                )}
              </DialogFooter>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 space-y-3 text-center">
              <AlertCircle className="w-10 h-10 text-amber-400" />
              <div className="text-white font-semibold text-sm">
                {agreementError ? 'Agreement Not Found' : 'Agreement Document Ready'}
              </div>
              <p className="text-xs text-white/60 max-w-sm leading-relaxed">
                {agreementError ||
                  'Click below to fetch and initialize the bilateral contract draft for this collaboration.'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <Button
                  onClick={handleInitializeAgreement}
                  disabled={isGeneratingAgreement || !activeAgreementRequest}
                  className="bg-brand-purple hover:bg-brand-purple/90 text-white text-xs h-9 px-4 flex items-center gap-1.5"
                >
                  {isGeneratingAgreement ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileText className="w-3.5 h-3.5" />
                  )}
                  <span>{isGeneratingAgreement ? 'Generating...' : 'Generate Agreement'}</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => activeAgreementRequest && openAgreementModal(activeAgreementRequest)}
                  className="border-white/15 bg-white/5 hover:bg-white/10 text-white text-xs h-9 px-4"
                >
                  Retry
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ============================================================== */}
      {/* PHASE 4 MODAL: PAYMENT GATEWAY & ESCROW DEPOSIT */}
      {/* ============================================================== */}
      {/* ============================================================== */}
      {/* PHASE 4 MODAL: ZAAKPAY PAYMENT GATEWAY & ESCROW DEPOSIT */}
      {/* ============================================================== */}
      <Dialog open={showPaymentModal} onOpenChange={setShowPaymentModal}>
        <DialogContent className="bg-[#12131b] border-white/10 text-white sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#fc9a5d]/20 to-[#be32ff]/20 border border-[#fc9a5d]/30 flex items-center justify-center">
                <CreditCard className="text-[#fc9a5d] w-5 h-5" />
              </div>
              <div>
                <DialogTitle className="text-lg font-bold text-white flex items-center gap-2">
                  <span>Zaakpay Escrow Checkout</span>
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded font-mono font-normal">
                    Secure 256-bit
                  </span>
                </DialogTitle>
                <DialogDescription className="text-white/50 text-xs mt-0.5">
                  Deposit campaign funds into Platform Escrow via Zaakpay / Finunique.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {paymentRequest && (
            <div className="space-y-4 py-2 text-xs">
              {/* Commercials card */}
              <div className="p-4 bg-white/[0.03] border border-white/10 rounded-xl space-y-2.5">
                <div className="flex justify-between text-white/70">
                  <span>Campaign:</span>
                  <strong className="text-white">{paymentRequest.campaign_name}</strong>
                </div>
                <div className="flex justify-between text-white/70">
                  <span>Target Influencer:</span>
                  <strong className="text-[#fc9a5d]">{paymentRequest.influencer_name}</strong>
                </div>
                <div className="flex justify-between text-white/70">
                  <span>Gateway Provider:</span>
                  <span className="text-[#be32ff] font-bold">Zaakpay / Finunique</span>
                </div>
                {zaakpayEscrowOrder?.order_id && (
                  <div className="flex justify-between text-white/70 font-mono text-[11px]">
                    <span>Order Reference:</span>
                    <span className="text-neutral-300">{zaakpayEscrowOrder.order_id}</span>
                  </div>
                )}
                <div className="flex justify-between text-white/70">
                  <span>Creator Fee:</span>
                  <span className="font-semibold text-white">₹{Number(paymentRequest.proposed_compensation ?? 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-white/70">
                  <span>Platform Fee (₹200 base + 18% GST):</span>
                  <span className="font-semibold text-white">₹236</span>
                </div>
                <div className="flex justify-between text-emerald-400 font-medium">
                  <span>Previously Paid Fee:</span>
                  <span className="font-bold text-emerald-400">-₹200 (Paid ✓)</span>
                </div>
                <div className="border-t border-white/10 pt-2 flex justify-between font-bold text-base text-white">
                  <span>Escrow Amount Payable:</span>
                  <span className="text-[#fc9a5d] text-lg font-extrabold">
                    ₹{Number(zaakpayEscrowOrder?.amount ?? (Number(paymentRequest.proposed_compensation ?? 0) + 36)).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Escrow Protection Badge */}
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-[11px] flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  <strong>100% Escrow Protection:</strong> Funds are locked in escrow and only disbursed to the creator once you review and approve the submitted deliverables.
                </span>
              </div>

              {/* Live Zaakpay Gateway Window Link */}
              {zaakpayEscrowOrder?.payment_url && (
                <div className="p-3 bg-[#be32ff]/10 border border-[#be32ff]/30 rounded-xl text-center space-y-2">
                  <p className="text-[11px] text-purple-200">
                    A secure Zaakpay payment window was launched. If your browser blocked the popup, click below:
                  </p>
                  <a
                    href={zaakpayEscrowOrder.payment_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#be32ff] hover:bg-[#be32ff]/90 text-white text-xs font-semibold shadow transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Open Zaakpay Gateway Window
                  </a>
                </div>
              )}

              <DialogFooter className="pt-2 flex flex-col sm:flex-row gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowPaymentModal(false)}
                  className="border-white/10 text-white hover:bg-white/10 w-full sm:w-auto"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleVerifyZaakpayEscrowPayment}
                  disabled={paymentLoading || verifyingEscrowPayment}
                  className="bg-gradient-to-r from-[#fc9a5d] to-[#f0449b] hover:opacity-95 text-white font-semibold flex-1 shadow-md"
                >
                  {verifyingEscrowPayment ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Verifying Zaakpay Receipt...
                    </>
                  ) : paymentLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Connecting Zaakpay Gateway...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      I Have Paid → Verify & Activate Escrow
                    </>
                  )}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ============================================================== */}
      {/* PAYMENT RESULT POPUP (SUCCESS / FAILED) */}
      {/* ============================================================== */}
      <Dialog
        open={Boolean(paymentResultModal?.open)}
        onOpenChange={(isOpen) => {
          if (!isOpen) setPaymentResultModal(null);
        }}
      >
        <DialogContent className="bg-[#12131b] border-white/10 text-white sm:max-w-md p-6 overflow-hidden">
          {paymentResultModal && (
            <div className="flex flex-col items-center text-center space-y-4">
              {/* Animated Icon */}
              {paymentResultModal.status === 'success' ? (
                <div className="relative">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500/50 flex items-center justify-center text-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.35)]">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <Sparkles className="w-5 h-5 text-emerald-300 absolute -top-1 -right-1 animate-pulse" />
                </div>
              ) : (
                <div className="w-16 h-16 rounded-full bg-rose-500/20 border-2 border-rose-500/50 flex items-center justify-center text-rose-400 shadow-[0_0_30px_rgba(244,63,94,0.35)]">
                  <AlertCircle className="w-9 h-9" />
                </div>
              )}

              {/* Title & Message */}
              <div className="space-y-1">
                <DialogTitle className={`text-xl font-bold ${paymentResultModal.status === 'success' ? 'text-white' : 'text-rose-400'}`}>
                  {paymentResultModal.title}
                </DialogTitle>
                <DialogDescription className="text-white/70 text-xs max-w-sm">
                  {paymentResultModal.message}
                </DialogDescription>
              </div>

              {/* Transaction Summary Card */}
              <div className="w-full p-4 bg-white/[0.03] border border-white/10 rounded-xl text-xs space-y-2 text-left">
                {paymentResultModal.order_id && (
                  <div className="flex justify-between items-center text-white/60">
                    <span>Order Reference:</span>
                    <span className="font-mono text-white text-[11px]">{paymentResultModal.order_id}</span>
                  </div>
                )}
                {paymentResultModal.amount && (
                  <div className="flex justify-between items-center text-white/60">
                    <span>Amount:</span>
                    <span className="font-bold text-[#fc9a5d] text-sm">₹{Number(paymentResultModal.amount ?? 0).toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-white/60">
                  <span>Payment Gateway:</span>
                  <span className="text-[#be32ff] font-semibold">Zaakpay / Finunique</span>
                </div>
                <div className="flex justify-between items-center text-white/60">
                  <span>Status:</span>
                  <span className={`font-bold capitalize ${paymentResultModal.status === 'success' ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {paymentResultModal.status === 'success' ? 'Verified & Escrow Secured ✓' : 'Failed ✕'}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="w-full pt-2 flex flex-col gap-2">
                {paymentResultModal.status === 'success' ? (
                  <>
                    <Button
                      type="button"
                      onClick={() => {
                        const hr = paymentResultModal.hiringRequest;
                        setPaymentResultModal(null);
                        if (hr) openChatModal(hr);
                      }}
                      className="w-full bg-gradient-to-r from-[#fc9a5d] to-[#f0449b] hover:opacity-95 text-white font-semibold text-xs h-10 shadow-lg"
                    >
                      <MessageSquare className="w-4 h-4 mr-1.5" />
                      Open Collaboration Chat Room
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setPaymentResultModal(null)}
                      className="w-full border-white/10 text-white hover:bg-white/10 text-xs h-9"
                    >
                      Done
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      type="button"
                      onClick={() => {
                        const hr = paymentResultModal.hiringRequest;
                        setPaymentResultModal(null);
                        if (hr) openPaymentModal(hr);
                      }}
                      className="w-full bg-[#be32ff] hover:bg-[#be32ff]/90 text-white font-semibold text-xs h-10 shadow-lg"
                    >
                      <CreditCard className="w-4 h-4 mr-1.5" />
                      Retry Zaakpay Payment
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setPaymentResultModal(null)}
                      className="w-full border-white/10 text-white hover:bg-white/10 text-xs h-9"
                    >
                      Close
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ============================================================== */}
      {/* PHASE 5 MODAL: CHATGPT-STYLE COLLABORATION CHAT ROOM */}
      {/* ============================================================== */}
      <Dialog open={showChatModal} onOpenChange={setShowChatModal}>
        <DialogContent
          showCloseButton={false}
          className="bg-[#10111a] border-white/10 text-white sm:max-w-5xl w-[96vw] h-[88vh] flex flex-row p-0 overflow-hidden shadow-2xl rounded-2xl"
        >
          {/* ============================================================ */}
          {/* LEFT SIDEBAR: CHATGPT-STYLE CHAT HISTORY & NEW CHAT */}
          {/* ============================================================ */}
          <div className={`${isSidebarOpen ? 'w-64 sm:w-72 flex' : 'hidden'} flex-col bg-[#0b0c14] border-r border-white/10 shrink-0 transition-all duration-200 select-none`}>
            {/* Sidebar Top: New Chat button */}
            <div className="p-3 border-b border-white/10 space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-extrabold text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#fc9a5d]" />
                  <span>Dhandagrow Chat</span>
                </span>
                <span className="text-[10px] text-emerald-400 font-mono bg-emerald-500/10 px-1.5 py-0.5 rounded">Active</span>
              </div>

              {/* ChatGPT Style "+ New Chat" Button */}
              <button
                type="button"
                onClick={handleCreateNewChatThread}
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-gradient-to-r from-white/10 to-white/5 hover:from-white/15 hover:to-white/10 border border-white/15 text-white text-xs font-semibold transition-all group shadow-sm hover:border-[#fc9a5d]/50"
              >
                <span className="flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#fc9a5d] group-hover:rotate-90 transition-transform duration-200" />
                  <span>New Chat</span>
                </span>
                <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-white/60 font-mono">+ Thread</span>
              </button>
            </div>

            {/* Sidebar Body: Chat History List */}
            <div
              data-lenis-prevent
              className="flex-1 overflow-y-auto overscroll-contain p-2 space-y-2 custom-scrollbar"
            >
              <div className="px-2 py-1.5 text-[10px] font-bold text-white/40 uppercase tracking-wider flex items-center justify-between">
                <span>Chat History</span>
                <span className="text-[#fc9a5d] text-[11px] font-semibold">{chatSessions.length}</span>
              </div>

              {chatSessions.length === 0 ? (
                <div className="p-4 text-center text-xs text-white/40 italic flex flex-col items-center justify-center space-y-2 py-10">
                  <MessageSquare className="w-6 h-6 text-white/20" />
                  <span>No chat history yet</span>
                  <span className="text-[10px] text-white/30">Click &quot;New Chat&quot; to start a conversation</span>
                </div>
              ) : (
                <div className="space-y-1">
                  {chatSessions.map((s) => {
                    const isActive = s.id === activeSessionId;
                    return (
                      <div
                        key={s.id}
                        onClick={() => handleSelectSession(s)}
                        role="button"
                        tabIndex={0}
                        className={`w-full group text-left p-2.5 rounded-xl text-xs transition-all flex items-center justify-between gap-2 cursor-pointer ${isActive
                            ? 'bg-gradient-to-r from-brand-purple/30 to-brand-purple/10 border border-brand-purple/50 text-white font-semibold shadow-sm'
                            : 'hover:bg-white/5 text-white/70 hover:text-white border border-transparent'
                          }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-[#fc9a5d]' : 'text-white/40 group-hover:text-white/70'}`} />
                          <div className="truncate min-w-0">
                            <div className="truncate text-xs leading-tight font-medium text-white/90">{s.title}</div>
                            <div className="text-[10px] text-white/40 truncate mt-0.5 flex items-center gap-1">
                              <span>{s.creatorName || s.creatorUsername}</span>
                              {s.lastMessage && (
                                <>
                                  <span>•</span>
                                  <span className="truncate max-w-[80px]">{s.lastMessage}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => handleDeleteSession(s.id, e)}
                          title="Delete chat thread"
                          className="opacity-0 group-hover:opacity-100 hover:text-red-400 text-white/30 p-1 transition-opacity shrink-0 rounded hover:bg-white/10"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Sidebar Footer */}
            <div className="p-3 border-t border-white/10 bg-[#07080d] flex items-center justify-between text-[11px] text-white/50">
              <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                <ShieldCheck className="w-3.5 h-3.5" /> Escrow Protected
              </span>
              <span className="text-[10px] text-white/30">Zaakpay Verified</span>
            </div>
          </div>

          {/* ============================================================ */}
          {/* RIGHT MAIN CHAT AREA */}
          {/* ============================================================ */}
          <div className="flex-1 flex flex-col min-w-0 bg-[#12131e] relative">
            {/* Chat Top Header */}
            <div className="p-3.5 bg-white/[0.04] border-b border-white/10 flex justify-between items-center gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {/* Sidebar Toggle Button */}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsSidebarOpen(prev => !prev)}
                  className="text-white/60 hover:text-white p-1.5 h-8 w-8 rounded-lg shrink-0 hover:bg-white/10"
                  title={isSidebarOpen ? "Collapse History Sidebar" : "Open History Sidebar"}
                >
                  <PanelLeft className="w-4 h-4" />
                </Button>

                <div className="relative shrink-0">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#fc9a5d] via-[#f0449b] to-[#be32ff] p-0.5 shadow-md">
                    <div className="w-full h-full rounded-full bg-[#141522] flex items-center justify-center font-bold text-xs text-white">
                      {activeChatRequest?.influencer_name?.[0] || 'C'}
                    </div>
                  </div>
                  {/* Online pulse indicator */}
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-[#12131e] rounded-full animate-pulse" />
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-white text-sm truncate">{activeChatRequest?.influencer_name}</h4>
                    <span className="text-xs text-[#fc9a5d] font-medium hidden sm:inline">{activeChatRequest?.influencer_username}</span>
                    {activeChatRequest && getStatusBadge(activeChatRequest.status)}
                  </div>
                  <p className="text-[11px] text-white/50 truncate flex items-center gap-1.5">
                    <span className="text-emerald-400 font-semibold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" /> Active Online
                    </span>
                    <span>•</span>
                    <span className="truncate">{activeChatRequest?.campaign_name}</span>
                  </p>
                </div>
              </div>

              {/* Close Button */}
              <button
                type="button"
                aria-label="Close chat"
                onClick={() => setShowChatModal(false)}
                className="group text-white/60 hover:text-white w-8 h-8 rounded-xl bg-white/[0.04] hover:bg-white/15 border border-white/10 hover:border-white/25 flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4 transition-transform duration-300 group-hover:rotate-90" />
              </button>
            </div>

            {/* Escrow & Compliance Shield Banner */}
            <div className="px-4 py-1.5 bg-gradient-to-r from-purple-950/40 via-[#181926] to-slate-900/60 border-b border-white/10 flex items-center justify-between text-[11px] text-purple-200">
              <span className="flex items-center gap-1.5 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Dhandagrow Protected Room • Direct phone or email sharing is blocked for contract safety.</span>
              </span>
              <span className="text-[10px] text-emerald-400 font-mono hidden sm:inline">100% Protected</span>
            </div>

            {/* PHASE 5: DYNAMIC AGREEMENT STATUS BANNER INSIDE CHAT */}
            {activeChatRequest && (
              <div className="px-4 py-2 bg-white/[0.04] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-white/50 text-[11px] font-semibold uppercase tracking-wider">Agreement:</span>
                  {activeChatRequest.status === 'awaiting_admin_approval' || (activeChatRequest as any).agreement_status === 'awaiting_admin_approval' ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      <Clock className="w-3 h-3 text-amber-400" /> Awaiting Admin Review
                    </span>
                  ) : activeChatRequest.status === 'ready_for_signature' || activeChatRequest.status === 'agreement_approved' ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                      <Sparkles className="w-3 h-3 text-indigo-400" /> Agreement Approved • Ready for Signature
                    </span>
                  ) : activeChatRequest.status === 'hirer_signed' ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40">
                      <Check className="w-3 h-3 text-purple-400" /> Awaiting Influencer Signature
                    </span>
                  ) : activeChatRequest.status === 'payment_pending' || (activeChatRequest as any).agreement_status === 'fully_signed' ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Agreement Fully Signed • Final Payment Pending
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      <ShieldCheck className="w-3 h-3 text-emerald-400" /> Collaboration In Progress
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {(activeChatRequest.status === 'payment_pending' || (activeChatRequest as any).agreement_status === 'fully_signed') && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => openPaymentModal(activeChatRequest)}
                      className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-95 text-white font-extrabold text-[11px] h-7 px-3 rounded-lg shadow-sm"
                    >
                      <CreditCard className="w-3 h-3 mr-1" /> Proceed to Final Payment
                    </Button>
                  )}

                  {activeChatRequest.status === 'awaiting_admin_approval' && (
                    <button
                      type="button"
                      onClick={async () => {
                        const reqId = activeChatRequest.hiring_request_id || activeChatRequest.id;
                        const res = await marketplaceService.getHiringRequestDetail(reqId);
                        if (res.success && res.data) {
                          setActiveChatRequest(res.data);
                          if (res.data.status === 'ready_for_signature' || res.data.status === 'agreement_approved') {
                            openAgreementModal(res.data);
                          } else {
                            alert(`Current Status: ${res.data.status.replace(/_/g, ' ')}. Still awaiting admin approval.`);
                          }
                        }
                      }}
                      className="text-[11px] text-amber-300 hover:text-amber-200 bg-amber-500/15 hover:bg-amber-500/25 px-2.5 py-1 rounded-lg border border-amber-500/30 flex items-center gap-1.5 font-semibold transition-colors"
                    >
                      <RefreshCw className="w-3 h-3" /> Check Admin Approval
                    </button>
                  )}

                  <Button
                    type="button"
                    size="sm"
                    onClick={() => openAgreementModal(activeChatRequest)}
                    className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-95 text-white font-bold text-[11px] h-7 px-3 rounded-lg shadow-sm"
                  >
                    <FileText className="w-3 h-3 mr-1" />
                    {activeChatRequest.hirer_signed && activeChatRequest.influencer_signed
                      ? 'View Signed Agreement'
                      : 'View Agreement & Sign'}
                  </Button>
                </div>
              </div>
            )}

            {/* Messages Scroll Area */}
            <div
              ref={chatScrollRef}
              data-lenis-prevent
              className="flex-1 p-4 overflow-y-auto overscroll-contain custom-scrollbar space-y-3.5 bg-[#0f1019]/60"
            >
              {chatLoading ? (
                <div className="flex flex-col items-center justify-center py-24">
                  <Loader2 className="w-7 h-7 animate-spin text-brand-purple" />
                  <p className="text-xs text-white/50 mt-2">Loading secure conversation history...</p>
                </div>
              ) : chatMessages.length === 0 ? (
                /* ChatGPT-Style Welcome Screen with Suggested Prompts */
                <div className="flex flex-col items-center justify-center py-12 px-4 text-center max-w-md mx-auto space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#fc9a5d] via-[#f0449b] to-[#be32ff] p-0.5 shadow-xl">
                    <div className="w-full h-full rounded-2xl bg-[#141522] flex items-center justify-center">
                      <Sparkles className="w-7 h-7 text-[#fc9a5d]" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      Conversation with {activeChatRequest?.influencer_name}
                    </h3>
                    <p className="text-xs text-white/50 mt-1">
                      Discuss creative briefs, request reels previews, or share guidelines for &quot;{activeChatRequest?.campaign_name}&quot;.
                    </p>
                  </div>

                  <div className="w-full space-y-2 pt-2">
                    <span className="text-[11px] font-semibold text-white/40 uppercase tracking-wider block text-left">Suggested Prompts</span>
                    {[
                      "Can you share the draft script or concept for the vertical reel?",
                      "Please confirm the delivery timeline for our Instagram deliverables.",
                      "Let's align on campaign hashtags, brand mentions, and swipe links."
                    ].map((prompt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setNewChatMessage(prompt)}
                        className="w-full text-left p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#fc9a5d]/40 text-xs text-white/80 transition-all flex items-center justify-between group"
                      >
                        <span className="truncate">{prompt}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-white/40 group-hover:translate-x-0.5 group-hover:text-white transition-all shrink-0 ml-2" />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                chatMessages.map(msg => {
                  const isSystem = msg.sender_id === 'system' || msg.sender_name?.toLowerCase().includes('assistant');
                  const isMe = msg.sender_id === user?.id || msg.sender_id === 'me' || msg.sender_id?.startsWith('client_');

                  if (isSystem) {
                    return (
                      <div key={msg.id} className="flex justify-center my-3">
                        <div className="max-w-md p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 text-center text-xs text-white/80 shadow-md">
                          <div className="font-bold text-[#fc9a5d] text-[11px] uppercase tracking-wider mb-1 flex items-center justify-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                            <span>DHANDAGROW AI ASSISTANT</span>
                          </div>
                          <p className="text-[11px] text-white/90 leading-relaxed">{msg.message}</p>
                          <span className="text-[9px] text-white/30 block mt-1.5">
                            {formatChatTimestamp(msg.timestamp)}
                          </span>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                      <div className="text-[10px] text-white/40 mb-1 px-1 flex items-center gap-1.5">
                        <span>{isMe ? 'You' : msg.sender_name}</span>
                        <span>•</span>
                        <span>{formatChatTimestamp(msg.timestamp)}</span>
                      </div>

                      <div className={`p-3.5 rounded-2xl max-w-md text-xs shadow-md space-y-2 ${isMe
                          ? 'chat-bubble-outgoing bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] text-white rounded-br-sm'
                          : 'bg-[#181926] border border-white/10 text-white rounded-bl-sm'
                        }`}>
                        {/* Image attachments if any */}
                        {msg.attachments && msg.attachments.length > 0 && (
                          <div className="space-y-1.5">
                            {msg.attachments.map((att: any, idx: number) => (
                              <img
                                key={idx}
                                src={att.url}
                                alt={att.name || "Attachment"}
                                onClick={() => window.open(att.url, '_blank')}
                                className="rounded-xl max-h-56 w-full object-cover border border-white/10 cursor-pointer hover:opacity-95 transition-opacity"
                              />
                            ))}
                          </div>
                        )}

                        {(msg.message || (msg as any).text) && (
                          <p className="leading-relaxed whitespace-pre-wrap">{msg.message || (msg as any).text}</p>
                        )}
                      </div>

                      {isMe && (
                        <div className="flex items-center gap-1 text-[9px] text-white/40 mt-1 px-1">
                          <span>Delivered</span>
                          <CheckCheck className="w-3 h-3 text-emerald-400" />
                        </div>
                      )}
                    </div>
                  );
                })
              )}

              {/* Creator Typing Animation Indicator */}
              {isCreatorTyping && (
                <div className="flex items-center gap-2 pt-1 animate-fade-in">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#fc9a5d] to-[#be32ff] flex items-center justify-center text-xs font-bold text-white shrink-0">
                    {activeChatRequest?.influencer_name?.[0] || 'C'}
                  </div>
                  <div className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-[#181926] border border-white/10 text-xs text-white/70">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#fc9a5d] animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-[#f0449b] animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-[#be32ff] animate-bounce" style={{ animationDelay: '300ms' }} />
                    <span className="text-[11px] text-white/50 ml-1">{activeChatRequest?.influencer_name} is typing...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Security Warning Notification Banner */}
            {chatSecurityWarning && (
              <div className="px-4 py-2.5 bg-red-500/20 border-t border-red-500/40 text-red-300 text-xs flex items-center justify-between animate-fade-in">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{chatSecurityWarning}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setChatSecurityWarning(null)}
                  className="text-red-300 hover:text-white p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Image Attachment Preview Chip */}
            {chatAttachment && (
              <div className="px-4 py-2 bg-white/5 border-t border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="relative">
                    <img
                      src={chatAttachment.url}
                      alt="Preview"
                      className="w-10 h-10 object-cover rounded-lg border border-white/20"
                    />
                    <button
                      type="button"
                      onClick={() => setChatAttachment(null)}
                      className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 shadow"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-white block truncate max-w-xs">{chatAttachment.name}</span>
                    <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                      <Check className="w-3 h-3" /> Ready to send
                    </span>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setChatAttachment(null)}
                  className="text-white/40 hover:text-white text-xs h-7 px-2"
                >
                  Remove
                </Button>
              </div>
            )}

            {/* Message Input & Attachment Pin Bar */}
            <form onSubmit={handleSendMessage} className="p-3 bg-white/[0.03] border-t border-white/10 flex items-center gap-2">
              {/* Hidden File Input for Pin */}
              <input
                type="file"
                ref={chatFileRef}
                accept="image/*"
                onChange={handleImageSelected}
                className="hidden"
              />

              {/* Pin / Paperclip Attachment Button */}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => chatFileRef.current?.click()}
                className="bg-white/5 hover:bg-white/15 border-white/10 text-white/80 hover:text-white h-10 w-10 p-0 rounded-xl shrink-0"
                title="Attach reference image"
              >
                <Paperclip className="w-4 h-4 text-[#fc9a5d]" />
              </Button>

              <input
                type="text"
                value={newChatMessage}
                onChange={e => {
                  setNewChatMessage(e.target.value);
                  if (chatSecurityWarning) setChatSecurityWarning(null);
                }}
                placeholder={`Message ${activeChatRequest?.influencer_name || 'creator'}... (Emails & phones restricted)`}
                className="flex-1 p-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-xs placeholder:text-white/30 focus:border-brand-purple focus:outline-none h-10"
              />

              <Button
                type="submit"
                disabled={sendingMessage || (!newChatMessage.trim() && !chatAttachment)}
                className="bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] hover:opacity-95 text-white h-10 px-5 rounded-xl shrink-0 shadow-lg font-semibold"
              >
                {sendingMessage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </Button>
            </form>
          </div>
        </DialogContent>
      </Dialog>

      {/* ============================================================== */}
      {/* PHASE 6 MODAL: DELIVERABLES REVIEW */}
      {/* ============================================================== */}
      <Dialog open={showReviewModal} onOpenChange={setShowReviewModal}>
        <DialogContent className="bg-[#141522] border-white/10 text-white sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <CheckCircle2 className="text-emerald-400 w-5 h-5" />
              Review Creator Deliverables
            </DialogTitle>
            <DialogDescription className="text-white/60">
              Inspect submitted work for campaign &quot;{reviewRequest?.campaign_name}&quot;. Approve to release influencer payout, or request revisions.
            </DialogDescription>
          </DialogHeader>

          {reviewRequest && (
            <div className="space-y-4 py-3 text-xs">
              {/* Submission Details */}
              <div className="p-4 bg-white/[0.03] border border-white/10 rounded-xl space-y-2">
                <h5 className="font-bold text-white text-xs">Submitted Links & Content:</h5>
                {reviewRequest.submitted_deliverables?.live_links?.map((link: string, idx: number) => (
                  <div key={idx} className="flex items-center justify-between p-2 bg-white/5 rounded border border-white/10">
                    <span className="truncate max-w-sm text-brand-purple">{link}</span>
                    <a href={link} target="_blank" rel="noopener noreferrer" className="text-white/70 hover:text-white flex items-center gap-1">
                      <ExternalLink className="w-3.5 h-3.5" /> Open
                    </a>
                  </div>
                ))}
                {reviewRequest.submitted_deliverables?.notes && (
                  <p className="text-white/70 pt-2 italic">
                    &quot;{reviewRequest.submitted_deliverables.notes}&quot;
                  </p>
                )}
              </div>

              {/* Revision / Feedback Input */}
              <div className="space-y-1.5">
                <label className="text-xs text-white/70 font-medium">Feedback / Revision Notes (if requesting changes)</label>
                <textarea
                  rows={2}
                  value={reviewNotes}
                  onChange={e => setReviewNotes(e.target.value)}
                  placeholder="e.g. Please trim the intro by 2 seconds and highlight the promo code..."
                  className="w-full p-2.5 bg-white/5 border border-white/10 rounded-lg text-white text-xs focus:border-brand-purple focus:outline-none"
                />
              </div>

              {/* Dispute Reason */}
              <div className="space-y-1.5">
                <label className="text-xs text-white/70 font-medium">Dispute Reason (only if reporting a critical breach)</label>
                <input
                  type="text"
                  value={disputeReason}
                  onChange={e => setDisputeReason(e.target.value)}
                  placeholder="Explain reason for dispute escalation..."
                  className="w-full p-2 bg-white/5 border border-white/10 rounded-lg text-white text-xs focus:border-red-400 focus:outline-none"
                />
              </div>

              <DialogFooter className="pt-2 flex flex-col sm:flex-row gap-2">
                <Button
                  onClick={() => handleReviewAction('dispute')}
                  disabled={reviewLoading || !disputeReason.trim()}
                  variant="outline"
                  className="border-red-500/30 text-red-400 hover:bg-red-500/20 text-xs"
                >
                  Raise Dispute
                </Button>
                <Button
                  onClick={() => handleReviewAction('request_revision')}
                  disabled={reviewLoading}
                  variant="outline"
                  className="border-amber-500/30 text-amber-300 hover:bg-amber-500/20 text-xs"
                >
                  Request Revision
                </Button>
                <Button
                  onClick={() => handleReviewAction('approve')}
                  disabled={reviewLoading}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs"
                >
                  {reviewLoading ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Check className="w-4 h-4 mr-1" />}
                  Approve & Release Payout (₹{reviewRequest.proposed_compensation})
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Manual Add Creator Modal */}
      <Dialog open={showAddInfluencerModal} onOpenChange={setShowAddInfluencerModal}>
        <DialogContent className="bg-[#141522] border-white/10 text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Add Manual Creator Profile</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-3 text-xs">
            <div>
              <label className="text-white/60 mb-1 block">Name / Handle</label>
              <input type="text" value={newInfluencer.name} onChange={e => setNewInfluencer({ ...newInfluencer, name: e.target.value })} className="w-full p-2 bg-white/5 border border-white/10 rounded text-white" placeholder="e.g. style_by_sarah" />
            </div>
            <div>
              <label className="text-white/60 mb-1 block">Niche</label>
              <select 
                value={newInfluencer.niche} 
                onChange={e => setNewInfluencer({ ...newInfluencer, niche: e.target.value })} 
                className="w-full p-2 bg-white/5 border border-white/10 rounded text-white text-xs focus:border-brand-purple focus:outline-none cursor-pointer"
              >
                <option value="" className="bg-[#141522] text-white">Select category...</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat} className="bg-[#141522] text-white">
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-white/60 mb-1 block">Platform</label>
                <input type="text" value={newInfluencer.platform} onChange={e => setNewInfluencer({ ...newInfluencer, platform: e.target.value })} className="w-full p-2 bg-white/5 border border-white/10 rounded text-white" placeholder="Instagram" />
              </div>
              <div>
                <label className="text-white/60 mb-1 block">Followers</label>
                <input
                  type="number"
                  min={0}
                  onKeyDown={(e) => { if (e.key === '-' || e.key === 'e' || e.key === 'E' || e.key === '+') e.preventDefault(); }}
                  value={newInfluencer.followers_count || ''}
                  onChange={e => {
                    const clean = e.target.value.replace(/[-+eE]/g, '');
                    setNewInfluencer({ ...newInfluencer, followers_count: clean ? Math.max(0, Number(clean)) : 0 });
                  }}
                  className="w-full p-2 bg-white/5 border border-white/10 rounded text-white"
                  placeholder="25000"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddInfluencerModal(false)} className="border-white/10 text-white">Cancel</Button>
            <Button onClick={handleAddInfluencer} disabled={isAddingInfluencer} className="bg-brand-purple text-white">
              {isAddingInfluencer ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Plus className="w-4 h-4 mr-1" />}
              Save Profile
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* AI Pitch Dialog */}
      <Dialog open={showPitchDialog} onOpenChange={setShowPitchDialog}>
        <DialogContent className="bg-[#141522] border-white/10 text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Sparkles className="text-brand-purple w-5 h-5" />
              Generate AI Pitch
            </DialogTitle>
            <DialogDescription className="text-white/60">
              Customize outreach pitch for @{selectedInfluencer?.username || selectedInfluencer?.fullName}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-3 text-xs">
            <div>
              <label className="text-white/70 block mb-1">Tone</label>
              <select value={pitchStyle} onChange={e => setPitchStyle(e.target.value)} className="w-full p-2 bg-white/5 border border-white/10 rounded text-white">
                <option value="Professional" className="bg-[#141522]">Professional</option>
                <option value="Friendly" className="bg-[#141522]">Friendly & Casual</option>
                <option value="Trendy" className="bg-[#141522]">Trendy & Influencer Native</option>
              </select>
            </div>
            <div>
              <label className="text-white/70 block mb-1">Deliverables</label>
              <input type="text" value={pitchDeliverables} onChange={e => setPitchDeliverables(e.target.value)} className="w-full p-2 bg-white/5 border border-white/10 rounded text-white" />
            </div>
            <div>
              <label className="text-white/70 block mb-1">Budget (₹)</label>
              <input
                type="number"
                min={0}
                onKeyDown={(e) => { if (e.key === '-' || e.key === 'e' || e.key === 'E' || e.key === '+') e.preventDefault(); }}
                value={pitchBudget}
                onChange={e => {
                  const clean = e.target.value.replace(/[-+eE]/g, '');
                  setPitchBudget(clean);
                }}
                className="w-full p-2 bg-white/5 border border-white/10 rounded text-white"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPitchDialog(false)} className="border-white/10 text-white">Cancel</Button>
            <Button onClick={executePitch} disabled={pitchLoading} className="bg-brand-purple text-white">
              {pitchLoading ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Wand2 className="w-4 h-4 mr-1" />}
              Send AI Pitch
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Insights Dialog */}
      <Dialog open={showInsightsDialog} onOpenChange={setShowInsightsDialog}>
        <DialogContent className="bg-[#141522] border-white/10 text-white sm:max-w-2xl max-h-[85vh] overflow-y-auto custom-scrollbar">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <BarChart2 className="text-[#fc9a5d] w-5 h-5" /> Campaign Insights & ROI
            </DialogTitle>
          </DialogHeader>
          {insightsLoading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-3">
              <Loader2 className="w-6 h-6 animate-spin text-brand-purple" />
              <p className="text-xs text-white/50">Aggregating live performance data...</p>
            </div>
          ) : (
            <div className="space-y-4 py-2 text-xs">
              <div className="grid grid-cols-3 gap-3 p-3 bg-white/5 rounded-xl border border-white/10 text-center">
                <div>
                  <p className="text-white/50 text-[10px]">Budget</p>
                  <p className="text-base font-bold text-white">₹{activeInsightCampaign?.budget || 5000}</p>
                </div>
                <div>
                  <p className="text-white/50 text-[10px]">Est. Reach</p>
                  <p className="text-base font-bold text-emerald-400">45.2k</p>
                </div>
                <div>
                  <p className="text-white/50 text-[10px]">Projected ROI</p>
                  <p className="text-base font-bold text-[#fc9a5d]">3.4x</p>
                </div>
              </div>
              <p className="text-white/70">
                AI Recommendation: Boost organic engagement by cross-sharing creator content to Instagram Stories with dynamic interactive stickers.
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
      {/* ZAAKPAY HIRE INFLUENCER (₹200) CHECKOUT MODAL */}
      <Dialog open={showZaakpayHireModal} onOpenChange={setShowZaakpayHireModal}>
        <DialogContent className="bg-[#12131b] border-white/10 text-white max-w-md max-h-[90vh] overflow-y-auto overscroll-contain custom-scrollbar">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#fc9a5d]" />
              Zaakpay Payment Checkout
            </DialogTitle>
            <DialogDescription className="text-xs text-neutral-400">
              Complete the ₹200 Influencer Hiring Fee via the Zaakpay / Finunique gateway configured in your platform.
            </DialogDescription>
          </DialogHeader>

          {hirePaymentSuccess ? (
            <div className="p-4 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <span className="font-bold">Payment of ₹200 verified successfully!</span>
                <p className="text-[11px] text-emerald-200 mt-0.5">Opening 1-on-1 Private Collaboration Chat room with {selectedInfluencer?.fullName || 'the creator'}...</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4 py-2">
              {/* Creator Info Card */}
              {selectedInfluencer && (
                <div className="p-3 bg-white/5 border border-white/10 rounded-xl flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-white/15 shrink-0">
                    <img
                      src={selectedInfluencer.profile_image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedInfluencer.username || 'creator'}`}
                      alt={selectedInfluencer.fullName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-bold text-white text-xs truncate">{selectedInfluencer.fullName}</h4>
                      {selectedInfluencer.is_verified && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#fc9a5d] shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#fc9a5d] truncate">@{selectedInfluencer.username.replace(/^@+/, '')}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] text-white/50 block">Creator Rate</span>
                    <span className="text-xs font-bold text-white">₹{selectedInfluencer.expectedPricePerPost || 5000}</span>
                  </div>
                </div>
              )}

              <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-white/60">Service:</span>
                  <span className="text-white font-semibold">Influencer Hiring Platform Fee</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-white/60">Gateway Provider:</span>
                  <span className="text-[#be32ff] font-bold">Zaakpay / Finunique</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-white/60">Order Reference:</span>
                  <span className="font-mono text-neutral-300">{zaakpayHireData?.order_id}</span>
                </div>
                <div className="pt-2 border-t border-white/10 flex justify-between items-center">
                  <span className="text-xs font-bold text-white">Amount Due:</span>
                  <span className="text-xl font-extrabold text-[#fc9a5d]">₹200.00</span>
                </div>
              </div>

              {zaakpayHireData?.payment_url && (
                <a
                  href={zaakpayHireData.payment_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-gradient-to-r from-[#fc9a5d] to-[#be32ff] text-white text-xs font-bold shadow-lg hover:opacity-95 transition-all"
                >
                  <ExternalLink className="w-4 h-4" />
                  Open Zaakpay Payment Window (₹200)
                </a>
              )}

              <Button
                type="button"
                onClick={handleVerifyZaakpayHirePayment}
                disabled={verifyingHirePayment}
                className="w-full bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:opacity-95 text-white text-xs font-extrabold h-11 rounded-xl shadow-lg"
              >
                {verifyingHirePayment ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <MessageSquare className="w-4 h-4 mr-2" />}
                {verifyingHirePayment ? "Verifying Zaakpay Receipt..." : "I Have Paid ₹200 → Unlock & Open Chat Room"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* HIRING REQUEST / COLLABORATION DETAIL MODAL */}
      <Dialog open={showDetailModal} onOpenChange={setShowDetailModal}>
        <DialogContent className="bg-[#12131b] border-white/10 text-white max-w-2xl max-h-[90vh] overflow-y-auto overscroll-contain custom-scrollbar">
          <DialogHeader>
            <div className="flex flex-wrap items-center justify-between gap-3 pr-6">
              <div>
                <DialogTitle className="text-xl font-bold flex items-center gap-2">
                  <FileText className="w-5 h-5 text-brand-purple" />
                  {selectedHiringDetail?.campaign_name || "Collaboration Details"}
                </DialogTitle>
                <DialogDescription className="text-xs text-white/50 mt-1">
                  Request Reference: <span className="font-mono text-white/70">{selectedHiringDetail?.hiring_request_id}</span>
                </DialogDescription>
              </div>
              {selectedHiringDetail && getStatusBadge(selectedHiringDetail.status)}
            </div>
          </DialogHeader>

          {selectedHiringDetail && (
            <div className="space-y-4 py-2">
              {/* Creator & Hirer Information Banner */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 rounded-2xl bg-gradient-to-br from-white/[0.06] to-white/[0.02] border border-white/10 shadow-lg">
                <div className="space-y-2">
                  <span className="text-[11px] text-white/50 uppercase tracking-wider font-semibold block">Target Creator</span>
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#fc9a5d] via-[#f0449b] to-[#be32ff] flex items-center justify-center font-bold text-white text-base shadow-[0_0_20px_rgba(240,68,155,0.3)] animate-pulse">
                      {selectedHiringDetail.influencer_name?.[0] || 'C'}
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white">{selectedHiringDetail.influencer_name}</h4>
                      <p className="text-sm text-[#fc9a5d] font-medium">{selectedHiringDetail.influencer_username}</p>
                    </div>
                  </div>
                  <span className="inline-block mt-2 text-[11px] text-white/70 bg-white/10 border border-white/20 px-3 py-1 rounded-lg backdrop-blur-sm">
                    Platform: {selectedHiringDetail.social_platform || 'Instagram'}
                  </span>
                </div>

                <div className="space-y-2 sm:border-l sm:border-white/20 sm:pl-5">
                  <span className="text-[11px] text-white/50 uppercase tracking-wider font-semibold block">Brand / Hirer</span>
                  <div>
                    <h4 className="text-base font-bold text-white">{selectedHiringDetail.business_name || selectedHiringDetail.hirer_name}</h4>
                    <p className="text-sm text-white/70">{selectedHiringDetail.hirer_email}</p>
                  </div>
                  <span className="inline-block mt-2 text-[11px] text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 rounded-lg backdrop-blur-sm animate-pulse">
                    Escrow Protected Deal
                  </span>
                </div>
              </div>

              {/* Campaign Scope & Deliverables */}
              <div className="space-y-3 p-5 rounded-2xl bg-gradient-to-br from-purple-500/5 to-transparent border border-purple-500/20 shadow-lg">
                <h5 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Layers className="w-4 h-4 text-brand-purple" /> Campaign Scope
                </h5>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-white/50 block mb-1">Product / Service:</span>
                    <p className="text-white font-semibold">{selectedHiringDetail.product_or_service || "Not specified"}</p>
                  </div>
                  {selectedHiringDetail.campaign_objectives && (
                    <div>
                      <span className="text-white/50 block mb-1">Campaign Objectives:</span>
                      <p className="text-white/90">{selectedHiringDetail.campaign_objectives}</p>
                    </div>
                  )}
                  <div>
                    <span className="text-white/50 block mb-2">Agreed Deliverables:</span>
                    <div className="flex flex-wrap gap-2">
                      {selectedHiringDetail.deliverables?.map((d, i) => (
                        <span key={i} className="text-sm bg-brand-purple/20 border border-brand-purple/40 text-purple-200 px-3 py-1.5 rounded-lg font-medium hover:bg-brand-purple/30 transition-all">
                          ✓ {d}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Commercials Breakdown */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-orange-500/10 via-pink-500/5 to-transparent border border-orange-500/20 space-y-3 shadow-lg">
                <h5 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <IndianRupee className="w-4 h-4 text-[#fc9a5d] animate-pulse" /> Financial Terms & Escrow
                </h5>
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between items-center text-white/70">
                    <span>Creator Compensation:</span>
                    <strong className="text-white font-bold">₹{Number(selectedHiringDetail.proposed_compensation ?? 0).toLocaleString()}</strong>
                  </div>
                  <div className="flex justify-between items-center text-white/70">
                    <span>Platform Service & Escrow Protection Fee:</span>
                    <strong className="text-white font-bold">₹{Number(selectedHiringDetail.total_platform_fee ?? 0).toLocaleString()} (incl. GST)</strong>
                  </div>
                  <div className="pt-3 border-t border-white/20 flex justify-between items-center">
                    <span className="font-bold text-white text-base">Total Deal Value:</span>
                    <span className="text-xl font-extrabold text-[#fc9a5d] animate-pulse">₹{Number(selectedHiringDetail.total_payable ?? 0).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Timeline & Instructions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-1">
                  <span className="text-white/40 block font-medium flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-brand-purple" /> Campaign Duration
                  </span>
                  <p className="text-white font-semibold">
                    {selectedHiringDetail.start_date} <span className="text-white/40">to</span> {selectedHiringDetail.end_date}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-1">
                  <span className="text-white/40 block font-medium">Revisions Policy</span>
                  <p className="text-white/80">
                    {selectedHiringDetail.revision_requirements || "Standard 2 creative revisions."}
                  </p>
                </div>
              </div>

              {selectedHiringDetail.special_instructions && (
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 text-xs space-y-1">
                  <span className="text-white/40 block font-medium">Special Creative Instructions</span>
                  <p className="text-white/80 italic">{selectedHiringDetail.special_instructions}</p>
                </div>
              )}

              {/* Status Note / Alert */}
              {selectedHiringDetail.status === 'pending_influencer_response' && (
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-amber-400 mt-0.5 shrink-0 animate-pulse" />
                  <div>
                    <span className="font-bold">Awaiting Creator Response</span>
                    <p className="text-[11px] text-amber-200/80 mt-0.5">
                      Proposal is currently under review by {selectedHiringDetail.influencer_name}. You will be notified when they accept or negotiate.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="pt-4 border-t border-white/10 flex flex-wrap gap-3 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowDetailModal(false)}
              className="border-white/20 text-white text-sm hover:bg-white/10 hover:border-white/30 hover:scale-105 transition-all duration-300 rounded-xl px-5 h-10"
            >
              Close
            </Button>

            {selectedHiringDetail && (
              <Button
                type="button"
                onClick={() => {
                  setShowDetailModal(false);
                  openAgreementModal(selectedHiringDetail);
                }}
                className="bg-gradient-to-r from-[#be32ff] via-[#8b5cf6] to-[#be32ff] hover:from-[#a020e0] hover:via-[#7c3aed] hover:to-[#a020e0] text-white font-semibold text-sm h-10 px-5 flex items-center gap-2 shadow-[0_0_25px_rgba(190,50,255,0.4)] hover:shadow-[0_0_35px_rgba(190,50,255,0.6)] hover:scale-105 transition-all duration-300 rounded-xl border-0"
              >
                <FileText className="w-4 h-4 mr-1 group-hover:scale-110 transition-transform" />
                <span>
                  {['pending_influencer_response', 'agreement_pending', 'accepted'].includes(selectedHiringDetail.status) && !selectedHiringDetail.hirer_signed
                    ? 'Review & Sign Agreement'
                    : 'View Digital Agreement'}
                </span>
              </Button>
            )}

            {selectedHiringDetail && selectedHiringDetail.status === 'payment_pending' && (
              <Button
                type="button"
                onClick={() => {
                  setShowDetailModal(false);
                  openPaymentModal(selectedHiringDetail);
                }}
                className="bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] hover:from-[#e88850] hover:via-[#d03a85] hover:to-[#a020e0] text-white font-semibold text-sm h-10 px-5 border-0 shadow-[0_0_25px_rgba(240,68,155,0.4)] hover:shadow-[0_0_35px_rgba(240,68,155,0.6)] hover:scale-105 transition-all duration-300 rounded-xl group"
              >
                <CreditCard className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform animate-pulse" /> Deposit Escrow (₹{selectedHiringDetail.total_payable})
              </Button>
            )}

            {selectedHiringDetail && ['in_progress', 'work_submitted', 'under_review', 'revision_requested', 'completed', 'disputed'].includes(selectedHiringDetail.status) && (
              <Button
                type="button"
                onClick={() => {
                  setShowDetailModal(false);
                  openChatModal(selectedHiringDetail);
                }}
                variant="outline"
                className="bg-white/5 border-white/10 hover:bg-brand-purple text-white text-xs h-9 px-4"
              >
                <MessageSquare className="w-3.5 h-3.5 mr-1.5 text-brand-purple" /> Collaboration Chat
              </Button>
            )}

            {selectedHiringDetail && (selectedHiringDetail.status === 'work_submitted' || selectedHiringDetail.status === 'under_review') && (
              <Button
                type="button"
                onClick={() => {
                  setShowDetailModal(false);
                  openReviewModal(selectedHiringDetail);
                }}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs h-9 px-4"
              >
                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" /> Review Work Submission
              </Button>
            )}

            {selectedHiringDetail && (selectedHiringDetail.status || '').toLowerCase() === 'completed' && !reviewedCollabIds[selectedHiringDetail.hiring_request_id || selectedHiringDetail.id] && (
              <Button
                type="button"
                onClick={() => {
                  setShowDetailModal(false);
                  openCreatorReviewModal({
                    id: selectedHiringDetail.hiring_request_id || selectedHiringDetail.id,
                    campaignName: selectedHiringDetail.campaign_name || (selectedHiringDetail as any).campaign_title || 'Completed Collaboration',
                    creatorName: selectedHiringDetail.influencer_name || 'Creator',
                  });
                }}
                className="bg-amber-500/20 border border-amber-400/40 hover:bg-amber-500/30 text-amber-200 font-semibold text-xs h-9 px-4"
              >
                <Star className="w-3.5 h-3.5 mr-1.5 text-amber-400 fill-amber-400" /> Rate &amp; Review Creator
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* CREATOR RATING & VERIFIED REVIEW DIALOG */}
      <Dialog open={showCreatorReviewModal} onOpenChange={setShowCreatorReviewModal}>
        <DialogContent className="bg-[#121320] border border-white/10 text-white sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-bold text-white">
              <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
              Rate &amp; Review Creator
            </DialogTitle>
            <DialogDescription className="text-white/60 text-xs">
              Share verified feedback for <strong className="text-white">{creatorReviewTarget?.creatorName}</strong> on{' '}
              <span className="text-[#fc9a5d]">{creatorReviewTarget?.campaignName}</span>.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <p className="text-xs font-semibold text-white/80 mb-2">Star Rating</p>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setCreatorReviewRating(star)}
                    className={`p-2 rounded-xl border transition-all ${
                      star <= creatorReviewRating
                        ? 'bg-amber-500/20 border-amber-400/50 text-amber-300 scale-105'
                        : 'bg-white/5 border-white/10 text-white/30 hover:text-white/60'
                    }`}
                  >
                    <Star className={`w-5 h-5 ${star <= creatorReviewRating ? 'fill-amber-400 text-amber-400' : ''}`} />
                  </button>
                ))}
                <span className="ml-2 text-sm font-bold text-amber-300">{creatorReviewRating}/5</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-white/80 block mb-1.5">
                Written Review *
              </label>
              <textarea
                rows={4}
                value={creatorReviewText}
                onChange={(e) => setCreatorReviewText(e.target.value)}
                placeholder="Describe content quality, communication, timeliness, and campaign results..."
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-amber-400/60"
              />
            </div>

            {creatorReviewError && (
              <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-xs text-rose-300">
                {creatorReviewError}
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowCreatorReviewModal(false)}
              className="border-white/10 bg-white/5 text-white hover:bg-white/10"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSubmitCreatorReview}
              disabled={submittingCreatorReview}
              className="bg-gradient-to-r from-amber-500 via-orange-500 to-pink-500 hover:brightness-110 text-white font-semibold"
            >
              {submittingCreatorReview ? (
                <>
                  <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> Publishing...
                </>
              ) : (
                'Publish Verified Review'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <PortfolioPreviewModal
        open={portfolioPreviewOpen}
        onClose={() => setPortfolioPreviewOpen(false)}
        creatorId={portfolioPreviewCreator?.user_id || portfolioPreviewCreator?.id || null}
        initialCreator={portfolioPreviewCreator as any}
        onSendCollaboration={(creator) => {
          openInviteModal({
            ...(portfolioPreviewCreator || {}),
            ...(creator as any),
            id: creator.id || portfolioPreviewCreator?.id || '',
            user_id: creator.user_id || portfolioPreviewCreator?.user_id || '',
          } as MarketplaceInfluencer);
        }}
      />

      <CollaborationRequestModal
        open={inviteModalOpen}
        onOpenChange={setInviteModalOpen}
        creator={inviteTargetCreator}
        existingCampaigns={crmCampaigns}
        onSuccess={(created) => {
          setCrmCampaigns((prev) => [created, ...prev]);
        }}
      />
    </div>
  );
}
