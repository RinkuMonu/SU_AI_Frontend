"use client";

import { useState, useEffect } from "react";
import { 
  Loader2, 
  Check, 
  ShieldCheck, 
  Trash2, 
  Eye, 
  EyeOff, 
  CheckCircle2, 
  ExternalLink 
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";

const LinkedinIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" rx="5" fill="#0A66C2" />
    <path
      d="M6.88 8.56H9.84V18H6.88V8.56ZM8.36 3.84C9.31 3.84 10.08 4.61 10.08 5.56C10.08 6.51 9.31 7.28 8.36 7.28C7.41 7.28 6.64 6.51 6.64 5.56C6.64 4.61 7.41 3.84 8.36 3.84ZM11.44 8.56H14.28V9.85H14.32C14.72 9.09 15.7 8.28 17.18 8.28C20.24 8.28 20.8 10.29 20.8 12.91V18H17.84V13.36C17.84 12.25 17.82 10.83 16.29 10.83C14.74 10.83 14.5 12.04 14.5 13.28V18H11.54L11.44 8.56Z"
      fill="#FFFFFF"
    />
  </svg>
);

export default function LinkedinIntegrationPage() {
  const [isUpdating, setIsUpdating] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const [updated, setUpdated] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [showToken, setShowToken] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [authorId, setAuthorId] = useState("");
  const [token, setToken] = useState("");

  const isConnected = Boolean(authorId && token);

  useEffect(() => {
    async function fetchSettings() {
      setIsLoadingData(true);
      try {
        let fetchedAuthorId = "";
        let fetchedToken = "";

        // 1. Try fetching from business
        try {
          const res = await api.get("/api/v1/businesses/me");
          const bizData = res.data?.data || res.data;
          if (bizData) {
            fetchedAuthorId = bizData.linkedin_author_id || "";
            fetchedToken = bizData.linkedin_access_token || "";
          }
        } catch (e) {
          console.warn("Could not fetch business:", e);
        }

        // 2. Fallback to user auth profile (/api/v1/auth/me)
        if (!fetchedAuthorId || !fetchedToken) {
          try {
            const userRes = await api.get("/api/v1/auth/me");
            const userData = userRes.data?.data || userRes.data;
            if (userData) {
              fetchedAuthorId = fetchedAuthorId || userData.linkedin_author_id || "";
              fetchedToken = fetchedToken || userData.linkedin_access_token || "";
            }
          } catch (e) {
            console.warn("Could not fetch user profile:", e);
          }
        }

        // 3. Fallback to /api/v1/auth/linkedin/status
        if (!fetchedAuthorId || !fetchedToken) {
          try {
            const statusRes = await api.get("/api/v1/auth/linkedin/status");
            const statusData = statusRes.data?.data || statusRes.data;
            if (statusData) {
              fetchedAuthorId = fetchedAuthorId || statusData.author_id || statusData.linkedin_author_id || "";
              fetchedToken = fetchedToken || statusData.access_token || statusData.linkedin_access_token || "";
            }
          } catch (e) {
            console.warn("Could not fetch linkedin status:", e);
          }
        }

        // 4. Fallback to localStorage
        if (typeof window !== "undefined") {
          fetchedAuthorId = fetchedAuthorId || localStorage.getItem("linkedin_author_id") || "";
          fetchedToken = fetchedToken || localStorage.getItem("linkedin_access_token") || "";
        }

        if (fetchedAuthorId) {
          setAuthorId(fetchedAuthorId);
          if (typeof window !== "undefined") {
            localStorage.setItem("linkedin_author_id", fetchedAuthorId);
          }
        }
        if (fetchedToken) {
          setToken(fetchedToken);
          if (typeof window !== "undefined") {
            localStorage.setItem("linkedin_access_token", fetchedToken);
          }
        }
      } catch (err) {
        console.warn("Could not fetch business LinkedIn settings:", err);
      } finally {
        setIsLoadingData(false);
      }
    }

    fetchSettings();
  }, []);

  const handleOAuthConnect = async () => {
    setIsConnecting(true);
    setMessage(null);
    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
      const redirectUri = `${origin}/login/user`;
      if (typeof window !== "undefined") {
        sessionStorage.setItem("linkedin_auth_mode", "login");
        sessionStorage.setItem("auth_redirect_after", "/social-platforms/linkedin");
        localStorage.setItem("linkedin_oauth_pending", "true");
      }

      const res = await api.get(`/api/v1/auth/linkedin/connect?redirect_uri=${encodeURIComponent(redirectUri)}&mode=login`);
      const authUrl = res.data?.authorization_url || res.data?.url;
      if (authUrl) {
        window.location.href = authUrl;
        return;
      }
      // Direct LinkedIn OAuth fallback
      const clientId = process.env.NEXT_PUBLIC_LINKEDIN_CLIENT_ID || "868tp3n7eu94td";
      const scope = "openid profile email w_member_social";
      const state = "login_linkedin_" + Math.random().toString(36).substring(7);
      window.location.href = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}&scope=${encodeURIComponent(scope)}`;
    } catch (err: any) {
      console.error("LinkedIn OAuth initiation error:", err);
      setMessage({ type: "error", text: err.response?.data?.detail || err.message || "Failed to start LinkedIn connection." });
      setIsConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    if (!confirm("Are you sure you want to disconnect LinkedIn? Automated publishing will pause.")) return;
    setIsDisconnecting(true);
    setMessage(null);
    try {
      await api.put("/api/v1/businesses/me", {
        linkedin_author_id: "",
        linkedin_access_token: "",
        linkedin_connected: false,
      });
      try {
        await api.post("/api/v1/auth/linkedin/disconnect");
      } catch (_) {}
      if (typeof window !== "undefined") {
        localStorage.removeItem("linkedin_author_id");
        localStorage.removeItem("linkedin_access_token");
        localStorage.removeItem("linkedin_oauth_pending");
      }
      setAuthorId("");
      setToken("");
      setMessage({ type: "success", text: "LinkedIn disconnected successfully." });
    } catch (err: any) {
      console.error("LinkedIn disconnect error:", err);
      setMessage({ type: "error", text: "Failed to disconnect LinkedIn." });
    } finally {
      setIsDisconnecting(false);
    }
  };

  const handleUpdate = async () => {
    setIsUpdating(true);
    setMessage(null);
    try {
      const cleanAuthor = authorId.trim();
      const cleanToken = token.trim();
      const connected = Boolean(cleanAuthor && cleanToken);

      await api.put("/api/v1/businesses/me", {
        linkedin_author_id: cleanAuthor,
        linkedin_access_token: cleanToken,
        linkedin_connected: connected,
      });

      try {
        await api.post("/api/v1/auth/linkedin/save-credentials", {
          author_id: cleanAuthor,
          access_token: cleanToken,
          connected: connected,
        });
      } catch (saveErr) {
        console.warn("Secondary save endpoint notice:", saveErr);
      }

      if (typeof window !== "undefined") {
        if (cleanAuthor) localStorage.setItem("linkedin_author_id", cleanAuthor);
        else localStorage.removeItem("linkedin_author_id");
        if (cleanToken) localStorage.setItem("linkedin_access_token", cleanToken);
        else localStorage.removeItem("linkedin_access_token");
      }

      setUpdated(true);
      setMessage({ type: "success", text: "LinkedIn settings saved successfully." });
      setTimeout(() => setUpdated(false), 3000);
    } catch (error: any) {
      console.error("Failed to update LinkedIn", error);
      setMessage({ type: "error", text: error.response?.data?.detail || "Failed to save settings." });
    } finally {
      setIsUpdating(false);
    }
  };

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
              <LinkedinIcon className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 drop-shadow-md" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-normal tracking-wide text-white">LinkedIn Integration</h1>
              <p className="text-slate-400 text-xs sm:text-sm mt-1 font-normal tracking-wide">
                Connect your personal profile or company page to auto-publish AI posts &amp; articles.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
            {isLoadingData ? (
              <Loader2 className="h-4 w-4 text-slate-400 animate-spin" />
            ) : isConnected ? (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-normal bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm whitespace-nowrap">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                Connected
              </span>
            ) : (
              <span className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-normal bg-[#1c2333] border border-[#2a354c] text-slate-300 whitespace-nowrap">
                Not Connected
              </span>
            )}
          </div>
        </div>

        {/* Message Alert */}
        {message && (
          <div
            className={`p-3.5 rounded-xl border text-xs sm:text-sm flex items-center justify-between ${
              message.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : "bg-red-500/10 border-red-500/30 text-red-300"
            }`}
          >
            <span>{message.text}</span>
            <button
              onClick={() => setMessage(null)}
              className="text-xs text-slate-400 hover:text-white ml-3"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* 1-Click Fast Connect Card */}
        <Card className="bg-[#0c1630] border-[#1e2a4a] shadow-lg rounded-2xl overflow-hidden">
          <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-[#1e2a4a]/60">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6 text-blue-400 shrink-0" />
                <CardTitle className="text-white text-base sm:text-lg font-normal tracking-wide">
                  LinkedIn Connection Status
                </CardTitle>
              </div>
              <CardDescription className="text-xs text-slate-400 font-normal">
                Authorize to publish posts directly to your LinkedIn feed.
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="p-5 sm:p-6">
            <div className="p-4 sm:p-5 rounded-xl bg-[#081226] border border-[#1e2a4a] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="text-sm sm:text-base font-normal text-white flex items-center gap-2.5 tracking-wide">
                  <LinkedinIcon className="w-8.5 h-8.5 sm:w-9 sm:h-9 shrink-0 drop-shadow-sm" />
                  <span>{isConnected ? "Account Connected" : "Connect LinkedIn with 1-Click"}</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-400 font-normal">
                  {isConnected
                    ? `Active Author ID: ${authorId}`
                    : "Sign in with LinkedIn to authorize automatic post publishing."}
                </p>
              </div>

              <div className="flex items-center gap-2 w-full lg:w-auto shrink-0">
                {isConnected ? (
                  <Button
                    onClick={handleDisconnect}
                    disabled={isDisconnecting}
                    variant="outline"
                    className="w-full lg:w-auto border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs sm:text-sm h-9 px-4 rounded-xl cursor-pointer"
                  >
                    {isDisconnecting ? (
                      <><Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> Disconnecting...</>
                    ) : (
                      <><Trash2 className="mr-1.5 h-4 w-4" /> Disconnect</>
                    )}
                  </Button>
                ) : (
                  <Button
                    onClick={handleOAuthConnect}
                    disabled={isConnecting}
                    className="w-full lg:w-auto justify-center bg-[#0A66C2] hover:bg-[#004182] text-white text-xs sm:text-sm h-10 px-4 font-normal rounded-xl transition-all shadow-md cursor-pointer flex items-center gap-2 whitespace-nowrap"
                  >
                    {isConnecting ? (
                      <><Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> Connecting...</>
                    ) : (
                      <>
                        <LinkedinIcon className="h-5 w-5" />
                        Connect LinkedIn Account
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Advanced / Manual Credentials Card */}
        <Card className="bg-[#0c1630] border-[#1e2a4a] shadow-lg rounded-2xl overflow-hidden">
          <CardHeader className="py-4 px-5 sm:px-6 border-b border-[#1e2a4a]/60">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-3">
                <LinkedinIcon className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 drop-shadow-sm" />
                <CardTitle className="text-white text-lg sm:text-xl font-normal tracking-wide">
                  Advanced: Manual Credentials
                </CardTitle>
              </div>
              <CardDescription className="text-xs sm:text-sm text-slate-400 font-normal">
                Optionally specify a custom LinkedIn Author URN or long-lived Token.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-5 sm:p-6 space-y-5">
            <div className="space-y-2">
              <Label className="text-white font-normal text-sm sm:text-base tracking-wide">LinkedIn Author ID (URN)</Label>
              <Input 
                placeholder="e.g. urn:li:person:12345678 or urn:li:organization:123456" 
                value={authorId}
                onChange={(e) => setAuthorId(e.target.value)}
                className="border-[#1e2a4a] bg-[#081226] text-white focus:ring-1 focus:ring-blue-500 font-mono text-sm h-10 px-3.5 rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-white font-normal text-sm sm:text-base tracking-wide">Access Token</Label>
                <button
                  type="button"
                  onClick={() => setShowToken(!showToken)}
                  className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 cursor-pointer"
                >
                  {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  {showToken ? "Hide" : "Show"}
                </button>
              </div>
              <div className="relative">
                <Input 
                  type={showToken ? "text" : "password"} 
                  placeholder="AQV..." 
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="border-[#1e2a4a] bg-[#081226] text-white focus:ring-1 focus:ring-blue-500 font-mono text-sm h-10 px-3.5 pr-11 rounded-xl"
                />
              </div>
            </div>

            <Button 
              onClick={handleUpdate} 
              disabled={isUpdating} 
              style={{ background: "linear-gradient(90deg, #fc9a5d 0%, #f0449b 33%, #be32ff 66%, #7d36fa 100%)" }}
              className="w-full h-10 hover:opacity-95 text-white font-normal rounded-xl text-xs sm:text-sm tracking-wide transition-all shadow-md cursor-pointer mt-2"
            >
              {isUpdating ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
              ) : updated ? (
                <><CheckCircle2 className="mr-2 h-4 w-4 text-emerald-300" /> Saved</>
              ) : (
                "Save LinkedIn Settings"
              )}
            </Button>

            <p className="text-xs text-slate-400 text-center font-normal pt-2">
              Need developer credentials?{" "}
              <a 
                href="https://www.linkedin.com/developers/apps" 
                target="_blank" 
                rel="noreferrer"
                className="text-blue-400 hover:underline inline-flex items-center gap-1"
              >
                LinkedIn Developer Portal <ExternalLink className="h-3 w-3 ml-0.5" />
              </a>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
