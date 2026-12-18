import React, { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  AudioLines,
  BarChart3,
  BookOpen,
  CheckSquare,
  Clapperboard,
  FileText,
  FolderTree,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Menu,
  Plus,
  UserRound,
  X,
} from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { useTheme } from "../context/ThemeContext";
import { ByDesignWordmark } from "./BrandLogo";
import { ThemeToggle } from "./ThemeToggle";
import { Btn } from "./Ui";

const NAV_GROUPS = [
  {
    label: "Studio",
    items: [
      { to: "/", label: "Dashboard", num: "00", icon: LayoutDashboard, end: true },
      { to: "/approvals", label: "Approval Hub", num: "QC", icon: CheckSquare },
    ],
  },
  {
    label: "AS-IS Pipeline (Steps 1–8)",
    items: [
      { to: "/topics", label: "Topics & Playbook", num: "01", icon: Lightbulb },
      { to: "/script", label: "Script & Copy", num: "02", icon: FileText },
      { to: "/voiceover", label: "Voice-Over & Merge", num: "03", icon: AudioLines },
      { to: "/avatar", label: "Sean Avatar (Flow)", num: "05", icon: UserRound },
      { to: "/storyboard", label: "Storyboard", num: "06", icon: Clapperboard },
      { to: "/render", label: "Assembly & Review", num: "07", icon: Clapperboard },
    ],
  },
  {
    label: "Reference & Baseline",
    items: [
      { to: "/metrics", label: "Metrics & Gaps", num: "M", icon: BarChart3 },
      { to: "/assets-manifest", label: "Assets & Manifest", num: "FS", icon: FolderTree },
      { to: "/docs", label: "Reproduce Docs", num: "DOC", icon: BookOpen },
    ],
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout, projects, activeProject, setActiveProjectId, createNewProject, toast, notify } = useStudio();
  const { isDark } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [newModal, setNewModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newAudience, setNewAudience] = useState("Singapore homeowners (HDB / BTO / Condo)");
  const location = useLocation();
  const navigate = useNavigate();

  const pendingGates = activeProject
    ? Object.values(activeProject.gates).filter((g) => g.status === "pending" || g.status === "revise").length
    : 0;

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      await createNewProject({
        title: newTitle.trim(),
        slug: newSlug.trim() || newTitle.trim(),
        audience: newAudience.trim(),
      });
      setNewModal(false);
      setNewTitle("");
      setNewSlug("");
      navigate("/topics");
    } catch (err) {
      notify((err as Error).message, "error");
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#fbfaf8]">
      <div className="flex h-16 items-center justify-between border-b border-[#e4e1da] bg-white px-5">
        <div className="flex flex-col">
          <ByDesignWordmark size="sm" tone={isDark ? "sand" : "slate"} />
          <span className="mt-1 font-mono-num text-[9.5px] uppercase tracking-[0.14em] text-[#a68960]">
            VidGen · AS-IS Studio
          </span>
        </div>
        <button
          className="text-[#41484f] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Active Content Piece Selector */}
      <div className="border-b border-[#e4e1da] bg-white px-4 py-3.5">
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#808285]">
            Active Content
          </label>
          <button
            onClick={() => setNewModal(true)}
            className="inline-flex cursor-pointer items-center gap-1 text-[10px] font-medium uppercase tracking-[0.1em] text-[#a68960] hover:text-[#41484f]"
          >
            <Plus className="h-3 w-3" /> New
          </button>
        </div>
        <select
          value={activeProject?.contentId || ""}
          onChange={(e) => setActiveProjectId(e.target.value)}
          className="mt-1.5 w-full border border-[#d8d4cc] bg-[#fbfaf8] px-2.5 py-2 font-mono-num text-[11px] text-[#111315] outline-none focus:border-[#cbb18d]"
        >
          {projects.map((p) => (
            <option key={p.contentId} value={p.contentId}>
              {p.contentId}
            </option>
          ))}
        </select>
        {activeProject && (
          <div className="mt-2 flex items-center justify-between text-[11px] text-[#6c7278]">
            <span className="tabular-nums">
              {activeProject.actualDurationSec ? `${activeProject.actualDurationSec.toFixed(1)}s` : "0.0s"} / 90.0s
            </span>
            <span className="font-mono-num text-[10px] uppercase text-[#a68960]">
              {activeProject.owners.presenter} · SG
            </span>
          </div>
        )}
      </div>

      {/* Nav Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-5">
            <p className="mb-1.5 px-2.5 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#95989c]">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isApprovals = item.to === "/approvals";
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `group flex items-center justify-between border-l-2 px-2.5 py-2 text-[12.5px] transition-colors ${
                        isActive
                          ? "border-[#cbb18d] bg-white font-medium text-[#111315]"
                          : "border-transparent font-normal text-[#4f565d] hover:border-[#d9d5cd] hover:bg-white/70 hover:text-[#111315]"
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-3.5 w-3.5 text-[#808285] group-hover:text-[#41484f]" strokeWidth={1.75} />
                      <span>{item.label}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      {isApprovals && pendingGates > 0 && (
                        <span className="border border-[#cbb18d] bg-[#faf6ef] px-1.5 py-0 font-mono-num text-[9.5px] font-medium text-[#7c6139]">
                          {pendingGates}
                        </span>
                      )}
                      <span className="font-mono-num text-[9.5px] text-[#a2a5a9]">{item.num}</span>
                    </span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom operator strip */}
      <div className="border-t border-[#e4e1da] bg-[#111315] px-4 py-3.5 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-mono-num text-[10.5px] uppercase tracking-[0.12em] text-[#cbb18d]">
              {user?.username || "bydesign"}
            </p>
            <p className="text-[10.5px] font-light text-[#a0a5ab]">Ruth · Sean · Andre</p>
          </div>
          <button
            onClick={logout}
            title="Sign Out"
            className="inline-flex cursor-pointer items-center gap-1 border border-[#32383e] px-2 py-1 text-[10px] uppercase tracking-[0.1em] text-[#d5d8dc] hover:border-[#cbb18d] hover:text-[#cbb18d]"
          >
            <LogOut className="h-3 w-3" /> Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-white text-[#1a1d20]">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#e4e1da] lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 border-r border-[#e4e1da] bg-[#fbfaf8]">{sidebarContent}</div>
          <div className="flex-1 bg-black/45" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top architectural header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#e4e1da] bg-white/95 px-5 backdrop-blur-sm lg:px-8">
          <div className="flex items-center gap-3">
            <button
              className="border border-[#e4e1da] p-1.5 text-[#41484f] lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2.5 text-[11px] uppercase tracking-[0.14em]">
              <span className="font-semibold text-[#41484f]">By Design Works</span>
              <span className="text-[#d2cdc3]">/</span>
              <span className="font-light text-[#808285]">
                {location.pathname === "/" ? "Overview" : location.pathname.replace("/", "").replace("-", " ")}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <span className="hidden border border-[#e4e1da] bg-[#fbfaf8] px-2.5 py-1 font-mono-num text-[10px] uppercase tracking-[0.1em] text-[#41484f] sm:inline-block">
              AS-IS CLONE · HYBRID HUMAN-GATED
            </span>
            <a
              href="https://bydesignworks.com/"
              target="_blank"
              rel="noreferrer"
              className="hidden text-[11px] font-medium uppercase tracking-[0.12em] text-[#808285] hover:text-[#cbb18d] md:inline-block"
            >
              bydesignworks.com ↗
            </a>
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 py-6 lg:px-8 lg:py-8 xl:max-w-[1620px] 2xl:max-w-[2040px] 2xl:px-12">
          {children}
        </main>

        {/* Authentic black By Design Works footer anchor */}
        <footer className="border-t border-[#e4e1da] bg-[#000000] px-5 py-4 text-[#bcbec0] lg:px-8 2xl:px-12">
          <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-2 text-[11px] sm:flex-row sm:items-center xl:max-w-[1620px] 2xl:max-w-[2040px]">
            <div className="flex items-center gap-3">
              <ByDesignWordmark size="sm" tone="sand" />
              <span className="text-[#4a5056]">|</span>
              <span className="font-light text-[#a8adb2]">
                AS-IS AI Content Production Workflow · Singapore Audience · Max 90s Vertical 9:16
              </span>
            </div>
            <span className="font-mono-num text-[10px] uppercase tracking-[0.12em] text-[#808285]">
              Source: Robot Dock v2 Reference · Local Disk Sync
            </span>
          </div>
        </footer>
      </div>

      {/* Create New Content Piece Modal */}
      {newModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleCreateProject}
            className="w-full max-w-md border border-[#41484f] bg-white p-6"
          >
            <div className="flex items-center justify-between border-b border-[#e4e1da] pb-3">
              <h2 className="font-display text-lg font-medium uppercase tracking-[0.08em] text-[#41484f]">
                Create Content Folder (Section 5)
              </h2>
              <button type="button" onClick={() => setNewModal(false)} className="text-[#808285] hover:text-[#111315]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3.5">
              <div>
                <label className="block text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#41484f]">
                  Content Title
                </label>
                <input
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. E0 Plywood in Humid Singapore Kitchens"
                  className="mt-1 w-full border border-[#d8d4cc] px-3 py-2 text-[13px] outline-none focus:border-[#cbb18d]"
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#41484f]">
                  Folder Slug (optional)
                </label>
                <input
                  value={newSlug}
                  onChange={(e) => setNewSlug(e.target.value)}
                  placeholder="e0-plywood-singapore"
                  className="mt-1 w-full border border-[#d8d4cc] px-3 py-2 font-mono-num text-[12px] outline-none focus:border-[#cbb18d]"
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#41484f]">
                  Target Audience
                </label>
                <input
                  value={newAudience}
                  onChange={(e) => setNewAudience(e.target.value)}
                  className="mt-1 w-full border border-[#d8d4cc] px-3 py-2 text-[13px] outline-none focus:border-[#cbb18d]"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Btn type="button" variant="ghost" onClick={() => setNewModal(false)}>
                Cancel
              </Btn>
              <Btn type="submit" variant="sand">
                Create Folder Tree
              </Btn>
            </div>
          </form>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 border px-4 py-2.5 text-[12px] font-medium shadow-none ${
            toast.type === "error"
              ? "border-[#a94438] bg-[#fbf2f1] text-[#7a251b]"
              : toast.type === "info"
              ? "border-[#cbb18d] bg-[#faf6ef] text-[#5e4a2b]"
              : "border-[#41484f] bg-[#111315] text-[#cbb18d]"
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
