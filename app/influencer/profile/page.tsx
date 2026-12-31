"use client";

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, ShieldCheck, Sparkles, Save, CheckCircle2, AlertCircle, ArrowUpRight, ChevronDown, Info, Loader2 } from 'lucide-react';
import { InstagramIcon, FacebookIcon, LinkedInIcon } from '@/components/social/SocialIcons';
import influencerService, { InfluencerProfile } from '@/services/influencer.service';
import { creatorOnboardingService } from '@/services/creator-onboarding.service';
import { useAuth } from '@/components/auth/AuthProvider';
import { useSiteTheme } from '@/components/theme/SiteThemeToggle';

export default function InfluencerProfilePage() {
  const { user } = useAuth();
  const { siteDark } = useSiteTheme();
  const [profile, setProfile] = useState<InfluencerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [category, setCategory] = useState('Fashion & Lifestyle');
  const [location, setLocation] = useState('India');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [facebookUrl, setFacebookUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [followerCount, setFollowerCount] = useState<number | ''>('');
  const [engagementRate, setEngagementRate] = useState<number | ''>('');
  const [expectedRate, setExpectedRate] = useState<number | ''>('');

  // Initial baseline form state to track dirty status (prevent redundant API calls)
  const [initialFormState, setInitialFormState] = useState<{
    fullName: string;
    username: string;
    bio: string;
    category: string;
    location: string;
    instagramUrl: string;
    facebookUrl: string;
    linkedinUrl: string;
    youtubeUrl: string;
    followerCount: number | '';
    engagementRate: number | '';
    expectedRate: number | '';
  } | null>(null);

  // Field-specific validation errors
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Username live validation & debounced duplicate checking
  const [usernameChecking, setUsernameChecking] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState<{
    available: boolean | null;
    message: string;
    suggestions: string[];
  }>({
    available: null,
    message: '',
    suggestions: [],
  });

  // Debounced username duplicate and format checking (500ms)
  useEffect(() => {
    if (!initialFormState) return;

    const trimmed = username.trim();
    const clean = trimmed.replace(/^@+/, '');
    const initialClean = initialFormState.username.replace(/^@+/, '').trim();

    // 1. Current registered handle unchanged
    if (clean && clean.toLowerCase() === initialClean.toLowerCase()) {
      setUsernameChecking(false);
      setUsernameStatus({
        available: true,
        message: 'Current registered handle',
        suggestions: [],
      });
      setFieldErrors(prev => ({ ...prev, username: '' }));
      return;
    }

    // 2. Empty or only '@'
    if (!trimmed && !initialClean) {
      setUsernameChecking(false);
      setUsernameStatus({ available: null, message: '', suggestions: [] });
      setFieldErrors(prev => ({ ...prev, username: '' }));
      return;
    }

    if (trimmed === '@') {
      setUsernameChecking(false);
      setUsernameStatus({
        available: false,
        message: "Username cannot be just '@'. Please enter a valid handle.",
        suggestions: [],
      });
      setFieldErrors(prev => ({
        ...prev,
        username: "Username cannot be just '@'. Please enter a valid handle.",
      }));
      return;
    }

    if (!clean) {
      setUsernameChecking(false);
      setUsernameStatus({
        available: false,
        message: 'Username is required.',
        suggestions: [],
      });
      setFieldErrors(prev => ({
        ...prev,
        username: 'Username is required.',
      }));
      return;
    }

    // 3. Minimum 3 characters
    if (clean.length < 3) {
      setUsernameChecking(false);
      setUsernameStatus({
        available: false,
        message: 'Username must be at least 3 characters.',
        suggestions: [],
      });
      setFieldErrors(prev => ({ ...prev, username: 'Username must be at least 3 characters.' }));
      return;
    }

    // 4. Character format check
    if (!/^[a-zA-Z0-9._]+$/.test(clean)) {
      setUsernameChecking(false);
      setUsernameStatus({
        available: false,
        message: 'Username can only contain letters, numbers, underscores, and dots.',
        suggestions: [],
      });
      setFieldErrors(prev => ({
        ...prev,
        username: 'Username can only contain letters, numbers, underscores, and dots.',
      }));
      return;
    }

    // 5. Trigger debounced API check
    setUsernameChecking(true);
    const timer = setTimeout(async () => {
      try {
        const res = await creatorOnboardingService.checkUsernameAvailability(clean);
        setUsernameChecking(false);
        setUsernameStatus({
          available: res.available,
          message: res.message,
          suggestions: res.suggestions || [],
        });
        if (!res.available) {
          setFieldErrors(prev => ({ ...prev, username: res.message }));
        } else {
          setFieldErrors(prev => ({ ...prev, username: '' }));
        }
      } catch {
        setUsernameChecking(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [username, initialFormState]);

  useEffect(() => {
    let ignore = false;
    // Authoritative load from backend profile API first; fallback to onboarding only when empty
    influencerService.getMyProfile()
      .then(res => {
        if (ignore) return;
        if (res.success && res.data) {
          const d = res.data;
          setProfile(d);
          const resolvedName =
            d.fullName ||
            (d as any).full_name ||
            (user?.fullName && !user.fullName.startsWith('User ') ? user.fullName : (user?.name && !user.name.startsWith('User ') ? user.name : ''));
          const resolvedUsername = d.username || (user as any)?.username || '';
          const resolvedBio = d.bio || '';
          const resolvedCategory = d.category || (d as any).primary_niche || 'Fashion & Lifestyle';
          const resolvedLocation = d.location || '';
          const resolvedInstagram = d.instagram_url || d.social_accounts?.instagram?.url || '';
          const resolvedFacebook = d.facebook_url || d.social_accounts?.facebook?.url || '';
          const resolvedLinkedin = d.linkedin_url || d.social_accounts?.linkedin?.url || '';
          const resolvedYoutube = (d as any).youtube_url || d.social_accounts?.youtube?.url || '';
          const resolvedFollowers = Number(d.follower_count ?? (d as any).followers ?? 0);
          const resolvedEngagement = Number(d.engagement_rate ?? 0);
          const resolvedRate = Number(d.expectedPricePerPost ?? (d as any).expected_rate ?? 0);

          setFullName(resolvedName);
          setUsername(resolvedUsername);
          setBio(resolvedBio);
          setCategory(resolvedCategory);
          setLocation(resolvedLocation);
          setInstagramUrl(resolvedInstagram);
          setFacebookUrl(resolvedFacebook);
          setLinkedinUrl(resolvedLinkedin);
          setYoutubeUrl(resolvedYoutube);
          setFollowerCount(resolvedFollowers);
          setEngagementRate(resolvedEngagement);
          setExpectedRate(resolvedRate);

          setInitialFormState({
            fullName: resolvedName,
            username: resolvedUsername,
            bio: resolvedBio,
            category: resolvedCategory,
            location: resolvedLocation,
            instagramUrl: resolvedInstagram,
            facebookUrl: resolvedFacebook,
            linkedinUrl: resolvedLinkedin,
            youtubeUrl: resolvedYoutube,
            followerCount: resolvedFollowers,
            engagementRate: resolvedEngagement,
            expectedRate: resolvedRate,
          });
        } else {
          void creatorOnboardingService.loadOnboardingData(user).then((local) => {
            if (ignore) return;
            const defaultName =
              local?.fullName ||
              (user?.fullName && !user.fullName.startsWith('User ') ? user.fullName : '') ||
              (user?.name && !user.name.startsWith('User ') ? user.name : '') ||
              '';
            const uName = local?.username || (user as any)?.username || '';
            const lBio = local?.bio || '';
            const lCat = local?.niches?.[0] || 'Fashion & Lifestyle';
            const lLoc = local?.location || '';
            const ig = local?.socialAccounts?.find(s => s.platform === 'instagram')?.url || '';
            const fb = local?.socialAccounts?.find(s => s.platform === 'facebook')?.url || '';
            const li = local?.socialAccounts?.find(s => s.platform === 'linkedin')?.url || '';
            setFullName(defaultName);
            setUsername(uName);
            setBio(lBio);
            setCategory(lCat);
            setLocation(lLoc);
            setInstagramUrl(ig);
            setFacebookUrl(fb);
            setLinkedinUrl(li);
            setYoutubeUrl('');
            setFollowerCount(0);
            setEngagementRate(0);
            setExpectedRate(0);
            setInitialFormState({
              fullName: defaultName,
              username: uName,
              bio: lBio,
              category: lCat,
              location: lLoc,
              instagramUrl: ig,
              facebookUrl: fb,
              linkedinUrl: li,
              youtubeUrl: '',
              followerCount: 0,
              engagementRate: 0,
              expectedRate: 0,
            });
          }).catch(() => {});
        }
      })
      .catch(() => {
        if (ignore) return;
        const defaultName =
          (user?.fullName && !user.fullName.startsWith('User ') ? user.fullName : '') ||
          (user?.name && !user.name.startsWith('User ') ? user.name : '') ||
          '';
        setFullName(defaultName);
        setUsername((user as any)?.username || '');
        setLocation('');
        setCategory('Fashion & Lifestyle');
        setFollowerCount(0);
        setEngagementRate(0);
        setExpectedRate(0);
        setInitialFormState({
          fullName: defaultName,
          username: (user as any)?.username || '',
          bio: '',
          category: 'Fashion & Lifestyle',
          location: '',
          instagramUrl: '',
          facebookUrl: '',
          linkedinUrl: '',
          youtubeUrl: '',
          followerCount: 0,
          engagementRate: 0,
          expectedRate: 0,
        });
      })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [user]);

  // Compute whether any field has actually changed from the baseline
  const isDirty = useMemo(() => {
    if (!initialFormState) return false;
    return (
      fullName.trim() !== initialFormState.fullName.trim() ||
      username.trim().replace(/^@/, '') !== initialFormState.username.trim().replace(/^@/, '') ||
      bio.trim() !== initialFormState.bio.trim() ||
      category !== initialFormState.category ||
      location.trim() !== initialFormState.location.trim() ||
      instagramUrl.trim() !== initialFormState.instagramUrl.trim() ||
      facebookUrl.trim() !== initialFormState.facebookUrl.trim() ||
      linkedinUrl.trim() !== initialFormState.linkedinUrl.trim() ||
      youtubeUrl.trim() !== initialFormState.youtubeUrl.trim() ||
      String(followerCount) !== String(initialFormState.followerCount) ||
      String(engagementRate) !== String(initialFormState.engagementRate) ||
      String(expectedRate) !== String(initialFormState.expectedRate)
    );
  }, [
    initialFormState,
    fullName,
    username,
    bio,
    category,
    location,
    instagramUrl,
    facebookUrl,
    linkedinUrl,
    youtubeUrl,
    followerCount,
    engagementRate,
    expectedRate,
  ]);

  // Comprehensive client-side form validation
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    // 1. Full Creator Name
    const trimmedName = fullName.trim();
    if (!trimmedName) {
      errors.fullName = "Full creator name is required.";
    } else if (trimmedName.length < 2) {
      errors.fullName = "Full creator name must be at least 2 characters.";
    } else if (trimmedName.length > 100) {
      errors.fullName = "Full creator name cannot exceed 100 characters.";
    }

    // 2. Username / Handle
    const cleanUsername = username.replace(/^@+/, '').trim();
    if (!cleanUsername) {
      errors.username = username.trim() === '@'
        ? "Username cannot be just '@'. Please enter a valid handle."
        : "Username / handle is required.";
    } else if (cleanUsername.length < 3 || cleanUsername.length > 30) {
      errors.username = "Username must be between 3 and 30 characters.";
    } else if (!/^[a-zA-Z0-9._]+$/.test(cleanUsername)) {
      errors.username = "Username can only contain letters, numbers, underscores, and dots.";
    } else if (usernameStatus.available === false) {
      errors.username = usernameStatus.message || "This username is already taken. Please choose another.";
    }

    // 3. Bio / Summary
    if (bio && bio.length > 1000) {
      errors.bio = "Bio cannot exceed 1000 characters.";
    }

    // 4. Location
    if (location && location.length > 100) {
      errors.location = "Location cannot exceed 100 characters.";
    }

    // 5. Expected Rate / Reel
    if (expectedRate === '' || expectedRate === undefined || expectedRate === null) {
      errors.expectedRate = "Expected rate per reel is required.";
    } else {
      const rateNum = Number(expectedRate);
      if (isNaN(rateNum) || rateNum < 0) {
        errors.expectedRate = "Expected rate cannot be negative.";
      } else if (rateNum > 50000000) {
        errors.expectedRate = "Expected rate cannot exceed ₹5,00,00,000.";
      }
    }

    // 6. Total Follower Count
    if (followerCount === '' || followerCount === undefined || followerCount === null) {
      errors.followerCount = "Total follower count is required.";
    } else {
      const countNum = Number(followerCount);
      if (isNaN(countNum) || countNum < 0) {
        errors.followerCount = "Follower count cannot be negative.";
      } else if (!Number.isInteger(countNum)) {
        errors.followerCount = "Follower count must be a whole integer.";
      } else if (countNum > 1000000000) {
        errors.followerCount = "Follower count cannot exceed 1,000,000,000.";
      }
    }

    // 7. Average Engagement Rate (0% - 100% ONLY)
    if (engagementRate === '' || engagementRate === undefined || engagementRate === null) {
      errors.engagementRate = "Average engagement rate is required.";
    } else {
      const engNum = Number(engagementRate);
      if (isNaN(engNum)) {
        errors.engagementRate = "Please enter a valid numeric percentage.";
      } else if (engNum < 0) {
        errors.engagementRate = "Engagement rate cannot be negative.";
      } else if (engNum > 100) {
        errors.engagementRate = "Engagement rate cannot exceed 100% (e.g. enter 4.2 for 4.2%).";
      }
    }

    // 8. Social Handles Validation
    const urlPattern = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
    if (instagramUrl.trim()) {
      const ig = instagramUrl.trim();
      if (!urlPattern.test(ig) && !ig.startsWith('@')) {
        errors.instagramUrl = "Please enter a valid Instagram URL (e.g. https://instagram.com/yourhandle).";
      }
    }
    if (facebookUrl.trim()) {
      const fb = facebookUrl.trim();
      if (!urlPattern.test(fb)) {
        errors.facebookUrl = "Please enter a valid Facebook URL (e.g. https://facebook.com/yourpage).";
      }
    }
    if (linkedinUrl.trim()) {
      const li = linkedinUrl.trim();
      if (!urlPattern.test(li)) {
        errors.linkedinUrl = "Please enter a valid LinkedIn URL (e.g. https://linkedin.com/in/yourprofile).";
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setInfoMessage(null);

    // 1. Prevent unnecessary API call if no changes were made
    if (!isDirty) {
      setInfoMessage("No changes detected. Your Media Kit is already up to date.");
      setTimeout(() => setInfoMessage(null), 3500);
      return;
    }

    // 2. Perform comprehensive client-side validation
    if (!validateForm()) {
      setError("Please fix the validation errors highlighted below before saving.");
      return;
    }

    setSaving(true);

    try {
      const cleanFollowers = typeof followerCount === 'number' ? Math.max(0, followerCount) : 0;
      const cleanEngagement = typeof engagementRate === 'number' ? Math.min(100, Math.max(0, engagementRate)) : 0;
      const cleanRate = typeof expectedRate === 'number' ? Math.max(0, expectedRate) : 0;

      const res = await influencerService.updateMyProfile({
        fullName: fullName.trim(),
        username: username.replace(/^@/, '').trim(),
        bio: bio.trim(),
        category,
        location: location.trim(),
        instagram_url: instagramUrl.trim(),
        facebook_url: facebookUrl.trim(),
        linkedin_url: linkedinUrl.trim(),
        youtube_url: youtubeUrl.trim(),
        niches: category ? [category] : undefined,
        follower_count: cleanFollowers,
        engagement_rate: cleanEngagement,
        expectedPricePerPost: cleanRate
      });

      if (res.success) {
        setSuccess(true);
        setProfile(res.data);
        // Reset initial baseline to current values so isDirty resets to false
        setInitialFormState({
          fullName: fullName.trim(),
          username: username.replace(/^@/, '').trim(),
          bio: bio.trim(),
          category,
          location: location.trim(),
          instagramUrl: instagramUrl.trim(),
          facebookUrl: facebookUrl.trim(),
          linkedinUrl: linkedinUrl.trim(),
          youtubeUrl: youtubeUrl.trim(),
          followerCount: cleanFollowers,
          engagementRate: cleanEngagement,
          expectedRate: cleanRate,
        });
        setFieldErrors({});
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError(res.message || 'Failed to update profile.');
      }
    } catch (err: any) {
      setError(err?.response?.data?.detail || err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-white/10 gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-medium text-white tracking-tight flex items-center gap-2">
            <User className="w-6 h-6 text-[#be32ff] shrink-0" />
            <span>Creator Media Kit &amp; Profile</span>
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Keep your media kit up to date. Verified brands look at these details before sending paid deals.
          </p>
        </div>

        <Link
          href="/influencer/social-accounts"
          className="h-10 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-200 hover:text-white border border-white/10 text-xs font-medium inline-flex items-center gap-1.5 transition-all self-start sm:self-auto cursor-pointer !whitespace-nowrap shrink-0 w-fit"
        >
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="!whitespace-nowrap">Social Accounts &amp; OAuth</span>
          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
        </Link>
      </div>

      {success && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Profile &amp; Media Kit updated successfully!</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {infoMessage && (
        <div className="p-4 rounded-2xl bg-sky-500/15 border border-sky-500/30 text-sky-300 text-xs font-medium flex items-center gap-2">
          <Info className="w-4 h-4 text-sky-400 shrink-0" />
          <span>{infoMessage}</span>
        </div>
      )}

      {/* OAuth Verification Promotion Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/40 via-blue-950/30 to-black/40 border border-purple-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#be32ff]/20 text-[#d87aff] shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-medium text-white tracking-wider">
              Verify Your Social Channels for 3x Higher Campaign Inquiries
            </h4>
            <p className="text-[11px] text-neutral-300 mt-0.5">
              Connect Instagram, Facebook, and LinkedIn via OAuth in Social Accounts to earn official verification badges.
            </p>
          </div>
        </div>
        <Link
          href="/influencer/social-accounts"
          className="w-full sm:w-auto justify-center px-4 py-2 rounded-xl bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] text-white text-xs font-medium shadow-md hover:opacity-90 shrink-0 inline-flex items-center gap-1"
        >
          <span>Manage Social Accounts</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <form onSubmit={handleSave} noValidate>
        <Card className="bg-[#0f1017] border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-8 space-y-5 sm:space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2.5">
              <Label className="text-xs text-neutral-300 font-medium flex items-center justify-between">
                <span>Full Creator Name <span className="text-pink-400">*</span></span>
              </Label>
              <Input
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (fieldErrors.fullName) setFieldErrors(prev => ({ ...prev, fullName: '' }));
                }}
                placeholder="e.g. Maya Patel"
                className={`h-11 rounded-xl bg-black/40 text-xs text-white ${fieldErrors.fullName ? 'border-rose-500/80 focus-visible:ring-rose-500' : 'border-white/10'}`}
              />
              {fieldErrors.fullName && (
                <p className="text-[11px] text-rose-400 font-medium">{fieldErrors.fullName}</p>
              )}
            </div>

            <div className="space-y-2.5">
              <Label className="text-xs text-neutral-300 font-medium flex items-center justify-between">
                <span>Username / Handle <span className="text-pink-400">*</span></span>
                {usernameChecking && (
                  <span className="text-[10px] text-pink-400 flex items-center gap-1 font-normal animate-pulse">
                    <Loader2 className="w-3 h-3 animate-spin" /> Checking availability...
                  </span>
                )}
                {!usernameChecking && usernameStatus.available === true && usernameStatus.message && (
                  <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-medium">
                    <CheckCircle2 className="w-3 h-3" /> {usernameStatus.message}
                  </span>
                )}
              </Label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 text-xs font-medium select-none">
                  @
                </span>
                <Input
                  value={username.startsWith('@') ? username.slice(1) : username}
                  onChange={(e) => {
                    const rawVal = e.target.value.replace(/^@+/, '');
                    setUsername(rawVal ? `@${rawVal}` : '');
                    if (fieldErrors.username) setFieldErrors(prev => ({ ...prev, username: '' }));
                  }}
                  placeholder="mayacreates"
                  className={`h-11 pl-8 pr-10 rounded-xl bg-black/40 text-xs text-white ${
                    fieldErrors.username || (usernameStatus.available === false && username.trim() !== '')
                      ? 'border-rose-500/80 focus-visible:ring-rose-500'
                      : usernameStatus.available === true && username.replace(/^@+/, '').trim() !== (initialFormState?.username?.replace(/^@+/, '').trim() || '')
                      ? 'border-emerald-500/80 focus-visible:ring-emerald-500'
                      : 'border-white/10'
                  }`}
                />
                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center">
                  {usernameChecking && (
                    <Loader2 className="w-4 h-4 text-pink-400 animate-spin" />
                  )}
                  {!usernameChecking && usernameStatus.available === true && username.replace(/^@+/, '').trim() !== (initialFormState?.username?.replace(/^@+/, '').trim() || '') && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  )}
                  {!usernameChecking && ((usernameStatus.available === false && username.trim() !== '') || fieldErrors.username) && (
                    <AlertCircle className="w-4 h-4 text-rose-400" />
                  )}
                </div>
              </div>

              {/* Error message */}
              {(fieldErrors.username || (usernameStatus.available === false && usernameStatus.message)) && (
                <p className="text-[11px] text-rose-400 font-medium flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{fieldErrors.username || usernameStatus.message}</span>
                </p>
              )}

              {/* Available suggestions */}
              {usernameStatus.suggestions && usernameStatus.suggestions.length > 0 && (
                <div className="mt-2.5 p-3 rounded-xl bg-[#140f2d]/90 border border-pink-500/25 space-y-2 animate-in fade-in slide-in-from-top-1 duration-200">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] text-pink-300 font-medium flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                      <span>Available Suggestions</span>
                    </p>
                    <span className="text-[10px] text-neutral-400">Click to apply</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {usernameStatus.suggestions.map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => {
                          setUsername(`@${sug}`);
                          setFieldErrors(prev => ({ ...prev, username: '' }));
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-pink-500/20 border border-white/10 hover:border-pink-500/50 text-[11px] font-medium text-neutral-200 hover:text-white transition-all cursor-pointer flex items-center gap-1 active:scale-95 shadow-sm"
                      >
                        <span className="text-pink-400 font-medium">@</span>
                        <span>{sug}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-neutral-300 font-medium">Bio / Media Kit Summary</Label>
              <span className={`text-[10px] ${bio.length > 1000 ? 'text-rose-400 font-bold' : 'text-neutral-500'}`}>
                {bio.length}/1000
              </span>
            </div>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => {
                setBio(e.target.value);
                if (fieldErrors.bio) setFieldErrors(prev => ({ ...prev, bio: '' }));
              }}
              placeholder="Tell brands about your aesthetic, audience demographics, and top achievements..."
              className={`w-full rounded-xl bg-black/40 p-3 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#be32ff] resize-none ${fieldErrors.bio ? 'border border-rose-500/80' : 'border border-white/10'}`}
            />
            {fieldErrors.bio && (
              <p className="text-[11px] text-rose-400 font-medium">{fieldErrors.bio}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="space-y-2.5">
              <Label className="text-xs text-neutral-300 font-medium">Primary Niche</Label>
              <div className="relative">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-11 rounded-xl bg-black/40 border border-white/10 pl-3.5 pr-10 text-xs text-neutral-200 cursor-pointer appearance-none focus:outline-none focus:border-[#be32ff] transition-colors"
                >
                  {![
                    'Fashion & Lifestyle',
                    'Fashion & Style',
                    'Beauty & Skincare',
                    'Beauty & Personal Care',
                    'Food & Travel',
                    'Food & Recipes',
                    'Tech & Gaming',
                    'Tech & Gadgets',
                    'Fitness & Health',
                    'Travel & Lifestyle',
                    'Education & Learning',
                  ].includes(category) && category && (
                    <option value={category}>{category}</option>
                  )}
                  <option value="Fashion & Lifestyle">Fashion &amp; Lifestyle</option>
                  <option value="Fashion & Style">Fashion &amp; Style</option>
                  <option value="Beauty & Skincare">Beauty &amp; Skincare</option>
                  <option value="Beauty & Personal Care">Beauty &amp; Personal Care</option>
                  <option value="Food & Travel">Food &amp; Travel</option>
                  <option value="Food & Recipes">Food &amp; Recipes</option>
                  <option value="Tech & Gaming">Tech &amp; Gaming</option>
                  <option value="Tech & Gadgets">Tech &amp; Gadgets</option>
                  <option value="Fitness & Health">Fitness &amp; Health</option>
                  <option value="Travel & Lifestyle">Travel &amp; Lifestyle</option>
                  <option value="Education & Learning">Education &amp; Learning</option>
                </select>
                <ChevronDown className="w-4 h-4 text-neutral-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-2.5">
              <Label className="text-xs text-neutral-300 font-medium">Location / Base City</Label>
              <Input
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  if (fieldErrors.location) setFieldErrors(prev => ({ ...prev, location: '' }));
                }}
                placeholder="e.g. Mumbai, India"
                className={`h-11 rounded-xl bg-black/40 text-xs text-white ${fieldErrors.location ? 'border-rose-500/80' : 'border-white/10'}`}
              />
              {fieldErrors.location && (
                <p className="text-[11px] text-rose-400 font-medium">{fieldErrors.location}</p>
              )}
            </div>

            <div className="space-y-2.5">
              <Label className="text-xs text-neutral-300 font-medium flex items-center justify-between">
                <span>Expected Rate / Reel (₹) <span className="text-pink-400">*</span></span>
              </Label>
              <Input
                type="number"
                min={0}
                value={expectedRate}
                onChange={(e) => {
                  const clean = e.target.value.replace(/[-+eE]/g, '');
                  if (clean === '') {
                    setExpectedRate('');
                  } else {
                    const num = Number(clean);
                    setExpectedRate(!isNaN(num) ? Math.max(0, num) : '');
                  }
                  if (fieldErrors.expectedRate) setFieldErrors(prev => ({ ...prev, expectedRate: '' }));
                }}
                placeholder="e.g. 5000"
                className={`h-11 rounded-xl bg-black/40 text-xs text-white ${fieldErrors.expectedRate ? 'border-rose-500/80' : 'border-white/10'}`}
              />
              {fieldErrors.expectedRate && (
                <p className="text-[11px] text-rose-400 font-medium">{fieldErrors.expectedRate}</p>
              )}
            </div>
          </div>

          {/* Social Handles Section (Instagram, Facebook, LinkedIn ONLY) */}
          <div className="pt-4 border-t border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-medium uppercase tracking-wider text-[#fc9a5d] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Social Handles &amp; Audience Reach
              </h3>
              <span className="text-[11px] text-neutral-400">
                Only Instagram, Facebook &amp; LinkedIn supported
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="space-y-2.5">
                <Label className="text-xs text-neutral-300 font-medium flex items-center gap-1.5">
                  <InstagramIcon className="w-3.5 h-3.5" /> Instagram Profile URL
                </Label>
                <Input
                  value={instagramUrl}
                  onChange={(e) => {
                    setInstagramUrl(e.target.value);
                    if (fieldErrors.instagramUrl) setFieldErrors(prev => ({ ...prev, instagramUrl: '' }));
                  }}
                  placeholder="https://instagram.com/yourhandle"
                  className={`h-11 rounded-xl bg-black/40 text-xs text-white ${fieldErrors.instagramUrl ? 'border-rose-500/80' : 'border-white/10'}`}
                />
                {fieldErrors.instagramUrl && (
                  <p className="text-[11px] text-rose-400 font-medium">{fieldErrors.instagramUrl}</p>
                )}
              </div>

              <div className="space-y-2.5">
                <Label className="text-xs text-neutral-300 font-medium flex items-center gap-1.5">
                  <FacebookIcon className="w-3.5 h-3.5" /> Facebook Page URL
                </Label>
                <Input
                  value={facebookUrl}
                  onChange={(e) => {
                    setFacebookUrl(e.target.value);
                    if (fieldErrors.facebookUrl) setFieldErrors(prev => ({ ...prev, facebookUrl: '' }));
                  }}
                  placeholder="https://facebook.com/yourpage"
                  className={`h-11 rounded-xl bg-black/40 text-xs text-white ${fieldErrors.facebookUrl ? 'border-rose-500/80' : 'border-white/10'}`}
                />
                {fieldErrors.facebookUrl && (
                  <p className="text-[11px] text-rose-400 font-medium">{fieldErrors.facebookUrl}</p>
                )}
              </div>

              <div className="space-y-2.5">
                <Label className="text-xs text-neutral-300 font-medium flex items-center gap-1.5">
                  <LinkedInIcon className="w-3.5 h-3.5" /> LinkedIn Profile URL
                </Label>
                <Input
                  value={linkedinUrl}
                  onChange={(e) => {
                    setLinkedinUrl(e.target.value);
                    if (fieldErrors.linkedinUrl) setFieldErrors(prev => ({ ...prev, linkedinUrl: '' }));
                  }}
                  placeholder="https://linkedin.com/in/yourprofile"
                  className={`h-11 rounded-xl bg-black/40 text-xs text-white ${fieldErrors.linkedinUrl ? 'border-rose-500/80' : 'border-white/10'}`}
                />
                {fieldErrors.linkedinUrl && (
                  <p className="text-[11px] text-rose-400 font-medium">{fieldErrors.linkedinUrl}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
              <div className="space-y-2.5">
                <Label className="text-xs text-neutral-300 font-medium flex items-center justify-between">
                  <span>Total Follower Count (Estimate) <span className="text-pink-400">*</span></span>
                </Label>
                <Input
                  type="number"
                  min={0}
                  value={followerCount}
                  onChange={(e) => {
                    const clean = e.target.value.replace(/[-+eE]/g, '');
                    if (clean === '') {
                      setFollowerCount('');
                    } else {
                      const num = Number(clean);
                      setFollowerCount(!isNaN(num) ? Math.max(0, num) : '');
                    }
                    if (fieldErrors.followerCount) setFieldErrors(prev => ({ ...prev, followerCount: '' }));
                  }}
                  placeholder="e.g. 25000"
                  className={`h-11 rounded-xl bg-black/40 text-xs text-white ${fieldErrors.followerCount ? 'border-rose-500/80' : 'border-white/10'}`}
                />
                {fieldErrors.followerCount && (
                  <p className="text-[11px] text-rose-400 font-medium">{fieldErrors.followerCount}</p>
                )}
              </div>

              <div className="space-y-2.5">
                <Label className="text-xs text-neutral-300 font-medium flex items-center justify-between">
                  <span>Avg Engagement Rate (%) <span className="text-pink-400">*</span></span>
                  <span className="text-[10px] text-neutral-400 font-normal">0% to 100%</span>
                </Label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  step="0.01"
                  value={engagementRate}
                  onChange={(e) => {
                    const clean = e.target.value.replace(/[-+eE]/g, '');
                    if (clean === '') {
                      setEngagementRate('');
                    } else {
                      const num = Number(clean);
                      // Clamp to 0-100%
                      if (!isNaN(num)) {
                        setEngagementRate(Math.min(100, Math.max(0, num)));
                      }
                    }
                    if (fieldErrors.engagementRate) setFieldErrors(prev => ({ ...prev, engagementRate: '' }));
                  }}
                  placeholder="e.g. 4.5"
                  className={`h-11 rounded-xl bg-black/40 text-xs text-white ${fieldErrors.engagementRate ? 'border-rose-500/80' : 'border-white/10'}`}
                />
                {fieldErrors.engagementRate && (
                  <p className="text-[11px] text-rose-400 font-medium">{fieldErrors.engagementRate}</p>
                )}
              </div>
            </div>

            <p className="text-[11px] text-neutral-400 bg-white/[0.02] p-3 rounded-xl border border-white/5">
              💡 Note: Manually entered handles above will appear as unverified. To display the official green Verified badge on your creator card, link your platforms via OAuth in{' '}
              <Link href="/influencer/social-accounts" className="text-[#d87aff] hover:underline font-medium">
                Social Accounts
              </Link>
              .
            </p>
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isDirty ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
              <span className="text-xs text-neutral-400 font-medium">
                {isDirty ? 'Unsaved changes ready to submit' : 'All Media Kit details up to date'}
              </span>
            </div>

            <Button
              type="submit"
              variant={isDirty || saving || usernameChecking ? "default" : "ghost"}
              disabled={saving || !isDirty || usernameChecking || (usernameStatus.available === false && username.trim() !== '')}
              className={`w-full sm:w-auto h-11 px-7 rounded-xl font-medium text-xs flex items-center justify-center gap-2 transition-all active:scale-95 ${
                isDirty || saving || usernameChecking
                  ? 'bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] hover:opacity-95 disabled:opacity-70 disabled:cursor-not-allowed text-white shadow-lg shadow-purple-500/20 cursor-pointer border-0'
                  : siteDark
                    ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 disabled:opacity-100 disabled:cursor-default shadow-none'
                    : 'bg-emerald-50 border border-emerald-200 text-emerald-700 disabled:opacity-100 disabled:cursor-default shadow-none'
              }`}
            >
              {isDirty || saving || usernameChecking ? (
                <Save className="w-4 h-4" />
              ) : (
                <CheckCircle2 className={`w-4 h-4 ${siteDark ? 'text-emerald-400' : 'text-emerald-600'}`} />
              )}
              <span>{saving ? 'Saving...' : usernameChecking ? 'Checking Handle...' : isDirty ? 'Save Media Kit' : 'All Changes Saved'}</span>
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
