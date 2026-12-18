# 00 — Overview: AI Content Production Workflow (AS-IS)

> **Source document:** `AI_Content_Production_Workflow_Updated.pdf` (20 pages)  
> **Workflow owner:** Ruth  
> **Content presenter:** Sean  
> **Reviewer / Approver (Onboarding & Prompt Supply):** Andre  
> **Status:** Current workflow (AS-IS) with optimization opportunities  
> **Target brand:** By Design Works (`https://bydesignworks.com/`) — Singapore interior design & build studio

---

## 1. Purpose

Dokumen ini menjelaskan bagaimana tim By Design Works saat ini memproduksi konten video berbasis AI untuk **audiens Singapura**, mulai dari *Sean's content playbook* sampai video vertikal `9:16` hasil render final.

Instruksi utama untuk AI Engineer:
1. **Reproduksi alur AS-IS secara manual terlebih dahulu** untuk minimal satu konten utuh dari awal hingga akhir (Phase 1).
2. Rasakan proses sebenarnya, pahami ekspektasi kualitas, dan catat seluruh bottleneck, waktu, kredit, serta kegagalan percobaan.
3. Tujuan akhir **bukan** mengotomatiskan setiap langkah mentah persis seperti sekarang, melainkan mencapai **kualitas sama atau lebih baik** dengan kerja manual lebih sedikit, waktu produksi lebih singkat, dan kredit generasi yang lebih hemat.

---

## 2. Operating Requirements

| Requirement | Spesifikasi AS-IS |
| :--- | :--- |
| **Bahasa** | Natural English yang sesuai untuk audiens Singapura, mengikuti copywriting guidelines milik Sean |
| **Durasi maksimal** | **90 detik** (`90.0s` hard ceiling untuk video final) |
| **Format output** | Vertical **9:16** (`1080×1920`, `30 fps`, H.264 `crf=18`) |
| **Baseline saat ini** | Kurang lebih **1 konten per dedicated working day** (dengan asumsi tidak ada pekerjaan lain) |
| **Model otomasi** | **Hybrid** — wajib ada human approval eksplisit di setiap gate selama initial testing, terutama sebelum memicu proses yang menghabiskan kredit generasi |

---

## 3. Workflow at a Glance (Exact Flowchart A–P)

```mermaid
flowchart TD
  A["Sean's content playbook"] --> B["Claude: topic credibility and audience relevance"]
  B --> C{"Human topic approval"}
  C -->|Not approved| D["Separate rejected or review topics"]
  C -->|Approved| E["Script and copywriting"]
  E --> F{"Script approval and duration check"}
  F -->|Revise| E
  F -->|Approved| G["MiniMax: sentence-level voice-over"]
  G --> H["Claude: merge audio and create timestamped script"]
  H --> I{"Audio and timing approval"}
  I -->|Revise| G
  I -->|Approved| J["Google Flow: Sean avatar clips"]
  J --> K{"Avatar quality approval"}
  K -->|Revise| J
  K -->|Approved| L["Claude Code: storyboard using script and assets"]
  L --> M{"Storyboard approval"}
  M -->|Revise| L
  M -->|Approved| N["Claude Code: video assembly and rendering"]
  N --> O{"Final quality review"}
  O -->|Revise| N
  O -->|Approved| P["Final video"]
```

---

## 4. Peta Dokumentasi Reproduksi

| Dokumen | Isi |
| :--- | :--- |
| [`01-as-is-workflow-guide.md`](./01-as-is-workflow-guide.md) | Panduan step-by-step **Step 1 s.d. Step 8** lengkap dengan input, output, aturan, dan seluruh Approval Gate |
| [`02-tools-and-environment.md`](./02-tools-and-environment.md) | Matriks tools & responsibilities, versi runtime Robot Dock v2, dan catatan container reset |
| [`03-appendix-a-avatar-prompt.md`](./03-appendix-a-avatar-prompt.md) | Template prompt **Google Flow (Omni)** 7 detik **verbatim dari Appendix A** + panduan eksperimen 15 detik |
| [`04-robot-dock-v2-reference.md`](./04-robot-dock-v2-reference.md) | Referensi teknis 10 subsistem **Robot Dock v2** (Remotion, `build-vo.py`, `key-green.py`, captions, SVG, rendering) + 4 pekerjaan ad-hoc |
| [`05-folder-and-manifest-spec.md`](./05-folder-and-manifest-spec.md) | Struktur folder `content-production/` (Section 5 TO-BE starter) & skema `manifest.json` |
| [`06-reproduce-checklist.md`](./06-reproduce-checklist.md) | Checklist eksekusi reproduksi manual Phase 1, 10 checkbox final review verbatim, dan tabel Success Measures |
| [`07-engineering-exploration-brief.md`](./07-engineering-exploration-brief.md) | Pertanyaan eksplorasi Section 6, prinsip hybrid automation Section 7, & rencana handover Section 8 |
