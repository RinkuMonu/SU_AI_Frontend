"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import { useLanguage, SupportedLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

interface LanguageSelectorProps {
  className?: string;
  align?: "left" | "right";
  direction?: "up" | "down";
  showLabel?: boolean;
  variant?: "dark" | "light";
}

export function LanguageSelector({
  className = "",
  align = "right",
  direction = "down",
  showLabel = true,
  variant = "dark",
}: LanguageSelectorProps) {
  const { language, setLanguage, currentLanguageInfo, supportedLanguages, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (code: SupportedLanguage) => {
    setLanguage(code);
    setIsOpen(false);
  };

  const isLight = variant === "light";

  return (
    <div className={cn("relative notranslate", className)} ref={containerRef}>
      <button
        type="button"
        suppressHydrationWarning
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label="Select Language"
        className={cn(
          "inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-sm font-medium whitespace-nowrap border transition-all cursor-pointer active:scale-[0.98] backdrop-blur-md",
          isLight
            ? "border-slate-300 bg-slate-50/50 text-slate-800 hover:bg-slate-100 hover:text-slate-950"
            : "border-white/20 bg-white/5 text-white hover:bg-white/10 hover:border-white/30"
        )}
      >
        <span>
          {showLabel && (
            <span className={cn("font-medium", isLight ? "text-slate-500" : "text-white/65")}>
              {t("lang_prefix", "Language:")}{" "}
            </span>
          )}
          <span className={cn("font-medium notranslate", isLight ? "text-slate-900" : "text-white")}>
            {currentLanguageInfo.shortName}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "w-4 h-4 transition-transform duration-200",
            isLight ? "text-slate-500" : "text-white/70",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Language options"
          data-lenis-prevent
          className={cn(
            "absolute w-52 max-h-72 overflow-y-auto overscroll-contain rounded-2xl border py-1.5 z-50 animate-in fade-in zoom-in-95 scrollbar-thin",
            direction === "up" ? "bottom-full mb-2" : "top-full mt-2",
            align === "right" ? "right-0" : "left-0",
            isLight
              ? "border-slate-200 bg-white shadow-[0_12px_40px_rgba(0,0,0,0.14)] scrollbar-thumb-slate-300"
              : "border-white/15 bg-[#190d35]/95 backdrop-blur-xl shadow-[0_16px_48px_rgba(7,3,20,0.65)] scrollbar-thumb-white/20"
          )}
        >
          <div
            className={cn(
              "px-3 py-1.5 text-[10px] font-bold tracking-wider uppercase border-b mb-1",
              isLight ? "text-slate-400 border-slate-100" : "text-white/50 border-white/10"
            )}
          >
            Regional & Vernacular ({supportedLanguages.length})
          </div>
          {supportedLanguages.map((item) => {
            const isSelected = item.code === language;
            return (
              <button
                key={item.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(item.code)}
                className={cn(
                  "w-full text-left px-3.5 py-2 text-sm flex items-center justify-between transition-colors cursor-pointer",
                  isSelected
                    ? isLight
                      ? "bg-fuchsia-50 text-[#a028d9] font-semibold"
                      : "bg-gradient-to-r from-[#FF7E38]/15 via-[#FF2E93]/20 to-[#C438FF]/20 text-white font-semibold"
                    : isLight
                      ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                )}
              >
                <span className="notranslate">{item.name}</span>
                {isSelected && (
                  <Check
                    className={cn(
                      "w-3.5 h-3.5 shrink-0",
                      isLight ? "text-[#F0449B]" : "text-[#FC9A5D]"
                    )}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
