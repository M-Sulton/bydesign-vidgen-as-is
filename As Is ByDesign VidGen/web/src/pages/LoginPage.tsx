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
    <div className="flex min-h-[100dvh] flex-col lg:h-[100dvh] lg:flex-row lg:overflow-hidden">
      {/* Left dark architectural blueprint panel */}
      <div className="bd-grid-dark relative flex shrink-0 flex-col justify-between p-7 text-white sm:p-10 lg:h-full lg:w-[53%] lg:overflow-hidden xl:w-[56%] xl:p-12 2xl:w-[58%] 2xl:p-16">
        <div className="flex items-center justify-between gap-3">
          <ByDesignWordmark size="lg" tone="sand" />
          <div className="flex items-center gap-2">
            <span className="hidden border border-[#cbb18d]/35 px-2.5 py-1 font-mono-num text-[10px] uppercase tracking-[0.14em] text-[#cbb18d] sm:inline-block 2xl:text-[11px]">
              SG · 9:16 · AS-IS
            </span>
            <ThemeToggle className="lg:hidden" />
          </div>
        </div>

        <div className="my-7 max-w-xl lg:my-6 2xl:max-w-2xl">
          <p className="font-mono-num text-[10.5px] uppercase tracking-[0.2em] text-[#cbb18d] 2xl:text-[12px]">
            01. Internal Production Workspace
          </p>
          <h1
            className="mt-3 font-display font-normal leading-[1.08] tracking-tight text-white 2xl:mt-4"
            style={{ fontSize: "clamp(1.85rem, 3.1vw, 3.75rem)" }}
          >
            AI Content Production Workflow Studio
          </h1>
          <p className="mt-4 text-[13.5px] font-light leading-relaxed text-[#b9bec4] xl:text-[14.5px] 2xl:mt-5 2xl:text-[16px]">
            Reproduksi lengkap alur kerja AS-IS By Design Works dari playbook milik Sean hingga
            render vertikal 9:16 — dengan human approval gates eksplisit, sentence-level MiniMax
            voice-over, prompt Appendix A Google Flow, storyboard 12 panel, dan sinkronisasi folder
            disk.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-px border border-[#2a2f35] bg-[#2a2f35] 2xl:mt-9">
            <div className="bg-[#121518] p-3.5 xl:p-4 2xl:p-5">
              <p className="font-mono-num text-[9.5px] uppercase tracking-[0.14em] text-[#808285] 2xl:text-[11px]">
                Pipeline
              </p>
              <p className="mt-1 font-display text-xl font-normal text-[#cbb18d] xl:text-2xl 2xl:text-3xl">08 Steps</p>
            </div>
            <div className="bg-[#121518] p-3.5 xl:p-4 2xl:p-5">
              <p className="font-mono-num text-[9.5px] uppercase tracking-[0.14em] text-[#808285] 2xl:text-[11px]">
                Approval
              </p>
              <p className="mt-1 font-display text-xl font-normal text-[#cbb18d] xl:text-2xl 2xl:text-3xl">06 Gates</p>
            </div>
            <div className="bg-[#121518] p-3.5 xl:p-4 2xl:p-5">
              <p className="font-mono-num text-[9.5px] uppercase tracking-[0.14em] text-[#808285] 2xl:text-[11px]">
                Ceiling
              </p>
              <p className="mt-1 font-display text-xl font-normal text-[#cbb18d] xl:text-2xl 2xl:text-3xl">90 Sec</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#252a30] pt-4 text-[10.5px] text-[#8b9198] xl:text-[11px] 2xl:pt-5 2xl:text-[12.5px]">
          <span>Workflow Owner: Ruth · Presenter: Sean · Approver: Andre</span>
          <span className="font-mono-num text-[9.5px] uppercase tracking-[0.12em] 2xl:text-[11px]">
            Design Ref: bydesignworks.com
          </span>
        </div>
      </div>

      {/* Right clean crisp white / dark login panel */}
      <div className="relative flex flex-1 flex-col justify-between bg-white p-6 sm:p-10 lg:h-full lg:overflow-y-auto lg:p-8 xl:p-12 2xl:p-16">
        <div className="hidden justify-end lg:flex">
          <ThemeToggle />
        </div>

        <div className="mx-auto my-6 w-full max-w-[360px] xl:max-w-[390px] 2xl:max-w-[460px]">
          <div className="mb-6 border-b border-[#e4e1da] pb-4 2xl:mb-8 2xl:pb-5">
            <div className="mb-3 inline-flex h-9 w-9 items-center justify-center border border-[#cbb18d] text-[#a68960] 2xl:h-11 2xl:w-11">
              <Lock className="h-4 w-4 2xl:h-5 2xl:w-5" strokeWidth={1.75} />
            </div>
            <h2
              className="font-display font-medium uppercase tracking-[0.08em] text-[#41484f]"
              style={{ fontSize: "clamp(1.35rem, 1.8vw, 2rem)" }}
            >
              Studio Sign In
            </h2>
            <p className="mt-1 text-[13px] font-light text-[#808285] 2xl:text-[14.5px]">
              Masukkan kredensial internal untuk mengakses workspace reproduksi AS-IS.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4 2xl:space-y-5">
            <div>
              <label
                htmlFor="bd-username"
                className="block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#41484f] 2xl:text-[11.5px]"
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
                className="mt-1.5 w-full border border-[#d8d4cc] bg-[#fbfaf8] px-3.5 py-2.5 text-[14px] text-[#111315] outline-none transition-colors focus:border-[#cbb18d] focus:bg-white 2xl:px-4 2xl:py-3.5 2xl:text-[15.5px]"
              />
            </div>

            <div>
              <label
                htmlFor="bd-password"
                className="block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#41484f] 2xl:text-[11.5px]"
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
                className="mt-1.5 w-full border border-[#d8d4cc] bg-[#fbfaf8] px-3.5 py-2.5 text-[14px] text-[#111315] outline-none transition-colors focus:border-[#cbb18d] focus:bg-white 2xl:px-4 2xl:py-3.5 2xl:text-[15.5px]"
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
              className="mt-2 w-full cursor-pointer border border-[#41484f] bg-[#41484f] py-3 text-[11.5px] font-medium uppercase tracking-[0.16em] text-white transition-colors hover:border-[#cbb18d] hover:bg-[#111315] hover:text-[#cbb18d] disabled:opacity-50 2xl:py-4 2xl:text-[13px]"
            >
              {loading ? "Verifying..." : "Access Studio"}
            </button>
          </form>
        </div>

        <p className="border-t border-[#f0ede7] pt-4 text-[11px] font-light leading-relaxed text-[#808285] 2xl:text-[12.5px]">
          Server-verified session cookie (<code className="font-mono-num text-[10px] 2xl:text-[11px]">HttpOnly</code>).
          Seluruh perubahan disinkronkan langsung ke folder{" "}
          <code className="font-mono-num text-[10px] 2xl:text-[11px]">content-production/</code>.
        </p>
      </div>
    </div>
  );
}
