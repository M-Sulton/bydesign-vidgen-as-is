/**
 * Encodes an AudioBuffer (from MediaRecorder decodeAudioData) into 16-bit mono PCM WAV
 * so browser-recorded voice-over clips can be merged natively by server/wav.mjs.
 */
export async function blobToMonoWav(blob: Blob): Promise<Blob> {
  const arrayBuf = await blob.arrayBuffer();
  const ctx = new AudioContext();
  try {
    const audioBuf = await ctx.decodeAudioData(arrayBuf.slice(0));
    const sr = audioBuf.sampleRate;
    const len = audioBuf.length;
    const mono = new Float32Array(len);
    for (let ch = 0; ch < audioBuf.numberOfChannels; ch++) {
      const data = audioBuf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        mono[i] += data[i] / audioBuf.numberOfChannels;
      }
    }

    const out = new ArrayBuffer(44 + len * 2);
    const view = new DataView(out);
    const writeStr = (off: number, str: string) => {
      for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
    };
    writeStr(0, "RIFF");
    view.setUint32(4, 36 + len * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sr, true);
    view.setUint32(28, sr * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, len * 2, true);

    for (let i = 0; i < len; i++) {
      const s = Math.max(-1, Math.min(1, mono[i]));
      view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    return new Blob([out], { type: "audio/wav" });
  } finally {
    await ctx.close();
  }
}

export function buildAppendixAPrompt(params: {
  clipLabel: string;
  durationSec: number;
  lines: { start: number; end: number; text: string; tone?: string }[];
  closingSmile: boolean;
  expressionEnd?: string;
}): string {
  const { durationSec, lines, closingSmile, expressionEnd } = params;
  const total = Math.max(durationSec, (lines[lines.length - 1]?.end || 6.5) + 0.45);
  const f = (n: number) => `${n.toFixed(2)}s`;

  const pacing: string[] = [];
  pacing.push(`Total clip length: ${total.toFixed(1)} seconds.`);
  let cursor = 0;

  lines.forEach((line, idx) => {
    const start = Math.max(cursor, line.start);
    const end = Math.max(start + 0.4, line.end);
    if (start > cursor + 0.04) {
      if (idx === 0) {
        pacing.push(`${f(cursor)}–${f(start)}: No dialogue. Relaxed, steady eye contact, hands still.`);
      } else {
        pacing.push(`${f(cursor)}–${f(start)}: Short natural pause, steady eye contact, hands still.`);
      }
    }
    const tone = line.tone || (closingSmile && idx === lines.length - 1 ? "warm, inviting tone" : "calm, friendly tone");
    pacing.push(`${f(start)}–${f(end)}: He says: "${line.text}" (${tone}; hands still)`);
    cursor = end;
  });

  const endNote = closingSmile
    ? "No dialogue. He breaks into a natural, warm smile (not exaggerated) and holds it with steady eye contact with the camera, hands still."
    : `No dialogue. ${expressionEnd || "Relaxed, slight warm expression, steady eye contact with the camera, hands still."}`;
  pacing.push(`${f(cursor)}–${f(total)}: ${endNote}`);

  return `Create a realistic video of Sean talking using the attached reference image and selected character.
Keep his face the same as the reference image in every frame. Do not change anything else from the reference image either: his clothes, accessories, position, and the background stay exactly the same from the first frame to the last.

LOCKED FROM THE REFERENCE IMAGE (identical in every frame, first to last):
- His face, hair, clothes, body position and the background are exactly as in the reference image.
- He wears exactly ONE black smartwatch, on his LEFT wrist. The same watch as in the reference image: same shape, same size, same strap, same position on the wrist. There is only one watch in the whole video. No second watch, no watch on the right wrist, no extra band.
- He wears exactly ONE thin yellow bracelet, on his RIGHT wrist. It is thin, a slim, delicate band, exactly as thin as in the reference image. It does not get thicker, wider, brighter or change colour.
- His LEFT hand, the same hand with the smartwatch, holds the microphone. The microphone, the left hand, the left forearm and the left shoulder stay frozen in exactly the same position and angle as the reference image, the whole time.
- His RIGHT hand, the one with the yellow bracelet, is empty and rests naturally, exactly as in the reference image. He holds nothing except the microphone. No objects appear in either hand.

Camera: fixed, eye-level, vertical 9:16, same framing as the reference image. No zoom, pan, cuts, or reframing.

No text of any kind anywhere in the frame: no subtitles, captions, letters, numbers, logos, watermarks, labels or graphic overlays. The microphone and his clothes carry no printing or markings.

POSTURE: Sean faces the camera the whole time, keeping relaxed eye contact with the lens. He does not glance left or right, turn his head, shift his body, or move around. Shoulders relaxed. Both hands stay still for the whole clip.

PACING DIALOGUE AND TIMING:
${pacing.join("\n")}

Each line spoken once, exactly as written, in this order, with no extra words, no repeated words, and no filler sounds. Natural, steady speaking pace, not rushed.

FINAL CHECK FOR EVERY FRAME: one black smartwatch on the LEFT wrist only; one thin yellow bracelet on the RIGHT wrist only; microphone in the LEFT hand and not moving; right hand empty; no text anywhere; framing identical to the reference image.

AVOID: any text, subtitles, captions, overlays, logos or watermarks; camera zoom, push-in, reframing, cropped subject, subject getting bigger or smaller; changing his face or clothes; duplicated or moved smartwatch; duplicated or thickened bracelet; any object in either hand besides the microphone; left hand or microphone moving; right hand crossing in front of the microphone or covering the face; distorted hands, extra, missing or merged fingers; exaggerated mouth movements, exaggerated smiling, excessive hand gestures; mouth out of sync.

Audio: use the embedded voice of the selected character. No music, no sound effects.`;
}
