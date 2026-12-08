"use client";

import { useState, useEffect, useRef } from "react";
import {
    Headphones,
    MessageSquare,
    Send,
    Paperclip,
    Image as ImageIcon,
    X,
    CheckCircle2,
    Clock,
    Check,
    RotateCcw,
    Bot,
    User,
    Sparkles,
    ShieldCheck,
    Filter,
    Search,
    FileText,
    AlertCircle,
    ArrowRight,
    ChevronRight,
    ExternalLink,
    Star,
    CheckCheck
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { VoiceInputButton } from "@/components/ui/VoiceInput";
import { useAuth } from "@/components/auth/AuthProvider";
import api from "@/lib/api";

interface ChatMessage {
    id: string;
    sender: "user" | "agent";
    senderName: string;
    text: string;
    timestamp: string;
    status?: "sent" | "delivered" | "read";
    deliveredAt?: string;
    readAt?: string;
    imageUrl?: string;
    imageName?: string;
}

interface Conversation {
    id: string;
    subject: string;
    relatedFeature: string;
    status: "Active" | "Resolved" | "Closed";
    createdAt: string;
    lastUpdated: string;
    unreadCount?: number;
    messages: ChatMessage[];
    rating?: number;
    agentName?: string;
    agentRole?: string;
}

const INITIAL_CONVERSATIONS: Conversation[] = [
    {
        id: "CHAT-2094",
        subject: "Instagram Autopilot connection and permissions query",
        relatedFeature: "Instagram / Social Platforms",
        status: "Active",
        createdAt: "Today, 10:15 AM",
        lastUpdated: "Just now",
        unreadCount: 0,
        messages: [
            {
                id: "m-1",
                sender: "user",
                senderName: "Sejal Gupta",
                text: "Hi, I am trying to connect my business Instagram page to DhandaGrow AI, but Facebook authorization says an Instagram Professional Account is required. How do I complete this?",
                timestamp: "10:15 AM",
            },
            {
                id: "m-2",
                sender: "agent",
                senderName: "Sarah Kapoor (Support Specialist)",
                text: "Hello Sejal! Good morning. Yes, Meta requires all automated scheduling and DM integrations to go through an Instagram Professional (Business or Creator) account. You can switch for free in your Instagram mobile app under Settings > Account Type > Switch to Professional Account. Once done, refresh the connection here!",
                timestamp: "10:18 AM",
            }
        ]
    },
    {
        id: "CHAT-2082",
        subject: "Reel rendering queue took longer than 3 minutes",
        relatedFeature: "AI Reel & Post Generation",
        status: "Resolved",
        createdAt: "Yesterday, 3:45 PM",
        lastUpdated: "Yesterday, 4:10 PM",
        rating: 5,
        messages: [
            {
                id: "m-3",
                sender: "user",
                senderName: "Sejal Gupta",
                text: "I generated a festival reel script and video, but the queue was at 80% for around 3 minutes.",
                timestamp: "Yesterday, 3:45 PM",
            },
            {
                id: "m-4",
                sender: "agent",
                senderName: "Arjun Verma (Tech Desk)",
                text: "Hi Sejal, our GPU cluster auto-scaled during yesterday's peak hours. Your reel is now fully rendered in your Content Library with complete HD quality, and we credited +10 bonus credits to your wallet.",
                timestamp: "Yesterday, 4:05 PM",
            },
            {
                id: "m-5",
                sender: "user",
                senderName: "Sejal Gupta",
                text: "Thank you! I see the reel and credits now. Looks amazing!",
                timestamp: "Yesterday, 4:09 PM",
            }
        ]
    },
    {
        id: "CHAT-2065",
        subject: "Need GSTIN added to monthly subscription invoice",
        relatedFeature: "Billing & Plans",
        status: "Resolved",
        createdAt: "12 Oct 2026",
        lastUpdated: "12 Oct 2026",
        rating: 5,
        messages: [
            {
                id: "m-6",
                sender: "user",
                senderName: "Sejal Gupta",
                text: "Please add our company GSTIN 27AAAAA0000A1Z5 to invoice #INV-904.",
                timestamp: "12 Oct, 11:20 AM",
            },
            {
                id: "m-7",
                sender: "agent",
                senderName: "Vikram (Billing Desk)",
                text: "Hello! We have added the GST number to your profile and sent the updated 18% GST tax invoice to your email.",
                timestamp: "12 Oct, 11:45 AM",
            }
        ]
    }
];

export default function SupportPage() {
    const { user } = useAuth();

    // 3 Core Tabs: 'chatroom' | 'contact' | 'conversations'
    const [activeTab, setActiveTab] = useState<"chatroom" | "contact" | "conversations">("chatroom");

    // Conversations State
    const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
    const [activeChatId, setActiveChatId] = useState<string>("CHAT-2094");

    // Chat Input State
    const [messageInput, setMessageInput] = useState("");
    const [attachedImage, setAttachedImage] = useState<{ url: string; name: string } | null>(null);
    const [isAgentTyping, setIsAgentTyping] = useState(false);
    const [showResolveModal, setShowResolveModal] = useState(false);
    const [showRatingSuccess, setShowRatingSuccess] = useState(false);

    // File Input Ref
    const fileInputRef = useRef<HTMLInputElement>(null);
    const chatScrollRef = useRef<HTMLDivElement>(null);
    const replyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (replyTimeoutRef.current) clearTimeout(replyTimeoutRef.current);
        };
    }, []);

    // Contact Support Form State
    const [contactSubject, setContactSubject] = useState("");
    const [contactDescription, setContactDescription] = useState("");
    const [contactFeature, setContactFeature] = useState("AI Reel & Post Generation");
    const [contactAttachedImage, setContactAttachedImage] = useState<{ url: string; name: string } | null>(null);
    const [isSubmittingContact, setIsSubmittingContact] = useState(false);
    const [contactSuccessMessage, setContactSuccessMessage] = useState<string | null>(null);

    // My Conversations Filter State
    const [convFilter, setConvFilter] = useState<"All" | "Unresolved" | "Resolved">("All");
    const [convSearch, setConvSearch] = useState("");

    const formatSupportTime = (iso?: string) => {
        if (!iso) return "Just now";
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return iso;
        return d.toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
    };

    const mapTicketToConversation = (t: any): Conversation => ({
        id: t.ticketNumber || t.id,
        subject: t.subject || "Support Ticket",
        relatedFeature: t.relatedFeature || t.category || "General",
        status: t.status === "Resolved" ? "Resolved" : t.status === "Closed" ? "Closed" : "Active",
        createdAt: formatSupportTime(t.createdAt),
        lastUpdated: formatSupportTime(t.lastActivity),
        rating: t.rating ?? undefined,
        agentName: t.assignedTo?.name || undefined,
        agentRole: t.assignedTo?.role || undefined,
        messages: Array.isArray(t.messages)
            ? t.messages.map((m: any) => ({
                id: m.id,
                sender: m.sender === "agent" ? "agent" : "user",
                senderName: m.senderName || (m.sender === "agent" ? "Support Agent" : "Customer"),
                text: m.text || "",
                timestamp: formatSupportTime(m.timestamp),
                status: m.status || "sent",
                deliveredAt: m.deliveredAt,
                readAt: m.readAt,
                imageUrl: m.imageUrl || undefined,
                imageName: m.imageName || undefined,
            }))
            : [],
    });

    const fetchTickets = async () => {
        try {
            const res = await api.get("/api/v1/support/tickets");
            const list = Array.isArray(res.data) ? res.data.map(mapTicketToConversation) : [];
            setConversations(list);
            setActiveChatId((prev) => {
                if (list.some((c) => c.id === prev)) return prev;
                return list[0]?.id || "";
            });
        } catch (err) {
            console.error("Failed to load support tickets:", err);
        }
    };

    // Load tickets from backend on mount & poll for admin replies
    useEffect(() => {
        fetchTickets();
        const interval = setInterval(fetchTickets, 8000);
        return () => clearInterval(interval);
    }, []);

    // Save helper (updates React state)
    const saveConversations = (updated: Conversation[]) => {
        setConversations(updated);
    };

    // Scroll to bottom when messages update
    useEffect(() => {
        if (activeTab === "chatroom") {
            chatScrollRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [conversations, activeChatId, activeTab, isAgentTyping]);

    // Active Conversation
    const activeConversation = conversations.find(c => c.id === activeChatId) || conversations[0];
    const lastUserReadRef = useRef<string>("");

    // Mark agent messages as read when user opens/views the conversation
    useEffect(() => {
        if (activeTab !== "chatroom" || !activeConversation) return;
        const unreadAgentMsgs = activeConversation.messages.filter(
            (m) => m.sender === "agent" && m.status !== "read"
        );
        if (unreadAgentMsgs.length === 0) return;

        const readKey = `${activeConversation.id}:${unreadAgentMsgs.map((m) => m.id).join(",")}`;
        if (lastUserReadRef.current === readKey) return;
        lastUserReadRef.current = readKey;

        api
            .patch(`/api/v1/support/tickets/${activeConversation.id}/read`)
            .then((res) => {
                if (res.data) {
                    const updated = mapTicketToConversation(res.data);
                    setConversations((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
                }
            })
            .catch(() => { });
    }, [activeTab, activeConversation]);

    // Handle Image Upload for Chat
    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please upload a valid image file (PNG, JPG, WebP).");
            e.target.value = "";
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            setAttachedImage({
                url: reader.result as string,
                name: file.name
            });
        };
        reader.readAsDataURL(file);
    };

    // Handle Send Chat Message
    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!messageInput.trim() && !attachedImage) return;
        if (!activeConversation) return;

        const textToSend = messageInput.trim() || (attachedImage ? `Attached image: ${attachedImage.name}` : "");
        const imgToSend = attachedImage;

        setMessageInput("");
        setAttachedImage(null);
        if (fileInputRef.current) fileInputRef.current.value = "";

        try {
            const res = await api.post(`/api/v1/support/tickets/${activeConversation.id}/messages`, {
                text: textToSend,
                imageUrl: imgToSend?.url,
                imageName: imgToSend?.name,
            });
            const updatedConv = mapTicketToConversation(res.data);
            saveConversations(conversations.map((c) => (c.id === updatedConv.id ? updatedConv : c)));
        } catch (err) {
            console.error("Failed to send support message:", err);
        }
    };

    // Handle Resolve / Close Query
    const handleResolveChat = async (rating?: number) => {
        if (!activeConversation) return;

        try {
            const res = await api.patch(`/api/v1/support/tickets/${activeConversation.id}/status`, {
                status: "Closed",
            });
            let updatedTicket = res.data;
            if (rating) {
                const rateRes = await api.post(`/api/v1/support/tickets/${activeConversation.id}/rate`, {
                    rating,
                });
                updatedTicket = rateRes.data;
            }
            const updatedConv = mapTicketToConversation(updatedTicket);
            saveConversations(conversations.map((c) => (c.id === updatedConv.id ? updatedConv : c)));
            setShowResolveModal(false);
            setShowRatingSuccess(true);
            setTimeout(() => setShowRatingSuccess(false), 3000);
        } catch (err) {
            console.error("Failed to close ticket:", err);
        }
    };

    // Handle Reopen Conversation
    const handleReopenConversation = async (convId: string) => {
        try {
            const res = await api.patch(`/api/v1/support/tickets/${convId}/status`, {
                status: "Open",
            });
            const updatedConv = mapTicketToConversation(res.data);
            saveConversations(conversations.map((c) => (c.id === updatedConv.id ? updatedConv : c)));
            setActiveChatId(convId);
            setActiveTab("chatroom");
        } catch (err) {
            console.error("Failed to reopen ticket:", err);
        }
    };

    // Handle Contact Support Submit
    const handleContactSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!contactSubject.trim() || !contactDescription.trim()) return;

        setIsSubmittingContact(true);
        try {
            const res = await api.post("/api/v1/support/tickets", {
                subject: contactSubject.trim(),
                description: contactDescription.trim(),
                category: "General Complaint",
                relatedFeature: contactFeature,
                priority: "Medium",
            });
            let createdTicket = res.data;
            if (contactAttachedImage) {
                const msgRes = await api.post(`/api/v1/support/tickets/${createdTicket.ticketNumber}/messages`, {
                    text: `Attached screenshot: ${contactAttachedImage.name}`,
                    imageUrl: contactAttachedImage.url,
                    imageName: contactAttachedImage.name,
                });
                createdTicket = msgRes.data;
            }

            const newConv = mapTicketToConversation(createdTicket);
            saveConversations([newConv, ...conversations.filter((c) => c.id !== newConv.id)]);
            setContactSubject("");
            setContactDescription("");
            setContactAttachedImage(null);
            setContactSuccessMessage(`Your ticket ${newConv.id} was created! A dedicated support chat has been opened.`);

            setTimeout(() => {
                setContactSuccessMessage(null);
                setActiveChatId(newConv.id);
                setActiveTab("chatroom");
            }, 1000);
        } catch (err) {
            console.error("Failed to create support ticket:", err);
        } finally {
            setIsSubmittingContact(false);
        }
    };

    // Filtered Conversations for Tab 3
    const filteredConversations = conversations.filter(c => {
        const matchesFilter =
            convFilter === "All" ||
            (convFilter === "Unresolved" && c.status === "Active") ||
            (convFilter === "Resolved" && (c.status === "Resolved" || c.status === "Closed"));

        const matchesSearch =
            convSearch === "" ||
            c.id.toLowerCase().includes(convSearch.toLowerCase()) ||
            c.subject.toLowerCase().includes(convSearch.toLowerCase()) ||
            c.relatedFeature.toLowerCase().includes(convSearch.toLowerCase());

        return matchesFilter && matchesSearch;
    });

    return (
        <div
            style={{ fontFamily: "var(--font-roboto), 'Roboto', sans-serif" }}
            className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500 pb-2 font-roboto"
        >

            {/* ========================================================================= */}
            {/* 1. TOP HEADER & STREAMLINED 3-TAB NAVIGATOR                              */}
            {/* ========================================================================= */}
            <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 shadow-2xl relative overflow-hidden space-y-3">
                <div className="absolute -right-20 -top-20 w-80 h-80 bg-brand-purple/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-brand-purple/10 rounded-full blur-3xl pointer-events-none" />

                {/* Top Header Information */}
                <div className="flex items-center gap-3 relative z-10">
                    <div className="h-10 w-10 rounded-xl bg-brand-purple/15 border border-brand-purple/30 text-brand-purple flex items-center justify-center shadow-lg shadow-brand-purple/10 shrink-0">
                        <Headphones className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1
                                style={{ fontFamily: "var(--font-roboto), 'Roboto', sans-serif", fontWeight: 400 }}
                                className="text-lg sm:text-xl font-normal text-white tracking-wide"
                            >
                                Support Center
                            </h1>
                            <span
                                style={{ fontFamily: "var(--font-roboto), 'Roboto', sans-serif", fontWeight: 400 }}
                                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-normal tracking-wide bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            >
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Support Team Online
                            </span>
                        </div>
                        <p
                            style={{ fontFamily: "var(--font-roboto), 'Roboto', sans-serif", fontWeight: 400 }}
                            className="text-xs text-text-muted mt-0.5 max-w-2xl font-normal tracking-wide"
                        >
                            Direct live chat with support specialists, query submission, and complete conversation history.
                        </p>
                    </div>
                </div>

                {/* Subtle Divider */}
                <div className="h-px bg-border/50 relative z-10" />

                {/* Quick Tab Switcher - Shifted Cleanly Below */}
                <div className="flex flex-wrap items-center gap-2 relative z-10">
                    <button
                        type="button"
                        onClick={() => setActiveTab("chatroom")}
                        style={{
                            fontFamily: "var(--font-roboto), 'Roboto', sans-serif",
                            fontWeight: 400,
                            ...(activeTab === "chatroom" ? { background: "linear-gradient(95deg, #7d36fa 0%, #9534fd 18%, #b233fe 36%, #c835ef 52%, #df3dbb 68%, #ee4795 82%, #f76f7b 92%, #fc9a5d 100%)" } : {})
                        }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-normal tracking-wide transition-all duration-200 cursor-pointer ${activeTab === "chatroom"
                                ? "text-white shadow-lg shadow-purple-600/35 ring-1 ring-white/20"
                                : "bg-surface-elevated/70 text-text-muted hover:text-white hover:bg-surface-elevated border border-border/70"
                            }`}
                    >
                        <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                        <span>Live Chatroom</span>
                        {activeConversation?.status === "Active" && (
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab("contact")}
                        style={{
                            fontFamily: "var(--font-roboto), 'Roboto', sans-serif",
                            fontWeight: 400,
                            ...(activeTab === "contact" ? { background: "linear-gradient(95deg, #7d36fa 0%, #9534fd 18%, #b233fe 36%, #c835ef 52%, #df3dbb 68%, #ee4795 82%, #f76f7b 92%, #fc9a5d 100%)" } : {})
                        }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-normal tracking-wide transition-all duration-200 cursor-pointer ${activeTab === "contact"
                                ? "text-white shadow-lg shadow-purple-600/35 ring-1 ring-white/20"
                                : "bg-surface-elevated/70 text-text-muted hover:text-white hover:bg-surface-elevated border border-border/70"
                            }`}
                    >
                        <FileText className="w-3.5 h-3.5 shrink-0" />
                        <span>Contact Support</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab("conversations")}
                        style={{
                            fontFamily: "var(--font-roboto), 'Roboto', sans-serif",
                            fontWeight: 400,
                            ...(activeTab === "conversations" ? { background: "linear-gradient(95deg, #7d36fa 0%, #9534fd 18%, #b233fe 36%, #c835ef 52%, #df3dbb 68%, #ee4795 82%, #f76f7b 92%, #fc9a5d 100%)" } : {})
                        }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-normal tracking-wide transition-all duration-200 cursor-pointer ${activeTab === "conversations"
                                ? "text-white shadow-lg shadow-purple-600/35 ring-1 ring-white/20"
                                : "bg-surface-elevated/70 text-text-muted hover:text-white hover:bg-surface-elevated border border-border/70"
                            }`}
                    >
                        <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                        <span>My Conversations</span>
                        <span
                            style={{ fontFamily: "var(--font-roboto), 'Roboto', sans-serif", fontWeight: 400 }}
                            className={`text-[10px] sm:text-[11px] px-2 py-0.5 rounded-full font-normal tracking-wide ${activeTab === "conversations" ? "bg-white/20 text-white" : "bg-white/10 text-text-muted"}`}
                        >
                            {conversations.length}
                        </span>
                    </button>
                </div>
            </div>

            {/* ========================================================================= */}
            {/* 2. TAB 1: LIVE CHATROOM (Direct messaging, agent replies, image share, close) */}
            {/* ========================================================================= */}
            {activeTab === "chatroom" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start animate-in fade-in duration-300">

                    {/* Left Mini Sidebar: Chat Channels / Recent Active Queries */}
                    <div className="lg:col-span-4 space-y-3">
                        <Card className="bg-surface border-border shadow-xl">
                            <CardHeader className="p-3.5 border-b border-border/60 flex flex-row items-center justify-between gap-2">
                                <div>
                                    <CardTitle className="text-sm font-normal tracking-wide text-white flex items-center gap-2">
                                        <MessageSquare className="w-4 h-4 text-brand-purple" />
                                        Support Channels
                                    </CardTitle>
                                    <CardDescription className="text-[11px] text-text-muted font-normal tracking-wide">
                                        Click to switch active chatroom
                                    </CardDescription>
                                </div>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setActiveTab("contact")}
                                    className="text-xs h-7 px-2 border-brand-purple/30 text-brand-purple hover:bg-brand-purple/10 font-normal tracking-wide cursor-pointer"
                                >
                                    + New Query
                                </Button>
                            </CardHeader>

                            {conversations.length > 0 ? (
                                <CardContent className="p-2 space-y-1 max-h-[300px] overflow-y-auto custom-scrollbar">
                                    {conversations.map((c) => {
                                        const isSelected = c.id === activeChatId;
                                        const lastMsg = c.messages[c.messages.length - 1];
                                        return (
                                            <div
                                                key={c.id}
                                                onClick={() => setActiveChatId(c.id)}
                                                className={`p-3 rounded-xl transition-all cursor-pointer border ${isSelected
                                                        ? "bg-brand-purple/15 border-brand-purple/40 text-white shadow-md"
                                                        : "bg-surface-elevated/40 border-transparent hover:bg-surface-elevated hover:border-border text-slate-300"
                                                    }`}
                                            >
                                                <div className="flex items-center justify-between text-xs mb-1">
                                                    <span className="font-mono font-normal tracking-wide text-[11px] text-brand-purple">{c.id}</span>
                                                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-normal tracking-wide ${c.status === "Active"
                                                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                                            : "bg-slate-700/40 text-slate-400 border border-slate-600/30"
                                                        }`}>
                                                        {c.status}
                                                    </span>
                                                </div>
                                                <h4 className="text-xs font-normal tracking-wide text-white line-clamp-1">{c.subject}</h4>
                                                <p className="text-[11px] text-text-muted line-clamp-1 mt-0.5 font-normal tracking-wide">
                                                    {lastMsg ? `${lastMsg.sender === "user" ? "You" : "Agent"}: ${lastMsg.text}` : "No messages"}
                                                </p>
                                                <span className="text-[10px] text-text-muted/70 block mt-1 font-normal tracking-wide">{c.lastUpdated}</span>
                                            </div>
                                        );
                                    })}
                                </CardContent>
                            ) : (
                                <div className="px-3.5 py-2.5 text-[11px] text-text-muted">No active chatrooms yet.</div>
                            )}
                        </Card>

                        {/* Support Desk Info Pill */}
                        <div className="p-4 rounded-2xl bg-surface border border-border text-xs space-y-2">
                            <div className="flex items-center gap-2 text-white font-normal tracking-wide">
                                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                                <span>Dedicated Enterprise Care</span>
                            </div>
                            <p className="text-text-muted text-[11px] leading-relaxed">
                                Your chats are encrypted and routed directly to our priority support engineers with zero bots loop.
                            </p>
                        </div>
                    </div>

                    {/* Right Main Chatroom Window */}
                    <div className="lg:col-span-8">
                        <Card className="bg-surface border-border shadow-2xl flex flex-col h-[460px] sm:h-[520px] lg:h-[560px] relative overflow-hidden">

                            {/* Chatroom Header */}
                            <div className="p-3 sm:p-4 border-b border-border/70 bg-surface-elevated/60 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
                                <div className="flex items-center gap-3">
                                    <div className="relative">
                                        <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-[#9333EA] to-[#BE32FF] flex items-center justify-center text-white font-normal text-sm shadow-md">
                                            {(activeConversation?.agentName || "DhandaGrow Support")
                                                .split(" ")
                                                .slice(0, 2)
                                                .map((w) => w[0])
                                                .join("")
                                                .toUpperCase()}
                                        </div>
                                        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-surface" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h3 className="text-sm sm:text-base font-normal tracking-wide text-white">
                                                {activeConversation?.agentName || "DhandaGrow Support"}
                                            </h3>
                                            <span className="text-[10px] px-2 py-0.2 rounded-full bg-brand-purple/20 text-brand-purple font-normal tracking-wide border border-brand-purple/30">
                                                {activeConversation?.agentRole || "Support Desk"}
                                            </span>
                                        </div>
                                        <p className="text-[11px] text-text-muted mt-0.5 flex items-center gap-1.5">
                                            <span>Ref: <span className="text-white font-mono font-normal tracking-wide">{activeConversation?.id}</span></span>
                                            <span>•</span>
                                            <span className="text-slate-300 font-normal tracking-wide">{activeConversation?.relatedFeature}</span>
                                        </p>
                                    </div>
                                </div>

                                {/* Query Resolve & Status Actions */}
                                <div className="flex items-center gap-2">
                                    {activeConversation?.status === "Active" ? (
                                        <Button
                                            size="sm"
                                            onClick={() => setShowResolveModal(true)}
                                            className="bg-emerald-600/90 hover:bg-emerald-500 text-white text-xs font-normal tracking-wide h-8 px-3 rounded-lg shadow-md cursor-pointer"
                                        >
                                            <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                                            Mark Resolved
                                        </Button>
                                    ) : (
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => handleReopenConversation(activeConversation.id)}
                                            className="border-amber-500/30 text-amber-400 hover:bg-amber-500/10 text-xs font-semibold h-8 px-3 rounded-lg cursor-pointer"
                                        >
                                            <RotateCcw className="w-3.5 h-3.5 mr-1" />
                                            Reopen Query
                                        </Button>
                                    )}
                                </div>
                            </div>

                            {/* Resolved / Rating Banner */}
                            {activeConversation?.status === "Resolved" && (
                                <div className="px-4 py-2 bg-emerald-500/10 border-b border-emerald-500/20 text-emerald-300 text-xs flex items-center justify-between gap-2 shrink-0">
                                    <div className="flex items-center gap-2">
                                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                        <span>This query has been marked as <strong>Resolved</strong>. You can still message or reopen anytime.</span>
                                    </div>
                                    {activeConversation.rating && (
                                        <span className="flex items-center gap-1 text-amber-400 font-semibold text-[11px]">
                                            Rated {activeConversation.rating} <Star className="w-3 h-3 fill-amber-400" />
                                        </span>
                                    )}
                                </div>
                            )}

                            {/* Chat Message Scroll Area */}
                            <CardContent className="flex-1 p-4 sm:p-5 overflow-y-auto custom-scrollbar space-y-4">
                                {activeConversation?.messages.map((msg) => {
                                    const isUser = msg.sender === "user";
                                    return (
                                        <div
                                            key={msg.id}
                                            className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                                        >
                                            <div className="flex items-center gap-1.5 text-[11px] text-text-muted mb-1 px-1">
                                                <span className="font-normal tracking-wide text-slate-300">{msg.senderName}</span>
                                                <span>•</span>
                                                <span>{msg.timestamp}</span>
                                            </div>

                                            <div
                                                className={`max-w-[85%] sm:max-w-[70%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed font-normal tracking-wide ${isUser
                                                        ? "bg-gradient-to-r from-[#9333EA] via-[#BE32FF] to-[#7D36FA] text-white rounded-br-xs shadow-md shadow-purple-500/20"
                                                        : "bg-surface-elevated text-slate-100 border border-border/80 rounded-bl-xs shadow-sm"
                                                    }`}
                                            >
                                                {/* Attached Image Preview inside bubble */}
                                                {msg.imageUrl && (
                                                    <div className="mb-2.5 rounded-xl overflow-hidden border border-white/20 bg-black/40">
                                                        <img
                                                            src={msg.imageUrl}
                                                            alt={msg.imageName || "Attached screenshot"}
                                                            className="w-full max-h-60 object-contain hover:scale-105 transition-transform cursor-pointer"
                                                            onClick={() => window.open(msg.imageUrl, "_blank")}
                                                        />
                                                        {msg.imageName && (
                                                            <div className="p-1 px-2 text-[10px] text-white/80 bg-black/60 truncate">
                                                                📎 {msg.imageName}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}

                                                <p className="whitespace-pre-wrap">{msg.text}</p>
                                            </div>

                                            {isUser && (
                                                <span className="text-[10px] text-text-muted flex items-center gap-1 px-1 mt-0.5">
                                                    {msg.status === "read" ? (
                                                        <>
                                                            <CheckCheck className="w-3.5 h-3.5 text-sky-400" /> Read
                                                        </>
                                                    ) : msg.status === "delivered" ? (
                                                        <>
                                                            <CheckCheck className="w-3.5 h-3.5 text-slate-400" /> Delivered
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Check className="w-3.5 h-3.5 text-slate-400" /> Sent
                                                        </>
                                                    )}
                                                </span>
                                            )}
                                        </div>
                                    );
                                })}

                                {/* Agent Typing Animation */}
                                {isAgentTyping && (
                                    <div className="flex items-center gap-2 text-xs text-text-muted p-2.5 bg-surface-elevated/60 border border-border rounded-xl w-fit">
                                        <div className="flex items-center gap-1">
                                            <span className="w-1.5 h-1.5 rounded-full bg-brand-purple animate-bounce" />
                                            <span className="w-1.5 h-1.5 rounded-full bg-brand-purple animate-bounce [animation-delay:0.2s]" />
                                            <span className="w-1.5 h-1.5 rounded-full bg-brand-purple animate-bounce [animation-delay:0.4s]" />
                                        </div>
                                        <span className="text-[11px] text-slate-300 font-normal tracking-wide">Sarah is typing a response...</span>
                                    </div>
                                )}

                                <div ref={chatScrollRef} />
                            </CardContent>

                            {/* Attachment Preview Bar (If user selected an image) */}
                            {attachedImage && (
                                <div className="px-4 py-2 bg-surface-elevated border-t border-border flex items-center justify-between gap-3 shrink-0">
                                    <div className="flex items-center gap-2 text-xs text-white">
                                        <div className="h-8 w-8 rounded-lg overflow-hidden border border-border shrink-0">
                                            <img src={attachedImage.url} alt="Preview" className="h-full w-full object-cover" />
                                        </div>
                                        <span className="truncate max-w-[200px] text-[11px] font-medium">{attachedImage.name}</span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setAttachedImage(null);
                                            if (fileInputRef.current) fileInputRef.current.value = "";
                                        }}
                                        className="text-text-muted hover:text-rose-400 p-1"
                                        title="Remove attachment"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            )}

                            {/* Chat Input Bar */}
                            <div className="p-2.5 sm:p-3.5 border-t border-border bg-surface-elevated/40 shrink-0">
                                <form onSubmit={handleSendMessage} className="flex items-center gap-1.5 sm:gap-2">
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        onChange={handleImageSelect}
                                        accept="image/*"
                                        className="hidden"
                                        id="chat-image-input"
                                    />

                                    {/* Attachment Button */}
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="h-10 w-10 rounded-xl bg-surface hover:bg-surface-secondary border border-border flex items-center justify-center text-text-muted hover:text-white transition-colors cursor-pointer shrink-0"
                                        title="Share screenshot or image"
                                    >
                                        <Paperclip className="w-4 h-4" />
                                    </button>

                                    {/* Message Input */}
                                    <div className="flex-1 min-w-0 flex items-center gap-1.5 h-10 rounded-xl bg-surface border border-border focus-within:border-brand-purple px-2.5 sm:px-3 transition-colors">
                                        <input
                                            type="text"
                                            value={messageInput}
                                            onChange={(e) => setMessageInput(e.target.value)}
                                            placeholder={
                                                activeConversation?.status === "Resolved"
                                                    ? "Query is resolved. Type to reply..."
                                                    : "Type or speak your message..."
                                            }
                                            className="flex-1 min-w-0 bg-transparent border-0 outline-none text-white placeholder:text-text-muted text-xs sm:text-sm"
                                        />
                                        <div className="shrink-0">
                                            <VoiceInputButton
                                                onTranscript={(text) => setMessageInput(text)}
                                                currentValue={messageInput}
                                                size="sm"
                                                tooltip="Speak support message (English/Hindi)"
                                            />
                                        </div>
                                    </div>

                                    {/* Send Button */}
                                    <Button
                                        type="submit"
                                        disabled={!messageInput.trim() && !attachedImage}
                                        className="h-10 px-3 sm:px-4 bg-gradient-to-r from-[#9333EA] via-[#BE32FF] to-[#7D36FA] hover:opacity-90 text-white rounded-xl shadow-md shadow-purple-500/25 cursor-pointer shrink-0 font-normal tracking-wide text-xs transition-opacity"
                                    >
                                        <Send className="w-3.5 h-3.5 sm:mr-1.5" />
                                        <span className="hidden sm:inline">Send</span>
                                    </Button>
                                </form>
                            </div>
                        </Card>
                    </div>
                </div>
            )}

            {/* ========================================================================= */}
            {/* 3. TAB 2: CONTACT SUPPORT (Submit query when agent not immediately available) */}
            {/* ========================================================================= */}
            {activeTab === "contact" && (
                <Card className="bg-surface border-border shadow-2xl relative overflow-hidden max-w-3xl mx-auto animate-in fade-in duration-300">
                    <CardHeader className="border-b border-border/60 pb-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-xl font-normal tracking-wide text-white flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-brand-purple" />
                                    Contact Support
                                </CardTitle>
                                <CardDescription className="text-xs text-text-muted mt-1">
                                    Submit your query directly to our support desk. A dedicated live chatroom will be created for you automatically.
                                </CardDescription>
                            </div>
                            <span className="text-xs px-2.5 py-1 rounded-full bg-brand-purple/15 text-brand-purple border border-brand-purple/30 font-normal tracking-wide">
                                Direct Dispatch
                            </span>
                        </div>
                    </CardHeader>

                    <CardContent className="pt-6">
                        {contactSuccessMessage && (
                            <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-center gap-3 animate-in fade-in">
                                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                                <span>{contactSuccessMessage}</span>
                            </div>
                        )}

                        <form onSubmit={handleContactSubmit} className="space-y-5">
                            {/* Query Subject */}
                            <div className="space-y-2">
                                <Label htmlFor="contactSubject" className="text-xs font-normal tracking-wide text-slate-200">
                                    Query Subject <span className="text-rose-400">*</span>
                                </Label>
                                <Input
                                    id="contactSubject"
                                    value={contactSubject}
                                    onChange={(e) => setContactSubject(e.target.value)}
                                    placeholder="e.g. Reel generation stuck at 90%, or billing invoice update"
                                    required
                                    className="h-11 rounded-xl bg-surface-elevated/80 border-border text-white placeholder:text-text-muted/60 focus:border-brand-purple"
                                />
                            </div>

                            {/* Related Feature */}
                            <div className="space-y-2">
                                <Label htmlFor="contactFeature" className="text-xs font-normal tracking-wide text-slate-200">
                                    Related Feature <span className="text-rose-400">*</span>
                                </Label>
                                <select
                                    id="contactFeature"
                                    value={contactFeature}
                                    onChange={(e) => setContactFeature(e.target.value)}
                                    className="flex h-11 w-full rounded-xl border border-border bg-surface-elevated/80 px-3.5 py-2.5 text-sm text-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-purple/40 focus:border-brand-purple transition-all"
                                >
                                    <option value="AI Reel & Post Generation" className="bg-[#12141f]">AI Reel &amp; Post Generation</option>
                                    <option value="UNI AI (Hinglish)" className="bg-[#12141f]">UNI AI (Hinglish Marketing Agent)</option>
                                    <option value="Virtual Try-On" className="bg-[#12141f]">Virtual Try-On / Fashion AI</option>
                                    <option value="Website Builder" className="bg-[#12141f]">AI Website Builder</option>
                                    <option value="Instagram / Social Platforms" className="bg-[#12141f]">Instagram / Social Platforms</option>
                                    <option value="Festival Engine" className="bg-[#12141f]">Festival Engine / Calendar</option>
                                    <option value="Campaigns & Influencers" className="bg-[#12141f]">Campaigns &amp; Influencers</option>
                                    <option value="Billing & Plans" className="bg-[#12141f]">Billing, Plans &amp; Credits</option>
                                    <option value="Account & Login" className="bg-[#12141f]">Account &amp; Login</option>
                                    <option value="Other" className="bg-[#12141f]">Other Inquiry</option>
                                </select>
                            </div>

                            {/* Problem Description */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="contactDescription" className="text-xs font-normal tracking-wide text-slate-200">
                                        Problem Description <span className="text-rose-400">*</span>
                                    </Label>
                                    <VoiceInputButton
                                        onTranscript={(text) => setContactDescription(text)}
                                        currentValue={contactDescription}
                                        size="sm"
                                        tooltip="Speak your issue (English/Hindi)"
                                    />
                                </div>
                                <div>
                                    <textarea
                                        id="contactDescription"
                                        rows={5}
                                        value={contactDescription}
                                        onChange={(e) => setContactDescription(e.target.value)}
                                        placeholder="Describe your question or issue in detail. If there was an error message, please include it..."
                                        required
                                        className="w-full rounded-xl border border-border bg-surface-elevated/80 p-3.5 text-sm text-white placeholder:text-text-muted/60 focus:outline-none focus:ring-2 focus:ring-brand-purple/40 focus:border-brand-purple transition-all"
                                    />
                                </div>
                            </div>

                            {/* Screenshot / File Attachment */}
                            <div className="space-y-2">
                                <Label className="text-xs font-normal tracking-wide text-slate-200 flex items-center gap-1.5">
                                    <Paperclip className="w-3.5 h-3.5 text-brand-purple" />
                                    Screenshot / Image Attachment (Optional)
                                </Label>
                                <div className="p-4 rounded-xl border-2 border-dashed border-border bg-surface-elevated/40 text-center">
                                    <input
                                        type="file"
                                        id="contact-file-upload"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                const reader = new FileReader();
                                                reader.onload = () => {
                                                    setContactAttachedImage({ url: reader.result as string, name: file.name });
                                                };
                                                reader.readAsDataURL(file);
                                            }
                                        }}
                                    />
                                    {contactAttachedImage ? (
                                        <div className="flex items-center justify-center gap-3 text-xs text-white">
                                            <div className="h-9 w-9 rounded-lg overflow-hidden border border-border shrink-0">
                                                <img src={contactAttachedImage.url} alt="Preview" className="h-full w-full object-cover" />
                                            </div>
                                            <span className="font-medium truncate max-w-[200px]">{contactAttachedImage.name}</span>
                                            <button
                                                type="button"
                                                onClick={() => setContactAttachedImage(null)}
                                                className="text-text-muted hover:text-rose-400 p-1"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ) : (
                                        <label htmlFor="contact-file-upload" className="cursor-pointer block">
                                            <ImageIcon className="w-6 h-6 mx-auto text-text-muted mb-1" />
                                            <span className="text-xs text-white font-medium hover:underline">
                                                Upload screenshot or photo (PNG, JPG)
                                            </span>
                                        </label>
                                    )}
                                </div>
                            </div>

                            {/* Action Submit */}
                            <div className="pt-2 flex justify-end gap-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setActiveTab("chatroom")}
                                    className="border-border text-slate-300 hover:text-white"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={isSubmittingContact}
                                    className="bg-gradient-to-r from-[#9333EA] via-[#BE32FF] to-[#7D36FA] hover:opacity-90 text-white font-normal tracking-wide h-11 px-8 rounded-xl shadow-lg shadow-brand-purple/30 cursor-pointer transition-opacity"
                                >
                                    {isSubmittingContact ? (
                                        <>Sending Message...</>
                                    ) : (
                                        <>
                                            <Send className="w-4 h-4 mr-2" />
                                            Send Message
                                        </>
                                    )}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}

            {/* ========================================================================= */}
            {/* 4. TAB 3: MY CONVERSATIONS (Previous, unresolved, agent replies, reopen)   */}
            {/* ========================================================================= */}
            {activeTab === "conversations" && (
                <div className="space-y-6 animate-in fade-in duration-300 max-w-5xl mx-auto">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <h2 className="text-xl font-normal tracking-wide text-white flex items-center gap-2">
                                <RotateCcw className="w-5 h-5 text-brand-purple" />
                                My Conversations ({conversations.length})
                            </h2>
                            <p className="text-xs text-text-muted mt-0.5">
                                View previous conversations, check unresolved queries, review agent replies, and reopen resolved chats.
                            </p>
                        </div>

                        <Button
                            size="sm"
                            onClick={() => setActiveTab("contact")}
                            className="bg-gradient-to-r from-[#9333EA] via-[#BE32FF] to-[#7D36FA] hover:opacity-90 text-white text-xs font-normal tracking-wide h-9 px-4 rounded-xl shadow-md shadow-brand-purple/25 cursor-pointer transition-opacity"
                        >
                            + Submit New Query
                        </Button>
                    </div>

                    {/* Search & Filter Bar */}
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <Input
                                value={convSearch}
                                onChange={(e) => setConvSearch(e.target.value)}
                                placeholder="Search conversations by ID (e.g. CHAT-2094), subject, or feature..."
                                className="pl-10 h-10 rounded-xl bg-surface border-border text-white text-xs"
                            />
                        </div>

                        <div className="flex items-center gap-1.5">
                            {(["All", "Unresolved", "Resolved"] as const).map((filterOpt) => (
                                <button
                                    key={filterOpt}
                                    type="button"
                                    onClick={() => setConvFilter(filterOpt)}
                                    className={`text-xs px-3.5 py-2 rounded-xl font-semibold transition-all cursor-pointer ${convFilter === filterOpt
                                            ? "bg-brand-purple text-white shadow-sm"
                                            : "bg-surface text-text-muted hover:text-white border border-border"
                                        }`}
                                >
                                    {filterOpt === "Unresolved" ? "Unresolved / Active" : filterOpt}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Conversation List Cards */}
                    <div className="space-y-3.5">
                        {filteredConversations.length > 0 ? (
                            filteredConversations.map((conv) => {
                                const lastMsg = conv.messages[conv.messages.length - 1];
                                const isResolved = conv.status === "Resolved" || conv.status === "Closed";

                                return (
                                    <Card
                                        key={conv.id}
                                        className="bg-surface border-border hover:border-brand-purple/40 shadow-md transition-all group"
                                    >
                                        <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                            <div className="space-y-1.5 flex-1">
                                                <div className="flex items-center gap-2.5 flex-wrap">
                                                    <span className="font-mono font-normal tracking-wide text-xs bg-brand-purple/10 text-brand-purple border border-brand-purple/20 px-2 py-0.5 rounded-md">
                                                        {conv.id}
                                                    </span>
                                                    <h4 className="text-sm font-normal tracking-wide text-white group-hover:text-brand-purple transition-colors">
                                                        {conv.subject}
                                                    </h4>
                                                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-normal tracking-wide ${conv.status === "Active"
                                                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                                            : "bg-slate-700/40 text-slate-400 border border-slate-600/30"
                                                        }`}>
                                                        {conv.status === "Active" ? "Active / Unresolved" : "Resolved"}
                                                    </span>
                                                </div>

                                                {/* Last message preview */}
                                                <p className="text-xs text-text-muted line-clamp-2">
                                                    <strong className="text-slate-200">
                                                        {lastMsg?.sender === "user" ? "You" : lastMsg?.senderName || "Agent"}:
                                                    </strong>{" "}
                                                    {lastMsg?.text}
                                                </p>

                                                <div className="flex items-center gap-3 text-[11px] text-text-muted pt-1">
                                                    <span>Feature: <strong className="text-slate-300 font-medium">{conv.relatedFeature}</strong></span>
                                                    <span>•</span>
                                                    <span>Messages: {conv.messages.length}</span>
                                                    <span>•</span>
                                                    <span>Last Activity: {conv.lastUpdated}</span>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2.5 self-end md:self-auto shrink-0">
                                                {isResolved ? (
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => handleReopenConversation(conv.id)}
                                                        className="border-amber-500/30 text-amber-400 hover:bg-amber-500/10 text-xs gap-1.5 h-9"
                                                    >
                                                        <RotateCcw className="w-3.5 h-3.5" /> Reopen Chat
                                                    </Button>
                                                ) : null}

                                                <Button
                                                    size="sm"
                                                    onClick={() => {
                                                        setActiveChatId(conv.id);
                                                        setActiveTab("chatroom");
                                                    }}
                                                    className="bg-gradient-to-r from-[#9333EA] via-[#BE32FF] to-[#7D36FA] hover:opacity-90 text-white text-xs font-normal tracking-wide h-9 px-4 rounded-xl shadow-md shadow-brand-purple/25 gap-1.5 cursor-pointer transition-opacity"
                                                >
                                                    <MessageSquare className="w-3.5 h-3.5" /> Open in Chatroom
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                );
                            })
                        ) : (
                            <div className="p-12 text-center rounded-2xl border border-dashed border-border bg-surface-elevated/30">
                                <MessageSquare className="w-8 h-8 mx-auto text-text-muted mb-2" />
                                <h4 className="text-sm font-bold text-white">No Conversations Found</h4>
                                <p className="text-xs text-text-muted mt-1">
                                    You don&apos;t have any support conversations matching this filter.
                                </p>
                                <Button
                                    size="sm"
                                    onClick={() => setActiveTab("contact")}
                                    className="mt-4 bg-gradient-to-r from-[#9333EA] via-[#BE32FF] to-[#7D36FA] text-white text-xs font-normal tracking-wide shadow-md shadow-purple-500/25"
                                >
                                    Start a Conversation
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ========================================================================= */}
            {/* 5. RESOLVE QUERY MODAL DIALOG                                             */}
            {/* ========================================================================= */}
            {showResolveModal && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                    <Card className="bg-surface border-border shadow-2xl max-w-md w-full animate-in zoom-in-95 duration-200">
                        <CardHeader className="pb-3 border-b border-border/60">
                            <CardTitle className="text-base font-bold text-white flex items-center gap-2">
                                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                                Resolve Support Query?
                            </CardTitle>
                            <CardDescription className="text-xs text-text-muted">
                                Has your problem or question been addressed to your satisfaction?
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-5 space-y-4">
                            <p className="text-xs text-slate-300 leading-relaxed">
                                Marking this query as resolved will update its status. You can reopen it at any time from <strong>My Conversations</strong> if you need further help.
                            </p>

                            <div>
                                <Label className="text-xs text-slate-300 font-semibold mb-2 block">
                                    Rate your support experience:
                                </Label>
                                <div className="flex items-center gap-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => handleResolveChat(star)}
                                            className="p-2 rounded-lg bg-surface-elevated hover:bg-amber-500/20 text-amber-400 transition-colors"
                                            title={`${star} Star`}
                                        >
                                            <Star className="w-5 h-5 fill-amber-400" />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex justify-end gap-2.5 pt-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setShowResolveModal(false)}
                                    className="border-border text-slate-300 hover:text-white text-xs"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    size="sm"
                                    onClick={() => handleResolveChat(5)}
                                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4"
                                >
                                    Confirm &amp; Resolve
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}

        </div>
    );
}
