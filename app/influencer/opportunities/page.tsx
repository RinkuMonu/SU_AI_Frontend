"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Briefcase,
  Search,
  MapPin,
  Heart,
  ShieldCheck,
  Building2,
  Calendar,
  Clock,
  IndianRupee,
  Send,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Globe,
  ExternalLink,
  Loader2,
  AlertCircle,
  ArrowLeft,
  Eye,
  Sparkles,
  BookmarkCheck,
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
import influencerService, {
  IncomingCollaborationRequest,
  SentCollaborationRequest,
  RecommendedBusinessItem,
  OpportunityItem,
} from "@/services/influencer.service";

const resolveLogoUrl = (url?: string | null) => {
  if (!url || typeof url !== "string" || url === "null" || url === "undefined") return "";
  const trimmed = url.trim();
  if (
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  ) {
    return trimmed;
  }
  const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
  const cleanBase = backendUrl.replace(/\/+$/, "");
  return `${cleanBase}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
};

const formatStatusBadgeClass = (status: string) => {
  const s = status.toLowerCase();
  if (s === "accepted" || s === "active" || s === "in_progress") {
    return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
  }
  if (s === "declined" || s === "rejected" || s === "cancelled") {
    return "bg-red-500/15 text-red-300 border-red-500/30";
  }
  if (s === "negotiation" || s === "applied") {
    return "bg-purple-500/15 text-purple-300 border-purple-500/30";
  }
  return "bg-amber-500/15 text-amber-300 border-amber-500/30";
};

export default function InfluencerOpportunitiesPage() {
  // Incoming vs Sent Collaboration Requests
  const [requestTab, setRequestTab] = useState<"received" | "sent">("received");
  const [incomingRequests, setIncomingRequests] = useState<IncomingCollaborationRequest[]>([]);
  const [sentRequests, setSentRequests] = useState<SentCollaborationRequest[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(true);
  const [refreshingRequests, setRefreshingRequests] = useState(false);
  const [requestsRefreshStatus, setRequestsRefreshStatus] = useState<string | null>(null);
  const [requestsError, setRequestsError] = useState<string | null>(null);

  // Influencer-to-Business Send Request Modal
  const [sendBizTarget, setSendBizTarget] = useState<RecommendedBusinessItem | null>(null);
  const [sendTitle, setSendTitle] = useState("");
  const [sendMessage, setSendMessage] = useState("");
  const [sendCollabType, setSendCollabType] = useState("Paid");
  const [sendBudget, setSendBudget] = useState("");
  const [sendDeliverables, setSendDeliverables] = useState("1 Instagram Reel, 2 Stories");
  const [sendTimeline, setSendTimeline] = useState("");
  const [sendAdditional, setSendAdditional] = useState("");
  const [sendingBizReq, setSendingBizReq] = useState(false);
  const [sendBizError, setSendBizError] = useState<string | null>(null);
  const [sendBizSuccess, setSendBizSuccess] = useState<string | null>(null);

  // Discover Businesses
  const [businesses, setBusinesses] = useState<RecommendedBusinessItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [bizLoading, setBizLoading] = useState(true);
  const [refreshingBusinesses, setRefreshingBusinesses] = useState(false);
  const [bizError, setBizError] = useState<string | null>(null);
  const [bizSearch, setBizSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [locationFilter, setLocationFilter] = useState("");
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [savingBizId, setSavingBizId] = useState<string | null>(null);
  const [saveFeedbackError, setSaveFeedbackError] = useState<string | null>(null);
  const [failedLogos, setFailedLogos] = useState<Record<string, boolean>>({});

  // Business Profile Detail Modal
  const [selectedBusiness, setSelectedBusiness] = useState<RecommendedBusinessItem | null>(null);

  // Request Detail & Response Confirmation Modal
  const [detailRequest, setDetailRequest] = useState<IncomingCollaborationRequest | null>(null);
  const [confirmModal, setConfirmModal] = useState<{
    open: boolean;
    request: IncomingCollaborationRequest | null;
    action: "accept" | "decline" | "negotiate";
  }>({ open: false, request: null, action: "accept" });
  const [responseNote, setResponseNote] = useState("");
  const [counterBudget, setCounterBudget] = useState("");
  const [submittingResponse, setSubmittingResponse] = useState(false);
  const [responseError, setResponseError] = useState<string | null>(null);
  const [responseSuccess, setResponseSuccess] = useState<string | null>(null);

  const loadIncomingRequests = useCallback(async (isManual = false) => {
    if (isManual) {
      setRefreshingRequests(true);
      setRequestsRefreshStatus(null);
    } else {
      setRequestsLoading(true);
    }
    setRequestsError(null);
    try {
      const [invRes, oppRes, sentRes] = await Promise.allSettled([
        influencerService.getIncomingCollaborationRequests(),
        influencerService.getOpportunities({ limit: 20 }),
        influencerService.getSentCollaborationRequests(),
      ]);

      if (sentRes.status === "fulfilled" && Array.isArray(sentRes.value?.data)) {
        setSentRequests(sentRes.value.data);
      }

      const merged: IncomingCollaborationRequest[] = [];
      const seenIds = new Set<string>();

      if (invRes.status === "fulfilled" && Array.isArray(invRes.value?.data)) {
        for (const item of invRes.value.data) {
          seenIds.add(item.id);
          merged.push(item);
        }
      }

      if (oppRes.status === "fulfilled" && Array.isArray(oppRes.value?.data?.items)) {
        for (const opp of oppRes.value.data.items as OpportunityItem[]) {
          if (seenIds.has(opp.id)) continue;
          seenIds.add(opp.id);
          const rawBizName = String(opp.business?.name || "").trim();
          merged.push({
            id: opp.id,
            campaign_id: opp.campaign?.id || opp.id,
            business_id: opp.business?.id,
            business_name:
              rawBizName && rawBizName.toLowerCase() !== "unknown business"
                ? rawBizName
                : "Registered Business Partner",
            business_category: opp.business?.category,
            business_logo: opp.business?.logo,
            campaign_title: opp.campaign?.title || "Collaboration Opportunity",
            description: opp.campaign?.description || "",
            budget: Number(opp.campaign?.budget || 0),
            deliverables: opp.campaign?.deliverables || [],
            status: opp.application_status || opp.campaign?.status || "pending",
            created_at: opp.campaign?.created_at,
            is_applied: opp.is_applied,
            source: "opportunity",
          });
        }
      }

      if (invRes.status === "rejected" && oppRes.status === "rejected") {
        setRequestsError("Could not load incoming collaboration requests from the server.");
      } else if (isManual) {
        setRequestsRefreshStatus("Updated");
        window.setTimeout(() => setRequestsRefreshStatus(null), 2500);
      }

      setIncomingRequests(merged);
    } catch (err: unknown) {
      setRequestsError(
        err instanceof Error ? err.message : "Failed to load incoming requests."
      );
    } finally {
      setRequestsLoading(false);
      setRefreshingRequests(false);
    }
  }, []);

  const loadBusinesses = useCallback(async (isManual = false) => {
    if (isManual) {
      setRefreshingBusinesses(true);
    } else {
      setBizLoading(true);
    }
    setBizError(null);
    try {
      const res = await influencerService.getRecommendedBusinesses({
        category: selectedCategory !== "All" ? selectedCategory : undefined,
        search: bizSearch.trim() || undefined,
        location: locationFilter.trim() || undefined,
        page: 1,
        limit: 24,
      });
      setBusinesses(res.data.businesses);
      if (res.data.categories.length > 0) {
        setCategories(res.data.categories);
      }
    } catch (err: unknown) {
      setBizError(
        err instanceof Error ? err.message : "Could not load registered businesses."
      );
    } finally {
      setBizLoading(false);
      setRefreshingBusinesses(false);
    }
  }, [selectedCategory, bizSearch, locationFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadIncomingRequests();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadIncomingRequests]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadBusinesses();
    }, 200);
    return () => window.clearTimeout(timer);
  }, [loadBusinesses]);

  // Controlled polling for live request & business updates when tab is visible
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      if (
        typeof document !== "undefined" &&
        document.visibilityState === "visible" &&
        !submittingResponse &&
        !refreshingRequests &&
        !refreshingBusinesses
      ) {
        void loadIncomingRequests(false);
        void loadBusinesses(false);
      }
    }, 35000);
    return () => window.clearInterval(intervalId);
  }, [submittingResponse, refreshingRequests, refreshingBusinesses, loadIncomingRequests, loadBusinesses]);

  const handleToggleSaveBusiness = async (biz: RecommendedBusinessItem) => {
    const bizId = biz.business_id || biz.id;
    setSavingBizId(bizId);
    setSaveFeedbackError(null);
    try {
      if (biz.is_saved) {
        await influencerService.unsaveBusiness(bizId);
      } else {
        await influencerService.saveBusiness(bizId);
      }
      setBusinesses((prev) =>
        prev.map((item) =>
          (item.business_id || item.id) === bizId
            ? { ...item, is_saved: !biz.is_saved }
            : item
        )
      );
      if (selectedBusiness && (selectedBusiness.business_id || selectedBusiness.id) === bizId) {
        setSelectedBusiness({ ...selectedBusiness, is_saved: !biz.is_saved });
      }
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data
        ?.detail;
      setSaveFeedbackError(detail || "Failed to update saved business status.");
    } finally {
      setSavingBizId(null);
    }
  };

  const openResponseConfirm = (
    req: IncomingCollaborationRequest,
    action: "accept" | "decline" | "negotiate"
  ) => {
    setResponseError(null);
    setResponseSuccess(null);
    setCounterBudget(req.budget > 0 ? String(req.budget) : "");
    setResponseNote(
      action === "accept"
        ? `Excited to collaborate on "${req.campaign_title}"! Ready to proceed.`
        : action === "negotiate"
        ? ""
        : ""
    );
    setConfirmModal({ open: true, request: req, action });
  };

  const handleSubmitRequestResponse = async () => {
    const req = confirmModal.request;
    if (!req) return;
    if (confirmModal.action === "negotiate" && !responseNote.trim()) {
      setResponseError("Please include your negotiation terms or note.");
      return;
    }

    setSubmittingResponse(true);
    setResponseError(null);
    try {
      let updatedConvId = req.conversation_id;
      if (req.source === "opportunity" && confirmModal.action !== "decline") {
        await influencerService.applyForOpportunity(req.id, {
          pitch_message:
            responseNote.trim() || "Interested in collaborating on this campaign.",
          proposed_budget: counterBudget ? Number(counterBudget) : req.budget || undefined,
          deliverables: req.deliverables,
        });
      } else {
        const res = await influencerService.respondToCollaborationRequest(req.id, confirmModal.action, {
          message: responseNote.trim() || undefined,
          proposed_price: counterBudget ? Number(counterBudget) : undefined,
          source: req.source,
        });
        if (res.data?.conversation_id) {
          updatedConvId = String(res.data.conversation_id);
        }
      }

      const nextStatus =
        confirmModal.action === "accept"
          ? "accepted"
          : confirmModal.action === "decline"
          ? "declined"
          : "negotiation";

      setIncomingRequests((prev) =>
        prev.map((item) =>
          item.id === req.id
            ? {
                ...item,
                status: nextStatus,
                is_applied: true,
                conversation_id: updatedConvId || item.conversation_id,
              }
            : item
        )
      );
      setResponseSuccess(
        confirmModal.action === "accept"
          ? "Accepted! Brand notified and chat message sent."
          : `Request updated (${nextStatus}).`
      );
      await loadIncomingRequests(false);
      setTimeout(() => {
        setConfirmModal({ open: false, request: null, action: "accept" });
        setResponseSuccess(null);
      }, 700);
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data
        ?.detail;
      setResponseError(
        detail ||
          (confirmModal.action === "decline"
            ? "Unable to decline on server right now (endpoint may not be enabled yet)."
            : "Could not submit your response to the server.")
      );
    } finally {
      setSubmittingResponse(false);
    }
  };

  const displayedBusinesses = showSavedOnly
    ? businesses.filter((b) => b.is_saved)
    : businesses;

  return (
    <div className="space-y-8 pb-10 w-full min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Briefcase className="w-7 h-7 text-[#be32ff]" />
            Opportunities &amp; Businesses
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Respond to incoming brand collaboration requests and discover registered businesses.
          </p>
        </div>
        <Link href="/influencer">
          <Button
            variant="outline"
            size="sm"
            className="h-9 px-4 rounded-xl border-white/15 bg-white/5 text-xs text-white hover:bg-white/10"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Back to Dashboard
          </Button>
        </Link>
      </div>

      {/* SECTION 1: TWO-WAY COLLABORATION REQUESTS (RECEIVED VS SENT) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#ec4899]" />
              Collaboration Requests
            </h2>
            <p className="text-xs text-neutral-400">
              Manage invitations received from businesses and requests you have sent.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {requestsRefreshStatus && (
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                {requestsRefreshStatus}
              </span>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={refreshingRequests || requestsLoading}
              onClick={() => void loadIncomingRequests(true)}
              className="border-white/10 bg-white/5 hover:bg-white/10 text-white text-xs h-8"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 mr-1.5 ${refreshingRequests ? "animate-spin text-[#be32ff]" : ""}`}
              />
              {refreshingRequests ? "Refreshing..." : "Refresh"}
            </Button>
          </div>
        </div>

        {/* Two Separate Request Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRequestTab("received")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-2 ${
              requestTab === "received"
                ? "bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-white border-transparent"
                : "bg-[#0e0f17] text-neutral-300 border-white/10 hover:bg-white/5"
            }`}
          >
            <span>Requests Received</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                requestTab === "received"
                  ? "!bg-white !text-purple-700"
                  : "!bg-slate-100 dark:!bg-purple-500/15 !text-slate-700 dark:!text-purple-300"
              }`}
            >
              {incomingRequests.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setRequestTab("sent")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-2 cursor-pointer ${
              requestTab === "sent"
                ? "bg-gradient-to-r from-[#be32ff] to-[#ec4899] !text-white border-transparent"
                : "bg-white dark:bg-[#0e0f17] text-slate-700 dark:text-neutral-300 border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5"
            }`}
          >
            <span>Requests Sent</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                requestTab === "sent"
                  ? "!bg-white !text-purple-700"
                  : "!bg-slate-100 dark:!bg-purple-500/15 !text-slate-700 dark:!text-purple-300"
              }`}
            >
              {sentRequests.length}
            </span>
          </button>
        </div>

        {requestsError && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-200 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              {requestsError}
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => loadIncomingRequests()}
              className="border-red-500/30 bg-red-500/10 text-red-200 h-7 text-xs"
            >
              Retry
            </Button>
          </div>
        )}

        {requestsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-48 rounded-2xl bg-[#0e0f17] border border-white/10 animate-pulse"
              />
            ))}
          </div>
        ) : requestTab === "sent" ? (
          sentRequests.length === 0 ? (
            <Card className="bg-[#0e0f17] border-white/10 rounded-2xl p-8 text-center">
              <Send className="w-9 h-9 text-neutral-500 mx-auto mb-2.5" />
              <h3 className="text-sm font-bold text-white">No Sent Requests Yet</h3>
              <p className="text-xs text-neutral-400 mt-1 max-w-md mx-auto">
                Click &quot;Send Request&quot; on any registered business below to initiate a collaboration proposal.
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sentRequests.map((sReq) => (
                <Card
                  key={sReq.id}
                  className="bg-[#0e0f17] border-white/10 rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-white truncate">
                          {sReq.campaign_title}
                        </h3>
                        <p className="text-xs text-[#fc9a5d] truncate">
                          To: {sReq.business_name}
                        </p>
                      </div>
                      <Badge
                        className={`text-[10px] capitalize shrink-0 ${formatStatusBadgeClass(
                          sReq.status
                        )}`}
                      >
                        {String(sReq.status || "pending").replace(/_/g, " ")}
                      </Badge>
                    </div>
                    {sReq.message && (
                      <p className="text-xs text-neutral-300 line-clamp-2">{sReq.message}</p>
                    )}
                    <div className="grid grid-cols-2 gap-2 text-xs text-neutral-400 bg-white/[0.02] border border-white/5 rounded-xl p-3">
                      <div>
                        <span className="block text-[10px] text-neutral-500">
                          Proposed Budget
                        </span>
                        <span className="font-bold text-white">
                          {sReq.proposed_budget > 0
                            ? `₹${sReq.proposed_budget.toLocaleString("en-IN")}`
                            : "Open"}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-neutral-500">Sent</span>
                        <span className="text-neutral-200">
                          {sReq.created_at
                            ? new Date(sReq.created_at).toLocaleDateString()
                            : "Recently"}
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )
        ) : incomingRequests.length === 0 ? (
          <Card className="bg-[#0e0f17] border-white/10 rounded-2xl p-8 text-center">
            <Briefcase className="w-9 h-9 text-neutral-500 mx-auto mb-2.5" />
            <h3 className="text-sm font-bold text-white">No Incoming Requests Yet</h3>
            <p className="text-xs text-neutral-400 mt-1 max-w-md mx-auto">
              No collaboration requests yet. When a business invites you to collaborate, its request will appear here.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {incomingRequests.map((req) => {
              const logo = resolveLogoUrl(req.business_logo);
              const s = String(req.status || "pending").toLowerCase();
              const isAcceptedState = [
                "accepted",
                "in_progress",
                "completed",
                "agreement_pending",
                "ready_for_signature",
                "awaiting_admin_approval",
                "hirer_signed",
                "payment_pending",
                "work_submitted",
                "revision_requested",
              ].includes(s);
              const isClosedNegative = ["declined", "rejected", "cancelled"].includes(s);

              return (
                <Card
                  key={req.id}
                  className="bg-[#0e0f17] border-white/10 hover:border-white/20 rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-[#be32ff]/20 to-[#ec4899]/20 border border-white/10 overflow-hidden flex items-center justify-center shrink-0">
                          {logo && !failedLogos[`req-${req.id}`] ? (
                            <img
                              src={logo}
                              alt={req.business_name}
                              onError={() => setFailedLogos((p) => ({ ...p, [`req-${req.id}`]: true }))}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-sm font-bold text-white">
                              {req.business_name.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-white truncate">
                            {req.campaign_title}
                          </h3>
                          <p className="text-xs text-[#fc9a5d] truncate flex items-center gap-1">
                            <span className="truncate">{req.business_name}</span>
                            {req.business_verified && (
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-label="Verified Business" />
                            )}
                            {req.business_category ? ` • ${req.business_category}` : ""}
                          </p>
                        </div>
                      </div>
                      <Badge
                        className={`text-[10px] capitalize shrink-0 ${formatStatusBadgeClass(
                          req.status
                        )}`}
                      >
                        {String(req.status || "pending").replace(/_/g, " ")}
                      </Badge>
                    </div>

                    {req.description && (
                      <p className="text-xs text-neutral-300 line-clamp-2 whitespace-pre-line">
                        {req.description}
                      </p>
                    )}

                    <div className="grid grid-cols-2 gap-2 text-xs text-neutral-400 bg-white/[0.02] border border-white/5 rounded-xl p-3">
                      <div>
                        <span className="block text-[10px] text-neutral-500">
                          Proposed Budget
                        </span>
                        <span className="font-bold text-white">
                          {req.budget > 0
                            ? `₹${Number(req.budget).toLocaleString("en-IN")}`
                            : "Open / Barter"}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-neutral-500">
                          Received
                        </span>
                        <span className="text-neutral-200">
                          {req.created_at
                            ? new Date(req.created_at).toLocaleDateString()
                            : "Recently"}
                        </span>
                      </div>
                    </div>

                    {req.deliverables.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {req.deliverables.slice(0, 3).map((d, i) => (
                          <span
                            key={i}
                            className="text-[10px] px-2 py-0.5 rounded bg-white/5 border border-white/10 text-neutral-300"
                          >
                            {d}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setDetailRequest(req)}
                      className="border-white/10 bg-white/5 text-white text-xs h-8"
                    >
                      <Eye className="w-3.5 h-3.5 mr-1" /> View Details
                    </Button>
                    {isAcceptedState ? (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled
                          aria-disabled="true"
                          className="bg-emerald-500/15 border-emerald-500/40 text-emerald-300 text-xs h-8 cursor-not-allowed pointer-events-none disabled:opacity-100 font-semibold"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Accepted
                        </Button>
                        <Link
                          href={
                            req.conversation_id
                              ? `/influencer/chats?convId=${encodeURIComponent(req.conversation_id)}`
                              : `/influencer/chats?brand=${encodeURIComponent(req.business_name)}`
                          }
                        >
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-[#be32ff]/40 bg-[#be32ff]/15 hover:bg-[#be32ff]/25 text-purple-200 text-xs h-8"
                          >
                            <MessageSquare className="w-3.5 h-3.5 mr-1" /> Open Chat
                          </Button>
                        </Link>
                      </>
                    ) : isClosedNegative ? (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled
                        aria-disabled="true"
                        className="bg-red-500/15 border-red-500/40 text-red-300 text-xs h-8 cursor-not-allowed pointer-events-none disabled:opacity-100 font-semibold capitalize"
                      >
                        <XCircle className="w-3.5 h-3.5 mr-1" /> {s}
                      </Button>
                    ) : (
                      <>
                        <Button
                          size="sm"
                          disabled={submittingResponse && confirmModal.request?.id === req.id}
                          onClick={() => openResponseConfirm(req, "accept")}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs h-8"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={submittingResponse && confirmModal.request?.id === req.id}
                          onClick={() => openResponseConfirm(req, "negotiate")}
                          className="border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/20 text-purple-200 text-xs h-8"
                        >
                          Negotiate
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={submittingResponse && confirmModal.request?.id === req.id}
                          onClick={() => openResponseConfirm(req, "decline")}
                          className="border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-200 text-xs h-8"
                        >
                          <XCircle className="w-3.5 h-3.5 mr-1" /> Decline
                        </Button>
                      </>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 2: DISCOVER REGISTERED BUSINESSES */}
      <section className="space-y-4 pt-4 border-t border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#be32ff]" />
              Discover Registered Businesses
            </h2>
            <p className="text-xs text-neutral-400">
              Explore verified public business profiles, filter by category or location, and save partners.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={refreshingBusinesses || bizLoading}
              onClick={() => void loadBusinesses(true)}
              className="rounded-xl text-xs h-9 border-white/10 bg-white/5 hover:bg-white/10 text-white"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 mr-1.5 ${refreshingBusinesses ? "animate-spin text-[#be32ff]" : ""}`}
              />
              {refreshingBusinesses ? "Refreshing..." : "Refresh"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowSavedOnly((v) => !v)}
            className={`rounded-xl text-xs h-9 border-white/10 ${
              showSavedOnly
                ? "bg-pink-500/20 text-pink-300 border-pink-500/40"
                : "bg-white/5 text-neutral-300 hover:text-white"
            }`}
          >
            <BookmarkCheck className="w-3.5 h-3.5 mr-1.5" />
            {showSavedOnly ? "Showing Saved Only" : "Saved Businesses"}
          </Button>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-[#0e0f17] p-4 rounded-2xl border border-white/10">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={bizSearch}
              onChange={(e) => setBizSearch(e.target.value)}
              placeholder="Search businesses by name, category, or bio..."
              className="pl-9 bg-[#151724] border-white/10 text-white text-xs h-10"
            />
          </div>
          <div className="relative">
            <MapPin className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              placeholder="Filter by city or state..."
              className="pl-9 bg-[#151724] border-white/10 text-white text-xs h-10"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-[#151724] border border-white/10 rounded-md px-3 text-xs text-white h-10 focus:outline-none focus:border-[#be32ff]"
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Category Chips */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {["All", ...categories].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                  selectedCategory === cat
                    ? "bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-white border-transparent"
                    : "bg-white/5 text-neutral-300 border-white/10 hover:bg-white/10"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {(bizError || saveFeedbackError) && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{bizError || saveFeedbackError}</span>
          </div>
        )}

        {bizLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-56 rounded-2xl bg-[#0e0f17] border border-white/10 animate-pulse"
              />
            ))}
          </div>
        ) : displayedBusinesses.length === 0 ? (
          <Card className="bg-[#0e0f17] border-white/10 rounded-2xl p-10 text-center">
            <Building2 className="w-10 h-10 text-neutral-500 mx-auto mb-2.5" />
            <h3 className="text-sm font-bold text-white">No Businesses Match Your Filters</h3>
            <p className="text-xs text-neutral-400 mt-1">
              Try adjusting your category, search term, or location filter.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayedBusinesses.map((biz) => {
              const bizId = biz.business_id || biz.id;
              const logo = resolveLogoUrl(biz.logo_url);
              const matchingReq = incomingRequests.find(
                (r) => r.business_id === bizId || r.business_name === biz.business_name
              );

              return (
                <Card
                  key={bizId}
                  className="bg-[#0e0f17] border-white/10 hover:border-white/25 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#be32ff]/20 to-[#ec4899]/20 border border-white/10 overflow-hidden flex items-center justify-center shrink-0">
                          {logo && !failedLogos[`biz-${bizId}`] ? (
                            <img
                              src={logo}
                              alt={biz.business_name}
                              onError={() => setFailedLogos((p) => ({ ...p, [`biz-${bizId}`]: true }))}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-base font-bold text-white">
                              {biz.business_name.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-sm font-bold text-white truncate">
                              {biz.business_name}
                            </h3>
                            {biz.is_verified && (
                              <ShieldCheck
                                className="w-4 h-4 text-emerald-400 shrink-0"
                                aria-label="Verified Business"
                              />
                            )}
                          </div>
                          <p className="text-[11px] text-[#fc9a5d] truncate">
                            {biz.category}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={savingBizId === bizId}
                        onClick={() => handleToggleSaveBusiness(biz)}
                        className={`p-2 rounded-full transition-colors ${
                          biz.is_saved
                            ? "bg-pink-500/20 text-pink-400"
                            : "bg-white/5 text-neutral-400 hover:text-white"
                        }`}
                        title={biz.is_saved ? "Unsave business" : "Save business"}
                      >
                        <Heart
                          className={`w-4 h-4 ${biz.is_saved ? "fill-pink-400" : ""}`}
                        />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-neutral-400">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {biz.location || "India"}
                      </span>
                      {biz.is_verified && (
                        <Badge className="bg-emerald-500/15 text-emerald-300 border-emerald-500/30 text-[10px]">
                          Verified
                        </Badge>
                      )}
                    </div>

                    <p className="text-xs text-neutral-300 line-clamp-2">
                      {biz.description ||
                        biz.tagline ||
                        "Registered DhandaGrow AI business open for creator partnerships."}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-white/5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedBusiness(biz)}
                      className="flex-1 border-white/10 bg-white/5 hover:bg-white/10 text-white text-xs h-8"
                    >
                      <Eye className="w-3.5 h-3.5 mr-1.5" /> View Profile
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        setSendBizError(null);
                        setSendBizSuccess(null);
                        setSendTitle("");
                        setSendMessage("");
                        setSendBudget("");
                        setSendBizTarget(biz);
                      }}
                      className="flex-1 bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-white text-xs h-8 border-0"
                    >
                      <Send className="w-3.5 h-3.5 mr-1.5" />
                      {matchingReq ? "Respond" : "Send Request"}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Business Public Profile Modal */}
      <Dialog
        open={Boolean(selectedBusiness)}
        onOpenChange={(open) => !open && setSelectedBusiness(null)}
      >
        <DialogContent
          data-lenis-prevent
          className="bg-[#0e0f17] border border-white/10 text-white max-w-lg max-h-[90vh] overflow-y-auto overscroll-contain custom-scrollbar"
        >
          {selectedBusiness && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#be32ff]/20 to-[#ec4899]/20 border border-white/10 overflow-hidden flex items-center justify-center shrink-0">
                    {resolveLogoUrl(selectedBusiness.logo_url) && !failedLogos[`modal-${selectedBusiness.business_id || selectedBusiness.id}`] ? (
                      <img
                        src={resolveLogoUrl(selectedBusiness.logo_url)}
                        alt={selectedBusiness.business_name}
                        onError={() =>
                          setFailedLogos((p) => ({
                            ...p,
                            [`modal-${selectedBusiness.business_id || selectedBusiness.id}`]: true,
                          }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xl font-bold text-white">
                        {selectedBusiness.business_name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div>
                    <DialogTitle className="flex items-center gap-2 text-lg text-white">
                      {selectedBusiness.business_name}
                      {selectedBusiness.is_verified && (
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      )}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-slate-600 dark:text-neutral-400">
                      {selectedBusiness.category} • {selectedBusiness.location || "India"}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-4 py-2 text-xs text-slate-700 dark:text-neutral-300">
                {selectedBusiness.tagline && (
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {selectedBusiness.tagline}
                  </p>
                )}
                <p className="leading-relaxed !text-slate-700 dark:!text-neutral-300">
                  {selectedBusiness.description ||
                    "Public business profile registered on DhandaGrow AI."}
                </p>

                {selectedBusiness.website_url && (
                  <a
                    href={selectedBusiness.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#d877ff] hover:underline"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    {selectedBusiness.website_url}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}

                {selectedBusiness.social_links &&
                  Object.keys(selectedBusiness.social_links).length > 0 && (
                    <div className="pt-2 border-t border-white/10 space-y-1.5">
                      <span className="text-[11px] font-semibold text-neutral-400">
                        Public Social Links
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(selectedBusiness.social_links).map(
                          ([platform, url]) =>
                            url ? (
                              <a
                                key={platform}
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-neutral-200 hover:text-white capitalize flex items-center gap-1"
                              >
                                {platform} <ExternalLink className="w-3 h-3" />
                              </a>
                            ) : null
                        )}
                      </div>
                    </div>
                  )}
              </div>

              <DialogFooter className="flex items-center justify-between gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleToggleSaveBusiness(selectedBusiness)}
                  className="border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white text-xs cursor-pointer"
                >
                  <Heart
                    className={`w-3.5 h-3.5 mr-1.5 ${
                      selectedBusiness.is_saved ? "fill-pink-500 !text-pink-500 !stroke-pink-500" : ""
                    }`}
                  />
                  {selectedBusiness.is_saved ? "Saved" : "Save Business"}
                </Button>
                <Button
                  type="button"
                  onClick={() => setSelectedBusiness(null)}
                  className="bg-gradient-to-r from-[#be32ff] to-[#ec4899] !text-white text-xs border-0 cursor-pointer"
                >
                  <span className="!text-white">Close</span>
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Incoming Request Detail Modal */}
      <Dialog
        open={Boolean(detailRequest)}
        onOpenChange={(open) => !open && setDetailRequest(null)}
      >
        <DialogContent
          data-lenis-prevent
          className="bg-white dark:bg-[#0e0f17] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white max-w-lg max-h-[90vh] overflow-y-auto overscroll-contain custom-scrollbar"
        >
          {detailRequest && (
            <>
              <DialogHeader>
                <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white">
                  {detailRequest.campaign_title}
                </DialogTitle>
                <DialogDescription className="text-xs text-[#ea580c] dark:text-[#fc9a5d]">
                  From {detailRequest.business_name}
                  {detailRequest.business_category
                    ? ` • ${detailRequest.business_category}`
                    : ""}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 text-xs text-slate-700 dark:text-neutral-300 py-1">
                <p className="whitespace-pre-line leading-relaxed !text-slate-700 dark:!text-neutral-300">
                  {detailRequest.description || "No additional brief description provided."}
                </p>

                <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 rounded-xl p-3">
                  <div>
                    <span className="text-slate-500 dark:text-neutral-500 block">Proposed Budget</span>
                    <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1 mt-0.5">
                      <IndianRupee className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                      {detailRequest.budget > 0
                        ? `₹${Number(detailRequest.budget).toLocaleString("en-IN")}`
                        : "Open / Barter"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-neutral-500 block">Status</span>
                    <span className="font-semibold text-slate-900 dark:text-white capitalize mt-0.5 block">
                      {String(detailRequest.status).replace(/_/g, " ")}
                    </span>
                  </div>
                  {(detailRequest.start_date || detailRequest.end_date) && (
                    <div className="col-span-2">
                      <span className="text-slate-500 dark:text-neutral-500 block">Expected Timeline</span>
                      <span className="text-slate-900 dark:text-white flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-500 dark:text-neutral-400" />
                        {detailRequest.start_date || "Flexible"} –{" "}
                        {detailRequest.end_date || "Flexible"}
                      </span>
                    </div>
                  )}
                </div>

                {detailRequest.deliverables.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-slate-600 dark:text-neutral-400 font-semibold">Deliverables</span>
                    <ul className="list-disc pl-4 space-y-1 text-slate-800 dark:text-neutral-200">
                      {detailRequest.deliverables.map((d, idx) => (
                        <li key={idx}>{d}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {detailRequest.additional_requirements && (
                  <div className="space-y-1">
                    <span className="text-slate-600 dark:text-neutral-400 font-semibold">
                      Additional Requirements
                    </span>
                    <p className="text-slate-700 dark:text-neutral-300">
                      {detailRequest.additional_requirements}
                    </p>
                  </div>
                )}
              </div>

              <DialogFooter className="flex flex-wrap gap-2 justify-end">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setDetailRequest(null)}
                  className="border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white text-xs cursor-pointer"
                >
                  Close
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    const target = detailRequest;
                    setDetailRequest(null);
                    openResponseConfirm(target, "accept");
                  }}
                  className="bg-emerald-600 hover:bg-emerald-500 !text-white text-xs cursor-pointer"
                >
                  <span className="!text-white">Respond / Accept</span>
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Response Confirmation Dialog (Accept / Negotiate / Decline) */}
      <Dialog
        open={confirmModal.open}
        onOpenChange={(open) =>
          !submittingResponse && setConfirmModal((prev) => ({ ...prev, open }))
        }
      >
        <DialogContent
          data-lenis-prevent
          className="bg-white dark:bg-[#0e0f17] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white max-w-md max-h-[90vh] overflow-y-auto overscroll-contain custom-scrollbar"
        >
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white capitalize">
              Confirm {confirmModal.action} Response
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-600 dark:text-neutral-400">
              {confirmModal.request
                ? `${confirmModal.request.campaign_title} — ${confirmModal.request.business_name}`
                : ""}
            </DialogDescription>
          </DialogHeader>

          {responseError && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-xs text-red-700 dark:text-red-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              <span>{responseError}</span>
            </div>
          )}

          {responseSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{responseSuccess}</span>
            </div>
          )}

          <div className="space-y-3 py-1">
            {confirmModal.action === "negotiate" && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block">
                  Counter Proposed Budget (₹)
                </label>
                <Input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={counterBudget}
                  onKeyDown={(e) => {
                    if (
                      !/^[0-9]$/.test(e.key) &&
                      !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End'].includes(e.key) &&
                      !e.ctrlKey && !e.metaKey
                    ) {
                      e.preventDefault();
                    }
                  }}
                  onChange={(e) => setCounterBudget(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="Enter proposed amount (numbers only)"
                  className="bg-slate-50 dark:bg-[#151724] border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-neutral-500 text-xs"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-neutral-300 block">
                {confirmModal.action === "negotiate"
                  ? "Negotiation Terms *"
                  : "Message / Note to Business (Optional)"}
              </label>
              <textarea
                rows={3}
                value={responseNote}
                onChange={(e) => setResponseNote(e.target.value)}
                placeholder={
                  confirmModal.action === "decline"
                    ? "Share an optional reason for declining..."
                    : "Share your availability, deliverables confirmation, or terms..."
                }
                className="w-full rounded-xl bg-slate-50 dark:bg-[#151724] border border-slate-200 dark:border-white/10 px-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#be32ff]/50"
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={submittingResponse}
              onClick={() => setConfirmModal((prev) => ({ ...prev, open: false }))}
              className="border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white hover:bg-slate-200 dark:hover:bg-white/10 text-xs cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={submittingResponse || Boolean(responseSuccess)}
              onClick={handleSubmitRequestResponse}
              className={`!text-white text-xs border-0 cursor-pointer ${
                confirmModal.action === "decline"
                  ? "bg-red-600 hover:bg-red-500"
                  : "bg-gradient-to-r from-[#be32ff] to-[#ec4899]"
              }`}
            >
              {submittingResponse ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                  Submitting...
                </>
              ) : (
                `Confirm ${confirmModal.action}`
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Influencer-to-Business Send Collaboration Request Modal */}
      <Dialog
        open={Boolean(sendBizTarget)}
        onOpenChange={(open) => !sendingBizReq && !open && setSendBizTarget(null)}
      >
        <DialogContent
          data-lenis-prevent
          className="!bg-white dark:!bg-[#0e0f17] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white max-w-lg max-h-[90vh] overflow-y-auto overscroll-contain custom-scrollbar p-6 rounded-2xl"
        >
          {sendBizTarget && (
            <>
              <DialogHeader className="space-y-1.5 pb-3 border-b border-slate-200 dark:border-white/10">
                <DialogTitle className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#be32ff] to-[#ec4899] flex items-center justify-center shrink-0 shadow-sm">
                    <Send className="w-4 h-4 !text-white" />
                  </span>
                  <span>Send Collaboration Request</span>
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-600 dark:text-neutral-400 flex items-center gap-1.5 pl-10">
                  <span>To</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{sendBizTarget.business_name}</span>
                  <span>•</span>
                  <span className="text-[#be32ff] font-medium">{sendBizTarget.category}</span>
                </DialogDescription>
              </DialogHeader>

              {sendBizError && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-xs text-red-700 dark:text-red-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                  <span>{sendBizError}</span>
                </div>
              )}
              {sendBizSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{sendBizSuccess}</span>
                </div>
              )}

              <div className="space-y-4 py-1 text-xs">
                <div className="space-y-1.5">
                  <label className="font-semibold !text-slate-700 dark:!text-neutral-300 block">
                    Collaboration Title <span className="text-rose-500 dark:text-rose-400">*</span>
                  </label>
                  <Input
                    value={sendTitle}
                    onChange={(e) => setSendTitle(e.target.value)}
                    placeholder="e.g., Festive Product Showcase Reel"
                    className="h-10 rounded-xl bg-slate-50 dark:bg-[#151724] border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-neutral-500 text-xs focus-visible:ring-2 focus-visible:ring-[#be32ff]/25 focus-visible:border-[#be32ff]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-semibold !text-slate-700 dark:!text-neutral-300 block">
                    Introduction &amp; Proposal <span className="text-rose-500 dark:text-rose-400">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={sendMessage}
                    onChange={(e) => setSendMessage(e.target.value)}
                    placeholder="Introduce your audience, creative concept, and why you fit this brand..."
                    className="w-full rounded-xl bg-slate-50 dark:bg-[#151724] border border-slate-200 dark:border-white/10 px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#be32ff]/25 focus:border-[#be32ff] resize-none leading-relaxed"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label className="font-semibold !text-slate-700 dark:!text-neutral-300 block">
                      Collaboration Type
                    </label>
                    <select
                      value={sendCollabType}
                      onChange={(e) => setSendCollabType(e.target.value)}
                      className="w-full h-10 bg-slate-50 dark:bg-[#151724] border border-slate-200 dark:border-white/10 rounded-xl px-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#be32ff]/25 focus:border-[#be32ff] cursor-pointer"
                    >
                      <option value="Paid">Paid</option>
                      <option value="Barter">Barter</option>
                      <option value="Hybrid">Paid + Product</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-semibold !text-slate-700 dark:!text-neutral-300 block">
                      Proposed Budget (₹)
                    </label>
                    <div className="relative">
                      <IndianRupee className="w-3.5 h-3.5 text-slate-500 dark:text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <Input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={sendBudget}
                        onKeyDown={(e) => {
                          if (
                            !/^[0-9]$/.test(e.key) &&
                            !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End'].includes(e.key) &&
                            !e.ctrlKey && !e.metaKey
                          ) {
                            e.preventDefault();
                          }
                        }}
                        onChange={(e) => setSendBudget(e.target.value.replace(/[^0-9]/g, ''))}
                        placeholder="e.g., 10000"
                        className="h-10 pl-8 rounded-xl bg-slate-50 dark:bg-[#151724] border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-neutral-500 text-xs focus-visible:ring-2 focus-visible:ring-[#be32ff]/25 focus-visible:border-[#be32ff]"
                      />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label className="font-semibold !text-slate-700 dark:!text-neutral-300 block">Deliverables</label>
                    <Input
                      value={sendDeliverables}
                      onChange={(e) => setSendDeliverables(e.target.value)}
                      placeholder="1 Instagram Reel, 2 Stories"
                      className="h-10 rounded-xl bg-slate-50 dark:bg-[#151724] border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-neutral-500 text-xs focus-visible:ring-2 focus-visible:ring-[#be32ff]/25 focus-visible:border-[#be32ff]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-semibold !text-slate-700 dark:!text-neutral-300 block">
                      Proposed Timeline
                    </label>
                    <Input
                      value={sendTimeline}
                      onChange={(e) => setSendTimeline(e.target.value)}
                      placeholder="e.g., Next 2 weeks"
                      className="h-10 rounded-xl bg-slate-50 dark:bg-[#151724] border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-neutral-500 text-xs focus-visible:ring-2 focus-visible:ring-[#be32ff]/25 focus-visible:border-[#be32ff]"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="font-semibold !text-slate-700 dark:!text-neutral-300 block">
                    Additional Requirements <span className="text-slate-500 dark:text-neutral-500 font-normal">(Optional)</span>
                  </label>
                  <Input
                    value={sendAdditional}
                    onChange={(e) => setSendAdditional(e.target.value)}
                    placeholder="Any specific notes, deliverables, or brand guidelines..."
                    className="h-10 rounded-xl bg-slate-50 dark:bg-[#151724] border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-neutral-500 text-xs focus-visible:ring-2 focus-visible:ring-[#be32ff]/25 focus-visible:border-[#be32ff]"
                  />
                </div>
              </div>

              <DialogFooter className="pt-4 mt-1 border-t border-slate-200 dark:border-white/10 gap-2 sm:gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={sendingBizReq}
                  onClick={() => setSendBizTarget(null)}
                  className="h-10 px-5 rounded-xl border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 !text-slate-700 dark:!text-white hover:bg-slate-200 dark:hover:bg-white/10 text-xs cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  disabled={sendingBizReq || Boolean(sendBizSuccess)}
                  onClick={async () => {
                    if (!sendTitle.trim() || sendTitle.trim().length < 3) {
                      setSendBizError("Please enter a collaboration title.");
                      return;
                    }
                    if (!sendMessage.trim() || sendMessage.trim().length < 10) {
                      setSendBizError("Please enter a proposal message (at least 10 characters).");
                      return;
                    }
                    const bizId = sendBizTarget.business_id || sendBizTarget.id;
                    const alreadySent = sentRequests.some(
                      (r) =>
                        r.business_id === bizId &&
                        ["pending", "requested", "applied"].includes(r.status.toLowerCase())
                    );
                    if (alreadySent) {
                      setSendBizError("You already have a pending request with this business.");
                      return;
                    }
                    setSendingBizReq(true);
                    setSendBizError(null);
                    try {
                      await influencerService.sendInfluencerCollaborationRequest({
                        business_id: bizId,
                        collaboration_title: sendTitle.trim(),
                        message: sendMessage.trim(),
                        collaboration_type: sendCollabType,
                        proposed_budget: Number(sendBudget || 0),
                        deliverables: sendDeliverables
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                        timeline: sendTimeline.trim() || undefined,
                        additional_requirements: sendAdditional.trim() || undefined,
                      });
                      setSendBizSuccess("Collaboration request sent.");
                      await loadIncomingRequests(true);
                      window.setTimeout(() => {
                        setSendBizTarget(null);
                        setRequestTab("sent");
                      }, 1000);
                    } catch (err: unknown) {
                      const detail = (
                        err as { response?: { data?: { detail?: string } } }
                      )?.response?.data?.detail;
                      setSendBizError(
                        detail ||
                          "Unable to submit collaboration request right now."
                      );
                    } finally {
                      setSendingBizReq(false);
                    }
                  }}
                  className="h-10 px-5 rounded-xl bg-gradient-to-r from-[#be32ff] to-[#ec4899] !text-white text-xs font-semibold border-0 shadow-md shadow-purple-500/20 cursor-pointer"
                >
                  {sendingBizReq ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin !text-white" />
                      <span className="!text-white">Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5 mr-1.5 !text-white" />
                      <span className="!text-white">Send Request</span>
                    </>
                  )}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
