import api from '@/lib/api';

export interface SearchResultItem {
  id: string;
  title: string;
  subtitle?: string | null;
  type: string;
  route: string;
}

export interface GlobalSearchResponse {
  success: boolean;
  query: string;
  total: number;
  groups: Record<string, SearchResultItem[]>;
}

export interface QuickPageItem {
  id: string;
  title: string;
  subtitle: string;
  route: string;
  keywords: string[];
  roles?: Array<'business' | 'influencer'>;
}

const APP_PAGES: QuickPageItem[] = [
  { id: 'page-dashboard', title: 'Dashboard', subtitle: 'Business overview & metrics', route: '/dashboard', keywords: ['home', 'overview', 'stats'], roles: ['business'] },
  { id: 'page-brand', title: 'Brand Kit', subtitle: 'Brand colors, logo & voice', route: '/brand', keywords: ['logo', 'palette', 'identity'], roles: ['business'] },
  { id: 'page-content', title: 'AI Content Generation', subtitle: 'Generate captions, posts & copy', route: '/content', keywords: ['post', 'caption', 'copy', 'write'], roles: ['business'] },
  { id: 'page-reel', title: 'Create Reel', subtitle: 'AI short video & reel maker', route: '/create/reel', keywords: ['video', 'shorts', 'reel'], roles: ['business'] },
  { id: 'page-ai-post', title: 'AI Post Maker', subtitle: 'Design & generate social posts', route: '/ai-post', keywords: ['image', 'poster', 'banner'], roles: ['business'] },
  { id: 'page-ai-calendar', title: 'AI Calendar', subtitle: 'Campaign & content schedule', route: '/ai-calendar', keywords: ['schedule', 'plan', 'campaigns'], roles: ['business'] },
  { id: 'page-avatar', title: 'AI Avatar Photoshoot', subtitle: 'Virtual model & avatar shoots', route: '/ai-photoshoot/avatar', keywords: ['photoshoot', 'model', 'avatar'], roles: ['business'] },
  { id: 'page-product-photo', title: 'AI Product Photography', subtitle: 'Studio product shots with AI', route: '/ai-photoshoot/product', keywords: ['photoshoot', 'product', 'studio'], roles: ['business'] },
  { id: 'page-website', title: 'Website Builder', subtitle: 'Build & publish landing pages', route: '/website-builder', keywords: ['site', 'landing', 'web'], roles: ['business'] },
  { id: 'page-ppt', title: 'PPT Maker', subtitle: 'Generate pitch decks & slides', route: '/ppt-maker', keywords: ['slides', 'presentation', 'deck'], roles: ['business'] },
  { id: 'page-festivals', title: 'Festival Engine', subtitle: 'Upcoming Indian festival campaigns', route: '/festivals', keywords: ['diwali', 'holi', 'festival', 'holiday'], roles: ['business'] },
  { id: 'page-influencers', title: 'Influencers', subtitle: 'Discover & collaborate with creators', route: '/influencers', keywords: ['creators', 'collab', 'marketplace'], roles: ['business'] },
  { id: 'page-uni-ai', title: 'UNI AI (Hinglish)', subtitle: 'Hinglish AI marketing assistant', route: '/uni-ai', keywords: ['chat', 'assistant', 'hinglish', 'ai'], roles: ['business'] },
  { id: 'page-social', title: 'Social Platforms', subtitle: 'Connect Instagram, Facebook & LinkedIn', route: '/social-platforms', keywords: ['social', 'accounts', 'connect'], roles: ['business'] },
  { id: 'page-instagram', title: 'Instagram', subtitle: 'Instagram insights & publishing', route: '/social-platforms/instagram', keywords: ['ig', 'insta', 'reels'], roles: ['business'] },
  { id: 'page-facebook', title: 'Facebook', subtitle: 'Facebook page & posts', route: '/social-platforms/facebook', keywords: ['fb', 'meta'], roles: ['business'] },
  { id: 'page-linkedin', title: 'LinkedIn', subtitle: 'LinkedIn posts & analytics', route: '/social-platforms/linkedin', keywords: ['b2b', 'professional'], roles: ['business'] },
  { id: 'page-analytics', title: 'Analytics', subtitle: 'Performance & engagement reports', route: '/analytics', keywords: ['reports', 'metrics', 'growth'], roles: ['business'] },
  { id: 'page-plans', title: 'Billing & Plans', subtitle: 'Manage subscription & plans', route: '/subscription', keywords: ['pricing', 'upgrade', 'pro'], roles: ['business'] },
  { id: 'page-credits', title: 'AI Token & Credit Usage', subtitle: 'Check remaining AI credits', route: '/subscription/credits', keywords: ['tokens', 'wallet', 'credits'], roles: ['business'] },
  { id: 'page-transactions', title: 'Transaction & AutoPay Report', subtitle: 'Invoices & payment history', route: '/subscription/transactions', keywords: ['billing', 'receipt', 'payments'], roles: ['business'] },
  { id: 'page-inf-home', title: 'Creator Dashboard', subtitle: 'Influencer overview', route: '/influencer', keywords: ['home', 'creator'], roles: ['influencer'] },
  { id: 'page-inf-opps', title: 'Opportunities', subtitle: 'Browse brand collaborations', route: '/influencer/opportunities', keywords: ['brands', 'jobs', 'collabs'], roles: ['influencer'] },
  { id: 'page-inf-collabs', title: 'Collaborations', subtitle: 'Active brand deals', route: '/influencer/collaborations', keywords: ['deals', 'campaigns'], roles: ['influencer'] },
  { id: 'page-inf-chats', title: 'Chats', subtitle: 'Messages with brands', route: '/influencer/chats', keywords: ['messages', 'inbox'], roles: ['influencer'] },
  { id: 'page-inf-earnings', title: 'Earnings', subtitle: 'Payouts & revenue', route: '/influencer/earnings', keywords: ['money', 'payouts'], roles: ['influencer'] },
  { id: 'page-inf-portfolio', title: 'Portfolio', subtitle: 'Creator media kit & work', route: '/influencer/portfolio', keywords: ['profile', 'media kit'], roles: ['influencer'] },
  { id: 'page-notifications', title: 'Notifications', subtitle: 'Alerts & updates', route: '/notifications', keywords: ['alerts', 'bell'] },
  { id: 'page-support', title: 'Support', subtitle: 'Help center & tickets', route: '/support', keywords: ['help', 'ticket', 'contact'] },
  { id: 'page-settings', title: 'Settings', subtitle: 'Account & profile settings', route: '/settings', keywords: ['profile', 'password', 'account'] },
];

export const searchService = {
  filterPages(query: string, role?: string | null): QuickPageItem[] {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const normalizedRole = (role || '').toLowerCase() === 'influencer' ? 'influencer' : 'business';
    return APP_PAGES.filter((page) => {
      if (page.roles && !page.roles.includes(normalizedRole)) return false;
      return (
        page.title.toLowerCase().includes(q) ||
        page.subtitle.toLowerCase().includes(q) ||
        page.keywords.some((kw) => kw.includes(q))
      );
    }).slice(0, 5);
  },

  async globalSearch(query: string, limit = 5, signal?: AbortSignal): Promise<GlobalSearchResponse> {
    const res = await api.get<GlobalSearchResponse>('/api/v1/search', {
      params: { q: query.trim(), limit },
      signal,
    });
    return res.data;
  },
};
