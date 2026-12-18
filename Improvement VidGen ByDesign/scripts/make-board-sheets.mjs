#!/usr/bin/env node
/**
 * make-board-sheets.mjs — Storyboard Contact Sheet Builder Reference Helper
 * Matches Robot Dock v2 PDF p. 19 (12 panels of 500 frames each for RDV2Board).
 */
import fs from "node:fs";
import path from "node:path";

const stillsDir = process.argv[2] || "out/board-stills";
const outManifest = process.argv[3] || "out/board-sheets/index.json";

const files = fs.existsSync(stillsDir)
  ? fs.readdirSync(stillsDir).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort()
  : [];

const sheets = [];
for (let i = 0; i < files.length; i += 4) {
  sheets.push({
    sheet: `sheet-${String(sheets.length + 1).padStart(2, "0")}`,
    panels: files.slice(i, i + 4),
  });
}

fs.mkdirSync(path.dirname(outManifest), { recursive: true });
fs.writeFileSync(outManifest, JSON.stringify({ totalPanels: files.length, sheets }, null, 2), "utf8");
console.log(`Built ${sheets.length} contact sheet manifests -> ${outManifest}`);
