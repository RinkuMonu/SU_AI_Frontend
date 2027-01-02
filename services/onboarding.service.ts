import api from '@/lib/api';

export interface OnboardingStatus {
  onboarding_completed?: boolean;
  onboardingCompleted?: boolean;
  is_completed?: boolean;
  is_pending?: boolean;
  business_profile_completed: boolean;
  social_connection_completed: boolean;
  connected_platforms: string[];
  onboarding_step: number;
  subscription_status: string;
  selected_plan_id: string;
  onboarding_completed_at: string | null;
  selected_services?: string[];
  selectedServices?: string[];
  business_services?: string[];
  online_presence?: string | null;
  business_type?: string | null;
  role?: string;
  can_access_dashboard?: boolean;
  requires_onboarding?: boolean;
  next_step?: string;
  steps?: {
    step_1_brand_kit?: any;
    step_2_social_connectivity?: any;
    step_3_subscription_plan?: any;
    [key: string]: any;
  };
}

export interface GoogleMapsSelectPayload {
  place_id: string;
  name?: string;
  business_name?: string;
  formatted_address?: string;
  latitude?: number;
  longitude?: number;
  rating?: number;
  review_count?: number;
  user_ratings_total?: number;
  website?: string;
  phone_number?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
  types?: string[];
  photos?: string[];
  google_maps_url?: string;
  [key: string]: any;
}

export interface GoogleMapsProfilePayload {
  business_name: string;
  promotion_goal: string;
  category?: string;
  target_audience?: string;
  differentiators?: string[];
  logo_url?: string;
  tagline?: string;
  products_services?: string[];
  [key: string]: any;
}

export interface SavePlatformsPayload {
  selected_platforms: string[];
  platform_urls?: Record<string, string>;
  custom_platform_name?: string;
  other_platform_name?: string;
  directory_listings?: string[];
  additional_listings?: string[];
  custom_listing_name?: string;
  website_url?: string;
  skip_website?: boolean;
  onboarding_source?: 'marketplace_seller' | 'wholesale_b2b';
  [key: string]: any;
}

export const ONLINE_PRESENCE_BACKEND_MAP: Record<string, string> = {
  website: 'website',
  google_maps: 'google_maps',
  marketplace: 'marketplace_seller',
  marketplace_seller: 'marketplace_seller',
  b2b: 'wholesale_b2b',
  wholesale_b2b: 'wholesale_b2b',
  none: 'no_online_presence',
  no_online_presence: 'no_online_presence',
  social_media: 'other',
  other: 'other',
  something_else: 'something_else',
};

export const BACKEND_TO_PRESENCE_MAP: Record<string, string> = {
  website: 'website',
  google_maps: 'google_maps',
  marketplace_seller: 'marketplace',
  marketplace: 'marketplace',
  wholesale_b2b: 'b2b',
  b2b: 'b2b',
  no_online_presence: 'none',
  none: 'none',
  other: 'other',
  something_else: 'other',
};

/**
 * Extracts descriptive error messages from Axios / FastAPI / Pydantic responses.
 * Avoids displaying generic "Request failed with status code 400" messages.
 */
export function extractErrorMessage(
  err: any,
  fallbackMessage: string = 'Something went wrong. Please try again.'
): string {
  if (!err) return fallbackMessage;

  // 1. FastAPI / Pydantic detail field
  const detail = err.response?.data?.detail;
  if (detail) {
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail)) {
      const messages = detail
        .map((d: any) => {
          if (typeof d === 'string') return d;
          if (d?.msg) {
            const field = Array.isArray(d?.loc) ? d.loc.filter((l: any) => l !== 'body').join('.') : '';
            return field ? `${field}: ${d.msg}` : d.msg;
          }
          return JSON.stringify(d);
        })
        .filter(Boolean);
      if (messages.length > 0) return messages.join('; ');
    }
    if (typeof detail === 'object' && detail.msg) return detail.msg;
    if (typeof detail === 'object') {
      try {
        return JSON.stringify(detail);
      } catch (_) {}
    }
  }

  // 2. Custom backend message or error fields
  const message = err.response?.data?.message;
  if (typeof message === 'string' && message.trim()) return message;

  const error = err.response?.data?.error;
  if (typeof error === 'string' && error.trim()) return error;

  // 3. Fallback to err.message if descriptive and not just standard Axios status text
  if (typeof err.message === 'string' && err.message.trim() && !err.message.includes('status code')) {
    return err.message;
  }

  return fallbackMessage;
}

export const OnboardingService = {
  /**
   * Get full onboarding status from backend
   */
  getStatus: async (): Promise<OnboardingStatus> => {
    const response = await api.get('/api/v1/onboarding/status');
    return response.data?.data || response.data;
  },

  /**
   * Check if onboarding has been marked completed on the backend
   */
  isCompleted: async (token?: string): Promise<boolean> => {
    try {
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
      const response = await api.get('/api/v1/onboarding/status', config);
      const data = response.data?.data || response.data;
      if (!data) return false;
      return Boolean(
        data.onboarding_completed === true ||
        data.onboardingCompleted === true ||
        data.is_completed === true ||
        Boolean(data.onboarding_completed_at)
      );
    } catch (_) {
      return false;
    }
  },

  /**
   * Save onboarding progress (step number, partial metadata)
   */
  updateProgress: async (payload: Partial<OnboardingStatus> & Record<string, any>) => {
    const { data } = await api.patch('/api/v1/onboarding/progress', payload);
    return data;
  },

  /**
   * Finalize onboarding: marks account active & completed in database
   */
  completeOnboarding: async () => {
    try {
      const { data } = await api.post('/api/v1/onboarding/complete', {});
      return data;
    } catch (err: any) {
      // Fallback to progress patch if POST /complete is blocked
      const { data } = await api.patch('/api/v1/onboarding/progress', {
        onboarding_completed: true,
        is_completed: true,
      });
      return data;
    }
  },

  // ─── Business Services Endpoints ───
  saveSelectedServices: async (selected_services: string[]): Promise<string[]> => {
    const attemptSave = async () => {
      const response = await api.post('/api/v1/onboarding/services', { selected_services });
      const data = response.data?.data || response.data;
      return data?.selected_services || selected_services;
    };

    try {
      return await attemptSave();
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 502 || status === 503 || status === 504 || !err?.response) {
        await new Promise((r) => setTimeout(r, 800));
        try {
          return await attemptSave();
        } catch (retryErr: any) {
          const retryStatus = retryErr?.response?.status;
          const detail =
            retryErr?.response?.data?.detail ||
            retryErr?.response?.data?.message ||
            (retryStatus === 503
              ? 'Server is temporarily unavailable (503). Please try again in a moment.'
              : retryErr?.message || 'Failed to save selected services.');
          throw new Error(detail);
        }
      }
      const detail =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        'Failed to save selected services.';
      throw new Error(detail);
    }
  },

  getSelectedServices: async (): Promise<string[]> => {
    try {
      const response = await api.get('/api/v1/onboarding/services');
      const data = response.data?.data || response.data;
      return data?.selected_services || (Array.isArray(data) ? data : []);
    } catch (_) {
      return [];
    }
  },

  // ─── Online Presence (Business Source) Endpoints ───
  saveOnlinePresence: async (presence: string, extraDetails: Record<string, any> = {}, ...rest: any[]): Promise<any> => {
    const canonicalPresence = ONLINE_PRESENCE_BACKEND_MAP[presence] || presence;
    let payload: Record<string, any> = { online_presence: canonicalPresence };
    if (typeof extraDetails === 'object' && extraDetails !== null) {
      payload = { ...payload, ...extraDetails };
    }
    if (rest.length > 0 && typeof rest[0] === 'object' && rest[0] !== null) {
      payload = { ...payload, ...rest[0] };
    }
    if (payload.online_presence) {
      payload.online_presence = ONLINE_PRESENCE_BACKEND_MAP[payload.online_presence] || payload.online_presence;
    }
    const response = await api.post('/api/v1/onboarding/online-presence', payload);
    return response.data?.data || response.data;
  },

  getOnlinePresence: async (): Promise<any> => {
    try {
      const response = await api.get('/api/v1/onboarding/online-presence');
      return response.data?.data || response.data;
    } catch (_) {
      return null;
    }
  },

  // ─── Website Analysis Onboarding Endpoints ───
  startWebsiteAnalysis: async (website_url: string, business_name?: string, onboarding_type?: string): Promise<any> => {
    const response = await api.post('/api/v1/onboarding/website-analysis', {
      website_url,
      url: website_url,
      onboarding_type: onboarding_type || 'website',
      business_name,
    });
    return response.data?.data || response.data;
  },

  getWebsiteAnalysisLatest: async (): Promise<any> => {
    try {
      const response = await api.get('/api/v1/onboarding/website-analysis/latest');
      return response.data?.data || response.data;
    } catch (_) {
      return null;
    }
  },

  saveBusinessDetails: async (details: Record<string, any>): Promise<any> => {
    const response = await api.put('/api/v1/onboarding/business-details', details);
    return response.data?.data || response.data;
  },

  saveBrandPreferences: async (preferences: Record<string, any>): Promise<any> => {
    const response = await api.put('/api/v1/onboarding/brand-preferences', preferences);
    return response.data?.data || response.data;
  },

  getBusinessProfile: async (): Promise<any> => {
    try {
      const response = await api.get('/api/v1/onboarding/business-profile');
      return response.data?.data || response.data;
    } catch (_) {
      return null;
    }
  },

  // ─── Google Maps Onboarding Endpoints ───
  selectGoogleMapsShop: async (shopData: GoogleMapsSelectPayload): Promise<any> => {
    const response = await api.post('/api/v1/onboarding/google-maps/select', shopData);
    return response.data?.data || response.data;
  },

  getGoogleMapsState: async (): Promise<any> => {
    try {
      const response = await api.get('/api/v1/onboarding/google-maps/state');
      return response.data?.data || response.data;
    } catch (_) {
      return null;
    }
  },

  updateGoogleMapsProfile: async (profile: GoogleMapsProfilePayload): Promise<any> => {
    const response = await api.put('/api/v1/onboarding/google-maps/profile', profile);
    return response.data?.data || response.data;
  },

  completeGoogleMaps: async (...args: any[]): Promise<any> => {
    try {
      const payload = args.length > 0 && typeof args[0] === 'object' ? args[0] : {};
      const response = await api.post('/api/v1/onboarding/google-maps/complete', payload);
      return response.data?.data || response.data;
    } catch (_) {
      return null;
    }
  },

  // ─── Marketplace Seller Onboarding Endpoints ───
  saveMarketplacePlatforms: async (payload: SavePlatformsPayload): Promise<any> => {
    const response = await api.post('/api/v1/onboarding/platforms', {
      ...payload,
      onboarding_source: 'marketplace_seller',
    });
    return response.data?.data || response.data;
  },

  saveMarketplaceWebsite: async (
    payloadOrUrl: string | { website_url?: string; skip_website?: boolean; skip?: boolean },
    skip: boolean = false
  ): Promise<any> => {
    const website_url = typeof payloadOrUrl === 'string' ? payloadOrUrl : (payloadOrUrl?.website_url || '');
    const isSkip = typeof payloadOrUrl === 'string' ? skip : Boolean(payloadOrUrl?.skip_website ?? payloadOrUrl?.skip);
    const response = await api.post('/api/v1/onboarding/platforms/website', {
      website_url,
      skip: isSkip,
      skip_website: isSkip,
    });
    return response.data?.data || response.data;
  },

  getMarketplaceState: async (): Promise<any> => {
    try {
      const response = await api.get('/api/v1/onboarding/platforms');
      return response.data?.data || response.data;
    } catch (_) {
      return null;
    }
  },

  // ─── Wholesale / B2B Onboarding Endpoints ───
  saveWholesalePlatforms: async (payload: SavePlatformsPayload): Promise<any> => {
    const response = await api.post('/api/v1/onboarding/platforms', {
      ...payload,
      onboarding_source: 'wholesale_b2b',
    });
    return response.data?.data || response.data;
  },

  saveWholesaleWebsite: async (
    payloadOrUrl: string | { website_url?: string; skip_website?: boolean; skip?: boolean },
    skip: boolean = false
  ): Promise<any> => {
    const website_url = typeof payloadOrUrl === 'string' ? payloadOrUrl : (payloadOrUrl?.website_url || '');
    const isSkip = typeof payloadOrUrl === 'string' ? skip : Boolean(payloadOrUrl?.skip_website ?? payloadOrUrl?.skip);
    const response = await api.post('/api/v1/onboarding/platforms/website', {
      website_url,
      skip: isSkip,
      skip_website: isSkip,
    });
    return response.data?.data || response.data;
  },

  getWholesaleState: async (): Promise<any> => {
    try {
      const response = await api.get('/api/v1/onboarding/platforms');
      return response.data?.data || response.data;
    } catch (_) {
      return null;
    }
  },

  // ─── First Content Creation Choice ───
  saveFirstContentChoice: async (content_choice: 'post_maker' | 'ai_photoshoot' | 'reel_maker'): Promise<any> => {
    const response = await api.post('/api/v1/onboarding/first-content/choice', {
      content_choice,
    });
    return response.data?.data || response.data;
  },

  // ─── Social Media & Subscription Onboarding Status ───
  getSocialOnboardingStatus: async (): Promise<any> => {
    try {
      const response = await api.get('/api/v1/social/onboarding-status');
      return response.data?.data || response.data;
    } catch (_) {
      return null;
    }
  },

  skipSocialOnboarding: async (): Promise<any> => {
    try {
      const response = await api.post('/api/v1/social/skip', {});
      return response.data?.data || response.data;
    } catch (_) {
      return null;
    }
  },

  getSubscriptionOnboardingStatus: async (): Promise<any> => {
    try {
      const response = await api.get('/api/v1/subscription/onboarding-status');
      return response.data?.data || response.data;
    } catch (_) {
      return null;
    }
  },
};
