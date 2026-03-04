import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  Calendar,
  CheckCircle,
  Clock,
  DollarSign,
  ExternalLink,
  Loader2,
  Star,
  Upload,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { RatingBadge } from "../components/RatingBadge";
import { useAppData } from "../hooks/useAppData";
import type { ContentType } from "../hooks/useAppData";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  Ad: "Ad",
  Reel: "Reel",
  YouTubeVideo: "YouTube Video",
  YouTubeShort: "YouTube Short",
  Post: "Social Post",
  Other: "Other",
};

function StarRating({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className="transition-transform hover:scale-110"
          data-ocid={"review.toggle"}
        >
          <Star
            className={`h-6 w-6 ${
              star <= value
                ? "fill-yellow-400 text-yellow-400"
                : "text-muted-foreground"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

export function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const { identity } = useInternetIdentity();
  const {
    getProject,
    updateProject,
    getBidsForProject,
    submitBid,
    selectWinner,
    getEditor,
    getClient,
    addReview,
    getReviews,
    getUserRole,
  } = useAppData();
  const navigate = useNavigate();

  const principalId = identity?.getPrincipal().toString() ?? "";
  const role = getUserRole(principalId);
  const project = id ? getProject(id) : undefined;
  const client = project ? getClient(project.clientId) : undefined;

  const [bidForm, setBidForm] = useState({
    proposedPrice: "",
    estimatedDelivery: "",
  });
  const [rawFootageLink, setRawFootageLink] = useState("");
  const [finalVideoLink, setFinalVideoLink] = useState("");
  const [reviewForm, setReviewForm] = useState({ score: 0, comment: "" });
  const [submittingBid, setSubmittingBid] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);

  if (!project) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div
          className="text-center space-y-4"
          data-ocid="project_detail.error_state"
        >
          <p className="text-muted-foreground">Project not found.</p>
          <Button variant="outline" onClick={() => navigate(-1)}>
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  const bids = getBidsForProject(project.id);
  const myBid = bids.find((b) => b.editorId === principalId);
  const isClientOwner = project.clientId === principalId;
  const isSelectedEditor = project.selectedEditorId === principalId;
  const allReviews = getReviews();
  const hasReviewed = allReviews.some(
    (r) => r.projectId === project.id && r.clientId === principalId,
  );

  const daysLeft = Math.ceil(
    (new Date(project.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
  );

  const handleSubmitBid = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingBid(true);
    try {
      submitBid({
        projectId: project.id,
        editorId: principalId,
        proposedPrice: Number.parseInt(bidForm.proposedPrice),
        estimatedDelivery: bidForm.estimatedDelivery.trim(),
      });
      toast.success("Bid submitted! Good luck.");
      setBidForm({ proposedPrice: "", estimatedDelivery: "" });
    } catch {
      toast.error("Failed to submit bid.");
    } finally {
      setSubmittingBid(false);
    }
  };

  const handleSelectWinner = (bidId: string, editorId: string) => {
    selectWinner(project.id, bidId, editorId);
    toast.success("Editor selected! Project is now In Progress.");
  };

  const handleAddRawFootage = () => {
    if (!rawFootageLink.trim()) return;
    updateProject(project.id, { rawFootageLink: rawFootageLink.trim() });
    toast.success("Raw footage link saved.");
  };

  const handleSubmitFinalVideo = () => {
    if (!finalVideoLink.trim()) return;
    updateProject(project.id, { finalVideoLink: finalVideoLink.trim() });
    toast.success("Final video submitted! Waiting for client approval.");
  };

  const handleApproveWork = () => {
    updateProject(project.id, { status: "Completed" });
    toast.success("Work approved! Project completed.");
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project.selectedEditorId) return;
    if (reviewForm.score === 0) {
      toast.error("Please select a star rating.");
      return;
    }
    setSubmittingReview(true);
    try {
      addReview({
        projectId: project.id,
        editorId: project.selectedEditorId,
        clientId: principalId,
        score: reviewForm.score,
        comment: reviewForm.comment.trim(),
      });
      toast.success("Review submitted! Editor rating updated.");
    } catch {
      toast.error("Failed to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const statusClasses: Record<string, string> = {
    Open: "status-open",
    InProgress: "status-inprogress",
    Completed: "status-completed",
    Cancelled: "status-cancelled",
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Back */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
          data-ocid="project_detail.link"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>

        {/* Project header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="border border-border rounded-sm p-6 bg-card mb-6"
        >
          <div className="flex items-start justify-between gap-4 mb-3 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-[10px] px-2 py-0.5 rounded-sm font-mono uppercase tracking-wider ${statusClasses[project.status]}`}
              >
                {project.status}
              </span>
              <span className="text-[10px] font-mono text-muted-foreground border border-border px-1.5 py-0.5 rounded-sm">
                {CONTENT_TYPE_LABELS[project.contentType]}
              </span>
            </div>
            <div className="text-xs text-muted-foreground font-mono">
              {new Date(project.createdAt).toLocaleDateString()}
            </div>
          </div>

          <h1 className="font-display text-3xl font-black text-foreground mb-3">
            {project.title}
          </h1>

          <p className="text-sm text-muted-foreground leading-relaxed mb-4">
            {project.description}
          </p>

          {project.editingStyleNotes && (
            <div className="border border-border rounded-sm p-3 bg-secondary mb-4">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                Style Notes
              </p>
              <p className="text-sm text-foreground">
                {project.editingStyleNotes}
              </p>
            </div>
          )}

          <div className="flex items-center gap-5 text-sm flex-wrap">
            <div className="flex items-center gap-1.5 text-foreground">
              <DollarSign className="h-4 w-4 text-primary" />
              <span className="font-bold">
                ${project.budgetMin} – ${project.budgetMax}
              </span>
            </div>
            <div
              className={`flex items-center gap-1.5 ${
                daysLeft < 0
                  ? "text-destructive"
                  : daysLeft <= 3
                    ? "text-yellow-400"
                    : "text-muted-foreground"
              }`}
            >
              <Calendar className="h-4 w-4" />
              <span>
                {daysLeft < 0
                  ? "Overdue"
                  : daysLeft === 0
                    ? "Due today"
                    : `${daysLeft} days left`}
              </span>
            </div>
            {client && (
              <div className="text-muted-foreground text-xs">
                by{" "}
                <span className="text-foreground">
                  {client.companyName || client.name}
                </span>
              </div>
            )}
          </div>
        </motion.div>

        {/* ─── CLIENT VIEW ─────────────────────────────────────────────── */}
        {isClientOwner && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            {/* Bids list */}
            <div className="mb-6">
              <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-3">
                Bids ({bids.length})
              </h2>

              {bids.length === 0 ? (
                <div
                  className="border border-dashed border-border rounded-sm py-10 text-center"
                  data-ocid="bids.empty_state"
                >
                  <p className="text-sm text-muted-foreground">
                    No bids yet. Editors will be notified shortly.
                  </p>
                </div>
              ) : (
                <div className="space-y-3" data-ocid="bids.list">
                  {bids.map((bid, idx) => {
                    const editor = getEditor(bid.editorId);
                    const isWinner = project.selectedEditorId === bid.editorId;
                    return (
                      <div
                        key={bid.id}
                        className={`border rounded-sm p-4 transition-all ${
                          isWinner
                            ? "border-primary/50 bg-primary/5 glow-primary"
                            : "border-border bg-card"
                        }`}
                        data-ocid={`bids.item.${idx + 1}`}
                      >
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                          <div className="flex items-center gap-3">
                            {editor && (
                              <RatingBadge rating={editor.rating} size="md" />
                            )}
                            <div>
                              <div className="flex items-center gap-2">
                                <Link
                                  to={`/editors/${bid.editorId}`}
                                  className="font-display font-bold text-sm text-foreground hover:text-primary transition-colors"
                                  data-ocid="bids.link"
                                >
                                  {editor?.name ?? "Unknown Editor"}
                                </Link>
                                {isWinner && (
                                  <span className="text-[10px] font-mono text-primary border border-primary/30 bg-primary/10 px-1.5 py-0.5 rounded-sm">
                                    ✓ SELECTED
                                  </span>
                                )}
                              </div>
                              {editor && (
                                <p className="text-xs text-muted-foreground">
                                  {editor.yearsOfExperience}yr exp ·{" "}
                                  {editor.reviewCount} reviews
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <div className="text-base font-bold text-foreground">
                                ${bid.proposedPrice}
                              </div>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground justify-end">
                                <Clock className="h-3 w-3" />
                                {bid.estimatedDelivery}
                              </div>
                            </div>

                            {editor && (
                              <Link
                                to={`/editors/${bid.editorId}`}
                                data-ocid="bids.link"
                              >
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 text-xs text-muted-foreground hover:text-primary"
                                  data-ocid="bids.button"
                                >
                                  <ExternalLink className="h-3 w-3" />
                                </Button>
                              </Link>
                            )}

                            {!project.selectedEditorId &&
                              project.status === "Open" && (
                                <Button
                                  size="sm"
                                  onClick={() =>
                                    handleSelectWinner(bid.id, bid.editorId)
                                  }
                                  className="h-7 text-xs bg-primary text-primary-foreground hover:bg-primary/90"
                                  data-ocid="bids.primary_button"
                                >
                                  Select Winner
                                </Button>
                              )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Raw footage input (InProgress) */}
            {project.status === "InProgress" && (
              <div className="border border-border rounded-sm p-5 bg-card mb-6">
                <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-3">
                  Raw Footage
                </h2>
                {project.rawFootageLink ? (
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <a
                      href={project.rawFootageLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline font-mono truncate"
                    >
                      {project.rawFootageLink}
                    </a>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      value={rawFootageLink}
                      onChange={(e) => setRawFootageLink(e.target.value)}
                      placeholder="https://drive.google.com/..."
                      className="bg-secondary border-border focus:border-primary/50 font-mono text-xs"
                      data-ocid="project_detail.input"
                    />
                    <Button
                      onClick={handleAddRawFootage}
                      size="sm"
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                      data-ocid="project_detail.primary_button"
                    >
                      <Upload className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* Approve work */}
            {project.status === "InProgress" && project.finalVideoLink && (
              <div className="border border-primary/30 rounded-sm p-5 bg-primary/5 mb-6">
                <h2 className="text-xs font-mono text-primary uppercase tracking-widest mb-3">
                  Final Video Ready
                </h2>
                <div className="flex items-center gap-3 mb-4">
                  <a
                    href={project.finalVideoLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline font-mono truncate flex-1"
                  >
                    {project.finalVideoLink}
                  </a>
                  <a
                    href={project.finalVideoLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs border-primary/30 text-primary"
                      data-ocid="project_detail.secondary_button"
                    >
                      <ExternalLink className="h-3 w-3 mr-1" />
                      Review
                    </Button>
                  </a>
                </div>
                <Button
                  onClick={handleApproveWork}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold"
                  data-ocid="project_detail.confirm_button"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Approve & Complete Project
                </Button>
              </div>
            )}

            {/* Review section */}
            {project.status === "Completed" &&
              project.selectedEditorId &&
              !hasReviewed && (
                <div className="border border-border rounded-sm p-5 bg-card">
                  <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-4">
                    Leave a Review
                  </h2>
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                        Rating *
                      </Label>
                      <StarRating
                        value={reviewForm.score}
                        onChange={(v) =>
                          setReviewForm((f) => ({ ...f, score: v }))
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="comment"
                        className="text-xs text-muted-foreground uppercase tracking-wider"
                      >
                        Comment
                      </Label>
                      <Textarea
                        id="comment"
                        value={reviewForm.comment}
                        onChange={(e) =>
                          setReviewForm((f) => ({
                            ...f,
                            comment: e.target.value,
                          }))
                        }
                        rows={3}
                        placeholder="How was the editor's work quality, communication, and delivery?"
                        className="bg-secondary border-border focus:border-primary/50 resize-none"
                        data-ocid="review.textarea"
                      />
                    </div>
                    <Button
                      type="submit"
                      disabled={submittingReview || reviewForm.score === 0}
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                      data-ocid="review.submit_button"
                    >
                      {submittingReview ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : null}
                      Submit Review
                    </Button>
                  </form>
                </div>
              )}

            {project.status === "Completed" && hasReviewed && (
              <div
                className="flex items-center gap-2 text-sm text-green-500 border border-green-500/20 bg-green-500/5 rounded-sm px-4 py-3"
                data-ocid="review.success_state"
              >
                <CheckCircle className="h-4 w-4" />
                Review submitted. Thank you!
              </div>
            )}
          </motion.div>
        )}

        {/* ─── EDITOR VIEW ─────────────────────────────────────────────── */}
        {role === "editor" && !isClientOwner && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-5"
          >
            {/* Submit bid */}
            {project.status === "Open" && !myBid && (
              <div className="border border-border rounded-sm p-5 bg-card">
                <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-4">
                  Submit Your Bid
                </h2>
                <form onSubmit={handleSubmitBid} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="price"
                        className="text-xs text-muted-foreground uppercase tracking-wider"
                      >
                        Your Price ($) *
                      </Label>
                      <Input
                        id="price"
                        type="number"
                        value={bidForm.proposedPrice}
                        onChange={(e) =>
                          setBidForm((f) => ({
                            ...f,
                            proposedPrice: e.target.value,
                          }))
                        }
                        required
                        min={1}
                        placeholder={`${project.budgetMin}`}
                        className="bg-secondary border-border focus:border-primary/50"
                        data-ocid="bid.input"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label
                        htmlFor="delivery"
                        className="text-xs text-muted-foreground uppercase tracking-wider"
                      >
                        Delivery Time *
                      </Label>
                      <Input
                        id="delivery"
                        value={bidForm.estimatedDelivery}
                        onChange={(e) =>
                          setBidForm((f) => ({
                            ...f,
                            estimatedDelivery: e.target.value,
                          }))
                        }
                        required
                        placeholder="e.g. 3 days"
                        className="bg-secondary border-border focus:border-primary/50"
                        data-ocid="bid.input"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={
                      submittingBid ||
                      !bidForm.proposedPrice ||
                      !bidForm.estimatedDelivery
                    }
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold glow-primary"
                    data-ocid="bid.submit_button"
                  >
                    {submittingBid ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : null}
                    Place Bid
                  </Button>
                </form>
              </div>
            )}

            {/* Already bid */}
            {myBid && (
              <div
                className="border border-primary/30 rounded-sm p-5 bg-primary/5"
                data-ocid="bid.success_state"
              >
                <div className="flex items-center gap-2 text-primary mb-2">
                  <CheckCircle className="h-4 w-4" />
                  <span className="text-sm font-bold">Bid Placed</span>
                </div>
                <div className="flex gap-4 text-sm text-muted-foreground">
                  <span>
                    Price:{" "}
                    <strong className="text-foreground">
                      ${myBid.proposedPrice}
                    </strong>
                  </span>
                  <span>
                    Delivery:{" "}
                    <strong className="text-foreground">
                      {myBid.estimatedDelivery}
                    </strong>
                  </span>
                </div>
              </div>
            )}

            {/* Submit final video (selected editor) */}
            {isSelectedEditor && project.status === "InProgress" && (
              <div className="border border-border rounded-sm p-5 bg-card">
                <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-3">
                  {project.rawFootageLink
                    ? "Submit Final Video"
                    : "Waiting for Raw Footage"}
                </h2>

                {project.rawFootageLink && (
                  <div className="mb-4">
                    <p className="text-xs text-muted-foreground mb-1">
                      Raw Footage:
                    </p>
                    <a
                      href={project.rawFootageLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary hover:underline font-mono"
                    >
                      {project.rawFootageLink}
                    </a>
                  </div>
                )}

                <Separator className="mb-4" />

                {project.finalVideoLink ? (
                  <div className="flex items-center gap-2 text-green-500">
                    <CheckCircle className="h-4 w-4" />
                    <span className="text-sm">
                      Final video submitted. Awaiting client approval.
                    </span>
                  </div>
                ) : project.rawFootageLink ? (
                  <div className="flex gap-2">
                    <Input
                      value={finalVideoLink}
                      onChange={(e) => setFinalVideoLink(e.target.value)}
                      placeholder="https://drive.google.com/your-edited-video"
                      className="bg-secondary border-border focus:border-primary/50 font-mono text-xs"
                      data-ocid="project_detail.input"
                    />
                    <Button
                      onClick={handleSubmitFinalVideo}
                      size="sm"
                      disabled={!finalVideoLink.trim()}
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                      data-ocid="project_detail.primary_button"
                    >
                      <Upload className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    The client hasn't uploaded raw footage yet.
                  </p>
                )}
              </div>
            )}

            {/* Show all bids */}
            <div>
              <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-3">
                Current Bids ({bids.length})
              </h2>
              {bids.length === 0 ? (
                <div
                  className="border border-dashed border-border rounded-sm py-8 text-center"
                  data-ocid="bids.empty_state"
                >
                  <p className="text-sm text-muted-foreground">
                    No bids yet. Be the first!
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {bids
                    .sort((a, b) => a.proposedPrice - b.proposedPrice)
                    .map((bid, idx) => {
                      const editor = getEditor(bid.editorId);
                      const isMe = bid.editorId === principalId;
                      return (
                        <div
                          key={bid.id}
                          className={`flex items-center justify-between border rounded-sm px-4 py-3 ${
                            isMe
                              ? "border-primary/40 bg-primary/5"
                              : "border-border bg-card"
                          }`}
                          data-ocid={`bids.item.${idx + 1}`}
                        >
                          <div className="flex items-center gap-2">
                            {editor && (
                              <RatingBadge rating={editor.rating} size="sm" />
                            )}
                            <span className="text-sm text-foreground">
                              {isMe ? "You" : (editor?.name ?? "Editor")}
                            </span>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-bold text-foreground">
                              ${bid.proposedPrice}
                            </div>
                            <div className="text-[10px] text-muted-foreground">
                              {bid.estimatedDelivery}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* ─── Non-owner, non-editor: read-only bids ─────────────────── */}
        {!isClientOwner && role === "client" && (
          <div
            className="border border-border rounded-sm p-6 text-center text-muted-foreground"
            data-ocid="project_detail.panel"
          >
            <p className="text-sm">
              This project was posted by another client.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
