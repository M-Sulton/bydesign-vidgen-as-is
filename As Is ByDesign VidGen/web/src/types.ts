export type GateStatus = "pending" | "approved" | "revise" | "rejected";

export type GateKey =
  | "C_topic"
  | "F_script"
  | "I_audio"
  | "K_avatar"
  | "M_storyboard"
  | "O_final";

export interface SourceRef {
  title: string;
  url: string;
  note: string;
}

export interface TopicRecord {
  id: string;
  title: string;
  folder: "pending" | "checked" | "rejected-or-needs-review";
  audience: string;
  summary: string;
  credibilityNotes: string;
  singaporeRelevance: number;
  factualVerified: boolean;
  linkedContentId?: string | null;
  reviewer?: string;
  updatedAt?: string;
  sources: SourceRef[];
}

export interface GateDecision {
  status: GateStatus;
  reviewer: string;
  decidedAt: string | null;
  revisionRounds: number;
  reviewMinutes: number;
  manualOverride: boolean;
  notes: string;
  locked?: boolean;
  verifiedAgainstActualAudio?: boolean;
  qualityChecks?: {
    identity: boolean;
    smartwatchLeft: boolean;
    yellowBraceletRight: boolean;
    handsAndMic: boolean;
    framing: boolean;
    lipSync: boolean;
  };
  checklist?: Record<string, boolean>;
}

export interface ScriptVersion {
  version: number;
  provider: "claude" | "gpt";
  createdAt: string;
  note: string;
  hook: string;
  body: string;
  closing: string;
}

export interface SentenceClip {
  index: number;
  code: string;
  section: "hook" | "body" | "closing";
  text: string;
  start: number;
  end: number;
  status: "pending" | "generated" | "approved" | "retry_needed";
  attempts: number;
  credits: number;
  audioFile: string | null;
}

export interface AvatarClip {
  id: string;
  slot: "hook" | "middle" | "closing";
  mandatory: boolean;
  masterStart: number;
  masterEnd: number;
  durationSec: number;
  expression: string;
  status: "pending" | "generated" | "approved" | "retry_needed";
  attempts: number;
  credits: number;
  videoFile: string | null;
  framing: string;
}

export interface StoryboardScene {
  panel: number;
  timeRange: string;
  startSec: number;
  endSec: number;
  narration: string;
  visualDirection: string;
  assetSource: "Original Footage" | "AI Visual" | "Remotion Code / SVG";
  seanOnScreen: boolean;
  transition: string;
}

export interface StageMetric {
  handsOnMin: number;
  waitMin: number;
  attempts: number;
  failedAttempts: number;
  credits: number;
}

export interface BottleneckItem {
  stage: string;
  severity: "high" | "medium" | "low";
  description: string;
  adHocRef: boolean;
}

export interface AuditEntry {
  timestamp: string;
  actor: string;
  gate: string;
  action: string;
  note: string;
}

export interface BlurBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  label?: string;
}

export interface ProjectManifest {
  contentId: string;
  slug: string;
  title: string;
  audience: string;
  language: string;
  maxDurationSec: number;
  actualDurationSec: number;
  createdAt: string;
  updatedAt: string;
  owners: { workflow: string; presenter: string; reviewer: string };
  topic: {
    id: string;
    title: string;
    folder: "pending" | "checked" | "rejected-or-needs-review";
    summary: string;
    credibilityNotes: string;
    singaporeRelevance: number;
    factualVerified: boolean;
    sources: SourceRef[];
  };
  gates: Record<GateKey, GateDecision>;
  script: {
    activeVersion: number;
    provider: "claude" | "gpt";
    targetWpm: number;
    hook: string;
    body: string;
    closing: string;
    guidelinesChecked: {
      singaporeEnglish: boolean;
      factualMatch: boolean;
      hookBodyClosingFlow: boolean;
      under90Seconds: boolean;
    };
    versions: ScriptVersion[];
  };
  voiceover: {
    masterFile: string | null;
    masterDurationSec: number;
    timestampsVerified: boolean;
    rmsGapBeforeLu: number;
    rmsGapAfterLu: number;
    hookGainDb: number;
    endingTrimSec: number;
    gapSec: number;
    sentences: SentenceClip[];
  };
  avatar: {
    mode: "7s" | "15s";
    referenceFile: string | null;
    showInMiddle: boolean;
    greenScreenSpec: {
      colorMatrix: string;
      excessLow: number;
      excessHigh: number;
      medianBlurPx: number;
      gaussianSigma: number;
      codec: string;
    };
    clips: AvatarClip[];
  };
  storyboard: {
    version: number;
    compositionId: string;
    captionsEndSec: number;
    scenes: StoryboardScene[];
  };
  assets: {
    originalFootage: { slot: string; filename: string; path?: string; blurBoxes: BlurBox[]; sketchPaper: boolean; uploaded: boolean }[];
    aiVisuals: { slot: string; filename: string; path?: string; notes: string; uploaded: boolean }[];
  };
  renders: {
    drafts: {
      filename: string;
      path?: string;
      createdAt: string;
      durationSec: number;
      frames: number;
      fps: number;
      resolution: string;
      codec: string;
      clippingDetected: boolean;
      command: string;
      notes: string;
    }[];
    final: {
      filename: string;
      path?: string;
      approvedAt: string;
      durationSec: number;
    }[];
  };
  metrics: {
    baselineHours: number;
    byStage: Record<string, StageMetric>;
    creditsByTool: Record<string, number>;
  };
  bottlenecks: BottleneckItem[];
  auditLog: AuditEntry[];
}

export interface TreeNode {
  name: string;
  path: string;
  type: "dir" | "file";
  size?: number;
  modifiedAt?: string;
  children?: TreeNode[];
}
