import { Moon, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export function ThemeToggle({ className = "", variant = "default" }: { className?: string; variant?: "default" | "overlay" }) {
  const { isDark, toggleTheme } = useTheme();
  const overlayCls =
    "border-white/25 bg-black/35 text-white backdrop-blur-md hover:border-[#cbb18d] hover:bg-black/55";
  const defaultCls =
    "border-[var(--bd-border-strong)] bg-[var(--bd-surface)] text-[var(--bd-slate)] hover:border-[var(--bd-sand)]";
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Ganti ke mode siang" : "Ganti ke mode malam"}
      title={isDark ? "Ganti ke mode siang" : "Ganti ke mode malam"}
      className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-medium tracking-[0.04em] transition-all ${
        variant === "overlay" ? overlayCls : defaultCls
      } ${className}`}
    >
      <span className="flex h-4 w-4 items-center justify-center">
        {isDark ? (
          <Sun className="h-3.5 w-3.5 text-[#cbb18d]" strokeWidth={2} />
        ) : (
          <Moon className="h-3.5 w-3.5 text-[#8b6f47]" strokeWidth={2} />
        )}
      </span>
      <span className="hidden sm:inline">{isDark ? "Mode Siang" : "Mode Malam"}</span>
    </button>
  );
}
