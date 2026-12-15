import { generatePost } from "@/services/content.service";
import { GeneratePostRequest, GeneratedPost } from "@/types/content";

export type PostGenStatus = "idle" | "generating" | "result" | "error";

export interface PostGenSnapshot {
  status: PostGenStatus;
  progress: number;
  result: GeneratedPost | null;
  error: string | null;
  insufficientCredits: boolean;
  lastRequest: GeneratePostRequest | null;
  startedAt: number | null;
}

const STORAGE_KEY = "create_post_gen_snapshot_v1";

type Listener = (snapshot: PostGenSnapshot) => void;

const listeners = new Set<Listener>();
let progressTimer: ReturnType<typeof setInterval> | null = null;

function loadInitialSnapshot(): PostGenSnapshot {
  const empty: PostGenSnapshot = {
    status: "idle",
    progress: 0,
    result: null,
    error: null,
    insufficientCredits: false,
    lastRequest: null,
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
      // If page reloaded mid-request (full browser reload), don't stay stuck forever
      status: parsed.status === "generating" ? "idle" : parsed.status || "idle",
    };
  } catch {
    return empty;
  }
}

let state: PostGenSnapshot = loadInitialSnapshot();

function persist() {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

function notify() {
  persist();
  listeners.forEach((fn) => fn(state));
}

function computeProgress(elapsedMs: number): number {
  if (elapsedMs < 1500) return 15;
  if (elapsedMs < 4000) return 25;
  if (elapsedMs < 8000) return 45;
  if (elapsedMs < 13000) return 65;
  if (elapsedMs < 20000) return 80;
  if (elapsedMs < 30000) return 90;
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

export const postGenerationStore = {
  getSnapshot(): PostGenSnapshot {
    return state;
  },

  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  async startGeneration(request: GeneratePostRequest): Promise<void> {
    const startedAt = Date.now();
    state = {
      ...state,
      status: "generating",
      progress: 12,
      error: null,
      insufficientCredits: false,
      lastRequest: request,
      startedAt,
    };
    notify();
    startProgressTimer();

    try {
      const result = await generatePost(request);
      stopProgressTimer();
      state = {
        ...state,
        status: "result",
        progress: 100,
        result,
        error: null,
        insufficientCredits: false,
        startedAt: null,
      };
      notify();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("credit-update"));
      }
    } catch (err: any) {
      stopProgressTimer();
      const isCreditErr =
        err?.response?.status === 402 ||
        err?.message?.toLowerCase().includes("credit");

      state = {
        ...state,
        status: state.result ? "result" : "error",
        progress: 0,
        error: isCreditErr
          ? null
          : err?.response?.data?.detail ||
            err?.message ||
            "Failed to generate post. Please try again.",
        insufficientCredits: isCreditErr,
        startedAt: null,
      };
      notify();
    }
  },

  clearError() {
    state = { ...state, error: null, insufficientCredits: false };
    notify();
  },

  reset() {
    stopProgressTimer();
    state = {
      status: "idle",
      progress: 0,
      result: null,
      error: null,
      insufficientCredits: false,
      lastRequest: null,
      startedAt: null,
    };
    notify();
  },
};
