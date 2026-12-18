import { Moon, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { isDark, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Ganti ke mode siang" : "Ganti ke mode malam"}
      title={isDark ? "Ganti ke mode siang" : "Ganti ke mode malam"}
      className={`bd-theme-toggle inline-flex cursor-pointer items-center gap-1.5 border border-[#d8d4cc] bg-white px-2.5 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.11em] text-[#41484f] transition-colors hover:border-[#cbb18d] hover:text-[#a68960] ${className}`}
    >
      {isDark ? (
        <>
          <Sun className="h-3.5 w-3.5 text-[#cbb18d]" strokeWidth={1.8} />
          <span className="hidden sm:inline">Mode Siang</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-[#41484f]" strokeWidth={1.8} />
          <span className="hidden sm:inline">Mode Malam</span>
        </>
      )}
    </button>
  );
}
