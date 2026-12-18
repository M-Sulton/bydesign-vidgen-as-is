import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Lock, Save, Scissors, Unlock } from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { Btn, Card, GateBanner, SectionHeader, StatusBadge } from "../components/Ui";

export function ScriptPage() {
  const { activeProject, saveProject, decideGate, notify } = useStudio();
  const navigate = useNavigate();

  const [hook, setHook] = useState("");
  const [body, setBody] = useState("");
  const [closing, setClosing] = useState("");
  const [provider, setProvider] = useState<"claude" | "gpt">("gpt");
  const [targetWpm, setTargetWpm] = useState(148);
  const [versionNote, setVersionNote] = useState("");
  const [compareOpen, setCompareOpen] = useState(false);

  useEffect(() => {
    if (!activeProject) return;
    setHook(activeProject.script.hook);
    setBody(activeProject.script.body);
    setClosing(activeProject.script.closing);
    setProvider(activeProject.script.provider);
    setTargetWpm(activeProject.script.targetWpm || 148);
  }, [activeProject?.contentId]);

  if (!activeProject) return null;

  const isLocked = Boolean(activeProject.gates.F_script.locked);
  const topicApproved = activeProject.gates.C_topic.status === "approved";

  const fullText = [hook, body, closing].filter(Boolean).join(" ").trim();
  const wordCount = fullText ? fullText.split(/\s+/).length : 0;
  const estDurationSec = wordCount > 0 ? (wordCount / Math.max(100, targetWpm)) * 60 : 0;
  const overLimit = estDurationSec > 90;

  async function saveNewVersion() {
    const nextVer = (activeProject!.script.versions?.reduce((m, v) => Math.max(m, v.version), 0) || 0) + 1;
    const updated = {
      ...activeProject!,
      script: {
        ...activeProject!.script,
        activeVersion: nextVer,
        provider,
        targetWpm,
        hook,
        body,
        closing,
        versions: [
          ...(activeProject!.script.versions || []),
          {
            version: nextVer,
            provider,
            createdAt: new Date().toISOString(),
            note: versionNote.trim() || `Saved draft v${nextVer} (${provider.toUpperCase()})`,
            hook,
            body,
            closing,
          },
        ],
      },
      auditLog: [
        ...activeProject!.auditLog,
        {
          timestamp: new Date().toISOString(),
          actor: "bydesign",
          gate: "step2_script",
          action: "version_saved",
          note: `Saved script v${nextVer} (${provider.toUpperCase()}, est ${estDurationSec.toFixed(1)}s).`,
        },
      ],
    };
    await saveProject(updated);
    setVersionNote("");
    notify(`Versi naskah v${nextVer} tersimpan (versi lama tidak ditimpa).`);
  }

  async function toggleLock() {
    if (isLocked) {
      await decideGate("F_script", {
        status: "revise",
        locked: false,
        notes: "Unlocked for revision — remember: downstream VO & avatar clips may require regeneration.",
      });
      notify("Script dibuka untuk revisi. Waspadai potensi regenerasi VO/avatar!", "info");
    } else {
      if (overLimit) {
        notify("Estimasi durasi melebihi batas 90 detik! Ringkas naskah terlebih dahulu.", "error");
        return;
      }
      await saveNewVersion();
      await decideGate("F_script", {
        status: "approved",
        locked: true,
        notes: `Locked v${(activeProject!.script.versions?.length || 0) + 1} (${provider.toUpperCase()}), est ${estDurationSec.toFixed(1)}s ≤ 90s.`,
      });
      notify("Script disetujui & dikunci (Gate F Approved).");
    }
  }

  async function splitToSentences() {
    const splitSection = (text: string, section: "hook" | "body" | "closing") =>
      text
        .replace(/\n+/g, " ")
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => ({ section, text: s }));

    const rows = [
      ...splitSection(hook, "hook"),
      ...splitSection(body, "body"),
      ...splitSection(closing, "closing"),
    ];
    let cursor = 0.25;
    const sentences = rows.map((row, idx) => {
      const words = row.text.split(/\s+/).length;
      const dur = Math.max(0.8, Number(((words / targetWpm) * 60).toFixed(2)));
      const start = Number(cursor.toFixed(2));
      const end = Number((start + dur).toFixed(2));
      cursor = end + (activeProject!.voiceover.gapSec || 0.28);
      return {
        index: idx + 1,
        code: String(idx + 1).padStart(3, "0"),
        section: row.section,
        text: row.text,
        start,
        end,
        status: "pending" as const,
        attempts: 0,
        credits: 0,
        audioFile: null,
      };
    });

    await saveProject({
      ...activeProject!,
      voiceover: {
        ...activeProject!.voiceover,
        timestampsVerified: false,
        sentences,
      },
      auditLog: [
        ...activeProject!.auditLog,
        {
          timestamp: new Date().toISOString(),
          actor: "bydesign",
          gate: "step3_voiceover",
          action: "script_split",
          note: `Split locked script into ${sentences.length} ordered sentences.`,
        },
      ],
    });
    notify(`${sentences.length} kalimat siap untuk Voice-Over di Step 3.`);
    navigate("/voiceover");
  }

  const claudeVer = [...(activeProject.script.versions || [])].reverse().find((v) => v.provider === "claude");
  const gptVer = [...(activeProject.script.versions || [])].reverse().find((v) => v.provider === "gpt");

  return (
    <div>
      <SectionHeader
        num="02"
        eyebrow="Step 2 · Approval Gate F"
        title="Script & Copywriting Studio"
        subtitle="Susun naskah Bahasa Inggris natural untuk audiens Singapura. Bandingkan output Claude vs GPT (observasi subjektif PDF hal. 3), simpan versi tanpa menimpa, dan kunci naskah ≤90 detik sebelum membuat audio."
        right={
          <>
            <StatusBadge status={isLocked ? "locked" : activeProject.gates.F_script.status} />
            <Btn variant="ghost" onClick={() => setCompareOpen((v) => !v)}>
              {compareOpen ? "Hide Compare" : "Compare Claude vs GPT"}
            </Btn>
            <Btn variant={isLocked ? "danger" : "ok"} onClick={toggleLock}>
              {isLocked ? <><Unlock className="h-3.5 w-3.5" /> Unlock Script</> : <><Lock className="h-3.5 w-3.5" /> Approve & Lock</>}
            </Btn>
          </>
        }
      />

      <GateBanner
        gateCode="C"
        title="Topic Approval"
        unlocked={topicApproved}
        message="Jangan lanjut ke copywriting final sebelum topik di Step 1 disetujui manusia."
        onOverride={() => decideGate("C_topic", { status: "approved", manualOverride: true, notes: "Manual override from Script workspace." })}
      />

      {/* Duration Ceiling Bar */}
      <div className="mb-6 grid gap-px border border-[#e4e1da] bg-[#e4e1da] md:grid-cols-4">
        <div className="bg-white p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#808285]">Word Count</p>
          <p className="mt-1 font-display text-2xl text-[#41484f] tabular-nums">{wordCount} words</p>
        </div>
        <div className="bg-white p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#808285]">Est. Spoken Duration</p>
          <p className={`mt-1 font-display text-2xl tabular-nums ${overLimit ? "text-[#a94438]" : "text-[#41484f]"}`}>
            {estDurationSec.toFixed(1)}s <span className="text-sm text-[#808285]">/ 90.0s max</span>
          </p>
        </div>
        <div className="bg-white p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#808285]">SG Pacing (WPM)</p>
          <input
            type="number"
            min={110}
            max={190}
            value={targetWpm}
            disabled={isLocked}
            onChange={(e) => setTargetWpm(Number(e.target.value))}
            className="mt-1 w-24 border border-[#d8d4cc] px-2 py-1 font-mono-num text-[14px] text-[#111315] disabled:bg-[#f7f5f1]"
          />
        </div>
        <div className="bg-white p-4">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#808285]">Draft Source Tool</p>
          <div className="mt-1.5 flex gap-1.5">
            {(["claude", "gpt"] as const).map((p) => (
              <button
                key={p}
                type="button"
                disabled={isLocked}
                onClick={() => setProvider(p)}
                className={`cursor-pointer border px-2.5 py-1 font-mono-num text-[11px] uppercase ${
                  provider === p ? "border-[#41484f] bg-[#41484f] text-[#cbb18d]" : "border-[#d8d4cc] text-[#60656a]"
                }`}
              >
                {p === "gpt" ? "GPT" : "Claude"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Optional Claude vs GPT Benchmark Drawer */}
      {compareOpen && (
        <Card className="mb-6" title="Side-by-Side Comparison: Claude vs ChatGPT (GPT)" meta="PDF observation: GPT appears more human-sounding, though this remains subjective — compare directly on the same topic.">
          <div className="grid divide-y divide-[#e4e1da] md:grid-cols-2 md:divide-x md:divide-y-0">
            {[
              { label: "Claude Draft", data: claudeVer },
              { label: "ChatGPT (GPT) Draft", data: gptVer },
            ].map((col) => (
              <div key={col.label} className="p-5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-display text-sm font-medium uppercase tracking-[0.1em] text-[#41484f]">{col.label}</span>
                  {col.data && (
                    <span className="font-mono-num text-[10.5px] text-[#a68960]">v{col.data.version}</span>
                  )}
                </div>
                {col.data ? (
                  <div className="space-y-2.5 text-[12.5px] font-light leading-relaxed text-[#2d3339]">
                    <p><strong className="font-medium text-[#41484f]">Hook:</strong> {col.data.hook}</p>
                    <p><strong className="font-medium text-[#41484f]">Body:</strong> {col.data.body}</p>
                    <p><strong className="font-medium text-[#41484f]">Closing:</strong> {col.data.closing}</p>
                  </div>
                ) : (
                  <p className="text-[12px] italic text-[#808285]">Belum ada versi tersimpan untuk tool ini.</p>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.45fr_0.75fr]">
        {/* Editor */}
        <Card
          title="Script Structure (Hook → Body → Closing)"
          meta={isLocked ? "Naskah terkunci. Unlock bila perlu revisi (peringatan: VO & avatar mungkin harus diulang)." : "Catatan: estimasi ini hanya untuk Gate F; timing akhir tetap diukur dari audio aktual di Step 4."}
        >
          <div className="space-y-5 p-5">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#41484f]">
                  Hook — Sean on screen (Mandatory)
                </label>
                <span className="font-mono-num text-[10px] text-[#a68960]">0–5s</span>
              </div>
              <textarea
                rows={2}
                disabled={isLocked}
                value={hook}
                onChange={(e) => setHook(e.target.value)}
                className="w-full border border-[#d8d4cc] bg-[#fbfaf8] p-3 text-[13.5px] leading-relaxed outline-none focus:border-[#cbb18d] focus:bg-white disabled:opacity-75"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#41484f]">
                  Body — Core Renovation Insights (Sean Optional)
                </label>
                <span className="font-mono-num text-[10px] text-[#808285]">Factual claims checked against Step 1</span>
              </div>
              <textarea
                rows={7}
                disabled={isLocked}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full border border-[#d8d4cc] bg-[#fbfaf8] p-3 text-[13.5px] leading-relaxed outline-none focus:border-[#cbb18d] focus:bg-white disabled:opacity-75"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#41484f]">
                  Closing & CTA — Sean on screen (Mandatory)
                </label>
                <span className="font-mono-num text-[10px] text-[#a68960]">e.g. Save this and follow...</span>
              </div>
              <textarea
                rows={2}
                disabled={isLocked}
                value={closing}
                onChange={(e) => setClosing(e.target.value)}
                className="w-full border border-[#d8d4cc] bg-[#fbfaf8] p-3 text-[13.5px] leading-relaxed outline-none focus:border-[#cbb18d] focus:bg-white disabled:opacity-75"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 border-t border-[#efece6] pt-4">
              {!isLocked && (
                <>
                  <input
                    value={versionNote}
                    onChange={(e) => setVersionNote(e.target.value)}
                    placeholder="Catatan versi (opsional)..."
                    className="flex-1 min-w-[200px] border border-[#d8d4cc] px-3 py-2 text-[12.5px] outline-none focus:border-[#cbb18d]"
                  />
                  <Btn variant="primary" onClick={saveNewVersion}>
                    <Save className="h-3.5 w-3.5" /> Save New Version
                  </Btn>
                </>
              )}
              <Btn variant="sand" onClick={splitToSentences}>
                <Scissors className="h-3.5 w-3.5" /> Split to Sentences → Step 3 <ArrowRight className="h-3.5 w-3.5" />
              </Btn>
            </div>
          </div>
        </Card>

        {/* Version History + Guidelines */}
        <div className="space-y-6">
          <Card title="Guidelines Check">
            <div className="space-y-2.5 p-5 text-[12.5px]">
              {[
                { key: "singaporeEnglish", label: "Natural English for Singapore audience" },
                { key: "factualMatch", label: "Claims match approved Step 1 research" },
                { key: "hookBodyClosingFlow", label: "Hook, body & closing work together" },
                { key: "under90Seconds", label: "Estimated spoken duration ≤ 90 seconds" },
              ].map((item) => {
                const checked = Boolean(
                  item.key === "under90Seconds"
                    ? !overLimit
                    : activeProject.script.guidelinesChecked[item.key as keyof typeof activeProject.script.guidelinesChecked]
                );
                return (
                  <label key={item.key} className="flex cursor-pointer items-center gap-2.5 text-[#3b4147]">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        saveProject({
                          ...activeProject,
                          script: {
                            ...activeProject.script,
                            guidelinesChecked: {
                              ...activeProject.script.guidelinesChecked,
                              [item.key]: e.target.checked,
                            },
                          },
                        })
                      }
                      className="accent-[#41484f]"
                    />
                    <span className="font-light">{item.label}</span>
                  </label>
                );
              })}
            </div>
          </Card>

          <Card title="Version History (Never Overwrite)">
            <div className="divide-y divide-[#efece6]">
              {[...(activeProject.script.versions || [])].reverse().map((v) => (
                <div key={v.version} className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-[11.5px] font-medium text-[#41484f]">
                      v{v.version} · {v.provider.toUpperCase()}
                    </span>
                    <button
                      disabled={isLocked}
                      onClick={() => {
                        setHook(v.hook);
                        setBody(v.body);
                        setClosing(v.closing);
                        setProvider(v.provider);
                      }}
                      className="cursor-pointer text-[10.5px] uppercase tracking-[0.1em] text-[#a68960] hover:text-[#41484f] disabled:opacity-40"
                    >
                      Load
                    </button>
                  </div>
                  <p className="mt-1 text-[11.5px] font-light text-[#6c7278]">{v.note}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
