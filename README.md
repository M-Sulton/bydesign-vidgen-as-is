# By Design Works — VidGen Production Pipeline

Clone **AS-IS** dari alur produksi konten video berbasis AI milik **By Design Works** (`https://bydesignworks.com/`) sesuai dokumen *AI Content Production Workflow (Updated)*, lengkap dengan web studio internal, dokumentasi reproduksi pipeline end-to-end, skrip referensi Robot Dock v2, dan struktur folder `content-production/`.

---

## Struktur Folder Utama

```text
.
├── As Is ByDesign VidGen/          # Folder utama 1: Clone 100% workflow AS-IS
│   ├── docs/                       # Dokumentasi lengkap "How to Reproduce This Flow Pipeline"
│   ├── content-production/         # Struktur folder Section 5 dari PDF (sinkron live dengan web app)
│   ├── scripts/                    # Skrip referensi pipeline Robot Dock v2 (Python & Node.js)
│   └── web/                        # Web studio internal (Auth, Dashboard, Approval Gates, Voice-Over, Avatar, Storyboard, Render Preview, Metrics, Docs)
├── Improvement VidGen ByDesign/    # Folder utama 2: Dikosongkan (untuk pembahasan iterasi berikutnya)
├── bahan/                          # Dokumen sumber referensi workflow PDF
└── .gitignore
```

---

## Quick Start — Web Studio (`As Is ByDesign VidGen/web`)

### 1. Install Dependencies

```bash
cd "As Is ByDesign VidGen/web"
npm install
```

### 2. Jalankan Mode Development

```bash
npm run dev
```

- Frontend (Vite): `http://localhost:5173`
- Backend API (Express): `http://localhost:4100`

### 3. Atau Build & Jalankan Production Server

```bash
npm run build
npm start
```

Buka `http://localhost:4100`.

### Default Login (Internal Simple Auth)

- **Username:** `bydesign`
- **Password:** `@admin123`

> Dapat diubah kapan saja melalui environment variable `STUDIO_USERNAME`, `STUDIO_PASSWORD`, dan `SESSION_SECRET` (lihat `As Is ByDesign VidGen/web/.env.example`).

---

## Modul Utama Web Studio

| Route | Modul | Fungsi |
| :--- | :--- | :--- |
| `/login` | Sign In | Autentikasi server-side (`HttpOnly` cookie, timing-safe check) |
| `/` | Dashboard | Flow diagram interaktif (node A–P), KPI durasi ≤90s, status gate, matriks tools, baseline metrik |
| `/approvals` | Approval Hub | Semua 6 Human Approval Gate (`C`, `F`, `I`, `K`, `M`, `O`) dengan audit log, revisi, dan manual override |
| `/topics` | Step 1 — Topics | Sean's Content Playbook, kredibilitas & relevansi audiens SG, routing `pending/` · `checked/` · `rejected-or-needs-review/` |
| `/script` | Step 2 — Script | Editor Hook/Body/Closing, komparasi Claude vs GPT, versioning, meter ≤90s, Lock Script |
| `/voiceover` | Steps 3–4 — Voice-Over | Split kalimat, upload/rekam/audition per kalimat, retry bertarget, WAV merge + RMS levelling (±6 dB), `timestamps.csv` & `timing.ts` |
| `/avatar` | Step 5 — Avatar | Reference image Sean, mode `7s` vs eksperimen `15s`, prompt generator verbatim **Appendix A**, spec green-screen BT.709 |
| `/storyboard` | Step 6 — Storyboard | Format 6 kolom (12 panel Robot Dock v2), manajer aset & blur boxes, prioritas footage asli vs AI/SVG |
| `/render` | Steps 7–8 — Render | Simulator stage vertikal `9:16` (`1080×1920`), command Remotion CLI, upload draft/final, checklist 10 poin verbatim |
| `/metrics` | Metrics & Baseline | Success measures Phase 1 (hands-on vs wait, kredit, regeneration rate), bottleneck & 4 gap ad-hoc PDF hal. 20 |
| `/assets-manifest` | Assets & Manifest | Browser folder live `content-production/`, live `manifest.json`, dan indeks skrip |
| `/docs` | Docs Viewer | Membaca seluruh dokumentasi `As Is ByDesign VidGen/docs/` langsung di dalam aplikasi |

---

## Dokumentasi Reproduksi Pipeline

Mulai dari [As Is ByDesign VidGen/docs/00-overview.md](./As%20Is%20ByDesign%20VidGen/docs/00-overview.md) atau baca langsung melalui menu **Docs** di web studio:

1. `00-overview.md` — Ringkasan, owner (`Ruth` / `Sean` / `Andre`), operating requirements
2. `01-as-is-workflow-guide.md` — Panduan lengkap Step 1–8 & seluruh Approval Gate
3. `02-tools-and-environment.md` — Tabel tools, versi stack Robot Dock v2, dan catatan container reset
4. `03-appendix-a-avatar-prompt.md` — Template prompt Google Flow 7s verbatim (Appendix A) + panduan eksperimen 15s
5. `04-robot-dock-v2-reference.md` — Referensi teknis lengkap 10 subsistem Robot Dock v2 & ad-hoc gaps
6. `05-folder-and-manifest-spec.md` — Spesifikasi struktur folder Section 5 & skema `manifest.json`
7. `06-reproduce-checklist.md` — Checklist reproduksi manual end-to-end & template pengukuran Phase 1
8. `07-engineering-exploration-brief.md` — Pertanyaan eksplorasi Section 6, prinsip hybrid Section 7, & brief onboarding Section 8

---

## Design Reference

Visual language mengacu langsung pada identitas `https://bydesignworks.com/`:
- Accent Sand / Champagne Timber: `#cbb18d`
- Architectural Slate: `#41484f`
- High-Contrast Anchor: `#000000` / `#0f1113`
- Surface Canvas: `#ffffff` & Warm Plaster `#f7f5f1`
- Typography: `Roboto`, `Roboto Condensed`, `JetBrains Mono`
- Wordmark geometris tipis `BY DESIGN` & sudut arsitektural bersih (hairline borders, tanpa gradient/glassmorphism).

---

## Catatan Deployment

Sesuai instruksi, repositori ini **belum di-deploy ke VPS**. Seluruh web app berjalan lokal dan dapat dijalankan mandiri.
