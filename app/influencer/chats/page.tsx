"use client";

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Search, 
  CheckCircle2, 
  Phone, 
  Video, 
  MoreVertical, 
  Paperclip, 
  Smile, 
  Send, 
  CheckCheck, 
  Check, 
  Sparkles, 
  Building2, 
  Briefcase, 
  FileText, 
  Download, 
  X, 
  Image as ImageIcon, 
  ExternalLink, 
  ChevronRight, 
  MessageSquare, 
  ShieldCheck,
  Clock,
  Info,
  Circle,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Bell,
  BellOff,
  Trash2
} from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider';
import { chatService, ChatConversation, ChatMessageItem, ChatAttachment } from '@/services/chat.service';
import { useSiteTheme } from '@/components/theme/SiteThemeToggle';
import influencerService, { InfluencerProfile } from '@/services/influencer.service';

type FilterCategory = 'all' | 'brands' | 'collaborations' | 'unread';

const DEFAULT_INFLUENCER_CONVERSATIONS: ChatConversation[] = [
  {
    id: 'conv-myntra',
    business_user_id: 'biz-myntra',
    creator_user_id: 'influencer',
    business_id: 'biz-myntra',
    business_name: 'Myntra',
    business_logo: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=200&q=80',
    business_category: 'Fashion & Apparel',
    is_verified: true,
    is_online: true,
    last_message: "Hi Sejal! We'd like to collaborate for our upcoming fashion campaign...",
    last_message_at: '10:24 AM',
    unread_count: 2,
    campaign_id: 'camp-myntra-1',
    campaign_name: 'Myntra Summer Fashion Reel Collab',
    campaign_budget: 25000,
    campaign_deliverables: ['1 Instagram Reel (60s)', '2 Story Slides with Sticker Link'],
    campaign_status: 'In Progress',
    category: 'collaborations',
  },
  {
    id: 'conv-nykaa',
    business_user_id: 'biz-nykaa',
    creator_user_id: 'influencer',
    business_id: 'biz-nykaa',
    business_name: 'Nykaa',
    business_logo: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=200&q=80',
    business_category: 'Beauty & Skincare',
    is_verified: true,
    is_online: true,
    last_message: 'Please share your media kit and availability for next week.',
    last_message_at: 'Yesterday',
    unread_count: 1,
    campaign_id: 'camp-nykaa-2',
    campaign_name: 'Nykaa Festive Glow Product Review',
    campaign_budget: 20000,
    campaign_deliverables: ['1 Detailed Review Video', 'High-Res Product Photos'],
    campaign_status: 'Pending Submission',
    category: 'brands',
  },
  {
    id: 'conv-zara',
    business_user_id: 'biz-zara',
    creator_user_id: 'influencer',
    business_id: 'biz-zara',
    business_name: 'ZARA',
    business_logo: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=200&q=80',
    business_category: 'Luxury & Lifestyle',
    is_verified: true,
    is_online: false,
    last_message: 'Your deliverables have been received. Thanks for the great content!',
    last_message_at: 'Oct 28',
    unread_count: 0,
    campaign_id: 'camp-zara-3',
    campaign_name: 'ZARA Urban Lifestyle Autumn Shoot',
    campaign_budget: 35000,
    campaign_deliverables: ['1 Outfit Styling Reel', '3 Feed Carousel Posts'],
    campaign_status: 'Completed',
    category: 'collaborations',
  },
  {
    id: 'conv-mamaearth',
    business_user_id: 'biz-mamaearth',
    creator_user_id: 'influencer',
    business_id: 'biz-mamaearth',
    business_name: 'Mamaearth',
    business_logo: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=200&q=80',
    business_category: 'Natural Skincare',
    is_verified: false,
    is_online: false,
    last_message: 'Are you interested in our new skincare campaign?',
    last_message_at: 'Oct 25',
    unread_count: 0,
    campaign_id: 'camp-mamaearth-4',
    campaign_name: 'Organic Vitamin C Serum Launch',
    campaign_budget: 18000,
    campaign_deliverables: ['1 Unboxing Reel', '1 Story Tag'],
    campaign_status: 'Offer Received',
    category: 'brands',
  },
];

const DEFAULT_INFLUENCER_MESSAGES: Record<string, ChatMessageItem[]> = {
  'conv-myntra': [
    {
      id: 'm1',
      conversation_id: 'conv-myntra',
      sender_id: 'biz-myntra',
      sender_name: 'Myntra Brand Team',
      sender_role: 'business',
      text: "Hi Sejal! We'd like to collaborate for our upcoming summer fashion collection. Are you interested?",
      created_at: '10:24 AM',
      read: true,
      status: 'read',
    },
    {
      id: 'm2',
      conversation_id: 'conv-myntra',
      sender_id: 'influencer',
      sender_name: 'Sejal Gupta',
      sender_role: 'influencer',
      text: "Hi! Yes, I'm interested. Please share the campaign brief and deliverables.",
      created_at: '10:32 AM',
      read: true,
      status: 'read',
    },
    {
      id: 'm3',
      conversation_id: 'conv-myntra',
      sender_id: 'biz-myntra',
      sender_name: 'Myntra Brand Team',
      sender_role: 'business',
      text: 'Awesome! Here is the campaign brief for the summer reel. Deliverables are 1 reel & 2 stories.',
      attachments: [
        {
          id: 'att-1',
          name: 'Myntra_Summer2026_Brief.pdf',
          url: '#',
          type: 'campaign_brief',
          size: '1.4 MB',
        },
      ],
      created_at: '10:34 AM',
      read: false,
      status: 'delivered',
    },
    {
      id: 'm4',
      conversation_id: 'conv-myntra',
      sender_id: 'biz-myntra',
      sender_name: 'Myntra Brand Team',
      sender_role: 'business',
      text: 'Let us know if the proposed budget of ₹25,000 works for you!',
      created_at: '10:35 AM',
      read: false,
      status: 'delivered',
    },
  ],
  'conv-nykaa': [
    {
      id: 'n1',
      conversation_id: 'conv-nykaa',
      sender_id: 'biz-nykaa',
      sender_name: 'Nykaa Partnerships',
      sender_role: 'business',
      text: 'Hey! We loved your recent skincare reel and would love to send over our new Festive Glow Kit.',
      created_at: 'Yesterday',
      read: true,
      status: 'read',
    },
    {
      id: 'n2',
      conversation_id: 'conv-nykaa',
      sender_id: 'biz-nykaa',
      sender_name: 'Nykaa Partnerships',
      sender_role: 'business',
      text: 'Please share your media kit and availability for next week.',
      created_at: 'Yesterday',
      read: false,
      status: 'delivered',
    },
  ],
  'conv-zara': [
    {
      id: 'z1',
      conversation_id: 'conv-zara',
      sender_id: 'influencer',
      sender_name: 'Sejal Gupta',
      sender_role: 'influencer',
      text: 'Hi ZARA team, I have uploaded the final high-res outfit shoot reel and carousel photos for approval.',
      created_at: 'Oct 27',
      read: true,
      status: 'read',
    },
    {
      id: 'z2',
      conversation_id: 'conv-zara',
      sender_id: 'biz-zara',
      sender_name: 'ZARA Brand Lead',
      sender_role: 'business',
      text: 'Your deliverables have been received. Thanks for the great content!',
      created_at: 'Oct 28',
      read: true,
      status: 'read',
    },
  ],
  'conv-mamaearth': [
    {
      id: 'me1',
      conversation_id: 'conv-mamaearth',
      sender_id: 'biz-mamaearth',
      sender_name: 'Mamaearth Outreach',
      sender_role: 'business',
      text: 'Are you interested in our new skincare campaign? Budget is ₹18,000.',
      created_at: 'Oct 25',
      read: true,
      status: 'read',
    },
  ],
};

function InfluencerChatsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { siteDark } = useSiteTheme();
  const isLight = !siteDark;
  const userId = user?.id || (user as any)?._id;

  // Conversations state
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<FilterCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchInput, setShowSearchInput] = useState(false);

  // Active chat state
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [chatError, setChatError] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const [sending, setSending] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showCampaignDetails, setShowCampaignDetails] = useState(false);
  const [pendingAttachment, setPendingAttachment] = useState<ChatAttachment | null>(null);
  const [creatorProfile, setCreatorProfile] = useState<InfluencerProfile | null>(null);

  // Mobile state (true = in chat thread, false = viewing inbox list)
  const [mobileInThread, setMobileInThread] = useState(false);

  // Call modal states
  const [showCallModal, setShowCallModal] = useState(false);
  const [callStatus, setCallStatus] = useState<'ringing' | 'connected' | 'ended'>('ringing');
  const [callDuration, setCallDuration] = useState(0);
  const [isCallMuted, setIsCallMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);

  // Three-dots more menu states
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [isMutedNotifications, setIsMutedNotifications] = useState(false);
  const [showBrandInfoModal, setShowBrandInfoModal] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const localDemoMessagesRef = useRef<Record<string, ChatMessageItem[]>>({ ...DEFAULT_INFLUENCER_MESSAGES });
  const chatInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const emojiPickerRef = useRef<HTMLDivElement>(null);
  const emojiButtonRef = useRef<HTMLButtonElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const moreMenuButtonRef = useRef<HTMLButtonElement>(null);

  // Close emoji picker when tapping outside or message box
  useEffect(() => {
    if (!showEmojiPicker) return;

    const handleOutsideClick = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (
        emojiPickerRef.current &&
        !emojiPickerRef.current.contains(target) &&
        emojiButtonRef.current &&
        !emojiButtonRef.current.contains(target)
      ) {
        setShowEmojiPicker(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [showEmojiPicker]);

  // Close three dots dropdown menu when clicking outside
  useEffect(() => {
    if (!showMoreMenu) return;

    const handleOutsideClick = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (
        moreMenuRef.current &&
        !moreMenuRef.current.contains(target) &&
        moreMenuButtonRef.current &&
        !moreMenuButtonRef.current.contains(target)
      ) {
        setShowMoreMenu(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [showMoreMenu]);

  // Handle call timer and ringing state
  useEffect(() => {
    let ringingTimer: NodeJS.Timeout;

    if (showCallModal) {
      setCallStatus('ringing');
      setCallDuration(0);
      setIsCallMuted(false);
      setIsSpeakerOn(false);

      ringingTimer = setTimeout(() => {
        setCallStatus('connected');
      }, 2400);
    } else {
      setCallStatus('ended');
      setCallDuration(0);
    }

    return () => {
      clearTimeout(ringingTimer);
    };
  }, [showCallModal]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (showCallModal && callStatus === 'connected') {
      interval = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [showCallModal, callStatus]);

  const formatCallTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Load profile and conversations on mount
  useEffect(() => {
    let isMounted = true;

    async function loadInitial() {
      try {
        setLoading((prev) => (conversations.length === 0 ? prev : false));
        const [loadedConvs, profRes] = await Promise.all([
          chatService.getConversations(userId).catch(() => [] as ChatConversation[]),
          influencerService.getMyProfile().catch(() => null)
        ]);

        if (!isMounted) return;

        if (profRes?.success && profRes.data) {
          setCreatorProfile(profRes.data);
        }

        const effectiveConvs = loadedConvs.length > 0 ? loadedConvs : DEFAULT_INFLUENCER_CONVERSATIONS;
        setConversations(effectiveConvs);

        // Check if query params specify a conversation
        const queryConvId = searchParams.get('convId') || searchParams.get('id') || searchParams.get('conversationId');
        const queryBrand = searchParams.get('brand');

        let targetId = effectiveConvs[0]?.id || null;
        if (queryConvId && effectiveConvs.some(c => c.id === queryConvId)) {
          targetId = queryConvId;
        } else if (queryBrand) {
          const matched = effectiveConvs.find(c => c.business_name.toLowerCase() === queryBrand.toLowerCase());
          if (matched) targetId = matched.id;
        }

        if (targetId) {
          setActiveConvId(targetId);
        }
      } catch (err) {
        console.error('Failed to load chats:', err);
        setChatError('Unable to load your marketplace conversations.');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadInitial();
    return () => { isMounted = false; };
  }, [userId, searchParams]);

  // Load messages whenever active conversation changes
  useEffect(() => {
    if (!activeConvId) return;

    let isMounted = true;
    async function loadThread() {
      setChatError(null);
      if (activeConvId && activeConvId in localDemoMessagesRef.current) {
        const demoMsgs = localDemoMessagesRef.current[activeConvId] || [];
        if (isMounted) {
          setMessages(demoMsgs);
          setConversations(prev => prev.map(c => c.id === activeConvId ? { ...c, unread_count: 0 } : c));
        }
        return;
      }

      try {
        const msgs = await chatService.getMessages(activeConvId!, userId);
        if (isMounted) {
          setMessages(msgs);
          // Mark conversation as read
          await chatService.markConversationAsRead(activeConvId!, userId).catch(() => {});
          // Update local unread counter in list
          setConversations(prev => prev.map(c => c.id === activeConvId ? { ...c, unread_count: 0 } : c));
        }
      } catch (err: unknown) {
        if (!isMounted) return;
        const status = (err as { response?: { status?: number } })?.response?.status;
        setChatError(
          status === 403
            ? 'You are not authorized to access messages in this conversation.'
            : 'Unable to load message history from the server.'
        );
        setMessages([]);
      }
    }

    loadThread();
    return () => { isMounted = false; };
  }, [activeConvId, userId]);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Active conversation object
  const activeConversation = conversations.find(c => c.id === activeConvId) || null;

  // Filter conversations
  const filteredConversations = conversations.filter(conv => {
    // Search match
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = conv.business_name.toLowerCase().includes(q);
      const matchMsg = conv.last_message.toLowerCase().includes(q);
      const matchCamp = conv.campaign_name?.toLowerCase().includes(q);
      if (!matchName && !matchMsg && !matchCamp) return false;
    }

    // Category match
    if (activeCategory === 'brands') return conv.category === 'brands';
    if (activeCategory === 'collaborations') return conv.category === 'collaborations';
    if (activeCategory === 'unread') return conv.unread_count > 0;
    return true;
  });

  const totalUnread = conversations.reduce((sum, c) => sum + (c.unread_count || 0), 0);

  // Send message handler
  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? messageInput).trim();
    if ((!text && !pendingAttachment) || !activeConvId || sending) return;

    setSending(true);
    const creatorName = creatorProfile?.fullName || creatorProfile?.full_name || user?.name || user?.fullName || 'Creator';

    try {
      let sentMsg: ChatMessageItem;
      if (activeConvId in localDemoMessagesRef.current) {
        sentMsg = {
          id: `msg-${Date.now()}`,
          conversation_id: activeConvId,
          sender_id: userId || 'influencer',
          sender_name: creatorName,
          sender_role: 'influencer',
          text,
          attachments: pendingAttachment ? [pendingAttachment] : undefined,
          created_at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          read: true,
          status: 'sent',
        };
        localDemoMessagesRef.current[activeConvId] = [
          ...(localDemoMessagesRef.current[activeConvId] || []),
          sentMsg,
        ];
      } else {
        sentMsg = await chatService.sendMessage(
          activeConvId,
          text,
          creatorName,
          userId,
          pendingAttachment ? [pendingAttachment] : undefined
        );
      }

      setMessages(prev => [...prev, sentMsg]);
      setMessageInput('');
      setPendingAttachment(null);
      setShowEmojiPicker(false);

      // Update conversation in list
      setConversations(prev => prev.map(c => {
        if (c.id === activeConvId) {
          return {
            ...c,
            last_message: text || (pendingAttachment ? 'Sent an attachment' : ''),
            last_message_at: 'Just now'
          };
        }
        return c;
      }));

      // Focus back on input
      setTimeout(() => chatInputRef.current?.focus(), 50);
    } catch (err: unknown) {
      console.error('Failed to send message:', err);
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setChatError(detail || 'Failed to send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  // Handle native file input selection (opens OS file explorer)
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const sizeFormatted = file.size > 1024 * 1024
      ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.max(1, Math.round(file.size / 1024))} KB`;

    let attType: 'file' | 'image' | 'audio' | 'campaign_brief' = 'file';
    if (file.type.startsWith('image/')) {
      attType = 'image';
    } else if (file.type.startsWith('audio/')) {
      attType = 'audio';
    }

    setPendingAttachment({
      id: `att-${Date.now()}`,
      name: file.name,
      url: URL.createObjectURL(file),
      type: attType,
      size: sizeFormatted
    });

    // Reset input value so re-selecting the exact same file will still trigger onChange
    e.target.value = '';
  };

  // Quick replies
  const quickReplies = [
    "Hi! I'm interested in this campaign! ✨",
    "Please find my media kit and pricing card attached 📄",
    "Uploaded the final draft reel for your team's review! 🎬",
    "Let me know if you need any adjustments to the hook or caption 🙌"
  ];

  // Quick emojis
  const quickEmojis = ["👍", "❤️", "🔥", "✨", "🙌", "🤩", "🤝", "🚀"];

  // Select conversation
  const handleSelectConversation = (convId: string) => {
    setActiveConvId(convId);
    setMobileInThread(true);
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full md:flex-none md:h-[calc(100dvh-7rem)] max-w-7xl mx-auto rounded-none md:rounded-3xl border-0 md:border border-white/10 bg-[#08090d] overflow-hidden shadow-2xl overscroll-none w-full min-w-0">
      
      {/* Split-Screen Container */}
      <div className="flex flex-1 min-h-0 overflow-hidden relative w-full">

        {/* ========================================================
            LEFT COLUMN: CONVERSATION LIST (Desktop + Mobile list)
           ======================================================== */}
        <div 
          className={`
            w-full md:w-80 lg:w-96 border-r border-white/10 bg-[#0c0d15] flex flex-col shrink-0 h-full overflow-hidden transition-all duration-300
            ${mobileInThread ? 'hidden md:flex' : 'flex'}
          `}
        >
          {/* Top Header */}
          <div className="p-3.5 sm:p-4 border-b border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Link
                  href="/influencer"
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white transition-colors"
                  title="Back to Dashboard"
                >
                  <ArrowLeft className="w-4 h-4" />
                </Link>
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-lg font-medium text-white tracking-tight">
                    Chats
                  </h1>
                  {totalUnread > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#f0449b] text-white shadow-sm shadow-pink-500/30">
                      {totalUnread}
                    </span>
                  )}
                </div>
              </div>

              {/* Action Icons */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowSearchInput(!showSearchInput)}
                  className={`p-2 rounded-xl transition-colors ${showSearchInput ? 'bg-[#be32ff]/20 text-[#be32ff]' : 'hover:bg-white/10 text-neutral-400 hover:text-white'}`}
                  title="Search messages"
                >
                  <Search className="w-4 h-4" />
                </button>
                <Link
                  href="/influencer/brand-deals"
                  className="p-2 rounded-xl hover:bg-white/10 text-neutral-400 hover:text-white transition-colors"
                  title="Explore new brand deals"
                >
                  <Briefcase className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Collapsible Search Input */}
            {showSearchInput && (
              <div className="relative animate-in fade-in slide-in-from-top-1 duration-200">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search brands, messages..."
                  className="w-full h-8 pl-8 pr-7 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#be32ff]"
                  autoFocus
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}

            {/* Category Filter Pills (Horizontally Expanded) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs font-medium touch-pan-x overscroll-contain w-full max-w-full min-w-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              {/* All */}
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`px-5 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap text-xs font-medium shrink-0 ${
                  activeCategory === 'all'
                    ? 'bg-[#f0449b] text-white shadow-md shadow-pink-500/20'
                    : 'bg-white/5 text-neutral-400 hover:text-white hover:bg-white/10'
                }`}
              >
                All
              </button>

              {/* Brands */}
              <button
                type="button"
                onClick={() => setActiveCategory('brands')}
                className={`px-5 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap text-xs font-medium shrink-0 ${
                  activeCategory === 'brands'
                    ? 'bg-[#f0449b] text-white shadow-md shadow-pink-500/20'
                    : 'bg-white/5 text-neutral-400 hover:text-white hover:bg-white/10'
                }`}
              >
                Brands
              </button>

              {/* Collaborations */}
              <button
                type="button"
                onClick={() => setActiveCategory('collaborations')}
                className={`px-5 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap text-xs font-medium shrink-0 ${
                  activeCategory === 'collaborations'
                    ? 'bg-[#f0449b] text-white shadow-md shadow-pink-500/20'
                    : 'bg-white/5 text-neutral-400 hover:text-white hover:bg-white/10'
                }`}
              >
                Collaborations
              </button>

              {/* Unread */}
              <button
                type="button"
                onClick={() => setActiveCategory('unread')}
                className={`px-5 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap text-xs font-medium shrink-0 flex items-center gap-1 ${
                  activeCategory === 'unread'
                    ? 'bg-[#f0449b] text-white shadow-md shadow-pink-500/20'
                    : 'bg-white/5 text-neutral-400 hover:text-white hover:bg-white/10'
                }`}
              >
                <span>Unread</span>
                {totalUnread > 0 && <span className="text-[11px]">({totalUnread})</span>}
              </button>
            </div>
          </div>

          {/* Conversation List */}
          <div data-lenis-prevent className="flex-1 overflow-y-auto divide-y divide-white/5 scrollbar-thin scrollbar-thumb-white/10 overscroll-contain touch-pan-y">
            {loading ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="flex items-center gap-3 p-2 rounded-xl animate-pulse">
                    <div className="w-11 h-11 rounded-full bg-white/10" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3.5 bg-white/10 rounded w-1/3" />
                      <div className="h-3 bg-white/5 rounded w-3/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <MessageSquare className="w-8 h-8 text-neutral-500 mx-auto" />
                <p className="text-xs font-medium text-white">No chats found</p>
                <p className="text-[11px] text-neutral-400 font-normal">
                  {searchQuery ? 'Try another search keyword' : 'Apply to brand deals to initiate conversations'}
                </p>
                <Link
                  href="/influencer/brand-deals"
                  className="inline-block mt-2 px-3.5 py-1.5 rounded-full bg-[#be32ff]/20 hover:bg-[#be32ff]/30 text-[#d87aff] text-xs font-medium transition-colors"
                >
                  Explore Brand Deals
                </Link>
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const isActive = conv.id === activeConvId;
                return (
                  <button
                    key={conv.id}
                    onClick={() => handleSelectConversation(conv.id)}
                    type="button"
                    className={`
                      w-full text-left p-3.5 transition-all flex items-start gap-3 cursor-pointer group relative
                      ${isActive
                        ? isLight
                          ? 'bg-purple-50/90 border-l-4 border-l-[#f0449b]'
                          : 'bg-[#181926] border-l-4 border-l-[#f0449b]'
                        : 'hover:bg-white/[0.03]'}
                    `}
                  >
                    {/* Brand Logo with Online Status */}
                    <div className="relative shrink-0">
                      {conv.business_logo ? (
                        <img
                          src={conv.business_logo}
                          alt={conv.business_name}
                          loading="lazy"
                          decoding="async"
                          className="w-11 h-11 rounded-full object-cover border border-white/10 shadow-sm"
                          onError={(e) => {
                            const target = e.currentTarget;
                            target.style.display = 'none';
                            const fallback = target.nextElementSibling as HTMLElement | null;
                            if (fallback) fallback.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      {/* Fallback avatar initial if image missing */}
                      <div
                        style={{ display: conv.business_logo ? 'none' : 'flex' }}
                        className="w-11 h-11 rounded-full bg-gradient-to-tr from-purple-700 to-pink-600 items-center justify-center font-medium text-sm text-white border border-white/10"
                      >
                        {conv.business_name.charAt(0)}
                      </div>

                      {/* Online indicator */}
                      {conv.is_online && (
                        <span 
                          className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#0c0d15]"
                          title="Online now"
                        />
                      )}
                    </div>

                    {/* Middle Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className={`text-xs font-medium truncate ${isActive ? 'text-white' : 'text-neutral-200 group-hover:text-white'}`}>
                            {conv.business_name}
                          </span>
                          {conv.is_verified && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#38bdf8] shrink-0 fill-[#38bdf8]/10" />
                          )}
                        </div>
                        <span className="text-[10px] text-neutral-400 shrink-0 font-normal">
                          {conv.last_message_at}
                        </span>
                      </div>

                      {/* Campaign tag if exists */}
                      {conv.campaign_name && (
                        <div className="text-[10px] text-[#be32ff] truncate font-normal mb-0.5">
                          {conv.campaign_name}
                        </div>
                      )}

                      {/* Last Message Snippet */}
                      <p className={`text-[11px] truncate leading-snug ${conv.unread_count > 0 ? 'text-white font-medium' : 'text-neutral-400'}`}>
                        {conv.last_message}
                      </p>
                    </div>

                    {/* Unread badge */}
                    {conv.unread_count > 0 && (
                      <span className="self-center px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-[#f0449b] text-white shrink-0 shadow-sm shadow-pink-500/30">
                        {conv.unread_count}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* ========================================================
            RIGHT COLUMN: ACTIVE CHAT THREAD (Desktop + Mobile)
           ======================================================== */}
        <div 
          className={`
            flex-1 bg-[#090a12] flex flex-col min-w-0 h-full overflow-hidden
            ${mobileInThread ? 'flex' : 'hidden md:flex'}
          `}
        >
          {activeConversation ? (
            <>
              {/* Active Conversation Top Bar */}
              <div className="h-14 sm:h-16 px-3.5 sm:px-4 border-b border-white/10 bg-[#0c0d17]/90 backdrop-blur-md flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  {/* Mobile Back Button */}
                  <button
                    type="button"
                    onClick={() => setMobileInThread(false)}
                    className="md:hidden p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white transition-colors shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>

                  {/* Brand Avatar */}
                  <div className="relative shrink-0">
                    <img
                      src={activeConversation.business_logo}
                      alt={activeConversation.business_name}
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border border-white/10"
                    />
                    {activeConversation.is_online && (
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-[#090a12]" />
                    )}
                  </div>

                  {/* Brand Details */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-xs sm:text-sm font-medium text-white truncate">
                        {activeConversation.business_name}
                      </h2>
                      {activeConversation.is_verified && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#38bdf8] shrink-0 fill-[#38bdf8]/10" />
                      )}
                    </div>
                    <p className="text-[10px] text-neutral-400 truncate font-normal">
                      {activeConversation.business_category || 'Brand Partner'} &bull; Active Now
                    </p>
                  </div>
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-1 relative">
                  {/* Toggle Campaign Info Drawer */}
                  {activeConversation.campaign_name && (
                    <button
                      type="button"
                      onClick={() => setShowCampaignDetails(!showCampaignDetails)}
                      className={`h-8 px-2 sm:px-2.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${showCampaignDetails ? 'bg-[#be32ff]/20 text-[#d87aff] border border-[#be32ff]/40' : 'bg-white/5 hover:bg-white/10 text-neutral-300'}`}
                      title="Campaign Brief"
                    >
                      <Briefcase className="w-3.5 h-3.5 shrink-0" />
                      <span className="hidden sm:inline">Campaign Brief</span>
                    </button>
                  )}

                  {/* Dedicated Voice Call Action */}
                  <button
                    type="button"
                    onClick={() => setShowCallModal(true)}
                    className="p-2 rounded-xl hover:bg-white/10 text-neutral-300 hover:text-white transition-colors shrink-0 cursor-pointer active:scale-95"
                    title="Voice Call Representative"
                  >
                    <Phone className="w-4 h-4 text-emerald-400" />
                  </button>

                  {/* Three-dots Menu Action & Dropdown */}
                  <div className="relative">
                    <button
                      ref={moreMenuButtonRef}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowMoreMenu((prev) => !prev);
                      }}
                      className={`p-2 rounded-xl transition-colors shrink-0 cursor-pointer ${showMoreMenu ? 'bg-white/15 text-white' : 'hover:bg-white/10 text-neutral-300 hover:text-white'}`}
                      title="More Options"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>

                    {/* Contextual Dropdown Menu */}
                    {showMoreMenu && (
                      <div
                        ref={moreMenuRef}
                        className="absolute right-0 top-full mt-2 w-56 rounded-2xl bg-[#141525]/95 border border-white/15 shadow-2xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150 backdrop-blur-xl divide-y divide-white/5"
                      >
                        <div className="py-1">
                          <button
                            type="button"
                            onClick={() => {
                              setShowMoreMenu(false);
                              setShowBrandInfoModal(true);
                            }}
                            className="w-full px-3.5 py-2 flex items-center gap-2.5 text-xs text-neutral-200 hover:text-white hover:bg-white/5 transition-colors cursor-pointer text-left"
                          >
                            <Building2 className="w-4 h-4 text-purple-400 shrink-0" />
                            <span>View Brand Profile</span>
                          </button>

                          {activeConversation.campaign_name && (
                            <button
                              type="button"
                              onClick={() => {
                                setShowMoreMenu(false);
                                setShowCampaignDetails((prev) => !prev);
                              }}
                              className="w-full px-3.5 py-2 flex items-center gap-2.5 text-xs text-neutral-200 hover:text-white hover:bg-white/5 transition-colors cursor-pointer text-left"
                            >
                              <Briefcase className="w-4 h-4 text-[#fc9a5d] shrink-0" />
                              <span>{showCampaignDetails ? 'Hide Campaign Brief' : 'View Campaign Brief'}</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setShowMoreMenu(false);
                              setIsMutedNotifications((prev) => !prev);
                            }}
                            className="w-full px-3.5 py-2 flex items-center gap-2.5 text-xs text-neutral-200 hover:text-white hover:bg-white/5 transition-colors cursor-pointer text-left"
                          >
                            {isMutedNotifications ? (
                              <>
                                <Bell className="w-4 h-4 text-emerald-400 shrink-0" />
                                <span>Unmute Notifications</span>
                              </>
                            ) : (
                              <>
                                <BellOff className="w-4 h-4 text-neutral-400 shrink-0" />
                                <span>Mute Notifications</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setShowMoreMenu(false);
                              setShowCallModal(true);
                            }}
                            className="w-full px-3.5 py-2 flex items-center gap-2.5 text-xs text-neutral-200 hover:text-white hover:bg-white/5 transition-colors cursor-pointer text-left"
                          >
                            <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                            <span>Audio Call</span>
                          </button>
                        </div>

                        <div className="py-1">
                          <button
                            type="button"
                            onClick={() => {
                              setShowMoreMenu(false);
                              if (window.confirm("Clear this conversation's messages?")) {
                                setMessages([]);
                              }
                            }}
                            className="w-full px-3.5 py-2 flex items-center gap-2.5 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer text-left"
                          >
                            <Trash2 className="w-4 h-4 shrink-0" />
                            <span>Clear Chat Messages</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Linked Campaign Info Bar (Collapsible or Banner) */}
              {activeConversation.campaign_name && (
                <div className={`border-b border-white/10 bg-[#121320] px-3.5 sm:px-4 py-2 sm:py-2.5 transition-all text-xs shrink-0 ${showCampaignDetails ? 'block' : 'hidden sm:block'}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-md font-medium text-[10px] border ${
                        isLight
                          ? 'bg-purple-100 text-purple-700 border-purple-200'
                          : 'bg-[#be32ff]/20 text-[#d87aff] border-[#be32ff]/30'
                      }`}>
                        {activeConversation.campaign_status || 'Active Deal'}
                      </span>
                      <span className="font-medium text-white truncate">
                        {activeConversation.campaign_name}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] text-neutral-300">
                      {activeConversation.campaign_budget && (
                        <span className="font-medium text-emerald-400">
                          ₹{activeConversation.campaign_budget.toLocaleString('en-IN')} Payout
                        </span>
                      )}
                      <Link
                        href="/influencer/collaborations"
                        className={`font-medium flex items-center gap-0.5 ${
                          isLight ? 'text-purple-700 hover:text-purple-900' : 'text-[#be32ff] hover:text-[#d87aff]'
                        }`}
                      >
                        <span>Collaborations</span>
                        <ChevronRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>

                  {/* Deliverables snippet */}
                  {showCampaignDetails && activeConversation.campaign_deliverables && (
                    <div className="mt-2.5 pt-2 border-t border-white/5 flex flex-wrap gap-2 text-[10px]">
                      <span className="text-neutral-400 font-medium">Deliverables:</span>
                      {activeConversation.campaign_deliverables.map((deliv, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-neutral-300">
                          {deliv}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Message Thread Area */}
              <div 
                data-lenis-prevent
                onClick={() => {
                  if (showEmojiPicker) setShowEmojiPicker(false);
                }}
                className={`flex-1 min-h-0 w-full min-w-0 overflow-y-auto p-3 sm:p-5 space-y-3.5 sm:space-y-4 scrollbar-thin scrollbar-thumb-white/10 overscroll-contain touch-pan-y ${
                  isLight ? 'bg-slate-50/70' : ''
                }`}
              >
                {/* Date separator */}
                <div className="flex items-center justify-center my-2">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-medium border ${
                    isLight
                      ? 'bg-white text-slate-600 border-slate-200 shadow-xs'
                      : 'bg-white/5 text-neutral-400 border-white/5'
                  }`}>
                    Today
                  </span>
                </div>

                {chatError && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-200 mb-2">
                    {chatError}
                  </div>
                )}
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                    <div className="w-12 h-12 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
                      <Sparkles className="w-6 h-6 text-[#be32ff]" />
                    </div>
                    <h3 className="text-sm font-medium text-white">Start the conversation</h3>
                    <p className="text-xs text-neutral-400 max-w-sm">
                      Pitch your creative concepts, ask questions about campaign briefs, or agree on deliverables.
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMe = msg.sender_role === 'influencer' || msg.sender_id === userId;

                    return (
                      <div
                        key={msg.id}
                        className={`flex items-end gap-2.5 ${isMe ? 'justify-end' : 'justify-start'}`}
                      >
                        {/* Business avatar for incoming messages */}
                        {!isMe && (
                          activeConversation.business_logo ? (
                            <img
                              src={activeConversation.business_logo}
                              alt={activeConversation.business_name}
                              className="w-7 h-7 rounded-full object-cover shrink-0 mb-1 border border-white/10"
                            />
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-purple-700 to-pink-600 flex items-center justify-center text-[11px] font-bold text-white shrink-0 mb-1 border border-white/10">
                              {activeConversation.business_name.charAt(0).toUpperCase()}
                            </div>
                          )
                        )}

                        {/* Bubble */}
                        <div
                          className={`
                            max-w-[85%] sm:max-w-md rounded-2xl p-3.5 space-y-1.5 shadow-md
                            ${isMe 
                              ? 'chat-bubble-outgoing bg-gradient-to-r from-[#6b1cb0] via-[#8a2be2] to-[#be32ff] text-white rounded-br-xs' 
                              : isLight
                                ? 'bg-white text-slate-900 border border-slate-200 rounded-bl-xs'
                                : 'bg-[#181926] text-neutral-100 border border-white/10 rounded-bl-xs'
                            }
                          `}
                        >
                          {/* Sender name for business */}
                          {!isMe && (
                            <span className={`text-[10px] font-medium block ${isLight ? 'text-slate-500' : 'text-neutral-400'}`}>
                              {msg.sender_name}
                            </span>
                          )}

                          {/* Message Body */}
                          {msg.text && (
                            <p className={`text-xs leading-relaxed whitespace-pre-wrap select-text break-words [word-break:break-word] ${
                              !isMe && isLight ? 'text-slate-800' : ''
                            }`}>
                              {msg.text}
                            </p>
                          )}

                          {/* Attachments preview */}
                          {msg.attachments && msg.attachments.length > 0 && (
                            <div className="space-y-1.5 pt-1">
                              {msg.attachments.map((att) => (
                                <div
                                  key={att.id}
                                  className={`flex items-center justify-between gap-3 p-2 rounded-xl border text-xs ${
                                    isMe
                                      ? 'chat-attachment-card bg-black/20 border-white/10'
                                      : isLight
                                        ? 'bg-slate-50 border-slate-200'
                                        : 'bg-black/20 border-white/10'
                                  }`}
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <FileText className="w-4 h-4 text-[#fc9a5d] shrink-0" />
                                    <div className="min-w-0">
                                      <p className={`text-[11px] font-medium truncate ${
                                        isMe ? 'text-white' : isLight ? 'text-slate-900' : 'text-white'
                                      }`}>{att.name}</p>
                                      {att.size && (
                                        <span className={`text-[9px] ${
                                          isMe ? 'text-white/75' : isLight ? 'text-slate-500' : 'text-neutral-400'
                                        }`}>{att.size}</span>
                                      )}
                                    </div>
                                  </div>
                                  <a
                                    href={att.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={`p-1 rounded-md ${
                                      isMe
                                        ? 'hover:bg-white/10 text-white/80 hover:text-white'
                                        : isLight
                                          ? 'hover:bg-slate-200 text-slate-600 hover:text-slate-900'
                                          : 'hover:bg-white/10 text-neutral-300 hover:text-white'
                                    }`}
                                    title="View attachment"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                  </a>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Footer: Time + Read receipts */}
                          <div className={`flex items-center justify-end gap-1 text-[9px] ${isMe ? 'text-white/80' : 'text-neutral-500'}`}>
                            <span>{msg.created_at}</span>
                            {isMe && (
                              <span>
                                {msg.read || msg.status === 'read' ? (
                                  <CheckCheck className="w-3 h-3 text-[#38bdf8] stroke-[2.5]" />
                                ) : (
                                  <Check className="w-3 h-3 text-white/70 stroke-[2]" />
                                )}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Attachment Preview Chip */}
              {pendingAttachment && (
                <div className="px-3.5 sm:px-4 py-2 bg-[#141525] border-t border-white/10 flex items-center justify-between text-xs shrink-0">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#fc9a5d]" />
                    <span className="font-medium text-white">{pendingAttachment.name}</span>
                    <span className="text-[10px] text-neutral-400">({pendingAttachment.size})</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPendingAttachment(null)}
                    className="p-1 hover:bg-white/10 rounded text-neutral-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Bottom Message Input Bar */}
              <div className="p-2.5 sm:p-4 pb-[max(0.65rem,env(safe-area-inset-bottom))] border-t border-white/10 bg-[#0c0d17] relative shrink-0">
                {/* Emoji Picker Popup */}
                {showEmojiPicker && (
                  <div 
                    ref={emojiPickerRef}
                    className="absolute bottom-16 left-3 right-3 sm:right-auto sm:left-4 p-2.5 rounded-2xl bg-[#161726] border border-white/15 shadow-xl flex items-center justify-around sm:justify-start gap-1.5 sm:gap-2 z-20 animate-in fade-in slide-in-from-bottom-2"
                  >
                    {quickEmojis.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => {
                          setMessageInput(prev => prev + emoji);
                          setShowEmojiPicker(false);
                          chatInputRef.current?.focus();
                        }}
                        className="text-lg hover:scale-125 transition-transform p-1 cursor-pointer"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                  className="flex items-center gap-1.5 sm:gap-2 w-full min-w-0"
                >
                  {/* Native Hidden File Input for File Explorer */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    onChange={handleFileSelect}
                  />

                  {/* Attachment Button */}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2.5 rounded-xl hover:bg-white/10 text-neutral-400 hover:text-white transition-colors cursor-pointer shrink-0"
                    title="Attach file"
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>

                  {/* Input field */}
                  <div className="flex-1 min-w-0 relative">
                    <input
                      ref={chatInputRef}
                      type="text"
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      onClick={() => {
                        if (showEmojiPicker) setShowEmojiPicker(false);
                      }}
                      onFocus={() => {
                        if (showEmojiPicker) setShowEmojiPicker(false);
                      }}
                      placeholder="Type a message..."
                      className="w-full h-11 pl-4 pr-10 rounded-full bg-white/5 border border-white/10 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#be32ff] transition-colors"
                    />
                    {/* Emoji toggle inside input */}
                    <button
                      ref={emojiButtonRef}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowEmojiPicker(prev => !prev);
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white transition-colors"
                      title="Insert emoji"
                    >
                      <Smile className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Send Button (Gradient circle button) */}
                  <button
                    type="submit"
                    disabled={(!messageInput.trim() && !pendingAttachment) || sending}
                    className="w-11 h-11 rounded-full bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center shadow-lg shadow-purple-500/20 cursor-pointer shrink-0 transition-transform active:scale-95"
                    title="Send message"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </>
          ) : (
            /* Empty State: No active conversation */
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#fc9a5d]/20 via-[#f0449b]/20 to-[#be32ff]/20 border border-white/10 flex items-center justify-center">
                <MessageSquare className="w-8 h-8 text-[#be32ff]" />
              </div>
              <div className="space-y-1 max-w-sm">
                <h2 className="text-lg font-medium text-white">Your Conversations Start Here</h2>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Select a brand from the list on the left to review messages, negotiate sponsorship rates, or submit campaign deliverables.
                </p>
              </div>
              <Link
                href="/influencer/brand-deals"
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] text-white font-medium text-xs shadow-lg shadow-purple-500/30 hover:scale-105 transition-transform"
              >
                Explore Brand Deals &rarr;
              </Link>
            </div>
          )}
        </div>

      </div>

      {/* ========================================================
          VOICE CALL MODAL (Simulated Encrypted Call)
         ======================================================== */}
      {showCallModal && activeConversation && (
        <div data-lenis-prevent className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-sm max-h-[90vh] overflow-y-auto overscroll-contain custom-scrollbar rounded-3xl bg-[#0e0f1a] border border-white/15 p-6 shadow-2xl flex flex-col items-center text-center relative">
            {/* Ambient background glow */}
            <div className="absolute -top-24 -left-24 w-48 h-48 bg-[#be32ff]/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-[#f0449b]/20 rounded-full blur-3xl pointer-events-none" />

            {/* Top Close Button */}
            <button
              type="button"
              onClick={() => setShowCallModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Shield / Security header */}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-medium text-emerald-400 mb-6">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Encrypted Voice Call</span>
            </div>

            {/* Brand Avatar with pulsating call rings */}
            <div className="relative my-4 flex items-center justify-center">
              {callStatus === 'ringing' && (
                <>
                  <div className="absolute w-28 h-28 rounded-full border border-purple-500/40 animate-ping opacity-75" />
                  <div className="absolute w-36 h-36 rounded-full border border-pink-500/20 animate-pulse" />
                </>
              )}
              {callStatus === 'connected' && (
                <div className="absolute w-28 h-28 rounded-full bg-gradient-to-tr from-[#fc9a5d]/30 via-[#f0449b]/30 to-[#be32ff]/30 animate-pulse" />
              )}
              <img
                src={activeConversation.business_logo}
                alt={activeConversation.business_name}
                className="w-20 h-20 rounded-full object-cover border-2 border-white/20 shadow-xl relative z-10"
              />
            </div>

            {/* Brand Name & Details */}
            <h3 className="text-base font-medium text-white mt-2">
              {activeConversation.business_name}
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              {activeConversation.business_category || 'Brand Partner'}
            </p>

            {/* Status & Timer */}
            <div className="mt-3">
              {callStatus === 'ringing' ? (
                <span className="text-xs font-medium text-neutral-400 flex items-center gap-1.5 justify-center">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  Ringing...
                </span>
              ) : (
                <span className="text-xs font-mono font-medium text-emerald-400 flex items-center gap-1.5 justify-center">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  {formatCallTime(callDuration)}
                </span>
              )}
            </div>

            {/* In-Call Controls */}
            <div className="flex items-center justify-center gap-4 mt-8 w-full">
              {/* Mute Button */}
              <button
                type="button"
                onClick={() => setIsCallMuted(!isCallMuted)}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer ${isCallMuted ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-white/10 hover:bg-white/15 text-white'}`}
                title={isCallMuted ? 'Unmute' : 'Mute'}
              >
                {isCallMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>

              {/* End Call Button */}
              <button
                type="button"
                onClick={() => setShowCallModal(false)}
                className="w-14 h-14 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-lg shadow-rose-600/30 transition-transform active:scale-95 cursor-pointer"
                title="End call"
              >
                <Phone className="w-6 h-6 rotate-[135deg]" />
              </button>

              {/* Speaker Button */}
              <button
                type="button"
                onClick={() => setIsSpeakerOn(!isSpeakerOn)}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer ${isSpeakerOn ? 'bg-purple-500/20 text-[#be32ff] border border-purple-500/30' : 'bg-white/10 hover:bg-white/15 text-white'}`}
                title={isSpeakerOn ? 'Speaker Off' : 'Speaker On'}
              >
                {isSpeakerOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          BRAND PROFILE & INFO MODAL
         ======================================================== */}
      {showBrandInfoModal && activeConversation && (
        <div data-lenis-prevent className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto overscroll-contain custom-scrollbar rounded-3xl bg-[#0f101d] border border-white/15 p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setShowBrandInfoModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3.5 mb-5">
              <img
                src={activeConversation.business_logo}
                alt={activeConversation.business_name}
                className="w-14 h-14 rounded-full object-cover border border-white/10"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-base font-medium text-white">{activeConversation.business_name}</h3>
                  {activeConversation.is_verified && <CheckCircle2 className="w-4 h-4 text-[#38bdf8]" />}
                </div>
                <p className="text-xs text-neutral-400">{activeConversation.business_category || 'Verified Brand'}</p>
              </div>
            </div>

            <div className="space-y-3 text-xs bg-white/5 p-4 rounded-2xl border border-white/5">
              <div className="flex justify-between items-center py-1 border-b border-white/5">
                <span className="text-neutral-400">Partner Status</span>
                <span className="font-medium text-emerald-400">Active &bull; Verified Partner</span>
              </div>
              {activeConversation.campaign_name && (
                <div className="flex justify-between items-center py-1 border-b border-white/5">
                  <span className="text-neutral-400">Current Campaign</span>
                  <span className="font-medium text-[#d87aff]">{activeConversation.campaign_name}</span>
                </div>
              )}
              {activeConversation.campaign_budget && (
                <div className="flex justify-between items-center py-1 border-b border-white/5">
                  <span className="text-neutral-400">Campaign Payout</span>
                  <span className="font-medium text-emerald-400">₹{activeConversation.campaign_budget.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between items-center py-1">
                <span className="text-neutral-400">Messaging Support</span>
                <span className="text-white">Direct End-to-End</span>
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowBrandInfoModal(false);
                  setShowCallModal(true);
                }}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] text-white font-medium text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg hover:opacity-95 transition-opacity"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Representative</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



export default function InfluencerChatsPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 rounded-full border-2 border-[#be32ff] border-t-transparent animate-spin" />
      </div>
    }>
      <InfluencerChatsContent />
    </Suspense>
  );
}
