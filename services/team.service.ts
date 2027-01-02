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
  allowed_brand_kit_ids?: string[];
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
  allowed_brand_kit_ids?: string[];
  allocated_credits: number;
  used_credits: number;
  remaining_credits: number;
  low_credit_warning: boolean;
  pending_invite?: PendingTeamInvite | null;
}

let _wsCache: { data: WorkspaceInfo; exp: number } | null = null;
let _wsInFlight: Promise<WorkspaceInfo> | null = null;
let _membersInFlight: Promise<{
  owner_credits_remaining: number;
  owner_plan: string;
  members: TeamMember[];
}> | null = null;

function clearTeamCache() {
  _wsCache = null;
  _wsInFlight = null;
  _membersInFlight = null;
}

const teamService = {
  async getWorkspace(forceRefresh = false): Promise<WorkspaceInfo> {
    const now = Date.now();
    if (!forceRefresh && _wsCache && _wsCache.exp > now) {
      return _wsCache.data;
    }
    if (!forceRefresh && _wsInFlight) {
      return _wsInFlight;
    }
    _wsInFlight = api
      .get("/api/v1/team/workspace")
      .then((res) => {
        _wsCache = { data: res.data, exp: Date.now() + 5000 };
        return res.data;
      })
      .finally(() => {
        _wsInFlight = null;
      });
    return _wsInFlight;
  },

  async listMembers(): Promise<{
    owner_credits_remaining: number;
    owner_plan: string;
    members: TeamMember[];
  }> {
    if (_membersInFlight) {
      return _membersInFlight;
    }
    _membersInFlight = api
      .get("/api/v1/team/members")
      .then((res) => ({
        owner_credits_remaining: Number(res.data?.owner_credits_remaining ?? 0),
        owner_plan: String(res.data?.owner_plan ?? "FREE"),
        members: Array.isArray(res.data?.members) ? res.data.members : [],
      }))
      .finally(() => {
        _membersInFlight = null;
      });
    return _membersInFlight;
  },

  async addMember(payload: {
    phone: string;
    name: string;
    allocated_credits: number;
    can_publish: boolean;
    allowed_brand_kit_ids?: string[];
  }): Promise<TeamMember> {
    const res = await api.post("/api/v1/team/members", payload);
    clearTeamCache();
    return res.data.member;
  },

  async updateMember(
    memberId: string,
    payload: {
      allocated_credits?: number;
      add_credits?: number;
      status?: "active" | "paused";
      can_publish?: boolean;
      allowed_brand_kit_ids?: string[];
    }
  ): Promise<TeamMember> {
    const res = await api.patch(`/api/v1/team/members/${encodeURIComponent(memberId)}`, payload);
    clearTeamCache();
    return res.data.member;
  },

  async removeMember(memberId: string): Promise<boolean> {
    const res = await api.delete(`/api/v1/team/members/${encodeURIComponent(memberId)}`);
    clearTeamCache();
    return Boolean(res.data?.success);
  },

  async respondToInvite(inviteId: string, accept: boolean): Promise<{ status: string; accepted: boolean }> {
    const res = await api.post(`/api/v1/team/invites/${encodeURIComponent(inviteId)}/respond`, { accept });
    clearTeamCache();
    return res.data;
  },

  async leaveTeam(): Promise<boolean> {
    const res = await api.post("/api/v1/team/leave");
    clearTeamCache();
    return Boolean(res.data?.left);
  },

  async joinByPhone(phone: string): Promise<{ joined: boolean; brand_name: string }> {
    const res = await api.post("/api/v1/team/join-by-phone", { phone });
    clearTeamCache();
    return res.data;
  },
};

export default teamService;
