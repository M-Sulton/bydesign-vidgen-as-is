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
  Sparkles,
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
    label: "Workspace",
    items: [
      { to: "/", label: "Overview", num: "00", icon: LayoutDashboard, end: true },
      { to: "/approvals", label: "Approval Hub", num: "QC", icon: CheckSquare },
    ],
  },
  {
    label: "Production Pipeline",
    items: [
      { to: "/topics", label: "Topics & Playbook", num: "01", icon: Lightbulb },
      { to: "/script", label: "Script & Copy", num: "02", icon: FileText },
      { to: "/voiceover", label: "Voice-Over & Merge", num: "03", icon: AudioLines },
      { to: "/avatar", label: "Sean Avatar (Flow)", num: "05", icon: UserRound },
      { to: "/storyboard", label: "Storyboard", num: "06", icon: Clapperboard },
      { to: "/render", label: "Stage & Render", num: "07", icon: Sparkles },
    ],
  },
  {
    label: "Telemetry & Library",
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

  const gatesArray = activeProject ? Object.values(activeProject.gates) : [];
  const approvedCount = gatesArray.filter((g) => g.status === "approved").length;
  const pendingGates = gatesArray.filter((g) => g.status === "pending" || g.status === "revise").length;
  const progressPct = gatesArray.length ? Math.round((approvedCount / gatesArray.length) * 100) : 0;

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
    <div
      className="flex h-full flex-col"
      style={{ backgroundColor: "var(--bd-sidebar)" }}
    >
      {/* Brand Mark */}
      <div className="flex h-[70px] items-center justify-between border-b border-[var(--bd-border)] px-5">
        <div>
          <ByDesignWordmark size="sm" tone={isDark ? "sand" : "slate"} />
          <p className="mt-1 flex items-center gap-1.5 font-mono-num text-[9.5px] uppercase tracking-[0.16em] text-[var(--bd-bronze)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#cbb18d]" />
            VidGen Studio · V2
          </p>
        </div>
        <button
          className="text-[var(--bd-muted)] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Active Reel Card */}
      <div className="border-b border-[var(--bd-border)] p-4">
        <div className="rounded-xl border border-[var(--bd-border)] bg-[var(--bd-surface)] p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <label className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[var(--bd-muted)]">
              Active Reel
            </label>
            <button
              onClick={() => setNewModal(true)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--bd-bronze)] hover:bg-[var(--bd-sand-soft)]"
            >
              <Plus className="h-3 w-3" /> New
            </button>
          </div>
          <select
            value={activeProject?.contentId || ""}
            onChange={(e) => setActiveProjectId(e.target.value)}
            className="bd-input mt-2 w-full px-2.5 py-1.5 font-mono-num text-[11px]"
          >
            {projects.map((p) => (
              <option key={p.contentId} value={p.contentId}>
                {p.contentId}
              </option>
            ))}
          </select>
          {activeProject && (
            <div className="mt-3">
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="text-[var(--bd-muted)]">Gates Progress</span>
                <span className="font-mono-num font-medium text-[var(--bd-ink)]">
                  {approvedCount}/6 ({progressPct}%)
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bd-surface-muted)]">
                <div
                  className="h-full rounded-full bg-[#cbb18d] transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-5">
            <p className="mb-2 px-3 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[var(--bd-subtle)]">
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
                      `group flex items-center justify-between rounded-lg px-3 py-2 text-[13px] transition-all ${
                        isActive
                          ? "bg-[var(--bd-sand-soft)] font-semibold text-[var(--bd-ink)] shadow-[inset_2px_0_0_#cbb18d]"
                          : "font-medium text-[var(--bd-muted)] hover:bg-[var(--bd-surface-muted)]/60 hover:text-[var(--bd-ink)]"
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-[15px] w-[15px] opacity-80" strokeWidth={1.75} />
                      <span>{item.label}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      {isApprovals && pendingGates > 0 && (
                        <span className="rounded-full bg-[#cbb18d] px-1.5 py-0.2 font-mono-num text-[9.5px] font-semibold text-[#141618]">
                          {pendingGates}
                        </span>
                      )}
                      <span className="font-mono-num text-[9.5px] text-[var(--bd-subtle)]">{item.num}</span>
                    </span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Operator Card */}
      <div className="border-t border-[var(--bd-border)] p-4">
        <div className="flex items-center justify-between rounded-xl border border-[var(--bd-border)] bg-[var(--bd-surface)] px-3 py-2.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1b1f25] font-mono-num text-[11px] font-semibold text-[#cbb18d]">
              BD
            </div>
            <div>
              <p className="font-mono-num text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--bd-ink)]">
                {user?.username || "bydesign"}
              </p>
              <p className="text-[10.5px] text-[var(--bd-muted)]">Ruth · Sean · Andre</p>
            </div>
          </div>
          <button
            onClick={logout}
            title="Sign Out"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--bd-border)] text-[var(--bd-muted)] transition-colors hover:border-[var(--bd-danger-border)] hover:text-[var(--bd-danger)]"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bd-bg)] text-[var(--bd-ink)]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[268px] shrink-0 border-r border-[var(--bd-border)] lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-[268px] border-r border-[var(--bd-border)]">{sidebarContent}</div>
          <div className="flex-1 bg-black/50 backdrop-blur-xs" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className="sticky top-0 z-30 flex h-[70px] items-center justify-between border-b border-[var(--bd-border)] px-5 backdrop-blur-md lg:px-9"
          style={{ backgroundColor: isDark ? "rgba(13,15,18,0.82)" : "rgba(246,244,239,0.84)" }}
        >
          <div className="flex items-center gap-3">
            <button
              className="rounded-lg border border-[var(--bd-border)] bg-[var(--bd-surface)] p-2 text-[var(--bd-ink)] lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-[12px]">
              <span className="font-semibold text-[var(--bd-ink)]">By Design Works</span>
              <span className="text-[var(--bd-subtle)]">/</span>
              <span className="capitalize text-[var(--bd-muted)]">
                {location.pathname === "/" ? "Studio Overview" : location.pathname.replace("/", "").replace("-", " ")}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {activeProject && (
              <span className="hidden items-center gap-1.5 rounded-full border border-[var(--bd-border)] bg-[var(--bd-surface)] px-3 py-1 font-mono-num text-[10.5px] text-[var(--bd-slate)] md:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-[#cbb18d]" />
                {activeProject.actualDurationSec ? activeProject.actualDurationSec.toFixed(1) : "0.0"}s / 90.0s
              </span>
            )}
            <ThemeToggle />
            <Btn variant="sand" size="sm" onClick={() => setNewModal(true)} className="hidden sm:inline-flex">
              <Plus className="h-3.5 w-3.5" /> New Reel
            </Btn>
          </div>
        </header>

        <main className="bd-enter mx-auto w-full max-w-[1440px] flex-1 px-5 py-6 lg:px-8 lg:py-8 xl:max-w-[1620px] 2xl:max-w-[2040px] 2xl:px-12">
          {children}
        </main>

        <footer className="border-t border-[var(--bd-border)] bg-[#0f1114] px-5 py-5 text-[#b5bac0] lg:px-8 2xl:px-12">
          <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-3 text-[11.5px] sm:flex-row sm:items-center xl:max-w-[1620px] 2xl:max-w-[2040px]">
            <div className="flex items-center gap-3.5">
              <ByDesignWordmark size="sm" tone="sand" />
              <span className="text-[#3e454e]">|</span>
              <span>Modern Redesign Edition · Hybrid Human-Gated Workflow · Singapore 9:16</span>
            </div>
            <a
              href="https://bydesignworks.com/"
              target="_blank"
              rel="noreferrer"
              className="font-mono-num text-[10.5px] uppercase tracking-[0.12em] text-[#cbb18d] hover:underline"
            >
              bydesignworks.com ↗
            </a>
          </div>
        </footer>
      </div>

      {/* Create Reel Modal */}
      {newModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleCreateProject}
            className="bd-card w-full max-w-md p-6"
          >
            <div className="flex items-center justify-between border-b border-[var(--bd-border)] pb-3.5">
              <div>
                <p className="font-mono-num text-[9.5px] uppercase tracking-[0.16em] text-[var(--bd-bronze)]">Section 5 Folder Tree</p>
                <h2 className="font-editorial text-2xl font-normal text-[var(--bd-ink)]">Create New Content Piece</h2>
              </div>
              <button type="button" onClick={() => setNewModal(false)} className="text-[var(--bd-muted)] hover:text-[var(--bd-ink)]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--bd-slate)]">Content Title</label>
                <input
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. E0 Plywood in Humid Singapore Kitchens"
                  className="bd-input mt-1.5 w-full px-3.5 py-2.5 text-[13.5px]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--bd-slate)]">Folder Slug (optional)</label>
                <input
                  value={newSlug}
                  onChange={(e) => setNewSlug(e.target.value)}
                  placeholder="e0-plywood-singapore"
                  className="bd-input mt-1.5 w-full px-3.5 py-2.5 font-mono-num text-[12px]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--bd-slate)]">Target Audience</label>
                <input
                  value={newAudience}
                  onChange={(e) => setNewAudience(e.target.value)}
                  className="bd-input mt-1.5 w-full px-3.5 py-2.5 text-[13.5px]"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Btn type="button" variant="ghost" onClick={() => setNewModal(false)}>Cancel</Btn>
              <Btn type="submit" variant="sand">Create Folder Tree</Btn>
            </div>
          </form>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          className="fixed bottom-6 right-6 z-50 rounded-xl border px-4 py-3 text-[12.5px] font-medium shadow-lg"
          style={{
            backgroundColor: toast.type === "error" ? "var(--bd-danger-bg)" : toast.type === "info" ? "var(--bd-warn-bg)" : "#16191e",
            borderColor: toast.type === "error" ? "var(--bd-danger-border)" : toast.type === "info" ? "var(--bd-warn-border)" : "#cbb18d",
            color: toast.type === "error" ? "var(--bd-danger)" : toast.type === "info" ? "var(--bd-warn)" : "#e9d5b5",
          }}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
