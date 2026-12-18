# 02 — Tools, Responsibilities & Environment

Referensi gabungan dari **Section 3 (Tools and responsibilities)** dan tabel **Environment and versions (Robot Dock v2)** pada PDF halaman 2 dan 13–14.

---

## 1. Tools and Responsibilities Matrix (AS-IS)

| Tool / Person | Role in the Current Workflow |
| :--- | :--- |
| **Sean's playbook** | Source of content topics |
| **Claude** | Topic research, credibility checks, script drafting, audio assembly and timestamps |
| **ChatGPT (GPT)** | Alternative scriptwriting tool; currently perceived as more natural, but requires testing |
| **MiniMax** | Voice-over generation using Sean's voice |
| **Google Flow (Omni)** | Generate Sean's talking-avatar clips from a reference image |
| **Claude Code** | Storyboarding, visual production, animation, transitions, compositing, subtitles and final rendering |
| **Human reviewer** | Editorial decisions, approvals, creative direction and quality control |
| **AI Engineer** | Reproduce the workflow, investigate improvements and design the hybrid automation system |

---

## 2. Environment and Versions (Robot Dock v2 Technical Reference)

| Item | Version / Source in Reference Container |
| :--- | :--- |
| **Runtime** | Cloud Linux container; Node `v22.23.5`; Python `3` |
| **Remotion** | `remotion`, `@remotion/cli`, `@remotion/renderer`, `@remotion/transitions` **`4.0.536`** (from `package-lock.json`) |
| **React** | **`19.3.1`** |
| **TypeScript** | **`7.0.2`** (`npx tsc --noEmit` as the typecheck) |
| **Other Remotion packages** | `@remotion/fonts` is used. `@remotion/media-utils`, `@remotion/motion-blur`, and `@remotion/google-fonts` are installed, but **Unconfirmed** whether this reel uses them. |
| **Fonts** | `@fontsource` **Inter**, **Inter Tight**, and **JetBrains Mono**, copied to `public/fonts/*.woff2` and loaded with `@remotion/fonts` (`src/fonts.ts`) |
| **Browser** | Pre-installed Playwright headless Chromium in `/opt/pw-browsers`. `remotion.config.ts` and `scripts/render-stills.mjs` find it by folder name. |
| **FFmpeg** | System `ffmpeg`/`ffprobe` **`6.1.1`** |
| **Python libraries** | `numpy 2.5.3`, `Pillow 13.0.0`, `OpenCV` (`opencv-python-headless 5.0.0`) |

---

## 3. Important Container Reset Warning

Menurut PDF halaman 14, reset container cloud menghapus:
- `node_modules/`
- Instalasi Python OpenCV (`opencv-python-headless`)
- `out/`
- `public/footage/_inbox/`

Sebelum melanjutkan pekerjaan di environment container tersebut, wajib menjalankan ulang:

```bash
npm ci
pip install opencv-python-headless numpy pillow
```

> **Kehilangan aset asli:** File MP4 green-screen original Sean yang dulu berada di `public/footage/_inbox/` **sudah hilang** dan hanya versi hasil keying (`.webm` + `.png`) yang tersimpan di git. Untuk melakukan re-keying dari awal, file original harus di-upload ulang.

---

## 4. Legend of Execution Labels ("Who" lines)

- **Claude Code:** Claude memutuskan timing dan menulis kode atau perintah terminal.
- **Script:** Skrip kustom yang disimpan rapi di repositori (`scripts/`).
- **Ad-hoc:** Perintah atau kode yang dijalankan satu kali di terminal dan **tidak** disimpan ke repo. Tidak dapat di-reproduce langsung dari repo tanpa dijalankan/ditulis ulang.
- **External:** Tool atau library pihak ketiga.
