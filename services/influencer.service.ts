import api from '@/lib/api';

export interface InfluencerProfile {
  id?: string;
  user_id?: string;
  fullName?: string;
  full_name?: string;
  username?: string;
  email?: string;
  phone?: string;
  bio?: string;
  category?: string;
  primary_niche?: string;
  niches?: string[];
  location?: string;
  languages?: string[];
  preferredLanguage?: string;
  gender?: string;
  age_range?: string;
  instagram_url?: string;
  youtube_url?: string;
  facebook_url?: string;
  linkedin_url?: string;
  followers?: number;
  follower_count?: number;
  engagement_rate?: number;
  expectedPricePerPost?: number;
  expected_rate?: number;
  portfolio?: any[];
  profile_image?: string;
  profileImageUrl?: string;
  avatar_url?: string;
  cover_image?: string;
  coverImageUrl?: string;
  banner_image?: string;
  profile_completion?: number;
  profileCompletion?: number;
  is_social_connected?: boolean;
  connected_platforms?: string[];
  social_accounts?: any;
  onboarding_status?: string;
  onboardingCompleted?: boolean;
  status?: string;
  created_at?: string;
  updated_at?: string;
  ai_match_score?: number;
  ai_match_explanation?: string;
}

export interface DashboardCreatorProfile {
  user_id: string;
  full_name: string;
  username: string;
  profile_image: string;
  bio: string;
  primary_niche: string;
  location: string;
  gender: string;
  verification_status: 'VERIFIED' | 'PENDING' | 'UNVERIFIED' | string;
  social_accounts: Record<string, any>;
  connected_platforms: string[];
}

export interface DashboardDealSummary {
  id: string;
  title: string;
  business_name: string;
  business_category?: string | null;
  business_logo?: string | null;
  business_location?: string | null;
  budget: number;
  budget_display: string;
  status: string;
  deadline?: string | null;
  collaboration_type: string;
}

export interface DashboardBrandOffer {
  id: string;
  title: string;
  business_id?: string | null;
  business_name: string;
  business_category?: string | null;
  business_logo?: string | null;
  business_location?: string | null;
  niche: string[];
  budget: number;
  budget_display: string;
  platforms: string[];
  duration?: string | null;
  deliverables: string[];
  collaboration_type: string;
  is_applied: boolean;
  application_status?: string | null;
}

export interface DashboardEarningsSummary {
  total_earnings: number;
  pending_payout: number;
  completed_deals_count: number;
  currency: string;
}

export interface DashboardPerformanceMetrics {
  total_reach: number;
  engagement_rate: number;
  completed_collaborations: number;
  active_collaborations: number;
  acceptance_rate: number;
}

export interface DashboardRecentActivityItem {
  id: string;
  activity_type: string;
  title: string;
  description: string;
  timestamp: string;
  meta?: Record<string, any>;
}

export interface InfluencerDashboardData {
  profile: DashboardCreatorProfile;
  verification_status: 'VERIFIED' | 'PENDING' | 'UNVERIFIED' | string;
  social_account_status: Record<string, {
    connected: boolean;
    status: string;
    platform_account_id?: string | null;
    username?: string | null;
  }>;
  profile_completion: number;
  active_collaborations_count: number;
  collaboration_requests_count: number;
  earnings: DashboardEarningsSummary;
  recommended_business_opportunities: DashboardBrandOffer[];
  available_brand_offers: DashboardBrandOffer[];
  active_collaborations: DashboardDealSummary[];
  active_deals: DashboardDealSummary[];
  performance_metrics: DashboardPerformanceMetrics;
  recent_activity: DashboardRecentActivityItem[];
  unread_chat_count: number;
  unread_message_count: number;
}

export interface Influencer {
  id: string;
  name: string;
  platform: string;
  niche: string;
  followers_count: number;
  engagement_rate: number;
  contact_email: string;
  avatar_url?: string;
  ai_match_score?: number;
  ai_match_explanation?: string;
}

export interface Campaign {
  id: string;
  business_id: string;
  influencer_id: string;
  status: string;
  ai_pitch_message: string;
  budget: number;
  created_at?: string;
  pipeline_status?: string;
  influencer_name?: string;
}

export interface OpportunityBusiness {
  id: string;
  name: string;
  logo?: string;
  category?: string;
  location?: string;
  description?: string;
}

export interface OpportunityCampaign {
  id: string;
  title: string;
  description?: string;
  niche: string[];
  platforms: string[];
  collaboration_type: 'Paid' | 'Barter' | 'Product Promotion' | string;
  budget?: number;
  budget_display?: string;
  duration?: string;
  target_audience?: string;
  deliverables: string[];
  status: string;
  created_at?: string;
}

export interface OpportunityItem {
  id: string;
  business: OpportunityBusiness;
  campaign: OpportunityCampaign;
  is_applied: boolean;
  application_status?: string;
}

export interface OpportunitiesResponse {
  items: OpportunityItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export interface DashboardSummary {
  available_opportunities: number;
  new_opportunities: number;
  active_collaborations: number;
  completed_collaborations: number;
  total_earnings: number;
}

export interface OpportunityFilters {
  page?: number;
  limit?: number;
  search?: string;
  niche?: string;
  platform?: string;
  location?: string;
  collaboration_type?: string;
  min_budget?: number;
  max_budget?: number;
  status?: string;
}

export interface ApplyPayload {
  pitch_message: string;
  proposed_budget?: number;
  deliverables?: string[];
}

export interface RecommendedBusinessItem {
  id: string;
  business_id: string;
  business_name: string;
  category: string;
  raw_category?: string;
  location: string;
  description: string;
  tagline?: string;
  logo_url?: string | null;
  website_url?: string | null;
  social_links?: Record<string, string>;
  is_saved: boolean;
  is_verified: boolean;
  verification_status?: string;
  match_score?: number;
  created_at?: string | null;
}

export interface RecommendedBusinessesResponse {
  businesses: RecommendedBusinessItem[];
  total: number;
  page: number;
  limit: number;
  has_more: boolean;
  categories: string[];
}

export interface InfluencerNotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  action_url?: string | null;
  meta?: Record<string, any>;
  created_at: string;
  read_at?: string | null;
}

export interface InfluencerNotificationListResponse {
  success: boolean;
  notifications: InfluencerNotificationItem[];
  unread_count: number;
  total: number;
  page: number;
  limit: number;
  has_more: boolean;
}

export interface CollaborationInvitePayload {
  influencer_id: string;
  campaign_title: string;
  description: string;
  deliverables: string[];
  proposed_budget: number;
  start_date?: string;
  end_date?: string;
  additional_requirements?: string;
}

export interface IncomingCollaborationRequest {
  id: string;
  campaign_id?: string;
  conversation_id?: string;
  business_id?: string;
  business_user_id?: string;
  business_name: string;
  business_category?: string;
  business_logo?: string;
  business_verified?: boolean;
  campaign_title: string;
  description: string;
  budget: number;
  deliverables: string[];
  start_date?: string;
  end_date?: string;
  additional_requirements?: string;
  status: string;
  created_at?: string;
  is_applied?: boolean;
  source?: 'marketplace_campaign' | 'opportunity' | 'hiring_request';
}

export interface SentCollaborationRequest {
  id: string;
  campaign_id?: string;
  business_id?: string;
  business_name: string;
  business_logo?: string;
  campaign_title: string;
  message: string;
  proposed_budget: number;
  deliverables: string[];
  timeline?: string;
  status: string;
  created_at?: string;
}

export interface InfluencerToBusinessRequestPayload {
  business_id: string;
  campaign_id?: string;
  collaboration_title: string;
  message: string;
  collaboration_type: string;
  proposed_budget: number;
  deliverables: string[];
  timeline?: string;
  additional_requirements?: string;
}

const PRIVATE_INFLUENCER_FIELDS = [
  'email',
  'phone',
  'phone_number',
  'payout_account',
  'bank_name',
  'account_number',
  'ifsc_code',
  'upi_id',
  'password',
  'password_hash',
  'access_token',
  'refresh_token',
] as const;

export function sanitizePublicInfluencerProfile(raw: InfluencerProfile): InfluencerProfile {
  const clone: Record<string, any> = { ...raw };
  for (const field of PRIVATE_INFLUENCER_FIELDS) {
    delete clone[field];
  }
  return clone as InfluencerProfile;
}

const influencerService = {
  // --- BUSINESS SIDE ---
  discover: async (params?: { category?: string; min_followers?: number; location?: string; platform?: string }): Promise<{ success: boolean; data: InfluencerProfile[]; message?: string }> => {
    let query = '';
    if (params) {
      const searchParams = new URLSearchParams();
      if (params.category) searchParams.append('category', params.category);
      if (params.min_followers) searchParams.append('min_followers', params.min_followers.toString());
      if (params.location) searchParams.append('location', params.location);
      if (params.platform) searchParams.append('platform', params.platform);
      const queryString = searchParams.toString();
      if (queryString) query = '?' + queryString;
    }
    const res = await api.get('/api/v1/influencers/discover' + query);
    const list: InfluencerProfile[] = Array.isArray(res.data?.data)
      ? res.data.data.map((doc: InfluencerProfile) => sanitizePublicInfluencerProfile(doc))
      : [];
    return {
      success: Boolean(res.data?.success ?? true),
      data: list,
      message: res.data?.message,
    };
  },

  getInfluencerPublicProfile: async (influencerId: string): Promise<{ success: boolean; data: InfluencerProfile | null; fromFallbackList?: boolean }> => {
    const cleanId = encodeURIComponent(influencerId);
    for (const endpoint of [`/api/v1/marketplace/influencers/${cleanId}`, `/api/v1/influencers/${cleanId}`]) {
      try {
        const res = await api.get(endpoint);
        if (res.data?.data) {
          return {
            success: true,
            data: sanitizePublicInfluencerProfile(res.data.data),
          };
        }
        if (res.data && (res.data.id || res.data.user_id || res.data.username)) {
          return {
            success: true,
            data: sanitizePublicInfluencerProfile(res.data),
          };
        }
      } catch {
        // Try next endpoint / fallback list
      }
    }

    const [discRes, shortRes] = await Promise.allSettled([
      influencerService.discover(),
      influencerService.getShortlist(),
    ]);

    const candidates: InfluencerProfile[] = [];
    if (discRes.status === 'fulfilled' && Array.isArray(discRes.value?.data)) {
      candidates.push(...discRes.value.data);
    }
    if (shortRes.status === 'fulfilled' && Array.isArray(shortRes.value?.data)) {
      candidates.push(...shortRes.value.data);
    }

    const matched = candidates.find(
      (item) => item.id === influencerId || item.user_id === influencerId || item.username === influencerId
    );
    return {
      success: Boolean(matched),
      data: matched ? sanitizePublicInfluencerProfile(matched) : null,
      fromFallbackList: true,
    };
  },

  searchLocations: async (text: string): Promise<{ success: boolean; data: any }> => {
    try {
      const res = await api.get(`/api/v1/influencers/locations/search?text=${encodeURIComponent(text)}`);
      return res.data;
    } catch {
      return { success: false, data: [] };
    }
  },

  addInfluencer: async (data: Omit<Influencer, 'id'>): Promise<{ success: boolean; data: Influencer }> => {
    const res = await api.post('/api/v1/influencers/add', data);
    return res.data;
  },

  deleteInfluencer: async (id: string): Promise<{ success: boolean; message: string }> => {
    const res = await api.delete('/api/v1/influencers/' + id);
    return res.data;
  },

  generatePitch: async (influencerId: string, style?: string): Promise<{ success: boolean; pitch: string }> => {
    const res = await api.post('/api/v1/influencers/' + influencerId + '/generate-pitch', { style });
    return res.data;
  },

  createCampaign: async (influencerId: string, message: string, budget: number = 0, deliverables: string[] = []): Promise<{ success: boolean; data: Campaign }> => {
    const res = await api.post('/api/v1/influencers/campaigns', {
      influencer_id: influencerId,
      message,
      budget,
      deliverables,
    });
    return res.data;
  },

  sendCollaborationInvite: async (payload: CollaborationInvitePayload): Promise<{ success: boolean; data: Campaign }> => {
    const timelineParts = [
      payload.start_date ? `Start: ${payload.start_date}` : '',
      payload.end_date ? `End: ${payload.end_date}` : '',
    ].filter(Boolean);

    const formattedBrief = [
      `[Campaign: ${payload.campaign_title.trim()}]`,
      payload.description.trim(),
      timelineParts.length > 0 ? `Timeline: ${timelineParts.join(' | ')}` : '',
      payload.additional_requirements?.trim() ? `Requirements: ${payload.additional_requirements.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    const res = await api.post('/api/v1/influencers/campaigns', {
      influencer_id: payload.influencer_id,
      campaign_title: payload.campaign_title.trim(),
      title: payload.campaign_title.trim(),
      message: formattedBrief,
      description: payload.description.trim(),
      budget: Number(payload.proposed_budget),
      deliverables: payload.deliverables,
      start_date: payload.start_date || undefined,
      end_date: payload.end_date || undefined,
      additional_requirements: payload.additional_requirements?.trim() || undefined,
    });
    return res.data;
  },

  getCampaigns: async (): Promise<{ success: boolean; data: Campaign[] }> => {
    const res = await api.get('/api/v1/influencers/campaigns');
    return {
      success: Boolean(res.data?.success ?? true),
      data: Array.isArray(res.data?.data) ? res.data.data : [],
    };
  },

  getCampaignDashboard: async (campaignId: string): Promise<{ success: boolean; data: any }> => {
    const res = await api.get('/api/v1/influencers/campaigns/' + campaignId + '/dashboard');
    return res.data;
  },

  getCampaignInsights: async (campaignId: string): Promise<{ success: boolean; data: { insights: string; recommendations: string } }> => {
    const res = await api.get('/api/v1/influencers/campaigns/' + campaignId + '/insights');
    return res.data;
  },

  toggleShortlist: async (influencerId: string): Promise<{ success: boolean; action?: string; message: string }> => {
    const res = await api.post('/api/v1/influencers/' + encodeURIComponent(influencerId) + '/shortlist');
    return res.data;
  },

  getShortlist: async (): Promise<{ success: boolean; data: InfluencerProfile[] }> => {
    const res = await api.get('/api/v1/influencers/shortlist');
    const list: InfluencerProfile[] = Array.isArray(res.data?.data)
      ? res.data.data.map((doc: InfluencerProfile) => sanitizePublicInfluencerProfile(doc))
      : [];
    return { success: Boolean(res.data?.success ?? true), data: list };
  },

  getBusinessApplications: async (): Promise<{ success: boolean; data: any[] }> => {
    const res = await api.get('/api/v1/business/collaborations/applications');
    return {
      success: Boolean(res.data?.success ?? true),
      data: Array.isArray(res.data?.data) ? res.data.data : [],
    };
  },

  updateApplicationStatus: async (appId: string, status: 'accepted' | 'rejected' | string): Promise<{ success: boolean; message: string }> => {
    const res = await api.put('/api/v1/business/collaborations/applications/' + encodeURIComponent(appId) + '/status', { status });
    return res.data;
  },

  getBusinessCollaborations: async (): Promise<{ success: boolean; data: any[] }> => {
    const res = await api.get('/api/v1/business/collaborations');
    return {
      success: Boolean(res.data?.success ?? true),
      data: Array.isArray(res.data?.data) ? res.data.data : [],
    };
  },

  // --- INFLUENCER / OPPORTUNITY APIS ---
  getMyProfile: async (): Promise<{ success: boolean; data: InfluencerProfile | null }> => {
    try {
      const res = await api.get('/api/v1/influencer');
      return res.data;
    } catch {
      return { success: false, data: null };
    }
  },

  updateMyProfile: async (data: Partial<InfluencerProfile>): Promise<{ success: boolean; data: InfluencerProfile; message: string }> => {
    const res = await api.put('/api/v1/influencer', data);
    return res.data;
  },

  getMyPortfolio: async (): Promise<{ success: boolean; items: any[]; total: number }> => {
    const res = await api.get('/api/v1/influencer/me/portfolio');
    return {
      success: Boolean(res.data?.success ?? true),
      items: Array.isArray(res.data?.items) ? res.data.items : [],
      total: Number(res.data?.total ?? 0),
    };
  },

  uploadPortfolioMedia: async (file: File): Promise<{
    success: boolean;
    url: string;
    media_url: string;
    filename: string;
    mime_type: string;
    media_type: 'image' | 'video';
    size_bytes: number;
  }> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post('/api/v1/influencer/me/portfolio/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  addPortfolioItem: async (item: {
    title: string;
    description?: string;
    caption?: string;
    category?: string;
    platform?: string;
    media_type?: string;
    type?: string;
    url?: string;
    media_url?: string;
    thumbnail_url?: string;
  }): Promise<{ success: boolean; item: any; completion_percentage?: number; message?: string }> => {
    const res = await api.post('/api/v1/influencer/me/portfolio', item);
    return res.data;
  },

  updatePortfolioItem: async (
    itemId: string,
    item: {
      title?: string;
      description?: string;
      caption?: string;
      category?: string;
      platform?: string;
      media_type?: string;
      type?: string;
      url?: string;
      media_url?: string;
      thumbnail_url?: string;
    }
  ): Promise<{ success: boolean; item: any; completion_percentage?: number; message?: string }> => {
    const res = await api.put(`/api/v1/influencer/me/portfolio/${encodeURIComponent(itemId)}`, item);
    return res.data;
  },

  deletePortfolioItem: async (itemId: string): Promise<{ success: boolean; completion_percentage?: number; message?: string }> => {
    const res = await api.delete(`/api/v1/influencer/me/portfolio/${encodeURIComponent(itemId)}`);
    return res.data;
  },

  getDashboard: async (): Promise<{ success: boolean; data: InfluencerDashboardData }> => {
    const res = await api.get('/api/v1/influencer/dashboard');
    return res.data;
  },

  getAnalytics: async (): Promise<{ success: boolean; data?: any }> => {
    const res = await api.get('/api/v1/influencer/analytics');
    return res.data;
  },

  getMyContentSubmissions: async (): Promise<{ success: boolean; data: any[] }> => {
    try {
      const res = await api.get('/api/v1/influencer/content');
      return res.data;
    } catch {
      return { success: false, data: [] };
    }
  },

  getDashboardSummary: async (): Promise<{ success: boolean; data: DashboardSummary }> => {
    try {
      const res = await api.get('/api/v1/influencer/dashboard');
      const d = res.data?.data;
      if (d) {
        return {
          success: true,
          data: {
            available_opportunities: d.recommended_business_opportunities?.length ?? 0,
            new_opportunities: d.collaboration_requests_count ?? 0,
            active_collaborations: d.active_collaborations_count ?? 0,
            completed_collaborations: d.earnings?.completed_deals_count ?? 0,
            total_earnings: d.earnings?.total_earnings ?? 0
          }
        };
      }
    } catch {
      // Return zeroed summary rather than fabricated earnings
    }
    return {
      success: false,
      data: {
        available_opportunities: 0,
        new_opportunities: 0,
        active_collaborations: 0,
        completed_collaborations: 0,
        total_earnings: 0
      }
    };
  },

  getOpportunitySummary: async (): Promise<{ success: boolean; data: { available_opportunities: number; new_opportunities: number; active_collaborations: number; completed_collaborations: number; total_earnings: number } }> => {
    try {
      const res = await api.get('/api/v1/influencer/dashboard');
      const d = res.data?.data;
      if (d) {
        return {
          success: true,
          data: {
            available_opportunities: d.recommended_business_opportunities?.length ?? 0,
            new_opportunities: d.collaboration_requests_count ?? 0,
            active_collaborations: d.active_collaborations_count ?? 0,
            completed_collaborations: d.earnings?.completed_deals_count ?? 0,
            total_earnings: d.earnings?.total_earnings ?? 0
          }
        };
      }
    } catch {
      // Return zeroed summary rather than fabricated earnings
    }
    return {
      success: false,
      data: {
        available_opportunities: 0,
        new_opportunities: 0,
        active_collaborations: 0,
        completed_collaborations: 0,
        total_earnings: 0
      }
    };
  },

  getRecommendedBusinesses: async (filters: {
    category?: string;
    search?: string;
    location?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<{ success: boolean; data: RecommendedBusinessesResponse }> => {
    const params = new URLSearchParams();
    if (filters.category && filters.category !== 'All' && filters.category !== 'all') {
      params.append('category', filters.category);
    }
    if (filters.search?.trim()) params.append('search', filters.search.trim());
    if (filters.location?.trim()) params.append('location', filters.location.trim());
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));
    const qs = params.toString();
    const res = await api.get(qs ? `/api/v1/influencer/recommended-businesses?${qs}` : '/api/v1/influencer/recommended-businesses');
    const payload = res.data?.data || res.data || {};
    return {
      success: Boolean(res.data?.success ?? true),
      data: {
        businesses: Array.isArray(payload.businesses) ? payload.businesses : [],
        total: Number(payload.total || 0),
        page: Number(payload.page || 1),
        limit: Number(payload.limit || 12),
        has_more: Boolean(payload.has_more),
        categories: Array.isArray(payload.categories) ? payload.categories : [],
      },
    };
  },

  getSavedBusinesses: async (page: number = 1, limit: number = 50): Promise<{ success: boolean; data: { businesses: RecommendedBusinessItem[]; total: number } }> => {
    const res = await api.get(`/api/v1/influencer/saved-businesses?page=${page}&limit=${limit}`);
    const payload = res.data?.data || res.data || {};
    return {
      success: Boolean(res.data?.success ?? true),
      data: {
        businesses: Array.isArray(payload.businesses) ? payload.businesses : [],
        total: Number(payload.total || 0),
      },
    };
  },

  saveBusiness: async (businessId: string, notes?: string): Promise<{ success: boolean; is_saved: boolean }> => {
    const res = await api.post(`/api/v1/influencer/saved-businesses/${encodeURIComponent(businessId)}`, notes ? { notes } : {});
    return { success: true, is_saved: Boolean(res.data?.is_saved ?? true) };
  },

  unsaveBusiness: async (businessId: string): Promise<{ success: boolean; is_saved: boolean }> => {
    const res = await api.delete(`/api/v1/influencer/saved-businesses/${encodeURIComponent(businessId)}`);
    return { success: true, is_saved: Boolean(res.data?.is_saved ?? false) };
  },

  getNotifications: async (page: number = 1, limit: number = 25, unreadOnly: boolean = false): Promise<InfluencerNotificationListResponse> => {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      unread_only: String(unreadOnly),
    });
    const res = await api.get(`/api/v1/influencer/notifications?${params.toString()}`);
    return {
      success: Boolean(res.data?.success ?? true),
      notifications: Array.isArray(res.data?.notifications) ? res.data.notifications : [],
      unread_count: Number(res.data?.unread_count || 0),
      total: Number(res.data?.total || 0),
      page: Number(res.data?.page || page),
      limit: Number(res.data?.limit || limit),
      has_more: Boolean(res.data?.has_more),
    };
  },

  getUnreadNotificationCount: async (): Promise<number> => {
    const res = await api.get('/api/v1/influencer/notifications/unread-count');
    return Number(res.data?.unread_count ?? res.data?.data?.unread_count ?? 0);
  },

  markNotificationRead: async (notificationId: string): Promise<{ success: boolean }> => {
    const res = await api.patch(`/api/v1/influencer/notifications/${encodeURIComponent(notificationId)}/read`);
    return res.data;
  },

  markAllNotificationsRead: async (): Promise<{ success: boolean }> => {
    const res = await api.post('/api/v1/influencer/notifications/read-all');
    return res.data;
  },

  getIncomingCollaborationRequests: async (): Promise<{ success: boolean; data: IncomingCollaborationRequest[] }> => {
    const [hiringRes, campRes, appsRes] = await Promise.allSettled([
      api.get('/api/v1/marketplace/hiring/incoming'),
      api.get('/api/v1/influencer/marketplace/campaigns'),
      api.get('/api/v1/influencer/marketplace/applications'),
    ]);

    const appliedCampaignMap = new Map<string, string>();
    if (appsRes.status === 'fulfilled' && Array.isArray(appsRes.value.data?.data)) {
      for (const app of appsRes.value.data.data) {
        if (app.campaign_id) {
          appliedCampaignMap.set(String(app.campaign_id), String(app.status || 'pending'));
        }
      }
    }

    if (hiringRes.status === 'rejected' && campRes.status === 'rejected') {
      throw hiringRes.reason || campRes.reason;
    }

    const mapped: IncomingCollaborationRequest[] = [];
    const seen = new Set<string>();

    if (hiringRes.status === 'fulfilled') {
      const hrList = Array.isArray(hiringRes.value.data?.data)
        ? hiringRes.value.data.data
        : Array.isArray(hiringRes.value.data?.items)
          ? hiringRes.value.data.items
          : [];
      for (const item of hrList) {
        const id = String(item.hiring_request_id || item.id || item._id || '');
        if (!id || seen.has(id)) continue;
        seen.add(id);
        const rawBusinessName = String(item.business_name || item.hirer_name || '').trim();
        mapped.push({
          id,
          campaign_id: item.campaign_id ? String(item.campaign_id) : undefined,
          conversation_id: item.conversation_id ? String(item.conversation_id) : undefined,
          business_id: item.business_id ? String(item.business_id) : undefined,
          business_user_id: item.hirer_id || item.business_user_id ? String(item.hirer_id || item.business_user_id) : undefined,
          business_name:
            rawBusinessName && rawBusinessName.toLowerCase() !== 'unknown business'
              ? rawBusinessName
              : 'Registered Business Partner',
          business_category: item.business_category || undefined,
          business_logo: item.business_logo || undefined,
          business_verified: Boolean(item.business_verified ?? true),
          campaign_title: item.campaign_title || item.campaign_name || 'Brand Collaboration Invite',
          description: String(item.campaign_description || item.campaign_objectives || ''),
          budget: Number(item.agreed_budget ?? item.proposed_compensation ?? item.proposed_budget ?? 0),
          deliverables: Array.isArray(item.deliverables) ? item.deliverables : [],
          start_date: item.start_date || undefined,
          end_date: item.end_date || undefined,
          additional_requirements: item.additional_requirements || undefined,
          status: String(item.canonical_status || item.status || 'pending'),
          created_at: item.created_at || undefined,
          is_applied: !['pending', 'negotiation', 'pending_influencer_response'].includes(String(item.status || '').toLowerCase()),
          source: 'hiring_request',
        });
      }
    }

    const rawList = campRes.status === 'fulfilled' && Array.isArray(campRes.value.data?.data) ? campRes.value.data.data : [];
    for (const item of rawList) {
      const id = String(item.id || item._id || '');
      if (!id || seen.has(id)) continue;
      seen.add(id);
      const rawBrief = String(item.description || item.ai_pitch_message || '');
      let title = item.campaign_title || item.title || '';
      if (!title) {
        const titleMatch = rawBrief.match(/^\[Campaign:\s*([^\]]+)\]/);
        title = titleMatch ? titleMatch[1].trim() : 'Brand Collaboration Invite';
      }
      const cleanedDescription = rawBrief.replace(/^\[Campaign:[^\]]+\]\s*/, '').trim();
      const appliedStatus = appliedCampaignMap.get(id);

      const rawBusinessName = String(item.business_name || '').trim();
      const safeBusinessName =
        rawBusinessName && rawBusinessName.toLowerCase() !== 'unknown business'
          ? rawBusinessName
          : 'Registered Business Partner';

      const campStatus = String(item.status || 'pending').toLowerCase();
      const resolvedStatus =
        appliedStatus && appliedStatus !== 'pending'
          ? appliedStatus
          : campStatus === 'applied'
            ? 'applied'
            : (campStatus !== 'pending' ? campStatus : (appliedStatus || 'pending'));

      mapped.push({
        id,
        campaign_id: id,
        conversation_id: item.conversation_id ? String(item.conversation_id) : undefined,
        business_id: item.business_id ? String(item.business_id) : undefined,
        business_user_id: item.business_user_id ? String(item.business_user_id) : undefined,
        business_name: safeBusinessName,
        business_category: item.business_category || undefined,
        business_logo: item.business_logo || undefined,
        business_verified: Boolean(item.business_verified ?? item.is_verified),
        campaign_title: title,
        description: cleanedDescription,
        budget: Number(item.budget || 0),
        deliverables: Array.isArray(item.deliverables) ? item.deliverables : [],
        start_date: item.start_date || undefined,
        end_date: item.end_date || undefined,
        additional_requirements: item.additional_requirements || undefined,
        status: resolvedStatus,
        created_at: item.created_at || undefined,
        is_applied: Boolean(appliedStatus || campStatus !== 'pending'),
        source: 'marketplace_campaign',
      });
    }

    return { success: true, data: mapped };
  },

  getSentCollaborationRequests: async (): Promise<{ success: boolean; data: SentCollaborationRequest[] }> => {
    const [hiringSentRes, appsRes] = await Promise.allSettled([
      api.get('/api/v1/marketplace/hiring/sent'),
      api.get('/api/v1/influencer/marketplace/applications'),
    ]);

    if (hiringSentRes.status === 'rejected' && appsRes.status === 'rejected') {
      throw hiringSentRes.reason || appsRes.reason;
    }

    const mapped: SentCollaborationRequest[] = [];
    const seen = new Set<string>();

    if (hiringSentRes.status === 'fulfilled') {
      const hrSent = Array.isArray(hiringSentRes.value.data?.data)
        ? hiringSentRes.value.data.data
        : Array.isArray(hiringSentRes.value.data?.items)
          ? hiringSentRes.value.data.items
          : [];
      for (const hr of hrSent) {
        const id = String(hr.hiring_request_id || hr.id || hr._id || '');
        if (!id || seen.has(id)) continue;
        seen.add(id);
        const rawBizName = String(hr.business_name || '').trim();
        mapped.push({
          id,
          campaign_id: hr.campaign_id ? String(hr.campaign_id) : undefined,
          business_id: hr.business_id ? String(hr.business_id) : undefined,
          business_name:
            rawBizName && rawBizName.toLowerCase() !== 'unknown business'
              ? rawBizName
              : 'Registered Business Partner',
          business_logo: hr.business_logo || undefined,
          campaign_title: hr.campaign_title || hr.campaign_name || 'Collaboration Proposal',
          message: String(hr.campaign_description || hr.campaign_objectives || ''),
          proposed_budget: Number(hr.agreed_budget ?? hr.proposed_budget ?? hr.proposed_compensation ?? 0),
          deliverables: Array.isArray(hr.deliverables) ? hr.deliverables : [],
          timeline: hr.expected_timeline || undefined,
          status: String(hr.canonical_status || hr.status || 'pending'),
          created_at: hr.created_at || undefined,
        });
      }
    }

    const rawList = appsRes.status === 'fulfilled' && Array.isArray(appsRes.value.data?.data) ? appsRes.value.data.data : [];
    for (const app of rawList) {
      const id = String(app.id || app._id || '');
      if (!id || seen.has(id)) continue;
      seen.add(id);
      const rawBizName = String(app.business_name || '').trim();
      mapped.push({
        id,
        campaign_id: app.campaign_id ? String(app.campaign_id) : undefined,
        business_id: app.business_id ? String(app.business_id) : undefined,
        business_name:
          rawBizName && rawBizName.toLowerCase() !== 'unknown business'
            ? rawBizName
            : 'Registered Business Partner',
        business_logo: app.business_logo || undefined,
        campaign_title: app.campaign_title || app.campaign_name || 'Collaboration Proposal',
        message: String(app.message || ''),
        proposed_budget: Number(app.proposed_price ?? app.proposed_budget ?? 0),
        deliverables: Array.isArray(app.deliverables) ? app.deliverables : [],
        timeline: app.timeline || undefined,
        status: String(app.status || 'pending'),
        created_at: app.created_at || undefined,
      });
    }
    return { success: true, data: mapped };
  },

  sendInfluencerCollaborationRequest: async (
    payload: InfluencerToBusinessRequestPayload
  ): Promise<{ success: boolean; message: string }> => {
    if (payload.campaign_id) {
      const res = await api.post(
        `/api/v1/influencer/marketplace/campaigns/${encodeURIComponent(payload.campaign_id)}/apply`,
        {
          message: `[${payload.collaboration_title}] (${payload.collaboration_type}) ${payload.message}`,
          proposed_price: payload.proposed_budget,
        }
      );
      return {
        success: Boolean(res.data?.success ?? true),
        message: res.data?.message || 'Collaboration request sent.',
      };
    }

    const res = await api.post('/api/v1/marketplace/hiring/to-business', {
      business_id: payload.business_id,
      campaign_id: payload.campaign_id || undefined,
      campaign_title: payload.collaboration_title,
      campaign_description: payload.message,
      collaboration_type: payload.collaboration_type,
      proposed_budget: payload.proposed_budget ?? 0,
      deliverables: payload.deliverables || [],
      expected_timeline: payload.timeline || undefined,
      additional_notes: payload.additional_requirements || undefined,
    });
    return {
      success: Boolean(res.data?.success ?? true),
      message: res.data?.message || 'Collaboration request sent.',
    };
  },

  respondToCollaborationRequest: async (
    campaignId: string,
    action: 'accept' | 'decline' | 'negotiate',
    payload: { message?: string; proposed_price?: number; source?: string } = {}
  ): Promise<{ success: boolean; message: string; data?: any }> => {
    const cleanId = encodeURIComponent(campaignId);
    if (payload.source === 'hiring_request') {
      const res = await api.put(`/api/v1/marketplace/hiring/${cleanId}/respond`, {
        action,
        note: payload.message?.trim() || undefined,
        proposed_terms: action === 'negotiate' ? (payload.message?.trim() || undefined) : undefined,
        proposed_budget: payload.proposed_price,
      });
      return {
        success: Boolean(res.data?.success ?? true),
        message: res.data?.message || 'Response submitted successfully.',
        data: res.data?.data || res.data?.hiring_request,
      };
    }

    if (action === 'accept' || action === 'negotiate') {
      const msg =
        payload.message?.trim() ||
        (action === 'accept'
          ? 'Accepted collaboration invitation and ready to begin.'
          : 'Proposed revised terms for collaboration.');
      const res = await api.post(`/api/v1/influencer/marketplace/campaigns/${cleanId}/apply`, {
        action,
        message: action === 'negotiate' ? `[Negotiation Proposal] ${msg}` : msg,
        proposed_price: payload.proposed_price,
      });
      return {
        success: Boolean(res.data?.success ?? true),
        message: res.data?.message || 'Response submitted successfully.',
        data: res.data?.data,
      };
    }

    // Attempt explicit decline/respond endpoint if supported on backend; throws HTTP error if pending.
    const res = await api.post(`/api/v1/influencer/marketplace/campaigns/${cleanId}/decline`, {
      message: payload.message?.trim() || 'Declined collaboration invitation.',
    });
    return {
      success: Boolean(res.data?.success ?? true),
      message: res.data?.message || 'Invitation declined.',
    };
  },

  getOpportunities: async (filters: OpportunityFilters = {}): Promise<{ success: boolean; data: OpportunitiesResponse }> => {
    const params = new URLSearchParams();
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));
    if (filters.search) params.append('search', filters.search);
    if (filters.niche && filters.niche !== 'all') params.append('niche', filters.niche);
    if (filters.platform && filters.platform !== 'all') params.append('platform', filters.platform);
    if (filters.location && filters.location !== 'all') params.append('location', filters.location);
    if (filters.collaboration_type && filters.collaboration_type !== 'all') params.append('collaboration_type', filters.collaboration_type);
    if (filters.min_budget !== undefined) params.append('min_budget', String(filters.min_budget));
    if (filters.max_budget !== undefined) params.append('max_budget', String(filters.max_budget));
    if (filters.status) params.append('status', filters.status);

    const qs = params.toString();
    const url = qs ? `/api/v1/influencer/opportunities?${qs}` : '/api/v1/influencer/opportunities';
    const res = await api.get(url);
    return res.data;
  },

  getOpportunityById: async (opportunityId: string): Promise<{ success: boolean; data?: OpportunityItem }> => {
    const res = await api.get(`/api/v1/influencer/opportunities/${encodeURIComponent(opportunityId)}`);
    return res.data;
  },

  applyForOpportunity: async (opportunityId: string, payload: ApplyPayload): Promise<{ success: boolean; message: string; application_id?: string }> => {
    const res = await api.post(`/api/v1/influencer/opportunities/${encodeURIComponent(opportunityId)}/apply`, payload);
    return res.data;
  },

  getPayoutAccount: async (): Promise<{ success: boolean; data?: any }> => {
    try {
      const res = await api.get('/api/v1/influencer/me/payout-account');
      return res.data;
    } catch {
      return { success: false };
    }
  },

  savePayoutAccount: async (payload: { account_holder_name: string; bank_name: string; account_number: string; ifsc_code: string; upi_id?: string }): Promise<{ success: boolean; message: string; data?: any }> => {
    const res = await api.post('/api/v1/influencer/me/payout-account', payload);
    return res.data;
  },

  getMyCollaborations: async (status?: string): Promise<{ success: boolean; data: any[] }> => {
    const qs = status && status !== 'ALL' ? `?status=${encodeURIComponent(status)}` : '';
    const res = await api.get(`/api/v1/influencer/collaborations${qs}`);
    const list = Array.isArray(res.data?.data)
      ? res.data.data
      : Array.isArray(res.data?.collaborations)
        ? res.data.collaborations
        : Array.isArray(res.data?.items)
          ? res.data.items
          : [];
    return {
      success: Boolean(res.data?.success ?? true),
      data: list,
    };
  }
};

export default influencerService;
