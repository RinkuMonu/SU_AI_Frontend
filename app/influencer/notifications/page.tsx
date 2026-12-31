"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckCircle2,
  CheckCheck,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Loader2,
  MessageSquare,
  Handshake,
  Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import influencerService, {
  InfluencerNotificationItem,
} from "@/services/influencer.service";
import { parseUtcTimestamp } from "@/services/chat.service";

const normalizeNotifTargetUrl = (rawUrl?: string | null): string | null => {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  const supMatch = trimmed.match(/^\/influencer\/support\/([^/?#]+)$/);
  if (supMatch) return `/influencer/support?id=${encodeURIComponent(supMatch[1])}`;
  const colMatch = trimmed.match(/^\/influencer\/collaborations\/([^/?#]+)$/);
  if (colMatch) return `/influencer/collaborations?id=${encodeURIComponent(colMatch[1])}`;
  return trimmed;
};

const getNotificationIcon = (type: string) => {
  const t = type.toLowerCase();
  if (t.includes("chat") || t.includes("message")) {
    return <MessageSquare className="w-4 h-4 text-sky-400" />;
  }
  if (t.includes("collab") || t.includes("invite") || t.includes("offer") || t.includes("accept")) {
    return <Handshake className="w-4 h-4 text-emerald-400" />;
  }
  return <Sparkles className="w-4 h-4 text-[#be32ff]" />;
};

export default function InfluencerNotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<InfluencerNotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await influencerService.getNotifications(1, 30, unreadOnly);
      setNotifications(res.notifications);
      setUnreadCount(res.unread_count);
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data
        ?.detail;
      setError(detail || "Unable to fetch notifications from the server.");
    } finally {
      setLoading(false);
    }
  }, [unreadOnly]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadNotifications();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadNotifications]);

  const handleMarkRead = async (notif: InfluencerNotificationItem) => {
    if (!notif.is_read) {
      try {
        await influencerService.markNotificationRead(notif.id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n))
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch {
        // Keep current state if backend call fails
      }
    }
    const targetUrl = normalizeNotifTargetUrl(notif.action_url);
    if (targetUrl) {
      router.push(targetUrl);
    }
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      await influencerService.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch {
      setError("Could not mark all notifications as read.");
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="pb-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <Bell className="w-6 h-6 text-[#be32ff]" />
            Notifications
            {unreadCount > 0 && (
              <Badge className="bg-[#f0449b] text-white border-0 text-xs">
                {unreadCount} Unread
              </Badge>
            )}
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Collaboration requests, status updates, negotiation replies, and new chat alerts.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setUnreadOnly((v) => !v)}
            className={`border-white/10 text-xs h-9 ${
              unreadOnly ? "bg-[#be32ff]/20 text-white border-[#be32ff]/40" : "bg-white/5 text-neutral-300"
            }`}
          >
            {unreadOnly ? "Showing Unread Only" : "All Notifications"}
          </Button>
          {unreadCount > 0 && (
            <Button
              size="sm"
              disabled={markingAll}
              onClick={handleMarkAllRead}
              style={{ backgroundImage: "linear-gradient(90deg, #FF7E38 0%, #FF2E93 50%, #C438FF 100%)" }}
              className="border-0 text-white text-xs h-9 px-4 cursor-pointer shadow-[0_4px_18px_rgba(255,46,147,0.35)] hover:opacity-95"
            >
              {markingAll ? (
                <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin text-white" />
              ) : (
                <CheckCheck className="w-3.5 h-3.5 mr-1.5 text-white" />
              )}
              <span>Mark All Read</span>
            </Button>
          )}
          <Link href="/influencer">
            <Button
              size="sm"
              variant="outline"
              className="border-white/10 bg-white/5 text-white text-xs h-9"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Dashboard
            </Button>
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-200 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            {error}
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={() => loadNotifications()}
            className="border-red-500/30 bg-red-500/10 text-red-200 h-7 text-xs"
          >
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-20 rounded-2xl bg-[#0e0f17] border border-white/10 animate-pulse"
            />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <Card className="bg-[#0e0f17] border-white/10 p-10 text-center rounded-2xl">
          <Bell className="w-8 h-8 text-neutral-500 mx-auto mb-2.5" />
          <h3 className="text-sm font-bold text-white">
            {unreadOnly ? "No Unread Notifications" : "All Caught Up"}
          </h3>
          <p className="text-xs text-neutral-400 mt-1">
            {unreadOnly
              ? "Switch back to All Notifications to view past updates."
              : "Marketplace updates, collaboration invites, and chat alerts will appear here."}
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <Card
              key={notif.id}
              onClick={() => handleMarkRead(notif)}
              className={`cursor-pointer border rounded-2xl p-4 flex items-center justify-between gap-4 transition-colors ${
                notif.is_read
                  ? "bg-[#0e0f17] border-white/10 hover:border-white/20"
                  : "bg-[#151326] border-[#be32ff]/40 hover:border-[#be32ff]/70"
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                  {getNotificationIcon(notif.type)}
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs sm:text-sm font-bold text-white truncate">
                      {notif.title || "Notification"}
                    </h4>
                    {!notif.is_read && (
                      <span className="w-2 h-2 rounded-full bg-[#f0449b] shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    {notif.message}
                  </p>
                  <span className="text-[10px] text-neutral-500 block">
                    {(() => {
                      const d = parseUtcTimestamp(notif.created_at);
                      return d && !Number.isNaN(d.getTime()) ? d.toLocaleString("en-IN") : "Recently";
                    })()}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {notif.is_read ? (
                  <CheckCircle2 className="w-4 h-4 text-neutral-600" />
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-white/10 bg-white/5 text-xs text-white h-8"
                  >
                    {notif.action_url ? (
                      <>
                        View <ArrowRight className="w-3.5 h-3.5 ml-1" />
                      </>
                    ) : (
                      "Mark Read"
                    )}
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
