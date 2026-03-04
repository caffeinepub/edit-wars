import { Toaster } from "@/components/ui/sonner";
import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { Header } from "./components/Header";
import { useAppData } from "./hooks/useAppData";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { ClientDashboard } from "./pages/ClientDashboard";
import { ClientRegister } from "./pages/ClientRegister";
import { EditorDashboard } from "./pages/EditorDashboard";
import { EditorProfile } from "./pages/EditorProfile";
import { EditorRegister } from "./pages/EditorRegister";
import { LandingPage } from "./pages/LandingPage";
import { NewProject } from "./pages/NewProject";
import { ProjectDetail } from "./pages/ProjectDetail";

// ─── Auth Guards ──────────────────────────────────────────────────────────────

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { identity, isInitializing } = useInternetIdentity();
  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-muted-foreground font-mono uppercase tracking-widest">
            Initializing...
          </span>
        </div>
      </div>
    );
  }
  if (!identity) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function RequireRole({
  userType,
  children,
}: {
  userType: "editor" | "client";
  children: React.ReactNode;
}) {
  const { identity } = useInternetIdentity();
  const { getUserRole } = useAppData();
  const principalId = identity?.getPrincipal().toString();
  const userRole = principalId ? getUserRole(principalId) : "none";

  if (userRole === "none") return <Navigate to="/" replace />;
  if (userRole !== userType) {
    return (
      <Navigate
        to={userRole === "editor" ? "/dashboard/editor" : "/dashboard/client"}
        replace
      />
    );
  }
  return <>{children}</>;
}

// ─── Layout ───────────────────────────────────────────────────────────────────

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background grain-overlay">
      <Header />
      <main>{children}</main>
      <footer className="border-t border-border py-4 text-center text-xs text-muted-foreground mt-8">
        © {new Date().getFullYear()}.{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-primary transition-colors"
        >
          Built with ♥ using caffeine.ai
        </a>
      </footer>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <HashRouter>
      <Routes>
        {/* Landing — no layout wrapper (has its own footer) */}
        <Route path="/" element={<LandingPage />} />

        {/* Registration — minimal layout */}
        <Route
          path="/register/editor"
          element={
            <RequireAuth>
              <AppLayout>
                <EditorRegister />
              </AppLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/register/client"
          element={
            <RequireAuth>
              <AppLayout>
                <ClientRegister />
              </AppLayout>
            </RequireAuth>
          }
        />

        {/* Editor routes */}
        <Route
          path="/dashboard/editor"
          element={
            <RequireAuth>
              <RequireRole userType="editor">
                <AppLayout>
                  <EditorDashboard />
                </AppLayout>
              </RequireRole>
            </RequireAuth>
          }
        />

        {/* Client routes */}
        <Route
          path="/dashboard/client"
          element={
            <RequireAuth>
              <RequireRole userType="client">
                <AppLayout>
                  <ClientDashboard />
                </AppLayout>
              </RequireRole>
            </RequireAuth>
          }
        />
        <Route
          path="/projects/new"
          element={
            <RequireAuth>
              <RequireRole userType="client">
                <AppLayout>
                  <NewProject />
                </AppLayout>
              </RequireRole>
            </RequireAuth>
          }
        />

        {/* Shared routes */}
        <Route
          path="/projects/:id"
          element={
            <RequireAuth>
              <AppLayout>
                <ProjectDetail />
              </AppLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/editors/:id"
          element={
            <RequireAuth>
              <AppLayout>
                <EditorProfile />
              </AppLayout>
            </RequireAuth>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Toaster
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast:
              "bg-card border border-border text-foreground font-sans text-sm",
            title: "text-foreground",
            description: "text-muted-foreground",
            success: "border-primary/30",
            error: "border-destructive/30",
          },
        }}
      />
    </HashRouter>
  );
}
