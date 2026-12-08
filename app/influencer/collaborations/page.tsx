"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Handshake,
  Search,
  Calendar,
  IndianRupee,
  MessageSquare,
  ArrowLeft,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Clock,
  Briefcase,
  Eye,
  MapPin,
  RefreshCw,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import influencerService from "@/services/influencer.service";
import { chatService } from "@/services/chat.service";

interface CollaborationRecord {
  id: string;
  collaboration_id?: string;
  campaign_id?: string;
  business_id?: string;
  business_user_id?: string;
  business_name: string;
  business_category?: string;
  business_location?: string;
  business_logo?: string;
  campaign_title: string;
  agreed_price: number;
  budget_display?: string;
  deliverables: string[];
  status: string;
  canonical_status?: string;
  start_date?: string | null;
  end_date?: string | null;
  deadline?: string | null;
  created_at?: string;
  direction?: "business" | "influencer";
}

const STATUS_FILTERS = [
  "All",
  "Pending",
  "Accepted",
  "Negotiation",
  "In Progress",
  "Completed",
  "Declined",
  "Cancelled",
] as const;

const normalizeDisplayStatus = (raw?: string | null): string => {
  const s = String(raw || "pending").toUpperCase();
  if (s === "REQUESTED" || s === "PENDING" || s === "APPLIED") return "Pending";
  if (s === "ACCEPTED" || s === "APPROVED") return "Accepted";
  if (s === "NEGOTIATION") return "Negotiation";
  if (s === "IN_PROGRESS" || s === "ACTIVE" || s === "PENDING_REVIEW") return "In Progress";
  if (s === "COMPLETED") return "Completed";
  if (s === "REJECTED" || s === "DECLINED") return "Declined";
  if (s === "CANCELLED") return "Cancelled";
  return s.replace(/_/g, " ");
};

const getStatusBadgeStyle = (displayStatus: string) => {
  switch (displayStatus) {
    case "Accepted":
    case "In Progress":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
    case "Completed":
      return "bg-sky-500/15 text-sky-300 border-sky-500/30";
    case "Declined":
    case "Cancelled":
      return "bg-red-500/15 text-red-300 border-red-500/30";
    case "Negotiation":
      return "bg-purple-500/15 text-purple-300 border-purple-500/30";
    default:
      return "bg-amber-500/15 text-amber-300 border-amber-500/30";
  }
};

export default function InfluencerCollaborationsPage() {
  const router = useRouter();
  const [collaborations, setCollaborations] = useState<CollaborationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCollab, setSelectedCollab] = useState<CollaborationRecord | null>(null);
  const [openingChatId, setOpeningChatId] = useState<string | null>(null);

  const loadCollaborations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await influencerService.getMyCollaborations();
      const rawList: Array<Record<string, unknown>> = Array.isArray(res?.data) ? res.data : [];
      const normalized: CollaborationRecord[] = rawList.map((c) => {
        const biz = (c.business as Record<string, unknown> | undefined) || {};
        return {
          id: String(c.id || c.collaboration_id || c._id || ""),
          collaboration_id: c.collaboration_id ? String(c.collaboration_id) : undefined,
          campaign_id: c.campaign_id ? String(c.campaign_id) : undefined,
          business_id: c.business_id ? String(c.business_id) : undefined,
          business_user_id: c.business_user_id ? String(c.business_user_id) : undefined,
          business_name: String(c.business_name || biz.name || "Business Partner"),
          business_category: (c.business_category || biz.category) as string | undefined,
          business_location: (c.business_location || biz.location) as string | undefined,
          business_logo: (c.business_logo || biz.logo) as string | undefined,
          campaign_title: String(c.campaign_title || c.campaign_name || "Business Collaboration"),
          agreed_price: Number(c.agreed_price ?? c.budget ?? 0),
          budget_display: c.budget_display as string | undefined,
          deliverables: Array.isArray(c.deliverables) ? (c.deliverables as string[]) : [],
          status: String(c.canonical_status || c.status || "PENDING"),
          canonical_status: c.canonical_status as string | undefined,
          start_date: (c.start_date as string | null | undefined) || null,
          end_date: (c.end_date as string | null | undefined) || null,
          deadline: (c.deadline as string | null | undefined) || null,
          created_at: c.created_at as string | undefined,
          direction:
            String(c.initiated_by || c.direction || c.origin || "").toLowerCase() === "influencer" ||
            Boolean(c.application_id && !c.collaboration_id)
              ? "influencer"
              : "business",
        };
      });
      setCollaborations(normalized);
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data
        ?.detail;
      setError(detail || "Unable to load your collaborations from the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadCollaborations();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadCollaborations]);

  const filteredCollaborations = useMemo(() => {
    return collaborations.filter((col) => {
      const display = normalizeDisplayStatus(col.status);
      if (statusFilter !== "All" && display !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${col.business_name} ${col.campaign_title} ${col.business_category || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [collaborations, statusFilter, searchQuery]);

  const handleOpenChat = async (col: CollaborationRecord) => {
    setOpeningChatId(col.id);
    try {
      const existing = await chatService.getConversations();
      const matched = existing.find(
        (conv) =>
          (col.collaboration_id && conv.collaboration_id === col.collaboration_id) ||
          (col.campaign_id && conv.campaign_id === col.campaign_id) ||
          conv.business_name.toLowerCase() === col.business_name.toLowerCase()
      );
      if (matched) {
        router.push(`/influencer/chats?convId=${encodeURIComponent(matched.id)}`);
        return;
      }
      if (col.business_user_id) {
        const created = await chatService.createOrGetConversation({
          target_user_id: col.business_user_id,
          collaboration_id: col.collaboration_id || col.id,
          campaign_id: col.campaign_id,
        });
        router.push(`/influencer/chats?convId=${encodeURIComponent(created.id)}`);
        return;
      }
      router.push(`/influencer/chats?brand=${encodeURIComponent(col.business_name)}`);
    } catch {
      router.push("/influencer/chats");
    } finally {
      setOpeningChatId(null);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div className="flex items-start gap-3">
          <Link
            href="/influencer"
            className="mt-1 p-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition shrink-0"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
              <Handshake className="w-6 h-6 sm:w-7 sm:h-7 text-[#60a5fa]" />
              My Collaborations
            </h1>
            <p className="text-xs sm:text-sm text-neutral-400 mt-1">
              Track active brand sponsorships, submit deliverables for review, and inspect escrow payouts.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={() => void loadCollaborations()}
            className="h-9 px-3 rounded-xl border-white/15 bg-[#121424] text-xs text-white hover:bg-white/10"
            title="Refresh"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-[#be32ff]" : ""}`} />
          </Button>
          <Link href="/influencer/opportunities">
            <Button
              variant="outline"
              size="sm"
              className="h-9 px-4 rounded-xl border-white/15 bg-[#121424] text-xs font-semibold text-white hover:bg-white/10"
            >
              Find New Deals
            </Button>
          </Link>
          <Link href="/influencer/chats">
            <Button
              size="sm"
              className="h-9 px-4 rounded-xl bg-gradient-to-r from-[#ff9a5a] via-[#ec4899] to-[#a855f7] text-white text-xs font-semibold border-0 shadow-lg shadow-pink-500/20 hover:opacity-95"
            >
              Open Chats
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                statusFilter === st
                  ? "bg-gradient-to-r from-[#ff9a5a] via-[#ec4899] to-[#a855f7] text-white border-transparent shadow-md shadow-pink-500/20"
                  : "bg-[#121424] text-neutral-300 border-white/10 hover:bg-white/10"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by business or campaign..."
            className="pl-9 bg-[#0e0f17] border-white/10 text-white text-xs h-9"
          />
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
            onClick={() => loadCollaborations()}
            className="border-red-500/30 bg-red-500/10 text-red-200 h-7 text-xs"
          >
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-48 rounded-2xl bg-[#0e0f17] border border-white/10 animate-pulse"
            />
          ))}
        </div>
      ) : filteredCollaborations.length === 0 ? (
        <Card className="bg-[#0e0f17] border-white/10 rounded-2xl p-12 text-center space-y-3">
          <Handshake className="w-11 h-11 text-neutral-500 mx-auto" />
          <h3 className="text-base font-bold text-white">
            {collaborations.length === 0
              ? "No Collaborations Yet"
              : "No Collaborations Match This Filter"}
          </h3>
          <p className="text-xs text-neutral-400 max-w-md mx-auto">
            {collaborations.length === 0
              ? "Accept incoming collaboration invitations or apply to open business opportunities to start collaborating."
              : "Switch status tabs or clear your search query to view all collaborations."}
          </p>
          <div className="pt-2">
            <Link href="/influencer/opportunities">
              <Button className="bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-white text-xs border-0">
                Explore Opportunities
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredCollaborations.map((col) => {
            const displayStatus = normalizeDisplayStatus(col.status);
            return (
              <Card
                key={col.id}
                className="bg-[#0e0f17] border-white/10 hover:border-white/20 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 overflow-hidden flex items-center justify-center shrink-0">
                        {col.business_logo ? (
                          <img
                            src={col.business_logo}
                            alt={col.business_name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-sm font-bold text-white">
                            {col.business_name.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-white truncate">
                          {col.campaign_title}
                        </h3>
                        <p className="text-xs text-[#fc9a5d] truncate">
                          {col.business_name}
                          {col.business_category ? ` • ${col.business_category}` : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <Badge
                        className={`text-[10px] ${getStatusBadgeStyle(displayStatus)}`}
                      >
                        {displayStatus}
                      </Badge>
                      <span className="text-[10px] text-neutral-400">
                        {col.direction === "influencer"
                          ? "Sent by Influencer"
                          : "Sent by Business"}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 bg-white/[0.02] border border-white/5 rounded-xl p-3 text-xs">
                    <div>
                      <span className="text-[10px] text-neutral-500 block">
                        Agreed Budget
                      </span>
                      <span className="font-bold text-white flex items-center gap-1 mt-0.5">
                        <IndianRupee className="w-3.5 h-3.5 text-emerald-400" />
                        {col.agreed_price > 0
                          ? `₹${col.agreed_price.toLocaleString("en-IN")}`
                          : col.budget_display || "Barter"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-neutral-500 block">
                        Timeline / Due
                      </span>
                      <span className="text-neutral-200 flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                        {col.deadline
                          ? new Date(col.deadline).toLocaleDateString()
                          : col.start_date || col.end_date
                          ? `${col.start_date || "TBD"} – ${col.end_date || "TBD"}`
                          : col.created_at
                          ? new Date(col.created_at).toLocaleDateString()
                          : "Scheduled"}
                      </span>
                    </div>
                  </div>

                  {col.deliverables.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {col.deliverables.map((d, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] px-2 py-0.5 rounded bg-white/5 border border-white/10 text-neutral-300"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-white/5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedCollab(col)}
                    className="flex-1 border-white/10 bg-white/5 text-white text-xs h-8"
                  >
                    <Eye className="w-3.5 h-3.5 mr-1.5" /> View Details
                  </Button>
                  <Button
                    size="sm"
                    disabled={openingChatId === col.id}
                    onClick={() => handleOpenChat(col)}
                    className="flex-1 bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-white text-xs h-8 border-0"
                  >
                    {openingChatId === col.id ? (
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                    ) : (
                      <MessageSquare className="w-3.5 h-3.5 mr-1.5" />
                    )}
                    Open Chat
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Collaboration Detail Modal */}
      <Dialog
        open={Boolean(selectedCollab)}
        onOpenChange={(open) => !open && setSelectedCollab(null)}
      >
        <DialogContent className="bg-[#0e0f17] border border-white/10 text-white max-w-lg">
          {selectedCollab && (
            <>
              <DialogHeader>
                <DialogTitle className="text-lg font-bold text-white">
                  {selectedCollab.campaign_title}
                </DialogTitle>
                <DialogDescription className="text-xs text-[#fc9a5d]">
                  {selectedCollab.business_name}
                  {selectedCollab.business_location && (
                    <span className="text-neutral-400">
                      {" "}
                      • {selectedCollab.business_location}
                    </span>
                  )}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 text-xs text-neutral-300 py-1">
                <div className="grid grid-cols-2 gap-3 bg-white/[0.03] border border-white/10 rounded-xl p-3">
                  <div>
                    <span className="text-neutral-500 block">Status</span>
                    <span className="font-semibold text-white">
                      {normalizeDisplayStatus(selectedCollab.status)}
                    </span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block">Agreed Budget</span>
                    <span className="font-bold text-white">
                      {selectedCollab.agreed_price > 0
                        ? `₹${selectedCollab.agreed_price.toLocaleString("en-IN")}`
                        : "Barter"}
                    </span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block">Location</span>
                    <span className="text-neutral-200 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" />
                      {selectedCollab.business_location || "India"}
                    </span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block">Created</span>
                    <span className="text-neutral-200 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      {selectedCollab.created_at
                        ? new Date(selectedCollab.created_at).toLocaleDateString()
                        : "—"}
                    </span>
                  </div>
                </div>

                {selectedCollab.deliverables.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-neutral-400 font-semibold">Deliverables</span>
                    <ul className="list-disc pl-4 space-y-1 text-neutral-200">
                      {selectedCollab.deliverables.map((d, idx) => (
                        <li key={idx}>{d}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedCollab(null)}
                  className="border-white/10 bg-white/5 text-white text-xs"
                >
                  Close
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    const target = selectedCollab;
                    setSelectedCollab(null);
                    void handleOpenChat(target);
                  }}
                  className="bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-white text-xs border-0"
                >
                  <MessageSquare className="w-3.5 h-3.5 mr-1.5" /> Open Chat
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
