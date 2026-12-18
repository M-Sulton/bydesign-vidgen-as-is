import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { GATE_META } from "../lib/api";
import { Btn, Card, SectionHeader, StatusBadge } from "../components/Ui";
import { WorkflowDiagram } from "../components/WorkflowDiagram";

const TOOLS_MATRIX = [
  { tool: "Sean's playbook", role: "Source of content topics" },
  { tool: "Claude", role: "Topic research, credibility checks, script drafting, audio assembly and timestamps" },
  { tool: "ChatGPT (GPT)", role: "Alternative scriptwriting tool; currently perceived as more natural, but requires testing" },
  { tool: "MiniMax", role: "Voice-over generation using Sean's voice" },
  { tool: "Google Flow (Omni)", role: "Generate Sean's talking-avatar clips from a reference image" },
  { tool: "Claude Code", role: "Storyboarding, visual production, animation, transitions, compositing, subtitles and final rendering" },
  { tool: "Human reviewer", role: "Editorial decisions, approvals, creative direction and quality control" },
  { tool: "AI Engineer", role: "Reproduce the workflow, investigate improvements and design the hybrid automation system" },
];

export function DashboardPage() {
  const { activeProject } = useStudio();
  if (!activeProject) {
    return (
      <div className="border border-[#e4e1da] bg-[#fbfaf8] p-8 text-[13px] text-[#60656a]">
        Belum ada konten aktif. Klik <strong>New</strong> di sidebar untuk membuat folder konten pertama.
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
    <div>
      <SectionHeader
        num="00"
        eyebrow={`Content Piece · ${activeProject.contentId}`}
        title={activeProject.title}
        subtitle={`Audiens: ${activeProject.audience} · Bahasa: ${activeProject.language} · Baseline: ~1 konten / dedicated working day.`}
        right={
          <>
            <Link to="/approvals">
              <Btn variant="sand">
                Approval Hub ({pendingGates}) <ArrowRight className="h-3.5 w-3.5" />
              </Btn>
            </Link>
            <Link to="/docs">
              <Btn variant="ghost">How to Reproduce</Btn>
            </Link>
          </>
        }
      />

      {/* Crisp Architectural KPI Strip */}
      <div className="mb-7 grid grid-cols-2 gap-px border border-[#e4e1da] bg-[#e4e1da] md:grid-cols-3 lg:grid-cols-5">
        <div className="bg-white p-5">
          <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-[#808285]">Approval Gates</p>
          <p className="mt-2 font-display text-3xl font-normal text-[#41484f] tabular-nums">
            {approvedGates}<span className="text-lg text-[#a0a4a8]"> / 6</span>
          </p>
          <p className="mt-1 text-[11.5px] font-light text-[#808285]">{pendingGates} menunggu keputusan</p>
        </div>

        <div className="bg-white p-5">
          <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-[#808285]">Duration vs 90s Max</p>
          <p className="mt-2 font-display text-3xl font-normal text-[#41484f] tabular-nums">
            {activeProject.actualDurationSec ? activeProject.actualDurationSec.toFixed(1) : "0.0"}
            <span className="text-lg text-[#a0a4a8]">s</span>
          </p>
          <div className="mt-2 h-1.5 w-full bg-[#efeae1]">
            <div
              className="h-full transition-all"
              style={{
                width: `${durationPct}%`,
                backgroundColor: activeProject.actualDurationSec > 90 ? "#a94438" : "#cbb18d",
              }}
            />
          </div>
        </div>

        <div className="bg-white p-5">
          <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-[#808285]">Operator / Wait Time</p>
          <p className="mt-2 font-display text-3xl font-normal text-[#41484f] tabular-nums">
            {((handsOnMin + waitMin) / 60).toFixed(1)}<span className="text-lg text-[#a0a4a8]">h</span>
          </p>
          <p className="mt-1 font-mono-num text-[10.5px] text-[#808285]">
            {handsOnMin}m active · {waitMin}m wait
          </p>
        </div>

        <div className="bg-white p-5">
          <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-[#808285]">Credit Usage</p>
          <p className="mt-2 font-display text-3xl font-normal text-[#41484f] tabular-nums">
            {totalCredits}
          </p>
          <p className="mt-1 text-[11.5px] font-light text-[#808285]">
            MiniMax {activeProject.metrics.creditsByTool["MiniMax"] || 0} · Flow{" "}
            {activeProject.metrics.creditsByTool["Google Flow (Omni)"] || 0}
          </p>
        </div>

        <div className="col-span-2 bg-white p-5 md:col-span-1">
          <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-[#808285]">Regeneration Rate</p>
          <p className="mt-2 font-display text-3xl font-normal text-[#41484f] tabular-nums">
            {regenRate}<span className="text-lg text-[#a0a4a8]">%</span>
          </p>
          <p className="mt-1 font-mono-num text-[10.5px] text-[#808285]">
            {failedAttempts} retry / {totalAttempts} attempts
          </p>
        </div>
      </div>

      {/* Exact Section 2 Workflow Diagram */}
      <Card
        className="mb-7"
        title="AS-IS Workflow at a Glance (PDF Section 2 · Nodes A–P)"
        meta="Klik node mana pun untuk membuka workspace tahap terkait atau Approval Gate."
      >
        <WorkflowDiagram project={activeProject} />
      </Card>

      {/* Two Column: Gate Status + Tools & Responsibilities */}
      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <Card
          title="Human Approval Gates"
          meta="Selama initial testing, setiap gate wajib disetujui sebelum langkah downstream berjalan."
          right={
            <Link to="/approvals" className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#a68960] hover:text-[#41484f]">
              Kelola Semua →
            </Link>
          }
        >
          <div className="divide-y divide-[#efece6]">
            {gateList.map((g) => (
              <div key={g.key} className="flex items-start justify-between gap-4 px-5 py-3.5 hover:bg-[#fbfaf8]">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center border border-[#d8d4cc] bg-[#f7f5f1] font-mono-num text-[11px] font-medium text-[#41484f]">
                    {g.code}
                  </span>
                  <div>
                    <Link to={g.route} className="text-[13.5px] font-medium text-[#1a1d20] hover:text-[#a68960]">
                      Step {g.step} — {g.title}
                    </Link>
                    <p className="mt-0.5 text-[12px] font-light text-[#6c7278]">
                      {g.data.notes || g.rule}
                    </p>
                    {g.data.reviewer && (
                      <p className="mt-1 font-mono-num text-[10px] text-[#808285]">
                        Reviewer: {g.data.reviewer} · Rev #{g.data.revisionRounds} · {g.data.reviewMinutes} min
                      </p>
                    )}
                  </div>
                </div>
                <StatusBadge status={g.data.status} />
              </div>
            ))}
          </div>
        </Card>

        <Card
          title="Tools & Responsibilities (PDF Section 3)"
          meta="Peran aktual tiap orang dan tool dalam workflow AS-IS saat ini."
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#e4e1da] bg-[#fbfaf8] text-[10px] uppercase tracking-[0.12em] text-[#808285]">
                  <th className="px-4 py-2.5 font-medium">Tool / Person</th>
                  <th className="px-4 py-2.5 font-medium">Role in Current Workflow</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efece6]">
                {TOOLS_MATRIX.map((row) => (
                  <tr key={row.tool} className="hover:bg-[#fbfaf8]">
                    <td className="whitespace-nowrap px-4 py-2.5 font-medium text-[#41484f]">{row.tool}</td>
                    <td className="px-4 py-2.5 font-light text-[#4e545a]">{row.role}</td>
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
