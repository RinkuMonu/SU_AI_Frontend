"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Headphones,
  MessageSquare,
  Send,
  Paperclip,
  CheckCircle2,
  Search,
  AlertCircle,
  Loader2,
  RefreshCw,
  Plus,
  FileText,
  ExternalLink,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useSiteTheme } from "@/components/theme/SiteThemeToggle";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  supportService,
  SupportConversation,
  SupportMessageItem,
  SupportAttachment,
} from "@/services/support.service";
import { parseUtcTimestamp } from "@/services/chat.service";

const SUPPORT_CATEGORIES = [
  "Account & Verification",
  "Collaborations & Requests",
  "Payments & Payouts",
  "Social Connections",
  "AI Content Studio",
  "General Support",
];

const formatSupportTime = (iso?: string) => {
  if (!iso) return "";
  const d = parseUtcTimestamp(iso);
  if (!d || Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function InfluencerSupportPage() {
  const { user } = useAuth();
  const { siteDark } = useSiteTheme();
  const isLight = !siteDark;
  const currentUserId = String(user?.id || (user as { _id?: string } | null)?._id || "");

  const [activeMode, setActiveMode] = useState<"chat" | "contact">("chat");
  const [conversations, setConversations] = useState<SupportConversation[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [activeDetail, setActiveDetail] = useState<SupportConversation | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [sendingMsg, setSendingMsg] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [pendingAttachments, setPendingAttachments] = useState<SupportAttachment[]>([]);
  const [resolving, setResolving] = useState(false);

  // New Query State
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState(SUPPORT_CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [ticketError, setTicketError] = useState<string | null>(null);
  const [ticketSuccess, setTicketSuccess] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadConversations = useCallback(async (isManual = false) => {
    if (isManual) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const res = await supportService.listConversations({ limit: 50 });
      setConversations(res.items);
      setTotalCount(res.total);
      const urlId =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("id")
          : null;
      if (urlId && res.items.some((i) => i.id === urlId)) {
        setSelectedId(urlId);
      } else if (res.items.length > 0) {
        setSelectedId((prev) => prev ?? res.items[0].id);
      }
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data
        ?.detail;
      setError(detail || "Unable to load support conversations from the server.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadConversations(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadConversations]);

  useEffect(() => {
    if (!selectedId) return;
    let cancelled = false;
    const loadDetail = async () => {
      setLoadingDetail(true);
      try {
        const conv = await supportService.getConversation(selectedId);
        if (!cancelled) setActiveDetail(conv);
      } catch {
        if (!cancelled) {
          setActiveDetail(null);
        }
      } finally {
        if (!cancelled) setLoadingDetail(false);
      }
    };
    void loadDetail();
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeDetail?.messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || (!messageText.trim() && pendingAttachments.length === 0) || sendingMsg) {
      return;
    }

    setSendingMsg(true);
    setError(null);
    try {
      const sent = await supportService.sendMessage(selectedId, {
        text: messageText.trim() || undefined,
        attachments: pendingAttachments,
      });
      setMessageText("");
      setPendingAttachments([]);
      setActiveDetail((prev) =>
        prev
          ? {
              ...prev,
              messages: [...(prev.messages || []), sent],
            }
          : prev
      );
      try {
        const refreshed = await supportService.getConversation(selectedId);
        if (refreshed) setActiveDetail(refreshed);
      } catch {}
      void loadConversations(true);
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data
        ?.detail;
      setError(detail || "Failed to send support message.");
    } finally {
      setSendingMsg(false);
    }
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedId) return;
    setUploadingFile(true);
    setError(null);
    try {
      const att = await supportService.uploadAttachment(selectedId, file);
      setPendingAttachments((prev) => [...prev, att]);
    } catch {
      setError("Could not upload attachment.");
    } finally {
      setUploadingFile(false);
      e.target.value = "";
    }
  };

  const handleResolveConversation = async () => {
    if (!selectedId || resolving) return;
    setResolving(true);
    setError(null);
    try {
      await supportService.resolveConversation(selectedId);
      setActiveDetail((prev) => (prev ? { ...prev, status: "resolved" } : prev));
      await loadConversations(true);
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data
        ?.detail;
      setError(detail || "Unable to mark conversation as resolved.");
    } finally {
      setResolving(false);
    }
  };

  const handleCreateQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || subject.trim().length < 3) {
      setTicketError("Please enter a subject (at least 3 characters).");
      return;
    }
    if (!description.trim() || description.trim().length < 5) {
      setTicketError("Please describe your query.");
      return;
    }

    setSubmittingTicket(true);
    setTicketError(null);
    setTicketSuccess(null);
    try {
      const created = await supportService.createConversation({
        subject: subject.trim(),
        related_feature: category,
        message: description.trim(),
      });
      setSubject("");
      setDescription("");
      setTicketSuccess("Support query submitted.");
      await loadConversations(true);
      if (created?.id) {
        setSelectedId(created.id);
        setActiveMode("chat");
      }
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data
        ?.detail;
      setTicketError(detail || "Failed to submit support query.");
    } finally {
      setSubmittingTicket(false);
    }
  };

  const filteredConversations = conversations.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const refVal = String((c as any).ticket_number || c.reference_id || c.id).toLowerCase();
    return (
      c.subject.toLowerCase().includes(q) ||
      refVal.includes(q) ||
      (c.related_feature || "").toLowerCase().includes(q)
    );
  });

  const messagesList: SupportMessageItem[] = activeDetail?.messages || [];
  const isResolved = String(activeDetail?.status || "").toLowerCase() === "resolved";

  return (
    <div className="space-y-6 pb-10 max-w-7xl mx-auto w-full min-w-0 animate-in fade-in duration-300">
      {/* Support Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#fc9a5d] via-[#f0449b] to-[#be32ff] flex items-center justify-center shadow-lg shadow-purple-500/25 shrink-0">
                <Headphones className="w-4 h-4" style={{ color: "#ffffff" }} />
              </div>
              Support &amp; Help Center
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[11px] font-medium text-emerald-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Support Team Online
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1.5">
            Direct support conversations, query tracking, and creator assistance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={loading || refreshing}
            onClick={() => void loadConversations(true)}
            className="border-white/10 bg-white/5 hover:bg-white/10 text-white text-xs h-9"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 mr-1.5 ${loading || refreshing ? "animate-spin text-[#be32ff]" : ""}`}
            />
            {loading || refreshing ? "Refreshing..." : "Refresh"}
          </Button>
          <Button
            type="button"
            size="sm"
            variant={activeMode === "chat" ? "default" : "outline"}
            onClick={() => setActiveMode("chat")}
            className={`text-xs h-9 transition-all active:scale-95 ${
              activeMode === "chat"
                ? "border-0 bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] text-white shadow-md shadow-purple-500/20"
                : isLight
                  ? "bg-none bg-slate-100 !text-slate-800 hover:!text-slate-900 hover:bg-slate-200 border border-slate-300"
                  : "bg-none bg-white/5 text-neutral-300 hover:text-white hover:bg-white/10 border border-white/10"
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 mr-1.5" />
            My Conversations ({totalCount})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={activeMode === "contact" ? "default" : "outline"}
            onClick={() => {
              setTicketError(null);
              setTicketSuccess(null);
              setActiveMode("contact");
            }}
            className={`text-xs h-9 transition-all active:scale-95 ${
              activeMode === "contact"
                ? "border-0 bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] text-white shadow-md shadow-purple-500/20"
                : isLight
                  ? "bg-none bg-slate-100 !text-slate-800 hover:!text-slate-900 hover:bg-slate-200 border border-slate-300"
                  : "bg-none bg-white/5 text-neutral-300 hover:text-white hover:bg-white/10 border border-white/10"
            }`}
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            Contact Support
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {activeMode === "contact" ? (
        <Card className="bg-[#0e0f17] border-white/10 rounded-2xl max-w-2xl mx-auto shadow-2xl animate-in fade-in duration-200">
          <CardHeader className="border-b border-white/5 pb-4">
            <CardTitle className="text-base font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#f0449b]" />
              Submit a New Support Query
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-5">
            {ticketError && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{ticketError}</span>
              </div>
            )}
            {ticketSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{ticketSuccess}</span>
              </div>
            )}
            <form onSubmit={handleCreateQuery} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">
                  Subject *
                </label>
                <Input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief summary of your issue..."
                  className="bg-[#151724] border-white/10 text-white text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-[#151724] border border-white/10 rounded-md px-3 py-2 text-xs text-white focus:outline-none focus:border-[#be32ff]"
                >
                  {SUPPORT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">
                  Description *
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide details so our support team can assist you..."
                  className="w-full rounded-xl bg-[#151724] border border-white/10 px-3 py-2 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#be32ff]/50"
                />
              </div>
              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveMode("chat")}
                  className="w-full sm:w-auto border-white/10 bg-white/5 hover:bg-white/10 text-white text-xs"
                >
                  Back to Conversations
                </Button>
                <Button
                  type="submit"
                  disabled={submittingTicket}
                  className="w-full sm:w-auto bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] text-white text-xs border-0 shadow-md shadow-purple-500/20 hover:opacity-95"
                >
                  {submittingTicket ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5 mr-1.5" />
                      Submit Query
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-white/10 bg-[#0e0f17] overflow-hidden h-[calc(100dvh-14rem)] min-h-[460px] max-h-[760px]">
          {/* Conversations List */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col min-h-0 h-full max-h-56 lg:max-h-none overflow-hidden">
            <div className="p-3 border-b border-white/10 shrink-0">
              <div className="relative">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search subject or reference ID..."
                  className="pl-9 bg-[#151724] border-white/10 text-white text-xs h-9"
                />
              </div>
            </div>

            <div data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain divide-y divide-white/5 custom-scrollbar">
              {loading ? (
                <div className="p-6 text-center text-xs text-neutral-400 flex flex-col items-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin text-[#be32ff]" />
                  Loading support history...
                </div>
              ) : filteredConversations.length === 0 ? (
                <div className="p-8 text-center space-y-2">
                  <Headphones className="w-8 h-8 text-neutral-500 mx-auto" />
                  <p className="text-xs font-semibold text-white">No support queries yet</p>
                  <p className="text-[11px] text-neutral-400">
                    Click Contact Support to create a new support conversation.
                  </p>
                </div>
              ) : (
                filteredConversations.map((conv) => {
                  const selected = conv.id === selectedId;
                  return (
                    <button
                      key={conv.id}
                      type="button"
                      onClick={() => setSelectedId(conv.id)}
                      className={`w-full text-left p-3.5 space-y-1 transition-colors ${
                        selected
                          ? "bg-[#be32ff]/15 border-l-2 border-[#be32ff]"
                          : "hover:bg-white/[0.03]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono text-purple-700 dark:text-[#d877ff]">
                          {(conv as any).ticket_number || conv.reference_id || conv.id.slice(-8).toUpperCase()}
                        </span>
                        <Badge className="text-[10px] capitalize bg-white/5 border-white/10 text-neutral-200">
                          {conv.status}
                        </Badge>
                      </div>
                      <p className="text-xs font-bold text-white line-clamp-1">
                        {conv.subject}
                      </p>
                      {conv.last_message && (
                        <p className="text-[11px] text-neutral-400 line-clamp-1">
                          {conv.last_message}
                        </p>
                      )}
                      <span className="text-[10px] text-neutral-500 block">
                        {formatSupportTime(conv.updated_at || conv.created_at)}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Chat Window */}
          <div className="lg:col-span-8 flex flex-col min-h-0 h-full overflow-hidden">
            {!activeDetail ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 text-center space-y-5 relative overflow-hidden">
                <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#be32ff]/10 blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-[#fc9a5d]/10 blur-3xl pointer-events-none" />

                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#fc9a5d]/20 via-[#f0449b]/20 to-[#be32ff]/20 border border-purple-500/30 flex items-center justify-center shadow-lg shadow-purple-500/10 relative z-10">
                  <MessageSquare className="w-7 h-7 text-[#be32ff]" />
                </div>

                <div className="space-y-1.5 max-w-md relative z-10">
                  <h3 className="text-base sm:text-lg font-bold text-white">Select a Support Conversation</h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Choose an existing ticket on the left to view replies, or start a new support query with our creator assistance team.
                  </p>
                </div>

                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setTicketError(null);
                    setTicketSuccess(null);
                    setActiveMode("contact");
                  }}
                  className="bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] text-white text-xs h-9 px-5 border-0 shadow-md shadow-purple-500/20 hover:opacity-95 transition-all active:scale-95 relative z-10"
                >
                  <Plus className="w-3.5 h-3.5 mr-1.5 text-white" />
                  Start New Support Query
                </Button>

                {/* Quick Topic Shortcuts */}
                <div className="pt-2 space-y-2 max-w-md w-full relative z-10">
                  <p className="text-[11px] text-neutral-500 font-medium uppercase tracking-wider">
                    Quick Topics
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    {SUPPORT_CATEGORIES.slice(0, 4).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setCategory(cat);
                          setTicketError(null);
                          setTicketSuccess(null);
                          setActiveMode("contact");
                        }}
                        className="px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/10 border border-white/10 hover:border-purple-500/40 text-[11px] text-neutral-300 hover:text-white transition-all cursor-pointer"
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="px-4 py-3 border-b border-white/10 bg-[#131522] flex flex-wrap items-center justify-between gap-3 shrink-0">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-bold text-white">
                        {activeDetail.subject}
                      </h2>
                      <Badge className="text-[10px] capitalize bg-white/5 border-white/10 text-neutral-200">
                        {activeDetail.status}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-neutral-400">
                      Ref: {(activeDetail as any).ticket_number || activeDetail.reference_id || activeDetail.id.slice(-8).toUpperCase()}
                      {activeDetail.assigned_agent?.name
                        ? ` • Agent: ${activeDetail.assigned_agent.name}${
                            activeDetail.assigned_agent.role
                              ? ` (${activeDetail.assigned_agent.role})`
                              : ""
                          }`
                        : ""}
                    </p>
                  </div>

                  {!isResolved && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={resolving}
                      onClick={handleResolveConversation}
                      className="border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 text-xs h-8"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                      {resolving ? "Resolving..." : "Mark Resolved"}
                    </Button>
                  )}
                </div>

                <div data-lenis-prevent className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-3 custom-scrollbar">
                  {loadingDetail ? (
                    <div className="flex items-center justify-center py-10 text-xs text-neutral-400 gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-[#be32ff]" />
                      Loading messages...
                    </div>
                  ) : messagesList.length === 0 ? (
                    <div className="text-center py-10 text-xs text-neutral-400">
                      No messages in this conversation yet.
                    </div>
                  ) : (
                    messagesList.map((msg) => {
                      const isSelf =
                        msg.sender_id === currentUserId ||
                        msg.sender_role === "influencer";
                      return (
                        <div
                          key={msg.id}
                          className={`flex ${isSelf ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-xs space-y-1 ${
                              isSelf
                                ? "chat-bubble-outgoing bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-white"
                                : "bg-[#171928] border border-white/10 text-neutral-100"
                            }`}
                          >
                            {!isSelf && msg.sender_name && (
                              <div className="text-[10px] font-semibold text-purple-700 dark:text-[#d877ff]">
                                {msg.sender_name}
                                {msg.sender_designation ? ` • ${msg.sender_designation}` : ""}
                              </div>
                            )}
                            {msg.text && (
                              <p className="whitespace-pre-wrap break-words leading-relaxed">
                                {msg.text}
                              </p>
                            )}
                            {msg.attachments && msg.attachments.length > 0 && (
                              <div className="space-y-1 pt-1">
                                {msg.attachments.map((att, idx) => (
                                  <a
                                    key={idx}
                                    href={att.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 text-[11px] underline opacity-90"
                                  >
                                    <FileText className="w-3 h-3" />
                                    {att.filename || "Attachment"}
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                ))}
                              </div>
                            )}
                            <div
                              className={`text-[10px] ${
                                isSelf ? "text-white/75 text-right" : "text-neutral-500"
                              }`}
                            >
                              {formatSupportTime(msg.created_at)}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {!isResolved && (
                  <form
                    onSubmit={handleSendMessage}
                    className="p-3 border-t border-white/10 bg-[#131522] space-y-2 shrink-0"
                  >
                    {pendingAttachments.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {pendingAttachments.map((att, idx) => (
                          <Badge
                            key={idx}
                            className="bg-white/10 text-white border-white/10 text-[10px]"
                          >
                            {att.filename || "Attachment"}
                          </Badge>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        onChange={handleUploadFile}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        disabled={uploadingFile}
                        onClick={() => fileInputRef.current?.click()}
                        className="border-white/10 bg-white/5 text-neutral-300 hover:text-white h-10 w-10 shrink-0"
                        title="Attach file"
                      >
                        {uploadingFile ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Paperclip className="w-4 h-4" />
                        )}
                      </Button>
                      <Input
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        placeholder="Type your message to support..."
                        disabled={sendingMsg}
                        className="bg-[#181b2c] border-white/10 text-white text-xs h-10"
                      />
                      <Button
                        type="submit"
                        disabled={
                          sendingMsg ||
                          (!messageText.trim() && pendingAttachments.length === 0)
                        }
                        className="bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-white h-10 px-4 border-0"
                      >
                        {sendingMsg ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

