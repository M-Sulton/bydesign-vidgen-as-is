import { useEffect, useState } from "react";
import { Copy, Download, FileCode2, Folder, RefreshCw } from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { api, fmtBytes } from "../lib/api";
import type { TreeNode } from "../types";
import { Btn, Card, SectionHeader } from "../components/Ui";

function TreeView({ nodes, depth = 0 }: { nodes: TreeNode[]; depth?: number }) {
  return (
    <div className={depth > 0 ? "ml-4 border-l border-[#e4e1da] pl-3" : ""}>
      {nodes.map((node) => (
        <div key={node.path} className="py-0.5">
          {node.type === "dir" ? (
            <div>
              <div className="flex items-center gap-1.5 py-1 text-[12px] font-medium text-[#41484f]">
                <Folder className="h-3.5 w-3.5 text-[#cbb18d]" />
                <span className="font-mono-num">{node.name}/</span>
              </div>
              {node.children && node.children.length > 0 && <TreeView nodes={node.children} depth={depth + 1} />}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 py-0.5 text-[11.5px] hover:bg-[#fbfaf8]">
              <a
                href={`/api/files?path=${encodeURIComponent(node.path)}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 font-mono-num text-[#4f565d] hover:text-[#a68960]"
              >
                <FileCode2 className="h-3 w-3 text-[#808285]" />
                {node.name}
              </a>
              <span className="font-mono-num text-[10px] text-[#9aa0a6]">{fmtBytes(node.size)}</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function AssetsManifestPage() {
  const { activeProject, notify } = useStudio();
  const [tree, setTree] = useState<TreeNode[]>([]);
  const [scripts, setScripts] = useState<{ filename: string; size: number; lines: number; preview: string }[]>([]);
  const [loading, setLoading] = useState(false);

  async function loadTree() {
    setLoading(true);
    try {
      const res = await api<{ tree: TreeNode[]; scripts: typeof scripts }>("/api/tree");
      setTree(res.tree);
      setScripts(res.scripts);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTree();
  }, [activeProject?.updatedAt]);

  const manifestJson = activeProject ? JSON.stringify(activeProject, null, 2) : "{}";

  return (
    <div>
      <SectionHeader
        num="FS"
        eyebrow="PDF Section 5 · Live Disk Synchronization"
        title="content-production/ Tree & manifest.json"
        subtitle="Struktur folder fisik pada disk yang tersinkronisasi real-time dengan web studio, ditambah daftar skrip referensi Robot Dock v2 di As Is ByDesign VidGen/scripts/."
        right={
          <Btn variant="ghost" onClick={loadTree} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh Disk Tree
          </Btn>
        }
      />

      <div className="mb-6 grid gap-6 lg:grid-cols-[0.95fr_1.25fr]">
        <Card title="Live Folder Tree (content-production/)" meta="Klik nama file untuk membuka / mengunduh langsung.">
          <div className="max-h-[540px] overflow-auto p-5">
            <TreeView nodes={tree} />
          </div>
        </Card>

        <Card
          title={`Live manifest.json — ${activeProject?.contentId || ""}`}
          right={
            <div className="flex gap-1.5">
              <Btn
                variant="ghost"
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(manifestJson);
                  notify("manifest.json disalin.");
                }}
              >
                <Copy className="h-3 w-3" /> Copy
              </Btn>
              <Btn
                variant="sand"
                size="sm"
                onClick={() => {
                  const blob = new Blob([manifestJson], { type: "application/json" });
                  const a = document.createElement("a");
                  a.href = URL.createObjectURL(blob);
                  a.download = "manifest.json";
                  a.click();
                }}
              >
                <Download className="h-3 w-3" /> Download
              </Btn>
            </div>
          }
        >
          <pre className="max-h-[540px] overflow-auto bg-[#111315] p-5 font-mono-num text-[11px] leading-relaxed text-[#e6e2d8]">
            {manifestJson}
          </pre>
        </Card>
      </div>

      <Card title="Reference Pipeline Scripts (As Is ByDesign VidGen/scripts/)" meta="Implementasi referensi Robot Dock v2 (Python & Node.js) untuk reproduksi offline.">
        <div className="grid divide-y divide-[#efece6] md:grid-cols-2 md:divide-x md:divide-y">
          {scripts.map((sc) => (
            <div key={sc.filename} className="p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono-num text-[12.5px] font-medium text-[#41484f]">{sc.filename}</span>
                <span className="font-mono-num text-[10px] text-[#a68960]">
                  {sc.lines} lines · {fmtBytes(sc.size)}
                </span>
              </div>
              <pre className="mt-2 max-h-24 overflow-hidden bg-[#fbfaf8] p-2 font-mono-num text-[10.5px] text-[#5c636a] border border-[#efece6]">
                {sc.preview}
              </pre>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
