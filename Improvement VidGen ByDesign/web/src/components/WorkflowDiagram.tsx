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
    if (status === "approved" || status === "done") return { fill: "#14241a", stroke: "#4f9466", text: "#d3eedb", sub: "#8eb89b", badge: "#3c7e52" };
    if (status === "revise" || status === "rejected") return { fill: "#2b1816", stroke: "#d97264", text: "#f7cdc8", sub: "#c8958f", badge: "#a94438" };
    if (status === "pending" || status === "active") return { fill: "#251f17", stroke: "#cbb18d", text: "#f3e7d5", sub: "#baa78b", badge: "#a68960" };
    if (kind === "branch") return { fill: "#171b21", stroke: "#343c46", text: "#aeb4bc", sub: "#7a818a", badge: "#4d5661" };
    return { fill: "#161a20", stroke: "#2e353f", text: "#e8e3da", sub: "#9097a0", badge: "#3d4651" };
  }
  if (status === "approved" || status === "done") return { fill: "#edf5f0", stroke: "#4f8d65", text: "#1e4b2e", sub: "#5b7564", badge: "#2f6b47" };
  if (status === "revise" || status === "rejected") return { fill: "#faeeec", stroke: "#ba5648", text: "#7a261c", sub: "#8a5a54", badge: "#9f3c30" };
  if (status === "pending" || status === "active") return { fill: "#f9f3e6", stroke: "#cbb18d", text: "#3d2f18", sub: "#7a6646", badge: "#a68960" };
  if (kind === "branch") return { fill: "#f3f0ea", stroke: "#cec6b7", text: "#5c6066", sub: "#82868c", badge: "#7b8086" };
  return { fill: "#ffffff", stroke: "#dfd8cb", text: "#23282e", sub: "#6f757c", badge: "#3a4047" };
}

export function WorkflowDiagram({ project }: { project: ProjectManifest }) {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const g = project.gates;
  const edgeMain = isDark ? "#66707a" : "#787f87";
  const edgeOk = isDark ? "#68b380" : "#2f6b47";
  const edgeNo = isDark ? "#e07a6d" : "#9f3c30";
  const edgeRev = isDark ? "#9f8a6e" : "#b59d7a";
  const revLabel = isDark ? "#c8b08d" : "#8b6f47";

  const nodes: FlowNode[] = [
    { id: "A", label: "Sean's Playbook", sub: "Topic backlog", x: 16, y: 20, w: 185, h: 54, kind: "step", route: "/topics", status: "done" },
    { id: "B", label: "Claude Research", sub: "Credibility & SG fit", x: 240, y: 20, w: 195, h: 54, kind: "step", route: "/topics", status: g.C_topic.status === "approved" ? "done" : "active" },
    { id: "C", label: "Human Topic Approval", sub: "Gate C", x: 474, y: 20, w: 190, h: 54, kind: "gate", route: "/approvals", status: g.C_topic.status },
    { id: "D", label: "Rejected / Review", sub: "Holding folder", x: 706, y: 20, w: 190, h: 54, kind: "branch", route: "/topics", status: g.C_topic.status === "rejected" ? "rejected" : "idle" },

    { id: "E", label: "Script & Copywriting", sub: "Claude / GPT compare", x: 474, y: 114, w: 190, h: 54, kind: "step", route: "/script", status: g.F_script.status === "approved" ? "done" : g.C_topic.status === "approved" ? "active" : "idle" },
    { id: "F", label: "Script Lock ≤ 90s", sub: "Gate F · Duration check", x: 240, y: 114, w: 195, h: 54, kind: "gate", route: "/approvals", status: g.F_script.status },
    { id: "G", label: "MiniMax Sentence VO", sub: "One sentence / gen", x: 16, y: 114, w: 185, h: 54, kind: "step", route: "/voiceover", status: project.voiceover.sentences.length > 0 && project.voiceover.sentences.every((s) => s.status === "approved") ? "done" : g.F_script.status === "approved" ? "active" : "idle" },

    { id: "H", label: "Merge & Timestamps", sub: "Actual audio alignment", x: 16, y: 208, w: 185, h: 54, kind: "step", route: "/voiceover", status: g.I_audio.status === "approved" ? "done" : "active" },
    { id: "I", label: "Audio & Timing Gate", sub: "Gate I", x: 240, y: 208, w: 195, h: 54, kind: "gate", route: "/approvals", status: g.I_audio.status },
    { id: "J", label: "Google Flow Avatar", sub: "7s baseline · 15s test", x: 474, y: 208, w: 190, h: 54, kind: "step", route: "/avatar", status: project.avatar.clips.some((c) => c.status === "retry_needed") ? "revise" : g.K_avatar.status === "approved" ? "done" : g.I_audio.status === "approved" ? "active" : "idle" },
    { id: "K", label: "Avatar Quality Gate", sub: "Gate K · Appendix A", x: 706, y: 208, w: 190, h: 54, kind: "gate", route: "/approvals", status: g.K_avatar.status },

    { id: "L", label: "Visual Storyboard", sub: "12 panels · RDV2Board", x: 706, y: 302, w: 190, h: 54, kind: "step", route: "/storyboard", status: g.M_storyboard.status === "approved" ? "done" : g.K_avatar.status === "approved" ? "active" : "idle" },
    { id: "M", label: "Storyboard Gate", sub: "Gate M", x: 474, y: 302, w: 190, h: 54, kind: "gate", route: "/approvals", status: g.M_storyboard.status },
    { id: "N", label: "Assembly & 9:16 Render", sub: "Remotion + BT.709 key", x: 240, y: 302, w: 195, h: 54, kind: "step", route: "/render", status: project.renders.drafts.length > 0 ? "done" : g.M_storyboard.status === "approved" ? "active" : "idle" },
    { id: "O", label: "Final Quality Review", sub: "Gate O · 10 checks", x: 16, y: 302, w: 185, h: 54, kind: "gate", route: "/approvals", status: g.O_final.status },

    { id: "P", label: "FINAL VIDEO (07_render/final/)", sub: `${project.actualDurationSec ? project.actualDurationSec.toFixed(2) : "—"}s / 90.00s · Vertical 9:16 · 1080×1920`, x: 240, y: 388, w: 424, h: 50, kind: "final", route: "/render", status: g.O_final.status === "approved" ? "approved" : "idle" },
  ];

  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const arrow = (x1: number, y1: number, x2: number, y2: number, color = edgeMain, dashed = false) => (
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={1.35} strokeDasharray={dashed ? "4 3" : undefined} markerEnd={dashed ? "url(#v2-arrow-muted)" : "url(#v2-arrow-main)"} />
  );

  return (
    <div
      className="overflow-x-auto p-5"
      style={{
        backgroundColor: isDark ? "#101318" : "#faf8f4",
        backgroundImage: isDark
          ? "radial-gradient(rgba(203,177,141,0.12) 1px, transparent 1px)"
          : "radial-gradient(rgba(139,111,71,0.14) 1px, transparent 1px)",
        backgroundSize: "18px 18px",
      }}
    >
      <svg viewBox="0 0 912 456" className="min-w-[820px] w-full">
        <defs>
          <marker id="v2-arrow-main" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 z" fill={edgeMain} />
          </marker>
          <marker id="v2-arrow-muted" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 z" fill={edgeRev} />
          </marker>
        </defs>

        {arrow(byId.A.x + byId.A.w, 47, byId.B.x, 47, edgeMain)}
        {arrow(byId.B.x + byId.B.w, 47, byId.C.x, 47, edgeMain)}
        {arrow(byId.C.x + byId.C.w, 47, byId.D.x, 47, edgeNo, true)}
        <text x="685" y="39" textAnchor="middle" fontSize="8.5" fill={edgeNo} fontFamily="JetBrains Mono">NO</text>

        {arrow(byId.C.x + byId.C.w / 2, 74, byId.E.x + byId.E.w / 2, 114, edgeOk)}
        <text x="580" y="98" fontSize="8.5" fill={edgeOk} fontFamily="JetBrains Mono">OK</text>

        {arrow(byId.E.x, 141, byId.F.x + byId.F.w, 141, edgeMain)}
        {arrow(byId.F.x, 141, byId.G.x + byId.G.w, 141, edgeOk)}
        <text x="220" y="133" textAnchor="middle" fontSize="8.5" fill={edgeOk} fontFamily="JetBrains Mono">OK</text>

        {arrow(byId.G.x + byId.G.w / 2, 168, byId.H.x + byId.H.w / 2, 208, edgeMain)}
        {arrow(byId.H.x + byId.H.w, 235, byId.I.x, 235, edgeMain)}
        {arrow(byId.I.x + byId.I.w, 235, byId.J.x, 235, edgeOk)}
        <text x="454" y="227" textAnchor="middle" fontSize="8.5" fill={edgeOk} fontFamily="JetBrains Mono">OK</text>
        {arrow(byId.J.x + byId.J.w, 235, byId.K.x, 235, edgeMain)}

        {arrow(byId.K.x + byId.K.w / 2, 262, byId.L.x + byId.L.w / 2, 302, edgeOk)}
        <text x="812" y="286" fontSize="8.5" fill={edgeOk} fontFamily="JetBrains Mono">OK</text>

        {arrow(byId.L.x, 329, byId.M.x + byId.M.w, 329, edgeMain)}
        {arrow(byId.M.x, 329, byId.N.x + byId.N.w, 329, edgeOk)}
        <text x="454" y="321" textAnchor="middle" fontSize="8.5" fill={edgeOk} fontFamily="JetBrains Mono">OK</text>
        {arrow(byId.N.x, 329, byId.O.x + byId.O.w, 329, edgeMain)}

        <path d={`M ${byId.O.x + byId.O.w / 2} 356 L ${byId.O.x + byId.O.w / 2} 413 L ${byId.P.x} 413`} fill="none" stroke={edgeOk} strokeWidth={1.6} markerEnd="url(#v2-arrow-main)" />
        <text x="155" y="405" fontSize="8.5" fill={edgeOk} fontFamily="JetBrains Mono">APPROVED</text>

        <path d="M 337 114 Q 454 88 538 114" fill="none" stroke={edgeRev} strokeWidth={1} strokeDasharray="3 3" markerEnd="url(#v2-arrow-muted)" />
        <text x="454" y="96" textAnchor="middle" fontSize="7.5" fill={revLabel} fontFamily="JetBrains Mono">revise → E</text>
        <path d="M 337 208 Q 210 182 120 168" fill="none" stroke={edgeRev} strokeWidth={1} strokeDasharray="3 3" markerEnd="url(#v2-arrow-muted)" />
        <text x="235" y="185" textAnchor="middle" fontSize="7.5" fill={revLabel} fontFamily="JetBrains Mono">revise → G</text>
        <path d="M 800 208 Q 684 182 570 208" fill="none" stroke={edgeRev} strokeWidth={1} strokeDasharray="3 3" markerEnd="url(#v2-arrow-muted)" />
        <text x="685" y="191" textAnchor="middle" fontSize="7.5" fill={revLabel} fontFamily="JetBrains Mono">revise → J</text>
        <path d="M 569 302 Q 685 276 785 302" fill="none" stroke={edgeRev} strokeWidth={1} strokeDasharray="3 3" markerEnd="url(#v2-arrow-muted)" />
        <text x="685" y="283" textAnchor="middle" fontSize="7.5" fill={revLabel} fontFamily="JetBrains Mono">revise → L</text>
        <path d="M 108 302 Q 222 276 332 302" fill="none" stroke={edgeRev} strokeWidth={1} strokeDasharray="3 3" markerEnd="url(#v2-arrow-muted)" />
        <text x="222" y="283" textAnchor="middle" fontSize="7.5" fill={revLabel} fontFamily="JetBrains Mono">revise → N</text>

        {nodes.map((node) => {
          const st = statusStyle(node.status, node.kind, isDark);
          const isGate = node.kind === "gate";
          const isFinal = node.kind === "final";
          return (
            <g key={node.id} onClick={() => navigate(node.route)} className="cursor-pointer transition-opacity hover:opacity-85">
              <rect
                x={node.x}
                y={node.y}
                width={node.w}
                height={node.h}
                rx={8}
                fill={isFinal && node.status !== "approved" ? "#15181c" : st.fill}
                stroke={isFinal && node.status !== "approved" ? "#cbb18d" : st.stroke}
                strokeWidth={isGate || isFinal ? 1.6 : 1.1}
              />
              <rect
                x={node.x + 6}
                y={node.y + 8}
                width={isGate ? 24 : 22}
                height={node.h - 16}
                rx={5}
                fill={isFinal && node.status !== "approved" ? "#cbb18d" : st.badge}
              />
              <text
                x={node.x + (isGate ? 18 : 17)}
                y={node.y + node.h / 2 + 4}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="600"
                fontFamily="JetBrains Mono"
                fill={isFinal && node.status !== "approved" ? "#141618" : "#ffffff"}
              >
                {node.id}
              </text>
              <text
                x={node.x + (isGate ? 38 : 36)}
                y={node.y + (node.sub ? 23 : 31)}
                fontSize="11.2"
                fontWeight="600"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fill={isFinal && node.status !== "approved" ? "#e9d5b5" : st.text}
              >
                {node.label}
              </text>
              {node.sub && (
                <text
                  x={node.x + (isGate ? 38 : 36)}
                  y={node.y + 40}
                  fontSize="9.3"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                  fill={isFinal && node.status !== "approved" ? "#b8b1a5" : st.sub}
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
