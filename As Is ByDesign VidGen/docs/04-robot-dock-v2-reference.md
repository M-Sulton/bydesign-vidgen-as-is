# 04 — Robot Dock v2 Reel: Technical Workflow Reference

Dokumentasi lengkap dari seluruh **10 subsistem teknis** pada referensi implementasi nyata **Robot Dock v2** (PDF halaman 12–20). Ini adalah acuan persis untuk mereproduksi video dengan *Claude Code + Remotion 4 + FFmpeg + OpenCV*.

---

## 1. Video Composition and Rendering

- **Tool:** Remotion 4 (`4.0.536`) — React components yang digambar frame per frame di headless Chromium.
- **Composition:**
  - `src/Root.tsx` mendaftarkan composition **`RDV2`**: **`1080×1920`**, **`30 fps`**, durasi `f(END) = 1612` frames (`~53.73s`).
  - `src/reels/rdv2/Reel.tsx` menumpuk 5 layer utama dari belakang ke depan:
    1. Colour palette (`PaletteProvider DARK`)
    2. Breathing dot background (`DotField`)
    3. `TransitionSeries` berisi **10 komponen scene**
    4. Captions (`Captions.tsx`), track voice-over, sound-effects layer (`Sfx.tsx`), dan `FilmGrain`
  - Komponen scene terbagi di `TestScenes.tsx` (hook s.d. scene `03`) dan `FinalScenes.tsx` (scene `04` s.d. `CTA`).
- **Who:** Claude Code menulis seluruh TSX. Remotion adalah tool eksternal.
- **Limitations:**
  - Setiap scene di-hardcode dengan koordinat pixel tetap (tidak ada layout engine atau template system).
  - Waktu di-hardcode sebagai angka detik di `timing.ts`, `CUE`, dan `CUE2`.
  - Setelah penggantian hook baru, timestamp setelah `4.15 s` masih memakai detik voice-over lama dan digeser oleh fungsi `at()` — bekerja, namun membingungkan untuk dibaca.

---

## 2. Voice-Over Merging and Audio Processing

- **Tools:** FFmpeg (`atrim`, `concat`, `volume`, `apad`, `afade`, `alimiter`) dan `numpy`.
- **Evolusi File Audio:**

| File | Isi | Cara Pembuatan |
| :--- | :--- | :--- |
| `voiceover.mp3` | Bacaan original | Konversi dari MP3 yang di-upload |
| `voiceover-v2.mp3` | Hook baru (`+2.3 dB`) dipad sampai `3.15 s`, lalu audio original mulai `4.15 s` | **Ad-hoc ffmpeg command** (tidak tersimpan / tidak reproducible dari repo) |
| `voiceover-v3.mp3` (final) | `v2` sampai `46.93 s`, lalu `src/sean-ending.mp3` dengan `0.025 s` pertama dipotong, lalu setiap frasa di-level | **Script:** `scripts/rdv2/build-vo.py` |

- **Cara kerja levelling (`build-vo.py`):**
  1. Mendeteksi frasa dari frame RMS `20 ms` (threshold bicara di atas `−40 dBFS`).
  2. Mengubah gain tiap frasa menuju nilai **median**, dibatasi maksimum **`±6 dB`**, dan perpindahan gain dilakukan **hanya di dalam jeda/pause**.
  3. FFmpeg `alimiter` membatasi puncak (peak).
  4. **Hasil:** selisih antara frasa paling pelan dan paling keras turun dari **`6.2 LU` ke `1.9 LU`** (diukur ad-hoc memakai `ffmpeg ebur128`).
- **Sound Effects (SFX):**
  - Disintesis dengan kode oleh `scripts/rdv2/make-sfx.py` (`numpy` → WAV → MP3 via FFmpeg). Tidak memakai stock library.
  - Sebagian efek disalin dari output `scripts/hdb-casetrust/make-sfx.py`.
  - Ditempatkan oleh `src/reels/rdv2/Sfx.tsx` memakai `<Html5Audio>` di dalam `<Sequence>` pada volume tetap.
- **Limitations:**
  - Levelling berbasis RMS, bukan LUFS. Belum ada EQ / tone matching antar rekaman mikrofon yang berbeda.
  - Gain hook diatur manual (`+2.3 dB`).
  - Sempat terjadi clipping 1 kali (SFX pada detik `19.88 s`), diperbaiki dengan menurunkan volume efek tersebut.

---

## 3. Audio Timestamp Extraction and Synchronization

- **Tools:** FFmpeg `silencedetect` (deteksi jeda) & `ebur128` (loudness), plus `numpy` (energy envelopes, spectral syllable peaks, cross-correlation).
- **Metode:**
  - **Phrase times:** dicari dari jeda sekitar `−30` s.d. `−35 dB` dengan durasi minimum `0.1–0.15 s`, lalu dimasukkan manual ke `PHRASES` di `timing.ts`.
  - **Word cues (`CUE`, `CUE2`):** diestimasi oleh Claude dari letak suku kata di dalam tiap frasa.
  - **Water section (final fix):** puncak suku kata dihitung dari energi frekuensi **`300–2500 Hz`** per segmen bicara, lalu dicocokkan manual dengan naskah.
  - **Clip-to-voice alignment:** klip Sean ditempatkan di timeline dengan cross-correlation *loudness envelopes*. File MP3 ending baru ditemukan tertinggal **`0.025 s`** dari suara videonya (sehingga `0.025 s` awal dipotong di `build-vo.py`).
- **Who:** **All ad-hoc.** Tidak ada kode analisis yang tersimpan di repo — hanya angkanya saja.
- **Limitations:**
  - Tidak ada speech recognition / forced alignment (`pocketsphinx` terblokir di container, serta host model Hugging Face & Whisper terblokir proxy jaringan).
  - Estimasi timing kata menyebabkan **caption drift yang dilaporkan user sebanyak 2 kali**.
  - Mengubah naskah mengharuskan pengukuran ulang dan penginputan manual.

---

## 4. Green Screen Removal

- **Tools:** `scripts/hdb-casetrust/key-green.py` (OpenCV + numpy + FFmpeg), di-wrap oleh `scripts/key-sean.py`.
- **Pipeline 4 tahap:**
  1. **Decode:** FFmpeg men-decode klip ke raw RGB memakai standar warna sumber (**`BT.709`** untuk klip HP ini).
  2. **Matte:** opaque jika `green excess` (`G - max(R, B)`) `< 12`, transparan jika `> 30`. Diperhalus dengan **`5 px` median blur** + **`σ = 1` Gaussian blur**.
  3. **Despill:** pengurangan kanal hijau **hanya pada piksel yang bernuansa hijau**.
  4. **Encode:** FFmpeg menulis **VP9 WebM** dengan transparansi (`libvpx-vp9`, `yuva420p`, **`CRF 14`**), ditandai **`BT.709`**, plus 1 PNG still per klip.
- **Output:** `public/rdv2/sean/sean-{intro,middle,closing,cta,hook,ending}.webm` / `.png`.
- **Mengapa bukan FFmpeg `chromakey`?** Docstring skrip menyebut chromakey bawaan FFmpeg membuat warna kulit terlihat keras (*harsh*).
- **Limitations:**
  - Threshold tetap tanpa tuning per klip.
  - Pemrosesan Python frame-by-frame lambat.
  - Versi awal salah membaca klip `BT.709` memakai matematika `BT.601`, menyebabkan kulit berubah kuning-kehijauan; sudah diperbaiki dengan membaca & menandai `BT.709`.

---

## 5. Avatar Integration, Positioning and Synchronization

- **Sumber klip:** Klip "Sean" berasal dari MP4 green-screen yang di-upload user. **Tidak ada tool AI avatar generator yang dipakai di sesi tersebut** (apakah klipnya sendiri hasil AI berstatus **Unconfirmed**).
- **Tools:** Remotion `<OffthreadVideo transparent muted>` di dalam `<Sequence from>` dan `trimBefore`; `<Freeze>` menahan frame terakhir klip hook.
- **Posisi & Skala:**
  - **Size L (bottom-right):** **`778×1382`** pada koordinat **`(452, 538)`**, disalin dari HDB reel (`SeanL` di `FinalScenes.tsx`).
  - **Hook clip (full-frame):** diskalakan **`1 / 1.19`** dengan offset **`(−124, −426) px`** agar menyamai framing klip lama (`SceneIntro`). Angka didapat dari pengukuran ukuran kepala secara ad-hoc.
- **Sound:** Klip Sean **selalu di-mute**. Lip sync bergantung pada penempatan offset hasil cross-correlation di §3.
- **Animasi:**
  - Punch-in zoom di awal hook.
  - Exit: turun, mengecil, blur, fade out.
  - Versi lebih awal: glide ke Size L.
  - Semua ditulis sebagai rumus motion polos di TSX.
- **Limitations:** Offset & skala adalah konstanta hasil ukur manual; jika klip di-re-export/re-cut, harus diukur ulang.

---

## 6. Subtitle Generation, Styling and Timing

- **Tool:** Komponen Remotion kustom `src/reels/rdv2/Captions.tsx` (tanpa library caption eksternal atau file SRT).
- **Detail:**
  - **Text source:** `PHRASES`.
  - **Timing:** tiap frasa dipecah menjadi potongan hingga **4 kata**. Waktu tiap kata dibagi proporsional dengan panjang karakter (`letters + 2`).
  - **Style:** pill putih membulat di **`y = 1446`**, font **`Inter Tight 700`**, ukuran **`50 px`**. Kata yang sudah terucap berubah gelap dan kata aktif mendapat **highlighter bar berwarna Sand (`#cbb18d`)**.
  - **End:** subtitle berhenti di **`CAPTIONS_END`**, sehingga tidak muncul pada CTA.
- **Limitations:** Estimasi waktu kata menyebabkan drift pada frasa panjang kecuali dipecah di jeda nyata (perbaikan di rev 4 & 5). Tidak ada ekspor SRT/VTT.

---

## 7. Visual Creation, Animations and Transitions

- **Tools:** Remotion, SVG & CSS dalam React; helper animasi di `src/lib/motion.ts` (`ramp`, `pop`, `settle`, `anticip`, `mix`, bezier easing curves).
- **Daftar Komponen:**

| Component | Location | Fungsi |
| :--- | :--- | :--- |
| `KineticText` | `src/components/` | Headline yang muncul kata demi kata |
| `Badge`, `Pill`, `MonoLabel`, `Bookmark` | `src/components/` | Label, tag, dan ikon save |
| `DrawPath` / `Sketchy` | `src/components/DrawOn.tsx` | Garis yang menggambar dirinya sendiri dengan filter wobble SVG |
| `Diagrams.tsx` | `src/components/` | Diagram clearance, airflow, dan piping |
| `PhotoCard` | `src/components/` | Kartu foto, termasuk wipe foto-ke-sketsa |
| `Robot.tsx` | `src/reels/rdv2/` | Robot sketsa bergerak mengikuti path keyframe (`along()`), debu, sensor, tanda `"!"`/`"?"` |
| `DotField` | `src/reels/rdv2/` | Titik-titik halus statis dengan 3 area yang perlahan menerang |
| `FilmGrain` | `src/components/` | Overlay grain dari `scripts/make-grain.py` (numpy + Pillow) |
| Phone UI, hand, warm air, dock sketch | `FinalScenes.tsx` | Digambar langsung memakai inline SVG/CSS |

- **Transitions:** `@remotion/transitions` `TransitionSeries` dengan presentasi kustom `blurFade` (`src/components/blurFade.tsx`, overlap **`10 frame`**).
- **Who:** Claude Code menulis semuanya. Tanpa generator gambar/video eksternal.
- **Limitations:** Setiap perubahan visual menuntut edit kode dan re-render; layout hanya diperiksa lewat render still.

---

## 8. Original Footage and Asset Integration

- **Upload:** Halaman artifact Claude `video/upload/robot-dock-footage.html` — Claude mendownload file satu per satu; sebagian masuk lewat chat upload.
- **Prep (`scripts/prep-footage.py` — Pillow + FFmpeg):**
  - Rename file ke slot, resize, konversi PNG transparan ke RGB.
  - **Blur brand marks & product codes** pada foto showroom 2–9 memakai feathered Gaussian blur boxes (`BLUR` dictionary).
  - Konversi video & audio dengan FFmpeg.
- **Sketch versions (`scripts/make-sketches.py`):** OpenCV pencil pass + Canny edges, dengan flag `--paper` untuk garis putih di background gelap.
- **Slot index (`scripts/scan-assets.mjs`):** menulis `src/assets.generated.ts`, dibaca komponen via `useReelAssets()`.
- **Limitations:** Koordinat `BLUR` dipilih manual dalam persentase per foto; file asli di `_inbox/` tidak disimpan di git.

---

## 9. Storyboard-to-Video Implementation

- Storyboard dibangun sebagai komposisi Remotion terpisah: **`RDV2Board`** (`src/reels/rdv2/Board.tsx`, `Diagrams2.tsx`) — **12 panel × 500 frames**.
- Still dirender memakai `scripts/render-stills.mjs` (`@remotion/renderer` `renderStill`).
- Contact sheets dirakit memakai `scripts/make-board-sheets.mjs`.
- Panel yang disetujui lalu dibangun ulang menjadi scene nyata: pertama `RDV2Test`, kemudian `RDV2` penuh.
- **Limitations:** Storyboard dan scene final merupakan kode terpisah — tidak ada sharing atau generasi otomatis di antara keduanya.

---

## 10. Final Rendering and Export

```bash
# Full vertical 9:16 render
npx remotion render RDV2 out/robot-dock-v2-rev5.mp4 --codec=h264 --crf=18

# Intermediate stills check
COMP=RDV2 node scripts/render-stills.mjs <dir> <frames>

# Audio duration check (Robot Dock v2 actual result: 53.739 s)
ffprobe -v error -show_entries format=duration -of csv=p=0 out/robot-dock-v2-rev5.mp4

# Optional SFX-only re-mux without re-rendering video frames
npx remotion render RDV2 out/audio-only.wav --codec=wav
ffmpeg -i out/robot-dock-v2-rev5.mp4 -i out/audio-only.wav -c:v copy -c:a aac -map 0:v:0 -map 1:a:0 out/robot-dock-v2-final.mp4
```

- Frame rendering menggunakan JPEG (`Config.setVideoImageFormat('jpeg')`).
- Pengecekan pasca-render:
  1. Cek durasi dengan `ffprobe` (**`53.739 s`** pada Robot Dock v2).
  2. Cek clipping audio dengan decode + hitung sampel mendekati full-scale (ad-hoc numpy).
- Pengiriman: file dikirim ke user via chat; kode di-push ke branch `claude/blissful-cori-0ll5nq`.
- **Limitations:** Render penuh butuh beberapa menit; render background pernah hilang 2 kali saat container restart; file MP4 di `out/` tidak disimpan di git.

---

## 11. What Still Needs a Human or Ad-Hoc Work to Reproduce (PDF p.20)

1. **Word timing:** jeda dan suku kata diukur manual, lalu angka diketik ke `timing.ts`.
2. **`voiceover-v2.mp3`:** dibuat oleh perintah `ffmpeg` ad-hoc yang tidak tersimpan.
3. **Clip offsets and framing:** offset cross-correlation dan konstanta skala kepala berasal dari kode sekali pakai yang tidak tersimpan.
4. **Original green-screen MP4s:** tidak berada di repositori, sehingga re-keying memerlukan upload ulang file mentah.
