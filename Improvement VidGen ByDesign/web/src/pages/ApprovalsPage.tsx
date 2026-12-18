import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, ExternalLink, RotateCcw, ShieldAlert, X } from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { FINAL_REVIEW_ITEMS, GATE_META } from "../lib/api";
import type { GateKey, GateStatus } from "../types";
import { Btn, Card, SectionHeader, StatusBadge } from "../components/Ui";

export function ApprovalsPage() {
  const { activeProject, decideGate, notify } = useStudio();
  const [filter, setFilter] = useState<"all" | GateStatus>("all");
  const [reviewer, setReviewer] = useState("Andre");
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [draftMinutes, setDraftMinutes] = useState<Record<string, string>>({});
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const [busyGate, setBusyGate] = useState<string | null>(null);

  if (!activeProject) return null;

  const gates = GATE_META.filter((m) => filter === "all" || activeProject.gates[m.key].status === filter);

  async function handleDecision(gateKey: GateKey, status: GateStatus) {
    setBusyGate(gateKey);
    try {
      const notes = draftNotes[gateKey] ?? activeProject!.gates[gateKey].notes;
      const mins = Number(draftMinutes[gateKey] ?? activeProject!.gates[gateKey].reviewMinutes ?? 0);
      await decideGate(gateKey, {
        status,
        reviewer: reviewer.trim() || "bydesign",
        notes,
        reviewMinutes: Number.isFinite(mins) ? mins : 0,
        manualOverride: Boolean(overrides[gateKey]),
        ...(gateKey === "F_script" && status === "approved" ? { locked: true } : {}),
      });
      notify(`Gate ${gateKey} diperbarui -> ${status.toUpperCase()}.`);
    } catch (err) {
      notify((err as Error).message, "error");
    } finally {
      setBusyGate(null);
    }
  }

  return (
    <div>
      <SectionHeader
        num="QC"
        eyebrow="Human-in-the-Loop Governance (Section 7)"
        title="Approval Hub — All Pipeline Gates"
        subtitle="Semua keputusan approve topik, lock script, verifikasi master audio & timestamp, kualitas avatar Sean, storyboard, dan 10 poin final review dengan audit trail lengkap."
        right={
          <div className="flex items-center gap-2">
            <label className="text-[10.5px] uppercase tracking-[0.12em] text-[#808285]">Reviewer:</label>
            <select
              value={reviewer}
              onChange={(e) => setReviewer(e.target.value)}
              className="border border-[#d8d4cc] bg-white px-2.5 py-1.5 text-[12px] text-[#111315] outline-none focus:border-[#cbb18d]"
            >
              <option value="Andre">Andre</option>
              <option value="Ruth">Ruth</option>
              <option value="Sean">Sean</option>
              <option value="bydesign">bydesign</option>
            </select>
          </div>
        }
      />

      {/* Horizontal Gate Stepper */}
      <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {GATE_META.map((m) => {
          const st = activeProject.gates[m.key].status;
          const bg = st === "approved" ? "var(--bd-ok-bg)" : st === "revise" || st === "rejected" ? "var(--bd-danger-bg)" : "var(--bd-surface)";
          const br = st === "approved" ? "var(--bd-ok-border)" : st === "revise" || st === "rejected" ? "var(--bd-danger-border)" : "var(--bd-border)";
          const fg = st === "approved" ? "var(--bd-ok)" : st === "revise" || st === "rejected" ? "var(--bd-danger)" : "var(--bd-bronze)";
          return (
            <div
              key={m.key}
              className="rounded-xl border px-3.5 py-3"
              style={{ backgroundColor: bg, borderColor: br }}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-num text-[11px] font-semibold" style={{ color: fg }}>
                  GATE {m.code}
                </span>
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: fg }} />
              </div>
              <p className="mt-1 truncate text-[12px] font-medium text-[var(--bd-ink)]">{m.title.split(" ")[0]}</p>
              <p className="font-mono-num text-[9.5px] uppercase tracking-[0.08em] text-[var(--bd-muted)]">{st}</p>
            </div>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div className="mb-5 flex flex-wrap gap-1.5">
        {(["all", "pending", "revise", "approved", "rejected"] as const).map((tab) => {
          const count =
            tab === "all"
              ? GATE_META.length
              : GATE_META.filter((m) => activeProject.gates[m.key].status === tab).length;
          return (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`cursor-pointer border px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.1em] transition-colors ${
                filter === tab
                  ? "border-[#41484f] bg-[#41484f] text-white"
                  : "border-[#e4e1da] bg-white text-[#60656a] hover:border-[#cbb18d]"
              }`}
            >
              {tab} ({count})
            </button>
          );
        })}
      </div>

      {/* Gate Cards */}
      <div className="space-y-4">
        {gates.map((meta) => {
          const g = activeProject.gates[meta.key];
          const finalChecklistPassed =
            meta.key === "O_final"
              ? FINAL_REVIEW_ITEMS.filter((it) => g.checklist?.[it.key]).length
              : null;

          return (
            <Card key={meta.key}>
              <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex h-7 w-7 items-center justify-center bg-[#41484f] font-mono-num text-[12px] font-semibold text-[#cbb18d]">
                      {meta.code}
                    </span>
                    <h2 className="font-display text-lg font-medium text-[#41484f]">
                      Step {meta.step} — {meta.title}
                    </h2>
                    <StatusBadge status={g.status} />
                    {g.manualOverride && (
                      <span className="inline-flex items-center gap-1 border border-[#cbb18d] bg-[#faf6ef] px-2 py-0.5 font-mono-num text-[10px] text-[#7c6139]">
                        <ShieldAlert className="h-3 w-3" /> OVERRIDE
                      </span>
                    )}
                    <Link
                      to={meta.route}
                      className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.08em] text-[#a68960] hover:text-[#41484f]"
                    >
                      Buka Workspace <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>

                  <p className="mt-2 border-l-2 border-[#cbb18d] bg-[#fbfaf8] px-3 py-1.5 text-[12.5px] font-light text-[#4e545a]">
                    {meta.rule}
                  </p>

                  {/* Contextual snapshot */}
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono-num text-[11px] text-[#6c7278]">
                    <span>Last Reviewer: {g.reviewer || "—"}</span>
                    <span>Revisions: #{g.revisionRounds || 0}</span>
                    <span>Review Time: {g.reviewMinutes || 0} min</span>
                    {g.decidedAt && <span>Updated: {new Date(g.decidedAt).toLocaleString()}</span>}
                    {meta.key === "F_script" && (
                      <span className="text-[#41484f]">
                        Script Lock: {g.locked ? "LOCKED" : "UNLOCKED"}
                      </span>
                    )}
                    {meta.key === "I_audio" && (
                      <span className="text-[#41484f]">
                        Actual Audio Verified: {g.verifiedAgainstActualAudio ? "YES" : "NO"}
                      </span>
                    )}
                    {meta.key === "O_final" && (
                      <span className={finalChecklistPassed === 10 ? "text-[#2e6340]" : "text-[#a94438]"}>
                        Final Checklist: {finalChecklistPassed}/10 Passed
                      </span>
                    )}
                  </div>

                  <div className="mt-3.5 grid gap-3 sm:grid-cols-[1fr_130px]">
                    <input
                      value={draftNotes[meta.key] ?? g.notes}
                      onChange={(e) => setDraftNotes((p) => ({ ...p, [meta.key]: e.target.value }))}
                      placeholder="Catatan keputusan / alasan revisi..."
                      className="border border-[#d8d4cc] bg-white px-3 py-2 text-[12.5px] outline-none focus:border-[#cbb18d]"
                    />
                    <input
                      type="number"
                      min={0}
                      value={draftMinutes[meta.key] ?? String(g.reviewMinutes ?? 0)}
                      onChange={(e) => setDraftMinutes((p) => ({ ...p, [meta.key]: e.target.value }))}
                      placeholder="Min"
                      title="Review minutes spent"
                      className="border border-[#d8d4cc] bg-white px-3 py-2 font-mono-num text-[12px] outline-none focus:border-[#cbb18d]"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2 lg:w-56">
                  <label className="flex cursor-pointer items-center gap-2 text-[11px] text-[#6c7278]">
                    <input
                      type="checkbox"
                      checked={Boolean(overrides[meta.key])}
                      onChange={(e) => setOverrides((p) => ({ ...p, [meta.key]: e.target.checked }))}
                      className="accent-[#41484f]"
                    />
                    Manual Override (Audit Logged)
                  </label>
                  <Btn
                    variant="ok"
                    size="sm"
                    disabled={busyGate === meta.key}
                    onClick={() => handleDecision(meta.key, "approved")}
                  >
                    <Check className="h-3.5 w-3.5" /> Approve Gate {meta.code}
                  </Btn>
                  <Btn
                    variant="ghost"
                    size="sm"
                    disabled={busyGate === meta.key}
                    onClick={() => handleDecision(meta.key, "revise")}
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Request Revision
                  </Btn>
                  <Btn
                    variant="danger"
                    size="sm"
                    disabled={busyGate === meta.key}
                    onClick={() => handleDecision(meta.key, "rejected")}
                  >
                    <X className="h-3.5 w-3.5" /> Reject
                  </Btn>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Immutable Audit Log */}
      <Card
        className="mt-7"
        title="Approval & Production Audit Log"
        meta="Traceability penuh dari topik, naskah, audio, avatar, storyboard hingga render final (PDF Section 7)."
      >
        <div className="max-h-72 overflow-y-auto">
          <table className="w-full text-left text-[12px]">
            <thead>
              <tr className="sticky top-0 border-b border-[#e4e1da] bg-[#fbfaf8] text-[10px] uppercase tracking-[0.12em] text-[#808285]">
                <th className="px-4 py-2 font-medium">Timestamp</th>
                <th className="px-4 py-2 font-medium">Actor</th>
                <th className="px-4 py-2 font-medium">Gate / Stage</th>
                <th className="px-4 py-2 font-medium">Action</th>
                <th className="px-4 py-2 font-medium">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efece6]">
              {[...(activeProject.auditLog || [])].reverse().map((entry, idx) => (
                <tr key={idx} className="hover:bg-[#fbfaf8]">
                  <td className="whitespace-nowrap px-4 py-2 font-mono-num text-[11px] text-[#808285]">
                    {new Date(entry.timestamp).toLocaleString()}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2 font-medium text-[#41484f]">{entry.actor}</td>
                  <td className="whitespace-nowrap px-4 py-2 font-mono-num text-[11px]">{entry.gate}</td>
                  <td className="whitespace-nowrap px-4 py-2 uppercase tracking-[0.08em] text-[#a68960]">
                    {entry.action}
                  </td>
                  <td className="px-4 py-2 font-light text-[#4e545a]">{entry.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
