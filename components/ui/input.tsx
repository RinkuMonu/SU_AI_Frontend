import * as React from "react"
import { cn } from "@/lib/utils"

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, min, onKeyDown, onPaste, onChange, ...props }, ref) => {
    const isNumber = type === "number";

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (isNumber) {
        // Disallow negative sign (-), plus (+), and exponential (e/E)
        if (e.key === "-" || e.key === "Minus" || e.key === "e" || e.key === "E" || e.key === "+") {
          e.preventDefault();
        }
      }
      onKeyDown?.(e);
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
      if (isNumber) {
        const pasteData = e.clipboardData?.getData("text");
        if (pasteData && (pasteData.includes("-") || pasteData.includes("+") || /[eE]/.test(pasteData))) {
          e.preventDefault();
          const clean = pasteData.replace(/[-+eE]/g, "");
          if (clean && !isNaN(Number(clean))) {
            const target = e.target as HTMLInputElement;
            const start = target.selectionStart || 0;
            const end = target.selectionEnd || 0;
            const val = target.value;
            const newVal = val.slice(0, start) + clean + val.slice(end);
            target.value = newVal;
            const event = new Event("input", { bubbles: true });
            target.dispatchEvent(event);
          }
        }
      }
      onPaste?.(e);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (isNumber && e.target.value) {
        // Prevent negative values from any source
        if (e.target.value.includes("-")) {
          e.target.value = e.target.value.replace(/-/g, "");
        }
        if (Number(e.target.value) < 0) {
          e.target.value = "0";
        }
      }
      onChange?.(e);
    };

    return (
      <input
        type={type}
        min={isNumber ? (min !== undefined ? min : 0) : min}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onChange={handleChange}
        className={cn(
          "flex h-10 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-white ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 transition-colors",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
