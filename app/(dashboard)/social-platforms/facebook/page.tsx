"use client";

import { useState, useEffect } from "react";
import { 
  Loader2, 
  Check, 
  ShieldCheck, 
  Eye, 
  EyeOff, 
  Copy, 
  AlertCircle, 
  RefreshCw, 
  ExternalLink, 
  Layers, 
  ChevronDown, 
  CheckCircle2,
  Trash2,
  Key,
  Clock
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";
import { FacebookService } from "@/services/facebook.service";
import { InstagramService } from "@/services/instagram.service";
import { authService } from "@/services/auth.service";
import { OnboardingService } from "@/services/onboarding.service";
import { ActivityService } from "@/services/activity.service";
import { useAuth } from "@/components/auth/AuthProvider";

const FacebookIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="12" cy="12" r="12" fill="#0866FF" />
    <path
      d="M16.6711 15.4688L17.2031 12H13.875V9.75C13.875 8.80008 14.34 7.875 15.8306 7.875H17.3438V4.92188C17.3438 4.92188 15.9701 4.6875 14.6576 4.6875C11.9166 4.6875 10.125 6.34875 10.125 9.35625V12H7.07812V15.4688H10.125V23.8542C10.7441 23.9515 11.3728 24 12 24C12.6272 24 13.2559 23.9515 13.875 23.8542V15.4688H16.6711Z"
      fill="#FFFFFF"
    />
  </svg>
);

interface FacebookPageItem {
  page_id: string;
  page_name: string;
  page_access_token?: string;
  category?: string;
}

/**
 * Format raw Facebook OAuth errors into clean, friendly English messages.
 * Prevents raw Devanagari/Hindi strings or technical codes from leaking into the UI.
 */
function formatFacebookError(rawError: string): string {
  if (!rawError) return "";
  let decoded = "";
  try {
    decoded = decodeURIComponent(rawError).trim();
  } catch {
    decoded = rawError.trim();
  }

  // Handle single character or boolean strings like ?error=T or ?error=true
  if (decoded === "T" || decoded.toLowerCase() === "true" || decoded === "1") {
    return "Facebook connection was interrupted. Please click 'Login with Facebook' below to connect your page.";
  }

  const hasDevanagari = /[\u0900-\u097F]/.test(decoded);
  const lower = decoded.toLowerCase();

  if (hasDevanagari) {
    if (decoded.includes("विकास") || decoded.includes("मोड")) {
      return "The Facebook App is currently in Development mode. Your Facebook account must be registered as a Tester or Administrator in the Meta App Dashboard.";
    }
    if (decoded.includes("अनुमति") || decoded.includes("अस्वीकार")) {
      return "Facebook permissions were declined or cancelled. Please click 'Login with Facebook' and allow access to your Facebook Page.";
    }
    return "Facebook connection could not be completed. Please click 'Login with Facebook' below to try again.";
  }

  if (lower === "missing_code") {
    return "Facebook did not return an authorization code. Please click 'Login with Facebook' to try again.";
  }
  if (lower === "invalid_state") {
    return "Facebook login session expired. Please click 'Login with Facebook' to start a fresh connection.";
  }
  if (lower === "access_denied" || lower.includes("user_denied") || lower.includes("permissions were declined")) {
    return "Facebook permissions were declined. Please log in and allow the required page permissions.";
  }
  if (lower.includes("redirect_uri_mismatch")) {
    return "Facebook OAuth redirect URL mismatch. Please verify the callback URL in Meta App settings.";
  }
  if (lower.includes("invalid_scope")) {
    return "Some requested Facebook permissions are restricted. Please use 'Safe Connect (Basic Pages)' below.";
  }

  return decoded;
}

export default function FacebookIntegrationPage() {
  const router = useRouter();
  const { login, user, isLoading } = useAuth();

  const [isUpdating, setIsUpdating] = useState(false);
  const [updated, setUpdated] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isReRequesting, setIsReRequesting] = useState(false);
  const [isFetchingPages, setIsFetchingPages] = useState(false);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  
  // Credentials State
  const [fbPageId, setFbPageId] = useState("");
  const [fbPageName, setFbPageName] = useState("");
  const [fbToken, setFbToken] = useState(""); // Page Access Token
  const [fbUserToken, setFbUserToken] = useState(""); // User Access Token (New field)
  
  const [isConnected, setIsConnected] = useState(false);
  const [showPageToken, setShowPageToken] = useState(false);
  const [showUserToken, setShowUserToken] = useState(false);
  const [copiedPageToken, setCopiedPageToken] = useState(false);
  const [copiedUserToken, setCopiedUserToken] = useState(false);
  const [tokenPermissionWarning, setTokenPermissionWarning] = useState<string | null>(null);
  
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [discoveredPages, setDiscoveredPages] = useState<FacebookPageItem[]>([]);
  const [remainingTime, setRemainingTime] = useState<string | null>(null);

  // Clear any legacy 24-hour expiration marker on mount so connection persists
  useEffect(() => {
    FacebookService.checkAndExpireCredentials();
    setRemainingTime(null);
  }, []);

  useEffect(() => {
    if (isLoading) return;

    // 0. Pre-hydrate immediately from stored credentials so tokens and page are printed INSTANTLY
    const stored = FacebookService.getStoredCredentials();
    if (stored.isExpired) {
      setIsConnected(false);
      setFbUserToken("");
      setFbToken("");
      setFbPageId("");
      setFbPageName("");
      setRemainingTime(null);
      setErrorMessage("Facebook access tokens have expired and were automatically deleted after 24 hours for security. Please reconnect your Facebook account.");
    } else {
      if (stored.userAccessToken) setFbUserToken(stored.userAccessToken);
      if (stored.pageAccessToken) setFbToken(stored.pageAccessToken);
      if (stored.pageId) setFbPageId(stored.pageId);
      if (stored.pageName) setFbPageName(stored.pageName);
      if (stored.pageId && (stored.pageAccessToken || stored.userAccessToken)) {
        setIsConnected(true);
      }
      const formatted = FacebookService.getRemainingTimeFormatted();
      setRemainingTime(formatted);
    }

    // Auto-discover pages if user access token is stored but page token is missing
    if (stored.userAccessToken && !stored.pageAccessToken) {
      FacebookService.fetchPagesFromUserToken(stored.userAccessToken).then((pages) => {
        if (pages.length > 0) {
          const first = pages[0];
          setFbPageId(first.id);
          setFbPageName(first.name);
          if (first.access_token) setFbToken(first.access_token);
          setDiscoveredPages(pages.map(p => ({
            page_id: p.id,
            page_name: p.name,
            page_access_token: p.access_token,
            category: p.category
          })));
          FacebookService.saveFacebookCredentials({
            userAccessToken: stored.userAccessToken,
            pageAccessToken: first.access_token,
            pageId: first.id,
            pageName: first.name,
          });
        }
      }).catch(e => console.warn("Auto-discover on mount:", e));
    }

    // 1. Check for tokens and authorization codes from URL query parameters after OAuth redirect
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const codeFromUrl = params.get('code') || params.get('authorization_code');
      const pageTokenFromUrl = params.get('fb_access_token') || params.get('page_access_token');
      const userTokenFromUrl = params.get('user_access_token') || params.get('access_token') || params.get('token');
      const isConnectedSuccess = params.get('facebook_connected') === 'true';
      const pageIdFromUrl = params.get('fb_page_id') || params.get('page_id');
      const igConnectedFromUrl = params.get('instagram_connected') === 'true';
      const igAccountIdFromUrl = params.get('ig_account_id') || params.get('ig_user_id');
      const igUsernameFromUrl = params.get('ig_username');
      const igTokenFromUrl = params.get('ig_access_token');
      const errorFromUrl = params.get('error') || params.get('error_description');

      if (igConnectedFromUrl && igAccountIdFromUrl) {
        InstagramService.saveInstagramCredentials({
          accountId: igAccountIdFromUrl,
          accessToken: igTokenFromUrl || pageTokenFromUrl || userTokenFromUrl || "",
          syncBackend: false,
        });
        setSuccessMessage(
          `Facebook & linked Instagram${igUsernameFromUrl ? ` (@${igUsernameFromUrl})` : ""} connected successfully!`
        );
      }
      
      // Instantly wipe authorization code and access tokens from browser address bar for security
      if (codeFromUrl || pageTokenFromUrl || userTokenFromUrl || errorFromUrl || isConnectedSuccess) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }

      if (errorFromUrl) {
        setErrorMessage(formatFacebookError(errorFromUrl));
      }

      if (pageTokenFromUrl || userTokenFromUrl || isConnectedSuccess) {
        let finalPageToken = pageTokenFromUrl || "";
        let finalUserToken = userTokenFromUrl || "";
        let finalPageId = pageIdFromUrl || "";
        let finalPageName = "";

        if (pageTokenFromUrl) setFbToken(pageTokenFromUrl);
        if (userTokenFromUrl) setFbUserToken(userTokenFromUrl);
        if (pageIdFromUrl) setFbPageId(pageIdFromUrl);
        setIsConnected(true);

        // Automatically fetch pages and auto-save without user needing to click anything
        const performAutoSave = async () => {
          const tokenToUse = finalPageToken || finalUserToken;

          // Check if user came from a Facebook Login / Signup flow or is unauthenticated
          const savedAuthMode = typeof window !== "undefined" ? sessionStorage.getItem("facebook_auth_mode") : null;
          const isAuthAction = Boolean(savedAuthMode) || !user;

          if (isAuthAction && finalUserToken) {
            try {
              const authResult = await authService.facebookLogin({
                access_token: finalUserToken,
                accountType: "user",
              });
              const userObj = authResult.user;

              if (userObj) {
                login({
                  ...userObj,
                  accountType: userObj?.accountType || "user",
                  role: userObj?.role || "user",
                });
                sessionStorage.removeItem("facebook_auth_mode");
              }
            } catch (authErr) {
              console.warn("Facebook auto-login during redirect notice:", authErr);
            }
          }

          if (finalUserToken && (!finalPageId || !finalPageToken)) {
            try {
              const graphRes = await fetch(`https://graph.facebook.com/v19.0/me/accounts?fields=id,name,access_token,category&access_token=${finalUserToken}`);
              const graphData = await graphRes.json();
              if (graphData.data && Array.isArray(graphData.data) && graphData.data.length > 0) {
                const first = graphData.data[0];
                finalPageId = first.id;
                finalPageName = first.name;
                if (first.access_token) finalPageToken = first.access_token;
                setFbPageId(finalPageId);
                setFbPageName(finalPageName);
                if (first.access_token) setFbToken(first.access_token);
                setDiscoveredPages(graphData.data.map((x: any) => ({
                  page_id: x.id,
                  page_name: x.name,
                  page_access_token: x.access_token,
                  category: x.category
                })));
              }
            } catch (e) {
              console.warn("Could not auto-fetch pages from user token", e);
            }
          }

          if (tokenToUse) {
            try {
              const saveRes = await api.post('/api/v1/facebook/save-token', {
                access_token: finalPageToken || tokenToUse,
                fb_page_id: finalPageId || undefined,
                fb_page_name: finalPageName || undefined,
                user_access_token: finalUserToken || undefined
              });

              if (saveRes.data?.pages && Array.isArray(saveRes.data.pages) && saveRes.data.pages.length > 0) {
                const bPages = saveRes.data.pages.map((p: any) => ({
                  page_id: p.page_id || p.id,
                  page_name: p.page_name || p.name,
                  page_access_token: p.page_access_token || p.access_token,
                  category: p.category
                }));
                setDiscoveredPages(bPages);
                if (!finalPageId && bPages[0]) {
                  finalPageId = bPages[0].page_id;
                  finalPageName = bPages[0].page_name;
                  setFbPageId(finalPageId);
                  setFbPageName(finalPageName);
                  if (bPages[0].page_access_token) {
                    finalPageToken = bPages[0].page_access_token;
                    setFbToken(finalPageToken);
                  }
                }
              }

              await FacebookService.saveFacebookCredentials({
                userAccessToken: finalUserToken || undefined,
                pageAccessToken: finalPageToken || tokenToUse || undefined,
                pageId: finalPageId || undefined,
                pageName: finalPageName || undefined
              });
              setIsConnected(true);
              setSuccessMessage("Facebook connected & credentials saved automatically!");
            } catch (err) {
              console.warn("Auto save error:", err);
            }
          }
        };

        performAutoSave();
      }
    }

    // 2. Load existing connection details from backend
    async function loadFacebookStatus() {
      try {
        const res = await api.get('/api/v1/facebook/status');
        if (res.data && res.data.connected) {
          setIsConnected(true);
          if (res.data.fb_page_id) setFbPageId(res.data.fb_page_id);
          if (res.data.fb_page_name) setFbPageName(res.data.fb_page_name);
          if (res.data.page_access_token) setFbToken(res.data.page_access_token);
          if (res.data.user_access_token) setFbUserToken(res.data.user_access_token);
          if (res.data.pages && Array.isArray(res.data.pages) && res.data.pages.length > 0) {
            setDiscoveredPages(res.data.pages);
          }

          // Sync tokens to localStorage for instant printing
          FacebookService.saveFacebookCredentials({
            userAccessToken: res.data.user_access_token || undefined,
            pageAccessToken: res.data.page_access_token || undefined,
            pageId: res.data.fb_page_id || undefined,
            pageName: res.data.fb_page_name || undefined
          });

          // Check token publish permissions
          try {
            const verifyRes = await api.get('/api/v1/facebook/verify-token');
            if (verifyRes.data && verifyRes.data.valid && !verifyRes.data.has_publish_permission) {
              setTokenPermissionWarning("Your Facebook Page Token is missing the 'pages_manage_posts' permission. While connected, publishing to Facebook will fail. Please generate a token with 'pages_manage_posts' permission.");
            } else {
              setTokenPermissionWarning(null);
            }
          } catch (verErr) {
            console.warn("Token verification check skipped", verErr);
          }
        }
      } catch (e) {
        console.warn("Could not load /api/facebook/status", e);
      }

      // Check legacy business endpoint as fallback if tokens not populated
      try {
        const busRes = await api.get('/api/v1/businesses/me');
        if (busRes.data) {
          if (busRes.data.fb_connected || busRes.data.fb_access_token) {
            setIsConnected(true);
          }
          if (busRes.data.fb_page_id) setFbPageId(prev => prev || busRes.data.fb_page_id);
          if (busRes.data.fb_page_name) setFbPageName(prev => prev || busRes.data.fb_page_name);
          if (busRes.data.fb_access_token) setFbToken(prev => prev || busRes.data.fb_access_token);
          if (busRes.data.fb_user_access_token) setFbUserToken(prev => prev || busRes.data.fb_user_access_token);
          if (busRes.data.fb_pages && Array.isArray(busRes.data.fb_pages) && busRes.data.fb_pages.length > 0) {
            setDiscoveredPages(prev => prev.length > 0 ? prev : busRes.data.fb_pages);
          }

          FacebookService.saveFacebookCredentials({
            userAccessToken: busRes.data.fb_user_access_token || undefined,
            pageAccessToken: busRes.data.fb_access_token || undefined,
            pageId: busRes.data.fb_page_id || undefined,
            pageName: busRes.data.fb_page_name || undefined
          });
        }
      } catch (e) {
        console.warn("Could not load business details", e);
      }
    }

    loadFacebookStatus();
  }, [isLoading, user]);

  const handleCopyPageToken = () => {
    if (!fbToken) return;
    navigator.clipboard.writeText(fbToken);
    setCopiedPageToken(true);
    setTimeout(() => setCopiedPageToken(false), 2000);
  };

  const handleCopyUserToken = () => {
    if (!fbUserToken) return;
    navigator.clipboard.writeText(fbUserToken);
    setCopiedUserToken(true);
    setTimeout(() => setCopiedUserToken(false), 2000);
  };

  // Standard Facebook Login with optional scopes
  const handleFacebookLogin = async (reRequest = false, customScope?: string) => {
    if (reRequest) setIsReRequesting(true);
    else setIsLoggingIn(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    
    try {
      const params = new URLSearchParams();
      if (reRequest) params.append('rerequest', 'true');
      if (customScope) params.append('scopes', customScope);
      if (typeof window !== "undefined") {
        // Use clean pathname without query parameters
        const cleanFrontendUrl = window.location.origin + window.location.pathname;
        params.append('frontend_url', cleanFrontendUrl);
      }
      const queryStr = params.toString() ? `?${params.toString()}` : '';
      const endpoint = `/api/v1/facebook/connect${queryStr}`;
      
      const res = await api.get(endpoint);
      const authUrl = res.data.authorization_url || res.data.url;
      
      if (authUrl) {
        window.location.href = authUrl;
      } else {
        setErrorMessage("Facebook authorization URL was not returned by server.");
        setIsLoggingIn(false);
        setIsReRequesting(false);
      }
    } catch (error: any) {
      console.error("Failed to fetch Facebook connect URL:", error);
      const msg = error.response?.data?.detail || error.message || "Failed to start Facebook login";
      setErrorMessage(msg);
      setIsLoggingIn(false);
      setIsReRequesting(false);
    }
  };

  // Automatically fetch Pages & Page Access Tokens using User Access Token
  const handleFetchPagesFromUserToken = async () => {
    const tokenToUse = fbUserToken.trim() || fbToken.trim();
    if (!tokenToUse) {
      setErrorMessage("Please enter a User Access Token first or login with Facebook.");
      return;
    }

    setIsFetchingPages(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      // 1. First attempt direct Graph API /me/accounts call
      const graphRes = await fetch(`https://graph.facebook.com/v19.0/me/accounts?fields=id,name,access_token,category&access_token=${tokenToUse}`);
      const graphData = await graphRes.json();

      if (graphData.data && Array.isArray(graphData.data) && graphData.data.length > 0) {
        const pagesList: FacebookPageItem[] = graphData.data.map((p: any) => ({
          page_id: p.id,
          page_name: p.name,
          page_access_token: p.access_token,
          category: p.category
        }));

        setDiscoveredPages(pagesList);
        const first = pagesList[0];
        setFbPageId(first.page_id);
        setFbPageName(first.page_name);
        if (first.page_access_token) {
          setFbToken(first.page_access_token);
        }
        setSuccessMessage(`Successfully fetched ${pagesList.length} Facebook Page(s)! Selected "${first.page_name}".`);
        setIsFetchingPages(false);
        return;
      }

      if (graphData.error) {
        throw new Error(graphData.error.message);
      }

      // 2. Server-side discovery fallback via /api/v1/facebook/save-token
      const backendRes = await api.post('/api/v1/facebook/save-token', {
        access_token: tokenToUse,
        fb_page_id: fbPageId || undefined,
        user_access_token: fbUserToken || undefined
      });

      if (backendRes.data?.pages && backendRes.data.pages.length > 0) {
        const pagesList: FacebookPageItem[] = backendRes.data.pages.map((p: any) => ({
          page_id: p.page_id || p.id,
          page_name: p.page_name || p.name,
          page_access_token: p.page_access_token || p.access_token,
          category: p.category
        }));
        setDiscoveredPages(pagesList);
        const first = pagesList[0];
        setFbPageId(first.page_id);
        setFbPageName(first.page_name);
        if (first.page_access_token) setFbToken(first.page_access_token);
        setSuccessMessage(`Discovered ${pagesList.length} page(s) via server! Selected "${first.page_name}".`);
      } else {
        setErrorMessage("No Facebook Pages found for this token. Ensure your Facebook account is an Admin of at least one Facebook Page.");
      }
    } catch (err: any) {
      console.error("Fetch pages error:", err);
      const msg = err.message || err.response?.data?.detail || "Could not fetch pages. Check your token.";
      setErrorMessage(msg);
    } finally {
      setIsFetchingPages(false);
    }
  };

  const handleSelectPage = async (page: FacebookPageItem) => {
    setFbPageId(page.page_id);
    setFbPageName(page.page_name);
    const effectiveToken = page.page_access_token || fbToken || fbUserToken;
    if (page.page_access_token) {
      setFbToken(page.page_access_token);
    }
    
    // Auto-save selected page immediately
    try {
      await FacebookService.saveFacebookCredentials({
        userAccessToken: fbUserToken || undefined,
        pageAccessToken: effectiveToken,
        pageId: page.page_id,
        pageName: page.page_name
      });
      setIsConnected(true);
      setSuccessMessage(`Selected & saved Page: ${page.page_name} (ID: ${page.page_id})`);
      ActivityService.logActivity({
        title: `Connected Facebook Page: ${page.page_name}`,
        description: `Page ID: ${page.page_id} connected with 24-hour auto-sync.`,
        category: "social",
        platform: "facebook",
        status: "Active",
        actionUrl: "/social-platforms/facebook",
      });
    } catch (e) {
      setSuccessMessage(`Selected Page: ${page.page_name}`);
    }
  };

  // Save Facebook Credentials
  const handleSaveSettings = async () => {
    if (!fbPageId.trim()) {
      setErrorMessage("Facebook Page ID is required.");
      return;
    }
    if (!fbToken.trim() && !fbUserToken.trim()) {
      setErrorMessage("Please provide a Page Access Token or User Access Token.");
      return;
    }

    setIsUpdating(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const activeToken = fbToken.trim() || fbUserToken.trim();

    try {
      await FacebookService.saveFacebookCredentials({
        userAccessToken: fbUserToken.trim() || undefined,
        pageAccessToken: activeToken,
        pageId: fbPageId.trim(),
        pageName: fbPageName.trim() || undefined
      });

      setUpdated(true);
      setIsConnected(true);
      setSuccessMessage("Facebook Page settings saved & activated successfully!");
      ActivityService.logActivity({
        title: `Saved Facebook Credentials: ${fbPageName || fbPageId}`,
        description: `Active Facebook credentials saved with Meta Graph API.`,
        category: "social",
        platform: "facebook",
        status: "Active",
        actionUrl: "/social-platforms/facebook",
      });
      setTimeout(() => setUpdated(false), 3000);
    } catch (error: any) {
      console.error("Failed to update Facebook settings:", error);
      const msg = error.response?.data?.detail || error.message || "Failed to save Facebook settings";
      setErrorMessage(msg);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDisconnect = async () => {
    if (!confirm("Are you sure you want to disconnect Facebook? This will remove saved tokens.")) {
      return;
    }

    setIsDisconnecting(true);
    try {
      await api.post('/api/v1/facebook/disconnect');
      FacebookService.clearStoredCredentials();
      setIsConnected(false);
      setFbToken("");
      setFbUserToken("");
      setFbPageId("");
      setFbPageName("");
      setDiscoveredPages([]);
      setSuccessMessage("Facebook disconnected successfully.");
    } catch (e: any) {
      setErrorMessage("Failed to disconnect Facebook.");
    } finally {
      setIsDisconnecting(false);
    }
  };

  const isActuallyConnected = isConnected || Boolean(fbPageId && (fbToken || fbUserToken));

  return (
    <div 
      style={{ backgroundColor: "#081226" }} 
      className="-my-6 -mx-4 sm:-mx-6 md:-mx-8 px-3 sm:px-6 md:px-8 py-4 sm:py-6 min-h-[calc(100vh-64px)] animate-in fade-in duration-300 font-sans"
    >
      <div className="max-w-4xl 2xl:max-w-6xl mx-auto w-full space-y-6 pb-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#1e2a4a]">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div 
              style={{ backgroundColor: "#081226" }} 
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border border-[#1e2a4a] flex items-center justify-center shrink-0 shadow-lg"
            >
              <FacebookIcon className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 drop-shadow-md" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-normal tracking-wide text-white flex items-center gap-2">
                Facebook Integration
              </h1>
              <p className="text-slate-400 text-xs sm:text-sm mt-1 font-normal tracking-wide">
                Connect your Facebook Page with valid Page &amp; User Access Tokens to automate posting.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto flex-wrap shrink-0">
            {isActuallyConnected ? (
              <div className="flex items-center gap-2 flex-wrap">
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-400 text-xs font-medium shadow-sm">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Connected {fbPageName ? `• ${fbPageName}` : fbPageId ? `• Page ID: ${fbPageId}` : ""}
                </span>
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 dark:bg-blue-500/15 dark:border-blue-500/30 dark:text-blue-300 text-xs font-medium shadow-sm font-mono">
                  <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> {remainingTime ? `Expires in ${remainingTime}` : "24h Auto-Expiry"}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleFacebookLogin(true)}
                  disabled={isLoggingIn || isReRequesting}
                  className="border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 dark:border-blue-500/30 dark:bg-transparent dark:text-blue-300 dark:hover:bg-blue-500/10 text-xs h-8 px-3 flex items-center gap-1.5 cursor-pointer rounded-lg"
                  title="Switch to another Facebook account or re-authorize permissions"
                >
                  {isReRequesting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />}
                  <span className="hidden sm:inline">Switch Account</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDisconnect}
                  disabled={isDisconnecting}
                  className="border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs h-8 px-3 cursor-pointer rounded-lg"
                  title="Disconnect Facebook"
                >
                  {isDisconnecting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                </Button>
              </div>
            ) : (
              <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1c2333] border border-[#2a354c] text-slate-300 text-xs font-normal">
                Not Connected
              </span>
            )}
          </div>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start justify-between text-red-400 text-xs sm:text-sm animate-in fade-in">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-400" />
              <div>
                <p className="font-normal text-red-300">Action Required</p>
                <p className="text-red-400/90 text-xs sm:text-sm mt-0.5 leading-relaxed">{errorMessage}</p>
              </div>
            </div>
            <button onClick={() => setErrorMessage(null)} className="text-xs hover:underline ml-4 text-red-300 shrink-0">
              Dismiss
            </button>
          </div>
        )}

        {/* Success Alert */}
        {successMessage && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start justify-between text-emerald-400 text-xs sm:text-sm animate-in fade-in">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
              <p className="text-emerald-300 text-xs sm:text-sm">{successMessage}</p>
            </div>
            <button onClick={() => setSuccessMessage(null)} className="text-xs hover:underline ml-4 text-emerald-300 shrink-0">
              Dismiss
            </button>
          </div>
        )}

        {/* Fast Facebook Connect Card (Spacious & Buttons Below Subtext) */}
        {!isActuallyConnected && (
          <Card className="bg-[#0c1630] border-[#1e2a4a] shadow-lg rounded-2xl overflow-hidden">
            <CardContent className="p-4 sm:p-5 space-y-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <FacebookIcon className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 drop-shadow-sm" />
                  <h3 className="text-base sm:text-lg font-normal text-white tracking-wide">
                    Fast Facebook OAuth Connect
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 font-normal tracking-wide leading-relaxed max-w-2xl">
                  Log in with Facebook to automatically grant permissions (<code className="text-blue-700 dark:text-blue-300 font-mono text-xs">pages_show_list</code>, <code className="text-blue-700 dark:text-blue-300 font-mono text-xs">public_profile</code>) and retrieve your Facebook Pages securely.
                </p>
              </div>

              {/* Buttons placed BELOW sub text with proper spacing */}
              <div className="flex items-center gap-2 sm:gap-3 flex-wrap pt-1">
                <Button
                  onClick={() => handleFacebookLogin(false, "public_profile,email,pages_show_list,pages_read_engagement,pages_manage_posts")}
                  disabled={isLoggingIn || isReRequesting}
                  className="w-full sm:w-auto h-9 sm:h-10 px-3.5 bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 hover:opacity-95 text-white font-normal rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  {isLoggingIn ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    <>
                      <FacebookIcon className="h-4 w-4 text-white" />
                      Login with Facebook
                    </>
                  )}
                </Button>

                <Button
                  variant="outline"
                  onClick={() => handleFacebookLogin(false, "public_profile,email,pages_show_list")}
                  disabled={isLoggingIn || isReRequesting}
                  className="w-full sm:w-auto h-9 sm:h-10 px-3.5 border-blue-300 bg-blue-50 hover:bg-blue-100 text-blue-700 dark:border-blue-400/30 dark:bg-blue-500/10 dark:hover:bg-blue-500/20 dark:text-blue-300 font-medium rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                  title="Safe connect with basic permissions"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Safe Connect (Basic Pages)
                </Button>

                <Button
                  variant="outline"
                  onClick={() => handleFacebookLogin(true, "public_profile,email,pages_show_list,pages_read_engagement,pages_manage_posts")}
                  disabled={isLoggingIn || isReRequesting}
                  className="h-10 px-4 border-[#1e2a4a] bg-[#162138] hover:bg-[#1e2d4d] text-slate-300 font-normal rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer"
                  title="Forces Facebook permission dialog to reappear"
                >
                  <RefreshCw className="w-4 h-4 text-blue-400" />
                  Re-Login for Page Access
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Discovered Pages Selection Card (if pages found) */}
        {discoveredPages.length > 0 && (
          <Card className="bg-[#0c1630] border-[#1e2a4a] shadow-lg rounded-2xl overflow-hidden">
            <CardHeader className="py-3.5 px-5 sm:px-6 border-b border-[#1e2a4a]">
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-blue-400" />
                <CardTitle className="text-white text-base font-normal">Select Your Facebook Page</CardTitle>
              </div>
              <CardDescription className="text-xs text-slate-400 font-normal mt-0.5">
                We discovered {discoveredPages.length} Facebook Page(s) linked to your account. Click to select:
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {discoveredPages.map((page) => {
                  const isSelected = fbPageId === page.page_id;
                  return (
                    <button
                      key={page.page_id}
                      type="button"
                      onClick={() => handleSelectPage(page)}
                      className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                        isSelected
                          ? "bg-blue-600/20 border-blue-500 text-white shadow"
                          : "bg-[#081226] border-[#1e2a4a] hover:border-slate-500 text-slate-300"
                      }`}
                    >
                      <div className="truncate">
                        <div className="font-normal text-sm truncate flex items-center gap-2">
                          <FacebookIcon className="w-4 h-4 shrink-0" />
                          {page.page_name}
                        </div>
                        <div className="text-xs font-mono text-slate-400 mt-1 truncate">
                          ID: {page.page_id} {page.category ? `• ${page.category}` : ""}
                        </div>
                      </div>
                      {isSelected ? (
                        <span className="p-1 rounded-full bg-blue-500 text-white shrink-0">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="text-xs text-blue-400 hover:underline shrink-0">
                          Select
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Facebook API Credentials & Tokens Card (Spacious Layout) */}
        <Card className="bg-[#0c1630] border-[#1e2a4a] shadow-lg rounded-2xl overflow-hidden">
          <CardHeader className="py-4 px-5 sm:px-6 border-b border-[#1e2a4a]/60">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Key className="h-6.5 w-6.5 text-blue-400" />
                <CardTitle className="text-white text-lg sm:text-xl font-normal tracking-wide">
                  Facebook Credentials &amp; Access Tokens
                </CardTitle>
              </div>
              <span className="text-xs text-slate-400 font-normal">Meta Graph API v19.0</span>
            </div>
            <CardDescription className="text-xs sm:text-sm text-slate-400 font-normal mt-1">
              Manage your User Access Token and Page Access Token separately for full publishing access.
            </CardDescription>
          </CardHeader>
          
          <CardContent className="p-5 sm:p-6 space-y-5">
            {/* 1. User Access Token */}
            <div className="space-y-3 p-4 rounded-xl bg-[#081226] border border-[#1e2a4a]">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <Label className="text-white font-normal flex flex-wrap items-center gap-2 text-sm sm:text-base tracking-wide">
                    <span className="whitespace-nowrap">User Access Token</span>
                    <span className="px-2 py-0.5 rounded text-[10px] sm:text-[11px] bg-blue-100 text-blue-700 border border-blue-200 dark:bg-blue-500/15 dark:text-blue-400 dark:border-transparent font-mono font-medium uppercase whitespace-nowrap shrink-0">
                      Personal Token
                    </span>
                  </Label>
                  <p className="text-xs text-slate-400 font-normal mt-1.5 leading-relaxed">
                    Generated when logging into Facebook or from Meta Graph API Explorer.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {fbUserToken && (
                    <button
                      type="button"
                      onClick={handleCopyUserToken}
                      className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1 font-medium cursor-pointer whitespace-nowrap"
                    >
                      <Copy className="w-3.5 h-3.5" /> {copiedUserToken ? "Copied" : "Copy"}
                    </button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleFetchPagesFromUserToken}
                    disabled={isFetchingPages || !fbUserToken.trim()}
                    className="h-8 text-xs px-3 border-blue-300 bg-blue-50 text-blue-700 hover:bg-blue-100 disabled:opacity-65 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300 dark:hover:bg-blue-500/20 gap-1.5 rounded-lg font-medium cursor-pointer whitespace-nowrap"
                    title="Extract all Facebook Pages and Page Access Tokens from this User Token"
                  >
                    {isFetchingPages ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    )}
                    Fetch Pages &amp; Tokens
                  </Button>
                </div>
              </div>

              <div className="relative mt-2">
                <Input
                  type={showUserToken ? "text" : "password"}
                  placeholder="EAA... (Facebook User Access Token)"
                  value={fbUserToken}
                  onChange={(e) => setFbUserToken(e.target.value)}
                  className="pr-10 border-[#1e2a4a] bg-[#0c1630] text-white font-mono text-sm h-10 outline-none rounded-xl"
                />
                <button
                  type="button"
                  onClick={() => setShowUserToken(!showUserToken)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  title={showUserToken ? "Hide token" : "Show token"}
                >
                  {showUserToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* 2. Facebook Page ID */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <Label className="text-white font-normal text-sm sm:text-base tracking-wide">Facebook Page ID</Label>
                <span className="text-xs text-slate-400 font-normal">Numeric ID of your Page (e.g. 10435...)</span>
              </div>
              <Input 
                placeholder="e.g. 104358912345678" 
                value={fbPageId}
                onChange={(e) => setFbPageId(e.target.value)}
                className="border-[#1e2a4a] bg-[#081226] text-white focus:ring-1 focus:ring-blue-500 outline-none text-sm font-normal h-10 px-3.5 rounded-xl"
              />
            </div>

            {/* 3. Page Access Token */}
            <div className="space-y-3 p-4 rounded-xl bg-[#081226] border border-emerald-500/30">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <Label className="text-white font-normal flex flex-wrap items-center gap-2 text-sm sm:text-base tracking-wide">
                    <span className="whitespace-nowrap">Page Access Token</span>
                    <span className="px-2 py-0.5 rounded text-[10px] sm:text-[11px] bg-emerald-500/15 text-emerald-400 font-mono uppercase whitespace-nowrap shrink-0">
                      Required for Posts &amp; Photos
                    </span>
                  </Label>
                  <p className="text-xs text-slate-400 font-normal mt-1.5 leading-relaxed">
                    The dedicated token required by Facebook Graph API to publish posts directly to your Page.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {fbToken && (
                    <button
                      type="button"
                      onClick={handleCopyPageToken}
                      className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-normal cursor-pointer whitespace-nowrap"
                    >
                      <Copy className="w-3.5 h-3.5" /> {copiedPageToken ? "Copied" : "Copy"}
                    </button>
                  )}
                  {!isActuallyConnected && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleFacebookLogin(true)}
                      disabled={isLoggingIn || isReRequesting}
                      className="h-8 text-xs px-3 border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 gap-1.5 rounded-lg cursor-pointer whitespace-nowrap"
                      title="Re-run Facebook Login to grant page access permissions"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
                      Re-request Page Login
                    </Button>
                  )}
                </div>
              </div>

              <div className="relative mt-2">
                <Input 
                  type={showPageToken ? "text" : "password"} 
                  placeholder="EAA... (Dedicated Page Access Token)" 
                  value={fbToken}
                  onChange={(e) => setFbToken(e.target.value)}
                  className="pr-10 border-[#1e2a4a] bg-[#0c1630] text-emerald-300 focus:ring-1 focus:ring-emerald-500 outline-none font-mono text-sm h-10 rounded-xl"
                />
                <button
                  type="button"
                  onClick={() => setShowPageToken(!showPageToken)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  title={showPageToken ? "Hide token" : "Show token"}
                >
                  {showPageToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isActuallyConnected && (
              <div className="space-y-2 pt-1">
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20 flex items-center justify-between text-xs sm:text-sm text-emerald-700 dark:text-emerald-300">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    Facebook account is active &amp; credentials are automatically saved.
                  </span>
                  <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400/80">Active</span>
                </div>
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 dark:bg-blue-500/10 dark:border-blue-500/20 flex items-center justify-between text-xs sm:text-sm text-blue-700 dark:text-blue-300">
                  <span className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    24-Hour Auto-Delete Policy: Tokens are refreshed securely.
                  </span>
                  <span className="font-mono text-xs text-blue-700 dark:text-blue-400 font-normal">
                    {remainingTime ? `Expires in ${remainingTime}` : "24h Auto-Expiry"}
                  </span>
                </div>
                {tokenPermissionWarning && (
                  <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-200 text-xs sm:text-sm flex items-start gap-2.5 animate-in fade-in">
                    <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-normal text-amber-300">Missing Publishing Permission</p>
                      <p className="mt-1 leading-relaxed text-amber-200/90">{tokenPermissionWarning}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Action Button */}
            <Button 
              onClick={handleSaveSettings} 
              disabled={isUpdating} 
              style={{ background: "linear-gradient(90deg, #fc9a5d 0%, #f0449b 33%, #be32ff 66%, #7d36fa 100%)" }}
              className="w-full h-10 hover:opacity-95 text-white font-normal rounded-xl text-xs sm:text-sm tracking-wide transition-all shadow-md cursor-pointer mt-2"
            >
              {isUpdating ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving Facebook Credentials...</>
              ) : updated ? (
                <><Check className="mr-2 h-4 w-4 text-emerald-400" /> Settings Saved Successfully!</>
              ) : isActuallyConnected ? (
                "Update Facebook Credentials"
              ) : (
                "Save Facebook Settings"
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
