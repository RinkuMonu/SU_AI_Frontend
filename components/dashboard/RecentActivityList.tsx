"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Sparkles, 
  Video, 
  Camera, 
  RefreshCw, 
  ChevronRight,
  Image as ImageIcon,
  User as UserIcon,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ActivityService, UserActivityItem } from "@/services/activity.service";

function formatActivityTime(iso?: string): string {
  if (!iso) return "Recent";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Recent";
  const diffMs = Date.now() - d.getTime();
  if (diffMs < 0) return "Just now";
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString();
}

export function RecentActivityList() {
  const [activities, setActivities] = useState<UserActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [filter, setFilter] = useState<"all" | "content" | "social" | "ai_generation">("all");

  const loadActivities = async (forceRefresh: boolean = false) => {
    try {
      const items = await ActivityService.getAllRecentActivities(forceRefresh);
      setActivities(Array.isArray(items) ? items : []);
    } catch {
      setActivities([]);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    void loadActivities(false);
    const onNotifUpdate = () => void loadActivities(false);
    window.addEventListener("notifications-updated", onNotifUpdate);
    return () => window.removeEventListener("notifications-updated", onNotifUpdate);
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    void loadActivities(true);
  };

  const filteredActivities = activities.filter((act) => {
    if (filter === "all") return true;
    if (filter === "content") return act.category === "content";
    if (filter === "social") return act.category === "social";
    if (filter === "ai_generation") return act.category === "ai_generation";
    return true;
  });

  const renderIcon = (title: string, category: string) => {
    const t = title.toLowerCase();
    if (t.includes("post") || category === "content") {
      return (
        <div className="w-9 h-9 rounded-xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center shrink-0">
          <ImageIcon className="w-4 h-4 text-orange-400" />
        </div>
      );
    }
    if (t.includes("studio") || t.includes("ai") || category === "ai_generation") {
      return (
        <div className="w-9 h-9 rounded-xl bg-pink-500/15 border border-pink-500/30 flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4 text-pink-400" />
        </div>
      );
    }
    return (
      <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center shrink-0">
        <UserIcon className="w-4 h-4 text-purple-400" />
      </div>
    );
  };

  const renderStatusBadge = (status: string) => {
    if (status === "Completed" || status === "Published" || status === "Active") {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
          Completed
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
        Draft
      </span>
    );
  };

  return (
    <Card className="h-full bg-[#0c1020]/95 border-white/10 backdrop-blur-xl rounded-2xl hover:border-purple-500/30 transition-all duration-500 relative overflow-hidden flex flex-col shadow-sm">
      <CardHeader className="p-4 sm:p-6 pb-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-white text-xl sm:text-2xl font-normal tracking-tight">
              Recent Activity
            </CardTitle>
            <CardDescription className="text-slate-400 text-xs sm:text-sm mt-1">
              Live record of your AI generations, social media publishing and platform syncs.
            </CardDescription>
          </div>

          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="group relative overflow-hidden px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-xs transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-0.5 active:scale-95 cursor-pointer flex items-center gap-1.5 shrink-0"
            title="Refresh recent activity"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/15 to-transparent"
            />
            <RefreshCw
              className={`relative z-10 w-3.5 h-3.5 transition-transform duration-500 ease-out ${
                isRefreshing ? "animate-spin text-purple-400" : "group-hover:rotate-180"
              }`}
            />
            <span className="relative z-10">Refresh</span>
          </button>
        </div>

        {/* Filter Pills matching Reference Image 2 */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pt-3">
          {(
            [
              { id: "all", label: "All Activity" },
              { id: "content", label: "Posts & Content" },
              { id: "social", label: "Social Accounts" },
              { id: "ai_generation", label: "AI Studio" },
            ] as const
          ).map((tab) => {
            const isActive = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`group relative overflow-hidden px-3 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-medium transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-0.5 active:scale-95 cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? "bg-[#be32ff] text-white shadow-md shadow-[#be32ff]/25"
                    : "bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 border border-white/5"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/20 to-transparent"
                />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </CardHeader>

      {/* Activity List Content */}
      <CardContent className="p-3.5 sm:p-6 pt-1 flex-1">
        {loading ? (
          <div className="space-y-2.5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 rounded-xl bg-white/[0.03] border border-white/5 animate-pulse" />
            ))}
          </div>
        ) : filteredActivities.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400">
            No recent activity found for this filter yet.
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredActivities.slice(0, 5).map((item, idx) => (
              <Link
                key={item.id}
                href={item.actionUrl || "/content"}
                style={{ animationDelay: `${idx * 45}ms` }}
                className="group p-3 sm:p-3.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-purple-500/30 hover:-translate-y-0.5 active:scale-[0.99] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] flex items-center justify-between gap-2.5 sm:gap-3 animate-in fade-in slide-in-from-bottom-2"
              >
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                  <div className="transition-transform duration-300 group-hover:scale-110 shrink-0">
                    {renderIcon(item.title, item.category)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                      <span className="font-semibold text-xs sm:text-sm text-white group-hover:text-purple-300 transition-colors truncate max-w-full">
                        {item.title}
                      </span>
                      {renderStatusBadge(item.status)}
                    </div>
                    <p className="text-[11px] sm:text-xs text-slate-400 truncate mt-0.5">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 text-slate-500 text-[11px] sm:text-xs font-mono">
                  <span>{formatActivityTime(item.timestamp)}</span>
                  <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-slate-400 group-hover:text-white group-hover:bg-purple-600/30 transition-all duration-300">
                    <ChevronRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
