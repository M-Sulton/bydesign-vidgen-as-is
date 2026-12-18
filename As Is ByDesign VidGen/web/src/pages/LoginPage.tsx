import React, { useState } from "react";
import { Navigate } from "react-router-dom";
import { Lock } from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { ByDesignWordmark } from "../components/BrandLogo";
import { ThemeToggle } from "../components/ThemeToggle";

export function LoginPage() {
  const { user, login } = useStudio();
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
    <div className="grid min-h-screen lg:grid-cols-[1.15fr_1fr]">
      {/* Left dark architectural blueprint panel */}
      <div className="bd-grid-dark relative flex flex-col justify-between p-10 text-white lg:p-14">
        <div className="flex items-center justify-between">
          <ByDesignWordmark size="lg" tone="sand" />
          <span className="border border-[#cbb18d]/35 px-2.5 py-1 font-mono-num text-[10px] uppercase tracking-[0.14em] text-[#cbb18d]">
            SG · 9:16 · AS-IS
          </span>
        </div>

        <div className="my-12 max-w-lg">
          <p className="font-mono-num text-[11px] uppercase tracking-[0.2em] text-[#cbb18d]">
            01. Internal Production Workspace
          </p>
          <h1 className="mt-4 font-display text-4xl font-normal leading-[1.1] tracking-tight text-white lg:text-5xl">
            AI Content Production Workflow Studio
          </h1>
          <p className="mt-5 text-[14.5px] font-light leading-relaxed text-[#b9bec4]">
            Reproduksi lengkap alur kerja AS-IS By Design Works dari playbook milik Sean hingga
            render vertikal 9:16 — dengan human approval gates eksplisit, sentence-level MiniMax
            voice-over, prompt Appendix A Google Flow, storyboard 12 panel, dan sinkronisasi folder
            disk.
          </p>

          <div className="mt-9 grid grid-cols-3 gap-px border border-[#2a2f35] bg-[#2a2f35]">
            <div className="bg-[#121518] p-4">
              <p className="font-mono-num text-[10px] uppercase tracking-[0.14em] text-[#808285]">
                Pipeline
              </p>
              <p className="mt-1 font-display text-2xl font-normal text-[#cbb18d]">08 Steps</p>
            </div>
            <div className="bg-[#121518] p-4">
              <p className="font-mono-num text-[10px] uppercase tracking-[0.14em] text-[#808285]">
                Approval
              </p>
              <p className="mt-1 font-display text-2xl font-normal text-[#cbb18d]">06 Gates</p>
            </div>
            <div className="bg-[#121518] p-4">
              <p className="font-mono-num text-[10px] uppercase tracking-[0.14em] text-[#808285]">
                Ceiling
              </p>
              <p className="mt-1 font-display text-2xl font-normal text-[#cbb18d]">90 Sec</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#252a30] pt-5 text-[11px] text-[#8b9198]">
          <span>Workflow Owner: Ruth · Presenter: Sean · Approver: Andre</span>
          <span className="font-mono-num text-[10px] uppercase tracking-[0.12em]">
            Design Ref: bydesignworks.com
          </span>
        </div>
      </div>

      {/* Right clean crisp white / dark login panel */}
      <div className="relative flex items-center justify-center bg-white p-8 lg:p-14">
        <div className="absolute right-6 top-6">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-sm">
          <div className="mb-8 border-b border-[#e4e1da] pb-5">
            <div className="mb-3 inline-flex h-9 w-9 items-center justify-center border border-[#cbb18d] text-[#a68960]">
              <Lock className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <h2 className="font-display text-2xl font-medium uppercase tracking-[0.08em] text-[#41484f]">
              Studio Sign In
            </h2>
            <p className="mt-1 text-[13px] font-light text-[#808285]">
              Masukkan kredensial internal untuk mengakses workspace reproduksi AS-IS.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="bd-username"
                className="block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#41484f]"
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
                placeholder="Enter username"
                className="mt-1.5 w-full border border-[#d8d4cc] bg-[#fbfaf8] px-3.5 py-2.5 text-[14px] text-[#111315] outline-none transition-colors focus:border-[#cbb18d] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="bd-password"
                className="block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#41484f]"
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
                placeholder="Enter password"
                className="mt-1.5 w-full border border-[#d8d4cc] bg-[#fbfaf8] px-3.5 py-2.5 text-[14px] text-[#111315] outline-none transition-colors focus:border-[#cbb18d] focus:bg-white"
              />
            </div>

            {error && (
              <div className="border border-[#a94438] bg-[#fbf2f1] px-3.5 py-2.5 text-[12.5px] text-[#7a251b]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full cursor-pointer border border-[#41484f] bg-[#41484f] py-3 text-[11.5px] font-medium uppercase tracking-[0.16em] text-white transition-colors hover:border-[#cbb18d] hover:bg-[#111315] hover:text-[#cbb18d] disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Access Studio"}
            </button>
          </form>

          <p className="mt-8 border-t border-[#f0ede7] pt-4 text-[11.5px] font-light leading-relaxed text-[#808285]">
            Server-verified session cookie (<code className="font-mono-num text-[10.5px]">HttpOnly</code>).
            Seluruh perubahan disinkronkan langsung ke folder{" "}
            <code className="font-mono-num text-[10.5px]">content-production/</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
