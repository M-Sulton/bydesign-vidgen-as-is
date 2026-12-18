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
    <div className="grid min-h-screen bg-[var(--bd-bg)] lg:grid-cols-[1.28fr_1fr]">
      {/* Left Full-Bleed Editorial Architectural Hero */}
      <div className="relative min-h-[300px] overflow-hidden bg-[#121417] lg:min-h-screen">
        <img
          src="/assets/login-hero.jpg"
          alt="By Design Works bespoke oak interior"
          className="h-full w-full object-cover object-center transition-transform duration-700"
        />
        {/* Subtle editorial gradient scrim for sharp typographic legibility */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(14,16,19,0.52) 0%, rgba(14,16,19,0.12) 42%, rgba(14,16,19,0.82) 100%)",
          }}
        />
        {/* Fine architectural inner hairline frame */}
        <div className="pointer-events-none absolute inset-5 border border-white/15 sm:inset-7" />

        {/* Top brand bar over photography */}
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-9 sm:p-12">
          <ByDesignWordmark size="md" tone="white" />
          <div className="flex items-center gap-2.5">
            <span className="hidden rounded-full border border-white/25 bg-black/30 px-3 py-1 font-mono-num text-[10px] uppercase tracking-[0.14em] text-[#e8d7be] backdrop-blur-md sm:inline-block">
              Singapore · 9:16 Studio
            </span>
            <ThemeToggle variant="overlay" className="lg:hidden" />
          </div>
        </div>

        {/* Bottom editorial caption */}
        <div className="absolute inset-x-0 bottom-0 p-9 text-white sm:p-12">
          <p className="font-mono-num text-[10.5px] uppercase tracking-[0.22em] text-[#cbb18d]">
            By Design Works — Content Production
          </p>
          <h1 className="mt-3 max-w-xl font-editorial text-4xl font-normal leading-[1.05] text-white sm:text-[52px]">
            Crafting stories with the precision of bespoke joinery.
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-6 border-t border-white/20 pt-5 text-[11.5px] text-white/80">
            <div>
              <span className="block font-mono-num text-[9.5px] uppercase tracking-[0.16em] text-[#cbb18d]">
                Workflow
              </span>
              8-Stage Human-Gated Pipeline
            </div>
            <div>
              <span className="block font-mono-num text-[9.5px] uppercase tracking-[0.16em] text-[#cbb18d]">
                Ceiling
              </span>
              90s Vertical 9:16 · 1080×1920
            </div>
            <div>
              <span className="block font-mono-num text-[9.5px] uppercase tracking-[0.16em] text-[#cbb18d]">
                Owners
              </span>
              Ruth · Sean · Andre
            </div>
          </div>
        </div>
      </div>

      {/* Right Serene Studio Sign-In Panel */}
      <div className="relative flex flex-col justify-between bg-[var(--bd-bg)] p-8 sm:p-12 lg:p-16">
        {/* Top bar with Mode Malam / Mode Siang button */}
        <div className="flex items-center justify-between">
          <span className="font-mono-num text-[10px] uppercase tracking-[0.18em] text-[var(--bd-muted)]">
            Improvement Edition
          </span>
          <ThemeToggle />
        </div>

        <div className="bd-enter mx-auto my-10 w-full max-w-[390px]">
          <div className="mb-8">
            <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--bd-border-strong)] bg-[var(--bd-surface)] text-[var(--bd-bronze)] shadow-sm">
              <Lock className="h-4 w-4" strokeWidth={1.8} />
            </div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[var(--bd-bronze)]">
              Internal Workspace
            </p>
            <h2 className="mt-1.5 font-editorial text-[42px] font-normal leading-[1.06] text-[var(--bd-ink)]">
              Sign in to Studio
            </h2>
            <p className="mt-2.5 text-[13.5px] leading-relaxed text-[var(--bd-muted)]">
              Masuk dengan kredensial studio internal untuk mengelola topik, approval gates,
              voice-over, avatar Sean, storyboard, dan render vertikal.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="bd-username"
                className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--bd-slate)]"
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
                className="bd-input mt-1.5 w-full px-4 py-3 text-[14px]"
              />
            </div>

            <div>
              <label
                htmlFor="bd-password"
                className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--bd-slate)]"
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
                className="bd-input mt-1.5 w-full px-4 py-3 text-[14px]"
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
              className="group mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1d2126] py-3.5 text-[12.5px] font-semibold uppercase tracking-[0.14em] text-[#f5f2eb] transition-all hover:bg-[#cbb18d] hover:text-[#141618] disabled:opacity-50"
              style={isDark ? { backgroundColor: "#cbb18d", color: "#121417" } : undefined}
            >
              {loading ? "Verifying..." : "Enter Studio"}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </form>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--bd-border)] pt-5 text-[11px] text-[var(--bd-muted)]">
          <span>
            HttpOnly Session · Disk-synced <code className="font-mono-num text-[10.5px]">content-production/</code>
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
