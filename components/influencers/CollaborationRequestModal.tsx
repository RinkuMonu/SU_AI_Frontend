"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Plus,
  X,
  Calendar,
  IndianRupee,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import influencerService, { Campaign } from "@/services/influencer.service";

export interface TargetCreatorSummary {
  id: string;
  user_id?: string;
  fullName: string;
  username: string;
  profile_image?: string;
  niche?: string;
  expectedPricePerPost?: number;
}

interface CollaborationRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  creator: TargetCreatorSummary | null;
  existingCampaigns?: Campaign[];
  onSuccess?: (createdCampaign: Campaign) => void;
}

const DELIVERABLE_SUGGESTIONS = [
  "1 Instagram Reel (45–60s)",
  "2 Instagram Stories with Link",
  "1 YouTube Integration Video",
  "3 High-Res Product Photos",
  "1 LinkedIn Creator Post",
];

export function CollaborationRequestModal({
  open,
  onOpenChange,
  creator,
  existingCampaigns = [],
  onSuccess,
}: CollaborationRequestModalProps) {
  const [campaignTitle, setCampaignTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deliverables, setDeliverables] = useState<string[]>([
    "1 Instagram Reel (45–60s)",
  ]);
  const [newDeliverable, setNewDeliverable] = useState("");
  const [proposedBudget, setProposedBudget] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [additionalRequirements, setAdditionalRequirements] = useState("");

  const [isGeneratingPitch, setIsGeneratingPitch] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const creatorId = creator?.user_id || creator?.id || "";

  // Check for existing pending/active invitation to prevent duplicate spam
  const duplicateRequest = existingCampaigns.find((c) => {
    const matchTarget =
      c.influencer_id === creatorId || (creator?.id && c.influencer_id === creator.id);
    const activeStatuses = new Set([
      "pending",
      "requested",
      "applied",
      "accepted",
      "negotiation",
      "in_progress",
      "active",
    ]);
    return matchTarget && activeStatuses.has(String(c.status || "").toLowerCase());
  });

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      setError(null);
      setSuccessMsg(null);
      setCampaignTitle("");
      setDescription("");
      setDeliverables(["1 Instagram Reel (45–60s)"]);
      setNewDeliverable("");
      setProposedBudget(
        creator?.expectedPricePerPost && creator.expectedPricePerPost > 0
          ? String(creator.expectedPricePerPost)
          : ""
      );
      setStartDate("");
      setEndDate("");
      setAdditionalRequirements("");
    }, 0);
    return () => window.clearTimeout(timer);
  }, [open, creator]);

  const handleAddDeliverable = () => {
    const clean = newDeliverable.trim();
    if (!clean) return;
    if (!deliverables.includes(clean)) {
      setDeliverables((prev) => [...prev, clean]);
    }
    setNewDeliverable("");
  };

  const handleToggleSuggestion = (item: string) => {
    setDeliverables((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleGenerateBrief = async () => {
    if (!creatorId) return;
    setIsGeneratingPitch(true);
    setError(null);
    try {
      const res = await influencerService.generatePitch(creatorId, "Professional");
      if (res?.pitch) {
        setDescription(res.pitch);
      }
    } catch {
      setError("Could not generate an AI brief right now. Please write your brief manually.");
    } finally {
      setIsGeneratingPitch(false);
    }
  };

  const validateForm = (): string | null => {
    if (!creatorId) return "Creator account identifier is missing.";
    if (duplicateRequest) {
      return "An active or pending collaboration request already exists for this creator.";
    }
    if (!campaignTitle.trim() || campaignTitle.trim().length < 3) {
      return "Please enter a campaign title (at least 3 characters).";
    }
    if (!description.trim() || description.trim().length < 15) {
      return "Please provide a clear campaign description (at least 15 characters).";
    }
    if (deliverables.length === 0) {
      return "Please add at least one deliverable.";
    }
    const budgetNum = Number(proposedBudget);
    if (proposedBudget === "" || Number.isNaN(budgetNum) || budgetNum < 0) {
      return "Please enter a valid proposed budget in INR (0 or more).";
    }
    if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
      return "Expected end date cannot be earlier than the start date.";
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await influencerService.sendCollaborationInvite({
        influencer_id: creatorId,
        campaign_title: campaignTitle.trim(),
        description: description.trim(),
        deliverables,
        proposed_budget: Number(proposedBudget),
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        additional_requirements: additionalRequirements.trim() || undefined,
      });

      if (!res?.success || !res?.data) {
        throw new Error("Backend did not confirm invitation creation.");
      }

      setSuccessMsg(
        `Collaboration request sent to ${creator?.fullName || `@${creator?.username}`}.`
      );
      onSuccess?.(res.data);
    } catch (err: unknown) {
      const axiosDetail = (err as { response?: { data?: { detail?: string; message?: string } } })
        ?.response?.data;
      const msg =
        axiosDetail?.detail ||
        axiosDetail?.message ||
        (err instanceof Error ? err.message : "Failed to send collaboration request.");
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#0e101c] border border-white/10 text-white max-w-2xl max-h-[90vh] overflow-y-auto custom-scrollbar">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold text-white">
            <Send className="w-5 h-5 text-[#be32ff]" />
            Send Collaboration Request
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-xs sm:text-sm">
            {creator
              ? `Invite ${creator.fullName} (@${creator.username.replace(/^@+/, "")}) with a structured campaign brief.`
              : "Invite a creator to collaborate with your business."}
          </DialogDescription>
        </DialogHeader>

        {duplicateRequest && (
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-200">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-300">
                Existing Collaboration Request Found
              </p>
              <p className="mt-0.5 text-amber-200/80">
                You already have a request with status{" "}
                <span className="font-semibold uppercase">
                  {String(duplicateRequest.status || "pending")}
                </span>{" "}
                for this creator. Check the Collaborations tab to manage or follow up.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-2 text-xs text-red-200">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-2.5 text-xs text-emerald-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-emerald-300">Invitation Confirmed</p>
              <p className="mt-0.5">{successMsg}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 mt-1">
          {/* Campaign Title */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Campaign Title <span className="text-pink-400">*</span>
            </label>
            <Input
              value={campaignTitle}
              onChange={(e) => setCampaignTitle(e.target.value)}
              placeholder="e.g., Festive Collection Launch Reel"
              disabled={isSubmitting || Boolean(duplicateRequest) || Boolean(successMsg)}
              className="bg-[#151828] border-white/10 text-white placeholder:text-slate-500"
            />
          </div>

          {/* Campaign Description */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300">
                Campaign Description <span className="text-pink-400">*</span>
              </label>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={handleGenerateBrief}
                disabled={isGeneratingPitch || isSubmitting || Boolean(duplicateRequest) || Boolean(successMsg)}
                className="h-7 px-2.5 text-[11px] text-[#d877ff] hover:text-white hover:bg-[#be32ff]/15"
              >
                {isGeneratingPitch ? (
                  <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                ) : (
                  <Sparkles className="w-3 h-3 mr-1" />
                )}
                Draft with AI
              </Button>
            </div>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your product/service, key campaign goals, talking points, and brand tone..."
              disabled={isSubmitting || Boolean(duplicateRequest) || Boolean(successMsg)}
              className="w-full rounded-xl bg-[#151828] border border-white/10 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#be32ff]/50"
            />
          </div>

          {/* Deliverables */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300">
              Deliverables <span className="text-pink-400">*</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {DELIVERABLE_SUGGESTIONS.map((item) => {
                const selected = deliverables.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    disabled={isSubmitting || Boolean(duplicateRequest) || Boolean(successMsg)}
                    onClick={() => handleToggleSuggestion(item)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                      selected
                        ? "bg-[#be32ff]/20 border-[#be32ff]/50 text-white"
                        : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <Input
                value={newDeliverable}
                onChange={(e) => setNewDeliverable(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddDeliverable();
                  }
                }}
                placeholder="Add custom deliverable (e.g., 1 Unboxing Short)"
                disabled={isSubmitting || Boolean(duplicateRequest) || Boolean(successMsg)}
                className="bg-[#151828] border-white/10 text-white placeholder:text-slate-500 h-9 text-xs"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddDeliverable}
                disabled={isSubmitting || Boolean(duplicateRequest) || Boolean(successMsg)}
                className="border-white/15 bg-white/5 text-white hover:bg-white/10 h-9 px-3 shrink-0"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Add
              </Button>
            </div>
            {deliverables.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {deliverables.map((d) => (
                  <Badge
                    key={d}
                    className="bg-white/10 text-slate-200 border-white/10 pl-2.5 pr-1.5 py-1 text-[11px] flex items-center gap-1"
                  >
                    <span>{d}</span>
                    {!successMsg && (
                      <button
                        type="button"
                        onClick={() =>
                          setDeliverables((prev) => prev.filter((item) => item !== d))
                        }
                        className="text-slate-400 hover:text-white ml-1"
                        aria-label={`Remove ${d}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Budget & Timeline */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                <IndianRupee className="w-3.5 h-3.5 text-emerald-400" />
                Proposed Budget (₹) <span className="text-pink-400">*</span>
              </label>
              <Input
                type="number"
                min={0}
                value={proposedBudget}
                onChange={(e) => setProposedBudget(e.target.value)}
                placeholder="e.g., 15000"
                disabled={isSubmitting || Boolean(duplicateRequest) || Boolean(successMsg)}
                className="bg-[#151828] border-white/10 text-white placeholder:text-slate-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Expected Start
              </label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                disabled={isSubmitting || Boolean(duplicateRequest) || Boolean(successMsg)}
                className="bg-[#151828] border-white/10 text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Expected End
              </label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                disabled={isSubmitting || Boolean(duplicateRequest) || Boolean(successMsg)}
                className="bg-[#151828] border-white/10 text-white"
              />
            </div>
          </div>

          {/* Additional Requirements */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Additional Requirements (Optional)
            </label>
            <textarea
              rows={2}
              value={additionalRequirements}
              onChange={(e) => setAdditionalRequirements(e.target.value)}
              placeholder="Usage rights, hashtag guidelines, language preference, or revision terms..."
              disabled={isSubmitting || Boolean(duplicateRequest) || Boolean(successMsg)}
              className="w-full rounded-xl bg-[#151828] border border-white/10 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#be32ff]/50"
            />
          </div>

          <DialogFooter className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              Sent directly via verified backend marketplace API.
            </span>
            <div className="flex items-center gap-2 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="border-white/10 bg-white/5 text-slate-300 hover:text-white"
              >
                {successMsg ? "Close" : "Cancel"}
              </Button>
              {!successMsg && (
                <Button
                  type="submit"
                  disabled={isSubmitting || Boolean(duplicateRequest)}
                  className="bg-gradient-to-r from-[#be32ff] to-[#ec4899] hover:opacity-95 text-white font-semibold border-0"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending Request...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Send Collaboration Request
                    </>
                  )}
                </Button>
              )}
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

