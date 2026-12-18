import React, { useState } from "react";
import { Navigate } from "react-router-dom";
import { ArrowRight, Lock } from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { useTheme } from "../context/ThemeContext";
import { ByDesignWordmark } from "../components/BrandLogo";
import { ThemeToggle } from "../components/ThemeToggle";

export function LoginPage() {
  const { user, login } = useStudio();
  const { isDark } = useTheme();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(username, password);
    } catch (err) {
      setError((err as Error).message || "Sign in failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[var(--bd-bg)] lg:h-[100dvh] lg:flex-row lg:overflow-hidden">
      {/* Left Full-Bleed Editorial Architectural Hero — image is position:absolute so portrait natural height never breaks the viewport */}
      <div className="relative h-[260px] w-full shrink-0 overflow-hidden bg-[#121417] sm:h-[320px] lg:h-full lg:w-[54%] xl:w-[57%] 2xl:w-[60%]">
        <img
          src="/assets/login-hero.jpg"
          alt="By Design Works bespoke oak interior"
          className="absolute inset-0 h-full w-full object-cover object-[center_45%]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(14,16,19,0.56) 0%, rgba(14,16,19,0.10) 40%, rgba(14,16,19,0.84) 100%)",
          }}
        />
        {/* Inner architectural hairline frame */}
        <div className="pointer-events-none absolute inset-4 border border-white/15 sm:inset-6 2xl:inset-9" />

        {/* Top bar */}
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-7 sm:p-10 2xl:p-14">
          <ByDesignWordmark size="md" tone="white" />
          <div className="flex items-center gap-2.5">
            <span className="hidden rounded-full border border-white/25 bg-black/30 px-3 py-1 font-mono-num text-[10px] uppercase tracking-[0.14em] text-[#e8d7be] backdrop-blur-md sm:inline-block 2xl:px-4 2xl:py-1.5 2xl:text-[11px]">
              Singapore · 9:16 Studio
            </span>
            <ThemeToggle variant="overlay" className="lg:hidden" />
          </div>
        </div>

        {/* Bottom editorial caption (scaled smoothly for laptop, 1080p, 2K) */}
        <div className="absolute inset-x-0 bottom-0 p-7 text-white sm:p-10 lg:p-10 xl:p-12 2xl:p-16">
          <p className="font-mono-num text-[9.5px] uppercase tracking-[0.22em] text-[#cbb18d] sm:text-[10.5px] 2xl:text-[12px]">
            By Design Works — Content Production
          </p>
          <h1
            className="mt-2 max-w-[19ch] font-editorial font-normal leading-[1.04] text-white sm:mt-3"
            style={{ fontSize: "clamp(1.75rem, 3.1vw, 4.1rem)" }}
          >
            Crafting stories with the precision of bespoke joinery.
          </h1>
          <div className="mt-4 hidden flex-wrap items-center gap-6 border-t border-white/20 pt-4 text-[11px] text-white/80 sm:flex xl:gap-8 xl:text-[12px] 2xl:mt-6 2xl:pt-5 2xl:text-[13.5px]">
            <div>
              <span className="block font-mono-num text-[9px] uppercase tracking-[0.16em] text-[#cbb18d] 2xl:text-[10.5px]">
                Workflow
              </span>
              8-Stage Human-Gated Pipeline
            </div>
            <div>
              <span className="block font-mono-num text-[9px] uppercase tracking-[0.16em] text-[#cbb18d] 2xl:text-[10.5px]">
                Ceiling
              </span>
              90s Vertical 9:16 · 1080×1920
            </div>
            <div>
              <span className="block font-mono-num text-[9px] uppercase tracking-[0.16em] text-[#cbb18d] 2xl:text-[10.5px]">
                Owners
              </span>
              Ruth · Sean · Andre
            </div>
          </div>
        </div>
      </div>

      {/* Right Serene Studio Sign-In Panel — scrolls internally only on ultra-short windows */}
      <div className="relative flex flex-1 flex-col justify-between bg-[var(--bd-bg)] p-6 sm:p-10 lg:h-full lg:overflow-y-auto lg:p-8 xl:p-12 2xl:p-16">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono-num text-[10px] uppercase tracking-[0.18em] text-[var(--bd-muted)] 2xl:text-[11px]">
            Improvement Edition
          </span>
          <ThemeToggle className="hidden lg:inline-flex" />
        </div>

        <div className="bd-enter mx-auto my-6 w-full max-w-[380px] xl:max-w-[410px] 2xl:max-w-[480px]">
          <div className="mb-6 2xl:mb-8">
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--bd-border-strong)] bg-[var(--bd-surface)] text-[var(--bd-bronze)] shadow-sm 2xl:h-12 2xl:w-12">
              <Lock className="h-4 w-4 2xl:h-5 2xl:w-5" strokeWidth={1.8} />
            </div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--bd-bronze)] 2xl:text-[11.5px]">
              Internal Workspace
            </p>
            <h2
              className="mt-1 font-editorial font-normal leading-[1.06] text-[var(--bd-ink)]"
              style={{ fontSize: "clamp(2rem, 2.7vw, 3.25rem)" }}
            >
              Sign in to Studio
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--bd-muted)] 2xl:text-[15px]">
              Masuk dengan kredensial studio internal untuk mengelola topik, approval gates,
              voice-over, avatar Sean, storyboard, dan render vertikal.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-3.5 2xl:space-y-5">
            <div>
              <label
                htmlFor="bd-username"
                className="block text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--bd-slate)] 2xl:text-[12px]"
              >
                Username
              </label>
              <input
                id="bd-username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter studio username"
                className="bd-input mt-1.5 w-full px-3.5 py-2.5 text-[14px] 2xl:px-4 2xl:py-3.5 2xl:text-[15.5px]"
              />
            </div>

            <div>
              <label
                htmlFor="bd-password"
                className="block text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--bd-slate)] 2xl:text-[12px]"
              >
                Password
              </label>
              <input
                id="bd-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter studio password"
                className="bd-input mt-1.5 w-full px-3.5 py-2.5 text-[14px] 2xl:px-4 2xl:py-3.5 2xl:text-[15.5px]"
              />
            </div>

            {error && (
              <div
                className="rounded-lg border px-3.5 py-2.5 text-[12.5px]"
                style={{
                  backgroundColor: "var(--bd-danger-bg)",
                  borderColor: "var(--bd-danger-border)",
                  color: "var(--bd-danger)",
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="group mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1d2126] py-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#f5f2eb] transition-all hover:bg-[#cbb18d] hover:text-[#141618] disabled:opacity-50 2xl:py-4 2xl:text-[13.5px]"
              style={isDark ? { backgroundColor: "#cbb18d", color: "#121417" } : undefined}
            >
              {loading ? "Verifying..." : "Enter Studio"}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </form>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--bd-border)] pt-4 text-[11px] text-[var(--bd-muted)] 2xl:pt-5 2xl:text-[12.5px]">
          <span>
            HttpOnly Session · Disk-synced <code className="font-mono-num text-[10px] 2xl:text-[11px]">content-production/</code>
          </span>
          <a
            href="https://bydesignworks.com/"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-[var(--bd-bronze)] hover:underline"
          >
            bydesignworks.com ↗
          </a>
        </div>
      </div>
    </div>
  );
}
