import api from "@/lib/api";

export interface SupportAttachment {
  url: string;
  filename?: string;
  mime_type?: string;
  size_bytes?: number;
}

export interface SupportMessageItem {
  id: string;
  conversation_id?: string;
  sender_id?: string;
  sender_role?: "influencer" | "business" | "admin" | "agent" | string;
  sender_name?: string;
  sender_designation?: string;
  text: string;
  attachments?: SupportAttachment[];
  created_at: string;
}

export interface SupportConversation {
  id: string;
  reference_id?: string;
  subject: string;
  related_feature?: string;
  status: "open" | "active" | "in_progress" | "resolved" | "closed" | string;
  last_message?: string;
  unread_count?: number;
  assigned_agent?: {
    name?: string;
    role?: string;
    avatar?: string;
  } | null;
  messages?: SupportMessageItem[];
  created_at: string;
  updated_at?: string;
}

export const supportService = {
  async listConversations(params: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<{
    items: SupportConversation[];
    total: number;
    unread_total: number;
  }> {
    const qs = new URLSearchParams();
    if (params.status && params.status !== "all") qs.append("status", params.status);
    if (params.search?.trim()) qs.append("search", params.search.trim());
    if (params.page) qs.append("page", String(params.page));
    if (params.limit) qs.append("limit", String(params.limit));
    const query = qs.toString() ? `?${qs.toString()}` : "";

    const res = await api.get(`/api/v1/support/conversations${query}`);
    const payload = res.data || {};
    const items: SupportConversation[] = Array.isArray(payload.data)
      ? payload.data
      : Array.isArray(payload.items)
      ? payload.items
      : [];

    return {
      items,
      total: Number(payload.total ?? items.length),
      unread_total: Number(
        payload.unread_total ??
          items.reduce((acc, c) => acc + Number(c.unread_count || 0), 0)
      ),
    };
  },

  async getConversation(conversationId: string): Promise<SupportConversation> {
    const res = await api.get(
      `/api/v1/support/conversations/${encodeURIComponent(conversationId)}`
    );
    return (res.data?.data || res.data) as SupportConversation;
  },

  async createConversation(payload: {
    subject: string;
    related_feature: string;
    message: string;
    attachments?: SupportAttachment[];
  }): Promise<SupportConversation> {
    const res = await api.post("/api/v1/support/conversations", payload);
    return (res.data?.data || res.data) as SupportConversation;
  },

  async sendMessage(
    conversationId: string,
    payload: { text?: string; attachments?: SupportAttachment[] }
  ): Promise<SupportMessageItem> {
    const res = await api.post(
      `/api/v1/support/conversations/${encodeURIComponent(conversationId)}/messages`,
      payload
    );
    return (res.data?.data || res.data) as SupportMessageItem;
  },

  async uploadAttachment(
    conversationId: string,
    file: File
  ): Promise<SupportAttachment> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await api.post(
      `/api/v1/support/conversations/${encodeURIComponent(conversationId)}/attachments/upload`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return (res.data?.data || res.data) as SupportAttachment;
  },

  async resolveConversation(
    conversationId: string,
    payload: { rating?: number; feedback?: string } = {}
  ): Promise<{ success: boolean }> {
    const res = await api.patch(
      `/api/v1/support/conversations/${encodeURIComponent(conversationId)}/resolve`,
      payload
    );
    return { success: Boolean(res.data?.success ?? true) };
  },
};

