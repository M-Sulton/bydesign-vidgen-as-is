import React from "react";
import type { GateStatus } from "../types";

export function SectionHeader({
  num,
  eyebrow,
  title,
  subtitle,
  right,
}: {
  num: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-col gap-4 border-b border-[#e4e1da] pb-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex items-start gap-4">
        <span className="font-display text-4xl font-normal leading-none text-[#cbb18d] tabular-nums">
          {num}.
        </span>
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#808285]">
            {eyebrow}
          </p>
          <h1 className="mt-1 font-display text-[28px] font-medium leading-tight tracking-tight text-[#41484f]">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1.5 max-w-3xl text-[13.5px] font-light leading-relaxed text-[#5c636a]">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {right && <div className="flex flex-wrap items-center gap-2.5">{right}</div>}
    </div>
  );
}

export function StatusBadge({
  status,
  label,
}: {
  status: GateStatus | "generated" | "retry_needed" | "locked" | "open" | "high" | "medium" | "low";
  label?: string;
}) {
  const styles: Record<string, string> = {
    approved: "border-[#4d8a60]/35 bg-[#f1f7f3] text-[#2e6340]",
    locked: "border-[#41484f]/30 bg-[#f4f5f6] text-[#41484f]",
    pending: "border-[#cbb18d] bg-[#faf6ef] text-[#7c6139]",
    generated: "border-[#cbb18d] bg-[#faf6ef] text-[#7c6139]",
    open: "border-[#d8d4cc] bg-[#f7f5f1] text-[#60656a]",
    revise: "border-[#a94438]/40 bg-[#fbf2f1] text-[#8c3228]",
    retry_needed: "border-[#a94438]/40 bg-[#fbf2f1] text-[#8c3228]",
    rejected: "border-[#a94438]/55 bg-[#f9eae8] text-[#7a251b]",
    high: "border-[#a94438]/45 bg-[#fbf2f1] text-[#8c3228]",
    medium: "border-[#cbb18d] bg-[#faf6ef] text-[#7c6139]",
    low: "border-[#d8d4cc] bg-[#f7f5f1] text-[#60656a]",
  };
  const labels: Record<string, string> = {
    approved: "Approved",
    locked: "Locked",
    pending: "Pending Review",
    generated: "Generated",
    open: "Open",
    revise: "Revise",
    retry_needed: "Retry Needed",
    rejected: "Rejected",
    high: "High",
    medium: "Medium",
    low: "Low",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap border px-2 py-0.5 text-[10.5px] font-medium uppercase tracking-[0.11em] ${styles[status] || styles.open}`}
    >
      <span className="h-1.5 w-1.5 bg-current opacity-80" />
      {label || labels[status] || status}
    </span>
  );
}

export function Card({
  children,
  className = "",
  title,
  meta,
  right,
}: {
  children: React.ReactNode;
  className?: string;
  title?: string;
  meta?: string;
  right?: React.ReactNode;
}) {
  return (
    <section className={`border border-[#e4e1da] bg-white ${className}`}>
      {(title || meta || right) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e4e1da] bg-[#fbfaf8] px-5 py-3">
          <div>
            {title && (
              <h2 className="font-display text-[15px] font-medium uppercase tracking-[0.09em] text-[#41484f]">
                {title}
              </h2>
            )}
            {meta && <p className="mt-0.5 text-[12px] font-light text-[#808285]">{meta}</p>}
          </div>
          {right && <div className="flex items-center gap-2">{right}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Btn({
  children,
  variant = "primary",
  size = "md",
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "sand" | "ghost" | "danger" | "ok";
  size?: "sm" | "md";
}) {
  const base =
    "inline-flex cursor-pointer items-center justify-center gap-1.5 border font-medium uppercase tracking-[0.1em] transition-colors disabled:cursor-not-allowed disabled:opacity-45";
  const sz = size === "sm" ? "px-2.5 py-1.5 text-[10.5px]" : "px-3.5 py-2 text-[11px]";
  const vars = {
    primary: "border-[#41484f] bg-[#41484f] text-white hover:bg-[#2c3136] hover:border-[#2c3136]",
    sand: "border-[#cbb18d] bg-[#cbb18d] text-[#111315] hover:bg-[#bda077] hover:border-[#bda077]",
    ghost: "border-[#d8d4cc] bg-white text-[#41484f] hover:border-[#cbb18d] hover:text-[#111315]",
    danger: "border-[#a94438] bg-white text-[#a94438] hover:bg-[#a94438] hover:text-white",
    ok: "border-[#4d8a60] bg-[#4d8a60] text-white hover:bg-[#3c704c] hover:border-[#3c704c]",
  };
  return (
    <button className={`${base} ${sz} ${vars[variant]} ${className}`} {...rest}>
      {children}
    </button>
  );
}

export function GateBanner({
  gateCode,
  title,
  unlocked,
  message,
  onOverride,
}: {
  gateCode: string;
  title: string;
  unlocked: boolean;
  message: string;
  onOverride?: () => void;
}) {
  if (unlocked) return null;
  return (
    <div className="mb-5 flex flex-col gap-3 border border-[#cbb18d] bg-[#faf6ef] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="text-[12.5px] text-[#5e4a2b]">
        <span className="mr-2 inline-block border border-[#cbb18d] bg-white px-1.5 py-0.5 font-mono-num text-[10.5px] font-medium text-[#7c6139]">
          GATE {gateCode}
        </span>
        <strong className="font-medium text-[#3c2f1b]">{title} belum disetujui:</strong>{" "}
        {message}
      </div>
      {onOverride && (
        <Btn variant="ghost" size="sm" onClick={onOverride}>
          Manual Override
        </Btn>
      )}
    </div>
  );
}
