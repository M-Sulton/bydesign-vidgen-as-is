# 07 — Engineering Exploration Brief & Hybrid Principles

Rangkuman lengkap **Section 6, 7, dan 8** dari PDF halaman 8–10 sebagai bahan persiapan pembahasan folder kedua (`Improvement VidGen ByDesign`).

---

## 1. Engineering Exploration Brief (Section 6)

| Area | Question to Investigate |
| :--- | :--- |
| **Topic validation** | Dapatkah AI membaca seluruh playbook, mengevaluasi setiap topik secara individual, mengumpulkan sumber kredibel, dan mengarahkan topik ke folder `pending/`, `checked/`, atau `rejected-or-needs-review/`? Human approval tetap wajib sebelum copywriting. |
| **Scriptwriting** | Dapatkah AI skill yang reusable menegakkan guidelines Sean dan menghasilkan Bahasa Inggris natural fokus Singapura secara konsisten? Bandingkan **Claude vs GPT** dengan topik dan guidelines yang sama. |
| **Voice-over** | Dapatkah pemecahan kalimat, batch generation, penamaan, dan retry klip gagal diotomatiskan tanpa menambah pemborosan kredit? Verifikasi opsi integrasi API MiniMax yang tersedia. |
| **Audio and timestamps** | Dapatkah penggabungan audio dan sentence-level alignment berjalan otomatis dengan timing dari audio aktual? |
| **Avatar generation** | Dapatkah pembuatan prompt dan segmentasi dialog diotomatiskan? Uji **7 detik vs 15 detik** bila didukung (kualitas, kredit, regeneration rate). Generate hanya segmen avatar yang benar-benar diperlukan. |
| **Storyboarding** | Dapatkah Claude Code menghasilkan storyboard yang konsisten dan mudah ditinjau dari naskah approved, timestamp, dan footage yang tersedia tanpa menurunkan kualitas kreatif? |
| **Video production** | Dapatkah komponen reusable menangani green-screen removal, penempatan avatar, timing subtitle, transisi, dan rendering? Dapatkah revisi menghindari regenerasi aset yang tidak terdampak? |
| **Workflow orchestration** | Dapatkah sistem pusat membuat folder, melacak versi, mengelola approval, melanjutkan job yang terputus, dan mencegah generasi downstream tanpa approval? |

> Jangan mengasumsikan akses API, batch generation, atau durasi klip maksimum 15 detik selalu tersedia. Verifikasi kapabilitas aktual tiap tool dan bandingkan alternatif bila perlu.

---

## 2. Proposed Hybrid Automation Principles (Section 7)

1. Otomatiskan persiapan berulang dan pengelolaan file terlebih dahulu.
2. Pada tahap awal, wajibkan **explicit human approval di setiap stage**; jangan anggap rekomendasi AI sebagai approval.
3. **Jangan pernah** memicu generasi downstream yang memakan kredit dari input yang belum disetujui.
4. Gunakan ulang aset yang sudah disetujui; regenerasi **hanya** kalimat, klip, atau scene yang terdampak.
5. Pertahankan **traceability** dari topik & naskah hingga audio, klip avatar, storyboard, dan render final.
6. Sediakan **manual override** dan **revision path** di setiap approval gate.
7. Jaga kontrol kreatif & akurasi faktual. Kurangi jumlah approval gate hanya setelah proses terbukti stabil dan **Andre menyetujui perubahan tersebut**.

---

## 3. AI Engineer Onboarding Phases & Expected Handover (Section 8)

- **Phase 1 — Reproduce the current workflow:** Produksi 1 video utuh dengan proses AS-IS, Andre meninjau tiap stage. Catat prompt aktual, tool, perintah, tindakan manual, waktu, kredit, percobaan gagal, dan isu kualitas.
- **Phase 2 — Identify bottlenecks and experiment:** Jadikan video Phase 1 sebagai baseline kualitas. Uji perbaikan secara terpisah agar efeknya bisa dibandingkan. Prioritaskan perbaikan risiko rendah / dampak tinggi.
- **Phase 3 — Propose and test a hybrid system:** Presentasikan workflow usulan dan demo pilot kecil. Jelaskan bagian mana yang otomatis, mana yang tetap manusia, integrasi apa yang feasible, dan keterbatasannya.

**Expected Handover Deliverables:**
1. Satu video utuh yang diproduksi memakai workflow AS-IS.
2. Catatan bottleneck, waktu aktual, dan konsumsi kredit per stage.
3. Temuan eksperimen scriptwriting (Claude vs GPT), durasi avatar (7s vs 15s), dan otomasi.
4. Usulan workflow perbaikan, struktur folder, dan sistem approval.
5. Rencana implementasi terprioritas dan (jika memungkinkan) prototipe yang berjalan.
