import { useState } from "react";
import { Check, Download, Plus, Trash2, Upload } from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { api } from "../lib/api";
import type { StoryboardScene } from "../types";
import { Btn, Card, GateBanner, SectionHeader } from "../components/Ui";

export function StoryboardPage() {
  const { activeProject, saveProject, decideGate, notify } = useStudio();
  const [newPanel, setNewPanel] = useState<Partial<StoryboardScene>>({
    timeRange: "00:54.00–00:57.00",
    narration: "",
    visualDirection: "",
    assetSource: "Remotion Code / SVG",
    seanOnScreen: false,
    transition: "blurFade (10f)",
  });

  if (!activeProject) return null;

  const avatarApproved = activeProject.gates.K_avatar.status === "approved";
  const scenes = activeProject.storyboard.scenes || [];

  async function updateScene(panel: number, patch: Partial<StoryboardScene>) {
    await saveProject({
      ...activeProject!,
      storyboard: {
        ...activeProject!.storyboard,
        scenes: scenes.map((sc) => (sc.panel === panel ? { ...sc, ...patch } : sc)),
      },
    });
  }

  async function addScene() {
    if (!newPanel.narration?.trim() && !newPanel.visualDirection?.trim()) return;
    const nextNum = scenes.reduce((m, s) => Math.max(m, s.panel), 0) + 1;
    const scene: StoryboardScene = {
      panel: nextNum,
      timeRange: newPanel.timeRange || "00:00.00–00:04.00",
      startSec: scenes[scenes.length - 1]?.endSec || 0,
      endSec: (scenes[scenes.length - 1]?.endSec || 0) + 4,
      narration: newPanel.narration || "",
      visualDirection: newPanel.visualDirection || "",
      assetSource: newPanel.assetSource || "Remotion Code / SVG",
      seanOnScreen: Boolean(newPanel.seanOnScreen),
      transition: newPanel.transition || "blurFade (10f)",
    };
    await saveProject({
      ...activeProject!,
      storyboard: { ...activeProject!.storyboard, scenes: [...scenes, scene] },
    });
    setNewPanel({ ...newPanel, narration: "", visualDirection: "" });
    notify(`Panel ${nextNum} ditambahkan.`);
  }

  async function removeScene(panel: number) {
    await saveProject({
      ...activeProject!,
      storyboard: { ...activeProject!.storyboard, scenes: scenes.filter((s) => s.panel !== panel) },
    });
  }

  async function uploadMedia(category: "original_footage" | "ai_visual", file: File) {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("category", category);
    const res = await api<{ project: typeof activeProject }>(`/api/projects/${encodeURIComponent(activeProject!.contentId)}/upload`, {
      method: "POST",
      body: fd,
    });
    if (res.project) await saveProject(res.project);
    notify(`Aset ${file.name} tersimpan ke 05_assets/.`);
  }

  function exportMarkdown() {
    const lines = [
      `# Storyboard — ${activeProject!.contentId} (v${activeProject!.storyboard.version})`,
      "",
      "| # | Time range | Narration | Visual direction | Asset source | Sean on screen? | Animation/transition |",
      "| :- | :--- | :--- | :--- | :--- | :--- | :--- |",
      ...scenes.map(
        (s) => `| ${s.panel} | ${s.timeRange} | ${s.narration} | ${s.visualDirection} | ${s.assetSource} | ${s.seanOnScreen ? "Yes" : "No"} | ${s.transition} |`
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/markdown" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "storyboard.md";
    a.click();
  }

  return (
    <div>
      <SectionHeader
        num="06"
        eyebrow="Step 6 · Claude Code Storyboard (RDV2Board) & Gate M"
        title="Visual Storyboard & Asset Priority"
        subtitle="Format 6 kolom persis dari PDF hal. 6. Tentukan prioritas original footage vs visual AI vs komponen Remotion/SVG, dan setujui storyboard sebelum mulai render penuh."
        right={
          <>
            <Btn variant="ghost" onClick={exportMarkdown}>
              <Download className="h-3.5 w-3.5" /> Export MD
            </Btn>
            <Btn
              variant="ok"
              onClick={() =>
                decideGate("M_storyboard", { status: "approved", notes: `${scenes.length} panels approved before rendering.` }).then(() =>
                  notify("Gate M (Storyboard) disetujui!")
                )
              }
            >
              <Check className="h-3.5 w-3.5" /> Approve Gate M
            </Btn>
          </>
        }
      />

      <GateBanner
        gateCode="K"
        title="Avatar Quality Approval"
        unlocked={avatarApproved}
        message="Pastikan klip avatar Sean di Step 5 lolos cek identitas & aksesori sebelum finalisasi storyboard."
        onOverride={() => decideGate("K_avatar", { status: "approved", manualOverride: true, notes: "Manual override from Storyboard." })}
      />

      {/* Visual Reference Preview — Built-In Robot Dock + Feathered Blur Box Overlay */}
      <div className="mb-6 grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        <div className="bd-card overflow-hidden">
          <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#121417]">
            <img
              src="/assets/storyboard-dock.jpg"
              alt="Robot vacuum dock showroom reference"
              className="h-full w-full object-cover"
            />
            {/* Illustrative feathered brand-blur guide matching prep-footage.py BLUR dict */}
            <div
              className="pointer-events-none absolute border border-dashed border-[#cbb18d] bg-black/25 backdrop-blur-md"
              style={{ left: "34%", top: "42%", width: "24%", height: "14%" }}
            >
              <span className="absolute -top-5 left-0 rounded bg-[#141618]/85 px-1.5 py-0.5 font-mono-num text-[9px] uppercase text-[#cbb18d]">
                blur box · photo-02
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between px-5 py-3 text-[12px]">
            <span className="font-medium text-[var(--bd-ink)]">Sample Showroom Slot: <code className="font-mono-num text-[11px] text-[var(--bd-bronze)]">photo-02</code></span>
            <span className="font-mono-num text-[10.5px] text-[var(--bd-muted)]">prep-footage.py · feathered Gaussian</span>
          </div>
        </div>
        <Card title="Visual Component Palette (RDV2)" meta="Komponen Remotion/SVG yang dipakai ulang di seluruh 12 panel storyboard.">
          <div className="grid grid-cols-2 gap-2.5 p-5 text-[12px]">
            {[
              { name: "KineticText", note: "Word-by-word headline" },
              { name: "DrawPath / Sketchy", note: "SVG wobble line draw" },
              { name: "Diagrams.tsx", note: "Clearance, airflow & piping" },
              { name: "PhotoCard", note: "Photo-to-sketch wipe" },
              { name: "Robot.tsx", note: "Keyframe path + dust" },
              { name: "DotField + Grain", note: "Breathing dark canvas" },
            ].map((c) => (
              <div key={c.name} className="rounded-lg border border-[var(--bd-border)] bg-[var(--bd-surface-soft)] p-3">
                <p className="font-mono-num text-[11px] font-semibold text-[var(--bd-bronze)]">{c.name}</p>
                <p className="mt-0.5 text-[11px] text-[var(--bd-muted)]">{c.note}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* 6-Column Storyboard Table */}
      <Card
        className="mb-6"
        title={`Storyboard Table — ${activeProject.storyboard.compositionId} (${scenes.length} Panels)`}
        meta="Time range | Narration | Visual direction | Asset source | Sean on screen? | Animation/transition"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12px]">
            <thead>
              <tr className="border-b border-[#e4e1da] bg-[#fbfaf8] text-[10px] uppercase tracking-[0.11em] text-[#808285]">
                <th className="px-3 py-2.5 font-medium">#</th>
                <th className="px-3 py-2.5 font-medium">Time Range</th>
                <th className="px-3 py-2.5 font-medium">Narration</th>
                <th className="px-3 py-2.5 font-medium">Visual Direction</th>
                <th className="px-3 py-2.5 font-medium">Asset Source</th>
                <th className="px-3 py-2.5 font-medium">Sean?</th>
                <th className="px-3 py-2.5 font-medium">Animation / Transition</th>
                <th className="px-3 py-2.5 font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efece6]">
              {scenes.map((sc) => (
                <tr key={sc.panel} className="align-top hover:bg-[#fbfaf8]">
                  <td className="px-3 py-2.5 font-mono-num font-medium text-[#a68960]">
                    {String(sc.panel).padStart(2, "0")}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 font-mono-num text-[11px] text-[#41484f]">
                    {sc.timeRange}
                  </td>
                  <td className="min-w-[200px] px-3 py-2.5 font-light text-[#1f2428]">{sc.narration}</td>
                  <td className="min-w-[240px] px-3 py-2.5">
                    <textarea
                      rows={2}
                      value={sc.visualDirection}
                      onChange={(e) => updateScene(sc.panel, { visualDirection: e.target.value })}
                      className="w-full border border-transparent bg-transparent p-1 text-[12px] font-light text-[#363c42] outline-none focus:border-[#cbb18d] focus:bg-white"
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <select
                      value={sc.assetSource}
                      onChange={(e) => updateScene(sc.panel, { assetSource: e.target.value as StoryboardScene["assetSource"] })}
                      className="border border-[#e4e1da] bg-white px-2 py-1 text-[11px] text-[#41484f]"
                    >
                      <option>Original Footage</option>
                      <option>AI Visual</option>
                      <option>Remotion Code / SVG</option>
                    </select>
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <input
                      type="checkbox"
                      checked={sc.seanOnScreen}
                      onChange={(e) => updateScene(sc.panel, { seanOnScreen: e.target.checked })}
                      className="mt-1 accent-[#41484f]"
                    />
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 font-mono-num text-[10.5px] text-[#6c7278]">
                    {sc.transition}
                  </td>
                  <td className="px-2 py-2.5">
                    <button onClick={() => removeScene(sc.panel)} className="cursor-pointer text-[#a0a4a8] hover:text-[#a94438]" title="Delete panel">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Quick Add Panel Row */}
        <div className="grid gap-2 border-t border-[#e4e1da] bg-[#fbfaf8] p-4 md:grid-cols-[150px_1fr_1fr_160px_auto]">
          <input
            value={newPanel.timeRange || ""}
            onChange={(e) => setNewPanel((p) => ({ ...p, timeRange: e.target.value }))}
            placeholder="00:54.00–00:58.00"
            className="border border-[#d8d4cc] bg-white px-2.5 py-1.5 font-mono-num text-[11.5px]"
          />
          <input
            value={newPanel.narration || ""}
            onChange={(e) => setNewPanel((p) => ({ ...p, narration: e.target.value }))}
            placeholder="Narration line..."
            className="border border-[#d8d4cc] bg-white px-2.5 py-1.5 text-[12px]"
          />
          <input
            value={newPanel.visualDirection || ""}
            onChange={(e) => setNewPanel((p) => ({ ...p, visualDirection: e.target.value }))}
            placeholder="Visual direction..."
            className="border border-[#d8d4cc] bg-white px-2.5 py-1.5 text-[12px]"
          />
          <select
            value={newPanel.assetSource}
            onChange={(e) => setNewPanel((p) => ({ ...p, assetSource: e.target.value as StoryboardScene["assetSource"] }))}
            className="border border-[#d8d4cc] bg-white px-2 py-1.5 text-[11.5px]"
          >
            <option>Original Footage</option>
            <option>AI Visual</option>
            <option>Remotion Code / SVG</option>
          </select>
          <Btn variant="primary" size="sm" onClick={addScene}>
            <Plus className="h-3.5 w-3.5" /> Add
          </Btn>
        </div>
      </Card>

      {/* Assets & Brand Blur Boxes (prep-footage.py reference) */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card
          title="Original Footage & Blur Boxes (05_assets/original-footage/)"
          meta="Koordinat blur box untuk menyamarkan merek/kode produk pada foto showroom (scripts/prep-footage.py)."
          right={
            <label className="inline-flex cursor-pointer items-center gap-1 border border-[#d8d4cc] bg-white px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.08em] text-[#41484f] hover:border-[#cbb18d]">
              <Upload className="h-3 w-3" /> Upload
              <input
                type="file"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadMedia("original_footage", f);
                }}
              />
            </label>
          }
        >
          <div className="divide-y divide-[#efece6]">
            {activeProject.assets.originalFootage.map((a) => (
              <div key={a.slot} className="flex items-center justify-between gap-3 px-5 py-3 text-[12px]">
                <div>
                  <span className="font-mono-num text-[11px] font-medium text-[#41484f]">{a.slot}</span>
                  <span className="ml-2 text-[#60656a]">{a.filename}</span>
                  <div className="mt-0.5 font-mono-num text-[10px] text-[#808285]">
                    {a.blurBoxes.length} feathered blur box · sketch --paper: {a.sketchPaper ? "ON" : "OFF"}
                  </div>
                </div>
                <span className={`border px-2 py-0.5 font-mono-num text-[10px] uppercase ${a.uploaded ? "border-[#4d8a60]/40 text-[#2e6340]" : "border-[#d8d4cc] text-[#808285]"}`}>
                  {a.uploaded ? "Disk OK" : "Slot Plan"}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card
          title="AI Visual Assets (05_assets/ai-visuals/)"
          meta="Dipakai hanya bila footage asli tidak tersedia atau membutuhkan diagram tambahan."
          right={
            <label className="inline-flex cursor-pointer items-center gap-1 border border-[#d8d4cc] bg-white px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.08em] text-[#41484f] hover:border-[#cbb18d]">
              <Upload className="h-3 w-3" /> Upload
              <input
                type="file"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadMedia("ai_visual", f);
                }}
              />
            </label>
          }
        >
          <div className="divide-y divide-[#efece6]">
            {activeProject.assets.aiVisuals.map((a) => (
              <div key={a.slot} className="flex items-center justify-between gap-3 px-5 py-3 text-[12px]">
                <div>
                  <span className="font-mono-num text-[11px] font-medium text-[#41484f]">{a.slot}</span>
                  <span className="ml-2 text-[#60656a]">{a.filename}</span>
                  <p className="mt-0.5 text-[11px] font-light text-[#808285]">{a.notes}</p>
                </div>
                <span className={`border px-2 py-0.5 font-mono-num text-[10px] uppercase ${a.uploaded ? "border-[#4d8a60]/40 text-[#2e6340]" : "border-[#d8d4cc] text-[#808285]"}`}>
                  {a.uploaded ? "Disk OK" : "Slot Plan"}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
