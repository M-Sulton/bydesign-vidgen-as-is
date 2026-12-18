/**
 * Pure-JavaScript WAV reader, concatenator, RMS phrase leveller & timestamp extractor.
 * Mirrors scripts/build-vo.py (PDF pp. 14–15):
 *   - 20 ms RMS frames, speech threshold -40 dBFS
 *   - Gain adjusted toward median RMS, capped at ±6 dB, changed inside pauses
 *   - Peak limiter preventing clipping
 *   - Exact actual timestamps computed from real audio buffers
 */

const TARGET_SR = 44100;
const FRAME_MS = 20;
const SPEECH_THRESHOLD_DBFS = -40;
const MAX_GAIN_DB = 6;
const MIN_PAUSE_SEC = 0.12;

export function fmtTimestamp(sec) {
  const clamped = Math.max(0, Number(sec) || 0);
  const mins = Math.floor(clamped / 60);
  const rem = clamped - mins * 60;
  return `${String(mins).padStart(2, "0")}:${rem.toFixed(2).padStart(5, "0")}`;
}

export function parseWav(buf) {
  if (buf.length < 44) throw new Error("WAV file too small");
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") {
    throw new Error("Unsupported format (only uncompressed PCM WAV supported for native merge)");
  }

  let offset = 12;
  let audioFormat = 1;
  let numChannels = 1;
  let sampleRate = TARGET_SR;
  let bitsPerSample = 16;
  let dataStart = -1;
  let dataSize = 0;

  while (offset + 8 <= buf.length) {
    const id = buf.toString("ascii", offset, offset + 4);
    const size = buf.readUInt32LE(offset + 4);
    if (id === "fmt ") {
      audioFormat = buf.readUInt16LE(offset + 8);
      numChannels = buf.readUInt16LE(offset + 10);
      sampleRate = buf.readUInt32LE(offset + 12);
      bitsPerSample = buf.readUInt16LE(offset + 22);
    } else if (id === "data") {
      dataStart = offset + 8;
      dataSize = Math.min(size, buf.length - dataStart);
      break;
    }
    offset += 8 + size + (size % 2);
  }

  if (dataStart < 0 || dataSize <= 0) throw new Error("WAV data chunk missing");
  if (audioFormat !== 1 && audioFormat !== 3) {
    throw new Error(`Unsupported WAV codec ${audioFormat}; expected PCM (1) or Float32 (3)`);
  }

  const bytesPerSample = bitsPerSample / 8;
  const frameCount = Math.floor(dataSize / (bytesPerSample * numChannels));
  const mono = new Float32Array(frameCount);

  for (let i = 0; i < frameCount; i++) {
    let sum = 0;
    for (let ch = 0; ch < numChannels; ch++) {
      const pos = dataStart + (i * numChannels + ch) * bytesPerSample;
      let val = 0;
      if (audioFormat === 3 && bitsPerSample === 32) {
        val = buf.readFloatLE(pos);
      } else if (bitsPerSample === 16) {
        val = buf.readInt16LE(pos) / 32768;
      } else if (bitsPerSample === 24) {
        let v = buf[pos] | (buf[pos + 1] << 8) | (buf[pos + 2] << 16);
        if (v & 0x800000) v |= 0xff000000;
        val = v / 8388608;
      } else if (bitsPerSample === 32) {
        val = buf.readInt32LE(pos) / 2147483648;
      } else if (bitsPerSample === 8) {
        val = (buf[pos] - 128) / 128;
      }
      sum += val;
    }
    mono[i] = sum / numChannels;
  }

  return { sampleRate, samples: mono };
}

function resampleLinear(samples, fromSr, toSr) {
  if (fromSr === toSr) return samples;
  const ratio = fromSr / toSr;
  const outLen = Math.max(1, Math.floor(samples.length / ratio));
  const out = new Float32Array(outLen);
  for (let i = 0; i < outLen; i++) {
    const pos = i * ratio;
    const i0 = Math.floor(pos);
    const i1 = Math.min(samples.length - 1, i0 + 1);
    const frac = pos - i0;
    out[i] = samples[i0] * (1 - frac) + samples[i1] * frac;
  }
  return out;
}

function rmsDb(samples, start, end) {
  const len = Math.max(1, end - start);
  let sumSq = 0;
  for (let i = start; i < end; i++) {
    const v = samples[i];
    sumSq += v * v;
  }
  const rms = Math.sqrt(sumSq / len + 1e-12);
  return 20 * Math.log10(Math.max(rms, 1e-9));
}

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function detectPhrases(samples, sr) {
  const frameLen = Math.max(1, Math.floor((sr * FRAME_MS) / 1000));
  const nFrames = Math.floor(samples.length / frameLen);
  if (nFrames === 0) return [{ start: 0, end: samples.length }];

  const minPauseFrames = Math.max(1, Math.floor((MIN_PAUSE_SEC * 1000) / FRAME_MS));
  const phrases = [];
  let start = -1;
  let silenceRun = 0;

  for (let i = 0; i < nFrames; i++) {
    const db = rmsDb(samples, i * frameLen, (i + 1) * frameLen);
    if (db > SPEECH_THRESHOLD_DBFS) {
      if (start < 0) start = i;
      silenceRun = 0;
    } else if (start >= 0) {
      silenceRun += 1;
      if (silenceRun >= minPauseFrames) {
        phrases.push({
          start: start * frameLen,
          end: (i - silenceRun + 1) * frameLen,
        });
        start = -1;
        silenceRun = 0;
      }
    }
  }
  if (start >= 0) {
    phrases.push({ start: start * frameLen, end: samples.length });
  }
  return phrases.length ? phrases : [{ start: 0, end: samples.length }];
}

function levelPhrases(samples, sr) {
  const phrases = detectPhrases(samples, sr);
  const levels = phrases.map((p) => rmsDb(samples, p.start, p.end));
  const beforeGap = levels.length ? Math.max(...levels) - Math.min(...levels) : 0;
  const target = median(levels);

  const gains = new Float32Array(samples.length);
  gains.fill(1.0);
  let prevEnd = 0;
  let prevGain = 1.0;

  for (let idx = 0; idx < phrases.length; idx++) {
    const { start, end } = phrases[idx];
    const deltaDb = Math.max(-MAX_GAIN_DB, Math.min(MAX_GAIN_DB, target - levels[idx]));
    const g = Math.pow(10, deltaDb / 20);
    if (idx > 0 && start > prevEnd) {
      const span = start - prevEnd;
      for (let j = 0; j < span; j++) {
        gains[prevEnd + j] = prevGain + ((g - prevGain) * j) / span;
      }
    }
    for (let j = start; j < end; j++) gains[j] = g;
    prevEnd = end;
    prevGain = g;
  }
  for (let j = prevEnd; j < samples.length; j++) gains[j] = prevGain;

  const out = new Float32Array(samples.length);
  const limit = 0.95;
  for (let i = 0; i < samples.length; i++) {
    let v = samples[i] * gains[i];
    if (v > limit) v = limit;
    else if (v < -limit) v = -limit;
    out[i] = v;
  }

  const afterLevels = phrases.map((p) => rmsDb(out, p.start, p.end));
  const afterGap = afterLevels.length ? Math.max(...afterLevels) - Math.min(...afterLevels) : 0;

  return {
    samples: out,
    rmsGapBefore: Number(beforeGap.toFixed(1)),
    rmsGapAfter: Number(afterGap.toFixed(1)),
    phraseCount: phrases.length,
  };
}

export function encodeWav16(samples, sr = TARGET_SR) {
  const dataLen = samples.length * 2;
  const buf = Buffer.alloc(44 + dataLen);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataLen, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(1, 22); // mono
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataLen, 40);

  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  return buf;
}

export function mergeSentenceWavs(clips, { gapSec = 0.28, leadInSec = 0.25, tailSec = 0.35, endingTrimSec = 0 } = {}) {
  const segments = [];
  const leadSamples = Math.floor(TARGET_SR * leadInSec);
  const gapSamples = Math.floor(TARGET_SR * gapSec);
  const tailSamples = Math.floor(TARGET_SR * tailSec);

  segments.push(new Float32Array(leadSamples));
  let cursor = leadInSec;
  const timings = [];

  for (let i = 0; i < clips.length; i++) {
    const clip = clips[i];
    const parsed = parseWav(clip.buffer);
    let mono = resampleLinear(parsed.samples, parsed.sampleRate, TARGET_SR);

    if (i === clips.length - 1 && endingTrimSec > 0) {
      const trimSamples = Math.floor(endingTrimSec * TARGET_SR);
      if (trimSamples < mono.length - 100) mono = mono.slice(trimSamples);
    }

    const dur = mono.length / TARGET_SR;
    const start = cursor;
    const end = cursor + dur;
    segments.push(mono);
    timings.push({
      code: clip.code,
      start: Number(start.toFixed(2)),
      end: Number(end.toFixed(2)),
      durationSec: Number(dur.toFixed(3)),
    });
    cursor = end;

    if (i < clips.length - 1 && gapSamples > 0) {
      segments.push(new Float32Array(gapSamples));
      cursor += gapSec;
    }
  }
  segments.push(new Float32Array(tailSamples));

  const totalLen = segments.reduce((acc, s) => acc + s.length, 0);
  const merged = new Float32Array(totalLen);
  let pos = 0;
  for (const s of segments) {
    merged.set(s, pos);
    pos += s.length;
  }

  const levelled = levelPhrases(merged, TARGET_SR);
  const wavBuffer = encodeWav16(levelled.samples, TARGET_SR);

  return {
    wavBuffer,
    timings,
    durationSec: Number((totalLen / TARGET_SR).toFixed(3)),
    rmsGapBefore: levelled.rmsGapBefore,
    rmsGapAfter: levelled.rmsGapAfter,
    phraseCount: levelled.phraseCount,
  };
}
