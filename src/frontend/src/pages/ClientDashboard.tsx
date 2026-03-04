import { Button } from "@/components/ui/button";
import { Calendar, ChevronRight, FolderOpen, Plus, Users } from "lucide-react";
import { motion } from "motion/react";
import { Link, useNavigate } from "react-router-dom";
import { useAppData } from "../hooks/useAppData";
import type { ContentType, ProjectStatus } from "../hooks/useAppData";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  Ad: "Ad",
  Reel: "Reel",
  YouTubeVideo: "YouTube Video",
  YouTubeShort: "YouTube Short",
  Post: "Social Post",
  Other: "Other",
};

function StatusPill({ status }: { status: ProjectStatus }) {
  const classes: Record<ProjectStatus, string> = {
    Open: "status-open",
    InProgress: "status-inprogress",
    Completed: "status-completed",
    Cancelled: "status-cancelled",
  };
  return (
    <span
      className={`text-[10px] px-2 py-0.5 rounded-sm font-mono uppercase tracking-wider ${classes[status]}`}
    >
      {status}
    </span>
  );
}

export function ClientDashboard() {
  const { identity } = useInternetIdentity();
  const { getClient, getProjects, getBidsForProject } = useAppData();
  const navigate = useNavigate();

  const principalId = identity?.getPrincipal().toString() ?? "";
  const client = getClient(principalId);

  if (!client) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-muted-foreground">Profile not found.</p>
          <Link to="/">
            <Button variant="outline">Go Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const allProjects = getProjects();
  const myProjects = allProjects
    .filter((p) => p.clientId === principalId)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

  const openCount = myProjects.filter((p) => p.status === "Open").length;
  const inProgressCount = myProjects.filter(
    (p) => p.status === "InProgress",
  ).length;
  const completedCount = myProjects.filter(
    (p) => p.status === "Completed",
  ).length;

  return (
    <div className="min-h-screen bg-background">
      {/* Profile header */}
      <div className="border-b border-border bg-card/50">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-widest font-mono mb-1">
                Client Dashboard
              </p>
              <h1 className="font-display text-2xl font-black text-foreground">
                {client.companyName || client.name}
              </h1>
            </div>
            <Button
              onClick={() => navigate("/projects/new")}
              className="bg-primary text-primary-foreground hover:bg-primary/90 glow-primary font-bold"
              data-ocid="client_dashboard.primary_button"
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Post Project
            </Button>
          </div>

          {/* Stats */}
          <div className="flex gap-6 mt-4 text-sm">
            {[
              { label: "Open", value: openCount },
              { label: "In Progress", value: inProgressCount },
              { label: "Completed", value: completedCount },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-1.5">
                <span className="font-display font-black text-foreground">
                  {s.value}
                </span>
                <span className="text-xs text-muted-foreground">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Section header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
            Your Projects
          </h2>
        </div>

        {myProjects.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-border rounded-sm"
            data-ocid="client_dashboard.empty_state"
          >
            <FolderOpen className="h-10 w-10 text-muted-foreground/40 mb-4" />
            <h3 className="font-display font-bold text-lg text-foreground mb-2">
              No projects yet
            </h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-sm">
              Post your first project and let editors compete for your business.
            </p>
            <Button
              onClick={() => navigate("/projects/new")}
              className="bg-primary text-primary-foreground hover:bg-primary/90 glow-primary"
              data-ocid="client_dashboard.primary_button"
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Post Your First Project
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {myProjects.map((project, idx) => {
              const bids = getBidsForProject(project.id);
              const daysLeft = Math.ceil(
                (new Date(project.deadline).getTime() - Date.now()) /
                  (1000 * 60 * 60 * 24),
              );
              return (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  data-ocid={`client_dashboard.item.${idx + 1}`}
                >
                  <button
                    type="button"
                    onClick={() => navigate(`/projects/${project.id}`)}
                    className="w-full text-left border border-border hover:border-primary/40 bg-card hover:bg-accent/30 rounded-sm p-4 transition-all group"
                    data-ocid="client_dashboard.button"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                          <StatusPill status={project.status} />
                          <span className="text-[10px] font-mono text-muted-foreground border border-border px-1.5 py-0.5 rounded-sm">
                            {CONTENT_TYPE_LABELS[project.contentType]}
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-base text-foreground group-hover:text-primary transition-colors truncate">
                          {project.title}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                          {project.description}
                        </p>
                      </div>

                      <div className="flex-shrink-0 text-right space-y-1.5">
                        <div className="text-sm font-bold text-foreground">
                          ${project.budgetMin}–${project.budgetMax}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground justify-end">
                          <Users className="h-3 w-3" />
                          <span>
                            {bids.length} bid{bids.length !== 1 ? "s" : ""}
                          </span>
                        </div>
                        <div
                          className={`flex items-center gap-1 text-[10px] justify-end ${
                            daysLeft < 0
                              ? "text-destructive"
                              : daysLeft <= 3
                                ? "text-yellow-400"
                                : "text-muted-foreground"
                          }`}
                        >
                          <Calendar className="h-3 w-3" />
                          {daysLeft < 0
                            ? "Overdue"
                            : daysLeft === 0
                              ? "Due today"
                              : `${daysLeft}d left`}
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                  </button>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
