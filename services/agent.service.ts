import api from "@/lib/api";

export interface AgentCommandResponse {
  success: boolean;
  action: string;
  session_id?: string;
  message?: string;
  data?: any;
}

export interface AgentChatSessionDTO {
  id: string;
  title: string;
  messages: any[];
  created_at?: string;
  updated_at?: string;
}

const agentService = {
  async sendCommand(command: string, sessionId?: string): Promise<AgentCommandResponse> {
    const res = await api.post("/api/v1/agent/command", {
      command,
      session_id: sessionId || null,
    });
    return res.data;
  },

  async getSessions(): Promise<AgentChatSessionDTO[]> {
    const res = await api.get("/api/v1/agent/sessions");
    return res.data?.sessions || [];
  },

  async getSession(sessionId: string): Promise<AgentChatSessionDTO | null> {
    const res = await api.get(`/api/v1/agent/sessions/${sessionId}`);
    return res.data?.session || null;
  },

  async deleteSession(sessionId: string): Promise<boolean> {
    const res = await api.delete(`/api/v1/agent/sessions/${sessionId}`);
    return Boolean(res.data?.success);
  },
};

export default agentService;
