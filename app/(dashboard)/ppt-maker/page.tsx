"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Presentation,
  Sparkles,
  Wand2,
  Play,
  Layers,
  Star,
  Download,
  Crown,
  Gift,
  ArrowRight,
  ChevronDown,
  Check,
  CheckCircle2,
  Lightbulb,
  ImageIcon,
  BarChart2,
  Mic,
  Briefcase,
  Users,
  Globe2,
  FileText,
  Rocket,
  X,
  ExternalLink,
  Laptop,
  FolderOpen,
  Zap,
  TrendingUp,
  GraduationCap,
  DollarSign,
  Palette,
  Type,
  Layout,
  MessageSquare,
  ShieldCheck,
  FileSpreadsheet,
  Maximize2,
  ChevronLeft,
  Sliders,
  Sparkle,
  Share2,
  Eye,
  CheckCircle,
  Clock,
  Coins,
  Target,
  Compass,
} from "lucide-react";

export default function PPTMakerPage() {
  // Form State - Step 1: Basic Information
  const [topic, setTopic] = useState("AI in Digital Marketing");
  const [presentationType, setPresentationType] = useState("Select Type");
  const [targetAudience, setTargetAudience] = useState("Professionals");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Business");
  const [numberOfSlides, setNumberOfSlides] = useState<number | string>(10);
  const [language, setLanguage] = useState("English");

  // Step 2: Content Settings
  const [tone, setTone] = useState("Professional");
  const [contentDensity, setContentDensity] = useState("Balanced");
  const [keyFocusPoints, setKeyFocusPoints] = useState("Market size, Problem statement, Solution, Business traction");
  const [includeCta, setIncludeCta] = useState(true);
  const [ctaText, setCtaText] = useState("Book a demo at dhandagrow.com");

  // Step 3: Design & Style
  const [designTheme, setDesignTheme] = useState("Deep Midnight");
  const [fontStyle, setFontStyle] = useState("Modern Sans");
  const [aspectRatio, setAspectRatio] = useState("16:9 Widescreen");
  const [layoutStyle, setLayoutStyle] = useState("Modern Gradient");

  // Step 4: Media & Features
  const [includeAIImages, setIncludeAIImages] = useState(true);
  const [includeCharts, setIncludeCharts] = useState(true);
  const [includeSpeakerNotes, setIncludeSpeakerNotes] = useState(true);
  const [includeIcons, setIncludeIcons] = useState(true);
  const [includeTables, setIncludeTables] = useState(true);
  const [imageStyle, setImageStyle] = useState("Photorealistic 3D");
  const [includeBrandLogo, setIncludeBrandLogo] = useState(true);
  const [brandName, setBrandName] = useState("DhandaGrow AI");

  // Step 5: Review & Export
  const [exportFormat, setExportFormat] = useState("Google Slides");

  // Stepper state (1: Basic Information, 2: Content Settings, 3: Design & Style, 4: Media & Features, 5: Review & Generate)
  const [currentStep, setCurrentStep] = useState(1);

  // Modals & UI states
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [isGeneratedModalOpen, setIsGeneratedModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Smooth scroll to top of wizard card when step changes
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (typeof window !== "undefined") {
      const el = document.getElementById("presentation-builder-card");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }, [currentStep]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!topic.trim()) {
        showToast("Please enter a presentation topic!");
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      setCurrentStep(3);
    } else if (currentStep === 3) {
      setCurrentStep(4);
    } else if (currentStep === 4) {
      setCurrentStep(5);
    } else if (currentStep === 5) {
      handleGenerate();
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setIsGeneratedModalOpen(true);
      showToast("✨ AI Presentation generated successfully!");
    }, 1200);
  };

  const templates = [
    { title: "Business Pitch Deck", cat: "Business", slides: 12, icon: Briefcase },
    { title: "Marketing Strategy 2026", cat: "Marketing", slides: 15, icon: TrendingUp },
    { title: "Educational Workshop", cat: "Education", slides: 10, icon: GraduationCap },
    { title: "Financial Q4 Report", cat: "Finance", slides: 12, icon: DollarSign },
  ];

  return (
    <div className="min-h-screen bg-[#081226] text-white font-sans -mx-4 sm:-mx-6 md:-mx-8 -my-6 p-2 sm:p-3 md:p-4 space-y-3">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="bg-[#0e1b3d] border border-purple-500/50 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-sm font-semibold">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. TOP HERO CARD (Image 2 Style - Exact Match)                            */}
      {/* ========================================================================= */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#0B1222] via-[#1a1b4b] to-[#2d1b69] border border-purple-500/30 p-6 sm:p-8 md:p-10 shadow-[0_30px_80px_rgba(109,40,217,0.5)] animate-fade-in-up">
        {/* Animated Background - Deep Purple Gradient Mesh */}
        <div className="absolute top-0 right-0 w-[700px] h-[700px] bg-gradient-to-bl from-purple-600/40 via-indigo-600/30 to-transparent blur-[150px] pointer-events-none" />
        <div className="absolute -bottom-32 left-0 w-[600px] h-[600px] bg-gradient-to-t from-blue-700/30 via-purple-700/20 to-transparent blur-[130px] pointer-events-none" />
        <div className="absolute top-1/2 left-1/3 w-[500px] h-[500px] bg-gradient-to-r from-violet-600/20 to-transparent blur-[120px] pointer-events-none animate-pulse" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Content */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-none mb-3">
                <span className="text-[#38bdf8]">AI </span>
                <span className="text-white">PPT Maker</span>
              </h1>
            </div>

            <h2 className="text-lg sm:text-xl font-normal text-white leading-snug">
              Create Stunning Presentations with the{" "}
              <span className="text-[#a855f7]">Power of AI.</span>
            </h2>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-lg">
              Turn your ideas into professional, visually appealing presentations in seconds with AI.
            </p>

            {/* CTA Button */}
            <div className="pt-2">
              <button
                onClick={handleNextStep}
                className="group relative inline-flex items-center gap-3 px-8 py-4 rounded-full bg-gradient-to-r from-[#8b5cf6] via-[#7c3aed] to-[#6d28d9] hover:from-[#7c3aed] hover:via-[#6d28d9] hover:to-[#5b21b6] text-white text-base font-semibold transition-all duration-300 shadow-[0_15px_40px_rgba(139,92,246,0.5)] hover:shadow-[0_20px_50px_rgba(139,92,246,0.7)] hover:scale-105 active:scale-95"
              >
                <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
                <span>Create New Presentation</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
              </button>
            </div>
          </div>

          {/* Right Visual - Laptop with Mountain Scene */}
          <div className="lg:col-span-7 flex items-center justify-center relative min-h-[450px]">
            {/* Decorative stars */}
            <div className="absolute top-6 right-20 text-white text-lg opacity-50">✦</div>
            <div className="absolute top-12 left-16 text-purple-300 text-sm opacity-40" style={{animationDelay: '0.7s'}}>+</div>
            <div className="absolute bottom-24 right-32 text-cyan-300 text-xs opacity-30">✦</div>

            {/* Main Container */}
            <div className="relative w-full max-w-[700px]">
              {/* Floating Badge: "In Seconds Create Slides" - Top Left */}
              <div className="absolute -top-6 left-8 z-30 px-3.5 py-2 rounded-xl bg-[#1e3a5f]/90 backdrop-blur-md border border-cyan-400/50 shadow-lg shadow-cyan-500/30 animate-float">
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-cyan-400 fill-cyan-400 animate-pulse" />
                  <div className="text-xs">
                    <div className="text-cyan-300 font-medium">In Seconds</div>
                    <div className="text-white font-semibold">Create Slides</div>
                  </div>
                </div>
              </div>

              {/* Floating 3D AI Badge - Top Center with Orbital Rings */}
              <div className="absolute -top-12 left-1/2 -translate-x-1/2 z-40 animate-float" style={{animationDelay: '0.2s'}}>
                <div className="relative w-28 h-28">
                  {/* Outer orbital ring */}
                  <div className="absolute inset-0 rounded-full border-2 border-dashed border-purple-400/30 animate-spin-slow"></div>
                  {/* Inner glowing ring */}
                  <div className="absolute inset-2 rounded-full border border-purple-500/50 blur-sm animate-pulse"></div>
                  {/* AI Badge */}
                  <div className="absolute inset-5 rounded-2xl bg-gradient-to-br from-[#6366f1] via-[#7c3aed] to-[#8b5cf6] shadow-2xl shadow-purple-600/70 flex items-center justify-center border-2 border-purple-300/40 hover:scale-110 transition-transform duration-300">
                    <span className="text-3xl font-black text-white drop-shadow-lg">AI</span>
                  </div>
                  {/* Orbiting sparkles */}
                  <div className="absolute -top-1 left-1/2 w-2.5 h-2.5 rounded-full bg-purple-300 shadow-lg shadow-purple-400 animate-pulse"></div>
                  <div className="absolute -bottom-1 right-2 w-2 h-2 rounded-full bg-cyan-400 shadow-lg shadow-cyan-400 animate-pulse" style={{animationDelay: '0.5s'}}></div>
                </div>
              </div>

              {/* Floating Badge: "AI-Powered Smart Content" - Top Right */}
              <div className="absolute top-2 -right-6 z-30 px-3.5 py-2 rounded-xl bg-[#2d1b4a]/90 backdrop-blur-md border border-purple-400/50 shadow-lg shadow-purple-500/30 animate-float" style={{animationDelay: '0.3s'}}>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-400 animate-bounce" style={{animationDelay: '0.3s'}} />
                  <div className="text-xs">
                    <div className="text-purple-300 font-medium">AI-Powered</div>
                    <div className="text-white font-semibold">Smart Content</div>
                  </div>
                </div>
              </div>

              {/* Laptop Container */}
              <div className="relative w-full mt-20">
                {/* Screen */}
                <div className="relative bg-gradient-to-b from-[#2c3e50] via-[#1a1f2e] to-[#0f1419] rounded-t-[2rem] border-[7px] border-gray-800 shadow-2xl overflow-hidden p-3">
                  {/* Presentation Slide with 3D Design Graphics */}
                  <div className="relative bg-gradient-to-br from-blue-900 via-purple-900 to-black rounded-xl aspect-video overflow-hidden">
                    {/* Left Sidebar with Slide Thumbnails */}
                    <div className="absolute left-0 top-0 bottom-0 w-16 bg-slate-900/50 border-r border-purple-500/30 p-2 space-y-2 flex flex-col items-center">
                      <div className="w-12 h-9 rounded bg-gradient-to-br from-blue-600 to-blue-800 border border-blue-500/60 shadow-lg"></div>
                      <div className="w-12 h-9 rounded bg-gradient-to-br from-purple-600 to-pink-800 border border-purple-500/60"></div>
                      <div className="w-12 h-9 rounded bg-gradient-to-br from-indigo-600 to-purple-800 border border-indigo-500/60"></div>
                    </div>

                    {/* Main Canvas Area with 3D Design Elements */}
                    <div className="ml-16 relative h-full flex items-center justify-center p-8 bg-gradient-to-br from-slate-100 via-blue-50 to-purple-50">
                      {/* Top Badge */}
                      <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-cyan-100 border border-cyan-300 shadow-sm">
                        <span className="text-cyan-700 text-xs font-semibold">Powered by AI</span>
                      </div>

                      {/* 3D Design Elements - Center */}
                      <div className="relative w-full h-full flex items-center justify-center">
                        {/* Play Button Circle */}
                        <div className="absolute left-1/4 top-1/4 w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 shadow-2xl flex items-center justify-center hover:scale-110 transition-transform duration-300 animate-bounce" style={{animationDelay: '0.1s'}}>
                          <svg className="w-8 h-8 text-white fill-current translate-x-1" viewBox="0 0 24 24">
                            <polygon points="5 3 19 12 5 21"/>
                          </svg>
                        </div>

                        {/* Purple Triangle Shape */}
                        <div className="absolute left-1/3 top-1/2 -translate-y-1/2 hover:scale-110 transition-transform duration-300 animate-pulse">
                          <div className="w-0 h-0 border-l-12 border-r-12 border-b-24 border-l-transparent border-r-transparent border-b-purple-500 shadow-2xl" style={{
                            borderLeft: '24px solid transparent',
                            borderRight: '24px solid transparent',
                            borderBottom: '48px solid #a855f7',
                            filter: 'drop-shadow(0 10px 20px rgba(168, 85, 247, 0.5))'
                          }}></div>
                        </div>

                        {/* Blue Wave Shape */}
                        <div className="absolute right-1/4 top-1/3 hover:scale-105 transition-transform duration-300 animate-bounce" style={{animationDelay: '0.2s'}}>
                          <svg className="w-24 h-16 text-blue-500" viewBox="0 0 100 60" fill="currentColor">
                            <path d="M 0 30 Q 15 10, 30 30 T 60 30 T 100 30 L 100 60 L 0 60 Z" />
                          </svg>
                        </div>

                        {/* Pink/Purple Gradient Circle */}
                        <div className="absolute right-1/4 top-1/4 w-20 h-20 rounded-full bg-gradient-to-br from-pink-400 via-purple-500 to-indigo-600 shadow-2xl opacity-90 hover:scale-110 transition-transform duration-300 animate-bounce" style={{animationDelay: '0.3s'}}></div>
                      </div>

                      {/* Bottom Navigation Dots */}
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                        <div className="w-2 h-2 rounded-full bg-purple-600"></div>
                        <div className="w-2 h-2 rounded-full bg-blue-400"></div>
                        <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Laptop Base */}
                <div className="relative h-7 bg-gradient-to-b from-gray-700 via-gray-800 to-gray-900 rounded-b-[2rem] shadow-2xl">
                  <div className="absolute inset-x-0 bottom-0 h-3 bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent"></div>
                </div>

                {/* Circular Glowing Platform - Prominent Blue/Purple */}
                <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-[95%] h-8 rounded-full bg-gradient-to-r from-blue-600/40 via-purple-600/60 to-indigo-600/40 blur-3xl"></div>
                <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-[75%] h-5 rounded-full bg-gradient-to-r from-blue-500/60 via-purple-500/80 to-indigo-500/60 blur-2xl"></div>
                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-[60%] h-3 rounded-full bg-gradient-to-r from-blue-400/70 via-purple-400/90 to-indigo-400/70 blur-xl"></div>
              </div>

              {/* Plant Pot - Bottom Left */}
              <div className="absolute bottom-6 -left-12 z-20 hover:scale-110 transition-transform duration-300 animate-bounce" style={{animationDelay: '0.4s'}}>
                <div className="relative w-16 h-20">
                  {/* Green leaves/plant */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-14 h-12 rounded-t-full bg-gradient-to-b from-emerald-400 to-green-600 shadow-lg"></div>
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 w-10 h-8 rounded-t-full bg-gradient-to-b from-emerald-500 to-green-700"></div>
                  {/* Purple/gray pot */}
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-11 h-9 bg-gradient-to-b from-indigo-200 to-indigo-400 rounded-b-xl shadow-xl border-t-2 border-indigo-300"></div>
                </div>
              </div>

              {/* PowerPoint Icon - Bottom Right */}
              <div className="absolute bottom-2 -right-8 z-30 w-20 h-20 rounded-2xl bg-gradient-to-br from-[#ff6b35] to-[#f7931e] shadow-2xl shadow-orange-600/50 flex items-center justify-center transform -rotate-6 hover:rotate-0 hover:scale-125 transition-all duration-300 animate-bounce" style={{animationDelay: '0.5s'}}>
                <span className="text-white font-black text-4xl drop-shadow-lg">P</span>
              </div>

              {/* Floating Badge: "Stunning Designs Templates" - Bottom Right */}
              <div className="absolute bottom-20 -right-2 z-30 px-3.5 py-2 rounded-xl bg-[#3d2817]/90 backdrop-blur-md border border-orange-400/50 shadow-lg shadow-orange-500/30 animate-float" style={{animationDelay: '0.5s'}}>
                <div className="flex items-center gap-2">
                  <Palette className="w-5 h-5 text-orange-400 animate-pulse" />
                  <div className="text-xs">
                    <div className="text-orange-300 font-medium">Stunning Designs</div>
                    <div className="text-white font-semibold">Templates</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }
        .animate-float {
          animation: float 3.5s ease-in-out infinite;
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 20s linear infinite;
        }
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out;
        }
      `}</style>

      {/* ========================================================================= */}
      {/* 2. MAIN FORM CARD: CREATE YOUR AI PRESENTATION                            */}
      {/* ========================================================================= */}
      <div id="presentation-builder-card" className="scroll-mt-6 rounded-3xl bg-[#0c142c]/95 border border-white/10 p-6 sm:p-8 md:p-9 shadow-2xl space-y-7 relative">
        {/* Card Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/20 border border-purple-500/30 text-purple-400 flex items-center justify-center shrink-0">
              <Wand2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  Create Your AI Presentation
                </h2>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  Step {currentStep} of 5
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {currentStep === 1 && "Fill in the basic presentation details to get started."}
                {currentStep === 2 && "Customize content tone, density, and key agenda topics."}
                {currentStep === 3 && "Select color palette, typography, and slide layout format."}
                {currentStep === 4 && "Configure AI images, interactive charts, and speaker notes."}
                {currentStep === 5 && "Review your configuration and generate your presentation deck."}
              </p>
            </div>
          </div>

          {/* Use Template Button */}
          <button
            onClick={() => setIsTemplateModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs font-semibold text-slate-200 transition-all self-start sm:self-auto shadow-sm"
          >
            <FolderOpen className="w-4 h-4 text-purple-400" />
            <span>Use Template</span>
          </button>
        </div>

        {/* Stepper Progress Bar (1: Basic Information, 2: Content Settings, 3: Design & Style, 4: Media & Features, 5: Review & Generate) */}
        <div className="relative py-2 max-w-4xl mx-auto">
          {/* Horizontal Connecting Line */}
          <div className="absolute top-5 left-6 right-6 h-0.5 bg-white/10 -z-0">
            <div
              className="h-full bg-gradient-to-r from-[#fc9a5d] via-[#be32ff] to-[#7d36fa] transition-all duration-300"
              style={{ width: `${((currentStep - 1) / 4) * 100}%` }}
            />
          </div>

          <div className="grid grid-cols-5 gap-2 relative z-10 text-center">
            {[
              { num: 1, title: "Basic Information" },
              { num: 2, title: "Content Settings" },
              { num: 3, title: "Design & Style" },
              { num: 4, title: "Media & Features" },
              { num: 5, title: "Review & Generate" },
            ].map((step) => {
              const isActive = currentStep === step.num;
              const isPast = currentStep > step.num;
              return (
                <div
                  key={step.num}
                  className="flex flex-col items-center gap-2 cursor-pointer group"
                  onClick={() => setCurrentStep(step.num)}
                >
                  <div
                    className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center transition-all ${
                      isActive
                        ? "bg-[#be32ff] text-white shadow-lg shadow-[#be32ff]/50 ring-4 ring-[#be32ff]/30 scale-105"
                        : isPast
                        ? "bg-purple-900/70 border border-purple-400/60 text-purple-200"
                        : "bg-[#0a1024] border border-white/20 text-slate-400 group-hover:border-purple-400/50 group-hover:text-slate-200"
                    }`}
                  >
                    {isPast ? <Check className="w-4 h-4 text-purple-300" /> : step.num}
                  </div>
                  <span
                    className={`text-[11px] sm:text-xs transition-colors ${
                      isActive
                        ? "text-purple-300 font-bold"
                        : isPast
                        ? "text-purple-200 font-medium"
                        : "text-slate-400 font-medium group-hover:text-slate-200"
                    }`}
                  >
                    {step.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Form Body: 2 Columns (Left Dynamic 3D Illustration Graphic + Right Form Fields) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">
          {/* Left Column (4 cols): Dynamic 3D Illustration Graphic for each step */}
          <div className="lg:col-span-4 flex items-center justify-center pt-2">
            <div className="relative w-full max-w-[300px] aspect-[4/5] rounded-3xl bg-gradient-to-b from-[#101b3d] to-[#070e22] border border-white/10 p-5 flex flex-col justify-between shadow-2xl overflow-hidden">
              <div className="absolute top-0 right-0 w-36 h-36 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

              {/* Step 1 Graphic: Business Growth Chart + PowerPoint Tile */}
              {currentStep === 1 && (
                <>
                  <div className="rounded-2xl bg-white p-3.5 text-slate-900 shadow-xl space-y-2 transform -rotate-2 hover:rotate-0 transition-transform duration-300">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-800">Business Growth</span>
                      <span className="text-[9px] font-mono text-emerald-600 bg-emerald-100 px-1.5 py-0.5 rounded-full font-bold">+140%</span>
                    </div>
                    <div className="h-14 rounded-lg bg-slate-50 border border-slate-200 p-1 flex items-end justify-between gap-1.5">
                      <div className="w-full h-4 rounded-sm bg-blue-300" />
                      <div className="w-full h-7 rounded-sm bg-blue-400" />
                      <div className="w-full h-10 rounded-sm bg-blue-500" />
                      <div className="w-full h-13 rounded-sm bg-gradient-to-t from-blue-600 to-indigo-600" />
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center py-2 relative">
                    <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[#ea580c] via-[#f97316] to-[#fb923c] p-1 shadow-2xl shadow-orange-500/50 transform rotate-6 hover:scale-105 transition-transform duration-300 flex items-center justify-center">
                      <span className="text-white font-black text-4xl drop-shadow-md">P</span>
                    </div>
                  </div>

                  <div className="text-center space-y-1">
                    <div className="text-xs font-bold text-white tracking-wide">Multi-Format Presentation</div>
                    <div className="text-[10px] text-slate-400">Exportable to PowerPoint &amp; Google Slides</div>
                  </div>
                </>
              )}

              {/* Step 2 Graphic: AI Outline & Content Engine */}
              {currentStep === 2 && (
                <>
                  <div className="rounded-2xl bg-[#142145] border border-purple-500/30 p-3.5 text-white shadow-xl space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-purple-300">
                        <Wand2 className="w-3.5 h-3.5 text-purple-400" />
                        <span>AI Content Outline</span>
                      </div>
                      <span className="text-[9px] bg-purple-500/20 text-purple-300 border border-purple-500/40 px-2 py-0.5 rounded-full font-semibold">
                        Auto-Structured
                      </span>
                    </div>
                    <div className="space-y-1.5 text-[10px] text-slate-300">
                      <div className="p-1.5 rounded-lg bg-black/25 flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full bg-purple-500/30 text-purple-300 flex items-center justify-center text-[9px] font-bold">1</span>
                        <span className="truncate">Executive Problem &amp; Opportunity</span>
                      </div>
                      <div className="p-1.5 rounded-lg bg-black/25 flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full bg-purple-500/30 text-purple-300 flex items-center justify-center text-[9px] font-bold">2</span>
                        <span className="truncate">Target Market &amp; Value Proposition</span>
                      </div>
                      <div className="p-1.5 rounded-lg bg-black/25 flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full bg-purple-500/30 text-purple-300 flex items-center justify-center text-[9px] font-bold">3</span>
                        <span className="truncate">Financial Forecast &amp; Traction</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center py-2 relative">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#a855f7] to-[#6366f1] p-1 shadow-xl shadow-purple-600/40 flex items-center justify-center">
                      <FileText className="w-8 h-8 text-white" />
                    </div>
                  </div>

                  <div className="text-center space-y-1">
                    <div className="text-xs font-bold text-white tracking-wide">Structured Storytelling</div>
                    <div className="text-[10px] text-slate-400">Tone: {tone} • Density: {contentDensity}</div>
                  </div>
                </>
              )}

              {/* Step 3 Graphic: Theme & Palette Showcase */}
              {currentStep === 3 && (
                <>
                  <div className="rounded-2xl bg-[#091124] border border-cyan-500/30 p-3.5 text-white shadow-xl space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-cyan-300 flex items-center gap-1.5">
                        <Palette className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Theme Preview</span>
                      </span>
                      <span className="text-[9px] bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded-full font-bold">
                        {aspectRatio}
                      </span>
                    </div>
                    {/* Live palette bar */}
                    <div className="h-10 rounded-xl overflow-hidden flex shadow-inner border border-white/10">
                      <div className="flex-1 bg-[#081226]" />
                      <div className="flex-1 bg-[#251545]" />
                      <div className="flex-1 bg-[#be32ff]" />
                      <div className="flex-1 bg-[#fc9a5d]" />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>Font: {fontStyle}</span>
                      <span className="text-purple-300">{designTheme}</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center py-2 relative">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#06b6d4] to-[#3b82f6] p-1 shadow-xl shadow-cyan-600/40 flex items-center justify-center">
                      <Layout className="w-8 h-8 text-white" />
                    </div>
                  </div>

                  <div className="text-center space-y-1">
                    <div className="text-xs font-bold text-white tracking-wide">Design System &amp; Layout</div>
                    <div className="text-[10px] text-slate-400">Adaptive contrast &amp; modern typography</div>
                  </div>
                </>
              )}

              {/* Step 4 Graphic: Media & Features Preview */}
              {currentStep === 4 && (
                <>
                  <div className="rounded-2xl bg-[#131b38] border border-pink-500/30 p-3.5 text-white shadow-xl space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-pink-300 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                        <span>Media Engine</span>
                      </span>
                      <span className="text-[9px] bg-pink-500/20 text-pink-300 px-2 py-0.5 rounded-full font-bold">
                        Active
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 text-center text-[10px]">
                      <div className={`p-2 rounded-xl border ${includeAIImages ? "bg-purple-950/60 border-purple-500/40 text-purple-200" : "bg-black/20 border-white/5 text-slate-500"}`}>
                        <ImageIcon className="w-3.5 h-3.5 mx-auto mb-1" />
                        <span>AI Images</span>
                      </div>
                      <div className={`p-2 rounded-xl border ${includeCharts ? "bg-blue-950/60 border-blue-500/40 text-blue-200" : "bg-black/20 border-white/5 text-slate-500"}`}>
                        <BarChart2 className="w-3.5 h-3.5 mx-auto mb-1" />
                        <span>Charts</span>
                      </div>
                      <div className={`p-2 rounded-xl border ${includeSpeakerNotes ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-200" : "bg-black/20 border-white/5 text-slate-500"}`}>
                        <Mic className="w-3.5 h-3.5 mx-auto mb-1" />
                        <span>Notes</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center py-2 relative">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#ec4899] to-[#be32ff] p-1 shadow-xl shadow-pink-600/40 flex items-center justify-center">
                      <ImageIcon className="w-8 h-8 text-white" />
                    </div>
                  </div>

                  <div className="text-center space-y-1">
                    <div className="text-xs font-bold text-white tracking-wide">Visual Asset Generator</div>
                    <div className="text-[10px] text-slate-400">Style: {imageStyle}</div>
                  </div>
                </>
              )}

              {/* Step 5 Graphic: Deck Ready to Build */}
              {currentStep === 5 && (
                <>
                  <div className="rounded-2xl bg-[#09152e] border border-emerald-500/40 p-3.5 text-white shadow-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-emerald-300 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Deck Ready</span>
                      </span>
                      <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                        100% Configured
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-black/30 border border-white/5 space-y-1 text-[10px]">
                      <div className="flex justify-between text-slate-300">
                        <span>Total Slides:</span>
                        <strong className="text-white">{numberOfSlides} Slides</strong>
                      </div>
                      <div className="flex justify-between text-slate-300">
                        <span>Format:</span>
                        <strong className="text-purple-300">{exportFormat}</strong>
                      </div>
                      <div className="flex justify-between text-slate-300">
                        <span>Est. Generation:</span>
                        <strong className="text-emerald-400">~12 seconds</strong>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center py-2 relative">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#10b981] via-[#059669] to-[#047857] p-1 shadow-xl shadow-emerald-600/40 flex items-center justify-center">
                      <Sparkles className="w-8 h-8 text-white" />
                    </div>
                  </div>

                  <div className="text-center space-y-1">
                    <div className="text-xs font-bold text-white tracking-wide">Ready for Generation</div>
                    <div className="text-[10px] text-slate-400">Cost: 10 Credits (47 available)</div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right Column (8 cols): Step Specific Form Fields */}
          <div className="lg:col-span-8 space-y-5">
            {/* ================================================================= */}
            {/* STEP 1: BASIC INFORMATION                                         */}
            {/* ================================================================= */}
            {currentStep === 1 && (
              <div className="space-y-5 animate-in fade-in duration-200">
                {/* Row 1: Topic, Presentation Type, Target Audience */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Presentation Topic */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                      <label className="flex items-center gap-1.5">
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                        <span>Presentation Topic</span>
                        <span className="text-purple-400">*</span>
                      </label>
                      <span className="text-[10px] text-slate-500">{topic.length}/100</span>
                    </div>
                    <input
                      type="text"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder="e.g. AI in Digital Marketing"
                      maxLength={100}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#070d1e] border border-white/15 text-white text-xs sm:text-sm focus:outline-none focus:border-purple-400 placeholder-slate-500 transition-colors"
                    />
                  </div>

                  {/* Presentation Type */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                      <Rocket className="w-3.5 h-3.5 text-purple-400" />
                      <span>Presentation Type</span>
                    </label>
                    <div className="relative">
                      <select
                        value={presentationType}
                        onChange={(e) => setPresentationType(e.target.value)}
                        className="w-full h-11 px-3.5 pr-8 rounded-xl bg-[#070d1e] border border-white/15 text-white text-xs sm:text-sm focus:outline-none focus:border-purple-400 appearance-none transition-colors"
                      >
                        <option value="Select Type">Select Type</option>
                        <option value="Pitch Deck">Pitch Deck</option>
                        <option value="Business Sales">Business Sales</option>
                        <option value="Marketing Strategy">Marketing Strategy</option>
                        <option value="Training & Workshop">Training & Workshop</option>
                        <option value="Quarterly Report">Quarterly Report</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Target Audience */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Target Audience</span>
                    </label>
                    <div className="relative">
                      <select
                        value={targetAudience}
                        onChange={(e) => setTargetAudience(e.target.value)}
                        className="w-full h-11 px-3.5 pr-8 rounded-xl bg-[#070d1e] border border-white/15 text-white text-xs sm:text-sm focus:outline-none focus:border-purple-400 appearance-none transition-colors"
                      >
                        <option value="Professionals">Professionals</option>
                        <option value="Investors">Investors & VC</option>
                        <option value="Clients">Potential Clients</option>
                        <option value="Students">Students & Learners</option>
                        <option value="Internal Team">Internal Team</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Row 2: Description (Left) + Number of Slides & Language (Right) */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                  {/* Description */}
                  <div className="md:col-span-6 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                      <label className="flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-amber-400" />
                        <span>Description (Optional)</span>
                      </label>
                      <span className="text-[10px] text-slate-500">{description.length}/500</span>
                    </div>
                    <textarea
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Tell us more about your presentation objectives, company background, or specific topics..."
                      maxLength={500}
                      className="w-full p-3 rounded-xl bg-[#070d1e] border border-white/15 text-white text-xs sm:text-sm focus:outline-none focus:border-purple-400 placeholder-slate-500 transition-colors resize-none"
                    />
                  </div>

                  {/* Number of Slides & Language */}
                  <div className="md:col-span-6 space-y-4">
                    {/* Number of Slides */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-purple-400" />
                        <span>Number of Slides</span>
                      </label>
                      <div className="flex flex-wrap items-center gap-2">
                        {[5, 10, 15, 20].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setNumberOfSlides(num)}
                            className={`w-11 h-10 rounded-xl text-xs font-bold transition-all ${
                              numberOfSlides === num
                                ? "bg-purple-600 text-white shadow-md shadow-purple-600/40 ring-2 ring-purple-400"
                                : "bg-[#070d1e] border border-white/15 text-slate-300 hover:border-white/30"
                            }`}
                          >
                            {num}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => setNumberOfSlides(12)}
                          className={`px-3 h-10 rounded-xl text-xs font-semibold transition-all ${
                            typeof numberOfSlides === "string" || numberOfSlides === 12
                              ? "bg-purple-600/30 border border-purple-400 text-purple-200"
                              : "bg-[#070d1e] border border-white/15 text-slate-400 hover:text-white"
                          }`}
                        >
                          Custom (12)
                        </button>
                      </div>
                    </div>

                    {/* Language */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                        <Globe2 className="w-3.5 h-3.5 text-amber-400" />
                        <span>Language</span>
                      </label>
                      <div className="relative">
                        <select
                          value={language}
                          onChange={(e) => setLanguage(e.target.value)}
                          className="w-full h-11 px-3.5 pr-8 rounded-xl bg-[#070d1e] border border-white/15 text-white text-xs sm:text-sm focus:outline-none focus:border-purple-400 appearance-none transition-colors"
                        >
                          <option value="English">🇮🇳 English</option>
                          <option value="Hinglish">🇮🇳 Hinglish</option>
                          <option value="Hindi">🇮🇳 Hindi (हिंदी)</option>
                          <option value="Marathi">🇮🇳 Marathi (मराठी)</option>
                          <option value="Gujarati">🇮🇳 Gujarati (ગુજરાતી)</option>
                        </select>
                        <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Row 3: Category */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-purple-400" />
                    <span>Industry &amp; Category</span>
                  </label>
                  <div className="relative">
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full h-11 px-3.5 pr-8 rounded-xl bg-[#070d1e] border border-white/15 text-white text-xs sm:text-sm focus:outline-none focus:border-purple-400 appearance-none transition-colors"
                    >
                      <option value="Business">💼 Business &amp; Startup</option>
                      <option value="Marketing">📈 Digital Marketing &amp; Sales</option>
                      <option value="Education">🎓 Education &amp; Training</option>
                      <option value="Finance">💰 Finance &amp; Investment</option>
                      <option value="Technology">⚡ Technology &amp; AI</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>
            )}

            {/* ================================================================= */}
            {/* STEP 2: CONTENT SETTINGS                                          */}
            {/* ================================================================= */}
            {currentStep === 2 && (
              <div className="space-y-5 animate-in fade-in duration-200">
                {/* Tone of Voice */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-purple-400" />
                    <span>Tone &amp; Voice of Presentation</span>
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                    {[
                      { id: "Professional", icon: "💼", label: "Professional", desc: "Corporate & Formal" },
                      { id: "Inspiring", icon: "🚀", label: "Inspiring", desc: "Bold & Visionary" },
                      { id: "Persuasive", icon: "🎯", label: "Persuasive", desc: "Sales & Pitching" },
                      { id: "Conversational", icon: "💬", label: "Conversational", desc: "Engaging & Story" },
                      { id: "Technical", icon: "🔬", label: "Technical", desc: "Detailed & Exact" },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setTone(item.id)}
                        className={`p-3 rounded-2xl text-left border transition-all ${
                          tone === item.id
                            ? "bg-purple-600/25 border-purple-400 shadow-lg shadow-purple-600/30 text-white ring-2 ring-purple-500/50"
                            : "bg-[#070d1e] border-white/10 hover:border-white/25 text-slate-300"
                        }`}
                      >
                        <div className="text-lg mb-1">{item.icon}</div>
                        <div className="text-xs font-bold">{item.label}</div>
                        <div className="text-[10px] text-slate-400">{item.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Content Density */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Content Density &amp; Slide Depth</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { id: "Concise", title: "Concise & Punchy", desc: "Key bullet points, minimal text, high visual emphasis" },
                      { id: "Balanced", title: "Balanced (Recommended)", desc: "Optimal mix of headlines, 3-4 bullet takeaways & summary" },
                      { id: "In-Depth", title: "In-Depth & Detailed", desc: "Comprehensive explanations, perfect for training & deep analysis" },
                    ].map((item) => (
                      <div
                        key={item.id}
                        onClick={() => setContentDensity(item.id)}
                        className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                          contentDensity === item.id
                            ? "bg-purple-950/40 border-purple-400 text-white shadow-md ring-1 ring-purple-400/50"
                            : "bg-[#070d1e] border-white/10 hover:border-white/20 text-slate-300"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold text-white">{item.title}</span>
                          {contentDensity === item.id && <Check className="w-3.5 h-3.5 text-purple-400" />}
                        </div>
                        <p className="text-[10.5px] text-slate-400 leading-snug">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Key Points / Focus Agenda */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 text-amber-400" />
                    <span>Key Agenda / Points to Cover (Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={keyFocusPoints}
                    onChange={(e) => setKeyFocusPoints(e.target.value)}
                    placeholder="e.g. Market size, Problem, Solution, Traction, Team, Financial Ask"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#070d1e] border border-white/15 text-white text-xs sm:text-sm focus:outline-none focus:border-purple-400 placeholder-slate-500 transition-colors"
                  />
                </div>

                {/* Call To Action Slide Toggle */}
                <div className="p-3.5 rounded-2xl bg-[#070d1e] border border-white/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center shrink-0">
                        <Rocket className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">Include Call-to-Action (CTA) Slide</div>
                        <div className="text-[10px] text-slate-400">Add a dedicated closing slide with contact / next steps</div>
                      </div>
                    </div>
                    <div
                      onClick={() => setIncludeCta(!includeCta)}
                      className={`w-10 h-5.5 rounded-full transition-colors p-0.5 flex items-center cursor-pointer ${
                        includeCta ? "bg-purple-600 justify-end" : "bg-slate-700 justify-start"
                      }`}
                    >
                      <div className="w-4.5 h-4.5 rounded-full bg-white shadow-md" />
                    </div>
                  </div>

                  {includeCta && (
                    <input
                      type="text"
                      value={ctaText}
                      onChange={(e) => setCtaText(e.target.value)}
                      placeholder="e.g. Schedule a demo: dhandagrow.com | contact@company.com"
                      className="w-full h-10 px-3.5 rounded-xl bg-black/40 border border-white/15 text-white text-xs focus:outline-none focus:border-purple-400 placeholder-slate-500 transition-colors"
                    />
                  )}
                </div>
              </div>
            )}

            {/* ================================================================= */}
            {/* STEP 3: DESIGN & STYLE                                            */}
            {/* ================================================================= */}
            {currentStep === 3 && (
              <div className="space-y-5 animate-in fade-in duration-200">
                {/* Visual Theme Selection */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5 text-purple-400" />
                    <span>Visual Theme &amp; Color Scheme</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {[
                      { id: "Deep Midnight", name: "Deep Midnight", preview: "from-[#081226] via-[#151b3d] to-[#be32ff]", badge: "Cyber Navy & Purple", tag: "Most Popular" },
                      { id: "Sunset Glow", name: "Sunset Glow", preview: "from-[#1a0c1e] via-[#ea580c] to-[#f0449b]", badge: "Warm Coral & Pink", tag: "Vibrant" },
                      { id: "Emerald Growth", name: "Emerald Growth", preview: "from-[#051c14] via-[#065f46] to-[#10b981]", badge: "Deep Teal & Mint", tag: "Finance & ESG" },
                      { id: "Royal Amethyst", name: "Royal Amethyst", preview: "from-[#130728] via-[#6b21a8] to-[#c026d3]", badge: "Regal Magenta & Violet", tag: "Luxury" },
                      { id: "Minimalist Slate", name: "Minimalist Slate", preview: "from-[#0b0f19] via-[#1e293b] to-[#64748b]", badge: "Clean Monochrome", tag: "Minimal" },
                    ].map((theme) => (
                      <div
                        key={theme.id}
                        onClick={() => setDesignTheme(theme.id)}
                        className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                          designTheme === theme.id
                            ? "bg-purple-950/40 border-purple-400 ring-2 ring-purple-500/50 shadow-lg shadow-purple-600/20"
                            : "bg-[#070d1e] border-white/10 hover:border-white/20"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold text-white">{theme.name}</span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/10 text-slate-300 font-medium">{theme.tag}</span>
                        </div>
                        <div className={`h-8 rounded-xl bg-gradient-to-r ${theme.preview} shadow-sm border border-white/10 mb-2`} />
                        <span className="text-[10px] text-slate-400">{theme.badge}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Typography & Aspect Ratio */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Typography */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                      <Type className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Typography Pairing</span>
                    </label>
                    <div className="space-y-2">
                      {[
                        { id: "Modern Sans", title: "Modern Sans (Inter & Plus Jakarta)", desc: "Clean, high-tech, optimal readability" },
                        { id: "Executive Serif", title: "Executive Serif (Playfair & Merriweather)", desc: "Formal, luxury, financial & legal" },
                        { id: "Bold Impact", title: "Bold Impact (Syne & Outfit)", desc: "Marketing, creative & dynamic startup" },
                      ].map((item) => (
                        <div
                          key={item.id}
                          onClick={() => setFontStyle(item.id)}
                          className={`p-2.5 rounded-xl border cursor-pointer text-xs transition-all ${
                            fontStyle === item.id
                              ? "bg-cyan-950/30 border-cyan-400 text-white font-semibold"
                              : "bg-[#070d1e] border-white/10 text-slate-300 hover:border-white/20"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span>{item.title}</span>
                            {fontStyle === item.id && <Check className="w-3 h-3 text-cyan-400" />}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Aspect Ratio */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                      <Maximize2 className="w-3.5 h-3.5 text-amber-400" />
                      <span>Slide Aspect Ratio</span>
                    </label>
                    <div className="space-y-2">
                      {[
                        { id: "16:9 Widescreen", title: "🖥️ 16:9 Widescreen (Standard)", desc: "Best for monitors, Zoom & Google Slides" },
                        { id: "4:3 Standard", title: "📽️ 4:3 Standard (Classic)", desc: "Legacy projectors & tablets" },
                        { id: "9:16 Vertical", title: "📱 9:16 Vertical (Mobile)", desc: "Instagram Stories, Reels & Mobile Pitch" },
                      ].map((item) => (
                        <div
                          key={item.id}
                          onClick={() => setAspectRatio(item.id)}
                          className={`p-2.5 rounded-xl border cursor-pointer text-xs transition-all ${
                            aspectRatio === item.id
                              ? "bg-amber-950/30 border-amber-400 text-white font-semibold"
                              : "bg-[#070d1e] border-white/10 text-slate-300 hover:border-white/20"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span>{item.title}</span>
                            {aspectRatio === item.id && <Check className="w-3 h-3 text-amber-400" />}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ================================================================= */}
            {/* STEP 4: MEDIA & FEATURES                                          */}
            {/* ================================================================= */}
            {currentStep === 4 && (
              <div className="space-y-5 animate-in fade-in duration-200">
                {/* 5 Feature Toggles */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {/* Toggle 1: Include AI Images */}
                  <div
                    onClick={() => setIncludeAIImages(!includeAIImages)}
                    className="p-3.5 rounded-2xl bg-[#070d1e] border border-white/15 hover:border-white/30 transition-all cursor-pointer flex items-center justify-between shadow-sm select-none"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center shrink-0">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">Include AI Images</div>
                        <div className="text-[10px] text-slate-400">Get stunning visuals</div>
                      </div>
                    </div>
                    <div className={`w-10 h-5.5 rounded-full transition-colors p-0.5 flex items-center ${includeAIImages ? "bg-purple-600 justify-end" : "bg-slate-700 justify-start"}`}>
                      <div className="w-4.5 h-4.5 rounded-full bg-white shadow-md" />
                    </div>
                  </div>

                  {/* Toggle 2: Include Charts */}
                  <div
                    onClick={() => setIncludeCharts(!includeCharts)}
                    className="p-3.5 rounded-2xl bg-[#070d1e] border border-white/15 hover:border-white/30 transition-all cursor-pointer flex items-center justify-between shadow-sm select-none"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center shrink-0">
                        <BarChart2 className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">Include Charts</div>
                        <div className="text-[10px] text-slate-400">Add data insights</div>
                      </div>
                    </div>
                    <div className={`w-10 h-5.5 rounded-full transition-colors p-0.5 flex items-center ${includeCharts ? "bg-purple-600 justify-end" : "bg-slate-700 justify-start"}`}>
                      <div className="w-4.5 h-4.5 rounded-full bg-white shadow-md" />
                    </div>
                  </div>

                  {/* Toggle 3: Speaker Notes */}
                  <div
                    onClick={() => setIncludeSpeakerNotes(!includeSpeakerNotes)}
                    className="p-3.5 rounded-2xl bg-[#070d1e] border border-white/15 hover:border-white/30 transition-all cursor-pointer flex items-center justify-between shadow-sm select-none"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center shrink-0">
                        <Mic className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">Speaker Notes</div>
                        <div className="text-[10px] text-slate-400">Get talking points</div>
                      </div>
                    </div>
                    <div className={`w-10 h-5.5 rounded-full transition-colors p-0.5 flex items-center ${includeSpeakerNotes ? "bg-purple-600 justify-end" : "bg-slate-700 justify-start"}`}>
                      <div className="w-4.5 h-4.5 rounded-full bg-white shadow-md" />
                    </div>
                  </div>

                  {/* Toggle 4: Vector Icons */}
                  <div
                    onClick={() => setIncludeIcons(!includeIcons)}
                    className="p-3.5 rounded-2xl bg-[#070d1e] border border-white/15 hover:border-white/30 transition-all cursor-pointer flex items-center justify-between shadow-sm select-none"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
                        <Sparkle className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">Icons &amp; Badges</div>
                        <div className="text-[10px] text-slate-400">Illustrative markers</div>
                      </div>
                    </div>
                    <div className={`w-10 h-5.5 rounded-full transition-colors p-0.5 flex items-center ${includeIcons ? "bg-purple-600 justify-end" : "bg-slate-700 justify-start"}`}>
                      <div className="w-4.5 h-4.5 rounded-full bg-white shadow-md" />
                    </div>
                  </div>

                  {/* Toggle 5: Tables & Matrix */}
                  <div
                    onClick={() => setIncludeTables(!includeTables)}
                    className="p-3.5 rounded-2xl bg-[#070d1e] border border-white/15 hover:border-white/30 transition-all cursor-pointer flex items-center justify-between shadow-sm select-none"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
                        <FileSpreadsheet className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">Comparison Tables</div>
                        <div className="text-[10px] text-slate-400">Structured matrices</div>
                      </div>
                    </div>
                    <div className={`w-10 h-5.5 rounded-full transition-colors p-0.5 flex items-center ${includeTables ? "bg-purple-600 justify-end" : "bg-slate-700 justify-start"}`}>
                      <div className="w-4.5 h-4.5 rounded-full bg-white shadow-md" />
                    </div>
                  </div>
                </div>

                {/* AI Image Style & Branding */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  {/* AI Image Style */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-purple-400" />
                      <span>Visual Image Art Style</span>
                    </label>
                    <div className="relative">
                      <select
                        value={imageStyle}
                        onChange={(e) => setImageStyle(e.target.value)}
                        className="w-full h-11 px-3.5 pr-8 rounded-xl bg-[#070d1e] border border-white/15 text-white text-xs sm:text-sm focus:outline-none focus:border-purple-400 appearance-none transition-colors"
                      >
                        <option value="Photorealistic 3D">🎨 Photorealistic 3D Render</option>
                        <option value="Flat Vector Illustration">📐 Modern Flat Vector Illustration</option>
                        <option value="Abstract Tech">⚡ Abstract Tech &amp; Neon Glow</option>
                        <option value="Corporate Photography">🏢 Corporate Studio Photography</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Brand Kit Logo */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Brand Name &amp; Logo Watermark</span>
                    </label>
                    <input
                      type="text"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      placeholder="e.g. DhandaGrow AI / MyCompany"
                      className="w-full h-11 px-3.5 rounded-xl bg-[#070d1e] border border-white/15 text-white text-xs sm:text-sm focus:outline-none focus:border-purple-400 placeholder-slate-500 transition-colors"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ================================================================= */}
            {/* STEP 5: REVIEW & GENERATE                                         */}
            {/* ================================================================= */}
            {currentStep === 5 && (
              <div className="space-y-5 animate-in fade-in duration-200">
                {/* Summary Configuration Review Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-[#070d1e] border border-white/10 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-purple-400 tracking-wider">Presentation Scope</span>
                    <div className="text-sm font-bold text-white truncate">{topic || "Untitled Presentation"}</div>
                    <div className="text-xs text-slate-400">{presentationType} • {category}</div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#070d1e] border border-white/10 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">Length &amp; Audience</span>
                    <div className="text-sm font-bold text-white">{numberOfSlides} Slides ({language})</div>
                    <div className="text-xs text-slate-400">Tone: {tone} • Audience: {targetAudience}</div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#070d1e] border border-white/10 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">Design System</span>
                    <div className="text-sm font-bold text-white">{designTheme} Theme</div>
                    <div className="text-xs text-slate-400">{fontStyle} • {aspectRatio}</div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#070d1e] border border-white/10 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">Enabled Assets</span>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {includeAIImages && <span className="text-[10px] px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 font-semibold">AI Images</span>}
                      {includeCharts && <span className="text-[10px] px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-300 font-semibold">Charts</span>}
                      {includeSpeakerNotes && <span className="text-[10px] px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 font-semibold">Notes</span>}
                      {includeCta && <span className="text-[10px] px-2 py-0.5 rounded-md bg-pink-500/20 text-pink-300 font-semibold">CTA Slide</span>}
                    </div>
                  </div>
                </div>

                {/* Export Format Selection */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Download className="w-3.5 h-3.5 text-purple-400" />
                    <span>Select Export Format</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { id: "Google Slides", title: "Google Slides", desc: "Sync to Drive, edit in cloud", icon: "🌐" },
                      { id: "PowerPoint PPTX", title: "PowerPoint (.pptx)", desc: "Download editable deck", icon: "💻" },
                      { id: "PDF Deck", title: "PDF Presentation", desc: "Ready to present & share", icon: "📄" },
                    ].map((item) => (
                      <div
                        key={item.id}
                        onClick={() => setExportFormat(item.id)}
                        className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                          exportFormat === item.id
                            ? "bg-purple-950/40 border-purple-400 text-white shadow-md ring-2 ring-purple-500/50"
                            : "bg-[#070d1e] border-white/10 hover:border-white/20 text-slate-300"
                        }`}
                      >
                        <div className="text-xl mb-1">{item.icon}</div>
                        <div className="text-xs font-bold text-white">{item.title}</div>
                        <div className="text-[10px] text-slate-400">{item.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Credits & Timing Banner */}
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-950/40 to-blue-950/40 border border-purple-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5">
                    <Zap className="w-4 h-4 text-amber-400 shrink-0 fill-amber-400" />
                    <span className="text-slate-300">
                      Generation cost: <strong className="text-white">10 Credits</strong> • Available balance: <strong className="text-purple-300">47 Credits</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-emerald-400 font-semibold">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Estimated time: ~12s</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Card Footer: Pro Tip (Left) + Previous & Next Buttons (Right) */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
            <Lightbulb className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong className="text-amber-300">Pro Tip:</strong>{" "}
              {currentStep === 1 && "Be specific about your topic for better AI presentation results!"}
              {currentStep === 2 && "Choosing 'Persuasive' tone increases pitch deck engagement by 40%!"}
              {currentStep === 3 && "Deep Midnight is the highest-rated theme for modern investor pitch decks."}
              {currentStep === 4 && "Presentations with AI images retain viewer attention 3.2x longer than text."}
              {currentStep === 5 && "You can freely edit slide contents and design afterwards in Slide Studio!"}
            </span>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto shrink-0">
            {currentStep > 1 && (
              <button
                type="button"
                onClick={handlePrevStep}
                className="h-11 sm:h-12 inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 rounded-xl bg-[#0d1633] hover:bg-[#121f47] border border-white/15 text-slate-300 hover:text-white text-xs sm:text-sm font-semibold transition-all shadow-md shrink-0 whitespace-nowrap cursor-pointer hover:-translate-y-0.5 active:translate-y-0"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span>Previous</span>
              </button>
            )}

            <button
              onClick={handleNextStep}
              disabled={isGenerating}
              style={{
                background: "linear-gradient(90deg, #fc9a5d 0%, #f0449b 35%, #be32ff 70%, #7d36fa 100%)",
              }}
              className="h-11 sm:h-12 inline-flex items-center justify-center gap-2 px-5 sm:px-6 rounded-xl hover:opacity-95 text-white font-bold text-xs sm:text-sm transition-all shadow-lg shadow-[#f0449b]/25 group disabled:opacity-50 shrink-0 whitespace-nowrap cursor-pointer hover:-translate-y-0.5 active:translate-y-0"
            >
              {isGenerating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Generating Presentation...</span>
                </>
              ) : currentStep === 1 ? (
                <>
                  <span>Next Step: Content Settings</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              ) : currentStep === 2 ? (
                <>
                  <span>Next Step: Design &amp; Style</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              ) : currentStep === 3 ? (
                <>
                  <span>Next Step: Media &amp; Features</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              ) : currentStep === 4 ? (
                <>
                  <span>Next Step: Review &amp; Generate</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-white" />
                  <span>Generate Presentation Now</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL 1: TEMPLATES PICKER MODAL                                           */}
      {/* ========================================================================= */}
      {isTemplateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-3xl rounded-3xl bg-[#0c142c] border border-white/20 p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <button
              onClick={() => setIsTemplateModalOpen(false)}
              className="absolute right-5 top-5 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-purple-400" />
                <span>Select a Presentation Template</span>
              </h3>
              <p className="text-xs text-slate-400">
                Click any template to auto-populate the topic and settings.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[420px] overflow-y-auto pr-1">
              {templates.map((tmpl, idx) => {
                const IconC = tmpl.icon;
                return (
                  <div
                    key={idx}
                    onClick={() => {
                      setTopic(tmpl.title);
                      setCategory(tmpl.cat);
                      setNumberOfSlides(tmpl.slides);
                      setIsTemplateModalOpen(false);
                      showToast(`Loaded ${tmpl.title}!`);
                    }}
                    className="p-4 rounded-2xl bg-[#070d1e] border border-white/10 hover:border-purple-400/60 hover:bg-[#111a3b] transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                        <IconC className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white group-hover:text-purple-300 transition-colors">
                          {tmpl.title}
                        </h4>
                        <p className="text-[11px] text-slate-400">{tmpl.cat} • {tmpl.slides} Slides</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-purple-300 group-hover:translate-x-1 transition-transform" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: WATCH DEMO PREVIEW MODAL                                         */}
      {/* ========================================================================= */}
      {isDemoModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-2xl rounded-3xl bg-[#0c142c] border border-white/20 p-6 sm:p-8 space-y-4 shadow-2xl relative text-center">
            <button
              onClick={() => setIsDemoModalOpen(false)}
              className="absolute right-5 top-5 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-16 h-16 rounded-2xl bg-purple-500/20 border border-purple-400/30 text-purple-400 mx-auto flex items-center justify-center">
              <Play className="w-8 h-8 fill-purple-400" />
            </div>

            <h3 className="text-xl font-bold text-white">
              AI Presentation Studio Demo
            </h3>
            <p className="text-xs text-slate-300 max-w-md mx-auto">
              See how DhandaGrow AI transforms raw prompts into structured pitch decks with speaker notes and instant Google Slides export.
            </p>

            <div className="p-4 rounded-2xl bg-[#070d1e] border border-white/10 text-left text-xs space-y-2 max-w-md mx-auto">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Instant 1-Click Multi-Slide Generation</span>
              </div>
              <div className="flex items-center gap-2 text-cyan-400 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Automatic 16:9 Widescreen Layouts</span>
              </div>
              <div className="flex items-center gap-2 text-purple-400 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Direct Google Slides & PowerPoint Sync</span>
              </div>
            </div>

            <button
              onClick={() => {
                setIsDemoModalOpen(false);
                handleNextStep();
              }}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-bold"
            >
              Try Generation Now
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: GENERATED PRESENTATION SUCCESS MODAL                             */}
      {/* ========================================================================= */}
      {isGeneratedModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-3xl rounded-3xl bg-[#0c142c] border border-purple-500/30 p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <button
              onClick={() => setIsGeneratedModalOpen(false)}
              className="absolute right-5 top-5 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-slate-950 font-bold shadow-lg">
                <Check className="w-6 h-6 stroke-[3]" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Presentation Ready!</h3>
                <p className="text-xs text-slate-400">
                  Topic: <strong className="text-white">{topic}</strong> • {numberOfSlides} Slides Generated
                </p>
              </div>
            </div>

            {/* Generated Slide Preview Card */}
            <div className="rounded-2xl bg-gradient-to-br from-[#0e1938] to-[#070e24] border border-purple-500/30 p-6 space-y-4">
              <div className="flex items-center justify-between text-xs font-mono text-purple-300">
                <span>SLIDE 1 OF {numberOfSlides}</span>
                <span>HD 1080P • 16:9</span>
              </div>
              <h2 className="text-2xl font-black text-white">{topic}</h2>
              <p className="text-sm text-slate-300">
                Strategic overview and execution roadmap tailored for {targetAudience}.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                <div className="p-3 rounded-xl bg-white/[0.05] border border-white/10 text-xs">
                  <div className="font-bold text-white">Market Analysis</div>
                  <div className="text-[11px] text-slate-400 mt-1">High conversion strategy</div>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.05] border border-white/10 text-xs">
                  <div className="font-bold text-white">Execution Plan</div>
                  <div className="text-[11px] text-slate-400 mt-1">Timeline & key deliverables</div>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.05] border border-white/10 text-xs">
                  <div className="font-bold text-white">Projected ROI</div>
                  <div className="text-[11px] text-slate-400 mt-1">Measurable business growth</div>
                </div>
              </div>
            </div>

            {/* Export & Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => showToast("Google Slides link generated!")}
                  className="px-4 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center gap-2 transition-all"
                >
                  <Presentation className="w-4 h-4 text-amber-400" />
                  <span>Open in Google Slides</span>
                </button>
                <button
                  onClick={() => showToast("PowerPoint (.pptx) download initiated!")}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white text-xs font-semibold flex items-center gap-2 transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>Download .pptx</span>
                </button>
              </div>

              <button
                onClick={() => setIsGeneratedModalOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-bold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
