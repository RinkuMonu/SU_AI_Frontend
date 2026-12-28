import api, { getBaseUrl, sanitizeToken } from "@/lib/api";

export interface AgentCommandResponse {
  success: boolean;
  action: string;
  session_id?: string;
  message?: string;
  data?: any;
  navigate_to?: string;
  action_label?: string;
}

export interface AgentStreamDoneMeta {
  navigate_to?: string;
  action_label?: string;
  session_id?: string;
}

export interface AgentAttachment {
  type: "image" | "document";
  name: string;
  mime_type?: string;
  data: string;
}

function getAuthHeaderToken(): string | null {
  if (typeof window === "undefined") return null;
  let raw = localStorage.getItem("access_token") || localStorage.getItem("token");
  if (!raw && typeof document !== "undefined") {
    const match = document.cookie.match(/(?:^|;\s*)(?:access_token|token)=([^;]*)/);
    if (match) raw = match[1];
  }
  return sanitizeToken(raw);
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

  async sendCommandStream(
    command: string,
    handlers: {
      sessionId?: string;
      attachment?: AgentAttachment;
      signal?: AbortSignal;
      onChunk: (text: string) => void;
      onDone?: (meta: AgentStreamDoneMeta) => void;
    }
  ): Promise<void> {
    const token = getAuthHeaderToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch("/api/agent-stream", {
      method: "POST",
      credentials: "include",
      headers,
      signal: handlers.signal,
      body: JSON.stringify({
        command,
        session_id: handlers.sessionId,
        ...(handlers.attachment ? { attachment: handlers.attachment } : {}),
      }),
    });

    if (!res.ok || !res.body) {
      const err: any = new Error(`Stream request failed (${res.status})`);
      err.response = { status: res.status };
      throw err;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const parts = buffer.split("\n\n");
      buffer = parts.pop() || "";

      for (const part of parts) {
        const line = part
          .split("\n")
          .find((l) => l.startsWith("data: "));
        if (!line) continue;
        try {
          const ev = JSON.parse(line.slice(6));
          if (ev?.type === "chunk" && typeof ev.text === "string") {
            handlers.onChunk(ev.text);
          } else if (ev?.type === "done" && handlers.onDone) {
            handlers.onDone(ev);
          }
        } catch {
          // ignore malformed SSE chunk
        }
      }
    }
  },
};

export default agentService;
