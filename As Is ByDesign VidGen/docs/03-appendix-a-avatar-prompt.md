# 03 — Appendix A: Google Flow Talking-Avatar Prompt

Prompt **7 detik verbatim** yang disediakan oleh **Andre** (PDF halaman 11–12).  
Aturan penggunaan:
- **Pertahankan** seluruh constraint identitas, aksesori, tangan, kamera, framing, dan daftar `AVOID`.
- **Ganti** bagian dialog, timing lokal (`0.0s–...`), dan `Total clip length` sesuai segmen baru yang diambil dari master voice-over & `timestamps.csv` (Step 4).
- Senyum hangat di akhir (`6.55s–7.0s`) cocok untuk **closing clip**; sesuaikan ekspresi untuk hook/middle sesuai kebutuhan.

---

## 1. Verbatim 7-Second Closing Prompt Template

```text
Create a realistic video of Sean talking using the attached reference image and
selected character.
Keep his face the same as the reference image in every frame. Do not change
anything else from the reference image either: his clothes, accessories, position,
and the background stay exactly the same from the first frame to the last.

LOCKED FROM THE REFERENCE IMAGE (identical in every frame, first to last):
- His face, hair, clothes, body position and the background are exactly as in the
reference image.
- He wears exactly ONE black smartwatch, on his LEFT wrist. The same watch as in
the reference image: same shape, same size, same strap, same position on the
wrist. There is only one watch in the whole video. No second watch, no watch on
the right wrist, no extra band.
- He wears exactly ONE thin yellow bracelet, on his RIGHT wrist. It is thin, a
slim, delicate band, exactly as thin as in the reference image. It does not get
thicker, wider, brighter or change colour.
- His LEFT hand, the same hand with the smartwatch, holds the microphone. The
microphone, the left hand, the left forearm and the left shoulder stay frozen in
exactly the same position and angle as the reference image, the whole time.
- His RIGHT hand, the one with the yellow bracelet, is empty and rests naturally,
exactly as in the reference image. He holds nothing except the microphone. No
objects appear in either hand.

Camera: fixed, eye-level, vertical 9:16, same framing as the reference image. No
zoom, pan, cuts, or reframing.

No text of any kind anywhere in the frame: no subtitles, captions, letters,
numbers, logos, watermarks, labels or graphic overlays. The microphone and his
clothes carry no printing or markings.

POSTURE: Sean faces the camera the whole time, keeping relaxed eye contact with
the lens. He does not glance left or right, turn his head, shift his body, or move
around. Shoulders relaxed. Both hands stay still for the whole clip.

PACING DIALOGUE AND TIMING:
Total clip length: 7.0 seconds.
0.0s–0.25s: No dialogue. Relaxed, steady eye contact, hands still.
0.25s–1.05s: He says: "So if you're getting one," (calm, friendly tone; hands
still)
1.05s–1.35s: Short natural pause, steady eye contact, hands still.
1.35s–2.5s: He says: "decide on the model early," (calm, friendly tone; hands
still)
2.5s–2.8s: Short natural pause, steady eye contact, hands still.
2.8s–4.3s: He says: "so your ID can plan everything around it." (calm, friendly
tone; hands still)
4.3s–4.7s: Natural pause between sentences. Relaxed, slight warm expression,
steady eye contact, hands still.
4.7s–6.55s: He says: "Save this and follow for more reno insights." (warm,
inviting tone; hands still)
6.55s–7.0s: No dialogue. He breaks into a natural, warm smile (not exaggerated)
and holds it with steady eye contact with the camera, hands still.

Each line spoken once, exactly as written, in this order, with no extra words, no
repeated words, and no filler sounds. Natural, steady speaking pace, not rushed.

FINAL CHECK FOR EVERY FRAME: one black smartwatch on the LEFT wrist only; one thin
yellow bracelet on the RIGHT wrist only; microphone in the LEFT hand and not
moving; right hand empty; no text anywhere; framing identical to the reference
image.

AVOID: any text, subtitles, captions, overlays, logos or watermarks; camera zoom,
push-in, reframing, cropped subject, subject getting bigger or smaller; changing
his face or clothes; duplicated or moved smartwatch; duplicated or thickened
bracelet; any object in either hand besides the microphone; left hand or
microphone moving; right hand crossing in front of the microphone or covering the
face; distorted hands, extra, missing or merged fingers; exaggerated mouth
movements, exaggerated smiling, excessive hand gestures; mouth out of sync.

Audio: use the embedded voice of the selected character. No music, no sound
effects.
```

---

## 2. How to Adapt for Hook & Middle Segments

1. Ambil start & end lokal segmen dari `03_voiceover/timestamps.csv` (contoh: jika segmen berada di `46.93s–53.74s` pada master audio, kurangi seluruh timestamp dengan `46.93s` sehingga dimulai dari `0.00s`).
2. Pertahankan jeda pembuka ±`0.20s–0.30s` dan penutup ±`0.30s–0.50s` tanpa dialog.
3. Ganti baris ekspresi akhir:
   - **Hook:** `"Relaxed, confident eye contact, ready to continue into the explanation."`
   - **Middle:** `"Calm, composed neutral expression holding steady eye contact."`
   - **Closing:** `"He breaks into a natural, warm smile (not exaggerated) and holds it with steady eye contact with the camera, hands still."`
4. Di web studio (`/avatar`), generator prompt sudah otomatis menyusun blok `PACING DIALOGUE AND TIMING` berdasarkan timestamp lokal yang Anda atur.

---

## 3. Proposed Experiment: 7-Second vs 15-Second Clips

| Mode | Estimasi Klip (60s penuh) | Status | Catatan Evaluasi |
| :--- | :--- | :--- | :--- |
| **7 detik / klip** | ~9 klip (lebih sedikit jika middle pakai footage) | **Current AS-IS** | Lebih stabil untuk kontrol tangan/aksesori; lebih banyak request |
| **15 detik / klip** | ~4 klip | **Proposed Experiment (Unconfirmed)** | Uji terlebih dahulu apakah model mendukung durasi 15s, bandingkan kualitas identitas, rate regenerasi, dan konsumsi kredit |
