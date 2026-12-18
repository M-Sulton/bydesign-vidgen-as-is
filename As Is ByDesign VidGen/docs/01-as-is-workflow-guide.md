# 01 — AS-IS Production Workflow Guide (Steps 1–8)

Panduan ini meniru 100% setiap langkah dan **approval gate** dari Section 4 dokumen sumber *AI Content Production Workflow (Updated)*.

---

## Step 1 — Review and Validate Content Topics

**Input:** Sean's content playbook (`content-production/playbook/seans-content-playbook.md`).

**Prosedur:**
1. Pilih satu topik dari playbook.
2. Minta **Claude** meriset kredibilitas, akurasi faktual, dan relevansinya terhadap audiens Singapura.
3. Tinjau manual artikel terkait dan bukti pendukung. Nilai apakah topik masuk akal dan layak dijadikan konten.
4. Putuskan: **Approve**, **Request More Research**, atau **Reject**.

**Output:** Topik yang disetujui manusia beserta referensi pendukung.

> **Approval Gate C (Wajib):** Jangan lanjut ke copywriting sebelum topik disetujui manusia. Riset AI saja tidak cukup. Topik yang tidak disetujui harus dipisahkan ke folder `topics/rejected-or-needs-review/`.

---

## Step 2 — Generate and Approve the Script

**Input:** Topik yang disetujui, referensi pendukung, dan *Sean's copywriting guidelines*.

**Prosedur:**
1. Minta **Claude** membuat naskah Bahasa Inggris. **ChatGPT (GPT)** juga dapat diuji sebagai alternatif.
2. Tinjau apakah naskah terdengar manusiawi, natural, dan sesuai untuk audiens Singapura.
3. Periksa seluruh klaim faktual terhadap riset yang sudah disetujui; pastikan **hook**, **body**, dan **closing** menyatu dengan baik.
4. Pastikan estimasi durasi baca **tidak melebihi 90 detik**.
5. Revisi sampai disetujui.

**Output:** Naskah final yang disetujui dan terkunci (*locked*), siap untuk voice-over.

**Observasi saat ini:** Claude menghasilkan naskah yang cukup baik, sedangkan GPT dipersepsikan menghasilkan copy yang lebih natural/manusiawi. Ini masih **observasi subjektif**, bukan benchmark terkonfirmasi.

> **Approval Gate F (Wajib):** **Kunci (lock) naskah sebelum membuat audio.** Perubahan naskah setelah tahap ini berpotensi memaksa regenerasi ulang audio dan klip avatar (pemborosan kredit).

---

## Step 3 — Generate Voice-Over in MiniMax

**Input:** Naskah final yang sudah di-lock.

**Prosedur:**
1. Pecah naskah menjadi **kalimat individual** dengan mempertahankan urutan aslinya.
2. Generate voice-over suara Sean di **MiniMax** secara manual, **satu kalimat per satu kali generasi**.
3. Dengarkan setiap kalimat hasil generasi; regenerasi **hanya kalimat** yang penyampaian, pelafalan, atau pacing-nya tidak natural.
4. Simpan seluruh klip audio yang disetujui secara berurutan di folder konten (`03_voiceover/sentences/001.wav`, `002.wav`, ...).

**Mengapa per kalimat?** Meng-generate seluruh naskah sekaligus akan membuang kredit ketika hanya sebagian kecil yang terdengar salah. Generasi per kalimat membuat retry lebih terarah dan hemat kredit.

**Output:** Beberapa klip audio per kalimat yang sudah disetujui untuk satu konten.

---

## Step 4 — Merge Voice-Over and Create a Timestamped Script

**Input:** Seluruh klip audio per kalimat yang sudah disetujui + naskah final.

**Prosedur:**
1. Minta **Claude** mengakses folder audio dan menggabungkan klip sesuai urutan menjadi satu file master voice-over (`master.wav`).
2. Minta **Claude** membuat skrip bertimestamp (`timestamps.csv`) yang mencatat waktu **mulai** dan **selesai** aktual setiap kalimat, termasuk jeda yang relevan.
3. Cek audio gabungan untuk memastikan pacing konsisten, tidak ada kalimat hilang atau berulang, sambungan tidak janggal, dan total durasi ≤90 detik.
4. Pastikan seluruh timestamp **diambil dari audio aktual**, bukan estimasi kecepatan baca.

**Format contoh (ilustrasi dari PDF):**

| Sentence | Start | End |
| :--- | :--- | :--- |
| First sentence | `00:00.25` | `00:01.05` |
| Second sentence | `00:01.35` | `00:02.50` |
| Third sentence | `00:02.80` | `00:04.30` |

**Output:** 1 file master voice-over (`master.wav`) dan 1 file timestamped script (`timestamps.csv`).

> **Approval Gate I (Wajib):** Setujui master audio dan timestamp sebelum membuat klip avatar. Audio yang disetujui adalah referensi timing mutlak untuk seluruh tahap produksi berikutnya.

---

## Step 5 — Generate Sean's Talking-Avatar Clips in Google Flow

**Input:** 1 foto referensi Sean, karakter terpilih, master voice-over, dan timestamped script.

**Prosedur:**
1. Siapkan foto referensi Sean (`04_avatar/reference/`).
2. Tentukan bagian konten yang menampilkan Sean di layar:
   - **Hook:** **WAJIB** menampilkan talking-avatar Sean.
   - **Middle:** Opsional (tergantung konten & arah visual).
   - **Closing:** **WAJIB** menampilkan talking-avatar Sean.
3. Pecah dialog yang dipilih menjadi segmen-segmen yang sesuai dengan batas durasi generasi Google Flow.
4. Sesuaikan dialog dan timing lokal ke dalam template prompt **Appendix A** (lihat [`03-appendix-a-avatar-prompt.md`](./03-appendix-a-avatar-prompt.md)).
5. Generate klip menggunakan **foto referensi dan karakter yang sama** agar wajah, pakaian, framing, dan aksesori konsisten.
6. Tinjau setiap klip; regenerasi hanya segmen yang gagal. Simpan klip yang disetujui ke `04_avatar/clips/`.

**Metode saat ini:** ±**7 detik** per klip.  
**Eksperimen yang diusulkan:** Uji hingga **15 detik** per klip untuk mengurangi jumlah request generasi (belum terkonfirmasi dukungannya dan kualitasnya). Sebagai ilustrasi, voice-over 60 detik penuh membutuhkan 4 klip × 15 detik dibandingkan ~9 klip × 7 detik; lebih sedikit jika Sean hanya muncul di segmen tertentu.

**Output:** Klip talking-avatar yang disetujui beserta mapping rentang waktunya ke master voice-over.

> **Approval Gate K (Wajib):** Periksa konsistensi identitas, aksesori (smartwatch hitam di pergelangan KIRI, gelang kuning tipis di pergelangan KANAN), posisi tangan & mikrofon, framing, gerak mulut, dan sinkronisasi dialog sebelum lanjut.

---

## Step 6 — Create the Visual Storyboard in Claude Code

**Input:** Naskah final, master voice-over, timestamp, klip avatar, dan aset visual yang tersedia.

**Prosedur:**
1. Upload atau rapikan original project footage di folder `05_assets/original-footage/` bila tersedia.
2. Minta **Claude Code** menerjemahkan copywriting menjadi storyboard visual sebelum merender video final.
3. Tinjau visualisasi yang diusulkan dan kesesuaiannya dengan narasi.
4. Berikan feedback kreatif dan revisi scene agar konten lebih menarik, variatif, dan tidak monoton.
5. Konfirmasi bagian mana yang menampilkan Sean, dan bagian mana yang memprioritaskan footage asli dibanding visual AI.

**Format storyboard yang direkomendasikan:**

`Time range | Narration | Visual direction | Asset source | Sean on screen? | Animation/transition`

**Output:** Storyboard yang disetujui manusia lengkap dengan timing scene dan arahan visual.

> **Approval Gate M (Wajib):** Jangan render video penuh sebelum storyboard disetujui. Ini mencegah render dan generasi visual yang tidak perlu.

---

## Step 7 — Assemble and Render the Video in Claude Code

**Input:** Storyboard yang disetujui, master voice-over, klip avatar, dan aset visual.

**Instruksi untuk Claude Code:**
1. Generate dan susun visual sesuai storyboard yang disetujui, utamakan original project footage jika tersedia (lihat detail implementasi **Robot Dock v2** di [`04-robot-dock-v2-reference.md`](./04-robot-dock-v2-reference.md)).
2. Hapus background green-screen dari klip avatar Sean (custom OpenCV BT.709 script, bukan ffmpeg chromakey biasa).
3. Komposit Sean di **pojok kanan bawah** dengan ukuran proporsional (`778×1382` pada posisi `(452, 538)` untuk Size L di kanvas `1080×1920`), tanpa menutupi informasi visual penting.
4. Sinkronkan gerak mulut Sean dan cut video ke master voice-over. **Mute audio bawaan klip avatar** pada assembly final agar tidak bentrok dengan master voice-over.
5. Tambahkan animasi, transisi, sound effects, film grain, dan subtitle tersinkronisasi.
6. Render video vertikal **`9:16`** lengkap.

**Output:** Video hasil render pertama (disimpan di `07_render/drafts/`).

---

## Step 8 — Final Review and Revision

Tonton **seluruh video hasil render** dan periksa 10 checklist berikut (verbatim dari PDF halaman 6–7):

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

> **Approval Gate O (Wajib):** Lakukan revisi bertarget dan re-render seperlunya (tanpa meregenerasi aset yang tidak terdampak). Simpan video final yang disetujui di `07_render/final/` terpisah dari `drafts/`, dan **jangan menimpa versi approved terakhir**.
