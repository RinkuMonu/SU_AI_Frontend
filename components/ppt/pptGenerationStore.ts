import api, { getBaseUrl } from "@/lib/api";

function getDirectBackendUrl(path: string): string {
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1" || host === "0.0.0.0") {
      const direct = (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000")
        .replace(/\/docs\/?$/, "")
        .replace(/\/+$/, "");
      return `${direct}${path}`;
    }
  }
  const base = getBaseUrl();
  return base ? `${base}${path}` : path;
}

export interface PPTSlidePreviewItem {
  slide_number: number;
  layout: string;
  title: string;
  subtitle?: string;
  image_url: string;
  speaker_notes?: string;
  content?: Record<string, any>;
}

export interface PPTGenerationResponse {
  presentation_id: string;
  filename: string;
  created_at: string;
  llm_provider?: string;
  llm_model?: string;
  llm_notice?: string | null;
  model_name?: string;
  download_url?: string;
  pdf_url?: string;
  preview_url?: string;
  request?: Record<string, any>;
  context?: {
    deck_title?: string;
    deck_subtitle?: string;
    subtitle?: string;
    summary?: string;
    slides?: any[];
  };
  previews: PPTSlidePreviewItem[];
}

export interface PPTGeneratePayload {
  topic: string;
  description?: string;
  presentation_type?: string;
  category?: string;
  tone?: string;
  cta_text?: string;
  include_cta?: boolean;
  brand_name?: string;
  number_of_slides?: number | null;
  design_theme?: string;
  layout_style?: string;
  aspect_ratio?: string;
  include_speaker_notes?: boolean;
  include_brand_logo?: boolean;
  media_urls?: string[];
  llm_provider?: "auto" | "openai" | "groq";
}

export type PPTGenStatus = "idle" | "generating" | "result" | "error";

export interface PPTGenSnapshot {
  status: PPTGenStatus;
  progress: number;
  result: PPTGenerationResponse | null;
  error: string | null;
  startedAt: number | null;
}

const STORAGE_KEY = "create_ppt_gen_snapshot_v1";

type Listener = (snapshot: PPTGenSnapshot) => void;
const listeners = new Set<Listener>();
let progressTimer: ReturnType<typeof setInterval> | null = null;

function loadInitialSnapshot(): PPTGenSnapshot {
  const empty: PPTGenSnapshot = {
    status: "idle",
    progress: 0,
    result: null,
    error: null,
    startedAt: null,
  };
  if (typeof window === "undefined") return empty;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    return {
      ...empty,
      ...parsed,
      status: parsed.status === "generating" ? "idle" : parsed.status || "idle",
    };
  } catch {
    return empty;
  }
}

let state: PPTGenSnapshot = loadInitialSnapshot();

function persist() {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

function notify() {
  persist();
  listeners.forEach((fn) => fn(state));
}

function computeProgress(elapsedMs: number): number {
  if (elapsedMs < 1500) return 15;
  if (elapsedMs < 4000) return 28;
  if (elapsedMs < 8000) return 48;
  if (elapsedMs < 14000) return 68;
  if (elapsedMs < 22000) return 82;
  if (elapsedMs < 32000) return 90;
  return 94;
}

function stopProgressTimer() {
  if (progressTimer) {
    clearInterval(progressTimer);
    progressTimer = null;
  }
}

function startProgressTimer() {
  stopProgressTimer();
  progressTimer = setInterval(() => {
    if (state.status !== "generating" || !state.startedAt) {
      stopProgressTimer();
      return;
    }
    const nextProgress = computeProgress(Date.now() - state.startedAt);
    if (nextProgress !== state.progress) {
      state = { ...state, progress: nextProgress };
      notify();
    }
  }, 600);
}

export const pptGenerationStore = {
  getSnapshot(): PPTGenSnapshot {
    return state;
  },

  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  async startGeneration(payload: PPTGeneratePayload): Promise<void> {
    const startedAt = Date.now();
    state = {
      ...state,
      status: "generating",
      progress: 12,
      error: null,
      startedAt,
    };
    notify();
    startProgressTimer();

    try {
      const res = await api.post<PPTGenerationResponse>(
        "/api/v1/ppt/generate",
        payload,
        { timeout: 180000 }
      );
      stopProgressTimer();
      state = {
        ...state,
        status: "result",
        progress: 100,
        result: res.data,
        error: null,
        startedAt: null,
      };
      notify();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("notifications-updated"));
      }
    } catch (err: any) {
      stopProgressTimer();
      const detail = err?.response?.data?.detail;
      const msg =
        typeof detail === "string"
          ? detail
          : detail?.message || err?.message || "Failed to generate presentation.";
      state = {
        ...state,
        status: state.result ? "result" : "error",
        progress: 0,
        error: msg,
        startedAt: null,
      };
      notify();
    }
  },

  async rebuildPresentation(
    presentationId: string,
    request: Record<string, any>,
    context: Record<string, any>
  ): Promise<PPTGenerationResponse> {
    const res = await api.post<PPTGenerationResponse>(
      `/api/v1/ppt/${encodeURIComponent(presentationId)}/rebuild`,
      { request, context },
      { timeout: 120000 }
    );
    const cacheBust = Date.now();
    const updated: PPTGenerationResponse = {
      ...res.data,
      previews: (res.data.previews || []).map((p) => ({
        ...p,
        image_url: p.image_url
          ? `${p.image_url}${p.image_url.includes("?") ? "&" : "?"}t=${cacheBust}`
          : p.image_url,
      })),
    };
    state = {
      ...state,
      status: "result",
      result: updated,
      error: null,
    };
    notify();
    return updated;
  },

  clearError() {
    state = { ...state, error: null };
    notify();
  },

  reset() {
    stopProgressTimer();
    state = {
      status: "idle",
      progress: 0,
      result: null,
      error: null,
      startedAt: null,
    };
    notify();
  },
};
