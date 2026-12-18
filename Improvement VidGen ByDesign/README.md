# Improvement VidGen ByDesign — Modern Editorial Edition

Versi redesign modern dari **By Design Works VidGen Studio** dengan tetap mempertahankan 100% fungsionalitas pipeline, auth (`bydesign` / `@admin123`), sinkronisasi disk `content-production/`, dan **2 tema (Mode Siang & Mode Malam)** yang tersedia baik di halaman **Login** maupun di **header sesudah login**.

## Highlight Redesign
- **Editorial Visual Identity (Zero AI Slop):** kombinasi tipografi **`Instrument Serif`** + **`Plus Jakarta Sans`** + **`JetBrains Mono`** dengan palet Warm Alabaster / Travertine (Mode Siang) dan Smoked Walnut / Obsidian (Mode Malam), aksen Champagne Sand `#cbb18d`.
- **Aset Fotografi Arsitektural Lokal (`web/public/assets/`):**
  - `login-hero.jpg` — full-bleed Japandi warm-oak residence pada split-screen Login
  - `dashboard-banner.jpg` — banner dapur & kabinet custom slate/oak pada Dashboard
  - `storyboard-dock.jpg` — referensi built-in robot vacuum dock dengan overlay *feathered blur box* (`photo-02`) pada Storyboard & Stage Preview
  - `carpentry-materials.jpg` — material board E0 plywood, walnut, travertine & brushed brass pada Topics & Dashboard
- **UI Upgrade:** Hero banner + Bento KPI grid, editorial spotlight cards, Horizontal Gate Stepper (`C → F → I → K → M → O`), Appendix A identity lock strip, komponen visual palette `RDV2`, dan waveform/stage preview yang lebih bersih.

## Menjalankan Lokal

```bash
cd "Improvement VidGen ByDesign/web"
npm install
npm run dev
```

Atau mode production:

```bash
npm run build
npm start
```

> Catatan: jika ingin menjalankan berdampingan dengan `As Is ByDesign VidGen`, set `PORT=4200` pada `.env` (lihat `.env.example`).
