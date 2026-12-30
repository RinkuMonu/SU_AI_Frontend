"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Briefcase, 
  Search, 
  Filter, 
  ArrowRight, 
  Heart, 
  Sparkles, 
  CheckCircle2, 
  Calendar, 
  Clock, 
  Send, 
  X, 
  Building2, 
  Tag, 
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  ShieldCheck,
  Check
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useAuth } from '@/components/auth/AuthProvider';
import { chatService } from '@/services/chat.service';
import influencerService, { InfluencerProfile } from '@/services/influencer.service';

interface BrandDeal {
  id: string;
  business_id?: string;
  campaign_id?: string;
  brand_name: string;
  brand_logo: string;
  campaign_title: string;
  cover_image: string;
  category: string;
  format: string;
  payout_min: number;
  payout_max: number;
  payout_range: string;
  deliverables: string[];
  slots_left: number;
  deadline: string;
  description: string;
  is_verified: boolean;
  saved?: boolean;
}

const CATEGORIES = ['All', 'Fashion', 'Beauty', 'Lifestyle', 'Fitness', 'Tech'];

export default function BrandDealsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const userId = user?.id || (user as any)?._id;

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBudget, setSelectedBudget] = useState('All');
  const [savedDealIds, setSavedDealIds] = useState<string[]>([]);
  const [profile, setProfile] = useState<InfluencerProfile | null>(null);

  // Pitch Modal State
  const [pitchDeal, setPitchDeal] = useState<BrandDeal | null>(null);
  const [proposedBudget, setProposedBudget] = useState('');
  const [pitchMessage, setPitchMessage] = useState('');
  const [submittingPitch, setSubmittingPitch] = useState(false);
  const [pitchSuccess, setPitchSuccess] = useState(false);

  const [dealsCatalog, setDealsCatalog] = useState<BrandDeal[]>([]);
  const [loadingDeals, setLoadingDeals] = useState(true);
  const [pitchError, setPitchError] = useState<string | null>(null);

  useEffect(() => {
    setLoadingDeals(true);
    Promise.allSettled([
      influencerService.getMyProfile(),
      influencerService.getOpportunities({ limit: 20 }),
      influencerService.getRecommendedBusinesses({ limit: 12 }),
    ]).then(([profRes, oppRes, bizRes]) => {
      if (profRes.status === 'fulfilled' && profRes.value?.success && profRes.value.data) {
        setProfile(profRes.value.data);
      }
      const mapped: BrandDeal[] = [];
      const saved: string[] = [];
      if (oppRes.status === 'fulfilled' && Array.isArray(oppRes.value?.data?.items)) {
        for (const item of oppRes.value.data.items) {
          const budget = Number(item.campaign?.budget || 0);
          const oppId = item.id;
          mapped.push({
            id: oppId,
            business_id: item.business?.id,
            campaign_id: item.campaign?.id || item.id,
            brand_name: item.business?.name || 'Business Partner',
            brand_logo: item.business?.logo || '',
            campaign_title: item.campaign?.title || 'Collaboration Campaign',
            cover_image: item.business?.logo || 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=600&q=80',
            category: item.business?.category || item.campaign?.niche?.[0] || 'Lifestyle',
            format: (item.campaign?.platforms || ['Instagram']).join(', '),
            payout_min: budget,
            payout_max: budget,
            payout_range: item.campaign?.budget_display || (budget > 0 ? `₹${budget.toLocaleString('en-IN')}` : 'Open Brief'),
            deliverables: item.campaign?.deliverables?.length ? item.campaign.deliverables : ['1 Dedicated Deliverable'],
            slots_left: 1,
            deadline: item.campaign?.duration || 'Open',
            description: item.campaign?.description || item.business?.description || 'Brand collaboration opportunity.',
            is_verified: true,
          });
        }
      }
      if (bizRes.status === 'fulfilled' && Array.isArray(bizRes.value?.data?.businesses)) {
        for (const biz of bizRes.value.data.businesses) {
          const bId = biz.business_id || biz.id;
          if (biz.is_saved && bId) saved.push(bId);
          if (!mapped.some((m) => m.id === bId || m.business_id === bId)) {
            mapped.push({
              id: bId,
              business_id: bId,
              brand_name: biz.business_name,
              brand_logo: biz.logo_url || '',
              campaign_title: biz.tagline || `${biz.business_name} Partnership`,
              cover_image: biz.logo_url || 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=600&q=80',
              category: biz.category || 'Lifestyle',
              format: 'Collaboration',
              payout_min: 0,
              payout_max: 0,
              payout_range: 'Open Brief',
              deliverables: ['1 Dedicated Deliverable'],
              slots_left: 1,
              deadline: 'Open',
              description: biz.description || `Collaborate with ${biz.business_name}.`,
              is_verified: Boolean(biz.is_verified),
              saved: Boolean(biz.is_saved),
            });
          }
        }
      }
      if (saved.length > 0) setSavedDealIds(saved);
      setDealsCatalog(mapped);
    }).finally(() => setLoadingDeals(false));
  }, []);

  const toggleSave = async (dealId: string) => {
    const isSaved = savedDealIds.includes(dealId);
    setSavedDealIds(prev =>
      isSaved ? prev.filter(id => id !== dealId) : [...prev, dealId]
    );
    try {
      if (isSaved) {
        await influencerService.unsaveBusiness(dealId);
      } else {
        await influencerService.saveBusiness(dealId);
      }
    } catch {}
  };

  const handleOpenPitch = (deal: BrandDeal) => {
    setPitchDeal(deal);
    setProposedBudget(deal.payout_min.toString());
    setPitchMessage(`Hi ${deal.brand_name} Team! I love your campaign for "${deal.campaign_title}". My audience engages deeply with this content style and I would love to create an authentic showcase for you.`);
    setPitchSuccess(false);
    setPitchError(null);
  };

  const handleSubmitPitch = async () => {
    if (!pitchDeal || submittingPitch) return;
    setSubmittingPitch(true);
    setPitchError(null);

    try {
      const budgetNum = parseInt(proposedBudget.replace(/[^0-9]/g, '')) || pitchDeal.payout_min || 0;
      await influencerService.sendInfluencerCollaborationRequest({
        business_id: pitchDeal.business_id || pitchDeal.id,
        campaign_id: pitchDeal.campaign_id,
        collaboration_title: pitchDeal.campaign_title,
        message: pitchMessage.trim(),
        collaboration_type: 'Paid Collaboration',
        proposed_budget: budgetNum,
        deliverables: pitchDeal.deliverables,
      });

      setPitchSuccess(true);
      setTimeout(() => {
        setPitchDeal(null);
        router.push('/influencer/collaborations');
      }, 1200);
    } catch (err: any) {
      setPitchError(err?.response?.data?.detail || err?.message || 'Failed to submit pitch.');
    } finally {
      setSubmittingPitch(false);
    }
  };

  // Filtered Deals from live backend
  const filteredDeals = dealsCatalog.filter(deal => {
    if (selectedCategory !== 'All' && deal.category.toLowerCase() !== selectedCategory.toLowerCase()) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchBrand = deal.brand_name.toLowerCase().includes(q);
      const matchTitle = deal.campaign_title.toLowerCase().includes(q);
      const matchDesc = deal.description.toLowerCase().includes(q);
      if (!matchBrand && !matchTitle && !matchDesc) return false;
    }
    if (selectedBudget === 'under20') return deal.payout_max < 20000;
    if (selectedBudget === '20to35') return deal.payout_max >= 20000 && deal.payout_min <= 35000;
    if (selectedBudget === 'above35') return deal.payout_max > 35000;
    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-300 w-full min-w-0 max-w-full">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-white/10 gap-4 min-w-0 w-full">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              href="/influencer"
              className="p-1 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <h1 className="text-xl sm:text-2xl font-medium text-white tracking-tight flex items-center gap-2">
              <Briefcase className="w-6 h-6 text-[#f0449b]" />
              Brand Deals Marketplace
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-neutral-400">
            Browse verified commercial sponsorships, submit creative proposals, and get hired directly.
          </p>
        </div>

        {/* Quick Links */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/influencer/collaborations"
            className="px-5 py-2.5 sm:px-6 sm:py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs sm:text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center"
          >
            My Collaborations
          </Link>
          <Link
            href="/influencer/chats"
            className="px-5 py-2.5 sm:px-6 sm:py-2.5 rounded-full bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] text-xs sm:text-sm font-medium text-white shadow-md shadow-purple-500/20 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 inline-flex items-center justify-center"
          >
            Open Chats
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="space-y-3 w-full min-w-0 max-w-full">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full min-w-0">
          {/* Search Input */}
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by brand name, campaign, or niche..."
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#0c0d15] border border-white/10 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-[#be32ff] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Budget Select */}
          <div className="relative w-full sm:w-auto shrink-0">
            <select
              value={selectedBudget}
              onChange={(e) => setSelectedBudget(e.target.value)}
              className="w-full sm:w-auto h-11 pl-4 pr-10 rounded-xl bg-[#0c0d15] border border-white/10 text-xs font-medium text-neutral-300 focus:outline-none focus:border-[#be32ff] cursor-pointer appearance-none transition-colors"
            >
              <option value="All">All Payout Ranges</option>
              <option value="under20">Under ₹20,000</option>
              <option value="20to35">₹20,000 – ₹35,000</option>
              <option value="above35">Above ₹35,000</option>
            </select>
            <ChevronDown className="w-4 h-4 text-neutral-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Category Pills */}
        <div className="w-full max-w-full overflow-x-auto pb-1.5 flex items-center gap-2.5 min-w-0 scrollbar-none text-xs sm:text-sm font-medium [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-6 py-2 sm:px-7 sm:py-2.5 rounded-full transition-all cursor-pointer whitespace-nowrap shrink-0 text-xs sm:text-sm font-medium ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] text-white shadow-md shadow-pink-500/20'
                  : 'bg-[#0e0f19] text-neutral-400 hover:text-white border border-white/5 hover:border-white/15'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Deals */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 w-full min-w-0">
        {loadingDeals ? (
          <div className="col-span-full py-16 text-center space-y-2 rounded-2xl bg-[#0c0d15] border border-white/10">
            <p className="text-sm font-medium text-white">Loading brand deals...</p>
            <p className="text-xs text-neutral-400">Fetching live campaign opportunities and verified partners.</p>
          </div>
        ) : filteredDeals.length === 0 ? (
          <div className="col-span-full py-16 text-center space-y-3 rounded-2xl bg-[#0c0d15] border border-white/10">
            <Briefcase className="w-12 h-12 text-neutral-600 mx-auto" />
            <h3 className="text-base font-medium text-white">No Brand Deals Found</h3>
            <p className="text-xs text-neutral-400">
              Try adjusting your search keywords or switching category filters.
            </p>
          </div>
        ) : (
          filteredDeals.map((deal) => {
            const isSaved = savedDealIds.includes(deal.id);

            return (
              <div
                key={deal.id}
                className="rounded-2xl bg-[#0d0e17] border border-white/10 hover:border-purple-500/30 transition-all p-3.5 flex flex-col justify-between group shadow-lg min-w-0 w-full overflow-hidden"
              >
                <div>
                  {/* Top: Brand Logo + Verified + Save Heart */}
                  <div className="flex items-center justify-between pb-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={deal.brand_logo}
                        alt={deal.brand_name}
                        loading="lazy"
                        decoding="async"
                        className="w-8 h-8 rounded-full object-cover border border-white/10 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-medium text-white truncate">{deal.brand_name}</span>
                          {deal.is_verified && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#38bdf8] shrink-0" />
                          )}
                        </div>
                        <span className="text-[10px] text-neutral-500 block truncate">{deal.slots_left} slots left</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleSave(deal.id)}
                      className="p-1.5 rounded-full hover:bg-white/10 text-neutral-400 hover:text-rose-400 transition-colors cursor-pointer shrink-0"
                      title={isSaved ? 'Remove from saved' : 'Save deal'}
                    >
                      <Heart className={`w-4 h-4 ${isSaved ? 'text-rose-500 fill-rose-500' : ''}`} />
                    </button>
                  </div>

                  {/* Campaign Image Cover */}
                  <div className="relative h-44 rounded-xl overflow-hidden mb-3 border border-white/5 w-full min-w-0">
                    <img
                      src={deal.cover_image}
                      alt={deal.campaign_title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                    
                    {/* Badge on cover */}
                    <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-medium text-white border border-white/10">
                      {deal.deadline}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div className="space-y-1.5">
                    <h3 className="text-sm font-medium text-white group-hover:text-purple-300 transition-colors">
                      {deal.campaign_title}
                    </h3>
                    <p className="text-[11px] text-neutral-400 line-clamp-2 leading-relaxed font-normal">
                      {deal.description}
                    </p>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-2.5">
                    <span className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] font-normal text-neutral-300 border border-white/10">
                      {deal.category}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] font-normal text-neutral-300 border border-white/10">
                      {deal.format}
                    </span>
                  </div>

                  {/* Deliverables snippet */}
                  <div className="pt-2 text-[10px] text-neutral-400 space-y-0.5">
                    {deal.deliverables.map((deliv, idx) => (
                      <div key={idx} className="flex items-center gap-1 text-neutral-300">
                        <span className="w-1 h-1 rounded-full bg-[#be32ff]" />
                        <span className="truncate">{deliv}</span>
                      </div>
                    ))}
                  </div>

                  {/* Payout */}
                  <div className="pt-3">
                    <span className="text-xs font-medium text-white">
                      {deal.payout_range}
                    </span>
                  </div>
                </div>

                {/* Apply Button */}
                <div className="pt-3 mt-3 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => handleOpenPitch(deal)}
                    className="w-full h-9 rounded-full bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] hover:opacity-95 text-white font-medium text-xs shadow-md shadow-purple-500/20 flex items-center justify-center gap-1.5 transition-all cursor-pointer hover:scale-[1.02]"
                  >
                    <span>Apply Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Pitch Proposal Modal */}
      {pitchDeal && (
        <Dialog open={!!pitchDeal} onOpenChange={() => setPitchDeal(null)}>
          <DialogContent className="sm:max-w-md bg-[#0e0f19] border border-white/10 text-white rounded-2xl p-6">
            <DialogHeader className="space-y-1">
              <DialogTitle className="text-base sm:text-lg font-medium flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#f0449b]" />
                Apply to {pitchDeal.brand_name}
              </DialogTitle>
              <DialogDescription className="text-xs text-neutral-400 font-normal">
                {pitchDeal.campaign_title} &bull; Budget: {pitchDeal.payout_range}
              </DialogDescription>
            </DialogHeader>

            {pitchSuccess ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 mx-auto flex items-center justify-center">
                  <Check className="w-6 h-6 stroke-[3]" />
                </div>
                <h3 className="text-sm font-medium text-white">Pitch Proposal Sent!</h3>
                <p className="text-xs text-neutral-400 font-normal">
                  Opening your chat thread with {pitchDeal.brand_name}...
                </p>
              </div>
            ) : (
              <div className="space-y-4 pt-2">
                {/* Proposed Budget */}
                <div>
                  <label className="text-[11px] font-medium text-neutral-300 block mb-2.5">
                    Your Proposed Fee (₹ INR)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={proposedBudget}
                    onKeyDown={(e) => {
                      if (
                        !/^[0-9]$/.test(e.key) &&
                        !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End'].includes(e.key) &&
                        !e.ctrlKey && !e.metaKey
                      ) {
                        e.preventDefault();
                      }
                    }}
                    onChange={(e) => {
                      const clean = e.target.value.replace(/[^0-9]/g, '');
                      setProposedBudget(clean);
                    }}
                    className="w-full h-11 px-4 rounded-xl bg-white/5 border border-white/10 text-xs sm:text-sm text-white focus:outline-none focus:border-[#be32ff]"
                    placeholder="Enter amount in ₹ (numbers only)"
                  />
                  <span className="text-[10px] text-neutral-500 mt-1.5 block font-normal">
                    Recommended range: {pitchDeal.payout_range}
                  </span>
                </div>

                {/* Pitch Message */}
                <div>
                  <label className="text-[11px] font-medium text-neutral-300 block mb-2.5">
                    Pitch &amp; Creative Concept
                  </label>
                  <textarea
                    rows={4}
                    value={pitchMessage}
                    onChange={(e) => setPitchMessage(e.target.value)}
                    className="w-full p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white focus:outline-none focus:border-[#be32ff] resize-none"
                    placeholder="Describe your hook, angle, and why your audience is the perfect match..."
                  />
                </div>

                {/* Deliverables Confirmation */}
                <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 text-[11px] space-y-1">
                  <span className="text-neutral-400 font-medium block">Required Deliverables:</span>
                  {pitchDeal.deliverables.map((deliv, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-neutral-300">
                      <Check className="w-3 h-3 text-[#be32ff]" />
                      <span>{deliv}</span>
                    </div>
                  ))}
                </div>

                {pitchError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
                    {pitchError}
                  </div>
                )}

                {/* Submit button */}
                <button
                  type="button"
                  onClick={handleSubmitPitch}
                  disabled={submittingPitch || !pitchMessage.trim()}
                  className="w-full h-10 rounded-full bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] hover:opacity-95 disabled:opacity-40 text-white font-medium text-xs shadow-lg shadow-purple-500/20 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submittingPitch ? 'Submitting Proposal...' : 'Submit Pitch & Start Chat'}</span>
                </button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      )}

    </div>
  );
}

