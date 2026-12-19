import api from '@/lib/api';

export interface UserNotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  action_url?: string | null;
  meta?: {
    module?: string;
    module_label?: string;
    message_type?: string;
    message_type_label?: string;
    sent_by?: string;
    audience?: string;
    [key: string]: any;
  };
  created_at?: string | null;
  read_at?: string | null;
}

export interface UserNotificationListResponse {
  success: boolean;
  notifications: UserNotificationItem[];
  unread_count: number;
  total: number;
  page: number;
  limit: number;
  has_more: boolean;
}

export const notificationsService = {
  getNotifications: async (
    page: number = 1,
    limit: number = 25,
    unreadOnly: boolean = false
  ): Promise<UserNotificationListResponse> => {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      unread_only: String(unreadOnly),
    });
    const res = await api.get(`/api/v1/notifications?${params.toString()}`);
    return {
      success: Boolean(res.data?.success ?? true),
      notifications: Array.isArray(res.data?.notifications) ? res.data.notifications : [],
      unread_count: Number(res.data?.unread_count ?? res.data?.data?.unread_count ?? 0),
      total: Number(res.data?.total ?? res.data?.data?.total ?? 0),
      page: Number(res.data?.page ?? page),
      limit: Number(res.data?.limit ?? limit),
      has_more: Boolean(res.data?.has_more ?? res.data?.data?.has_more ?? false),
    };
  },

  getUnreadCount: async (): Promise<number> => {
    const res = await api.get('/api/v1/notifications/unread-count');
    return Number(res.data?.unread_count ?? res.data?.data?.unread_count ?? 0);
  },

  getNotificationDetail: async (notificationId: string): Promise<UserNotificationItem | null> => {
    const res = await api.get(`/api/v1/notifications/${encodeURIComponent(notificationId)}`);
    return res.data?.notification ?? res.data?.data ?? null;
  },

  markAsRead: async (notificationId: string): Promise<{ success: boolean }> => {
    const res = await api.patch(`/api/v1/notifications/${encodeURIComponent(notificationId)}/read`);
    return res.data;
  },

  markAllAsRead: async (): Promise<{ success: boolean }> => {
    const res = await api.post('/api/v1/notifications/read-all');
    return res.data;
  },

  deleteNotification: async (notificationId: string): Promise<{ success: boolean; unread_count?: number }> => {
    const res = await api.delete(`/api/v1/notifications/${encodeURIComponent(notificationId)}`);
    return res.data;
  },

  clearAllNotifications: async (): Promise<{ success: boolean; unread_count?: number }> => {
    const res = await api.delete('/api/v1/notifications');
    return res.data;
  },
};

export default notificationsService;
