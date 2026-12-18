import { Download } from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { Btn, Card, SectionHeader, StatusBadge } from "../components/Ui";

const STAGE_LABELS: Record<string, string> = {
  step1_topics: "01. Topic Validation",
  step2_script: "02. Script & Copywriting",
  step3_voiceover: "03. MiniMax Voice-Over",
  step4_audioMerge: "04. Audio Merge & Timing",
  step5_avatar: "05. Google Flow Avatar",
  step6_storyboard: "06. Storyboard (RDV2Board)",
  step7_render: "07. Assembly & Render",
  step8_review: "08. Final Review",
};

const ADHOC_ITEMS = [
  "Word timing: jeda & suku kata diukur manual, lalu angka diketik ke timing.ts.",
  "voiceover-v2.mp3: dirakit memakai perintah ffmpeg ad-hoc yang tidak tersimpan di repo.",
  "Clip offsets & framing: offset cross-correlation & skala kepala (1/1.19, −124, −426) dari kode sekali pakai yang tidak tersimpan.",
  "Original green-screen MP4s: tidak berada di git (hilang di _inbox/); re-keying butuh upload ulang file mentah.",
];

export function MetricsPage() {
  const { activeProject, saveProject, notify } = useStudio();
  if (!activeProject) return null;

  const entries = Object.entries(activeProject.metrics.byStage);
  const totalHandsOn = entries.reduce((a, [, s]) => a + s.handsOnMin, 0);
  const totalWait = entries.reduce((a, [, s]) => a + s.waitMin, 0);
  const totalAttempts = entries.reduce((a, [, s]) => a + s.attempts, 0);
  const totalFailed = entries.reduce((a, [, s]) => a + s.failedAttempts, 0);
  const totalCredits = Object.values(activeProject.metrics.creditsByTool).reduce((a, b) => a + b, 0);
  const maxStageMin = Math.max(30, ...entries.map(([, s]) => s.handsOnMin + s.waitMin));

  async function updateStage(key: string, field: "handsOnMin" | "waitMin" | "attempts" | "failedAttempts" | "credits", value: number) {
    const prev = activeProject!.metrics.byStage[key];
    await saveProject({
      ...activeProject!,
      metrics: {
        ...activeProject!.metrics,
        byStage: {
          ...activeProject!.metrics.byStage,
          [key]: { ...prev, [field]: Math.max(0, value) },
        },
      },
    });
  }

  function exportReport() {
    const report = [
      `# Phase 1 Handover Report — ${activeProject!.contentId}`,
      "",
      `- End-to-end time: ${((totalHandsOn + totalWait) / 60).toFixed(2)} hrs (Hands-on: ${totalHandsOn}m | Wait: ${totalWait}m)`,
      `- Total credits: ${totalCredits}`,
      `- Regeneration rate: ${totalAttempts ? ((totalFailed / totalAttempts) * 100).toFixed(1) : 0}% (${totalFailed}/${totalAttempts})`,
      `- Actual duration: ${activeProject!.actualDurationSec}s / 90.0s`,
      "",
      "## Stage Breakdown",
      ...entries.map(([k, s]) => `- ${STAGE_LABELS[k] || k}: ${s.handsOnMin}m active, ${s.waitMin}m wait, ${s.attempts} attempts (${s.failedAttempts} retry), ${s.credits} credits`),
      "",
      "## Bottlenecks",
      ...activeProject!.bottlenecks.map((b) => `- [${b.severity.toUpperCase()}] ${b.stage}: ${b.description}`),
    ].join("\n");
    const blob = new Blob([report], { type: "text/markdown" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${activeProject!.slug}-phase1-report.md`;
    a.click();
    notify("Laporan baseline Phase 1 berhasil diunduh.");
  }

  return (
    <div>
      <SectionHeader
        num="M"
        eyebrow="Phase 1 Baseline & Success Measures (PDF pp. 10–11, 20)"
        title="Metrics, Bottlenecks & Ad-Hoc Gaps"
        subtitle="Catat waktu aktif operator terpisah dari waktu tunggu render/generasi, total kredit per tool, regeneration rate, dan 4 item yang masih memerlukan kerja manusia / ad-hoc."
        right={
          <Btn variant="sand" onClick={exportReport}>
            <Download className="h-3.5 w-3.5" /> Export Handover MD
          </Btn>
        }
      />

      {/* Hands-on vs Wait Bar Chart */}
      <Card
        className="mb-6"
        title="Stage Time Breakdown (Active Operator vs Waiting Time)"
        meta={`Total: ${totalHandsOn}m hands-on + ${totalWait}m wait = ${((totalHandsOn + totalWait) / 60).toFixed(2)}h vs ${activeProject.metrics.baselineHours}h baseline`}
      >
        <div className="space-y-3 p-5">
          {entries.map(([key, s]) => {
            const wActive = (s.handsOnMin / maxStageMin) * 100;
            const wWait = (s.waitMin / maxStageMin) * 100;
            return (
              <div key={key} className="grid items-center gap-3 sm:grid-cols-[200px_1fr_110px]">
                <span className="text-[12px] font-medium text-[#41484f]">{STAGE_LABELS[key] || key}</span>
                <div className="flex h-5 w-full overflow-hidden bg-[#f4f1eb]">
                  <div className="h-full bg-[#41484f]" style={{ width: `${wActive}%` }} title={`Hands-on: ${s.handsOnMin}m`} />
                  <div className="h-full bg-[#cbb18d]" style={{ width: `${wWait}%` }} title={`Wait: ${s.waitMin}m`} />
                </div>
                <span className="text-right font-mono-num text-[11px] text-[#6c7278]">
                  {s.handsOnMin}m / {s.waitMin}m
                </span>
              </div>
            );
          })}
          <div className="flex gap-5 pt-2 text-[11px] text-[#6c7278]">
            <span className="flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 bg-[#41484f]" /> Hands-on operator min</span>
            <span className="flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 bg-[#cbb18d]" /> Generation / render wait min</span>
          </div>
        </div>
      </Card>

      {/* Editable Metrics Table */}
      <Card className="mb-6" title="Editable Stage Telemetry (Saved to manifest.json)">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12px]">
            <thead>
              <tr className="border-b border-[#e4e1da] bg-[#fbfaf8] text-[10px] uppercase tracking-[0.11em] text-[#808285]">
                <th className="px-4 py-2.5 font-medium">Stage</th>
                <th className="px-4 py-2.5 font-medium">Hands-On (m)</th>
                <th className="px-4 py-2.5 font-medium">Wait (m)</th>
                <th className="px-4 py-2.5 font-medium">Attempts</th>
                <th className="px-4 py-2.5 font-medium">Failed / Retries</th>
                <th className="px-4 py-2.5 font-medium">Credits</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efece6]">
              {entries.map(([key, s]) => (
                <tr key={key}>
                  <td className="px-4 py-2.5 font-medium text-[#41484f]">{STAGE_LABELS[key] || key}</td>
                  {(["handsOnMin", "waitMin", "attempts", "failedAttempts", "credits"] as const).map((field) => (
                    <td key={field} className="px-4 py-2">
                      <input
                        type="number"
                        min={0}
                        value={s[field]}
                        onChange={(e) => updateStage(key, field, Number(e.target.value))}
                        className="w-20 border border-[#e4e1da] px-2 py-1 font-mono-num text-[11.5px] outline-none focus:border-[#cbb18d]"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Bottlenecks & PDF p.20 Ad-Hoc Gaps */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Recorded Bottlenecks" meta="Prioritas risiko rendah / dampak tinggi untuk iterasi folder Improvement.">
          <div className="divide-y divide-[#efece6]">
            {activeProject.bottlenecks.map((b, i) => (
              <div key={i} className="flex items-start justify-between gap-3 px-5 py-3.5">
                <div>
                  <p className="text-[12.5px] font-medium text-[#41484f]">
                    {b.stage}
                    {b.adHocRef && (
                      <span className="ml-2 border border-[#cbb18d] bg-[#faf6ef] px-1.5 py-0 font-mono-num text-[9.5px] text-[#7c6139]">
                        AD-HOC
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-[12px] font-light text-[#5c636a]">{b.description}</p>
                </div>
                <StatusBadge status={b.severity} />
              </div>
            ))}
          </div>
        </Card>

        <Card title="What Still Needs Human / Ad-Hoc Work (PDF p. 20)" meta="4 gap yang tidak dapat direproduksi otomatis hanya dari repo Robot Dock v2 asli.">
          <ol className="space-y-3 p-5 text-[12.5px] font-light text-[#2e343a]">
            {ADHOC_ITEMS.map((item, i) => (
              <li key={i} className="flex items-start gap-3 border-l-2 border-[#cbb18d] bg-[#fbfaf8] px-3.5 py-2.5">
                <span className="font-mono-num text-[11px] font-semibold text-[#a68960]">0{i + 1}</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  );
}
