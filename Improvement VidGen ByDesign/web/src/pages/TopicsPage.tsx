import React, { useEffect, useState } from "react";
import { Check, FolderOpen, Plus, RotateCcw, Save, X } from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { api } from "../lib/api";
import type { TopicRecord } from "../types";
import { Btn, Card, SectionHeader, StatusBadge } from "../components/Ui";

const FOLDERS: { key: TopicRecord["folder"]; label: string; desc: string }[] = [
  { key: "pending", label: "topics/pending/", desc: "Menunggu riset Claude & tinjauan manusia" },
  { key: "checked", label: "topics/checked/", desc: "Disetujui manusia — siap masuk copywriting" },
  { key: "rejected-or-needs-review", label: "topics/rejected-or-needs-review/", desc: "Ditolak atau butuh verifikasi tambahan" },
];

export function TopicsPage() {
  const { topics, saveTopic, activeProject, decideGate, notify } = useStudio();
  const [selectedFolder, setSelectedFolder] = useState<TopicRecord["folder"]>("pending");
  const [tab, setTab] = useState<"topics" | "playbook" | "guidelines">("topics");
  const [playbook, setPlaybook] = useState("");
  const [guidelines, setGuidelines] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [newTopic, setNewTopic] = useState({
    title: "",
    audience: "HDB / BTO homeowners (Singapore)",
    summary: "",
    credibilityNotes: "",
    singaporeRelevance: 4,
    sourceTitle: "",
    sourceUrl: "",
  });

  useEffect(() => {
    api<{ playbook: string; guidelines: string }>("/api/playbook")
      .then((res) => {
        setPlaybook(res.playbook);
        setGuidelines(res.guidelines);
      })
      .catch(() => {});
  }, []);

  async function handleMove(topic: TopicRecord, folder: TopicRecord["folder"]) {
    try {
      await saveTopic({ ...topic, folder, factualVerified: folder === "checked" });
      if (activeProject && activeProject.topic.id === topic.id) {
        const status = folder === "checked" ? "approved" : folder === "pending" ? "pending" : "revise";
        await decideGate("C_topic", {
          status,
          notes: `Routed ${topic.id} -> topics/${folder}/`,
        });
      }
      notify(`${topic.id} dipindahkan ke topics/${folder}/`);
    } catch (err) {
      notify((err as Error).message, "error");
    }
  }

  async function handleCreateTopic(e: React.FormEvent) {
    e.preventDefault();
    if (!newTopic.title.trim()) return;
    try {
      const saved = await saveTopic({
        title: newTopic.title.trim(),
        folder: "pending",
        audience: newTopic.audience,
        summary: newTopic.summary,
        credibilityNotes: newTopic.credibilityNotes,
        singaporeRelevance: newTopic.singaporeRelevance,
        factualVerified: false,
        sources: newTopic.sourceUrl
          ? [{ title: newTopic.sourceTitle || "Reference", url: newTopic.sourceUrl, note: "Added manually" }]
          : [],
      });
      setNewTopic({ title: "", audience: "HDB / BTO homeowners (Singapore)", summary: "", credibilityNotes: "", singaporeRelevance: 4, sourceTitle: "", sourceUrl: "" });
      setShowNew(false);
      setSelectedFolder("pending");
      notify(`Topik ${saved.id} disimpan ke topics/pending/`);
    } catch (err) {
      notify((err as Error).message, "error");
    }
  }

  async function saveMarkdown(kind: "playbook" | "guidelines") {
    try {
      await api("/api/playbook", {
        method: "PUT",
        body: JSON.stringify({ kind, content: kind === "playbook" ? playbook : guidelines }),
      });
      notify(`content-production/${kind === "playbook" ? "playbook" : "guidelines"}/ berhasil disimpan.`);
    } catch (err) {
      notify((err as Error).message, "error");
    }
  }

  const visibleTopics = topics.filter((t) => t.folder === selectedFolder);

  return (
    <div>
      <SectionHeader
        num="01"
        eyebrow="Step 1 · Approval Gate C"
        title="Topics, Playbook & Validation"
        subtitle="Pilih topik dari Sean's content playbook, tinjau kredibilitas faktual & relevansi audiens Singapura, lalu arahkan secara eksplisit ke checked/ atau rejected-or-needs-review/. Riset AI saja tidak cukup."
        right={
          <Btn variant="sand" onClick={() => setShowNew((v) => !v)}>
            <Plus className="h-3.5 w-3.5" /> Add Topic
          </Btn>
        }
      />

      {/* Editorial Material Board Strip */}
      <div className="relative mb-6 overflow-hidden rounded-2xl border border-[var(--bd-border)] bg-[#15181c]">
        <img src="/assets/carpentry-materials.jpg" alt="By Design Works carpentry materials" className="h-36 w-full object-cover opacity-80 sm:h-44" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(14,16,19,0.88) 0%, rgba(14,16,19,0.45) 60%, rgba(14,16,19,0.18) 100%)" }} />
        <div className="absolute inset-0 flex flex-col justify-center p-6 text-white sm:p-8">
          <p className="font-mono-num text-[10px] uppercase tracking-[0.2em] text-[#cbb18d]">By Design Works · Material & Editorial Standards</p>
          <p className="mt-1 max-w-xl font-editorial text-2xl font-normal sm:text-3xl">Every topic is validated for Singapore homeowners before copywriting begins.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-5 flex border-b border-[#e4e1da]">
        {[
          { key: "topics", label: `Topic Router (${topics.length})` },
          { key: "playbook", label: "Sean's Content Playbook" },
          { key: "guidelines", label: "Copywriting Guidelines" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as typeof tab)}
            className={`cursor-pointer border-b-2 px-4 py-2.5 text-[11.5px] font-medium uppercase tracking-[0.11em] transition-colors ${
              tab === t.key
                ? "border-[#cbb18d] text-[#111315]"
                : "border-transparent text-[#808285] hover:text-[#41484f]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {showNew && (
        <Card className="mb-6" title="New Topic Entry → topics/pending/">
          <form onSubmit={handleCreateTopic} className="grid gap-4 p-5 md:grid-cols-2">
            <div>
              <label className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#41484f]">Topic Title</label>
              <input
                required
                value={newTopic.title}
                onChange={(e) => setNewTopic((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. Service Yard Laundry Rack Height for HDB"
                className="mt-1 w-full border border-[#d8d4cc] px-3 py-2 text-[13px] outline-none focus:border-[#cbb18d]"
              />
            </div>
            <div>
              <label className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#41484f]">Singapore Audience</label>
              <input
                value={newTopic.audience}
                onChange={(e) => setNewTopic((p) => ({ ...p, audience: e.target.value }))}
                className="mt-1 w-full border border-[#d8d4cc] px-3 py-2 text-[13px] outline-none focus:border-[#cbb18d]"
              />
            </div>
            <div>
              <label className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#41484f]">Summary / Angle</label>
              <textarea
                rows={2}
                value={newTopic.summary}
                onChange={(e) => setNewTopic((p) => ({ ...p, summary: e.target.value }))}
                className="mt-1 w-full border border-[#d8d4cc] px-3 py-2 text-[13px] outline-none focus:border-[#cbb18d]"
              />
            </div>
            <div>
              <label className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#41484f]">Claude Credibility & Research Notes</label>
              <textarea
                rows={2}
                value={newTopic.credibilityNotes}
                onChange={(e) => setNewTopic((p) => ({ ...p, credibilityNotes: e.target.value }))}
                className="mt-1 w-full border border-[#d8d4cc] px-3 py-2 text-[13px] outline-none focus:border-[#cbb18d]"
              />
            </div>
            <div>
              <label className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#41484f]">Supporting Source URL</label>
              <input
                value={newTopic.sourceUrl}
                onChange={(e) => setNewTopic((p) => ({ ...p, sourceUrl: e.target.value }))}
                placeholder="https://..."
                className="mt-1 w-full border border-[#d8d4cc] px-3 py-2 font-mono-num text-[12px] outline-none focus:border-[#cbb18d]"
              />
            </div>
            <div className="flex items-end justify-between gap-3">
              <div>
                <label className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#41484f]">SG Relevance (1–5)</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={newTopic.singaporeRelevance}
                  onChange={(e) => setNewTopic((p) => ({ ...p, singaporeRelevance: Number(e.target.value) }))}
                  className="mt-1 w-24 border border-[#d8d4cc] px-3 py-2 font-mono-num text-[13px]"
                />
              </div>
              <div className="flex gap-2">
                <Btn type="button" variant="ghost" onClick={() => setShowNew(false)}>Cancel</Btn>
                <Btn type="submit" variant="primary">Save to pending/</Btn>
              </div>
            </div>
          </form>
        </Card>
      )}

      {tab === "topics" && (
        <div>
          {/* Section 5 Folder Tabs */}
          <div className="mb-5 grid gap-px border border-[#e4e1da] bg-[#e4e1da] md:grid-cols-3">
            {FOLDERS.map((f) => {
              const count = topics.filter((t) => t.folder === f.key).length;
              const active = selectedFolder === f.key;
              return (
                <button
                  key={f.key}
                  onClick={() => setSelectedFolder(f.key)}
                  className={`cursor-pointer p-4 text-left transition-colors ${
                    active ? "bg-[#111315] text-white" : "bg-white text-[#41484f] hover:bg-[#fbfaf8]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-mono-num text-[11px]">
                      <FolderOpen className={`h-3.5 w-3.5 ${active ? "text-[#cbb18d]" : "text-[#a68960]"}`} />
                      {f.label}
                    </span>
                    <span className={`font-display text-xl tabular-nums ${active ? "text-[#cbb18d]" : "text-[#41484f]"}`}>
                      {count}
                    </span>
                  </div>
                  <p className={`mt-1 text-[11.5px] font-light ${active ? "text-[#b0b5bb]" : "text-[#808285]"}`}>
                    {f.desc}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="space-y-4">
            {visibleTopics.length === 0 && (
              <div className="border border-dashed border-[#d8d4cc] bg-[#fbfaf8] p-8 text-center text-[13px] text-[#808285]">
                Tidak ada topik di folder <code>topics/{selectedFolder}/</code>.
              </div>
            )}
            {visibleTopics.map((topic) => (
              <Card key={topic.id}>
                <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono-num text-[11px] font-medium text-[#a68960]">{topic.id}</span>
                      <h3 className="font-display text-lg font-medium text-[#41484f]">{topic.title}</h3>
                      <StatusBadge
                        status={topic.folder === "checked" ? "approved" : topic.folder === "pending" ? "pending" : "revise"}
                        label={topic.folder === "checked" ? "Approved (checked/)" : topic.folder === "pending" ? "Pending" : "Needs Review / Rejected"}
                      />
                    </div>
                    <p className="mt-1.5 text-[13px] font-light leading-relaxed text-[#3a4046]">{topic.summary}</p>
                    <div className="mt-3 border-l-2 border-[#cbb18d] bg-[#fbfaf8] px-3.5 py-2 text-[12px] text-[#4f565d]">
                      <strong className="font-medium text-[#41484f]">Credibility & Research Notes:</strong>{" "}
                      {topic.credibilityNotes || "Belum ada catatan riset."}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[11.5px] text-[#6c7278]">
                      <span>Audience: <strong className="font-medium text-[#41484f]">{topic.audience}</strong></span>
                      <span>SG Relevance: <strong className="font-mono-num text-[#a68960]">{topic.singaporeRelevance}/5</strong></span>
                      {topic.linkedContentId && <span className="font-mono-num text-[#41484f]">→ {topic.linkedContentId}</span>}
                    </div>
                    {topic.sources?.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {topic.sources.map((s, i) => (
                          <a
                            key={i}
                            href={s.url}
                            target="_blank"
                            rel="noreferrer"
                            className="border border-[#e4e1da] bg-white px-2.5 py-1 text-[11px] text-[#41484f] hover:border-[#cbb18d]"
                          >
                            {s.title} ↗
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 lg:w-52">
                    {topic.folder !== "checked" && (
                      <Btn variant="ok" size="sm" onClick={() => handleMove(topic, "checked")}>
                        <Check className="h-3.5 w-3.5" /> Approve → checked/
                      </Btn>
                    )}
                    {topic.folder !== "pending" && (
                      <Btn variant="ghost" size="sm" onClick={() => handleMove(topic, "pending")}>
                        <RotateCcw className="h-3.5 w-3.5" /> Return to pending/
                      </Btn>
                    )}
                    {topic.folder !== "rejected-or-needs-review" && (
                      <Btn variant="danger" size="sm" onClick={() => handleMove(topic, "rejected-or-needs-review")}>
                        <X className="h-3.5 w-3.5" /> Reject / More Research
                      </Btn>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "playbook" && (
        <Card
          title="content-production/playbook/seans-content-playbook.md"
          right={
            <Btn variant="primary" size="sm" onClick={() => saveMarkdown("playbook")}>
              <Save className="h-3.5 w-3.5" /> Save to Disk
            </Btn>
          }
        >
          <textarea
            value={playbook}
            onChange={(e) => setPlaybook(e.target.value)}
            rows={18}
            className="w-full resize-y border-0 bg-[#fbfaf8] p-5 font-mono-num text-[12.5px] leading-relaxed text-[#1a1d20] outline-none"
          />
        </Card>
      )}

      {tab === "guidelines" && (
        <Card
          title="content-production/guidelines/seans-copywriting-guidelines.md"
          right={
            <Btn variant="primary" size="sm" onClick={() => saveMarkdown("guidelines")}>
              <Save className="h-3.5 w-3.5" /> Save to Disk
            </Btn>
          }
        >
          <textarea
            value={guidelines}
            onChange={(e) => setGuidelines(e.target.value)}
            rows={18}
            className="w-full resize-y border-0 bg-[#fbfaf8] p-5 font-mono-num text-[12.5px] leading-relaxed text-[#1a1d20] outline-none"
          />
        </Card>
      )}
    </div>
  );
}
