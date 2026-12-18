import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { StudioProvider, useStudio } from "./context/StudioContext";
import { ThemeProvider } from "./context/ThemeContext";
import { Layout } from "./components/Layout";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ApprovalsPage } from "./pages/ApprovalsPage";
import { TopicsPage } from "./pages/TopicsPage";
import { ScriptPage } from "./pages/ScriptPage";
import { VoiceOverPage } from "./pages/VoiceOverPage";
import { AvatarPage } from "./pages/AvatarPage";
import { StoryboardPage } from "./pages/StoryboardPage";
import { RenderPage } from "./pages/RenderPage";
import { MetricsPage } from "./pages/MetricsPage";
import { AssetsManifestPage } from "./pages/AssetsManifestPage";
import { DocsPage } from "./pages/DocsPage";

function Protected({ children }: { children: React.ReactNode }) {
  const { user, authLoading } = useStudio();
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111315] font-mono-num text-[11px] uppercase tracking-[0.2em] text-[#cbb18d]">
        Loading By Design Studio...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

export function App() {
  return (
    <ThemeProvider>
      <StudioProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<Protected><DashboardPage /></Protected>} />
            <Route path="/approvals" element={<Protected><ApprovalsPage /></Protected>} />
            <Route path="/topics" element={<Protected><TopicsPage /></Protected>} />
            <Route path="/script" element={<Protected><ScriptPage /></Protected>} />
            <Route path="/voiceover" element={<Protected><VoiceOverPage /></Protected>} />
            <Route path="/avatar" element={<Protected><AvatarPage /></Protected>} />
            <Route path="/storyboard" element={<Protected><StoryboardPage /></Protected>} />
            <Route path="/render" element={<Protected><RenderPage /></Protected>} />
            <Route path="/metrics" element={<Protected><MetricsPage /></Protected>} />
            <Route path="/assets-manifest" element={<Protected><AssetsManifestPage /></Protected>} />
            <Route path="/docs" element={<Protected><DocsPage /></Protected>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </StudioProvider>
    </ThemeProvider>
  );
}

export default App;
