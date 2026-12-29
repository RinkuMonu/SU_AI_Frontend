"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Bell,
  CheckCircle2,
  CheckCheck,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Loader2,
  Sparkles,
  Tag,
  Megaphone,
  CreditCard,
  ShieldAlert,
  RefreshCw,
  X,
  Clock,
  Trash2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import notificationsService, {
  UserNotificationItem,
} from "@/services/notifications.service";

const getNotificationIcon = (type: string) => {
  const t = type.toLowerCase();
  if (t.includes("offer") || t.includes("discount")) {
    return <Tag className="w-4 h-4 text-emerald-400" />;
  }
  if (t.includes("subscription") || t.includes("billing") || t.includes("credit")) {
    return <CreditCard className="w-4 h-4 text-amber-400" />;
  }
  if (t.includes("warn") || t.includes("maint")) {
    return <ShieldAlert className="w-4 h-4 text-rose-400" />;
  }
  if (t.includes("general")) {
    return <Megaphone className="w-4 h-4 text-sky-400" />;
  }
  return <Sparkles className="w-4 h-4 text-[#be32ff]" />;
};

export default function BusinessNotificationsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const openIdParam = searchParams.get("open");

  const [notifications, setNotifications] = useState<UserNotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  const [selectedNotif, setSelectedNotif] = useState<UserNotificationItem | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await notificationsService.getNotifications(1, 50, unreadOnly);
      setNotifications(res.notifications);
      setUnreadCount(res.unread_count);
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setError(detail || "Unable to fetch notifications from the server.");
    } finally {
      setLoading(false);
    }
  }, [unreadOnly]);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const handleOpenNotification = useCallback(async (notif: UserNotificationItem) => {
    setSelectedNotif(notif);
    setLoadingDetail(true);

    if (!notif.is_read) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      notificationsService.markAsRead(notif.id).catch(() => {});
    }

    try {
      const detail = await notificationsService.getNotificationDetail(notif.id);
      if (detail) {
        setSelectedNotif({ ...detail, is_read: true });
      }
    } catch {
      // Fallback to list item if detail endpoint fails
    } finally {
      setLoadingDetail(false);
    }
  }, []);

  useEffect(() => {
    if (!openIdParam || notifications.length === 0) return;
    const match = notifications.find((n) => n.id === openIdParam);
    if (match) {
      void handleOpenNotification(match);
    }
  }, [openIdParam, notifications, handleOpenNotification]);

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      await notificationsService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch {
      setError("Could not mark all notifications as read.");
    } finally {
      setMarkingAll(false);
    }
  };

  const handleDeleteNotification = async (e: React.MouseEvent, notif: UserNotificationItem) => {
    e.stopPropagation();
    setNotifications((prev) => prev.filter((n) => n.id !== notif.id));
    if (!notif.is_read) {
      setUnreadCount((c) => Math.max(0, c - 1));
    }
    if (selectedNotif?.id === notif.id) {
      setSelectedNotif(null);
    }
    try {
      await notificationsService.deleteNotification(notif.id);
    } catch {
      void loadNotifications();
    }
  };

  const handleClearAll = async () => {
    setNotifications([]);
    setUnreadCount(0);
    setSelectedNotif(null);
    try {
      await notificationsService.clearAllNotifications();
    } catch {
      void loadNotifications();
    }
  };

  const hasSpecificActionUrl = (url?: string | null) =>
    Boolean(url && url.trim() && url.trim() !== "/dashboard");

  return (
    <div className="max-w-5xl 2xl:max-w-7xl mx-auto space-y-6 pb-10">
      <div className="pb-4 border-b border-white/10 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-white flex flex-wrap items-center gap-2.5">
            <Bell className="w-5 h-5 sm:w-6 sm:h-6 text-[#be32ff] shrink-0" />
            <span>Notifications</span>
            {unreadCount > 0 && (
              <Badge className="bg-[#f0449b] text-white border-0 text-xs whitespace-nowrap shrink-0">
                {unreadCount} Unread
              </Badge>
            )}
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Offers, feature announcements, subscription alerts, and platform updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex items-center rounded-lg border border-white/10 bg-white/5 p-0.5">
            <button
              type="button"
              onClick={() => setUnreadOnly(false)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                !unreadOnly ? "notif-filter-active bg-[#be32ff] text-white" : "text-neutral-300 hover:text-white"
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setUnreadOnly(true)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                unreadOnly ? "notif-filter-active bg-[#be32ff] text-white" : "text-neutral-300 hover:text-white"
              }`}
            >
              Unread {unreadCount > 0 ? `(${unreadCount})` : ""}
            </button>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => void loadNotifications()}
            className="border-white/10 text-xs h-9 bg-white/5 text-neutral-300 hover:text-white"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          {unreadCount > 0 && (
            <Button
              size="sm"
              onClick={handleMarkAllRead}
              disabled={markingAll}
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
          {notifications.length > 0 && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleClearAll}
              className="border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs h-9"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1.5" />
              Clear All
            </Button>
          )}
          <Link href="/dashboard">
            <Button size="sm" variant="ghost" className="text-xs text-neutral-400 hover:text-white h-9">
              <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Dashboard
            </Button>
          </Link>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-2.5">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#0e1529]/60 p-4 flex items-start gap-3.5"
            >
              <div className="w-9 h-9 rounded-xl skeleton-shimmer shrink-0" />
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <div className="h-4 w-44 sm:w-60 rounded skeleton-shimmer" />
                  <div className="h-3 w-24 rounded skeleton-shimmer shrink-0" />
                </div>
                <div className="h-3 w-full max-w-lg rounded skeleton-shimmer" />
                <div className="h-3 w-28 rounded skeleton-shimmer" />
              </div>
            </div>
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <Card className="bg-[#0e1526]/90 border-white/10 p-12 text-center rounded-2xl">
          <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-3" />
          <p className="text-base font-semibold text-white">
            {unreadOnly ? "No unread notifications" : "You're all caught up"}
          </p>
          <p className="text-xs text-neutral-400 mt-1">
            New offers, announcements, and account updates will appear here.
          </p>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {notifications.map((notif) => (
            <Card
              key={notif.id}
              onClick={() => void handleOpenNotification(notif)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                notif.is_read
                  ? "bg-[#0e1526]/70 border-white/10 hover:border-white/20"
                  : "notif-unread-card bg-[#be32ff]/[0.07] border-[#be32ff]/30 hover:border-[#be32ff]/50"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                  {getNotificationIcon(notif.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{notif.title}</p>
                      {notif.meta?.message_type_label && (
                        <Badge className="bg-[#be32ff]/20 text-[#e0a8ff] border-[#be32ff]/30 text-[10px]">
                          {notif.meta.message_type_label}
                        </Badge>
                      )}
                      {notif.meta?.module_label && (
                        <Badge className="bg-white/5 text-neutral-300 border-white/10 text-[10px]">
                          {notif.meta.module_label}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {!notif.is_read && <span className="w-2 h-2 rounded-full bg-[#f0449b]" />}
                      {notif.created_at && (
                        <span className="text-[11px] text-neutral-500">
                          {new Date(notif.created_at).toLocaleString()}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => void handleDeleteNotification(e, notif)}
                        className="p-1 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-white/10 transition-colors cursor-pointer"
                        title="Delete notification"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-neutral-300 mt-1.5 leading-relaxed line-clamp-2">
                    {notif.message}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 mt-2">
                    {hasSpecificActionUrl(notif.action_url) && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!notif.is_read) {
                            setNotifications((prev) =>
                              prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n))
                            );
                            setUnreadCount((c) => Math.max(0, c - 1));
                            notificationsService.markAsRead(notif.id).catch(() => {});
                          }
                          router.push(notif.action_url as string);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] text-[#be32ff] hover:text-[#d88cff] font-medium cursor-pointer"
                      >
                        Open {notif.meta?.module_label || "Page"} <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleOpenNotification(notif);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] text-neutral-400 hover:text-white font-medium cursor-pointer"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Notification Detail Modal */}
      {selectedNotif && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-150"
          onClick={() => setSelectedNotif(null)}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl bg-[#0e1526] border border-[#be32ff]/35 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-white/10 flex items-start justify-between gap-3 bg-white/[0.02]">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#be32ff]/15 border border-[#be32ff]/30 flex items-center justify-center shrink-0">
                  {getNotificationIcon(selectedNotif.type)}
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-white leading-snug">
                    {selectedNotif.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                    {selectedNotif.meta?.message_type_label && (
                      <Badge className="bg-[#be32ff]/20 text-[#e0a8ff] border-[#be32ff]/30 text-[10px]">
                        {selectedNotif.meta.message_type_label}
                      </Badge>
                    )}
                    {selectedNotif.meta?.module_label && (
                      <Badge className="bg-white/5 text-neutral-300 border-white/10 text-[10px]">
                        {selectedNotif.meta.module_label}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNotif(null)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              data-lenis-prevent
              className="p-5 space-y-4 flex-1 overflow-y-auto overscroll-contain custom-scrollbar"
            >
              {loadingDetail ? (
                <div className="flex items-center gap-2 text-xs text-neutral-400 py-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#be32ff]" />
                  <span>Loading full notification...</span>
                </div>
              ) : null}

              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-neutral-200 leading-relaxed whitespace-pre-wrap">
                {selectedNotif.message}
              </div>

              {selectedNotif.created_at && (
                <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Received: {new Date(selectedNotif.created_at).toLocaleString()}</span>
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-white/10 bg-white/[0.01] flex items-center justify-end gap-2.5">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setSelectedNotif(null)}
                className="border-white/10 bg-white/5 text-neutral-300 hover:text-white text-xs"
              >
                Close
              </Button>
              {hasSpecificActionUrl(selectedNotif.action_url) && (
                <Button
                  size="sm"
                  onClick={() => {
                    const target = selectedNotif.action_url as string;
                    setSelectedNotif(null);
                    router.push(target);
                  }}
                  className="bg-[#be32ff] hover:bg-[#a922eb] text-white text-xs"
                >
                  Open {selectedNotif.meta?.module_label || "Feature"}
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
