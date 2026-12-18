import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { BookOpen } from "lucide-react";
import { api } from "../lib/api";
import { Card, SectionHeader } from "../components/Ui";

interface DocItem {
  filename: string;
  title: string;
  size: number;
}

export function DocsPage() {
  const [docs, setDocs] = useState<DocItem[]>([]);
  const [selected, setSelected] = useState<string>("00-overview.md");
  const [content, setContent] = useState<string>("");

  useEffect(() => {
    api<{ docs: DocItem[] }>("/api/docs").then((res) => {
      setDocs(res.docs);
      if (res.docs.length && !res.docs.some((d) => d.filename === selected)) {
        setSelected(res.docs[0].filename);
      }
    });
  }, []);

  useEffect(() => {
    if (!selected) return;
    api<{ content: string }>(`/api/docs/${encodeURIComponent(selected)}`)
      .then((res) => setContent(res.content))
      .catch(() => setContent("Failed to load document."));
  }, [selected]);

  return (
    <div>
      <SectionHeader
        num="DOC"
        eyebrow="As Is ByDesign VidGen/docs/"
        title="How to Reproduce This Flow Pipeline"
        subtitle="Dokumentasi lengkap 100% dari PDF referensi: panduan Step 1–8, environment Robot Dock v2, Appendix A verbatim, skema manifest, checklist Phase 1, dan brief eksplorasi."
      />

      <div className="grid gap-6 lg:grid-cols-[270px_1fr]">
        <Card title="Documentation Index">
          <nav className="divide-y divide-[#efece6]">
            {docs.map((doc) => {
              const active = doc.filename === selected;
              return (
                <button
                  key={doc.filename}
                  onClick={() => setSelected(doc.filename)}
                  className={`flex w-full cursor-pointer items-start gap-2.5 px-4 py-3 text-left transition-colors ${
                    active ? "border-l-2 border-[#cbb18d] bg-[#faf6ef] text-[#111315]" : "text-[#4f565d] hover:bg-[#fbfaf8]"
                  }`}
                >
                  <BookOpen className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${active ? "text-[#a68960]" : "text-[#9a9da1]"}`} />
                  <div>
                    <div className="font-mono-num text-[10px] text-[#a68960]">{doc.filename}</div>
                    <div className="mt-0.5 text-[12px] font-medium leading-snug">{doc.title}</div>
                  </div>
                </button>
              );
            })}
          </nav>
        </Card>

        <Card>
          <article className="bd-prose p-6 lg:p-9">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
          </article>
        </Card>
      </div>
    </div>
  );
}
