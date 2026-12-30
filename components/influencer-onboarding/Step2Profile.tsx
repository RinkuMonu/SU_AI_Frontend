"use client";

import React, { useRef, useState } from "react";
import { User, MapPin, Camera, ArrowRight, ArrowLeft, Loader2, Sparkles, ChevronDown } from "lucide-react";
import { creatorOnboardingService } from "@/services/creator-onboarding.service";

interface Step2ProfileProps {
  fullName: string;
  username: string;
  profileImage: string;
  bio: string;
  location: string;
  gender: string;
  isSaving?: boolean;
  onUpdate: (fields: {
    fullName?: string;
    username?: string;
    profileImage?: string;
    bio?: string;
    location?: string;
    gender?: string;
  }) => void;
  onNext: () => void | Promise<void>;
  onBack: () => void;
}

const INDIAN_CITIES = [
  "Jaipur, India",
  "Mumbai, India",
  "Delhi NCR, India",
  "Bengaluru, India",
  "Hyderabad, India",
  "Pune, India",
  "Ahmedabad, India",
  "Kolkata, India",
  "Chandigarh, India",
  "Indore, India",
  "Surat, India",
  "Lucknow, India",
  "Chennai, India",
  "Goa, India",
  "Other / Global",
];

const GENDER_OPTIONS = ["Female", "Male", "Non-binary", "Prefer not to say"];

export const Step2Profile: React.FC<Step2ProfileProps> = ({
  fullName,
  username,
  profileImage,
  bio,
  location,
  gender,
  isSaving = false,
  onUpdate,
  onNext,
  onBack,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isValidatingUsername, setIsValidatingUsername] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.type.startsWith("image/")) {
        setErrorMsg("Please select a valid image file (JPG, PNG, WEBP).");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrorMsg("Image size exceeds 5MB limit.");
        return;
      }

      setErrorMsg(null);
      setIsUploadingPhoto(true);

      try {
        const uploadedUrl = await creatorOnboardingService.uploadAvatar(file);
        if (uploadedUrl && !uploadedUrl.startsWith("blob:")) {
          onUpdate({ profileImage: uploadedUrl });
        } else {
          setErrorMsg("Photo upload failed. Please try another image or continue without a photo.");
        }
      } catch (err) {
        console.warn("Avatar upload to backend failed:", err);
        setErrorMsg("Photo upload failed. Please try again.");
      } finally {
        setIsUploadingPhoto(false);
      }
    }
  };

  const cleanUsername = username.replace(/^@/, "").trim();
  const isValid = fullName.trim().length >= 2 && cleanUsername.length >= 3;

  const handleContinue = async () => {
    if (!isValid) {
      setErrorMsg("Please provide your Full Name and a valid Username (at least 3 characters).");
      return;
    }
    setErrorMsg(null);
    setIsValidatingUsername(true);
    try {
      const check = await creatorOnboardingService.checkUsernameAvailability(cleanUsername);
      if (!check.available) {
        setErrorMsg(check.message || "This username is already taken. Please choose another.");
        setIsValidatingUsername(false);
        return;
      }
      onNext();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.detail || err?.message || "Could not verify username. Use letters, numbers, underscores or dots (3-30 chars).");
    } finally {
      setIsValidatingUsername(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4 sm:space-y-6 py-2 animate-in fade-in duration-300">
      {/* Header */}
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-400/25 text-[11px] font-medium uppercase tracking-wider text-purple-300">
          <Sparkles className="w-3 h-3 text-pink-400" /> Creator Identity
        </span>
        <h2 className="text-2xl sm:text-3xl font-normal text-white tracking-tight">
          Set Up Your{" "}
          <span
            style={{ backgroundImage: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
            className="inline-block bg-clip-text text-transparent"
          >
            Creator Profile
          </span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-400">
          Add your basic details to personalize collaborations and your media kit.
        </p>
      </div>

      {/* Profile Photo Upload */}
      <div className="flex flex-col items-center justify-center pt-1">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoSelect}
          className="hidden"
        />

        <div
          onClick={() => fileInputRef.current?.click()}
          className="relative w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-[#7d36fa] via-[#f0449b] to-[#fc9a5d] cursor-pointer group hover:scale-105 transition-transform duration-300"
        >
          <div className="w-full h-full rounded-full overflow-hidden bg-[#0E1838] flex items-center justify-center relative">
            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile Preview"
                className="w-full h-full object-cover group-hover:brightness-90 transition-all"
              />
            ) : (
              <User className="w-10 h-10 text-slate-400 group-hover:text-white transition-colors" />
            )}

            <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Camera className="w-5 h-5 text-white" />
            </div>

            {isUploadingPhoto && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                <Loader2 className="w-5 h-5 animate-spin text-[#BE32FF]" />
              </div>
            )}
          </div>

          {/* Camera overlay badge */}
          <span className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white flex items-center justify-center border-2 border-[#090A15] group-hover:scale-110 transition-transform">
            <Camera className="w-3.5 h-3.5" />
          </span>
        </div>
        <span className="text-[11px] text-slate-400 mt-2 font-medium">
          {profileImage ? "Change Photo" : "Upload Profile Photo (Optional)"}
        </span>
      </div>

      {/* Form Fields */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#101836]/95 via-[#0B132B]/95 to-[#090f24]/95 backdrop-blur-xl border border-white/15 rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.45)] space-y-4">
        <div
          className="absolute inset-x-0 top-0 h-[2px]"
          style={{ background: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
        />
        <div className="pointer-events-none absolute -top-14 -right-14 w-44 h-44 rounded-full bg-purple-500/10 blur-3xl" />

        {errorMsg && (
          <div className="relative z-10 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Full Name */}
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">
              Full Name <span className="text-[#EC4899]">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={fullName}
                onChange={(e) => onUpdate({ fullName: e.target.value })}
                placeholder="e.g. Ananya Verma"
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#071023]/90 border border-white/10 hover:border-white/20 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#BE32FF] focus:ring-1 focus:ring-[#BE32FF] transition-all"
              />
            </div>
          </div>

          {/* Username */}
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">
              Creator Username <span className="text-[#EC4899]">*</span>
            </label>
            <div className="relative">
              <span className="text-sm font-medium text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                @
              </span>
              <input
                type="text"
                value={cleanUsername}
                onChange={(e) => onUpdate({ username: e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, "") })}
                placeholder="ananyacreator"
                className="w-full h-11 pl-9 pr-4 rounded-xl bg-[#071023]/90 border border-white/10 hover:border-white/20 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#BE32FF] focus:ring-1 focus:ring-[#BE32FF] transition-all font-mono"
              />
            </div>
          </div>
        </div>

        {/* Location & Gender Grid */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Location */}
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">
              City / Location
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={location}
                onChange={(e) => onUpdate({ location: e.target.value })}
                className="w-full h-11 pl-10 pr-9 rounded-xl bg-[#071023]/90 border border-white/10 hover:border-white/20 text-sm text-white focus:outline-none focus:border-[#BE32FF] focus:ring-1 focus:ring-[#BE32FF] transition-all cursor-pointer appearance-none"
              >
                {INDIAN_CITIES.map((c) => (
                  <option key={c} value={c} className="bg-[#0B132B] text-white">
                    {c}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Gender */}
          <div>
            <label className="text-xs font-medium text-slate-300 block mb-1.5">
              Gender
            </label>
            <div className="relative">
              <select
                value={gender}
                onChange={(e) => onUpdate({ gender: e.target.value })}
                className="w-full h-11 pl-3.5 pr-9 rounded-xl bg-[#071023]/90 border border-white/10 hover:border-white/20 text-sm text-white focus:outline-none focus:border-[#BE32FF] focus:ring-1 focus:ring-[#BE32FF] transition-all cursor-pointer appearance-none"
              >
                {GENDER_OPTIONS.map((g) => (
                  <option key={g} value={g} className="bg-[#0B132B] text-white">
                    {g}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Bio (Optional) */}
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-medium text-slate-300">
              Short Bio <span className="text-slate-500 font-normal">(Optional)</span>
            </label>
            <span className="text-[11px] text-slate-500 font-mono">{bio.length}/180</span>
          </div>
          <textarea
            rows={2}
            maxLength={180}
            value={bio}
            onChange={(e) => onUpdate({ bio: e.target.value })}
            placeholder="Tell brands and followers what your content is about..."
            className="w-full p-3.5 rounded-xl bg-[#071023]/90 border border-white/10 hover:border-white/20 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#BE32FF] resize-none transition-all"
          />
        </div>
      </div>

      {/* Footer Navigation */}
      <div className="relative z-50 flex items-center justify-between gap-3 pt-2 pb-4 sm:pb-0">
        <button
          type="button"
          onClick={onBack}
          className="px-5 sm:px-6 py-2.5 rounded-full bg-[#0E1838]/90 hover:bg-[#16234D] border border-white/15 text-slate-300 hover:text-white text-xs sm:text-sm font-medium flex items-center gap-2 cursor-pointer transition-all hover:-translate-x-0.5 shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <button
          type="button"
          disabled={isValidatingUsername || isSaving}
          onClick={handleContinue}
          style={{ background: "linear-gradient(90deg, #7d36fa 0%, #be32ff 33%, #f0449b 67%, #fc9a5d 100%)" }}
          className="group px-6 sm:px-8 py-2.5 sm:py-3 rounded-full text-white font-medium text-xs sm:text-sm border border-white/20 flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:brightness-110 active:scale-[0.98] shrink-0"
        >
          {isValidatingUsername || isSaving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{isValidatingUsername ? "Checking Handle..." : "Saving..."}</span>
            </>
          ) : (
            <>
              <span>Continue</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

