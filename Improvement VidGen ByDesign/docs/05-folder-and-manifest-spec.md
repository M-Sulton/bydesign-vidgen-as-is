# 05 — Folder System & `manifest.json` Specification

Berdasarkan **Section 5 (Suggested folder system — TO-BE, not currently implemented)** pada PDF halaman 7–8.  
Web studio di repositori ini **secara aktif membaca dan menulis** struktur folder ini di disk.

---

## 1. Exact Directory Structure

```text
content-production/
├── playbook/
│   └── seans-content-playbook.md
├── guidelines/
│   └── seans-copywriting-guidelines.md
├── topics/
│   ├── pending/
│   ├── checked/
│   └── rejected-or-needs-review/
└── production/
    └── CONTENT-001_topic-slug/
        ├── 01_research/
        ├── 02_script/
        ├── 03_voiceover/
        │   ├── sentences/
        │   │   ├── 001.wav
        │   │   └── 002.wav
        │   ├── master.wav
        │   └── timestamps.csv
        ├── 04_avatar/
        │   ├── reference/
        │   ├── prompts/
        │   └── clips/
        ├── 05_assets/
        │   ├── original-footage/
        │   └── ai-visuals/
        ├── 06_storyboard/
        ├── 07_render/
        │   ├── drafts/
        │   └── final/
        └── manifest.json
```

---

## 2. Naming & Versioning Conventions

1. **One content ID per topic** — contoh: `CONTENT-001_robot-dock-v2`, `CONTENT-002_kitchen-island-clearance`.
2. **Numbered sentence & avatar files** — `001.wav`, `002.wav`, dst.; `clip-01-hook.mp4`, `clip-02-closing.mp4`.
3. **Versioned scripts & storyboards** — simpan sebagai `v1`, `v2`, `v3` tanpa menimpa versi approved terakhir.
4. **One approved master audio file** — `03_voiceover/master.wav` + `timestamps.csv` dari audio aktual.
5. **Traceability via `manifest.json`** — mencatat status semua approval gate (`C`, `F`, `I`, `K`, `M`, `O`), path aset, versi, timing, konsumsi kredit, dan riwayat revisi.
6. **Pisahkan draft/rejected dari approved** — topik ditolak masuk ke `rejected-or-needs-review/`, render draft di `07_render/drafts/`, render final di `07_render/final/`.

---

## 3. `manifest.json` Schema (Used by Web Studio)

```json
{
  "contentId": "CONTENT-001_robot-dock-v2",
  "slug": "robot-dock-v2",
  "title": "Plan Your Robot Vacuum Dock Before Carpentry Starts",
  "audience": "Singapore homeowners (HDB / Condo / Landed)",
  "language": "Natural English (Singapore audience)",
  "maxDurationSec": 90,
  "actualDurationSec": 53.739,
  "createdAt": "2026-12-18T00:00:00.000Z",
  "updatedAt": "2026-12-18T00:00:00.000Z",
  "owners": {
    "workflow": "Ruth",
    "presenter": "Sean",
    "reviewer": "Andre"
  },
  "topic": { "id": "TOPIC-001", "status": "checked", "sources": [] },
  "gates": {
    "C_topic": { "status": "approved", "reviewer": "Andre", "revisionRounds": 1, "reviewMinutes": 12 },
    "F_script": { "status": "approved", "locked": true },
    "I_audio": { "status": "approved", "verifiedAgainstActualAudio": true },
    "K_avatar": { "status": "pending" },
    "M_storyboard": { "status": "pending" },
    "O_final": { "status": "pending", "checklist": {} }
  },
  "script": { "activeVersion": 2, "provider": "gpt", "versions": [] },
  "voiceover": { "sentences": [], "masterFile": null, "timestampsVerified": false },
  "avatar": { "mode": "7s", "referenceFile": null, "clips": [] },
  "storyboard": { "version": 1, "scenes": [] },
  "assets": { "originalFootage": [], "aiVisuals": [] },
  "renders": { "drafts": [], "final": [] },
  "metrics": { "byStage": {}, "creditsByTool": {} },
  "auditLog": []
}
```
