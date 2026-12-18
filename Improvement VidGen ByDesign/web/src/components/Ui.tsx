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
    <div className="mb-7 flex flex-col gap-4 border-b border-[var(--bd-border)] pb-6 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[var(--bd-border)] bg-[var(--bd-surface)] font-mono-num text-[13px] font-semibold text-[var(--bd-bronze)] shadow-sm">
          {num}
        </div>
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[var(--bd-muted)]">
            {eyebrow}
          </p>
          <h1 className="mt-0.5 font-editorial text-[36px] font-normal leading-[1.06] text-[var(--bd-ink)] sm:text-[40px]">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-2 max-w-3xl text-[13.5px] leading-relaxed text-[var(--bd-muted)]">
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
  const map: Record<string, { bg: string; color: string; border: string; text: string }> = {
    approved: { bg: "var(--bd-ok-bg)", color: "var(--bd-ok)", border: "var(--bd-ok-border)", text: "Approved" },
    locked: { bg: "var(--bd-surface-muted)", color: "var(--bd-slate)", border: "var(--bd-border-strong)", text: "Locked" },
    pending: { bg: "var(--bd-warn-bg)", color: "var(--bd-warn)", border: "var(--bd-warn-border)", text: "Pending Review" },
    generated: { bg: "var(--bd-warn-bg)", color: "var(--bd-warn)", border: "var(--bd-warn-border)", text: "Generated" },
    open: { bg: "var(--bd-surface-muted)", color: "var(--bd-muted)", border: "var(--bd-border)", text: "Open" },
    revise: { bg: "var(--bd-danger-bg)", color: "var(--bd-danger)", border: "var(--bd-danger-border)", text: "Revise" },
    retry_needed: { bg: "var(--bd-danger-bg)", color: "var(--bd-danger)", border: "var(--bd-danger-border)", text: "Retry Needed" },
    rejected: { bg: "var(--bd-danger-bg)", color: "var(--bd-danger)", border: "var(--bd-danger-border)", text: "Rejected" },
    high: { bg: "var(--bd-danger-bg)", color: "var(--bd-danger)", border: "var(--bd-danger-border)", text: "High" },
    medium: { bg: "var(--bd-warn-bg)", color: "var(--bd-warn)", border: "var(--bd-warn-border)", text: "Medium" },
    low: { bg: "var(--bd-surface-muted)", color: "var(--bd-muted)", border: "var(--bd-border)", text: "Low" },
  };
  const s = map[status] || map.open;
  return (
    <span
      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.08em]"
      style={{ backgroundColor: s.bg, color: s.color, borderColor: s.border }}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {label || s.text}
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
    <section className={`bd-card overflow-hidden ${className}`}>
      {(title || meta || right) && (
        <div className="bd-card-header flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
          <div>
            {title && (
              <h2 className="font-display text-[13.5px] font-semibold tracking-[-0.01em] text-[var(--bd-ink)]">
                {title}
              </h2>
            )}
            {meta && <p className="mt-0.5 text-[12px] text-[var(--bd-muted)]">{meta}</p>}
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
    "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border font-medium tracking-[0.02em] transition-all active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45";
  const sz = size === "sm" ? "px-3 py-1.5 text-[11.5px]" : "px-4 py-2 text-[12.5px]";
  const vars = {
    primary:
      "border-[#23282e] bg-[#23282e] text-[#f7f4ee] hover:bg-[#121518] hover:border-[#121518] dark:border-[#3e4652] dark:bg-[#2a313b] dark:hover:border-[#cbb18d]",
    sand:
      "border-[#cbb18d] bg-[#cbb18d] text-[#141618] hover:bg-[#d6bf9f] hover:border-[#d6bf9f]",
    ghost:
      "border-[var(--bd-border-strong)] bg-[var(--bd-surface)] text-[var(--bd-slate)] hover:border-[var(--bd-sand)] hover:text-[var(--bd-ink)]",
    danger:
      "border-[var(--bd-danger-border)] bg-[var(--bd-danger-bg)] text-[var(--bd-danger)] hover:bg-[#9f3c30] hover:text-white hover:border-[#9f3c30]",
    ok:
      "border-[#2f6b47] bg-[#2f6b47] text-white hover:bg-[#245638] hover:border-[#245638]",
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
    <div
      className="mb-6 flex flex-col gap-3 rounded-xl border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
      style={{
        backgroundColor: "var(--bd-warn-bg)",
        borderColor: "var(--bd-warn-border)",
        color: "var(--bd-warn)",
      }}
    >
      <div className="text-[12.5px] leading-relaxed">
        <span className="mr-2 inline-block rounded-md border border-[var(--bd-warn-border)] bg-[var(--bd-surface)] px-2 py-0.5 font-mono-num text-[10.5px] font-semibold">
          GATE {gateCode}
        </span>
        <strong className="font-semibold">{title} belum disetujui:</strong> {message}
      </div>
      {onOverride && (
        <Btn variant="ghost" size="sm" onClick={onOverride}>
          Manual Override
        </Btn>
      )}
    </div>
  );
}
