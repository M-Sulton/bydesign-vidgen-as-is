export async function api<T = unknown>(url: string, options: RequestInit = {}): Promise<T> {
  const isFormData = options.body instanceof FormData;
  const res = await fetch(url, {
    credentials: "include",
    ...options,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { error: text };
  }
  if (!res.ok) {
    const errMsg = (data as { error?: string })?.error || `HTTP ${res.status}`;
    throw new Error(errMsg);
  }
  return data as T;
}

export function fmtTs(sec: number): string {
  const c = Math.max(0, Number(sec) || 0);
  const m = Math.floor(c / 60);
  const r = c - m * 60;
  return `${String(m).padStart(2, "0")}:${r.toFixed(2).padStart(5, "0")}`;
}

export function fmtBytes(bytes = 0): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function fileUrl(projectId: string, relInsideProject: string): string {
  const full = `production/${projectId}/${relInsideProject}`;
  return `/api/files?path=${encodeURIComponent(full)}`;
}

export const FINAL_REVIEW_ITEMS: { key: string; label: string }[] = [
  { key: "matchesScriptAndResearch", label: "Content matches the approved script and research." },
  { key: "durationUnder90s", label: "Final duration does not exceed 90 seconds." },
  { key: "noAudioGlitches", label: "No missing, repeated, clipped or unintentionally cut-off narration." },
  { key: "visualsMatchStoryboard", label: "Visuals match the narration and approved storyboard." },
  { key: "seanHookClosingAndMiddle", label: "Sean appears during the hook and closing; middle appearances follow the storyboard." },
  { key: "avatarConsistency", label: "Avatar identity, accessories and hands remain consistent." },
  { key: "greenScreenClean", label: "Green-screen removal is clean and avatar placement is proportionate." },
  { key: "syncAccurate", label: "Voice-over, lip movement, visuals and subtitles are synchronized." },
  { key: "subtitlesReadable", label: "Subtitles are accurate, readable and not obstructed." },
  { key: "noArtifactsOrBlankFrames", label: "No broken animations, awkward transitions, unintended blank frames or visual artifacts." },
];

export const GATE_META: {
  key: "C_topic" | "F_script" | "I_audio" | "K_avatar" | "M_storyboard" | "O_final";
  code: string;
  step: string;
  title: string;
  rule: string;
  route: string;
}[] = [
  { key: "C_topic", code: "C", step: "01", title: "Topic Approval", rule: "Do not proceed to copywriting until the topic is approved. AI research alone is not sufficient.", route: "/topics" },
  { key: "F_script", code: "F", step: "02", title: "Script Approval & Duration Check", rule: "Lock the script before generating audio. Any later script change may require audio and avatar regeneration.", route: "/script" },
  { key: "I_audio", code: "I", step: "04", title: "Audio & Timing Approval", rule: "Approve the master audio and timestamps derived from actual audio before generating avatar clips.", route: "/voiceover" },
  { key: "K_avatar", code: "K", step: "05", title: "Avatar Quality Approval", rule: "Check identity consistency, smartwatch (LEFT), yellow bracelet (RIGHT), hands, framing, mouth movement & timing.", route: "/avatar" },
  { key: "M_storyboard", code: "M", step: "06", title: "Storyboard Approval", rule: "Do not render the full video before the storyboard is approved.", route: "/storyboard" },
  { key: "O_final", code: "O", step: "08", title: "Final Quality Review", rule: "Verify all 10 verbatim checklist items before saving the approved final video separately from drafts.", route: "/render" },
];
