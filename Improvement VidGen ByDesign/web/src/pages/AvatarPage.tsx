import { useMemo, useState } from "react";
import { Check, Copy, Save, Upload } from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { api, fileUrl } from "../lib/api";
import { buildAppendixAPrompt } from "../lib/media";
import { Btn, Card, GateBanner, SectionHeader, StatusBadge } from "../components/Ui";

export function AvatarPage() {
  const { activeProject, saveProject, decideGate, notify } = useStudio();
  const [selectedClipId, setSelectedClipId] = useState<string>("sean-closing");

  const project = activeProject;
  const clips = project?.avatar.clips || [];
  const selectedClip = clips.find((c) => c.id === selectedClipId) || clips[0] || null;

  const promptText = useMemo(() => {
    if (!project || !selectedClip) return "";
    const matching = project.voiceover.sentences.filter(
      (s) => s.end > selectedClip.masterStart && s.start < selectedClip.masterEnd
    );
    const lines = matching.length
      ? matching.map((s) => ({
          start: Math.max(0, s.start - selectedClip.masterStart),
          end: Math.min(selectedClip.durationSec, s.end - selectedClip.masterStart),
          text: s.text,
        }))
      : [
          { start: 0.25, end: 1.05, text: "So if you're getting one," },
          { start: 1.35, end: 2.5, text: "decide on the model early," },
          { start: 2.8, end: 4.3, text: "so your ID can plan everything around it." },
          { start: 4.7, end: 6.55, text: "Save this and follow for more reno insights." },
        ];
    return buildAppendixAPrompt({
      clipLabel: selectedClip.id,
      durationSec: selectedClip.durationSec,
      lines,
      closingSmile: selectedClip.slot === "closing",
      expressionEnd: selectedClip.expression,
    });
  }, [project, selectedClip]);

  if (!project) return null;

  const audioApproved = project.gates.I_audio.status === "approved";
  const qualityChecks = project.gates.K_avatar.qualityChecks || {
    identity: false,
    smartwatchLeft: false,
    yellowBraceletRight: false,
    handsAndMic: false,
    framing: false,
    lipSync: false,
  };

  async function uploadAsset(category: "avatar_ref" | "avatar_clip", file: File, slot?: string) {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("category", category);
    if (slot) fd.append("slot", slot);
    const res = await api<{ project: typeof project }>(`/api/projects/${encodeURIComponent(project!.contentId)}/upload`, {
      method: "POST",
      body: fd,
    });
    if (res.project) await saveProject(res.project);
    notify(`File ${file.name} tersimpan ke 04_avatar/.`);
  }

  async function savePromptToDisk() {
    if (!selectedClip) return;
    await api(`/api/projects/${encodeURIComponent(project!.contentId)}/avatar/prompts`, {
      method: "POST",
      body: JSON.stringify({ clipId: selectedClip.id, prompt: promptText }),
    });
    notify(`Prompt disimpan ke 04_avatar/prompts/${selectedClip.id}.txt`);
  }

  const refDur = Math.max(60, project.voiceover.masterDurationSec || 60);
  const est7 = Math.ceil(refDur / 7);
  const est15 = Math.ceil(refDur / 15);

  return (
    <div>
      <SectionHeader
        num="05"
        eyebrow="Step 5 · Google Flow (Omni) & Gate K"
        title="Sean Talking-Avatar Studio & Appendix A"
        subtitle="Gunakan foto referensi Sean yang sama untuk seluruh klip. Hook & Closing wajib menampilkan Sean; Middle opsional. Seluruh constraint identitas, smartwatch kiri, gelang kuning kanan, dan tangan terkunci verbatim dari Appendix A."
        right={
          <div className="flex border border-[#d8d4cc] bg-white">
            {(["7s", "15s"] as const).map((m) => (
              <button
                key={m}
                onClick={() =>
                  saveProject({
                    ...project,
                    avatar: { ...project.avatar, mode: m },
                  })
                }
                className={`cursor-pointer px-3 py-1.5 font-mono-num text-[11px] uppercase ${
                  project.avatar.mode === m
                    ? "bg-[#41484f] text-[#cbb18d]"
                    : "text-[#60656a] hover:bg-[#fbfaf8]"
                }`}
              >
                {m === "7s" ? "7s AS-IS" : "15s Experiment"}
              </button>
            ))}
          </div>
        }
      />

      <GateBanner
        gateCode="I"
        title="Audio & Timing Approval"
        unlocked={audioApproved}
        message="Jangan menghabiskan kredit Google Flow sebelum master audio & timestamp Step 4 disetujui."
        onOverride={() => decideGate("I_audio", { status: "approved", manualOverride: true, notes: "Manual override from Avatar studio." })}
      />

      {/* Verbatim Appendix A Identity Lock Strip */}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { tag: "LOCK 01", title: "Black Smartwatch", desc: "LEFT wrist only — zero duplicate" },
          { tag: "LOCK 02", title: "Thin Yellow Bracelet", desc: "RIGHT wrist only — stays slim" },
          { tag: "LOCK 03", title: "Microphone Held", desc: "LEFT hand frozen in position" },
          { tag: "LOCK 04", title: "Right Hand Empty", desc: "No extra objects · 9:16 fixed" },
        ].map((item) => (
          <div key={item.tag} className="bd-card px-4 py-3.5">
            <span className="font-mono-num text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[var(--bd-bronze)]">
              {item.tag}
            </span>
            <p className="mt-1 text-[13px] font-semibold text-[var(--bd-ink)]">{item.title}</p>
            <p className="text-[11.5px] text-[var(--bd-muted)]">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Top Grid: Reference Photo + 7s vs 15s Estimator + Green Screen Spec */}
      <div className="mb-6 grid gap-5 lg:grid-cols-3">
        <Card title="Sean Reference Photo (Locked)" meta="04_avatar/reference/">
          <div className="p-5">
            {project.avatar.referenceFile ? (
              <img
                src={fileUrl(project.contentId, project.avatar.referenceFile)}
                alt="Sean Reference"
                className="mb-3 h-44 w-full border border-[#e4e1da] object-cover object-top"
              />
            ) : (
              <div className="mb-3 flex h-44 items-center justify-center border border-dashed border-[#d8d4cc] bg-[#fbfaf8] text-center text-[12px] text-[#808285]">
                Upload 1 foto referensi Sean<br />(vertical 9:16, eye-level, mic in LEFT hand)
              </div>
            )}
            <label className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 border border-[#41484f] bg-white px-3 py-2 text-[11px] font-medium uppercase tracking-[0.1em] text-[#41484f] hover:border-[#cbb18d]">
              <Upload className="h-3.5 w-3.5" /> Upload Reference Image
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadAsset("avatar_ref", f);
                }}
              />
            </label>
          </div>
        </Card>

        <Card title="Clip Length Mode Comparison" meta="Current 7s vs Proposed 15s (unconfirmed)">
          <div className="space-y-3 p-5 text-[12.5px]">
            <div className="flex items-center justify-between border-b border-[#efece6] pb-2">
              <span className="text-[#4e545a]">Full {Math.round(refDur)}s talk @ <strong>7s</strong></span>
              <span className="font-mono-num font-medium text-[#41484f]">~{est7} clips</span>
            </div>
            <div className="flex items-center justify-between border-b border-[#efece6] pb-2">
              <span className="text-[#4e545a]">Full {Math.round(refDur)}s talk @ <strong>15s</strong></span>
              <span className="font-mono-num font-medium text-[#a68960]">~{est15} clips</span>
            </div>
            <p className="text-[11.5px] font-light leading-relaxed text-[#6c7278]">
              Saat ini aktif: <strong className="font-medium text-[#41484f]">{project.avatar.mode}</strong>.
              Mode 15 detik adalah eksperimen usulan PDF hal. 5 — pastikan model mendukung dan kualitas
              tangan/aksesori tetap konsisten.
            </p>
            <label className="flex cursor-pointer items-center gap-2 pt-1 text-[12px] text-[#3a4046]">
              <input
                type="checkbox"
                checked={project.avatar.showInMiddle}
                onChange={(e) =>
                  saveProject({ ...project, avatar: { ...project.avatar, showInMiddle: e.target.checked } })
                }
                className="accent-[#41484f]"
              />
              Show Sean in Middle (Optional)
            </label>
          </div>
        </Card>

        <Card title="Green-Screen Keying Spec (BT.709)" meta="scripts/key-green.py · PDF p.16">
          <dl className="space-y-2 p-5 font-mono-num text-[11.5px]">
            <div className="flex justify-between border-b border-[#efece6] pb-1.5">
              <dt className="text-[#808285]">Color Matrix</dt>
              <dd className="text-[#41484f]">{project.avatar.greenScreenSpec.colorMatrix}</dd>
            </div>
            <div className="flex justify-between border-b border-[#efece6] pb-1.5">
              <dt className="text-[#808285]">Green Excess Matte</dt>
              <dd className="text-[#41484f]">{project.avatar.greenScreenSpec.excessLow} – {project.avatar.greenScreenSpec.excessHigh}</dd>
            </div>
            <div className="flex justify-between border-b border-[#efece6] pb-1.5">
              <dt className="text-[#808285]">Edge Soften</dt>
              <dd className="text-[#41484f]">{project.avatar.greenScreenSpec.medianBlurPx}px median · σ={project.avatar.greenScreenSpec.gaussianSigma}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#808285]">Output Codec</dt>
              <dd className="text-[#a68960]">VP9 yuva420p CRF 14</dd>
            </div>
            <p className="pt-2 font-sans text-[11px] font-light text-[#6c7278]">
              Bukan FFmpeg chromakey bawaan (membuat warna kulit keras). Raw MP4 di <code>_inbox/</code> tidak disimpan di git.
            </p>
          </dl>
        </Card>
      </div>

      {/* Segments & Appendix A Generator */}
      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-5">
          <Card title="Avatar Segments & Clips (04_avatar/clips/)">
            <div className="divide-y divide-[#efece6]">
              {clips.map((clip) => (
                <div
                  key={clip.id}
                  onClick={() => setSelectedClipId(clip.id)}
                  className={`cursor-pointer p-4 transition-colors ${
                    selectedClip?.id === clip.id ? "border-l-2 border-[#cbb18d] bg-[#faf6ef]/70" : "hover:bg-[#fbfaf8]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono-num text-[12px] font-medium text-[#41484f]">{clip.id}</span>
                      <span className="ml-2 text-[10px] uppercase tracking-[0.1em] text-[#a68960]">
                        {clip.slot} {clip.mandatory ? "· Mandatory" : "· Optional"}
                      </span>
                    </div>
                    <StatusBadge status={clip.status} />
                  </div>
                  <p className="mt-1 font-mono-num text-[11px] text-[#6c7278]">
                    Master: {clip.masterStart.toFixed(2)}s – {clip.masterEnd.toFixed(2)}s ({clip.durationSec.toFixed(2)}s) · {clip.attempts} try · {clip.credits} cr
                  </p>
                  <p className="mt-1 text-[11.5px] font-light text-[#6c7278]">{clip.framing}</p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <label
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex cursor-pointer items-center gap-1 border border-[#d8d4cc] bg-white px-2 py-1 text-[10px] uppercase text-[#41484f] hover:border-[#cbb18d]"
                    >
                      <Upload className="h-3 w-3" /> Upload Clip
                      <input
                        type="file"
                        accept="video/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) uploadAsset("avatar_clip", f, clip.id);
                        }}
                      />
                    </label>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        saveProject({
                          ...project,
                          avatar: {
                            ...project.avatar,
                            clips: clips.map((c) => (c.id === clip.id ? { ...c, status: "approved" } : c)),
                          },
                        });
                      }}
                      className="cursor-pointer border border-[#4d8a60] px-2 py-1 text-[10px] uppercase text-[#2e6340]"
                    >
                      Mark Approved
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Gate K — Avatar Quality Checklist">
            <div className="space-y-2.5 p-5 text-[12.5px]">
              {[
                { key: "identity", label: "Face, hair & clothes identical to reference image" },
                { key: "smartwatchLeft", label: "Exactly ONE black smartwatch on LEFT wrist only" },
                { key: "yellowBraceletRight", label: "Exactly ONE thin yellow bracelet on RIGHT wrist only" },
                { key: "handsAndMic", label: "LEFT hand holds mic frozen; RIGHT hand empty" },
                { key: "framing", label: "Vertical 9:16 fixed framing, zero zoom/pan/text" },
                { key: "lipSync", label: "Mouth movement & timing match master voice-over" },
              ].map((item) => (
                <label key={item.key} className="flex cursor-pointer items-center gap-2.5 text-[#3a4046]">
                  <input
                    type="checkbox"
                    checked={Boolean(qualityChecks[item.key as keyof typeof qualityChecks])}
                    onChange={(e) =>
                      decideGate("K_avatar", {
                        status: project.gates.K_avatar.status,
                        qualityChecks: { ...qualityChecks, [item.key]: e.target.checked },
                      })
                    }
                    className="accent-[#41484f]"
                  />
                  <span className="font-light">{item.label}</span>
                </label>
              ))}
              <div className="pt-2">
                <Btn
                  variant="ok"
                  size="sm"
                  onClick={() => decideGate("K_avatar", { status: "approved", notes: "All avatar identity & timing checks verified." })}
                >
                  <Check className="h-3.5 w-3.5" /> Approve Gate K
                </Btn>
              </div>
            </div>
          </Card>
        </div>

        <Card
          title={`Appendix A Prompt — ${selectedClip?.id || "Select clip"}`}
          meta="Verbatim Google Flow template supplied by Andre (PDF pp. 11–12), auto-injected with Step 4 local timing."
          right={
            <div className="flex gap-1.5">
              <Btn
                variant="ghost"
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(promptText);
                  notify("Prompt Appendix A disalin ke clipboard.");
                }}
              >
                <Copy className="h-3 w-3" /> Copy
              </Btn>
              <Btn variant="sand" size="sm" onClick={savePromptToDisk}>
                <Save className="h-3 w-3" /> Save .txt
              </Btn>
            </div>
          }
        >
          <pre className="max-h-[640px] overflow-auto bg-[#111315] p-5 font-mono-num text-[11.5px] leading-relaxed text-[#e8e4db] whitespace-pre-wrap">
            {promptText}
          </pre>
        </Card>
      </div>
    </div>
  );
}
