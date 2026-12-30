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
  FileText,
  Download,
  PenTool,
  ShieldCheck,
  Check,
  X,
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
import marketplaceService, { AgreementDocument } from "@/services/marketplace.service";
import { chatService } from "@/services/chat.service";
import { useAuth } from "@/components/auth/AuthProvider";

interface CollaborationRecord {
  id: string;
  hiring_request_id?: string;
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
  agreement_number?: string;
  agreement_status?: string;
  hirer_signed?: boolean;
  influencer_signed?: boolean;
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
  const { user } = useAuth();
  const [collaborations, setCollaborations] = useState<CollaborationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCollab, setSelectedCollab] = useState<CollaborationRecord | null>(null);
  const [openingChatId, setOpeningChatId] = useState<string | null>(null);

  // Agreement modal state
  const [agreementCollab, setAgreementCollab] = useState<CollaborationRecord | null>(null);
  const [agreementDoc, setAgreementDoc] = useState<AgreementDocument | null>(null);
  const [agreementLoading, setAgreementLoading] = useState(false);
  const [agreementError, setAgreementError] = useState<string | null>(null);
  const [signerName, setSignerName] = useState("");
  const [declarationAccepted, setDeclarationAccepted] = useState(false);
  const [isSigningAgreement, setIsSigningAgreement] = useState(false);
  const [isGeneratingAgreement, setIsGeneratingAgreement] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  const loadCollaborations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await influencerService.getMyCollaborations();
      const rawList: Array<Record<string, unknown>> = Array.isArray(res?.data) ? res.data : [];
      const normalized: CollaborationRecord[] = rawList.map((c) => {
        const biz = (c.business as Record<string, unknown> | undefined) || {};
        return {
          id: String(c.id || c.hiring_request_id || c.collaboration_id || c._id || ""),
          hiring_request_id: c.hiring_request_id ? String(c.hiring_request_id) : undefined,
          collaboration_id: c.collaboration_id ? String(c.collaboration_id) : undefined,
          campaign_id: c.campaign_id ? String(c.campaign_id) : undefined,
          business_id: c.business_id ? String(c.business_id) : undefined,
          business_user_id: c.business_user_id ? String(c.business_user_id) : undefined,
          business_name: String(c.business_name || biz.name || biz.business_name || "Business Partner"),
          business_category: (c.business_category || biz.category) as string | undefined,
          business_location: (c.business_location || biz.location) as string | undefined,
          business_logo: (c.business_logo || biz.logo || biz.logo_url) as string | undefined,
          campaign_title: String(c.campaign_title || c.campaign_name || "Business Collaboration"),
          agreed_price: Number(c.agreed_price ?? c.proposed_compensation ?? c.budget ?? 0),
          budget_display: c.budget_display as string | undefined,
          deliverables: Array.isArray(c.deliverables) ? (c.deliverables as string[]) : [],
          status: String(c.canonical_status || c.status || "PENDING"),
          canonical_status: c.canonical_status as string | undefined,
          agreement_number: c.agreement_number ? String(c.agreement_number) : undefined,
          agreement_status: c.agreement_status ? String(c.agreement_status) : undefined,
          hirer_signed: Boolean(c.hirer_signed),
          influencer_signed: Boolean(c.influencer_signed),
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

  const openAgreement = async (col: CollaborationRecord) => {
    const reqId = col.hiring_request_id || col.id;
    setAgreementCollab(col);
    setAgreementDoc(null);
    setAgreementError(null);
    setAgreementLoading(true);
    setDeclarationAccepted(false);
    setSignerName(
      (user as { fullName?: string; name?: string } | null)?.fullName ||
        (user as { name?: string } | null)?.name ||
        ""
    );
    try {
      let res = await marketplaceService.getAgreement(reqId);
      if (res.notFound) {
        const gen = await marketplaceService.makeAgreement(reqId);
        if (gen.agreement) {
          setAgreementDoc(gen.agreement);
          void loadCollaborations();
          return;
        }
        res = await marketplaceService.getAgreement(reqId);
      }
      if (res.success && res.data) {
        setAgreementDoc(res.data);
      } else {
        setAgreementError(res.detail || "Agreement could not be loaded for this collaboration.");
      }
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setAgreementError(detail || "Failed to load agreement.");
    } finally {
      setAgreementLoading(false);
    }
  };

  const handleGenerateAgreement = async () => {
    if (!agreementCollab) return;
    const reqId = agreementCollab.hiring_request_id || agreementCollab.id;
    try {
      setIsGeneratingAgreement(true);
      setAgreementError(null);
      const res = await marketplaceService.makeAgreement(reqId);
      if (res.agreement) {
        setAgreementDoc(res.agreement);
        await loadCollaborations();
      } else {
        const fresh = await marketplaceService.getAgreement(reqId);
        if (fresh.success && fresh.data) {
          setAgreementDoc(fresh.data);
          await loadCollaborations();
        } else {
          setAgreementError(fresh.detail || "Unable to generate agreement yet.");
        }
      }
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setAgreementError(detail || "Failed to generate agreement.");
    } finally {
      setIsGeneratingAgreement(false);
    }
  };

  const handleSignAgreement = async () => {
    if (!agreementCollab || !signerName.trim() || !declarationAccepted) return;
    const reqId = agreementCollab.hiring_request_id || agreementCollab.id;
    try {
      setIsSigningAgreement(true);
      const res = await marketplaceService.signAgreement(reqId, {
        signer_name: signerName.trim(),
        declaration_accepted: true,
        signer_title: "Content Creator / Influencer",
      });
      if (res.success && res.agreement) {
        setAgreementDoc(res.agreement);
      }
      await loadCollaborations();
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setAgreementError(detail || "Failed to sign agreement.");
    } finally {
      setIsSigningAgreement(false);
    }
  };

  const handleDownloadAgreementPdf = async () => {
    if (!agreementCollab) return;
    const reqId = agreementCollab.hiring_request_id || agreementCollab.id;
    try {
      setIsDownloadingPdf(true);
      const blob = await marketplaceService.downloadAgreementPdf(reqId);
      const url = window.URL.createObjectURL(new Blob([blob], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Agreement_${agreementDoc?.agreement_number || reqId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setAgreementError(detail || "Failed to download PDF.");
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Handshake className="w-7 h-7 text-[#ec4899]" />
            My Collaborations
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Shared real-time collaboration records synced with business partners.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={() => void loadCollaborations()}
            className="h-9 px-3.5 rounded-xl border-white/15 bg-white/5 text-xs text-white"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin text-[#be32ff]" : ""}`} />
            {loading ? "Refreshing..." : "Refresh"}
          </Button>
          <Link href="/influencer/opportunities">
            <Button
              size="sm"
              className="h-9 px-4 rounded-xl bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-white text-xs border-0"
            >
              <Briefcase className="w-3.5 h-3.5 mr-1.5" /> Browse Opportunities
            </Button>
          </Link>
          <Link href="/influencer">
            <Button
              variant="outline"
              size="sm"
              className="h-9 px-4 rounded-xl border-white/15 bg-white/5 text-xs text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Dashboard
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
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                statusFilter === st
                  ? "bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-white border-transparent"
                  : "bg-white/5 text-neutral-300 border-white/10 hover:bg-white/10"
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

                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedCollab(col)}
                    className="border-white/10 bg-white/5 text-white text-xs h-8 px-3"
                  >
                    <Eye className="w-3.5 h-3.5 mr-1.5" /> Details
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void openAgreement(col)}
                    className="border-[#be32ff]/40 bg-[#be32ff]/10 hover:bg-[#be32ff]/20 text-purple-200 text-xs h-8 px-3"
                  >
                    <FileText className="w-3.5 h-3.5 mr-1.5 text-[#be32ff]" />
                    {col.influencer_signed ? "View Agreement" : "Agreement & Sign"}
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
        <DialogContent data-lenis-prevent className="bg-[#0e0f17] border border-white/10 text-white max-w-lg max-h-[90vh] overflow-y-auto overscroll-contain custom-scrollbar">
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
                  className="border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white text-xs cursor-pointer"
                >
                  Close
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const target = selectedCollab;
                    setSelectedCollab(null);
                    void openAgreement(target);
                  }}
                  className="border-purple-300 dark:border-[#be32ff]/40 bg-purple-50 dark:bg-[#be32ff]/15 !text-purple-700 dark:!text-purple-200 hover:bg-purple-100 dark:hover:bg-[#be32ff]/25 text-xs cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 mr-1.5 !text-[#be32ff]" />
                  <span className="!text-purple-700 dark:!text-purple-200">View / Sign Agreement</span>
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    const target = selectedCollab;
                    setSelectedCollab(null);
                    void handleOpenChat(target);
                  }}
                  className="bg-gradient-to-r from-[#be32ff] to-[#ec4899] !text-white text-xs border-0 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5 mr-1.5 !text-white" />
                  <span className="!text-white">Open Chat</span>
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Bilateral Influencer Marketing Agreement Modal */}
      <Dialog
        open={Boolean(agreementCollab)}
        onOpenChange={(open) => {
          if (!open) setAgreementCollab(null);
        }}
      >
        <DialogContent data-lenis-prevent className="bg-white dark:bg-[#0e0f17] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white sm:max-w-2xl max-h-[88vh] flex flex-col p-0 overflow-hidden">
          <DialogHeader className="p-5 border-b border-slate-200 dark:border-white/10 shrink-0">
            <div className="flex items-center justify-between gap-2 pr-6">
              <div>
                <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#be32ff]" />
                  Bilateral Influencer Marketing Agreement
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-600 dark:text-neutral-400 mt-0.5">
                  {agreementCollab?.campaign_title} • Partner: {agreementCollab?.business_name}
                </DialogDescription>
              </div>
              {agreementDoc && (
                <Button
                  size="sm"
                  onClick={() => void handleDownloadAgreementPdf()}
                  disabled={isDownloadingPdf}
                  className="border-purple-300 dark:border-[#be32ff]/40 bg-purple-50 dark:bg-[#be32ff]/15 !text-purple-700 dark:!text-purple-200 hover:bg-purple-100 dark:hover:bg-[#be32ff]/25 text-xs h-8 px-3 shrink-0 cursor-pointer"
                >
                  {isDownloadingPdf ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                  ) : (
                    <Download className="w-3.5 h-3.5 mr-1.5" />
                  )}
                  Download PDF
                </Button>
              )}
            </div>
          </DialogHeader>

          <div data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain p-5 space-y-4 custom-scrollbar text-xs">
            {agreementLoading ? (
              <div className="py-16 flex flex-col items-center justify-center gap-2 text-neutral-400">
                <Loader2 className="w-7 h-7 animate-spin text-[#be32ff]" />
                <span>Loading influencer agreement...</span>
              </div>
            ) : agreementDoc ? (
              <>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] text-slate-500 dark:text-neutral-400 block">Agreement Number</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">{agreementDoc.agreement_number}</span>
                  </div>
                  <Badge className="bg-purple-100 dark:bg-[#be32ff]/20 !text-purple-700 dark:!text-purple-200 border-purple-300 dark:border-[#be32ff]/30 uppercase text-[10px]">
                    {(agreementDoc.status || "ready_for_signature").replace(/_/g, " ")}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 space-y-1">
                    <span className="text-[10px] uppercase text-slate-500 dark:text-neutral-400 font-bold">Party A: Brand / Hirer</span>
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {agreementDoc.hirer_party?.legal_name || agreementCollab?.business_name}
                    </div>
                    <div className="text-slate-600 dark:text-neutral-400">{agreementDoc.hirer_party?.business_name}</div>
                    <div className="pt-1">
                      {agreementDoc.signatures?.hirer?.signed ? (
                        <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Signed ({agreementDoc.signatures.hirer.signer_name})
                        </span>
                      ) : (
                        <span className="text-amber-600 dark:text-amber-300 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> Pending Brand Signature
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 space-y-1">
                    <span className="text-[10px] uppercase text-slate-500 dark:text-neutral-400 font-bold">Party B: Creator / Influencer</span>
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {agreementDoc.influencer_party?.legal_name || "Creator"}
                    </div>
                    <div className="text-[#ea580c] dark:text-[#fc9a5d]">{agreementDoc.influencer_party?.username}</div>
                    <div className="pt-1">
                      {agreementDoc.signatures?.influencer?.signed ? (
                        <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Signed ({agreementDoc.signatures.influencer.signer_name})
                        </span>
                      ) : (
                        <span className="text-amber-600 dark:text-amber-300 flex items-center gap-1">
                          <PenTool className="w-3.5 h-3.5" /> Ready for Your Signature
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600 dark:text-neutral-400">Agreed Compensation</span>
                    <span className="font-bold text-[#ea580c] dark:text-[#fc9a5d] text-sm">
                      ₹{Number(agreementDoc.financial_terms?.agreed_compensation ?? agreementCollab?.agreed_price ?? 0).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(agreementDoc.campaign_details?.deliverables || agreementCollab?.deliverables || []).map((d, idx) => (
                      <span key={idx} className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 px-2 py-0.5 rounded text-slate-800 dark:text-neutral-200">
                        <Check className="w-3 h-3 inline mr-1 text-emerald-500 dark:text-emerald-400" />
                        {d}
                      </span>
                    ))}
                  </div>
                </div>

                <div data-lenis-prevent className="p-3 rounded-xl !bg-slate-50 dark:!bg-[#08090d] border border-slate-200 dark:border-white/10 max-h-48 overflow-y-auto overscroll-contain space-y-2 custom-scrollbar">
                  <span className="text-[11px] font-bold text-slate-600 dark:text-neutral-400 uppercase block">Enforceable Legal Clauses</span>
                  {agreementDoc.legal_clauses?.map((c, idx) => (
                    <div key={idx} className="space-y-0.5">
                      <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#be32ff] shrink-0" />
                        <span>{c.clause_title}</span>
                      </div>
                      <p className="text-slate-600 dark:text-neutral-400 pl-5 leading-relaxed">{c.clause_text}</p>
                    </div>
                  ))}
                </div>

                {!agreementDoc.signatures?.influencer?.signed && agreementDoc.status !== "declined" && (
                  <div className="p-4 rounded-xl bg-purple-50 dark:bg-[#be32ff]/10 border border-purple-200 dark:border-[#be32ff]/30 space-y-3">
                    <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <PenTool className="w-4 h-4 text-[#be32ff]" /> Execute Electronic Signature
                    </div>
                    <Input
                      value={signerName}
                      onChange={(e) => setSignerName(e.target.value)}
                      placeholder="Type your full legal name..."
                      className="bg-white dark:bg-white/5 border-slate-200 dark:border-white/15 text-slate-900 dark:text-white text-xs h-9"
                    />
                    <label className="flex items-start gap-2 text-[11px] text-slate-700 dark:text-neutral-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={declarationAccepted}
                        onChange={(e) => setDeclarationAccepted(e.target.checked)}
                        className="mt-0.5"
                      />
                      <span>
                        I confirm that I have read and accept the deliverables, compensation, and legal terms of this agreement.
                      </span>
                    </label>
                  </div>
                )}
              </>
            ) : (
              <div className="py-10 text-center space-y-3 text-neutral-400">
                <AlertCircle className="w-9 h-9 text-amber-400 mx-auto" />
                <p>{agreementError || "No agreement generated yet for this collaboration."}</p>
                <Button
                  size="sm"
                  disabled={isGeneratingAgreement}
                  onClick={() => void handleGenerateAgreement()}
                  className="bg-[#be32ff] hover:bg-[#be32ff]/90 text-white text-xs"
                >
                  {isGeneratingAgreement ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <FileText className="w-3.5 h-3.5 mr-1.5" />}
                  Generate Agreement
                </Button>
              </div>
            )}
          </div>

          <DialogFooter className="p-4 border-t border-slate-200 dark:border-white/10 !bg-slate-50 dark:!bg-[#08090d] shrink-0 gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setAgreementCollab(null)}
              className="border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 text-slate-700 dark:text-neutral-300 hover:text-slate-900 dark:hover:text-white text-xs cursor-pointer"
            >
              Close
            </Button>
            {agreementDoc && !agreementDoc.signatures?.influencer?.signed && agreementDoc.status !== "declined" && (
              <Button
                size="sm"
                disabled={isSigningAgreement || !signerName.trim() || !declarationAccepted}
                onClick={() => void handleSignAgreement()}
                className="bg-gradient-to-r from-emerald-500 to-teal-500 !text-white font-bold text-xs cursor-pointer"
              >
                {isSigningAgreement ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5 !text-white" /> : <ShieldCheck className="w-3.5 h-3.5 mr-1.5 !text-white" />}
                Accept &amp; Sign Agreement
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
