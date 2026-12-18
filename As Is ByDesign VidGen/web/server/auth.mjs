import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SESSION_FILE = path.resolve(__dirname, "..", ".sessions.json");
const COOKIE_NAME = "bd_studio_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

const STUDIO_USERNAME = process.env.STUDIO_USERNAME || "bydesign";
const STUDIO_PASSWORD = process.env.STUDIO_PASSWORD || "@admin123";

function sha256(str) {
  return crypto.createHash("sha256").update(String(str), "utf8").digest();
}

function safeEqual(a, b) {
  const ha = sha256(a);
  const hb = sha256(b);
  return crypto.timingSafeEqual(ha, hb);
}

function loadSessions() {
  try {
    if (!fs.existsSync(SESSION_FILE)) return {};
    const raw = JSON.parse(fs.readFileSync(SESSION_FILE, "utf8"));
    const now = Date.now();
    const cleaned = {};
    for (const [k, v] of Object.entries(raw || {})) {
      if (v && typeof v.expiresAt === "number" && v.expiresAt > now) {
        cleaned[k] = v;
      }
    }
    return cleaned;
  } catch {
    return {};
  }
}

function saveSessions(sessions) {
  try {
    fs.writeFileSync(SESSION_FILE, JSON.stringify(sessions, null, 2), "utf8");
  } catch {
    // Non-fatal in ephemeral containers
  }
}

let sessions = loadSessions();

export function verifyCredentials(username, password) {
  if (typeof username !== "string" || typeof password !== "string") return false;
  const userOk = safeEqual(username.trim(), STUDIO_USERNAME);
  const passOk = safeEqual(password, STUDIO_PASSWORD);
  return userOk && passOk;
}

export function createSession(res, username) {
  const token = crypto.randomBytes(32).toString("hex");
  const now = Date.now();
  const session = {
    username,
    role: "Studio Operator",
    createdAt: new Date(now).toISOString(),
    expiresAt: now + SESSION_TTL_MS,
  };
  sessions[token] = session;
  saveSessions(sessions);

  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.FORCE_SECURE_COOKIE === "true",
    maxAge: SESSION_TTL_MS,
    path: "/",
  });
  return session;
}

export function getSessionFromReq(req) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token || typeof token !== "string") return null;
  const session = sessions[token];
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    delete sessions[token];
    saveSessions(sessions);
    return null;
  }
  return session;
}

export function destroySession(req, res) {
  const token = req.cookies?.[COOKIE_NAME];
  if (token && sessions[token]) {
    delete sessions[token];
    saveSessions(sessions);
  }
  res.clearCookie(COOKIE_NAME, { path: "/" });
}

export function requireAuth(req, res, next) {
  const session = getSessionFromReq(req);
  if (!session) {
    return res.status(401).json({ error: "Authentication required" });
  }
  req.user = session;
  return next();
}
