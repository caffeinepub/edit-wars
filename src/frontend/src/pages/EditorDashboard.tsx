import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Bell,
  Briefcase,
  Calendar,
  CheckCheck,
  Clock,
  DollarSign,
  ExternalLink,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { RatingBadge } from "../components/RatingBadge";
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

function formatDeadline(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = d.getTime() - now.getTime();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  if (days < 0) return "Overdue";
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `${days} days`;
}

export function EditorDashboard() {
  const { identity } = useInternetIdentity();
  const {
    getEditor,
    getProjects,
    getBidsForEditor,
    getNotificationsForEditor,
    markAllNotificationsRead,
    getClient,
  } = useAppData();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("projects");

  const principalId = identity?.getPrincipal().toString() ?? "";
  const editor = getEditor(principalId);

  if (!editor) {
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
  const openProjects = allProjects.filter((p) => p.status === "Open");
  const myBids = getBidsForEditor(principalId);
  const notifications = getNotificationsForEditor(principalId);
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const bidProjectIds = new Set(myBids.map((b) => b.projectId));
  const biddedProjects = allProjects.filter((p) => bidProjectIds.has(p.id));

  return (
    <div className="min-h-screen bg-background">
      {/* Profile header */}
      <div className="border-b border-border bg-card/50">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <RatingBadge rating={editor.rating} size="lg" />
            <div>
              <h1 className="font-display text-2xl font-black text-foreground">
                {editor.name}
              </h1>
              <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                <span className="font-mono">
                  {editor.yearsOfExperience}yr exp
                </span>
                <span>·</span>
                <span>{editor.softwareUsed.slice(0, 3).join(", ")}</span>
                <span>·</span>
                <span>{editor.reviewCount} reviews</span>
              </div>
            </div>
            <div className="ml-auto">
              <Link
                to={`/editors/${principalId}`}
                data-ocid="editor_dashboard.link"
              >
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs border-border hover:border-primary/40"
                >
                  <ExternalLink className="h-3 w-3 mr-1.5" />
                  View Profile
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          data-ocid="editor_dashboard.tab"
        >
          <TabsList className="bg-secondary border border-border mb-6 h-9">
            <TabsTrigger
              value="projects"
              className="text-xs gap-1.5"
              data-ocid="editor_dashboard.tab"
            >
              <Briefcase className="h-3.5 w-3.5" />
              Available
              <span className="font-mono text-[10px] text-muted-foreground">
                ({openProjects.length})
              </span>
            </TabsTrigger>
            <TabsTrigger
              value="bids"
              className="text-xs gap-1.5"
              data-ocid="editor_dashboard.tab"
            >
              <DollarSign className="h-3.5 w-3.5" />
              My Bids
              <span className="font-mono text-[10px] text-muted-foreground">
                ({myBids.length})
              </span>
            </TabsTrigger>
            <TabsTrigger
              value="notifications"
              className="text-xs gap-1.5 relative"
              data-ocid="editor_dashboard.tab"
            >
              <Bell className="h-3.5 w-3.5" />
              Alerts
              {unreadCount > 0 && (
                <span className="ml-1 text-[10px] font-bold text-primary bg-primary/15 px-1 rounded-sm">
                  {unreadCount}
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          {/* ─── Available Projects ─────────────────────────────────── */}
          <TabsContent value="projects" data-ocid="editor_dashboard.panel">
            {openProjects.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-border rounded-sm"
                data-ocid="editor_dashboard.empty_state"
              >
                <Briefcase className="h-8 w-8 text-muted-foreground/40 mb-3" />
                <p className="text-sm text-muted-foreground">
                  No open projects right now.
                </p>
                <p className="text-xs text-muted-foreground/60 mt-1">
                  Check back soon — new battles drop daily.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {openProjects.map((project, idx) => {
                  const client = getClient(project.clientId);
                  const alreadyBid = bidProjectIds.has(project.id);
                  return (
                    <motion.div
                      key={project.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      data-ocid={`editor_dashboard.item.${idx + 1}`}
                    >
                      <button
                        type="button"
                        onClick={() => navigate(`/projects/${project.id}`)}
                        className="w-full text-left border border-border hover:border-primary/40 bg-card hover:bg-accent/30 rounded-sm p-4 transition-all group"
                        data-ocid={"editor_dashboard.button"}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                              <span className="text-[10px] font-mono text-muted-foreground border border-border px-1.5 py-0.5 rounded-sm">
                                {CONTENT_TYPE_LABELS[project.contentType]}
                              </span>
                              {alreadyBid && (
                                <span className="text-[10px] font-mono text-primary border border-primary/30 bg-primary/10 px-1.5 py-0.5 rounded-sm">
                                  BID PLACED
                                </span>
                              )}
                            </div>
                            <h3 className="font-display font-bold text-base text-foreground group-hover:text-primary transition-colors truncate">
                              {project.title}
                            </h3>
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                              {project.description}
                            </p>
                          </div>

                          <div className="flex-shrink-0 text-right space-y-1.5">
                            <div className="text-sm font-bold text-foreground">
                              ${project.budgetMin}–${project.budgetMax}
                            </div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground justify-end">
                              <Calendar className="h-3 w-3" />
                              <span
                                className={
                                  new Date(project.deadline) < new Date()
                                    ? "text-destructive"
                                    : ""
                                }
                              >
                                {formatDeadline(project.deadline)}
                              </span>
                            </div>
                            {client && (
                              <div className="text-[10px] text-muted-foreground/60">
                                by {client.companyName || client.name}
                              </div>
                            )}
                          </div>
                        </div>
                      </button>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* ─── My Bids ─────────────────────────────────────────────── */}
          <TabsContent value="bids" data-ocid="editor_dashboard.panel">
            {myBids.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-border rounded-sm"
                data-ocid="editor_dashboard.empty_state"
              >
                <DollarSign className="h-8 w-8 text-muted-foreground/40 mb-3" />
                <p className="text-sm text-muted-foreground">
                  No bids placed yet.
                </p>
                <p className="text-xs text-muted-foreground/60 mt-1">
                  Browse available projects and start bidding.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {myBids.map((bid, idx) => {
                  const project = biddedProjects.find(
                    (p) => p.id === bid.projectId,
                  );
                  if (!project) return null;
                  const isSelected = project.selectedEditorId === principalId;
                  return (
                    <motion.div
                      key={bid.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      data-ocid={`editor_dashboard.item.${idx + 1}`}
                    >
                      <button
                        type="button"
                        onClick={() => navigate(`/projects/${project.id}`)}
                        className="w-full text-left border border-border hover:border-primary/30 bg-card rounded-sm p-4 transition-all group"
                        data-ocid="editor_dashboard.button"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-display font-bold text-sm text-foreground group-hover:text-primary transition-colors truncate">
                              {project.title}
                            </h3>
                            <div className="flex items-center gap-2 mt-1.5">
                              <StatusPill status={project.status} />
                              {isSelected && (
                                <span className="text-[10px] font-mono text-primary border border-primary/30 bg-primary/10 px-1.5 py-0.5 rounded-sm">
                                  ✓ SELECTED
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex-shrink-0 text-right">
                            <div className="text-sm font-bold text-primary">
                              ${bid.proposedPrice}
                            </div>
                            <div className="flex items-center gap-1 text-[10px] text-muted-foreground mt-1 justify-end">
                              <Clock className="h-3 w-3" />
                              {bid.estimatedDelivery}
                            </div>
                          </div>
                        </div>
                      </button>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* ─── Notifications ─────────────────────────────────────────── */}
          <TabsContent value="notifications" data-ocid="editor_dashboard.panel">
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs text-muted-foreground uppercase tracking-widest">
                {unreadCount} unread
              </p>
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => markAllNotificationsRead(principalId)}
                  className="text-xs text-primary hover:text-primary"
                  data-ocid="notifications.button"
                >
                  <CheckCheck className="h-3.5 w-3.5 mr-1" />
                  Mark all read
                </Button>
              )}
            </div>

            {notifications.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-border rounded-sm"
                data-ocid="editor_dashboard.empty_state"
              >
                <Bell className="h-8 w-8 text-muted-foreground/40 mb-3" />
                <p className="text-sm text-muted-foreground">
                  No notifications yet.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {notifications.map((notif, idx) => (
                  <motion.div
                    key={notif.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    data-ocid={`notifications.item.${idx + 1}`}
                  >
                    <button
                      type="button"
                      onClick={() => navigate(`/projects/${notif.projectId}`)}
                      className={`w-full text-left rounded-sm px-4 py-3 border transition-all ${
                        notif.isRead
                          ? "border-border bg-card text-muted-foreground"
                          : "border-primary/30 bg-primary/5 text-foreground"
                      } hover:border-primary/50`}
                      data-ocid="notifications.button"
                    >
                      <div className="flex items-start gap-2.5">
                        {!notif.isRead && (
                          <span className="mt-1.5 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-primary animate-pulse-glow" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs leading-relaxed">
                            {notif.message}
                          </p>
                          <p className="text-[10px] text-muted-foreground mt-1">
                            {new Date(notif.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
