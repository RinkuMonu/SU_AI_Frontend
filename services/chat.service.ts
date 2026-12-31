import api from '@/lib/api';

export interface ChatAttachment {
  id?: string;
  name: string;
  url: string;
  type: 'image' | 'file' | 'audio' | 'campaign_brief';
  size?: string;
  mime_type?: string;
  file_size?: number;
}

export interface ChatMessageItem {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender_name: string;
  sender_role: 'influencer' | 'business' | 'admin' | string;
  message_type?: string;
  text: string;
  attachments?: ChatAttachment[];
  created_at: string;
  created_at_iso?: string;
  read: boolean;
  read_at?: string | null;
  status: 'sending' | 'sent' | 'delivered' | 'read';
}

export interface ChatParticipant {
  user_id: string;
  name: string;
  username?: string | null;
  avatar?: string | null;
  role?: string | null;
}

export interface ChatConversation {
  id: string;
  business_user_id: string;
  creator_user_id: string;
  business_id: string;
  business_name: string;
  business_logo: string;
  business_category?: string;
  other_participant?: ChatParticipant | null;
  is_verified: boolean;
  is_online?: boolean;
  last_message: string;
  last_message_at: string;
  last_message_iso?: string | null;
  unread_count: number;
  collaboration_id?: string | null;
  campaign_id?: string | null;
  campaign_name?: string;
  campaign_budget?: number;
  campaign_deliverables?: string[];
  campaign_status?: string;
  status?: string;
  category: 'all' | 'brands' | 'collaborations';
}

export interface RecommendedChatBusiness {
  id: string;
  name: string;
  category?: string | null;
  logo?: string | null;
  location?: string | null;
  description?: string | null;
}

export interface ConversationListResult {
  conversations: ChatConversation[];
  recommendedBusinesses: RecommendedChatBusiness[];
  unreadTotal: number;
}

interface RawAttachment {
  url: string;
  file_name?: string | null;
  file_size?: number | null;
  mime_type?: string | null;
}

interface RawMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender_role?: string | null;
  message_type?: string;
  text?: string;
  attachments?: RawAttachment[];
  read?: boolean;
  read_at?: string | null;
  created_at: string;
}

interface RawConversation {
  id: string;
  business_user_id: string;
  creator_user_id: string;
  collaboration_id?: string | null;
  campaign_id?: string | null;
  last_message?: string | null;
  last_message_at?: string | null;
  unread_count?: number;
  status?: string;
  created_at: string;
  updated_at: string;
  other_participant?: ChatParticipant | null;
}

export const parseUtcTimestamp = (isoString?: string | null): Date | null => {
  if (!isoString) return null;
  const trimmed = String(isoString).trim();
  if (!trimmed) return null;
  const hasTz = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(trimmed);
  const normalized = trimmed.includes('T') && !hasTz ? `${trimmed}Z` : trimmed;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const formatChatTimestamp = (isoString?: string | null): string => {
  if (!isoString) return '';
  const date = parseUtcTimestamp(isoString);
  if (!date) return isoString;

  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const msgMidnight = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diffDays = Math.round((todayMidnight - msgMidnight) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  if (diffDays === 1) return 'Yesterday';
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

const inferAttachmentType = (mimeType?: string | null, fileName?: string | null): ChatAttachment['type'] => {
  const mime = (mimeType || '').toLowerCase();
  const name = (fileName || '').toLowerCase();
  if (mime.startsWith('image/') || /\.(png|jpe?g|gif|webp|svg)$/.test(name)) return 'image';
  if (mime.startsWith('audio/') || /\.(mp3|wav|ogg|m4a)$/.test(name)) return 'audio';
  return 'file';
};

const resolveMediaUrl = (url?: string | null): string => {
  if (!url || typeof url !== 'string' || url === 'null' || url === 'undefined') return '';
  const t = url.trim();
  if (t.startsWith('http://') || t.startsWith('https://') || t.startsWith('data:') || t.startsWith('blob:')) return t;
  const base = (process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');
  return `${base}${t.startsWith('/') ? '' : '/'}${t}`;
};

const mapRawConversation = (raw: RawConversation): ChatConversation => {
  const participant = raw.other_participant;
  const partnerName = participant?.name || (participant?.username ? `@${participant.username}` : 'Marketplace Partner');
  const partnerAvatar = resolveMediaUrl(participant?.avatar || '');
  const timestamp = raw.last_message_at || raw.updated_at || raw.created_at;

  return {
    id: raw.id,
    business_user_id: raw.business_user_id,
    creator_user_id: raw.creator_user_id,
    business_id: raw.business_user_id,
    business_name: partnerName,
    business_logo: partnerAvatar,
    business_category: participant?.role === 'influencer' ? 'Creator' : 'Business Partner',
    other_participant: participant || null,
    is_verified: Boolean(participant?.user_id && participant?.name),
    is_online: false,
    last_message: raw.last_message || (raw.collaboration_id ? 'Collaboration chat opened' : 'No messages yet'),
    last_message_at: formatChatTimestamp(timestamp),
    last_message_iso: timestamp,
    unread_count: Number(raw.unread_count || 0),
    collaboration_id: raw.collaboration_id || null,
    campaign_id: raw.campaign_id || null,
    campaign_name: raw.collaboration_id ? 'Active Collaboration' : raw.campaign_id ? 'Campaign Discussion' : undefined,
    campaign_status: raw.collaboration_id ? 'Connected' : undefined,
    status: raw.status || 'active',
    category: raw.collaboration_id ? 'collaborations' : 'brands',
  };
};

export const mapRawMessage = (raw: RawMessage, participantNameMap?: Record<string, string>): ChatMessageItem => {
  const senderRole = raw.sender_role || 'user';
  const resolvedName =
    participantNameMap?.[raw.sender_id] ||
    (senderRole === 'business' ? 'Business Partner' : senderRole === 'influencer' ? 'Creator' : 'Participant');

  return {
    id: raw.id,
    conversation_id: raw.conversation_id,
    sender_id: raw.sender_id,
    sender_name: resolvedName,
    sender_role: senderRole,
    message_type: raw.message_type || 'text',
    text: raw.text || '',
    attachments: Array.isArray(raw.attachments)
      ? raw.attachments.map((att, idx) => ({
        id: `att-${raw.id}-${idx}`,
        name: att.file_name || 'Attachment',
        url: att.url,
        type: inferAttachmentType(att.mime_type, att.file_name),
        size: att.file_size ? `${Math.max(1, Math.round(att.file_size / 1024))} KB` : undefined,
        mime_type: att.mime_type || undefined,
        file_size: att.file_size || undefined,
      }))
      : [],
    created_at: formatChatTimestamp(raw.created_at),
    created_at_iso: raw.created_at,
    read: Boolean(raw.read),
    read_at: raw.read_at || null,
    status: raw.read ? 'read' : 'delivered',
  };
};

export const chatService = {
  async listConversationsWithRecommendations(): Promise<ConversationListResult> {
    const res = await api.get('/api/v1/chats/conversations');
    const data = res.data || {};
    const rawConvs: RawConversation[] = Array.isArray(data.data) ? data.data : [];
    const recommendedBusinesses: RecommendedChatBusiness[] = Array.isArray(data.recommended_businesses)
      ? data.recommended_businesses
      : [];

    return {
      conversations: rawConvs.map(mapRawConversation),
      recommendedBusinesses,
      unreadTotal: Number(data.unread_total ?? rawConvs.reduce((acc, c) => acc + Number(c.unread_count || 0), 0)),
    };
  },

  async getConversations(_userId?: string): Promise<ChatConversation[]> {
    const res = await this.listConversationsWithRecommendations();
    return res.conversations;
  },

  async getConversationById(conversationId: string): Promise<ChatConversation> {
    const res = await api.get(`/api/v1/chats/conversations/${encodeURIComponent(conversationId)}`);
    return mapRawConversation(res.data as RawConversation);
  },

  async createOrGetConversation(payload: {
    target_user_id?: string;
    business_user_id?: string;
    creator_user_id?: string;
    collaboration_id?: string;
    campaign_id?: string;
    initial_message?: string;
  }): Promise<ChatConversation> {
    const res = await api.post('/api/v1/chats/conversations', payload);
    return mapRawConversation(res.data as RawConversation);
  },

  async getMessages(
    conversationId: string,
    _userId?: string,
    limit: number = 50,
    beforeId?: string,
    participantNameMap?: Record<string, string>
  ): Promise<ChatMessageItem[]> {
    const params = new URLSearchParams();
    params.append('limit', String(limit));
    if (beforeId) params.append('before_id', beforeId);

    const res = await api.get(
      `/api/v1/chats/conversations/${encodeURIComponent(conversationId)}/messages?${params.toString()}`
    );
    const rawList: RawMessage[] = Array.isArray(res.data) ? res.data : [];
    return rawList.map((m) => mapRawMessage(m, participantNameMap));
  },

  async sendMessage(
    conversationId: string,
    text: string,
    _senderName: string = 'User',
    _userId?: string,
    attachments?: ChatAttachment[]
  ): Promise<ChatMessageItem> {
    const payload = {
      text: text.trim() || undefined,
      message_type: attachments && attachments.length > 0 ? 'attachment' : 'text',
      attachments: (attachments || []).map((a) => ({
        url: a.url,
        file_name: a.name,
        file_size: a.file_size,
        mime_type: a.mime_type,
      })),
    };

    const res = await api.post(
      `/api/v1/chats/conversations/${encodeURIComponent(conversationId)}/messages`,
      payload
    );
    return mapRawMessage(res.data as RawMessage);
  },

  async markConversationAsRead(conversationId: string, _userId?: string): Promise<void> {
    await api.patch(`/api/v1/chats/conversations/${encodeURIComponent(conversationId)}/read`);
  },

  async uploadAttachment(
    conversationId: string,
    file: File
  ): Promise<ChatAttachment> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post(
      `/api/v1/chats/conversations/${encodeURIComponent(conversationId)}/attachments/upload`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    const uploaded = res.data?.data || res.data;
    const mime = String(uploaded?.mime_type || file.type || 'application/octet-stream');
    const bytes = Number(uploaded?.file_size ?? file.size ?? 0);
    const sizeFormatted = bytes > 1024 * 1024
      ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.max(1, Math.round(bytes / 1024))} KB`;
    const attType: ChatAttachment['type'] = mime.startsWith('image/')
      ? 'image'
      : mime.startsWith('audio/')
        ? 'audio'
        : 'file';

    return {
      id: `att-${Date.now()}`,
      name: uploaded?.file_name || file.name,
      url: uploaded?.url || '',
      type: attType,
      size: sizeFormatted,
      mime_type: mime,
      file_size: bytes,
    };
  },

  async getTotalUnreadCount(_userId?: string): Promise<number> {
    try {
      const result = await this.listConversationsWithRecommendations();
      return result.unreadTotal;
    } catch {
      return 0;
    }
  },

  async connectDealToChat(
    deal: {
      id: string;
      business_user_id?: string;
      creator_user_id?: string;
      collaboration_id?: string;
      campaign_id?: string;
      business_name?: string;
      business_logo?: string;
      campaign_name?: string;
      budget?: number;
      deliverables?: string[];
      initial_pitch?: string;
    },
    _userId?: string
  ): Promise<string> {
    const targetUserId = deal.business_user_id || deal.creator_user_id;
    if (!targetUserId && !(deal.business_user_id && deal.creator_user_id)) {
      throw new Error('Cannot start conversation without a valid participant account ID.');
    }

    const conv = await this.createOrGetConversation({
      target_user_id: targetUserId,
      business_user_id: deal.business_user_id,
      creator_user_id: deal.creator_user_id,
      collaboration_id: deal.collaboration_id,
      campaign_id: deal.campaign_id || deal.id,
      initial_message: deal.initial_pitch,
    });
    return conv.id;
  },

  getAuthTokenForWs(): string {
    if (typeof window === 'undefined') return '';
    const lsToken = localStorage.getItem('access_token') || localStorage.getItem('token');
    if (lsToken && lsToken !== 'null' && lsToken !== 'undefined') {
      return lsToken.replace(/^Bearer\s+/i, '').trim();
    }
    if (typeof document !== 'undefined') {
      const match = document.cookie.match(/(?:^|;\s*)(?:access_token|token)=([^;]*)/);
      if (match?.[1]) {
        return decodeURIComponent(match[1]).replace(/^Bearer\s+/i, '').trim();
      }
    }
    return '';
  },

  getConversationWebSocketUrl(conversationId: string, accessToken: string): string {
    const isLocal =
      typeof window !== 'undefined' &&
      ['localhost', '127.0.0.1', '0.0.0.0'].includes(window.location.hostname);
    const baseUrl =
      process.env.NEXT_PUBLIC_API_URL ||
      (isLocal || typeof window === 'undefined' ? 'http://127.0.0.1:8000' : window.location.origin);
    const wsBase = baseUrl.replace(/^http/i, 'ws').replace(/\/+$/, '');
    return `${wsBase}/api/v1/chats/ws/${encodeURIComponent(conversationId)}?token=${encodeURIComponent(accessToken)}`;
  },

  mapWebSocketMessage(raw: any, participantNameMap?: Record<string, string>): ChatMessageItem {
    return mapRawMessage(raw as RawMessage, participantNameMap);
  },
};
