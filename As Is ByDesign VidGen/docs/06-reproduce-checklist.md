# 06 — Manual Reproduction Checklist & Success Measures

Gunakan checklist ini saat menjalankan **Phase 1 — Reproduce the current workflow** bersama **Andre** (PDF halaman 9–11).

---

## Phase 1 Execution Checklist

### Preparation
- [ ] Akses *Sean's content playbook* dan *copywriting guidelines* (`content-production/playbook/` & `guidelines/`).
- [ ] Foto referensi Sean (`04_avatar/reference/`) + akses voice setup MiniMax untuk suara Sean.
- [ ] Footage proyek asli (jika ada) di `05_assets/original-footage/`.
- [ ] Buat folder konten baru via Web Studio (`CONTENT-XXX_topic-slug`).

### Step 1 — Topic Validation → Gate C
- [ ] Pilih 1 topik dari playbook.
- [ ] Riset kredibilitas, akurasi faktual, & relevansi Singapura dengan Claude.
- [ ] Verifikasi sumber pendukung secara manual.
- [ ] Catat keputusan Andre/Ruth di **Approval Hub (Gate C)**.

### Step 2 — Script & Duration Check → Gate F
- [ ] Generate naskah Bahasa Inggris (Claude + opsi uji banding GPT).
- [ ] Cek kesesuaian gaya bahasa Singapura & akurasi klaim faktual.
- [ ] Pastikan estimasi durasi baca `≤ 90.0 s`.
- [ ] Lock script di **Gate F** sebelum menyentuh MiniMax.

### Step 3 — Sentence-Level Voice-Over (MiniMax)
- [ ] Split naskah menjadi kalimat terurut.
- [ ] Generate per kalimat di MiniMax; catat jumlah retry & kredit.
- [ ] Regenerasi **hanya** kalimat yang kurang natural.
- [ ] Simpan semua klip approved sebagai `001.wav`, `002.wav`, dst.

### Step 4 — Merge VO & Actual Timestamps → Gate I
- [ ] Gabungkan semua kalimat menjadi `master.wav` (terapkan RMS levelling ±6 dB bila memakai `scripts/build-vo.py`).
- [ ] Ekstrak start/end aktual setiap kalimat ke `timestamps.csv` (termasuk jeda).
- [ ] Dengarkan penuh; pastikan tidak ada klip terpotong, hilang, atau berulang.
- [ ] Centang verifikasi audio aktual & setujui **Gate I**.

### Step 5 — Google Flow Talking-Avatar Clips → Gate K
- [ ] Tetapkan kemunculan Sean: **Hook (wajib)**, Middle (opsional), **Closing (wajib)**.
- [ ] Pilih mode durasi (`7s` baseline; catat jika menguji `15s`).
- [ ] Generate prompt dari **Appendix A** dengan timing lokal dari Step 4.
- [ ] Upload klip, periksa smartwatch (kiri), gelang kuning (kanan), mikrofon (tangan kiri), tangan kanan kosong, tanpa teks/watermark, sinkronisasi bibir.
- [ ] Setujui **Gate K**.

### Step 6 — Storyboard → Gate M
- [ ] Lengkapi tabel 6 kolom (`Time range | Narration | Visual direction | Asset source | Sean on screen? | Animation/transition`).
- [ ] Tentukan prioritas original footage vs visual AI vs SVG/Remotion.
- [ ] Catat box blur merek/kode produk bila ada foto showroom.
- [ ] Setujui **Gate M** sebelum mulai render.

### Step 7 — Assembly & Render
- [ ] Keying green-screen memakai `scripts/key-sean.py` (`BT.709`, `libvpx-vp9`, `yuva420p`, `CRF 14`).
- [ ] Komposit Sean di pojok kanan bawah (`778×1382` at `(452, 538)`), **mute audio avatar**.
- [ ] Render video vertikal `9:16` (`1080×1920`, `30 fps`, H.264 `crf=18`) ke `07_render/drafts/`.
- [ ] Cek durasi via `ffprobe` (`≤ 90 s`) & cek clipping audio.

### Step 8 — Final Quality Review → Gate O (10 Verbatim Items)
- [ ] Content matches the approved script and research.
- [ ] Final duration does not exceed 90 seconds.
- [ ] No missing, repeated, clipped or unintentionally cut-off narration.
- [ ] Visuals match the narration and approved storyboard.
- [ ] Sean appears during the hook and closing; middle appearances follow the storyboard.
- [ ] Avatar identity, accessories and hands remain consistent.
- [ ] Green-screen removal is clean and avatar placement is proportionate.
- [ ] Voice-over, lip movement, visuals and subtitles are synchronized.
- [ ] Subtitles are accurate, readable and not obstructed.
- [ ] No broken animations, awkward transitions, unintended blank frames or visual artifacts.

- [ ] Jika seluruh 10 poin lolos → simpan ke `07_render/final/` terpisah dari `drafts/`.

---

## Success Measures Baseline Template (PDF pp. 10–11)

| Metric | Baseline / Measurement Method | Actual Test Result |
| :--- | :--- | :--- |
| **End-to-end production time** | Rough baseline: **1 dedicated working day / video**; ukur jam aktual | `_ hrs` |
| **Hands-on operator time** | Catat menit aktif per stage **terpisah** dari waktu tunggu render/generasi | `_ min` |
| **Credit consumption** | Total kredit per video approved, dirinci per tool (termasuk retries) | `_ credits` |
| **Regeneration rate** | `(Failed or repeated attempts) ÷ (Total attempts)` | `_ %` |
| **Human review effort** | Jumlah ronde revisi & total menit review | `_ rounds / _ min` |
| **Output quality** | Bandingkan terhadap baseline video approved & 10 item checklist | `_ / 10 pass` |

> Tidak ada persentase peningkatan tetap yang ditentukan di awal. Tetapkan baseline terukur terlebih dahulu, lalu ajukan target realistis tanpa mengorbankan kualitas.
