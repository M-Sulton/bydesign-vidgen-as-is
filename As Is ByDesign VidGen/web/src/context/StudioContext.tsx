import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../lib/api";
import type { GateKey, ProjectManifest, TopicRecord } from "../types";

interface UserInfo {
  username: string;
  role: string;
}

interface StudioContextValue {
  authLoading: boolean;
  user: UserInfo | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  projects: ProjectManifest[];
  activeProject: ProjectManifest | null;
  setActiveProjectId: (id: string) => void;
  topics: TopicRecord[];
  toast: { message: string; type: "ok" | "error" | "info" } | null;
  notify: (message: string, type?: "ok" | "error" | "info") => void;
  refreshAll: () => Promise<void>;
  saveProject: (next: ProjectManifest) => Promise<ProjectManifest>;
  decideGate: (
    gateKey: GateKey,
    payload: Record<string, unknown>
  ) => Promise<ProjectManifest>;
  createNewProject: (payload: { slug: string; title: string; audience: string; topicId?: string }) => Promise<ProjectManifest>;
  saveTopic: (topic: Partial<TopicRecord> & { title: string }) => Promise<TopicRecord>;
}

const StudioContext = createContext<StudioContextValue | null>(null);

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState<UserInfo | null>(null);
  const [projects, setProjects] = useState<ProjectManifest[]>([]);
  const [activeId, setActiveId] = useState<string>(() => localStorage.getItem("bd_active_project") || "");
  const [topics, setTopics] = useState<TopicRecord[]>([]);
  const [toast, setToast] = useState<{ message: string; type: "ok" | "error" | "info" } | null>(null);

  const notify = useCallback((message: string, type: "ok" | "error" | "info" = "ok") => {
    setToast({ message, type });
    window.setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 3400);
  }, []);

  const refreshAll = useCallback(async () => {
    const [pRes, tRes] = await Promise.all([
      api<{ projects: ProjectManifest[] }>("/api/projects"),
      api<{ topics: TopicRecord[] }>("/api/topics"),
    ]);
    setProjects(pRes.projects);
    setTopics(tRes.topics);
    setActiveId((prev) => {
      if (prev && pRes.projects.some((p) => p.contentId === prev)) return prev;
      return pRes.projects[0]?.contentId || "";
    });
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const me = await api<{ authenticated: boolean; user: UserInfo | null }>("/api/auth/me");
        if (me.authenticated && me.user) {
          setUser(me.user);
          await refreshAll();
        }
      } catch {
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    })();
  }, [refreshAll]);

  const setActiveProjectId = useCallback((id: string) => {
    setActiveId(id);
    localStorage.setItem("bd_active_project", id);
  }, []);

  const login = useCallback(
    async (username: string, password: string) => {
      const res = await api<{ authenticated: boolean; user: UserInfo }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });
      setUser(res.user);
      await refreshAll();
    },
    [refreshAll]
  );

  const logout = useCallback(async () => {
    await api("/api/auth/logout", { method: "POST" });
    setUser(null);
    setProjects([]);
    setTopics([]);
  }, []);

  const replaceProject = useCallback((updated: ProjectManifest) => {
    setProjects((prev) => {
      const exists = prev.some((p) => p.contentId === updated.contentId);
      if (!exists) return [updated, ...prev];
      return prev.map((p) => (p.contentId === updated.contentId ? updated : p));
    });
  }, []);

  const saveProject = useCallback(
    async (next: ProjectManifest) => {
      const res = await api<{ project: ProjectManifest }>(`/api/projects/${encodeURIComponent(next.contentId)}`, {
        method: "PUT",
        body: JSON.stringify(next),
      });
      replaceProject(res.project);
      return res.project;
    },
    [replaceProject]
  );

  const decideGate = useCallback(
    async (gateKey: GateKey, payload: Record<string, unknown>) => {
      if (!activeId) throw new Error("No active project");
      const res = await api<{ project: ProjectManifest }>(
        `/api/projects/${encodeURIComponent(activeId)}/gates/${gateKey}`,
        { method: "POST", body: JSON.stringify(payload) }
      );
      replaceProject(res.project);
      if (gateKey === "C_topic") {
        const tRes = await api<{ topics: TopicRecord[] }>("/api/topics");
        setTopics(tRes.topics);
      }
      return res.project;
    },
    [activeId, replaceProject]
  );

  const createNewProject = useCallback(
    async (payload: { slug: string; title: string; audience: string; topicId?: string }) => {
      const res = await api<{ project: ProjectManifest }>("/api/projects", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      replaceProject(res.project);
      setActiveProjectId(res.project.contentId);
      notify(`Folder ${res.project.contentId} berhasil dibuat.`);
      return res.project;
    },
    [notify, replaceProject, setActiveProjectId]
  );

  const saveTopic = useCallback(async (topic: Partial<TopicRecord> & { title: string }) => {
    const url = topic.id ? `/api/topics/${encodeURIComponent(topic.id)}` : "/api/topics";
    const method = topic.id ? "PUT" : "POST";
    const res = await api<{ topic: TopicRecord }>(url, { method, body: JSON.stringify(topic) });
    setTopics((prev) => {
      const exists = prev.some((t) => t.id === res.topic.id);
      if (!exists) return [...prev, res.topic];
      return prev.map((t) => (t.id === res.topic.id ? res.topic : t));
    });
    return res.topic;
  }, []);

  const activeProject = projects.find((p) => p.contentId === activeId) || projects[0] || null;

  return (
    <StudioContext.Provider
      value={{
        authLoading,
        user,
        login,
        logout,
        projects,
        activeProject,
        setActiveProjectId,
        topics,
        toast,
        notify,
        refreshAll,
        saveProject,
        decideGate,
        createNewProject,
        saveTopic,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error("useStudio must be used within StudioProvider");
  return ctx;
}
