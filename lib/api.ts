import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

export const getBaseUrl = () => {
  // Browser context (client-side):
  if (typeof window !== "undefined") {
    const isLocalhost =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1" ||
      window.location.hostname === "0.0.0.0";

    if (isLocalhost) {
      return "";
    }

    // In production or custom remote frontend:
    const publicApi = process.env.NEXT_PUBLIC_API_URL || process.env.BACKEND_API_URL;
    if (publicApi) {
      return publicApi.replace(/\/docs\/?$/, "").replace(/\/+$/, "");
    }
    return "";
  }

  // On the server side (SSR / Node.js runtime):
  const backend =
    process.env.INTERNAL_BACKEND_URL ||
    process.env.BACKEND_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://127.0.0.1:8000";

  return backend.replace(/\/docs\/?$/, "").replace(/\/+$/, "");
};

const api = axios.create({
  baseURL: getBaseUrl(),
  timeout: 30000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "true",
  },
});

/**
 * Sanitize token string by validating and stripping duplicate 'Bearer ' prefixes.
 * Returns null if token is invalid, empty, or string literals like "undefined" / "null".
 */
export const sanitizeToken = (token: any): string | null => {
  if (!token || typeof token !== "string") return null;
  const trimmed = token.trim();
  if (
    trimmed === "" ||
    trimmed === "undefined" ||
    trimmed === "null" ||
    trimmed === "[object Object]"
  ) {
    return null;
  }
  return trimmed.replace(/^Bearer\s+/i, "").trim();
};

api.interceptors.request.use(
  (config) => {
    // If Authorization header is already present, sanitize it
    if (config.headers.Authorization && typeof config.headers.Authorization === "string") {
      const sanitized = sanitizeToken(config.headers.Authorization);
      if (sanitized) {
        config.headers.Authorization = `Bearer ${sanitized}`;
      } else {
        delete config.headers.Authorization;
      }
    } else {
      // Look up token from localStorage and cookies
      let rawToken: string | null = null;
      if (typeof window !== "undefined") {
        rawToken = localStorage.getItem("access_token") || localStorage.getItem("token");
        if (rawToken && !sanitizeToken(rawToken)) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("token");
          rawToken = null;
        }
      }

      if (!rawToken && typeof document !== "undefined") {
        const match = document.cookie.match(/(?:^|;\s*)(?:access_token|token)=([^;]*)/);
        if (match) rawToken = match[1];
      }

      const cleanToken = sanitizeToken(rawToken);
      if (cleanToken) {
        config.headers.Authorization = `Bearer ${cleanToken}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Module-level guard to avoid multiple parallel redirect loops on 401
let isRedirecting = false;

let refreshPromise: Promise<void> | null = null;

async function refreshSession(): Promise<void> {
  // Backend rotates both access_token and refresh_token cookies.
  await api.post("/api/v1/auth/refresh", null, { withCredentials: true });
}

export const isPublicRoute = (path: string): boolean => {
  if (!path) return true;
  if (path === "/") return true;

  const publicPrefixes = [
    "/login",
    "/signup",
    "/onboarding",
    "/select-role",
    "/role-selection",
    "/verify-",
    "/features",
    "/pricing",
    "/about",
    "/careers",
    "/blog",
    "/contact",
    "/help",
    "/download",
    "/legal",
    "/privacy",
    "/terms",
    "/refund",
    "/cookies",
    "/sitemap",
    "/vision",
    "/mission",
    "/cancellation-",
  ];

  return publicPrefixes.some((prefix) => path.startsWith(prefix));
};

// ─────────────────────────────────────────────────────────────────────────────
// RESPONSE INTERCEPTOR
// ─────────────────────────────────────────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean; _refreshRetry?: boolean })
      | undefined;

    // ─────────────────────────────────────────────────────────────────────
    // 401 HANDLING
    // ─────────────────────────────────────────────────────────────────────
    if (error.response?.status === 401 && typeof window !== "undefined") {
      const url = String(config?.url || "");
      const path = window.location.pathname || "/";

      // 1. If this was an explicit login / verification / password attempt,
      //    do NOT auto-redirect or clear session.
      const isAuthAction =
        url.includes("/auth/login") ||
        url.includes("/auth/verify-otp") ||
        url.includes("/auth/signup") ||
        url.includes("/auth/change-password") ||
        url.includes("/auth/send-otp") ||
        url.includes("/auth/google") ||
        url.includes("/auth/facebook") ||
        url.includes("/auth/instagram") ||
        url.includes("/auth/linkedin") ||
        url.includes("/auth/refresh") ||
        url.includes("/auth/logout") ||
        url.includes("/influencer/onboarding");

      // 2. Mark error as handled so global unhandledrejection listener knows not to crash.
      (error as any).__isHandled401 = true;

      // 3. Strict Single Device Login Conflict Check:
      // If user was logged in on another device, do NOT attempt token refresh. Immediately clear and redirect!
      const sessionHeader = String(error.response?.headers?.["x-session-status"] || "");
      const errorDetail = String((error.response?.data as any)?.detail || "").toLowerCase();
      const isDeviceConflict =
        sessionHeader === "LOGGED_OUT_BY_ANOTHER_DEVICE" ||
        errorDetail.includes("another device");

      if (isDeviceConflict) {
        try {
          localStorage.removeItem("access_token");
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          sessionStorage.setItem(
            "device_conflict_notice",
            "Your session expired because your account was logged in on another device."
          );
          if (typeof document !== "undefined") {
            document.cookie = "access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
          }
        } catch (_) {}

        // Never redirect or reload if the user is ALREADY on the login or auth pages
        const isAlreadyOnAuth = path.startsWith("/login") || path.startsWith("/signup");
        if (!isAlreadyOnAuth && !isRedirecting) {
          isRedirecting = true;
          setTimeout(() => {
            window.location.replace("/login/user?reason=device_conflict");
          }, 100);
        }
        return Promise.reject(error);
      }

      if (!isAuthAction) {
        if (config && !config._refreshRetry) {
          config._refreshRetry = true;
          try {
            if (!refreshPromise) {
              refreshPromise = refreshSession().finally(() => {
                refreshPromise = null;
              });
            }
            await refreshPromise;
            // Cookie was rotated by the backend — retry the original request.
            return api(config);
          } catch {
            // Fall through to the redirect-once logic below.
          }
        }

        // Clear stale credentials
        try {
          localStorage.removeItem("access_token");
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          if (typeof document !== "undefined") {
            document.cookie = "access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
          }
        } catch (_) {}

        // If on a protected route, safely redirect once to login
        if (!isPublicRoute(path) && !isRedirecting) {
          isRedirecting = true;
          try {
            sessionStorage.setItem("auth_redirect_after", window.location.pathname + window.location.search);
          } catch (_) {}

          setTimeout(() => {
            window.location.replace("/login/user");
          }, 100);
        }
      }
    }

    // Handle transient network errors: if direct backend URL failed (e.g. uvicorn reload or socket reset), retry once
    // Do NOT retry request timeouts (ECONNABORTED) so they don't hang twice.
    const rawConfig = error.config as any;
    const isTimeout =
      error.code === "ECONNABORTED" ||
      (typeof error.message === "string" && error.message.toLowerCase().includes("timeout"));
    if (
      !isTimeout &&
      (!error.response || error.code === "ERR_NETWORK" || error.message === "Network Error") &&
      rawConfig &&
      !rawConfig._retry
    ) {
      rawConfig._retry = true;
      if (typeof window !== "undefined" && rawConfig.baseURL && rawConfig.baseURL.startsWith("http")) {
        rawConfig.baseURL = "";
      }
      return new Promise((resolve) => setTimeout(resolve, 800)).then(() => api(rawConfig));
    }

    return Promise.reject(error);
  }
);

// Install unhandledrejection listener in browser to prevent Turbopack runtime error overlay on handled 401s
if (typeof window !== "undefined") {
  window.addEventListener("unhandledrejection", (event) => {
    const reason = event.reason;
    if (
      reason &&
      (reason.isAxiosError || reason.name === "AxiosError" || axios.isAxiosError(reason)) &&
      (reason.response?.status === 401 || reason.status === 401 || reason.__isHandled401)
    ) {
      event.preventDefault();
    }
  });
}

// Lightweight client-side GET deduplication + short TTL cache for repeated dashboard calls
const CACHEABLE_GET_PATHS = [
  "/api/v1/onboarding/status",
  "/api/v1/social/onboarding-status",
  "/api/v1/users/me",
  "/api/v1/auth/me",
  "/api/v1/businesses/me",
  "/api/v1/credits/me",
  "/api/v1/campaigns",
  "/api/v1/analytics/overview",
  "/api/v1/content",
  "/api/v1/support/tickets",
  "/api/v1/brands",
  "/api/v1/brands/list",
  "/api/v1/notifications",
];
const GET_CACHE_TTL_MS = 4000;
const inFlightGetRequests = new Map<string, Promise<any>>();
const shortGetCache = new Map<string, { expiresAt: number; response: any }>();

export const clearApiGetCache = () => {
  inFlightGetRequests.clear();
  shortGetCache.clear();
};

const isCacheableGetRequest = (url: string, config?: any): boolean => {
  if (typeof window === "undefined") return false;
  if (config?.responseType && config.responseType !== "json") return false;
  if (config?.headers?.["Cache-Control"] === "no-cache") return false;
  const basePath = url.split("?")[0];
  return CACHEABLE_GET_PATHS.some((prefix) => basePath === prefix);
};

const originalApiGet = api.get.bind(api);
api.get = ((url: string, config?: any) => {
  if (!isCacheableGetRequest(url, config)) {
    return originalApiGet(url, config);
  }
  const cacheKey = config?.params ? `${url}::${JSON.stringify(config.params)}` : url;
  const cached = shortGetCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return Promise.resolve(cached.response);
  }
  const existing = inFlightGetRequests.get(cacheKey);
  if (existing) {
    return existing;
  }
  const reqPromise = originalApiGet(url, config)
    .then((res) => {
      shortGetCache.set(cacheKey, { expiresAt: Date.now() + GET_CACHE_TTL_MS, response: res });
      return res;
    })
    .finally(() => {
      inFlightGetRequests.delete(cacheKey);
    });
  inFlightGetRequests.set(cacheKey, reqPromise);
  return reqPromise;
}) as typeof api.get;

api.interceptors.request.use((config) => {
  const method = (config.method || "get").toLowerCase();
  if (method !== "get") {
    clearApiGetCache();
  }
  return config;
});

export default api;
