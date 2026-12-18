import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const AS_IS_ROOT = path.resolve(__dirname, "..", "..");
export const CONTENT_ROOT = path.join(AS_IS_ROOT, "content-production");
export const DOCS_ROOT = path.join(AS_IS_ROOT, "docs");
export const SCRIPTS_ROOT = path.join(AS_IS_ROOT, "scripts");

export const TOPIC_FOLDERS = ["pending", "checked", "rejected-or-needs-review"];

const PRODUCTION_SUBDIRS = [
  "01_research",
  "02_script",
  "03_voiceover/sentences",
  "04_avatar/reference",
  "04_avatar/prompts",
  "04_avatar/clips",
  "05_assets/original-footage",
  "05_assets/ai-visuals",
  "06_storyboard",
  "07_render/drafts",
  "07_render/final",
];

export function sanitizeId(id) {
  const clean = String(id || "").replace(/[^a-zA-Z0-9_-]/g, "");
  if (!clean) throw new Error("Invalid identifier");
  return clean;
}

export function resolveSafe(root, relPath) {
  const target = path.resolve(root, relPath);
  const normalizedRoot = path.resolve(root) + path.sep;
  if (target !== path.resolve(root) && !target.startsWith(normalizedRoot)) {
    throw new Error("Path traversal blocked");
  }
  return target;
}

export function listProjects() {
  const prodDir = path.join(CONTENT_ROOT, "production");
  if (!fs.existsSync(prodDir)) return [];
  const entries = fs.readdirSync(prodDir, { withFileTypes: true }).filter((e) => e.isDirectory());
  const projects = [];
  for (const e of entries) {
    const manifestPath = path.join(prodDir, e.name, "manifest.json");
    if (fs.existsSync(manifestPath)) {
      try {
        const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
        projects.push(manifest);
      } catch {
        // skip unreadable manifest
      }
    }
  }
  return projects.sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
}

export function getProjectDir(contentId) {
  const safe = sanitizeId(contentId);
  return resolveSafe(path.join(CONTENT_ROOT, "production"), safe);
}

export function readManifest(contentId) {
  const p = path.join(getProjectDir(contentId), "manifest.json");
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

export function writeManifest(contentId, manifest) {
  const dir = getProjectDir(contentId);
  fs.mkdirSync(dir, { recursive: true });
  manifest.updatedAt = new Date().toISOString();
  const p = path.join(dir, "manifest.json");
  fs.writeFileSync(p, JSON.stringify(manifest, null, 2), "utf8");
  syncTimestampsCsv(dir, manifest);
  return manifest;
}

export function syncTimestampsCsv(projectDir, manifest) {
  const voDir = path.join(projectDir, "03_voiceover");
  fs.mkdirSync(voDir, { recursive: true });
  const sentences = manifest?.voiceover?.sentences || [];
  const fmt = (sec) => {
    const c = Math.max(0, Number(sec) || 0);
    const m = Math.floor(c / 60);
    const r = c - m * 60;
    return `${String(m).padStart(2, "0")}:${r.toFixed(2).padStart(5, "0")}`;
  };
  const lines = ["Sentence,Start,End,DurationSec"];
  for (const s of sentences) {
    const start = Number(s.start || 0);
    const end = Number(s.end || start);
    lines.push(`${s.code || String(s.index).padStart(3, "0")},${fmt(start)},${fmt(end)},${(end - start).toFixed(2)}`);
  }
  fs.writeFileSync(path.join(voDir, "timestamps.csv"), lines.join("\n") + "\n", "utf8");
}

export function createProject({ slug, title, audience, topicId }) {
  const cleanSlug = String(slug || title || "new-reel")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48) || "new-reel";

  const prodDir = path.join(CONTENT_ROOT, "production");
  fs.mkdirSync(prodDir, { recursive: true });
  const existing = fs.readdirSync(prodDir).filter((n) => n.startsWith("CONTENT-"));
  const nextNum = existing.reduce((max, n) => {
    const m = n.match(/^CONTENT-(\d+)/);
    return m ? Math.max(max, Number(m[1])) : max;
  }, 0) + 1;

  const contentId = `CONTENT-${String(nextNum).padStart(3, "0")}_${cleanSlug}`;
  const dir = path.join(prodDir, contentId);
  for (const sub of PRODUCTION_SUBDIRS) {
    const target = path.join(dir, sub);
    fs.mkdirSync(target, { recursive: true });
    fs.writeFileSync(path.join(target, ".gitkeep"), "", "utf8");
  }

  const now = new Date().toISOString();
  const manifest = {
    contentId,
    slug: cleanSlug,
    title: title || "Untitled Content Piece",
    audience: audience || "Singapore homeowners (HDB / BTO / Condo)",
    language: "Natural English (Singapore audience)",
    maxDurationSec: 90,
    actualDurationSec: 0,
    createdAt: now,
    updatedAt: now,
    owners: { workflow: "Ruth", presenter: "Sean", reviewer: "Andre" },
    topic: {
      id: topicId || `TOPIC-${String(nextNum).padStart(3, "0")}`,
      title: title || "Untitled Content Piece",
      folder: "pending",
      summary: "",
      credibilityNotes: "",
      singaporeRelevance: 3,
      factualVerified: false,
      sources: [],
    },
    gates: {
      C_topic: { status: "pending", reviewer: "", decidedAt: null, revisionRounds: 0, reviewMinutes: 0, manualOverride: false, notes: "" },
      F_script: { status: "pending", locked: false, reviewer: "", decidedAt: null, revisionRounds: 0, reviewMinutes: 0, manualOverride: false, notes: "" },
      I_audio: { status: "pending", verifiedAgainstActualAudio: false, reviewer: "", decidedAt: null, revisionRounds: 0, reviewMinutes: 0, manualOverride: false, notes: "" },
      K_avatar: {
        status: "pending",
        reviewer: "",
        decidedAt: null,
        revisionRounds: 0,
        reviewMinutes: 0,
        manualOverride: false,
        notes: "",
        qualityChecks: { identity: false, smartwatchLeft: false, yellowBraceletRight: false, handsAndMic: false, framing: false, lipSync: false },
      },
      M_storyboard: { status: "pending", reviewer: "", decidedAt: null, revisionRounds: 0, reviewMinutes: 0, manualOverride: false, notes: "" },
      O_final: {
        status: "pending",
        reviewer: "",
        decidedAt: null,
        revisionRounds: 0,
        reviewMinutes: 0,
        manualOverride: false,
        notes: "",
        checklist: {
          matchesScriptAndResearch: false,
          durationUnder90s: false,
          noAudioGlitches: false,
          visualsMatchStoryboard: false,
          seanHookClosingAndMiddle: false,
          avatarConsistency: false,
          greenScreenClean: false,
          syncAccurate: false,
          subtitlesReadable: false,
          noArtifactsOrBlankFrames: false,
        },
      },
    },
    script: {
      activeVersion: 1,
      provider: "claude",
      targetWpm: 148,
      hook: "",
      body: "",
      closing: "",
      guidelinesChecked: { singaporeEnglish: false, factualMatch: false, hookBodyClosingFlow: false, under90Seconds: false },
      versions: [],
    },
    voiceover: {
      masterFile: null,
      masterDurationSec: 0,
      timestampsVerified: false,
      rmsGapBeforeLu: 0,
      rmsGapAfterLu: 0,
      hookGainDb: 0,
      endingTrimSec: 0,
      gapSec: 0.28,
      sentences: [],
    },
    avatar: {
      mode: "7s",
      referenceFile: null,
      showInMiddle: false,
      greenScreenSpec: {
        colorMatrix: "BT.709",
        excessLow: 12,
        excessHigh: 30,
        medianBlurPx: 5,
        gaussianSigma: 1,
        codec: "libvpx-vp9 (yuva420p, CRF 14)",
      },
      clips: [],
    },
    storyboard: { version: 1, compositionId: cleanSlug.toUpperCase().replace(/-/g, ""), captionsEndSec: 0, scenes: [] },
    assets: { originalFootage: [], aiVisuals: [] },
    renders: { drafts: [], final: [] },
    metrics: {
      baselineHours: 8,
      byStage: {
        step1_topics: { handsOnMin: 0, waitMin: 0, attempts: 0, failedAttempts: 0, credits: 0 },
        step2_script: { handsOnMin: 0, waitMin: 0, attempts: 0, failedAttempts: 0, credits: 0 },
        step3_voiceover: { handsOnMin: 0, waitMin: 0, attempts: 0, failedAttempts: 0, credits: 0 },
        step4_audioMerge: { handsOnMin: 0, waitMin: 0, attempts: 0, failedAttempts: 0, credits: 0 },
        step5_avatar: { handsOnMin: 0, waitMin: 0, attempts: 0, failedAttempts: 0, credits: 0 },
        step6_storyboard: { handsOnMin: 0, waitMin: 0, attempts: 0, failedAttempts: 0, credits: 0 },
        step7_render: { handsOnMin: 0, waitMin: 0, attempts: 0, failedAttempts: 0, credits: 0 },
        step8_review: { handsOnMin: 0, waitMin: 0, attempts: 0, failedAttempts: 0, credits: 0 },
      },
      creditsByTool: { Claude: 0, "ChatGPT (GPT)": 0, MiniMax: 0, "Google Flow (Omni)": 0, "Claude Code": 0 },
    },
    bottlenecks: [],
    auditLog: [{ timestamp: now, actor: "bydesign", gate: "project", action: "created", note: `Created ${contentId} folder tree.` }],
  };

  return writeManifest(contentId, manifest);
}

export function listTopics() {
  const result = [];
  for (const folder of TOPIC_FOLDERS) {
    const dir = path.join(CONTENT_ROOT, "topics", folder);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir)) {
      if (!file.endsWith(".json")) continue;
      try {
        const data = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
        result.push({ ...data, folder });
      } catch {
        // skip
      }
    }
  }
  return result.sort((a, b) => String(a.id).localeCompare(String(b.id)));
}

export function saveTopic(topic) {
  const safeId = sanitizeId(topic.id);
  const folder = TOPIC_FOLDERS.includes(topic.folder) ? topic.folder : "pending";
  // Remove from other folders first to keep folders mutually exclusive
  for (const f of TOPIC_FOLDERS) {
    const existing = path.join(CONTENT_ROOT, "topics", f, `${safeId}.json`);
    if (fs.existsSync(existing) && f !== folder) {
      fs.unlinkSync(existing);
    }
  }
  const destDir = path.join(CONTENT_ROOT, "topics", folder);
  fs.mkdirSync(destDir, { recursive: true });
  const record = { ...topic, id: safeId, folder, updatedAt: new Date().toISOString() };
  fs.writeFileSync(path.join(destDir, `${safeId}.json`), JSON.stringify(record, null, 2), "utf8");
  return record;
}

export function readContentText(relPath) {
  const target = resolveSafe(CONTENT_ROOT, relPath);
  if (!fs.existsSync(target)) return "";
  return fs.readFileSync(target, "utf8");
}

export function writeContentText(relPath, content) {
  const target = resolveSafe(CONTENT_ROOT, relPath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, String(content ?? ""), "utf8");
  return { path: relPath, bytes: Buffer.byteLength(String(content ?? ""), "utf8") };
}

export function buildTree(rootDir, base = rootDir) {
  if (!fs.existsSync(rootDir)) return [];
  const entries = fs.readdirSync(rootDir, { withFileTypes: true }).sort((a, b) => {
    if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
  const nodes = [];
  for (const entry of entries) {
    if (entry.name === ".gitkeep") continue;
    const full = path.join(rootDir, entry.name);
    const rel = path.relative(base, full).replace(/\\/g, "/");
    if (entry.isDirectory()) {
      nodes.push({ name: entry.name, path: rel, type: "dir", children: buildTree(full, base) });
    } else {
      const stat = fs.statSync(full);
      nodes.push({ name: entry.name, path: rel, type: "file", size: stat.size, modifiedAt: stat.mtime.toISOString() });
    }
  }
  return nodes;
}

export function listDocs() {
  if (!fs.existsSync(DOCS_ROOT)) return [];
  return fs
    .readdirSync(DOCS_ROOT)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((file) => {
      const content = fs.readFileSync(path.join(DOCS_ROOT, file), "utf8");
      const firstHeading = content.match(/^#\s+(.+)$/m);
      return {
        filename: file,
        title: firstHeading ? firstHeading[1].trim() : file.replace(/\.md$/, ""),
        size: Buffer.byteLength(content, "utf8"),
      };
    });
}

export function readDoc(filename) {
  const safeName = path.basename(filename);
  if (!safeName.endsWith(".md")) return null;
  const target = resolveSafe(DOCS_ROOT, safeName);
  if (!fs.existsSync(target)) return null;
  return { filename: safeName, content: fs.readFileSync(target, "utf8") };
}

export function listScripts() {
  if (!fs.existsSync(SCRIPTS_ROOT)) return [];
  return fs
    .readdirSync(SCRIPTS_ROOT, { withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith("."))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((entry) => {
      const file = entry.name;
      const full = path.join(SCRIPTS_ROOT, file);
      const content = fs.readFileSync(full, "utf8");
      const stat = fs.statSync(full);
      return { filename: file, size: stat.size, lines: content.split("\n").length, preview: content.slice(0, 420) };
    });
}
