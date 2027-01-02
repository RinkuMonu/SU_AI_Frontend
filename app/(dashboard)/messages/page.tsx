"use client";

import React, { useState, useEffect, useRef, Suspense, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Send,
  Search,
  MessageSquare,
  ShieldCheck,
  Loader2,
  AlertCircle,
  Users,
  CheckCheck,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  chatService,
  ChatConversation,
  ChatMessageItem,
} from "@/services/chat.service";

const resolveAvatar = (url?: string | null) => {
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

function BusinessMessagesContent() {
  const searchParams = useSearchParams();
  const requestedConvId = searchParams.get("conversationId");
  const { user } = useAuth();
  const currentUserId = String(user?.id || (user as { _id?: string } | null)?._id || "");

  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [convError, setConvError] = useState<string | null>(null);
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [msgError, setMsgError] = useState<string | null>(null);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadConversations = useCallback(async () => {
    setLoadingConvs(true);
    setConvError(null);
    try {
      const list = await chatService.getConversations(currentUserId);
      setConversations(list);
      if (requestedConvId && list.some((c) => c.id === requestedConvId)) {
        setSelectedConvId(requestedConvId);
      } else if (!selectedConvId && list.length > 0) {
        setSelectedConvId(list[0].id);
      }
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data
        ?.detail;
      setConvError(detail || "Could not load conversations from the server.");
    } finally {
      setLoadingConvs(false);
    }
  }, [currentUserId, requestedConvId, selectedConvId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadConversations();
    }, 0);
    const listPoll = window.setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      chatService.getConversations(currentUserId).then((list) => {
        setConversations(list);
      }).catch(() => {});
    }, 4000);
    const handleFocusRefresh = () => {
      if (typeof document !== "undefined" && document.hidden) return;
      chatService.getConversations(currentUserId).then((list) => {
        setConversations(list);
      }).catch(() => {});
    };
    if (typeof window !== "undefined") {
      window.addEventListener("focus", handleFocusRefresh);
      document.addEventListener("visibilitychange", handleFocusRefresh);
    }
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(listPoll);
      if (typeof window !== "undefined") {
        window.removeEventListener("focus", handleFocusRefresh);
        document.removeEventListener("visibilitychange", handleFocusRefresh);
      }
    };
  }, [loadConversations, currentUserId]);

  const activeConversation = conversations.find((c) => c.id === selectedConvId) || null;
  const participantNameMapRef = useRef<Record<string, string>>({});

  useEffect(() => {
    const map: Record<string, string> = {};
    if (activeConversation?.other_participant) {
      map[activeConversation.other_participant.user_id] = activeConversation.other_participant.name;
    }
    if (currentUserId) {
      map[currentUserId] = user?.name || user?.fullName || "You";
    }
    participantNameMapRef.current = map;
  }, [activeConversation?.other_participant, currentUserId, user?.name, user?.fullName]);

  useEffect(() => {
    if (!selectedConvId) {
      return;
    }

    let cancelled = false;
    let ws: WebSocket | null = null;

    const loadThread = async (silent = false) => {
      if (!silent) {
        setLoadingMsgs(true);
        setMsgError(null);
      }
      try {
        const loaded = await chatService.getMessages(
          selectedConvId,
          currentUserId,
          50,
          undefined,
          participantNameMapRef.current
        );
        if (cancelled) return;
        setMessages(loaded);
        await chatService.markConversationAsRead(selectedConvId).catch(() => {});
        setConversations((prev) =>
          prev.map((c) => (c.id === selectedConvId ? { ...c, unread_count: 0 } : c))
        );
      } catch (err: unknown) {
        if (cancelled || silent) return;
        const status = (err as { response?: { status?: number } })?.response?.status;
        if (status === 403) {
          setMsgError("You are not authorized to view this conversation.");
        } else {
          setMsgError("Unable to load messages for this conversation.");
        }
        setMessages([]);
      } finally {
        if (!cancelled && !silent) setLoadingMsgs(false);
      }
    };

    void loadThread(false);

    const token = chatService.getAuthTokenForWs();
    if (token && typeof WebSocket !== "undefined") {
      try {
        ws = new WebSocket(chatService.getConversationWebSocketUrl(selectedConvId, token));
        ws.onmessage = (ev) => {
          try {
            const payload = JSON.parse(ev.data || "{}");
            if (payload?.event === "new_message" && payload?.message && !cancelled) {
              const incoming = chatService.mapWebSocketMessage(
                payload.message,
                participantNameMapRef.current
              );
              setMessages((prev) =>
                prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
              );
              setConversations((prev) =>
                prev.map((c) =>
                  c.id === selectedConvId
                    ? {
                        ...c,
                        last_message: incoming.text || "Attachment",
                        last_message_at: incoming.created_at,
                        unread_count: 0,
                      }
                    : c
                )
              );
              if (incoming.sender_id !== currentUserId) {
                void chatService.markConversationAsRead(selectedConvId).catch(() => {});
              }
            }
          } catch {
            // ignore malformed ws payload
          }
        };
      } catch {
        ws = null;
      }
    }

    const poll = window.setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      void loadThread(true);
    }, 2000);

    const handleActiveRefresh = () => {
      if (typeof document === "undefined" || !document.hidden) {
        void loadThread(true);
      }
    };
    if (typeof window !== "undefined") {
      window.addEventListener("focus", handleActiveRefresh);
      document.addEventListener("visibilitychange", handleActiveRefresh);
    }

    return () => {
      cancelled = true;
      window.clearInterval(poll);
      ws?.close();
      if (typeof window !== "undefined") {
        window.removeEventListener("focus", handleActiveRefresh);
        document.removeEventListener("visibilitychange", handleActiveRefresh);
      }
    };
  }, [selectedConvId, currentUserId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConvId || !inputText.trim() || sending) return;

    const text = inputText.trim();
    setSending(true);
    setMsgError(null);
    try {
      const sent = await chatService.sendMessage(
        selectedConvId,
        text,
        user?.name || "Business",
        currentUserId
      );
      setMessages((prev) => (prev.some((m) => m.id === sent.id) ? prev : [...prev, sent]));
      setInputText("");
      setConversations((prev) =>
        prev.map((c) =>
          c.id === selectedConvId
            ? {
                ...c,
                last_message: sent.text,
                last_message_at: sent.created_at,
              }
            : c
        )
      );
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data
        ?.detail;
      setMsgError(detail || "Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  const filteredConversations = conversations.filter((conv) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      conv.business_name.toLowerCase().includes(q) ||
      (conv.other_participant?.username || "").toLowerCase().includes(q) ||
      (conv.last_message || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-[calc(100vh-8rem)] md:h-[calc(100vh-8rem)] flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-[#be32ff]" />
            Creator Messages
          </h1>
          <p className="text-xs text-slate-400">
            Authorized real-time conversations with creators from your marketplace collaborations.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadConversations()}
            disabled={loadingConvs}
            className="border-white/10 bg-white/5 text-slate-200 hover:text-white text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loadingConvs ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Link href="/influencers">
            <Button
              size="sm"
              className="bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-white border-0 text-xs"
            >
              <Users className="w-3.5 h-3.5 mr-1.5" />
              Discover Creators
            </Button>
          </Link>
        </div>
      </div>

      {convError && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{convError}</span>
        </div>
      )}

      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 rounded-2xl border border-white/10 bg-[#0e101c] overflow-hidden shadow-xl">
        {/* Conversation List */}
        <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-white/10 flex flex-col min-h-0 max-h-64 md:max-h-none">
          <div className="p-3 border-b border-white/10">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search creators or messages..."
                className="pl-9 bg-[#151828] border-white/10 text-white text-xs h-9"
              />
            </div>
          </div>

          <div
            data-lenis-prevent
            className="flex-1 overflow-y-auto overscroll-contain divide-y divide-white/5 custom-scrollbar"
          >
            {loadingConvs ? (
              <div className="p-6 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-[#be32ff]" />
                Loading conversations...
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <MessageSquare className="w-8 h-8 text-slate-500 mx-auto" />
                <p className="text-xs font-semibold text-white">No conversations yet</p>
                <p className="text-[11px] text-slate-400">
                  Start a conversation from any creator profile or collaboration request in the Influencer Marketplace.
                </p>
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const avatar = resolveAvatar(conv.business_logo);
                const selected = conv.id === selectedConvId;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => setSelectedConvId(conv.id)}
                    className={`w-full text-left p-3.5 flex items-start gap-3 transition-colors ${
                      selected
                        ? "bg-[#be32ff]/15 border-l-2 border-[#be32ff]"
                        : "hover:bg-white/[0.03]"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-[#1a1e33] border border-white/10 overflow-hidden flex items-center justify-center shrink-0 relative">
                      <span className="text-sm font-bold text-white select-none">
                        {conv.business_name.charAt(0).toUpperCase()}
                      </span>
                      {avatar && (
                        <img
                          src={avatar}
                          alt={conv.business_name}
                          className="absolute inset-0 w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white truncate">
                          {conv.business_name}
                        </span>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {conv.last_message_at}
                        </span>
                      </div>
                      {conv.other_participant?.username && (
                        <div className="text-[11px] text-[#fc9a5d] truncate">
                          @{conv.other_participant.username.replace(/^@+/, "")}
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <p className="text-[11px] text-slate-400 truncate">
                          {conv.last_message}
                        </p>
                        {conv.unread_count > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-[#f0449b] text-white text-[10px] font-bold shrink-0">
                            {conv.unread_count}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Message Thread */}
        <div className="md:col-span-8 flex flex-col min-h-[400px] md:min-h-0">
          {!activeConversation ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <ShieldCheck className="w-10 h-10 text-[#be32ff]/60 mb-3" />
              <h3 className="text-sm font-bold text-white">Select a Creator Conversation</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm">
                Choose a thread on the left or initiate a collaboration from the Influencers directory to begin messaging.
              </p>
            </div>
          ) : (
            <>
              <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-3 bg-[#111424]">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#1a1e33] border border-white/10 overflow-hidden flex items-center justify-center shrink-0 relative">
                    <span className="text-xs font-bold text-white select-none">
                      {activeConversation.business_name.charAt(0).toUpperCase()}
                    </span>
                    {resolveAvatar(activeConversation.business_logo) && (
                      <img
                        src={resolveAvatar(activeConversation.business_logo)}
                        alt={activeConversation.business_name}
                        className="absolute inset-0 w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-bold text-white truncate">
                        {activeConversation.business_name}
                      </h2>
                      {activeConversation.collaboration_id && (
                        <Badge className="bg-emerald-500/15 text-emerald-300 border-emerald-500/30 text-[10px]">
                          Collaboration Linked
                        </Badge>
                      )}
                    </div>
                    {activeConversation.other_participant?.username && (
                      <p className="text-[11px] text-slate-400">
                        @{activeConversation.other_participant.username.replace(/^@+/, "")}
                      </p>
                    )}
                  </div>
                </div>
                {activeConversation.creator_user_id && (
                  <Link
                    href={`/influencers/${encodeURIComponent(activeConversation.creator_user_id)}`}
                  >
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-white/10 bg-white/5 text-white text-xs h-8"
                    >
                      View Profile
                    </Button>
                  </Link>
                )}
              </div>

              <div
                data-lenis-prevent
                className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-3 custom-scrollbar"
              >
                {msgError && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-200 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>{msgError}</span>
                  </div>
                )}

                {loadingMsgs ? (
                  <div className="flex items-center justify-center py-12 text-xs text-slate-400 gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-[#be32ff]" />
                    Loading messages...
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-12 text-xs text-slate-400">
                    No messages yet in this conversation. Send a brief hello to start collaborating.
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isSelf = msg.sender_id === currentUserId || msg.sender_role === "business";
                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isSelf ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-xs ${
                            isSelf
                              ? "chat-bubble-outgoing bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-white"
                              : "bg-[#171a2d] border border-white/10 text-slate-100"
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words leading-relaxed">
                            {msg.text}
                          </p>
                          <div
                            className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${
                              isSelf ? "text-white/75" : "text-slate-400"
                            }`}
                          >
                            <span>{msg.created_at}</span>
                            {isSelf && <CheckCheck className="w-3 h-3" />}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <form
                onSubmit={handleSendMessage}
                className="p-3 border-t border-white/10 bg-[#111424] flex items-center gap-2"
              >
                <Input
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Write a message to the creator..."
                  disabled={sending}
                  className="bg-[#181c30] border-white/10 text-white text-xs h-10"
                />
                <Button
                  type="submit"
                  disabled={!inputText.trim() || sending}
                  className="bg-gradient-to-r from-[#be32ff] to-[#ec4899] text-white h-10 px-4 border-0"
                >
                  {sending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BusinessMessagesPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs text-slate-400">Loading messages...</div>
      }
    >
      <BusinessMessagesContent />
    </Suspense>
  );
}
