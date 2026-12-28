import api from "@/lib/api";

export interface TeamMember {
  id: string;
  owner_user_id?: string;
  member_user_id?: string | null;
  name: string;
  phone: string;
  role: string;
  status: "active" | "pending" | "paused" | "removed";
  allocated_credits: number;
  used_credits: number;
  remaining_credits: number;
  can_publish: boolean;
  created_at?: string | null;
}

export interface PendingTeamInvite {
  id: string;
  owner_user_id: string;
  brand_name: string;
  allocated_credits: number;
  can_publish: boolean;
}

export interface WorkspaceInfo {
  is_team_member: boolean;
  role: string;
  workspace_owner_id: string;
  brand_name: string;
  can_edit_brand_kit: boolean;
  can_manage_billing: boolean;
  can_manage_team: boolean;
  can_publish: boolean;
  allocated_credits: number;
  used_credits: number;
  remaining_credits: number;
  low_credit_warning: boolean;
  pending_invite?: PendingTeamInvite | null;
}

const teamService = {
  async getWorkspace(): Promise<WorkspaceInfo> {
    const res = await api.get("/api/v1/team/workspace");
    return res.data;
  },

  async listMembers(): Promise<{
    owner_credits_remaining: number;
    owner_plan: string;
    members: TeamMember[];
  }> {
    const res = await api.get("/api/v1/team/members");
    return {
      owner_credits_remaining: Number(res.data?.owner_credits_remaining ?? 0),
      owner_plan: String(res.data?.owner_plan ?? "FREE"),
      members: Array.isArray(res.data?.members) ? res.data.members : [],
    };
  },

  async addMember(payload: {
    phone: string;
    name: string;
    allocated_credits: number;
    can_publish: boolean;
  }): Promise<TeamMember> {
    const res = await api.post("/api/v1/team/members", payload);
    return res.data.member;
  },

  async updateMember(
    memberId: string,
    payload: {
      allocated_credits?: number;
      add_credits?: number;
      status?: "active" | "paused";
      can_publish?: boolean;
    }
  ): Promise<TeamMember> {
    const res = await api.patch(`/api/v1/team/members/${encodeURIComponent(memberId)}`, payload);
    return res.data.member;
  },

  async removeMember(memberId: string): Promise<boolean> {
    const res = await api.delete(`/api/v1/team/members/${encodeURIComponent(memberId)}`);
    return Boolean(res.data?.success);
  },

  async respondToInvite(inviteId: string, accept: boolean): Promise<{ status: string; accepted: boolean }> {
    const res = await api.post(`/api/v1/team/invites/${encodeURIComponent(inviteId)}/respond`, { accept });
    return res.data;
  },

  async leaveTeam(): Promise<boolean> {
    const res = await api.post("/api/v1/team/leave");
    return Boolean(res.data?.left);
  },

  async joinByPhone(phone: string): Promise<{ joined: boolean; brand_name: string }> {
    const res = await api.post("/api/v1/team/join-by-phone", { phone });
    return res.data;
  },
};

export default teamService;
