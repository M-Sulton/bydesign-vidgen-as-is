#!/usr/bin/env node
/**
 * render-stills.mjs — Headless Still Frame Renderer Reference Helper
 * Matches Robot Dock v2 PDF p. 19:
 *   COMP=RDV2 node scripts/render-stills.mjs <outDir> <frame1,frame2,...>
 */
import fs from "node:fs";
import path from "node:path";

const compId = process.env.COMP || "RDV2";
const outDir = process.argv[2] || "out/stills";
const framesArg = process.argv[3] || "0,150,450,900,1400";
const frames = framesArg.split(",").map((n) => Number(n.trim())).filter(Number.isFinite);

fs.mkdirSync(outDir, { recursive: true });
console.log(`Would render ${frames.length} stills for composition "${compId}" -> ${outDir}`);
console.log("Frames:", frames.join(", "));
console.log("Requires @remotion/renderer + @remotion/bundler + headless Chromium in /opt/pw-browsers.");
