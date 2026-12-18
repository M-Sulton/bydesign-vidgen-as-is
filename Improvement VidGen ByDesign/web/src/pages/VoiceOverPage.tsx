import { useEffect, useRef, useState } from "react";
import {
  Check,
  Download,
  Merge,
  Mic,
  Play,
  RotateCcw,
  Square,
  Upload,
  Volume2,
} from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { api, fileUrl, fmtTs } from "../lib/api";
import { blobToMonoWav } from "../lib/media";
import type { SentenceClip } from "../types";
import { Btn, Card, GateBanner, SectionHeader, StatusBadge } from "../components/Ui";

export function VoiceOverPage() {
  const { activeProject, saveProject, decideGate, notify } = useStudio();
  const [recordingCode, setRecordingCode] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [merging, setMerging] = useState(false);
  const [gapSec, setGapSec] = useState(0.28);
  const [endingTrimSec, setEndingTrimSec] = useState(0.025);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (!activeProject) return;
    setGapSec(activeProject.voiceover.gapSec ?? 0.28);
    setEndingTrimSec(activeProject.voiceover.endingTrimSec ?? 0.025);
    setVerified(Boolean(activeProject.voiceover.timestampsVerified));
  }, [activeProject?.contentId]);

  // Clean architectural timeline waveform / segment visualization on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !activeProject) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = "#111315";
    ctx.fillRect(0, 0, w, h);

    // Subtle baseline & grid ticks
    const sentences = activeProject.voiceover.sentences || [];
    const total = Math.max(activeProject.voiceover.masterDurationSec || 60, ...sentences.map((s) => s.end || 0), 10);
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 1;
    for (let t = 0; t <= total; t += 5) {
      const x = (t / total) * w;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
      ctx.fillStyle = "#7a8086";
      ctx.font = "10px 'JetBrains Mono', monospace";
      ctx.fillText(`${t}s`, x + 3, 12);
    }

    // Center rule
    ctx.strokeStyle = "rgba(203,177,141,0.28)";
    ctx.beginPath();
    ctx.moveTo(0, h / 2 + 6);
    ctx.lineTo(w, h / 2 + 6);
    ctx.stroke();

    // Sentence bars with deterministic speech envelope bars
    sentences.forEach((s, idx) => {
      const x0 = (s.start / total) * w;
      const x1 = Math.max(x0 + 4, (s.end / total) * w);
      const barW = x1 - x0;
      const color =
        s.status === "approved"
          ? "#cbb18d"
          : s.status === "retry_needed"
          ? "#a94438"
          : s.status === "generated"
          ? "#6f98b8"
          : "#565d64";

      ctx.fillStyle = "rgba(203,177,141,0.09)";
      ctx.fillRect(x0, 20, barW, h - 28);

      const nBars = Math.max(2, Math.floor(barW / 4));
      for (let i = 0; i < nBars; i++) {
        const seed = Math.sin((idx + 1) * 17.3 + i * 2.17) * 0.5 + 0.5;
        const amp = 8 + seed * (h * 0.28);
        ctx.fillStyle = color;
        ctx.fillRect(x0 + i * 4, h / 2 + 6 - amp / 2, 2.2, amp);
      }

      ctx.fillStyle = "#e6e3dd";
      ctx.font = "9px 'JetBrains Mono', monospace";
      if (barW > 24) ctx.fillText(s.code, x0 + 3, h - 10);
    });
  }, [activeProject]);

  if (!activeProject) return null;

  const scriptLocked = activeProject.gates.F_script.status === "approved";
  const sentences = [...(activeProject.voiceover.sentences || [])].sort((a, b) => a.index - b.index);
  const totalCredits = sentences.reduce((a, s) => a + (s.credits || 0), 0);
  const totalAttempts = sentences.reduce((a, s) => a + (s.attempts || 0), 0);
  const approvedCount = sentences.filter((s) => s.status === "approved").length;

  function previewSpeak(text: string) {
    if (!("speechSynthesis" in window)) {
      notify("Browser tidak mendukung Web Speech preview.", "info");
      return;
    }
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = "en-SG";
    utt.rate = 0.98;
    window.speechSynthesis.speak(utt);
  }

  async function updateSentence(code: string, patch: Partial<SentenceClip>) {
    const next = activeProject!.voiceover.sentences.map((s) => (s.code === code ? { ...s, ...patch } : s));
    await saveProject({
      ...activeProject!,
      voiceover: { ...activeProject!.voiceover, sentences: next },
    });
  }

  async function uploadAudioFile(code: string, file: File | Blob, filename: string) {
    const fd = new FormData();
    fd.append("audio", file, filename);
    const res = await api<{ project: typeof activeProject }>(`/api/projects/${encodeURIComponent(activeProject!.contentId)}/voiceover/sentences/${code}/audio`, {
      method: "POST",
      body: fd,
    });
    if (res.project) await saveProject(res.project);
    notify(`Audio kalimat ${code} tersimpan ke 03_voiceover/sentences/.`);
  }

  async function startRecording(code: string) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const rawBlob = new Blob(chunksRef.current, { type: rec.mimeType || "audio/webm" });
        try {
          const wavBlob = await blobToMonoWav(rawBlob);
          await uploadAudioFile(code, wavBlob, `${code}.wav`);
        } catch {
          await uploadAudioFile(code, rawBlob, `${code}.webm`);
        }
      };
      rec.start();
      recorderRef.current = rec;
      setRecordingCode(code);
    } catch (err) {
      notify(`Akses mikrofon gagal: ${(err as Error).message}`, "error");
    }
  }

  function stopRecording() {
    recorderRef.current?.stop();
    setRecordingCode(null);
  }

  async function handleMerge() {
    setMerging(true);
    try {
      const res = await api<{
        project: typeof activeProject;
        merged: number;
        result: { durationSec: number; rmsGapBefore: number; rmsGapAfter: number };
      }>(`/api/projects/${encodeURIComponent(activeProject!.contentId)}/voiceover/merge`, {
        method: "POST",
        body: JSON.stringify({ gapSec, endingTrimSec }),
      });
      if (res.project) await saveProject(res.project);
      notify(`Merged ${res.merged} WAV → master.wav (${res.result.durationSec}s · RMS gap ${res.result.rmsGapBefore}→${res.result.rmsGapAfter} dB).`);
    } catch (err) {
      notify((err as Error).message, "error");
    } finally {
      setMerging(false);
    }
  }

  function exportCsv() {
    const lines = ["Sentence,Start,End,DurationSec"];
    sentences.forEach((s) => {
      lines.push(`${s.code},${fmtTs(s.start)},${fmtTs(s.end)},${(s.end - s.start).toFixed(2)}`);
    });
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "timestamps.csv";
    a.click();
  }

  function exportTimingTs() {
    const lines = [
      "// Generated from AS-IS VidGen Studio (Step 4 actual timestamps)",
      "export const PHRASES = [",
      ...sentences.map(
        (s) => `  { code: "${s.code}", start: ${s.start.toFixed(2)}, end: ${s.end.toFixed(2)}, text: ${JSON.stringify(s.text)} },`
      ),
      "] as const;",
      "",
      `export const END = ${(activeProject!.voiceover.masterDurationSec || sentences[sentences.length - 1]?.end || 0).toFixed(2)};`,
      `export const CAPTIONS_END = ${Math.max(0, (activeProject!.storyboard.captionsEndSec || 51.4)).toFixed(2)};`,
      "",
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/typescript" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "timing.ts";
    a.click();
  }

  async function approveAudioGate() {
    if (!verified) {
      notify("Centang verifikasi bahwa timestamps diambil dari audio aktual terlebih dahulu.", "error");
      return;
    }
    await decideGate("I_audio", {
      status: "approved",
      verifiedAgainstActualAudio: true,
      notes: `Master audio approved (${activeProject!.voiceover.masterDurationSec}s, ${sentences.length} sentences).`,
    });
    notify("Gate I (Audio & Timing) disetujui!");
  }

  return (
    <div>
      <SectionHeader
        num="03"
        eyebrow="Steps 3 & 4 · MiniMax Sentence-Level VO & Gate I"
        title="Voice-Over, Audio Merge & Timestamps"
        subtitle="Generate satu kalimat per waktu di MiniMax agar retry tidak membuang kredit. Upload/rekam klip WAV per kalimat, gabungkan dengan RMS phrase levelling (±6 dB, 20 ms frame), dan konfirmasi timestamp aktual sebelum avatar."
        right={
          <>
            <Btn variant="ghost" onClick={exportCsv}>
              <Download className="h-3.5 w-3.5" /> timestamps.csv
            </Btn>
            <Btn variant="ghost" onClick={exportTimingTs}>
              <Download className="h-3.5 w-3.5" /> timing.ts
            </Btn>
          </>
        }
      />

      <GateBanner
        gateCode="F"
        title="Script Lock"
        unlocked={scriptLocked}
        message="Jangan menghabiskan kredit MiniMax sebelum naskah Step 2 dikunci."
        onOverride={() => decideGate("F_script", { status: "approved", locked: true, manualOverride: true, notes: "Manual override from Voice-Over workspace." })}
      />

      {/* Audio Summary Strip */}
      <div className="mb-6 grid grid-cols-2 gap-px border border-[#e4e1da] bg-[#e4e1da] lg:grid-cols-5">
        <div className="bg-white p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#808285]">Approved Sentences</p>
          <p className="mt-1 font-display text-2xl text-[#41484f] tabular-nums">{approvedCount} / {sentences.length}</p>
        </div>
        <div className="bg-white p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#808285]">Master Duration</p>
          <p className="mt-1 font-display text-2xl text-[#41484f] tabular-nums">
            {(activeProject.voiceover.masterDurationSec || 0).toFixed(2)}s
          </p>
        </div>
        <div className="bg-white p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#808285]">RMS Level Gap</p>
          <p className="mt-1 font-mono-num text-[16px] text-[#41484f]">
            {activeProject.voiceover.rmsGapBeforeLu} → <span className="text-[#4d8a60]">{activeProject.voiceover.rmsGapAfterLu}</span> LU
          </p>
        </div>
        <div className="bg-white p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#808285]">MiniMax Attempts</p>
          <p className="mt-1 font-display text-2xl text-[#41484f] tabular-nums">{totalAttempts}</p>
        </div>
        <div className="col-span-2 bg-white p-4 lg:col-span-1">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#808285]">MiniMax Credits</p>
          <p className="mt-1 font-display text-2xl text-[#a68960] tabular-nums">{totalCredits}</p>
        </div>
      </div>

      {/* Step 3 Sentence-Level Table */}
      <Card
        className="mb-6"
        title="Step 3 — Sentence-Level Voice-Over Queue (03_voiceover/sentences/)"
        meta="Tip: Upload file .wav hasil MiniMax atau rekam langsung dari browser. Klik retry hanya pada kalimat yang perlu diperbaiki."
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[#e4e1da] bg-[#fbfaf8] text-[10px] uppercase tracking-[0.12em] text-[#808285]">
                <th className="px-3.5 py-2.5 font-medium">File</th>
                <th className="px-3.5 py-2.5 font-medium">Sentence</th>
                <th className="px-3.5 py-2.5 font-medium">Actual Start–End</th>
                <th className="px-3.5 py-2.5 font-medium">Audio</th>
                <th className="px-3.5 py-2.5 font-medium">Try / Cr</th>
                <th className="px-3.5 py-2.5 font-medium">Status</th>
                <th className="px-3.5 py-2.5 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#efece6]">
              {sentences.map((s) => (
                <tr key={s.code} className="hover:bg-[#fbfaf8]">
                  <td className="whitespace-nowrap px-3.5 py-3 align-top">
                    <span className="font-mono-num text-[11px] font-medium text-[#41484f]">{s.code}.wav</span>
                    <div className="mt-0.5 text-[9.5px] uppercase tracking-[0.1em] text-[#a68960]">{s.section}</div>
                  </td>
                  <td className="min-w-[260px] max-w-[420px] px-3.5 py-3 align-top font-light leading-snug text-[#1f2428]">
                    {s.text}
                    <button
                      onClick={() => previewSpeak(s.text)}
                      className="mt-1 inline-flex cursor-pointer items-center gap-1 text-[10px] font-medium uppercase tracking-[0.08em] text-[#808285] hover:text-[#cbb18d]"
                    >
                      <Volume2 className="h-3 w-3" /> Play Guide Read
                    </button>
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-3 align-top">
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.05"
                        value={s.start}
                        onChange={(e) => updateSentence(s.code, { start: Number(e.target.value) })}
                        className="w-16 border border-[#e4e1da] px-1.5 py-1 font-mono-num text-[11px]"
                      />
                      <span className="text-[#808285]">–</span>
                      <input
                        type="number"
                        step="0.05"
                        value={s.end}
                        onChange={(e) => updateSentence(s.code, { end: Number(e.target.value) })}
                        className="w-16 border border-[#e4e1da] px-1.5 py-1 font-mono-num text-[11px]"
                      />
                    </div>
                    <div className="mt-0.5 font-mono-num text-[9.5px] text-[#808285]">
                      {fmtTs(s.start)} → {fmtTs(s.end)} ({Math.max(0, s.end - s.start).toFixed(2)}s)
                    </div>
                  </td>
                  <td className="px-3.5 py-3 align-top">
                    {s.audioFile ? (
                      <audio controls preload="none" className="h-7 w-40" src={fileUrl(activeProject.contentId, s.audioFile)} />
                    ) : (
                      <span className="text-[11px] text-[#a0a4a8]">No file yet</span>
                    )}
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <label className="inline-flex cursor-pointer items-center gap-1 border border-[#d8d4cc] bg-white px-2 py-0.5 text-[10px] uppercase tracking-[0.08em] text-[#41484f] hover:border-[#cbb18d]">
                        <Upload className="h-2.5 w-2.5" /> Upload
                        <input
                          type="file"
                          accept=".wav,.mp3,.m4a,.webm"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) uploadAudioFile(s.code, f, f.name);
                          }}
                        />
                      </label>
                      {recordingCode === s.code ? (
                        <button
                          onClick={stopRecording}
                          className="inline-flex cursor-pointer items-center gap-1 border border-[#a94438] bg-[#a94438] px-2 py-0.5 text-[10px] uppercase text-white"
                        >
                          <Square className="h-2.5 w-2.5" /> Stop
                        </button>
                      ) : (
                        <button
                          onClick={() => startRecording(s.code)}
                          className="inline-flex cursor-pointer items-center gap-1 border border-[#d8d4cc] bg-white px-2 py-0.5 text-[10px] uppercase text-[#41484f] hover:border-[#cbb18d]"
                        >
                          <Mic className="h-2.5 w-2.5" /> Rec
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-3 align-top font-mono-num text-[11px]">
                    <div>{s.attempts} try</div>
                    <div className="mt-0.5 flex items-center gap-1 text-[#a68960]">
                      <input
                        type="number"
                        value={s.credits}
                        onChange={(e) => updateSentence(s.code, { credits: Number(e.target.value) })}
                        className="w-12 border border-[#e4e1da] px-1 py-0.5 font-mono-num text-[10.5px]"
                      />
                      <span>cr</span>
                    </div>
                  </td>
                  <td className="px-3.5 py-3 align-top">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-3 align-top">
                    <div className="flex flex-col gap-1">
                      <Btn variant="ok" size="sm" onClick={() => updateSentence(s.code, { status: "approved" })}>
                        <Check className="h-3 w-3" /> Keep
                      </Btn>
                      <Btn
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          updateSentence(s.code, {
                            status: "retry_needed",
                            attempts: (s.attempts || 0) + 1,
                          })
                        }
                      >
                        <RotateCcw className="h-3 w-3" /> Retry Only This
                      </Btn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Step 4 Merge Master Audio & Gate I */}
      <Card
        title="Step 4 — Merge Master Audio & Timestamp Verification (master.wav)"
        meta="Algoritma identik dengan scripts/build-vo.py: frame RMS 20 ms, threshold -40 dBFS, gain cap ±6 dB menuju median di dalam jeda."
      >
        <div className="p-5">
          <canvas ref={canvasRef} width={1040} height={128} className="mb-4 w-full border border-[#252a30]" />

          {activeProject.voiceover.masterFile && (
            <div className="mb-4 flex flex-wrap items-center gap-3 border border-[#e4e1da] bg-[#fbfaf8] p-3">
              <Play className="h-4 w-4 text-[#a68960]" />
              <span className="font-mono-num text-[11.5px] text-[#41484f]">{activeProject.voiceover.masterFile}</span>
              <audio controls className="h-8 flex-1 min-w-[220px]" src={fileUrl(activeProject.contentId, activeProject.voiceover.masterFile)} />
            </div>
          )}

          <div className="flex flex-col gap-4 border-t border-[#efece6] pt-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-wrap items-end gap-4">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.12em] text-[#808285]">Inter-Sentence Gap (s)</label>
                <input
                  type="number"
                  step="0.02"
                  value={gapSec}
                  onChange={(e) => setGapSec(Number(e.target.value))}
                  className="mt-1 w-24 border border-[#d8d4cc] px-2.5 py-1.5 font-mono-num text-[12.5px]"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.12em] text-[#808285]">Ending Trim (s)</label>
                <input
                  type="number"
                  step="0.005"
                  value={endingTrimSec}
                  onChange={(e) => setEndingTrimSec(Number(e.target.value))}
                  title="Robot Dock v2 trimmed 0.025s from sean-ending.mp3"
                  className="mt-1 w-24 border border-[#d8d4cc] px-2.5 py-1.5 font-mono-num text-[12.5px]"
                />
              </div>
              <Btn variant="primary" disabled={merging} onClick={handleMerge}>
                <Merge className="h-3.5 w-3.5" /> {merging ? "Merging WAVs..." : "Merge Uploaded WAVs + RMS Level"}
              </Btn>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="flex cursor-pointer items-center gap-2 text-[12px] text-[#3a4046]">
                <input
                  type="checkbox"
                  checked={verified}
                  onChange={(e) => setVerified(e.target.checked)}
                  className="accent-[#41484f]"
                />
                Confirmed against actual audio (not reading speed)
              </label>
              <Btn variant="ok" onClick={approveAudioGate}>
                <Check className="h-3.5 w-3.5" /> Approve Gate I
              </Btn>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
