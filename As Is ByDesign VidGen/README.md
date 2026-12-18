# As Is ByDesign VidGen

Implementasi referensi **100% AS-IS** dari dokumen *AI Content Production Workflow — AI Content only* (20 halaman), mencakup:

- `docs/` — Dokumentasi lengkap **How to Reproduce This Flow Pipeline**
- `content-production/` — Struktur folder standar dari Section 5 PDF (sudah diisi sample `CONTENT-001_robot-dock-v2`)
- `scripts/` — Skrip pipeline referensi Robot Dock v2 (Python & Node.js)
- `web/` — Web Studio internal dengan auth (`bydesign` / `@admin123`), Dashboard, Approval Hub, Voice-Over Studio, Avatar Studio, Storyboard, Render Preview, Metrics, Manifest Browser, dan Docs Viewer

Lihat panduan lengkap di [`docs/00-overview.md`](./docs/00-overview.md) atau jalankan web studio:

```bash
cd web
npm install
npm run dev
```
