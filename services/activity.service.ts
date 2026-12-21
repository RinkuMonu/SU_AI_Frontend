import api from "@/lib/api";
import { FacebookService } from "@/services/facebook.service";
import { InstagramService } from "@/services/instagram.service";

export type ActivityCategory = "content" | "social" | "ai_generation" | "campaign" | "account";
export type ActivityPlatform = "facebook" | "instagram" | "linkedin" | "ai" | "general";
export type ActivityStatus = "Completed" | "Published" | "Scheduled" | "Active" | "Draft";

export interface UserActivityItem {
  id: string;
  title: string;
  description: string;
  category: ActivityCategory;
  platform?: ActivityPlatform;
  status: ActivityStatus;
  timestamp: string;
  actionUrl?: string;
  imageUrl?: string;
  metadata?: Record<string, any>;
}

const LOCAL_STORAGE_KEY = "su_user_recent_activities";

export class ActivityService {
  /**
   * Log a new activity to local storage
   */
  static logActivity(activity: {
    title: string;
    description: string;
    category: ActivityCategory;
    platform?: ActivityPlatform;
    status?: ActivityStatus;
    actionUrl?: string;
    imageUrl?: string;
    timestamp?: string;
  }): UserActivityItem {
    if (typeof window === "undefined") {
      return {
        id: "srv-" + Date.now(),
        ...activity,
        status: activity.status || "Completed",
        timestamp: activity.timestamp || new Date().toISOString(),
      };
    }

    const newItem: UserActivityItem = {
      id: "act-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
      title: activity.title,
      description: activity.description,
      category: activity.category,
      platform: activity.platform || "general",
      status: activity.status || "Completed",
      actionUrl: activity.actionUrl,
      imageUrl: activity.imageUrl,
      timestamp: activity.timestamp || new Date().toISOString(),
    };

    try {
      const stored = this.getLocalActivities();
      // Keep most recent 50
      const updated = [newItem, ...stored.filter(a => a.id !== newItem.id)].slice(0, 50);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn("Could not save activity to localStorage", e);
    }

    return newItem;
  }

  /**
   * Get activities stored in localStorage
   */
  static getLocalActivities(): UserActivityItem[] {
    if (typeof window === "undefined") return [];
    try {
      const data = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (!data) return [];
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  /**
   * Fetch all recent activities aggregated in parallel from:
   * 1. Backend content items (/api/v1/content)
   * 2. Backend notifications (/api/v1/notifications — PPT, Reels, Photoshoot, Brand, Support)
   * 3. Backend campaigns (/api/v1/campaigns)
   * 4. Live Social account connections & Local activity history
   */
  static async getAllRecentActivities(forceRefresh: boolean = false): Promise<UserActivityItem[]> {
    const activities: UserActivityItem[] = [];
    const reqConfig = forceRefresh ? { headers: { "Cache-Control": "no-cache" } } : undefined;

    const [contentRes, notifRes, campaignRes] = await Promise.allSettled([
      api.get("/api/v1/content", reqConfig),
      api.get("/api/v1/notifications?page=1&limit=10&unread_only=false", reqConfig),
      api.get("/api/v1/campaigns", reqConfig),
    ]);

    // 1. Live content from backend
    if (contentRes.status === "fulfilled") {
      const payload = contentRes.value.data;
      const contentItems = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload?.items)
        ? payload.items
        : Array.isArray(payload?.contents)
        ? payload.contents
        : [];

      for (const item of contentItems) {
        const plat = (item.platform || "ai").toLowerCase() as ActivityPlatform;
        const ts = item.created_at || item.createdAt || item.updated_at || item.updatedAt || "";
        activities.push({
          id: `cnt-${item.id || item._id || item.title || Math.random()}`,
          title: item.title || `Created ${item.type || "AI Post"}`,
          description: item.caption
            ? (item.caption.length > 90 ? item.caption.substring(0, 90) + "..." : item.caption)
            : "Generated AI marketing post with caption and hashtags.",
          category: "content",
          platform: ["facebook", "instagram", "linkedin"].includes(plat) ? plat : "ai",
          status: item.status || "Completed",
          timestamp: ts,
          imageUrl: item.imageUrl || item.image_url || item.media_url,
          actionUrl: "/content",
        });
      }
    }

    // 2. Live notifications (PPT, Reels, Photoshoot, Brand Kit, Support, Billing)
    if (notifRes.status === "fulfilled") {
      const notifList = Array.isArray(notifRes.value.data?.notifications)
        ? notifRes.value.data.notifications
        : [];
      for (const n of notifList) {
        const t = String(n.type || "").toLowerCase();
        const category: ActivityCategory =
          t.includes("ppt") || t.includes("reel") || t.includes("photoshoot") || t.includes("website")
            ? "ai_generation"
            : t.includes("post") || t.includes("calendar") || t.includes("festival")
            ? "content"
            : t.includes("social")
            ? "social"
            : "account";
        activities.push({
          id: `notif-${n.id}`,
          title: n.title || "Platform Update",
          description: n.message || "",
          category,
          platform: "ai",
          status: t.includes("fail") ? "Draft" : "Completed",
          timestamp: n.created_at || "",
          actionUrl: n.action_url || "/notifications",
        });
      }
    }

    // 3. Live campaigns from backend
    if (campaignRes.status === "fulfilled") {
      const payload = campaignRes.value.data;
      const campItems = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.campaigns)
        ? payload.campaigns
        : Array.isArray(payload?.data)
        ? payload.data
        : [];
      for (const c of campItems.slice(0, 5)) {
        activities.push({
          id: `camp-${c.id || c._id}`,
          title: c.name || c.title || "Marketing Campaign",
          description: c.objective || c.description || "Campaign created in your workspace.",
          category: "campaign",
          platform: "general",
          status: c.status === "active" ? "Active" : "Completed",
          timestamp: c.created_at || c.createdAt || c.updated_at || "",
          actionUrl: "/campaigns",
        });
      }
    }

    // 4. Social Connections (use savedAt if available, avoid fake current time)
    if (typeof window !== "undefined") {
      const fbCreds = FacebookService.getStoredCredentials();
      if (!fbCreds.isExpired && fbCreds.pageId && (fbCreds.pageAccessToken || fbCreds.userAccessToken)) {
        activities.push({
          id: "act-fb-connected",
          title: "Facebook Page Connected",
          description: `Active Page: "${fbCreds.pageName || 'Facebook Page'}" (ID: ${fbCreds.pageId}).`,
          category: "social",
          platform: "facebook",
          status: "Active",
          timestamp: fbCreds.savedAt ? new Date(fbCreds.savedAt).toISOString() : "",
          actionUrl: "/social-platforms/facebook",
        });
      }

      const igCreds = InstagramService.getStoredCredentials();
      if (igCreds.accountId || igCreds.accessToken) {
        activities.push({
          id: "act-ig-connected",
          title: "Instagram Account Linked",
          description: `Account ID: ${igCreds.accountId || "Connected"}. Ready for reel & post publishing.`,
          category: "social",
          platform: "instagram",
          status: "Active",
          timestamp: (igCreds as { savedAt?: string | number }).savedAt
            ? new Date((igCreds as { savedAt?: string | number }).savedAt as string | number).toISOString()
            : "",
          actionUrl: "/social-platforms/instagram",
        });
      }
    }

    // 5. Merge Local Activities
    const local = this.getLocalActivities();
    activities.push(...local);

    // 6. Deduplicate by ID and sort descending by real timestamp
    const seen = new Set<string>();
    const unique: UserActivityItem[] = [];

    for (const act of activities) {
      if (!seen.has(act.id)) {
        seen.add(act.id);
        unique.push(act);
      }
    }

    unique.sort((a, b) => {
      const ta = a.timestamp ? new Date(a.timestamp).getTime() : 0;
      const tb = b.timestamp ? new Date(b.timestamp).getTime() : 0;
      return (Number.isNaN(tb) ? 0 : tb) - (Number.isNaN(ta) ? 0 : ta);
    });

    return unique;
  }
}
