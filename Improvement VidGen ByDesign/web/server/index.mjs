import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cookieParser from "cookie-parser";
import multer from "multer";
import { createSession, destroySession, getSessionFromReq, requireAuth, verifyCredentials } from "./auth.mjs";
import {
  CONTENT_ROOT,
  buildTree,
  createProject,
  getProjectDir,
  listDocs,
  listProjects,
  listScripts,
  listTopics,
  readContentText,
  readDoc,
  readManifest,
  resolveSafe,
  sanitizeId,
  saveTopic,
  writeContentText,
  writeManifest,
} from "./store.mjs";
import { mergeSentenceWavs } from "./wav.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, "..", "dist");
const PORT = Number(process.env.PORT || 4100);

const app = express();
app.use(cookieParser());
app.use(express.json({ limit: "4mb" }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 150 * 1024 * 1024 }, // 150 MB for video drafts / footage
});

// --- Health & Auth ---
app.get("/api/health", (_req, res) => res.json({ status: "ok", mode: "AS-IS" }));

app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body || {};
  if (!verifyCredentials(username, password)) {
    return res.status(401).json({ error: "Username atau password tidak sesuai." });
  }
  const session = createSession(res, String(username).trim());
  return res.json({ authenticated: true, user: { username: session.username, role: session.role } });
});

app.post("/api/auth/logout", (req, res) => {
  destroySession(req, res);
  return res.json({ authenticated: false });
});

app.get("/api/auth/me", (req, res) => {
  const session = getSessionFromReq(req);
  if (!session) return res.json({ authenticated: false, user: null });
  return res.json({ authenticated: true, user: { username: session.username, role: session.role } });
});

// Protect every operational endpoint below
app.use("/api", requireAuth);

// --- Projects ---
app.get("/api/projects", (_req, res) => {
  res.json({ projects: listProjects() });
});

app.post("/api/projects", (req, res) => {
  try {
    const manifest = createProject(req.body || {});
    res.status(201).json({ project: manifest });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/projects/:id", (req, res) => {
  try {
    const manifest = readManifest(req.params.id);
    if (!manifest) return res.status(404).json({ error: "Project not found" });
    return res.json({ project: manifest });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.put("/api/projects/:id", (req, res) => {
  try {
    const existing = readManifest(req.params.id);
    if (!existing) return res.status(404).json({ error: "Project not found" });
    const next = { ...req.body, contentId: existing.contentId };
    const saved = writeManifest(req.params.id, next);
    return res.json({ project: saved });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// --- Approval Gate Decision (with audit log & topic folder routing) ---
app.post("/api/projects/:id/gates/:gateKey", (req, res) => {
  try {
    const manifest = readManifest(req.params.id);
    if (!manifest) return res.status(404).json({ error: "Project not found" });
    const { gateKey } = req.params;
    const allowed = ["C_topic", "F_script", "I_audio", "K_avatar", "M_storyboard", "O_final"];
    if (!allowed.includes(gateKey)) return res.status(400).json({ error: "Invalid gate key" });

    const { status, reviewer, notes, reviewMinutes, manualOverride, locked, verifiedAgainstActualAudio, qualityChecks, checklist } = req.body || {};
    const prev = manifest.gates[gateKey] || {};
    const nextStatus = status || prev.status || "pending";
    const revisionRounds = nextStatus === "revise" ? (prev.revisionRounds || 0) + 1 : prev.revisionRounds || 0;

    manifest.gates[gateKey] = {
      ...prev,
      status: nextStatus,
      reviewer: reviewer || req.user.username,
      decidedAt: new Date().toISOString(),
      revisionRounds,
      reviewMinutes: typeof reviewMinutes === "number" ? reviewMinutes : prev.reviewMinutes || 0,
      manualOverride: Boolean(manualOverride),
      notes: typeof notes === "string" ? notes : prev.notes || "",
      ...(typeof locked === "boolean" ? { locked } : {}),
      ...(typeof verifiedAgainstActualAudio === "boolean" ? { verifiedAgainstActualAudio } : {}),
      ...(qualityChecks ? { qualityChecks } : {}),
      ...(checklist ? { checklist } : {}),
    };

    // Route linked topic folder automatically on Gate C
    if (gateKey === "C_topic" && manifest.topic?.id) {
      const folder = nextStatus === "approved" ? "checked" : nextStatus === "rejected" || nextStatus === "revise" ? "rejected-or-needs-review" : "pending";
      manifest.topic.folder = folder;
      const topics = listTopics();
      const found = topics.find((t) => t.id === manifest.topic.id);
      if (found) saveTopic({ ...found, folder, reviewer: reviewer || req.user.username });
    }

    // Enforce lock flag sync on Gate F
    if (gateKey === "F_script" && nextStatus === "approved" && locked !== false) {
      manifest.gates.F_script.locked = true;
    }

    // Enforce timestamps verification flag sync on Gate I
    if (gateKey === "I_audio" && typeof verifiedAgainstActualAudio === "boolean") {
      manifest.voiceover.timestampsVerified = verifiedAgainstActualAudio;
    }

    manifest.auditLog = [
      ...(manifest.auditLog || []),
      {
        timestamp: new Date().toISOString(),
        actor: reviewer || req.user.username,
        gate: gateKey,
        action: manualOverride ? `${nextStatus} (override)` : nextStatus,
        note: notes || `Updated ${gateKey} -> ${nextStatus}`,
      },
    ];

    const saved = writeManifest(req.params.id, manifest);
    return res.json({ project: saved });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// --- Topics, Playbook & Guidelines ---
app.get("/api/topics", (_req, res) => {
  res.json({ topics: listTopics() });
});

app.post("/api/topics", (req, res) => {
  try {
    const topic = req.body || {};
    if (!topic.id) {
      const all = listTopics();
      const maxNum = all.reduce((m, t) => {
        const match = String(t.id).match(/(\d+)$/);
        return match ? Math.max(m, Number(match[1])) : m;
      }, 0);
      topic.id = `TOPIC-${String(maxNum + 1).padStart(3, "0")}`;
    }
    const saved = saveTopic(topic);
    res.status(201).json({ topic: saved });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put("/api/topics/:id", (req, res) => {
  try {
    const saved = saveTopic({ ...req.body, id: req.params.id });
    res.json({ topic: saved });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/playbook", (_req, res) => {
  res.json({
    playbook: readContentText("playbook/seans-content-playbook.md"),
    guidelines: readContentText("guidelines/seans-copywriting-guidelines.md"),
  });
});

app.put("/api/playbook", (req, res) => {
  try {
    const { kind, content } = req.body || {};
    const target = kind === "guidelines" ? "guidelines/seans-copywriting-guidelines.md" : "playbook/seans-content-playbook.md";
    const result = writeContentText(target, content);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- Real Audio Upload for Sentence-Level VO ---
app.post("/api/projects/:id/voiceover/sentences/:code/audio", upload.single("audio"), (req, res) => {
  try {
    const manifest = readManifest(req.params.id);
    if (!manifest) return res.status(404).json({ error: "Project not found" });
    if (!req.file) return res.status(400).json({ error: "No audio file uploaded" });

    const code = sanitizeId(req.params.code);
    const ext = path.extname(req.file.originalname || ".wav").toLowerCase();
    const safeExt = [".wav", ".mp3", ".m4a", ".webm", ".ogg"].includes(ext) ? ext : ".wav";
    const relFile = `03_voiceover/sentences/${code}${safeExt}`;
    const absFile = resolveSafe(getProjectDir(req.params.id), relFile);
    fs.mkdirSync(path.dirname(absFile), { recursive: true });
    fs.writeFileSync(absFile, req.file.buffer);

    const sentence = (manifest.voiceover.sentences || []).find((s) => s.code === code);
    if (sentence) {
      sentence.audioFile = relFile;
      sentence.attempts = (sentence.attempts || 0) + 1;
      sentence.status = sentence.status === "approved" ? "approved" : "generated";
    }
    manifest.auditLog.push({
      timestamp: new Date().toISOString(),
      actor: req.user.username,
      gate: "step3_voiceover",
      action: "audio_uploaded",
      note: `Uploaded ${relFile} (${Math.round(req.file.size / 1024)} KB).`,
    });

    const saved = writeManifest(req.params.id, manifest);
    return res.json({ project: saved, file: relFile });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// --- Native Pure-JS WAV Merge + RMS Phrase Levelling (±6 dB) ---
app.post("/api/projects/:id/voiceover/merge", (req, res) => {
  try {
    const manifest = readManifest(req.params.id);
    if (!manifest) return res.status(404).json({ error: "Project not found" });
    const dir = getProjectDir(req.params.id);
    const sentences = [...(manifest.voiceover.sentences || [])].sort((a, b) => a.index - b.index);
    const gapSec = Number(req.body?.gapSec ?? manifest.voiceover.gapSec ?? 0.28);
    const endingTrimSec = Number(req.body?.endingTrimSec ?? manifest.voiceover.endingTrimSec ?? 0);

    const wavClips = [];
    const skipped = [];
    for (const s of sentences) {
      if (!s.audioFile) {
        skipped.push(s.code);
        continue;
      }
      const abs = resolveSafe(dir, s.audioFile);
      if (!fs.existsSync(abs) || !abs.toLowerCase().endsWith(".wav")) {
        skipped.push(`${s.code} (non-WAV)`);
        continue;
      }
      wavClips.push({ code: s.code, buffer: fs.readFileSync(abs) });
    }

    if (!wavClips.length) {
      return res.status(400).json({
        error: "Belum ada klip .wav yang di-upload atau direkam. Upload/rekam klip WAV terlebih dahulu, atau gunakan scripts/build-vo.py untuk MP3/M4A via FFmpeg.",
        skipped,
      });
    }

    const result = mergeSentenceWavs(wavClips, { gapSec, endingTrimSec });
    const outRel = "03_voiceover/master.wav";
    const outAbs = resolveSafe(dir, outRel);
    fs.writeFileSync(outAbs, result.wavBuffer);

    for (const t of result.timings) {
      const target = manifest.voiceover.sentences.find((s) => s.code === t.code);
      if (target) {
        target.start = t.start;
        target.end = t.end;
      }
    }

    manifest.voiceover.masterFile = outRel;
    manifest.voiceover.masterDurationSec = result.durationSec;
    manifest.voiceover.rmsGapBeforeLu = result.rmsGapBefore;
    manifest.voiceover.rmsGapAfterLu = result.rmsGapAfter;
    manifest.voiceover.gapSec = gapSec;
    manifest.voiceover.endingTrimSec = endingTrimSec;
    manifest.actualDurationSec = result.durationSec;

    manifest.auditLog.push({
      timestamp: new Date().toISOString(),
      actor: req.user.username,
      gate: "step4_audioMerge",
      action: "master_merged",
      note: `Merged ${wavClips.length} WAV clips -> master.wav (${result.durationSec}s, RMS gap ${result.rmsGapBefore} -> ${result.rmsGapAfter} dB).`,
    });

    const saved = writeManifest(req.params.id, manifest);
    return res.json({ project: saved, merged: wavClips.length, skipped, result: { durationSec: result.durationSec, rmsGapBefore: result.rmsGapBefore, rmsGapAfter: result.rmsGapAfter } });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// --- Generic Asset / Reference / Avatar Clip / Render Upload ---
app.post("/api/projects/:id/upload", upload.single("file"), (req, res) => {
  try {
    const manifest = readManifest(req.params.id);
    if (!manifest) return res.status(404).json({ error: "Project not found" });
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const { category, slot } = req.body || {};
    const folderMap = {
      avatar_ref: "04_avatar/reference",
      avatar_clip: "04_avatar/clips",
      avatar_prompt: "04_avatar/prompts",
      original_footage: "05_assets/original-footage",
      ai_visual: "05_assets/ai-visuals",
      render_draft: "07_render/drafts",
      render_final: "07_render/final",
    };
    const subdir = folderMap[category];
    if (!subdir) return res.status(400).json({ error: "Invalid upload category" });

    const safeBase = path.basename(req.file.originalname || "upload.bin").replace(/[^a-zA-Z0-9._-]/g, "_");
    const relPath = `${subdir}/${safeBase}`;
    const absPath = resolveSafe(getProjectDir(req.params.id), relPath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, req.file.buffer);

    if (category === "avatar_ref") {
      manifest.avatar.referenceFile = relPath;
    } else if (category === "avatar_clip" && slot) {
      const clip = (manifest.avatar.clips || []).find((c) => c.id === slot);
      if (clip) {
        clip.videoFile = relPath;
        clip.attempts = (clip.attempts || 0) + 1;
        clip.status = "pending";
      }
    } else if (category === "original_footage") {
      manifest.assets.originalFootage.push({
        slot: slot || `footage-${manifest.assets.originalFootage.length + 1}`,
        filename: safeBase,
        path: relPath,
        blurBoxes: [],
        sketchPaper: false,
        uploaded: true,
      });
    } else if (category === "ai_visual") {
      manifest.assets.aiVisuals.push({
        slot: slot || `ai-${manifest.assets.aiVisuals.length + 1}`,
        filename: safeBase,
        path: relPath,
        notes: "",
        uploaded: true,
      });
    } else if (category === "render_draft") {
      manifest.renders.drafts.push({
        filename: safeBase,
        path: relPath,
        createdAt: new Date().toISOString(),
        durationSec: manifest.actualDurationSec || 0,
        frames: Math.round((manifest.actualDurationSec || 0) * 30),
        fps: 30,
        resolution: "1080x1920",
        codec: "h264 (crf=18)",
        clippingDetected: false,
        command: `npx remotion render RDV2 out/${safeBase} --codec=h264 --crf=18`,
        notes: "Uploaded via studio.",
      });
    } else if (category === "render_final") {
      manifest.renders.final.push({
        filename: safeBase,
        path: relPath,
        approvedAt: new Date().toISOString(),
        durationSec: manifest.actualDurationSec || 0,
      });
    }

    manifest.auditLog.push({
      timestamp: new Date().toISOString(),
      actor: req.user.username,
      gate: category,
      action: "file_uploaded",
      note: `Saved ${relPath}`,
    });
    const saved = writeManifest(req.params.id, manifest);
    return res.json({ project: saved, path: relPath });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// Save Appendix A prompt text to 04_avatar/prompts/
app.post("/api/projects/:id/avatar/prompts", (req, res) => {
  try {
    const manifest = readManifest(req.params.id);
    if (!manifest) return res.status(404).json({ error: "Project not found" });
    const { clipId, prompt } = req.body || {};
    const safeClip = sanitizeId(clipId || "clip");
    const relPath = `04_avatar/prompts/${safeClip}.txt`;
    const absPath = resolveSafe(getProjectDir(req.params.id), relPath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, String(prompt || ""), "utf8");
    res.json({ saved: relPath });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Serve actual files inside content-production safely (audio/video/image preview & download)
app.get("/api/files", (req, res) => {
  try {
    const rel = String(req.query.path || "");
    if (!rel) return res.status(400).json({ error: "Missing path query" });
    const abs = resolveSafe(CONTENT_ROOT, rel);
    if (!fs.existsSync(abs) || fs.statSync(abs).isDirectory()) {
      return res.status(404).json({ error: "File not found" });
    }
    return res.sendFile(abs);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// Folder tree & scripts list
app.get("/api/tree", (_req, res) => {
  res.json({ root: "content-production", tree: buildTree(CONTENT_ROOT), scripts: listScripts() });
});

// Docs viewer API
app.get("/api/docs", (_req, res) => {
  res.json({ docs: listDocs() });
});

app.get("/api/docs/:filename", (req, res) => {
  const doc = readDoc(req.params.filename);
  if (!doc) return res.status(404).json({ error: "Document not found" });
  return res.json(doc);
});

// Serve built Vite SPA in production
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get("*", (req, res) => {
    if (req.path.startsWith("/api/")) return res.status(404).json({ error: "API route not found" });
    return res.sendFile(path.join(DIST_DIR, "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`By Design Works — VidGen Studio (Improvement Edition) listening on http://localhost:${PORT}`);
});
