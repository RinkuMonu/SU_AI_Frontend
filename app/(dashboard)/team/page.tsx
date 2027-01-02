"use client";

import { useEffect, useState } from "react";
import { DashboardSkeleton } from "@/components/ui/DashboardSkeleton";
import {
  Users,
  UserPlus,
  Phone,
  Zap,
  Pause,
  Play,
  Trash2,
  Plus,
  ShieldCheck,
  AlertCircle,
  X,
  Palette,
  Check,
} from "lucide-react";
import teamService, { TeamMember, WorkspaceInfo } from "@/services/team.service";
import { listBrandKits } from "@/services/brand.service";
import { BrandKit } from "@/types/brand";

export default function TeamPage() {
  const [workspace, setWorkspace] = useState<WorkspaceInfo | null>(null);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [ownerCredits, setOwnerCredits] = useState(0);
  const [ownerPlan, setOwnerPlan] = useState("FREE");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [allocatedCredits, setAllocatedCredits] = useState("50");
  const [canPublish, setCanPublish] = useState(false);
  const [ownerBrandKits, setOwnerBrandKits] = useState<BrandKit[]>([]);
  const [selectedBrandKitIds, setSelectedBrandKitIds] = useState<string[]>([]);
  const [activeEmployeeKitId, setActiveEmployeeKitId] = useState<string>(() =>
    typeof window !== "undefined" ? localStorage.getItem("su_selected_brand_kit_id") || "" : ""
  );
  const [brandAccessMember, setBrandAccessMember] = useState<TeamMember | null>(null);
  const [brandAccessIds, setBrandAccessIds] = useState<string[]>([]);
  const [brandAccessSaving, setBrandAccessSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [joinPhone, setJoinPhone] = useState("");
  const [joining, setJoining] = useState(false);
  const [topUpMember, setTopUpMember] = useState<TeamMember | null>(null);
  const [topUpAmount, setTopUpAmount] = useState("25");
  const [topUpLoading, setTopUpLoading] = useState(false);
  const [confirmModal, setConfirmModal] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const loadData = async (showLoader = false) => {
    if (showLoader) setLoading(true);
    setError(null);
    try {
      const [ws, kits] = await Promise.all([
        teamService.getWorkspace(),
        listBrandKits().catch(() => [] as BrandKit[]),
      ]);
      setWorkspace(ws);
      setOwnerBrandKits(Array.isArray(kits) ? kits : []);
      if (!ws.is_team_member) {
        const data = await teamService.listMembers();
        setMembers(data.members);
        setOwnerCredits(data.owner_credits_remaining);
        setOwnerPlan(data.owner_plan);
      }
    } catch (e: any) {
      setError(e?.response?.data?.detail || "Failed to load team details.");
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  useEffect(() => {
    void loadData(true);
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await teamService.addMember({
        phone: phone.trim(),
        name: name.trim() || "Employee",
        allocated_credits: Math.max(0, Number(allocatedCredits) || 0),
        can_publish: canPublish,
        allowed_brand_kit_ids: selectedBrandKitIds,
      });
      setPhone("");
      setName("");
      setAllocatedCredits("50");
      setCanPublish(false);
      setSelectedBrandKitIds([]);
      await loadData();
    } catch (e: any) {
      setError(e?.response?.data?.detail || "Failed to add employee.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTopUp = (m: TeamMember) => {
    setTopUpMember(m);
    setTopUpAmount("25");
  };

  const submitTopUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topUpMember) return;
    const amt = Number(topUpAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setError("Please enter a valid positive credit amount.");
      return;
    }
    setError(null);
    setTopUpLoading(true);
    try {
      await teamService.updateMember(topUpMember.id, { add_credits: Math.floor(amt) });
      setTopUpMember(null);
      await loadData();
    } catch (e: any) {
      setError(e?.response?.data?.detail || "Failed to top up credits.");
    } finally {
      setTopUpLoading(false);
    }
  };

  const handleTogglePause = async (m: TeamMember) => {
    setError(null);
    try {
      const nextStatus = m.status === "paused" ? "active" : "paused";
      await teamService.updateMember(m.id, { status: nextStatus });
      await loadData();
    } catch (e: any) {
      setError(e?.response?.data?.detail || "Failed to update member status.");
    }
  };

  const handleTogglePublish = async (m: TeamMember) => {
    setError(null);
    try {
      await teamService.updateMember(m.id, { can_publish: !m.can_publish });
      await loadData();
    } catch (e: any) {
      setError(e?.response?.data?.detail || "Failed to update publish permission.");
    }
  };

  const handleRemove = (m: TeamMember) => {
    setConfirmModal({
      title: "Remove Team Member",
      message: `Remove ${m.name} (${m.phone}) from your team? Their team access will end immediately.`,
      confirmLabel: "Remove",
      onConfirm: async () => {
        await teamService.removeMember(m.id);
        await loadData();
      },
    });
  };

  const handleRespondInvite = async (accept: boolean) => {
    if (!workspace?.pending_invite) return;
    setError(null);
    try {
      await teamService.respondToInvite(workspace.pending_invite.id, accept);
      window.location.reload();
    } catch (e: any) {
      setError(e?.response?.data?.detail || "Failed to respond to invitation.");
    }
  };

  const handleLeaveTeam = () => {
    setConfirmModal({
      title: "Leave Business Team",
      message: "Leave this business team and restore your personal account?",
      confirmLabel: "Leave Team",
      onConfirm: async () => {
        await teamService.leaveTeam();
        window.location.reload();
      },
    });
  };

  const handleJoinByPhone = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setJoining(true);
    try {
      await teamService.joinByPhone(joinPhone.trim());
      window.location.reload();
    } catch (e: any) {
      setError(e?.response?.data?.detail || "No pending invite found for this phone.");
    } finally {
      setJoining(false);
    }
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (workspace?.is_team_member) {
    return (
      <div className="px-2.5 min-[375px]:px-4 sm:px-6 py-4 sm:py-6 max-w-3xl 2xl:max-w-4xl min-[1920px]:max-w-5xl mx-auto w-full space-y-4">
        <div className="rounded-2xl bg-[#101935] border border-[#1e2a4a] p-4 sm:p-6 text-white space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2 text-purple-400 font-semibold text-lg">
              <ShieldCheck className="w-5 h-5" />
              <span>Employee Workspace</span>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              Active Team Member
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div className="bg-[#0c1630] border border-[#1e2a4a] rounded-xl p-3.5">
              <div className="text-[11px] text-slate-400">Business Profile (View-Only)</div>
              <div className="font-semibold text-white mt-0.5">{workspace.brand_name}</div>
            </div>
            <div className="bg-[#0c1630] border border-[#1e2a4a] rounded-xl p-3.5">
              <div className="text-[11px] text-slate-400">Allocated AI Credits</div>
              <div className="font-semibold text-purple-300 mt-0.5">
                {workspace.remaining_credits} / {workspace.allocated_credits} Left
              </div>
            </div>
            <div className="bg-[#0c1630] border border-[#1e2a4a] rounded-xl p-3.5">
              <div className="text-[11px] text-slate-400">Social Publishing</div>
              <div className="font-semibold text-white mt-0.5">
                {workspace.can_publish ? "Can Publish" : "Draft Only"}
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-400">
            You can use all AI creation tools using {workspace.brand_name}&apos;s Brand Kit and your allocated credits.
          </p>

          {ownerBrandKits.length > 0 && (
            <div className="bg-[#0c1630] border border-[#1e2a4a] rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-purple-200">
                  <Palette className="w-4 h-4 text-purple-400" />
                  <span>Your Accessible Brand Kits ({ownerBrandKits.length})</span>
                </div>
                <span className="text-[11px] text-slate-400">Click to set active for AI tools</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {ownerBrandKits.map((kit, idx) => {
                  const kid = String(kit.id || (kit as any)._id || idx);
                  const isActive = activeEmployeeKitId ? activeEmployeeKitId === kid : idx === 0;
                  return (
                    <button
                      key={kid}
                      type="button"
                      onClick={() => {
                        setActiveEmployeeKitId(kid);
                        if (typeof window !== "undefined") {
                          localStorage.setItem("su_selected_brand_kit_id", kid);
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                        isActive
                          ? "bg-purple-600/30 border-purple-400 text-white"
                          : "bg-[#101935] border-[#1e2a4a] text-slate-300 hover:border-purple-500/40"
                      }`}
                    >
                      {isActive && <Check className="w-3 h-3 text-emerald-400" />}
                      <span>{kit.business_name || `Brand Kit ${idx + 1}`}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <div className="pt-1">
            <button
              type="button"
              onClick={handleLeaveTeam}
              className="px-4 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 text-xs font-semibold cursor-pointer"
            >
              Leave Team
            </button>
          </div>
        </div>
        {confirmModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
            <div className="w-full max-w-md rounded-2xl bg-[#101935] border border-[#1e2a4a] p-5 space-y-4 text-white shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold">{confirmModal.title}</h3>
                <button
                  type="button"
                  onClick={() => setConfirmModal(null)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-slate-300">{confirmModal.message}</p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={confirmLoading}
                  onClick={async () => {
                    setConfirmLoading(true);
                    setError(null);
                    try {
                      await confirmModal.onConfirm();
                      setConfirmModal(null);
                    } catch (e: any) {
                      setError(e?.response?.data?.detail || "Action failed.");
                    } finally {
                      setConfirmLoading(false);
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-xs font-semibold text-white cursor-pointer"
                >
                  {confirmLoading ? "Please wait..." : confirmModal.confirmLabel}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="px-2.5 min-[375px]:px-4 sm:px-6 py-4 sm:py-6 max-w-5xl 2xl:max-w-6xl min-[1920px]:max-w-7xl mx-auto w-full space-y-5 sm:space-y-6 text-white">
      {workspace?.pending_invite && (
        <div className="bg-indigo-500/15 border border-indigo-500/40 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-semibold text-indigo-200">
              Team Invitation from {workspace.pending_invite.brand_name}
            </div>
            <p className="text-xs text-slate-300">
              Accepting will switch your account to Employee Mode ({workspace.pending_invite.allocated_credits} AI Credits allocated). Your personal business data stays safe if you leave later.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleRespondInvite(true)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white cursor-pointer"
            >
              Accept &amp; Join
            </button>
            <button
              type="button"
              onClick={() => void handleRespondInvite(false)}
              className="px-4 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-xs font-semibold text-slate-200 cursor-pointer"
            >
              Decline
            </button>
          </div>
        </div>
      )}
      {/* Header + Available Credits */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-[#101935] border border-[#1e2a4a] rounded-2xl p-4 sm:p-5">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-semibold flex items-center gap-2.5">
            <Users className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400 shrink-0" />
            <span>My Team</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-relaxed">
            Add employees by phone number so they can use your Brand Kit (view-only) and allocated AI credits.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-[#0c1630] border border-purple-500/30 rounded-xl px-4 py-2.5 w-full sm:w-auto shrink-0">
          <Zap className="w-5 h-5 text-amber-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] text-slate-400 uppercase tracking-wider truncate">Available Pool ({ownerPlan})</div>
            <div className="text-base sm:text-lg font-bold text-white whitespace-nowrap">{ownerCredits} Credits</div>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 bg-red-500/15 border border-red-500/40 text-red-200 px-4 py-3 rounded-xl text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Add Employee Form */}
      <form
        onSubmit={handleAdd}
        className="bg-[#101935] border border-[#1e2a4a] rounded-2xl p-4 sm:p-5 space-y-4"
      >
        <h2 className="text-base font-semibold flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-purple-400 shrink-0" />
          <span>Add Employee</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 items-end">
          <div className="flex flex-col">
            <label className="block text-xs text-slate-400 mb-1.5 whitespace-nowrap">Phone Number *</label>
            <div className="flex items-center bg-[#0c1630] border border-[#1e2a4a] rounded-xl px-3 h-10">
              <Phone className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="w-full bg-transparent text-sm text-white outline-none"
              />
            </div>
          </div>
          <div className="flex flex-col">
            <label className="block text-xs text-slate-400 mb-1.5 whitespace-nowrap">Employee Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rahul"
              className="w-full bg-[#0c1630] border border-[#1e2a4a] rounded-xl px-3 h-10 text-sm text-white outline-none"
            />
          </div>
          <div className="flex flex-col sm:col-span-2 lg:col-span-1">
            <label className="block text-xs text-slate-400 mb-1.5 whitespace-nowrap truncate">
              Allocate Credits (Max: {ownerCredits})
            </label>
            <input
              type="number"
              min={0}
              max={ownerCredits}
              required
              value={allocatedCredits}
              onChange={(e) => setAllocatedCredits(e.target.value)}
              className="w-full bg-[#0c1630] border border-[#1e2a4a] rounded-xl px-3 h-10 text-sm text-white outline-none"
            />
          </div>
        </div>
        {ownerBrandKits.length > 0 && (
          <div className="space-y-2 pt-1">
            <label className="block text-xs text-slate-400">
              Brand Kit Access ({selectedBrandKitIds.length === 0 ? "All Brand Kits" : `${selectedBrandKitIds.length} Selected`})
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedBrandKitIds([])}
                className={`px-3 py-1.5 rounded-lg text-xs border transition cursor-pointer ${
                  selectedBrandKitIds.length === 0
                    ? "bg-purple-600/30 border-purple-400 text-white font-semibold"
                    : "bg-[#0c1630] border-[#1e2a4a] text-slate-400 hover:text-white"
                }`}
              >
                All Brand Kits
              </button>
              {ownerBrandKits.map((kit, idx) => {
                const kid = String(kit.id || (kit as any)._id || "");
                if (!kid) return null;
                const checked = selectedBrandKitIds.includes(kid);
                return (
                  <button
                    key={kid}
                    type="button"
                    onClick={() =>
                      setSelectedBrandKitIds((prev) =>
                        prev.includes(kid) ? prev.filter((id) => id !== kid) : [...prev, kid]
                      )
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border transition cursor-pointer ${
                      checked
                        ? "bg-purple-600/30 border-purple-400 text-white font-semibold"
                        : "bg-[#0c1630] border-[#1e2a4a] text-slate-300 hover:border-purple-500/40"
                    }`}
                  >
                    {checked && <Check className="w-3 h-3 text-emerald-400" />}
                    <span>{kit.business_name || `Brand Kit ${idx + 1}`}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={canPublish}
              onChange={(e) => setCanPublish(e.target.checked)}
              className="rounded border-slate-600 accent-purple-600"
            />
            Allow employee to publish directly to connected Social Platforms
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-sm font-semibold text-white transition-colors cursor-pointer shrink-0"
          >
            {submitting ? "Adding..." : "Add to Team"}
          </button>
        </div>
      </form>

      {/* Team Members List */}
      <div className="bg-[#101935] border border-[#1e2a4a] rounded-2xl p-5 space-y-3">
        <h2 className="text-base font-semibold">Team Members ({members.length})</h2>
        {members.length === 0 ? (
          <p className="text-sm text-slate-400 py-4">
            No employees added yet. Add an employee using their phone number above.
          </p>
        ) : (
          <div className="space-y-3">
            {members.map((m) => (
              <div
                key={m.id}
                className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5 bg-[#0c1630] border border-[#1e2a4a] rounded-xl p-3.5 sm:p-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-white">{m.name}</span>
                    <span className="text-xs text-slate-400">({m.phone})</span>
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                        m.status === "active"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : m.status === "paused"
                            ? "bg-amber-500/20 text-amber-300"
                            : "bg-slate-600/30 text-slate-300"
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 flex flex-wrap gap-x-3 gap-y-1">
                    <span>Allocated: <strong className="text-slate-200">{m.allocated_credits}</strong></span>
                    <span>Used: <strong className="text-slate-200">{m.used_credits}</strong></span>
                    <span>Remaining: <strong className="text-purple-300">{m.remaining_credits}</strong></span>
                  </div>
                </div>

                <div className="grid grid-cols-2 min-[425px]:flex min-[425px]:flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setBrandAccessMember(m);
                      setBrandAccessIds(m.allowed_brand_kit_ids || []);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/35 text-indigo-200 cursor-pointer"
                  >
                    <Palette className="w-3.5 h-3.5" />
                    {m.allowed_brand_kit_ids && m.allowed_brand_kit_ids.length > 0
                      ? `Brand Kits (${m.allowed_brand_kit_ids.length})`
                      : "All Brand Kits"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(m)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                      m.can_publish
                        ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                        : "bg-slate-800 border-slate-700 text-slate-400"
                    }`}
                  >
                    {m.can_publish ? "Can Publish" : "Draft Only"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTopUp(m)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-200 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Top-Up
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePause(m)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 cursor-pointer"
                  >
                    {m.status === "paused" ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    {m.status === "paused" ? "Resume" : "Pause"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(m)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {/* Join Existing Team by Phone (for Google-login employees) */}
      {members.length === 0 && (
        <form
          onSubmit={handleJoinByPhone}
          className="bg-[#101935] border border-[#1e2a4a] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-end gap-3"
        >
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-white">Were you invited as an Employee?</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              If your Business Owner added your phone number (e.g. after Google login), enter it here to join their team.
            </p>
            <input
              type="tel"
              required
              value={joinPhone}
              onChange={(e) => setJoinPhone(e.target.value)}
              placeholder="Enter your 10-digit phone number"
              className="mt-2 w-full sm:max-w-xs bg-[#0c1630] border border-[#1e2a4a] rounded-xl px-3 py-2 text-sm text-white outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={joining}
            className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold text-white cursor-pointer shrink-0"
          >
            {joining ? "Joining..." : "Join Team"}
          </button>
        </form>
      )}

      {/* Custom Top-Up Credits Modal */}
      {topUpMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <form
            onSubmit={submitTopUp}
            className="w-full max-w-md rounded-2xl bg-[#101935] border border-[#1e2a4a] p-5 space-y-4 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                Top-Up Credits for {topUpMember.name}
              </h3>
              <button
                type="button"
                onClick={() => setTopUpMember(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs text-slate-400">
              Current Remaining: <strong className="text-purple-300">{topUpMember.remaining_credits}</strong> • Owner Pool: <strong className="text-white">{ownerCredits}</strong>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Extra Credits to Add</label>
              <input
                type="number"
                min={1}
                required
                autoFocus
                value={topUpAmount}
                onChange={(e) => setTopUpAmount(e.target.value)}
                className="w-full bg-[#0c1630] border border-[#1e2a4a] focus:border-purple-500 rounded-xl px-3 py-2 text-sm text-white outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTopUpMember(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={topUpLoading}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-xs font-semibold text-white cursor-pointer"
              >
                {topUpLoading ? "Adding..." : "Add Credits"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Assign Brand Kits Modal */}
      {brandAccessMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#101935] border border-[#1e2a4a] p-5 space-y-4 text-white shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">
                Brand Kit Access — {brandAccessMember.name}
              </h3>
              <button
                type="button"
                onClick={() => setBrandAccessMember(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Select 1 or more Brand Kits for this employee, or choose All Brand Kits.
            </p>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              <button
                type="button"
                onClick={() => setBrandAccessIds([])}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs border transition cursor-pointer ${
                  brandAccessIds.length === 0
                    ? "bg-purple-600/25 border-purple-400 text-white font-semibold"
                    : "bg-[#0c1630] border-[#1e2a4a] text-slate-300"
                }`}
              >
                <span>All Brand Kits (Full Access)</span>
                {brandAccessIds.length === 0 && <Check className="w-4 h-4 text-emerald-400" />}
              </button>
              {ownerBrandKits.map((kit, idx) => {
                const kid = String(kit.id || (kit as any)._id || "");
                if (!kid) return null;
                const checked = brandAccessIds.includes(kid);
                return (
                  <button
                    key={kid}
                    type="button"
                    onClick={() =>
                      setBrandAccessIds((prev) =>
                        prev.includes(kid) ? prev.filter((id) => id !== kid) : [...prev, kid]
                      )
                    }
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs border transition cursor-pointer ${
                      checked
                        ? "bg-purple-600/25 border-purple-400 text-white font-semibold"
                        : "bg-[#0c1630] border-[#1e2a4a] text-slate-300"
                    }`}
                  >
                    <span className="truncate">
                      {kit.business_name || `Brand Kit ${idx + 1}`}
                      {kit.business_category ? ` (${kit.business_category})` : ""}
                    </span>
                    {checked && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setBrandAccessMember(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={brandAccessSaving}
                onClick={async () => {
                  setBrandAccessSaving(true);
                  setError(null);
                  try {
                    await teamService.updateMember(brandAccessMember.id, {
                      allowed_brand_kit_ids: brandAccessIds,
                    });
                    setBrandAccessMember(null);
                    await loadData();
                  } catch (e: any) {
                    setError(e?.response?.data?.detail || "Failed to update Brand Kit access.");
                  } finally {
                    setBrandAccessSaving(false);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-xs font-semibold text-white cursor-pointer"
              >
                {brandAccessSaving ? "Saving..." : "Save Access"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Confirm Modal (Remove Member) */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#101935] border border-[#1e2a4a] p-5 space-y-4 text-white shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">{confirmModal.title}</h3>
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-300">{confirmModal.message}</p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={confirmLoading}
                onClick={async () => {
                  setConfirmLoading(true);
                  setError(null);
                  try {
                    await confirmModal.onConfirm();
                    setConfirmModal(null);
                  } catch (e: any) {
                    setError(e?.response?.data?.detail || "Action failed.");
                  } finally {
                    setConfirmLoading(false);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-xs font-semibold text-white cursor-pointer"
              >
                {confirmLoading ? "Please wait..." : confirmModal.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
