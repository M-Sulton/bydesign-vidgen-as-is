import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import type { GateStatus, ProjectManifest } from "../types";

interface FlowNode {
  id: string;
  label: string;
  sub?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "step" | "gate" | "branch" | "final";
  route: string;
  status: GateStatus | "done" | "active" | "idle";
}

function statusStyle(status: FlowNode["status"], kind: FlowNode["kind"], isDark: boolean) {
  if (isDark) {
    if (status === "approved" || status === "done") {
      return { fill: "#16241b", stroke: "#5da071", text: "#cfead6", sub: "#90b99c", badge: "#4d8a60" };
    }
    if (status === "revise" || status === "rejected") {
      return { fill: "#2a1816", stroke: "#d97568", text: "#f5ccc7", sub: "#c89790", badge: "#a94438" };
    }
    if (status === "pending" || status === "active") {
      return { fill: "#241f18", stroke: "#cbb18d", text: "#f0e5d5", sub: "#b8a68a", badge: "#a68960" };
    }
    if (kind === "branch") {
      return { fill: "#181c21", stroke: "#3a424b", text: "#b3b8be", sub: "#828890", badge: "#565e67" };
    }
    return { fill: "#16191d", stroke: "#333a43", text: "#e4e0d8", sub: "#9298a0", badge: "#49525c" };
  }
  if (status === "approved" || status === "done") {
    return { fill: "#f1f7f3", stroke: "#4d8a60", text: "#234e31", sub: "#6c7278", badge: "#4d8a60" };
  }
  if (status === "revise" || status === "rejected") {
    return { fill: "#fbf2f1", stroke: "#a94438", text: "#7a251b", sub: "#6c7278", badge: "#a94438" };
  }
  if (status === "pending" || status === "active") {
    return { fill: "#faf6ef", stroke: "#cbb18d", text: "#41484f", sub: "#6c7278", badge: "#a68960" };
  }
  if (kind === "branch") {
    return { fill: "#f7f5f1", stroke: "#c9c4bb", text: "#60656a", sub: "#6c7278", badge: "#808285" };
  }
  return { fill: "#ffffff", stroke: "#d9d5cd", text: "#41484f", sub: "#6c7278", badge: "#bcbec0" };
}

/**
 * Exact visual clone of Section 2 Mermaid flowchart (nodes A through P)
 * from AI_Content_Production_Workflow_Updated.pdf pages 1–2.
 */
export function WorkflowDiagram({ project }: { project: ProjectManifest }) {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const g = project.gates;
  const edgeMain = isDark ? "#76808a" : "#41484f";
  const edgeOk = isDark ? "#6fb383" : "#4d8a60";
  const edgeNo = isDark ? "#df7a6d" : "#a94438";
  const edgeRev = isDark ? "#9e8b70" : "#b5a58d";
  const revLabel = isDark ? "#bfa989" : "#8d7858";

  const nodes: FlowNode[] = [
    // Row 1: Topic -> Research -> Gate C -> Branch D
    { id: "A", label: "Sean's Content Playbook", sub: "Input backlog", x: 16, y: 20, w: 185, h: 52, kind: "step", route: "/topics", status: "done" },
    { id: "B", label: "Claude: Topic Research", sub: "Credibility & SG relevance", x: 240, y: 20, w: 195, h: 52, kind: "step", route: "/topics", status: g.C_topic.status === "approved" ? "done" : "active" },
    { id: "C", label: "Human Topic Approval", sub: "Gate C", x: 474, y: 20, w: 190, h: 52, kind: "gate", route: "/approvals", status: g.C_topic.status },
    { id: "D", label: "Rejected / Review Folder", sub: "Separate holding", x: 706, y: 20, w: 190, h: 52, kind: "branch", route: "/topics", status: g.C_topic.status === "rejected" ? "rejected" : "idle" },

    // Row 2: Script -> Gate F -> MiniMax VO -> Merge & Timestamps
    { id: "E", label: "Script & Copywriting", sub: "Claude / GPT compare", x: 474, y: 112, w: 190, h: 52, kind: "step", route: "/script", status: g.F_script.status === "approved" ? "done" : g.C_topic.status === "approved" ? "active" : "idle" },
    { id: "F", label: "Script & Duration ≤90s", sub: "Gate F · Lock script", x: 240, y: 112, w: 195, h: 52, kind: "gate", route: "/approvals", status: g.F_script.status },
    { id: "G", label: "MiniMax: Sentence VO", sub: "One sentence at a time", x: 16, y: 112, w: 185, h: 52, kind: "step", route: "/voiceover", status: project.voiceover.sentences.length > 0 && project.voiceover.sentences.every((s) => s.status === "approved") ? "done" : g.F_script.status === "approved" ? "active" : "idle" },

    // Row 3: Merge -> Gate I -> Google Flow -> Gate K
    { id: "H", label: "Merge Audio & Timestamps", sub: "Actual audio timing", x: 16, y: 204, w: 185, h: 52, kind: "step", route: "/voiceover", status: g.I_audio.status === "approved" ? "done" : "active" },
    { id: "I", label: "Audio & Timing Approval", sub: "Gate I", x: 240, y: 204, w: 195, h: 52, kind: "gate", route: "/approvals", status: g.I_audio.status },
    { id: "J", label: "Google Flow: Sean Avatar", sub: "7s baseline · 15s test", x: 474, y: 204, w: 190, h: 52, kind: "step", route: "/avatar", status: project.avatar.clips.some((c) => c.status === "retry_needed") ? "revise" : g.K_avatar.status === "approved" ? "done" : g.I_audio.status === "approved" ? "active" : "idle" },
    { id: "K", label: "Avatar Quality Approval", sub: "Gate K", x: 706, y: 204, w: 190, h: 52, kind: "gate", route: "/approvals", status: g.K_avatar.status },

    // Row 4: Storyboard -> Gate M -> Render -> Gate O -> Final Video P
    { id: "L", label: "Claude Code: Storyboard", sub: "Script + assets (12 panels)", x: 706, y: 296, w: 190, h: 52, kind: "step", route: "/storyboard", status: g.M_storyboard.status === "approved" ? "done" : g.K_avatar.status === "approved" ? "active" : "idle" },
    { id: "M", label: "Storyboard Approval", sub: "Gate M", x: 474, y: 296, w: 190, h: 52, kind: "gate", route: "/approvals", status: g.M_storyboard.status },
    { id: "N", label: "Assembly & 9:16 Render", sub: "Remotion RDV2 + keying", x: 240, y: 296, w: 195, h: 52, kind: "step", route: "/render", status: project.renders.drafts.length > 0 ? "done" : g.M_storyboard.status === "approved" ? "active" : "idle" },
    { id: "O", label: "Final Quality Review", sub: "Gate O · 10 checks", x: 16, y: 296, w: 185, h: 52, kind: "gate", route: "/approvals", status: g.O_final.status },

    // Row 5: Final Video P
    { id: "P", label: "FINAL VIDEO (07_render/final/)", sub: `${project.actualDurationSec ? project.actualDurationSec.toFixed(2) : "—"}s / 90.00s · Vertical 9:16 · 1080×1920`, x: 240, y: 382, w: 424, h: 48, kind: "final", route: "/render", status: g.O_final.status === "approved" ? "approved" : "idle" },
  ];

  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const arrow = (x1: number, y1: number, x2: number, y2: number, color = "#808285", dashed = false) => (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={color}
      strokeWidth={1.3}
      strokeDasharray={dashed ? "4 3" : undefined}
      markerEnd={dashed ? "url(#arrow-muted)" : "url(#arrow-slate)"}
    />
  );

  return (
    <div className={`overflow-x-auto p-4 ${isDark ? "bg-[#121518]" : "bg-[#fbfaf8]"}`}>
      <svg viewBox="0 0 912 448" className="min-w-[820px] w-full">
        <defs>
          <marker id="arrow-slate" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 z" fill={edgeMain} />
          </marker>
          <marker id="arrow-muted" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 z" fill={edgeRev} />
          </marker>
        </defs>

        {/* Forward Edges */}
        {arrow(byId.A.x + byId.A.w, 46, byId.B.x, 46, edgeMain)}
        {arrow(byId.B.x + byId.B.w, 46, byId.C.x, 46, edgeMain)}
        {arrow(byId.C.x + byId.C.w, 46, byId.D.x, 46, edgeNo, true)}
        <text x="685" y="38" textAnchor="middle" fontSize="8.5" fill={edgeNo} fontFamily="JetBrains Mono">NO</text>

        {arrow(byId.C.x + byId.C.w / 2, 72, byId.E.x + byId.E.w / 2, 112, edgeOk)}
        <text x="580" y="96" fontSize="8.5" fill={edgeOk} fontFamily="JetBrains Mono">OK</text>

        {arrow(byId.E.x, 138, byId.F.x + byId.F.w, 138, edgeMain)}
        {arrow(byId.F.x, 138, byId.G.x + byId.G.w, 138, edgeOk)}
        <text x="220" y="131" textAnchor="middle" fontSize="8.5" fill={edgeOk} fontFamily="JetBrains Mono">OK</text>

        {arrow(byId.G.x + byId.G.w / 2, 164, byId.H.x + byId.H.w / 2, 204, edgeMain)}
        {arrow(byId.H.x + byId.H.w, 230, byId.I.x, 230, edgeMain)}
        {arrow(byId.I.x + byId.I.w, 230, byId.J.x, 230, edgeOk)}
        <text x="454" y="223" textAnchor="middle" fontSize="8.5" fill={edgeOk} fontFamily="JetBrains Mono">OK</text>
        {arrow(byId.J.x + byId.J.w, 230, byId.K.x, 230, edgeMain)}

        {arrow(byId.K.x + byId.K.w / 2, 256, byId.L.x + byId.L.w / 2, 296, edgeOk)}
        <text x="812" y="280" fontSize="8.5" fill={edgeOk} fontFamily="JetBrains Mono">OK</text>

        {arrow(byId.L.x, 322, byId.M.x + byId.M.w, 322, edgeMain)}
        {arrow(byId.M.x, 322, byId.N.x + byId.N.w, 322, edgeOk)}
        <text x="454" y="315" textAnchor="middle" fontSize="8.5" fill={edgeOk} fontFamily="JetBrains Mono">OK</text>
        {arrow(byId.N.x, 322, byId.O.x + byId.O.w, 322, edgeMain)}

        {/* O -> P */}
        <path
          d={`M ${byId.O.x + byId.O.w / 2} 348 L ${byId.O.x + byId.O.w / 2} 406 L ${byId.P.x} 406`}
          fill="none"
          stroke={edgeOk}
          strokeWidth={1.5}
          markerEnd="url(#arrow-slate)"
        />
        <text x="155" y="399" fontSize="8.5" fill={edgeOk} fontFamily="JetBrains Mono">APPROVED</text>

        {/* Revision feedback loops (subtle dashed arches) */}
        <path d="M 337 112 Q 454 88 538 112" fill="none" stroke={edgeRev} strokeWidth={1} strokeDasharray="3 3" markerEnd="url(#arrow-muted)" />
        <text x="454" y="96" textAnchor="middle" fontSize="7.5" fill={revLabel} fontFamily="JetBrains Mono">revise → E</text>

        <path d="M 337 204 Q 210 180 120 164" fill="none" stroke={edgeRev} strokeWidth={1} strokeDasharray="3 3" markerEnd="url(#arrow-muted)" />
        <text x="235" y="182" textAnchor="middle" fontSize="7.5" fill={revLabel} fontFamily="JetBrains Mono">revise → G</text>

        <path d="M 800 204 Q 684 180 570 204" fill="none" stroke={edgeRev} strokeWidth={1} strokeDasharray="3 3" markerEnd="url(#arrow-muted)" />
        <text x="685" y="188" textAnchor="middle" fontSize="7.5" fill={revLabel} fontFamily="JetBrains Mono">revise → J</text>

        <path d="M 569 296 Q 685 274 785 296" fill="none" stroke={edgeRev} strokeWidth={1} strokeDasharray="3 3" markerEnd="url(#arrow-muted)" />
        <text x="685" y="279" textAnchor="middle" fontSize="7.5" fill={revLabel} fontFamily="JetBrains Mono">revise → L</text>

        <path d="M 108 296 Q 222 274 332 296" fill="none" stroke={edgeRev} strokeWidth={1} strokeDasharray="3 3" markerEnd="url(#arrow-muted)" />
        <text x="222" y="279" textAnchor="middle" fontSize="7.5" fill={revLabel} fontFamily="JetBrains Mono">revise → N</text>

        {/* Nodes */}
        {nodes.map((node) => {
          const st = statusStyle(node.status, node.kind, isDark);
          const isGate = node.kind === "gate";
          const isFinal = node.kind === "final";
          return (
            <g
              key={node.id}
              onClick={() => navigate(node.route)}
              className="cursor-pointer transition-opacity hover:opacity-85"
            >
              <rect
                x={node.x}
                y={node.y}
                width={node.w}
                height={node.h}
                fill={isFinal && node.status !== "approved" ? "#14171a" : st.fill}
                stroke={isFinal && node.status !== "approved" ? "#cbb18d" : st.stroke}
                strokeWidth={isGate || isFinal ? 1.8 : 1.1}
              />
              {/* Left architectural index bar */}
              <rect
                x={node.x}
                y={node.y}
                width={isGate ? 24 : 20}
                height={node.h}
                fill={isFinal && node.status !== "approved" ? "#cbb18d" : st.badge}
                opacity={isGate || isFinal ? 1 : 0.9}
              />
              <text
                x={node.x + (isGate ? 12 : 10)}
                y={node.y + node.h / 2 + 4}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fontFamily="JetBrains Mono"
                fill={isFinal && node.status !== "approved" ? "#111315" : "#ffffff"}
              >
                {node.id}
              </text>
              <text
                x={node.x + (isGate ? 32 : 28)}
                y={node.y + (node.sub ? 22 : 30)}
                fontSize="11"
                fontWeight={isGate || isFinal ? "600" : "500"}
                fontFamily="Roboto Condensed, sans-serif"
                fill={isFinal && node.status !== "approved" ? "#cbb18d" : st.text}
              >
                {node.label}
              </text>
              {node.sub && (
                <text
                  x={node.x + (isGate ? 32 : 28)}
                  y={node.y + 39}
                  fontSize="9.2"
                  fontFamily="Roboto, sans-serif"
                  fill={isFinal && node.status !== "approved" ? "#b8b3a8" : st.sub}
                >
                  {node.sub}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
