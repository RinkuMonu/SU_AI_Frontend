"use client";

import React, { useRef, useEffect, useState } from "react";
import { Check, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export type OtpAnimationStatus = "idle" | "verifying" | "verified";

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  disabled?: boolean;
  length?: number;
  autoFocus?: boolean;
  hasError?: boolean;
  status?: OtpAnimationStatus;
  className?: string;
  boxClassName?: string;
}

const VERIFIED_PARTICLES = [
  { top: "8%", left: "26%", size: "w-1.5 h-1.5", delay: "0s" },
  { top: "14%", right: "20%", size: "w-2 h-2", delay: "0.35s" },
  { top: "34%", left: "10%", size: "w-1.5 h-1.5", delay: "0.6s" },
  { top: "40%", right: "10%", size: "w-1.5 h-1.5", delay: "0.2s" },
  { bottom: "26%", left: "14%", size: "w-2 h-2", delay: "0.45s" },
  { bottom: "18%", right: "18%", size: "w-1.5 h-1.5", delay: "0.8s" },
  { bottom: "8%", left: "34%", size: "w-1.5 h-1.5", delay: "0.15s" },
  { top: "20%", left: "58%", size: "w-1 h-1", delay: "0.5s" },
];

export function OtpInput({
  value,
  onChange,
  onComplete,
  disabled = false,
  length = 6,
  autoFocus = true,
  hasError = false,
  status = "idle",
  className,
  boxClassName,
}: OtpInputProps) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(autoFocus ? 0 : null);
  const [verifiedPhase, setVerifiedPhase] = useState<"orbit_emerald" | "implode" | "complete">("orbit_emerald");

  useEffect(() => {
    inputRefs.current = inputRefs.current.slice(0, length);
    if (autoFocus && status === "idle" && inputRefs.current[0] && !disabled) {
      inputRefs.current[0].focus();
    }
  }, [length, autoFocus, disabled, status]);

  // Choreograph verified transition: emerald orbit -> pull inward -> checkmark success
  useEffect(() => {
    if (status !== "verified") {
      setVerifiedPhase("orbit_emerald");
      return;
    }

    setVerifiedPhase("orbit_emerald");
    const implodeTimer = window.setTimeout(() => {
      setVerifiedPhase("implode");
    }, 260);
    const completeTimer = window.setTimeout(() => {
      setVerifiedPhase("complete");
    }, 700);

    return () => {
      window.clearTimeout(implodeTimer);
      window.clearTimeout(completeTimer);
    };
  }, [status]);

  const digits = Array.from({ length }, (_, i) => value[i] || "");

  const handleInputChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    // Extract only digits
    const cleanDigit = rawVal.replace(/\D/g, "");

    if (cleanDigit.length === 0) {
      // Empty / cleared
      const nextValue = value.slice(0, index) + "" + value.slice(index + 1);
      onChange(nextValue);
      return;
    }

    // Single digit input
    const char = cleanDigit.slice(-1);
    const chars = value.split("");
    while (chars.length < length) chars.push("");
    chars[index] = char;
    const nextValue = chars.join("").slice(0, length);
    onChange(nextValue);

    // Auto-advance focus to next cell
    if (index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    if (nextValue.length === length && onComplete) {
      onComplete(nextValue);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (!digits[index] && index > 0) {
        // Move back and clear previous
        const chars = value.split("");
        chars[index - 1] = "";
        const nextValue = chars.join("");
        onChange(nextValue);
        inputRefs.current[index - 1]?.focus();
      } else if (digits[index]) {
        // Clear current
        const chars = value.split("");
        chars[index] = "";
        onChange(chars.join(""));
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < length - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text/plain");
    const pasteDigits = pasteData.replace(/\D/g, "").slice(0, length);

    if (pasteDigits.length > 0) {
      onChange(pasteDigits);
      const focusIndex = Math.min(pasteDigits.length, length - 1);
      inputRefs.current[focusIndex]?.focus();

      if (pasteDigits.length === length && onComplete) {
        onComplete(pasteDigits);
      }
    }
  };

  const animationStyles = (
    <style>{`
      @keyframes otpOrbitSpin {
        0% {
          transform: rotate(0deg);
        }
        100% {
          transform: rotate(360deg);
        }
      }
      @keyframes otpCounterSpin {
        0% {
          transform: rotate(0deg);
        }
        100% {
          transform: rotate(-360deg);
        }
      }
      @keyframes otpCoreSquash {
        0% {
          transform: scale(0.75) rotate(-8deg);
          opacity: 0.4;
        }
        60% {
          transform: scale(1.06) rotate(4deg);
          opacity: 1;
        }
        100% {
          transform: scale(1) rotate(0deg);
          opacity: 1;
        }
      }
      @keyframes otpBorderSweep {
        0% {
          transform: rotate(0deg);
        }
        100% {
          transform: rotate(360deg);
        }
      }
      @keyframes otpDigitPop {
        0% {
          transform: scale(0.84);
        }
        60% {
          transform: scale(1.07);
        }
        100% {
          transform: scale(1);
        }
      }
      @keyframes otpPulseSquare {
        0%, 100% {
          transform: scale(0.96);
          opacity: 0.7;
        }
        50% {
          transform: scale(1.04);
          opacity: 1;
        }
      }
      @keyframes otpFloatParticle {
        0%, 100% {
          transform: translateY(0px) scale(0.9);
          opacity: 0.45;
        }
        50% {
          transform: translateY(-5px) scale(1.2);
          opacity: 1;
        }
      }
    `}</style>
  );

  // Stage 2 (Orbiting verifying) & Stage 2.5 (Emerald lock + inward implosion before check)
  const showOrbitStage =
    status === "verifying" ||
    (status === "verified" && (verifiedPhase === "orbit_emerald" || verifiedPhase === "implode"));

  if (showOrbitStage) {
    const orbitDigits = digits.filter(Boolean);
    const displayOrbit = orbitDigits.length > 0 ? orbitDigits : ["•", "•", "•", "•", "•", "•"];
    const isEmeraldOrbit = status === "verified";
    const isImploding = status === "verified" && verifiedPhase === "implode";

    return (
      <div className="py-3 flex flex-col items-center justify-center animate-in fade-in zoom-in-95 duration-300 select-none">
        {animationStyles}
        <div className="relative w-40 h-40 flex items-center justify-center">
          {/* Circular orbit track (fades down as digits pull inward) */}
          <div
            className={cn(
              "absolute w-[112px] h-[112px] rounded-full border transition-all duration-400",
              isImploding
                ? "scale-50 opacity-0 border-emerald-400/50"
                : isEmeraldOrbit
                ? "scale-100 opacity-100 border-emerald-400/35"
                : "scale-100 opacity-100 border-white/15"
            )}
          />

          {/* Central glowing pulse dot OR implosion target rounded-square */}
          {isImploding ? (
            <div
              style={{ animation: "otpCoreSquash 0.42s ease-out forwards" }}
              className="relative w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-400 shadow-[0_0_24px_rgba(16,185,129,0.35)] flex items-center justify-center z-10"
            >
              <div className="w-8 h-8 rounded-xl border border-emerald-400/30 rotate-12" />
            </div>
          ) : (
            <div
              className={cn(
                "w-2.5 h-2.5 rounded-full animate-pulse z-10 transition-colors duration-300",
                isEmeraldOrbit
                  ? "bg-emerald-300 shadow-[0_0_16px_rgba(52,211,153,0.95)]"
                  : "bg-white shadow-[0_0_16px_rgba(255,255,255,0.95)]"
              )}
            />
          )}

          {/* Orbiting upright digit tiles that smoothly pull inward into center */}
          <div
            className="absolute inset-0"
            style={{ animation: "otpOrbitSpin 3.2s linear infinite" }}
          >
            {displayOrbit.map((d, idx) => {
              const angle = (360 / displayOrbit.length) * idx;
              const radius = isImploding ? 0 : 56;
              return (
                <div
                  key={idx}
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-${radius}px) rotate(-${angle}deg) scale(${isImploding ? 0.2 : 1})`,
                    opacity: isImploding ? 0 : 1,
                    transition: "transform 400ms cubic-bezier(0.32, 0, 0.2, 1), opacity 350ms ease-in, border-color 250ms ease, background-color 250ms ease",
                  }}
                >
                  <div
                    style={{ animation: "otpCounterSpin 3.2s linear infinite" }}
                    className={cn(
                      "w-11 h-11 rounded-xl flex items-center justify-center text-sm font-semibold border transition-all duration-300",
                      isEmeraldOrbit
                        ? "bg-emerald-950/75 border-emerald-400 text-white shadow-[0_0_16px_rgba(16,185,129,0.4)]"
                        : "bg-[#141722]/95 border-white/65 text-white shadow-[0_0_14px_rgba(255,255,255,0.2)]"
                    )}
                  >
                    {d}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <p
          className={cn(
            "text-xs mt-1 transition-colors duration-300",
            isEmeraldOrbit ? "text-emerald-300" : "text-slate-400 animate-pulse"
          )}
        >
          {isImploding ? "Finalizing verification..." : "Verifying your code..."}
        </p>
      </div>
    );
  }

  // Stage 3 (Image 4): Verified successfully concentric emerald ripple & check badge
  if (status === "verified") {
    return (
      <div className="py-2 flex flex-col items-center justify-center text-center animate-in fade-in zoom-in-95 duration-300 select-none">
        {animationStyles}
        <h3 className="text-lg sm:text-xl font-semibold text-emerald-400 tracking-tight">
          Verified successfully
        </h3>
        <p className="text-xs text-slate-400 mt-0.5">
          Your number has been verified.
        </p>

        <div className="relative w-40 h-40 my-3 flex items-center justify-center">
          {/* Floating sparkle particles */}
          {VERIFIED_PARTICLES.map((p, idx) => (
            <span
              key={idx}
              style={{
                top: p.top,
                left: p.left,
                right: p.right,
                bottom: p.bottom,
                animation: `otpFloatParticle 2.2s ease-in-out ${p.delay} infinite`,
              }}
              className={cn(
                "absolute rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]",
                p.size
              )}
            />
          ))}

          {/* Outer concentric rounded-square ripple */}
          <div
            style={{ animation: "otpPulseSquare 2.4s ease-in-out infinite" }}
            className="absolute w-36 h-36 rounded-[28px] border border-emerald-400/20"
          />

          {/* Middle concentric rounded-square ripple */}
          <div
            style={{ animation: "otpPulseSquare 2.4s ease-in-out 0.3s infinite" }}
            className="absolute w-24 h-24 rounded-2xl border border-emerald-400/35"
          />

          {/* Core emerald verified check badge */}
          <div className="relative w-14 h-14 rounded-2xl bg-emerald-500/15 border-2 border-emerald-400 shadow-[0_0_26px_rgba(16,185,129,0.4)] flex items-center justify-center animate-in zoom-in-50 duration-300">
            <Check className="w-6 h-6 text-emerald-300 stroke-[2.75]" />
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 text-[11px] text-emerald-300/80">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Verified and secure</span>
        </div>
      </div>
    );
  }

  // Stage 1 (Image 2): Interactive digit boxes with glowing rotating perimeter beam on active cell
  return (
    <div
      role="group"
      aria-label="6-digit verification code"
      className={cn("flex items-center justify-center gap-2 sm:gap-2.5", className)}
    >
      {animationStyles}
      {Array.from({ length }).map((_, index) => {
        const digit = digits[index] || "";
        const isCurrentFocus = focusedIndex === index;

        return (
          <div
            key={index}
            className={cn(
              "relative rounded-xl transition-transform duration-200",
              isCurrentFocus && !disabled && "scale-[1.06]"
            )}
          >
            {/* Animated rotating border beam on currently focused digit box */}
            {isCurrentFocus && !hasError && !disabled && (
              <div className="pointer-events-none absolute -inset-[1.5px] rounded-[13px] overflow-hidden z-0">
                <div
                  style={{
                    background:
                      "conic-gradient(from 0deg, transparent 210deg, rgba(255,255,255,0.92) 300deg, rgba(16,185,129,0.85) 345deg, transparent 360deg)",
                    animation: "otpBorderSweep 2.2s linear infinite",
                  }}
                  className="w-[200%] h-[200%] -top-1/2 -left-1/2 absolute"
                />
              </div>
            )}

            <input
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              maxLength={1}
              value={digit}
              disabled={disabled}
              aria-label={`Digit ${index + 1} of ${length}`}
              aria-invalid={hasError ? "true" : "false"}
              onChange={(e) => handleInputChange(index, e)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              onFocus={(e) => {
                setFocusedIndex(index);
                e.target.select();
              }}
              onBlur={() => {
                setFocusedIndex((prev) => (prev === index ? null : prev));
              }}
              style={digit ? { animation: "otpDigitPop 0.2s ease-out" } : undefined}
              className={cn(
                "relative z-10 w-11 h-14 sm:w-13 sm:h-16 text-center text-xl sm:text-2xl font-bold rounded-xl transition-all duration-200 outline-none",
                "bg-white dark:bg-[#15161b] text-neutral-900 dark:text-white border shadow-sm",
                boxClassName,
                hasError
                  ? "!border-red-500 bg-red-50/50 dark:bg-red-500/10 text-red-500 dark:text-red-400 focus:!border-red-500 focus:ring-2 focus:ring-red-500/20"
                  : digit
                  ? "!border-emerald-500 text-neutral-900 dark:text-white ring-2 ring-emerald-500/20 shadow-[0_0_12px_rgba(16,185,129,0.18)]"
                  : isCurrentFocus
                  ? "!border-transparent focus:!border-transparent shadow-[0_0_16px_rgba(255,255,255,0.12)]"
                  : "border-neutral-200 dark:border-white/10 hover:border-neutral-300 dark:hover:border-white/20",
                disabled && "opacity-50 cursor-not-allowed"
              )}
            />
          </div>
        );
      })}
    </div>
  );
}
