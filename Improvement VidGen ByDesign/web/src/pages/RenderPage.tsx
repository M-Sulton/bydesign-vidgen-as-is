import { useEffect, useState } from "react";
import { Check, Copy, Pause, Play, Upload } from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { api, FINAL_REVIEW_ITEMS, fileUrl, fmtTs } from "../lib/api";
import { Btn, Card, GateBanner, SectionHeader, StatusBadge } from "../components/Ui";

export function RenderPage() {
  const { activeProject, saveProject, decideGate, notify } = useStudio();
  const [timeSec, setTimeSec] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [layers, setLayers] = useState({
    dotfield: true,
    visual: true,
    sean: true,
    captions: true,
    guides: true,
  });

  const maxSec = activeProject?.actualDurationSec || activeProject?.voiceover.masterDurationSec || 53.74;

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setTimeSec((t) => {
        if (t + 0.1 >= maxSec) {
          setPlaying(false);
          return 0;
        }
        return Number((t + 0.1).toFixed(2));
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [playing, maxSec]);

  if (!activeProject) return null;

  const storyboardApproved = activeProject.gates.M_storyboard.status === "approved";
  const checklist = activeProject.gates.O_final.checklist || {};
  const passedCount = FINAL_REVIEW_ITEMS.filter((it) => checklist[it.key]).length;
  const captionsEnd = activeProject.storyboard.captionsEndSec || 51.4;

  const activeScene =
    activeProject.storyboard.scenes.find((s) => timeSec >= s.startSec && timeSec < s.endSec) ||
    activeProject.storyboard.scenes[0];

  const activeSentence = activeProject.voiceover.sentences.find(
    (s) => timeSec >= s.start && timeSec <= s.end + 0.2
  );

  // Caption chunking of max 4 words matching Captions.tsx PDF p.17
  const words = activeSentence ? activeSentence.text.split(/\s+/) : [];
  const phraseProgress = activeSentence
    ? Math.max(0, Math.min(0.999, (timeSec - activeSentence.start) / Math.max(0.1, activeSentence.end - activeSentence.start)))
    : 0;
  const activeWordIdx = Math.min(words.length - 1, Math.floor(phraseProgress * Math.max(1, words.length)));
  const chunkStart = Math.floor(Math.max(0, activeWordIdx) / 4) * 4;
  const chunkWords = words.slice(chunkStart, chunkStart + 4);
  const isHook = timeSec < 5.85;

  async function toggleCheck(key: string, val: boolean) {
    await decideGate("O_final", {
      status: activeProject!.gates.O_final.status,
      checklist: { ...checklist, [key]: val },
    });
  }

  async function approveFinal() {
    if (passedCount < 10) {
      notify(`Baru ${passedCount}/10 item checklist yang lolos. Pastikan seluruh 10 poin dicek sebelum finalisasi!`, "error");
      return;
    }
    await decideGate("O_final", {
      status: "approved",
      notes: "10/10 Step 8 Final Quality Review items passed. Promoted to 07_render/final/.",
    });
    notify("Gate O Approved! Video final siap dipromosikan ke 07_render/final/.");
  }

  async function uploadRender(category: "render_draft" | "render_final", file: File) {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("category", category);
    const res = await api<{ project: typeof activeProject }>(`/api/projects/${encodeURIComponent(activeProject!.contentId)}/upload`, {
      method: "POST",
      body: fd,
    });
    if (res.project) await saveProject(res.project);
    notify(`${file.name} tersimpan ke ${category === "render_final" ? "07_render/final/" : "07_render/drafts/"}`);
  }

  const renderCmd = `npx remotion render RDV2 out/${activeProject.slug}-rev5.mp4 --codec=h264 --crf=18`;
  const stillsCmd = `COMP=RDV2 node scripts/render-stills.mjs out/stills 0,150,450,900,1400`;
  const ffprobeCmd = `ffprobe -v error -show_entries format=duration -of csv=p=0 out/${activeProject.slug}-rev5.mp4`;

  return (
    <div>
      <SectionHeader
        num="07"
        eyebrow="Steps 7 & 8 · Remotion 4 Assembly & Gate O Final Review"
        title="9:16 Stage Preview, Render & Final QC"
        subtitle="Simulasi kanvas vertikal 1080×1920 (DotField, posisi Sean bottom-right 778×1382 @ (452, 538), Captions pill di y=1446 dengan highlighter Sand #cbb18d), perintah CLI Remotion, dan 10 checkbox review verbatim."
        right={<StatusBadge status={activeProject.gates.O_final.status} label={`${passedCount}/10 Checks`} />}
      />

      <GateBanner
        gateCode="M"
        title="Storyboard Approval"
        unlocked={storyboardApproved}
        message="Jangan melakukan render video penuh sebelum storyboard Step 6 disetujui."
        onOverride={() => decideGate("M_storyboard", { status: "approved", manualOverride: true, notes: "Manual override from Render studio." })}
      />

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        {/* Interactive 9:16 Vertical Canvas Simulator */}
        <Card title="RDV2 Stage Simulator (9:16)" meta="1080×1920 · 30 fps · Scaled Preview">
          <div className="p-4">
            <div className="relative mx-auto aspect-[9/16] w-full max-w-[300px] overflow-hidden border border-[#2a2f35] bg-[#0c0e11]">
              {/* Layer 1: DotField */}
              {layers.dotfield && <div className="bd-dotfield absolute inset-0" />}

              {/* Layer 2: Scene Visual / KineticText */}
              {layers.visual && activeScene && (
                <div className="absolute inset-x-4 top-9">
                  <div className="mb-2 inline-block rounded-full border border-[#cbb18d]/45 bg-[#14171c]/85 px-2.5 py-0.5 font-mono-num text-[8.5px] uppercase tracking-[0.14em] text-[#cbb18d]">
                    Panel {String(activeScene.panel).padStart(2, "0")} · {activeScene.assetSource}
                  </div>
                  <h3
                    className="text-[19px] font-bold leading-tight text-white"
                    style={{ fontFamily: "'Inter Tight', sans-serif" }}
                  >
                    {activeScene.narration.split(" ").slice(0, 7).join(" ")}
                  </h3>
                  {activeScene.assetSource === "Original Footage" ? (
                    <div className="mt-3 overflow-hidden rounded-lg border border-[#cbb18d]/35 bg-black/40">
                      <img src="/assets/storyboard-dock.jpg" alt="Scene preview" className="h-28 w-full object-cover opacity-90" />
                    </div>
                  ) : (
                    <div className="mt-3 rounded-lg border border-[#cbb18d]/30 bg-white/5 p-2.5 text-[9.5px] font-light leading-snug text-[#cfd3d8]">
                      {activeScene.visualDirection}
                    </div>
                  )}
                </div>
              )}

              {/* Layer 3: Sean Avatar Placement (Hook Full-Frame vs Size L Bottom-Right 778x1382 @ 452,538) */}
              {layers.sean && activeScene?.seanOnScreen && (
                <div
                  className="absolute flex flex-col items-center justify-end border border-[#cbb18d]/70 bg-[#1a221d]/65 text-center transition-all duration-300"
                  style={
                    isHook
                      ? { inset: "14% 6% 0 6%" }
                      : {
                          // Scaled proportional to 1080x1920 -> x=452/1080 (41.8%), y=538/1920 (28.0%), w=778/1080 (72%), h=1382/1920 (72%)
                          left: "41.8%",
                          top: "28%",
                          width: "72%",
                          height: "72%",
                        }
                  }
                >
                  {activeProject.avatar.referenceFile ? (
                    <img
                      src={fileUrl(activeProject.contentId, activeProject.avatar.referenceFile)}
                      alt="Sean slot"
                      className="h-full w-full object-cover object-top opacity-85"
                    />
                  ) : (
                    <div className="p-2 pb-16 font-mono-num text-[8.5px] uppercase tracking-[0.12em] text-[#cbb18d]">
                      SEAN AVATAR<br />
                      {isHook ? "Hook 1/1.19 (-124, -426)" : "Size L (452, 538)"}<br />
                      <span className="text-[#889098]">MUTED · BT.709</span>
                    </div>
                  )}
                </div>
              )}

              {/* Layer 4: Captions.tsx White Pill @ y=1446 (75.3% of 1920) */}
              {layers.captions && timeSec < captionsEnd && chunkWords.length > 0 && (
                <div
                  className="absolute inset-x-3 flex justify-center"
                  style={{ top: "75.3%" }}
                >
                  <div
                    data-keep-light="true"
                    className="inline-flex flex-wrap items-center justify-center gap-x-1.5 rounded-full bg-white px-3 py-1.5 text-[13px] font-bold text-[#959aa0] shadow-sm"
                    style={{ fontFamily: "'Inter Tight', sans-serif" }}
                  >
                    {chunkWords.map((word, idx) => {
                      const absIdx = chunkStart + idx;
                      const isCurrent = absIdx === activeWordIdx;
                      const isSpoken = absIdx < activeWordIdx;
                      return (
                        <span
                          key={absIdx}
                          className="relative px-0.5"
                          style={{ color: isCurrent || isSpoken ? "#111315" : "#9ba0a6" }}
                        >
                          {isCurrent && (
                            <span className="absolute inset-x-0 bottom-0 h-[45%] bg-[#cbb18d]/80" />
                          )}
                          <span className="relative">{word}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Safe Zone Guides */}
              {layers.guides && (
                <>
                  <div className="pointer-events-none absolute inset-x-0 top-[75.3%] border-t border-dashed border-[#cbb18d]/40" />
                  <span className="pointer-events-none absolute right-1 top-[72.2%] font-mono-num text-[7.5px] text-[#cbb18d]">
                    y=1446
                  </span>
                  <span className="pointer-events-none absolute bottom-1 left-2 font-mono-num text-[8px] text-[#a5aab0]">
                    {fmtTs(timeSec)} / {fmtTs(maxSec)}
                  </span>
                </>
              )}
            </div>

            {/* Scrubber & Controls */}
            <div className="mt-4 flex items-center gap-2.5">
              <Btn variant="primary" size="sm" onClick={() => setPlaying((p) => !p)}>
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </Btn>
              <input
                type="range"
                min={0}
                max={maxSec}
                step={0.1}
                value={timeSec}
                onChange={(e) => setTimeSec(Number(e.target.value))}
                className="flex-1 accent-[#cbb18d]"
              />
              <span className="font-mono-num text-[11px] text-[#41484f]">{timeSec.toFixed(1)}s</span>
            </div>

            {/* Layer toggles */}
            <div className="mt-3 grid grid-cols-2 gap-1.5 text-[11px] text-[#4e545a]">
              {Object.entries(layers).map(([k, v]) => (
                <label key={k} className="flex cursor-pointer items-center gap-1.5 capitalize">
                  <input
                    type="checkbox"
                    checked={v}
                    onChange={(e) => setLayers((p) => ({ ...p, [k]: e.target.checked }))}
                    className="accent-[#41484f]"
                  />
                  {k}
                </label>
              ))}
            </div>
          </div>
        </Card>

        {/* Right Column: Remotion Commands + Draft/Final Renders + Step 8 Checklist */}
        <div className="space-y-6">
          <Card title="Step 7 — Remotion Render & Verification Commands (PDF p.19)">
            <div className="space-y-3 p-5">
              {[
                { label: "Full Vertical 9:16 Render", cmd: renderCmd },
                { label: "Still Frame Verification", cmd: stillsCmd },
                { label: "Post-Render Duration Check (ffprobe)", cmd: ffprobeCmd },
              ].map((row) => (
                <div key={row.label} className="border border-[#e4e1da] bg-[#111315] p-3">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-[0.12em] text-[#cbb18d]">{row.label}</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(row.cmd);
                        notify("Command disalin.");
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 font-mono-num text-[10px] text-[#bcbec0] hover:text-white"
                    >
                      <Copy className="h-3 w-3" /> Copy
                    </button>
                  </div>
                  <code className="block overflow-x-auto font-mono-num text-[11.5px] text-[#f0ece3]">
                    {row.cmd}
                  </code>
                </div>
              ))}
            </div>
          </Card>

          <Card
            title="Rendered Outputs (Separate drafts/ & final/)"
            right={
              <div className="flex gap-1.5">
                <label className="inline-flex cursor-pointer items-center gap-1 border border-[#d8d4cc] bg-white px-2.5 py-1 text-[10px] font-medium uppercase text-[#41484f] hover:border-[#cbb18d]">
                  <Upload className="h-3 w-3" /> Draft MP4
                  <input type="file" accept="video/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadRender("render_draft", e.target.files[0])} />
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1 border border-[#4d8a60] bg-[#f1f7f3] px-2.5 py-1 text-[10px] font-medium uppercase text-[#2e6340]">
                  <Upload className="h-3 w-3" /> Final MP4
                  <input type="file" accept="video/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadRender("render_final", e.target.files[0])} />
                </label>
              </div>
            }
          >
            <div className="divide-y divide-[#efece6] text-[12px]">
              {activeProject.renders.drafts.map((d, i) => (
                <div key={i} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                  <div>
                    <span className="font-mono-num font-medium text-[#41484f]">drafts/{d.filename}</span>
                    <div className="font-mono-num text-[10.5px] text-[#808285]">
                      {d.durationSec}s · {d.frames}f · {d.resolution} · {d.codec} · Clipping: {d.clippingDetected ? "YES" : "NO"}
                    </div>
                  </div>
                  <StatusBadge status="pending" label="Draft" />
                </div>
              ))}
              {activeProject.renders.final.map((f, i) => (
                <div key={i} className="flex items-center justify-between gap-2 bg-[#f1f7f3]/50 px-5 py-3">
                  <div>
                    <span className="font-mono-num font-medium text-[#2e6340]">final/{f.filename}</span>
                    <div className="font-mono-num text-[10.5px] text-[#4d8a60]">{f.durationSec}s · Approved {new Date(f.approvedAt).toLocaleDateString()}</div>
                  </div>
                  <StatusBadge status="approved" label="Final" />
                </div>
              ))}
              {!activeProject.renders.final.length && (
                <p className="px-5 py-3 text-[11.5px] italic text-[#808285]">
                  Belum ada file di <code>07_render/final/</code> — loloskan 10 checklist di bawah terlebih dahulu.
                </p>
              )}
            </div>
          </Card>

          <Card
            title={`Step 8 — Final Quality Review Checklist (${passedCount}/10)`}
            meta="10 poin verbatim dari AI_Content_Production_Workflow_Updated.pdf halaman 6–7."
            right={
              <Btn variant="ok" size="sm" onClick={approveFinal}>
                <Check className="h-3.5 w-3.5" /> Approve Gate O
              </Btn>
            }
          >
            <div className="grid gap-2.5 p-5 sm:grid-cols-2">
              {FINAL_REVIEW_ITEMS.map((item) => (
                <label
                  key={item.key}
                  className={`flex cursor-pointer items-start gap-2.5 border p-2.5 text-[12px] transition-colors ${
                    checklist[item.key]
                      ? "border-[#4d8a60]/40 bg-[#f1f7f3]/60 text-[#1d442a]"
                      : "border-[#e4e1da] bg-white text-[#3a4046] hover:border-[#cbb18d]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(checklist[item.key])}
                    onChange={(e) => toggleCheck(item.key, e.target.checked)}
                    className="mt-0.5 accent-[#4d8a60]"
                  />
                  <span className="font-light leading-snug">{item.label}</span>
                </label>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
