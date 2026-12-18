import { Link } from "react-router-dom";
import { ArrowRight, AudioLines, BookOpen, CheckCircle2, Clock, Coins, RefreshCw, ShieldCheck } from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { GATE_META } from "../lib/api";
import { Btn, Card, StatusBadge } from "../components/Ui";
import { WorkflowDiagram } from "../components/WorkflowDiagram";

const TOOLS_MATRIX = [
  { tool: "Sean's playbook", role: "Source of content topics" },
  { tool: "Claude", role: "Topic research, credibility checks, script drafting, audio assembly and timestamps" },
  { tool: "ChatGPT (GPT)", role: "Alternative scriptwriting tool; perceived more natural, requires testing" },
  { tool: "MiniMax", role: "Voice-over generation using Sean's voice" },
  { tool: "Google Flow (Omni)", role: "Generate Sean's talking-avatar clips from a reference image" },
  { tool: "Claude Code", role: "Storyboarding, visual production, animation, compositing, subtitles & render" },
  { tool: "Human reviewer", role: "Editorial decisions, approvals, creative direction & quality control" },
  { tool: "AI Engineer", role: "Reproduce workflow, investigate improvements & design hybrid automation" },
];

export function DashboardPage() {
  const { activeProject } = useStudio();
  if (!activeProject) {
    return (
      <div className="bd-card p-10 text-center text-[13.5px] text-[var(--bd-muted)]">
        Belum ada konten aktif. Klik <strong>New Reel</strong> di header untuk membuat folder konten pertama.
      </div>
    );
  }

  const gateList = GATE_META.map((m) => ({ ...m, data: activeProject.gates[m.key] }));
  const approvedGates = gateList.filter((g) => g.data.status === "approved").length;
  const pendingGates = gateList.filter((g) => g.data.status === "pending" || g.data.status === "revise").length;

  const stages = Object.values(activeProject.metrics.byStage);
  const handsOnMin = stages.reduce((acc, s) => acc + (s.handsOnMin || 0), 0);
  const waitMin = stages.reduce((acc, s) => acc + (s.waitMin || 0), 0);
  const totalAttempts = stages.reduce((acc, s) => acc + (s.attempts || 0), 0);
  const failedAttempts = stages.reduce((acc, s) => acc + (s.failedAttempts || 0), 0);
  const regenRate = totalAttempts > 0 ? Math.round((failedAttempts / totalAttempts) * 100) : 0;
  const totalCredits = Object.values(activeProject.metrics.creditsByTool).reduce((a, b) => a + b, 0);
  const durationPct = Math.min(100, (activeProject.actualDurationSec / 90) * 100);

  return (
    <div className="space-y-7">
      {/* Full-Width Architectural Editorial Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[var(--bd-border)] bg-[#14171b] shadow-lg">
        <img
          src="/assets/dashboard-banner.jpg"
          alt="By Design Works bespoke kitchen architecture"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-70"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(96deg, rgba(13,15,18,0.92) 0%, rgba(13,15,18,0.72) 48%, rgba(13,15,18,0.34) 100%)",
          }}
        />
        <div className="relative z-10 flex flex-col justify-between gap-7 p-7 sm:p-9 lg:flex-row lg:items-end lg:p-11">
          <div className="max-w-2xl text-white">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full border border-[#cbb18d]/45 bg-[#cbb18d]/15 px-3 py-1 font-mono-num text-[10px] uppercase tracking-[0.16em] text-[#e9d5b5] backdrop-blur-sm">
                {activeProject.contentId}
              </span>
              <span className="text-[11px] uppercase tracking-[0.16em] text-white/70">
                {activeProject.owners.presenter} · Singapore Audience
              </span>
            </div>
            <h1 className="mt-4 font-editorial text-[38px] font-normal leading-[1.06] text-white sm:text-[48px]">
              {activeProject.title}
            </h1>
            <p className="mt-3 max-w-xl text-[13.5px] leading-relaxed text-white/75">
              {activeProject.topic.summary || activeProject.audience}
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link to="/approvals">
                <Btn variant="sand">
                  <ShieldCheck className="h-4 w-4" /> Approval Hub ({pendingGates})
                </Btn>
              </Link>
              <Link to="/voiceover">
                <button className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-[12.5px] font-medium text-white backdrop-blur-sm transition-colors hover:border-[#cbb18d] hover:bg-white/15">
                  <AudioLines className="h-4 w-4 text-[#cbb18d]" /> Voice-Over Studio
                </button>
              </Link>
              <Link to="/docs">
                <button className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/20 bg-transparent px-4 py-2 text-[12.5px] font-medium text-white/85 transition-colors hover:border-white/50 hover:text-white">
                  <BookOpen className="h-4 w-4" /> Docs
                </button>
              </Link>
            </div>
          </div>

          {/* Right Floating Duration Pill */}
          <div className="w-full max-w-[260px] rounded-xl border border-white/15 bg-black/45 p-5 text-white backdrop-blur-md">
            <div className="flex items-center justify-between text-[10.5px] uppercase tracking-[0.14em] text-[#cbb18d]">
              <span>Runtime Ceiling</span>
              <span className="font-mono-num">{Math.round(durationPct)}%</span>
            </div>
            <p className="mt-2 font-editorial text-4xl font-normal tabular-nums text-white">
              {activeProject.actualDurationSec ? activeProject.actualDurationSec.toFixed(2) : "0.00"}
              <span className="ml-1 font-sans text-sm text-white/60">/ 90.0s</span>
            </p>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-[#cbb18d] transition-all duration-500"
                style={{ width: `${durationPct}%` }}
              />
            </div>
            <p className="mt-2.5 text-[11px] text-white/65">
              Vertical 9:16 · 1080×1920 · 30 fps
            </p>
          </div>
        </div>
      </section>

      {/* Modern Bento KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Approval Gates",
            value: `${approvedGates} / 6`,
            sub: `${pendingGates} awaiting human decision`,
            icon: CheckCircle2,
            accent: pendingGates > 0 ? "var(--bd-warn)" : "var(--bd-ok)",
          },
          {
            label: "Total Production Time",
            value: `${((handsOnMin + waitMin) / 60).toFixed(1)} hrs`,
            sub: `${handsOnMin}m active · ${waitMin}m render/wait`,
            icon: Clock,
            accent: "var(--bd-bronze)",
          },
          {
            label: "Credits Consumed",
            value: `${totalCredits}`,
            sub: `MiniMax ${activeProject.metrics.creditsByTool["MiniMax"] || 0} · Flow ${activeProject.metrics.creditsByTool["Google Flow (Omni)"] || 0}`,
            icon: Coins,
            accent: "var(--bd-bronze)",
          },
          {
            label: "Regeneration Rate",
            value: `${regenRate}%`,
            sub: `${failedAttempts} retries out of ${totalAttempts} attempts`,
            icon: RefreshCw,
            accent: regenRate > 30 ? "var(--bd-danger)" : "var(--bd-slate)",
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="bd-card p-5">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--bd-muted)]">
                  {kpi.label}
                </p>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--bd-border)] bg-[var(--bd-surface-soft)]">
                  <Icon className="h-4 w-4" style={{ color: kpi.accent }} strokeWidth={1.75} />
                </div>
              </div>
              <p className="mt-3 font-editorial text-[36px] font-normal leading-none tabular-nums text-[var(--bd-ink)]">
                {kpi.value}
              </p>
              <p className="mt-2 font-mono-num text-[11px] text-[var(--bd-muted)]">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Editorial Visual Spotlight Cards */}
      <div className="grid gap-5 md:grid-cols-2">
        <Link
          to="/storyboard"
          className="group relative overflow-hidden rounded-2xl border border-[var(--bd-border)] bg-[#14171a] shadow-sm transition-transform duration-300 hover:-translate-y-0.5"
        >
          <div className="aspect-[16/8.2] w-full overflow-hidden">
            <img
              src="/assets/storyboard-dock.jpg"
              alt="Built-in oak robot vacuum dock recess"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(180deg, transparent 25%, rgba(12,14,17,0.88) 100%)" }}
          />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 text-white">
            <div>
              <p className="font-mono-num text-[10px] uppercase tracking-[0.16em] text-[#cbb18d]">
                Step 06 · RDV2Board ({activeProject.storyboard.scenes.length} Panels)
              </p>
              <h3 className="mt-1 font-editorial text-[28px] font-normal leading-tight">
                Visual Storyboard & Showroom Footage
              </h3>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 backdrop-blur-sm transition-colors group-hover:border-[#cbb18d] group-hover:bg-[#cbb18d] group-hover:text-[#141618]">
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </Link>

        <Link
          to="/topics"
          className="group relative overflow-hidden rounded-2xl border border-[var(--bd-border)] bg-[#14171a] shadow-sm transition-transform duration-300 hover:-translate-y-0.5"
        >
          <div className="aspect-[16/8.2] w-full overflow-hidden">
            <img
              src="/assets/carpentry-materials.jpg"
              alt="E0 plywood, walnut, travertine and brass material board"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(180deg, transparent 25%, rgba(12,14,17,0.88) 100%)" }}
          />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 text-white">
            <div>
              <p className="font-mono-num text-[10px] uppercase tracking-[0.16em] text-[#cbb18d]">
                Step 01 · Sean's Playbook & Guidelines
              </p>
              <h3 className="mt-1 font-editorial text-[28px] font-normal leading-tight">
                Topic Validation & Singapore Editorial Fit
              </h3>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 backdrop-blur-sm transition-colors group-hover:border-[#cbb18d] group-hover:bg-[#cbb18d] group-hover:text-[#141618]">
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </Link>
      </div>

      {/* Interactive Workflow Flowchart */}
      <Card
        title="Production Flow Pipeline (Nodes A–P)"
        meta="Klik node mana pun untuk menuju workspace tahap terkait atau Approval Gate."
      >
        <WorkflowDiagram project={activeProject} />
      </Card>

      {/* Gates + Tools Matrix */}
      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <Card
          title="Human Approval Gates"
          meta="Setiap gate eksplisit wajib disetujui sebelum langkah berbayar berikutnya berjalan."
          right={
            <Link to="/approvals" className="text-[11.5px] font-semibold text-[var(--bd-bronze)] hover:underline">
              Kelola Semua →
            </Link>
          }
        >
          <div className="divide-y divide-[var(--bd-border)]">
            {gateList.map((g) => (
              <div key={g.key} className="flex items-start justify-between gap-4 px-5 py-4 transition-colors hover:bg-[var(--bd-surface-soft)]">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--bd-border-strong)] bg-[var(--bd-surface-soft)] font-mono-num text-[11px] font-semibold text-[var(--bd-bronze)]">
                    {g.code}
                  </span>
                  <div>
                    <Link to={g.route} className="text-[13.5px] font-semibold text-[var(--bd-ink)] hover:text-[var(--bd-bronze)]">
                      Step {g.step} — {g.title}
                    </Link>
                    <p className="mt-0.5 text-[12px] text-[var(--bd-muted)]">
                      {g.data.notes || g.rule}
                    </p>
                    {g.data.reviewer && (
                      <p className="mt-1 font-mono-num text-[10.5px] text-[var(--bd-subtle)]">
                        {g.data.reviewer} · Rev #{g.data.revisionRounds} · {g.data.reviewMinutes} min
                      </p>
                    )}
                  </div>
                </div>
                <StatusBadge status={g.data.status} />
              </div>
            ))}
          </div>
        </Card>

        <Card title="Tools & Responsibilities" meta="Matriks peran aktual tim dan AI stack (PDF Section 3).">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[var(--bd-border)] bg-[var(--bd-surface-soft)] text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--bd-muted)]">
                  <th className="px-4 py-2.5">Tool / Person</th>
                  <th className="px-4 py-2.5">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--bd-border)]">
                {TOOLS_MATRIX.map((row) => (
                  <tr key={row.tool} className="hover:bg-[var(--bd-surface-soft)]">
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-[var(--bd-ink)]">{row.tool}</td>
                    <td className="px-4 py-3 text-[var(--bd-muted)]">{row.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
