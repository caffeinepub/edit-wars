import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Briefcase, ExternalLink, Star } from "lucide-react";
import { motion } from "motion/react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { RatingBadge } from "../components/RatingBadge";
import { useAppData } from "../hooks/useAppData";

const RANK_DESCRIPTIONS: Record<string, string> = {
  S: "Elite — Top tier editor with outstanding reviews",
  A: "Professional — Highly rated and experienced",
  B: "Intermediate — Solid skills, building reputation",
  C: "Rising — Just getting started",
};

function StarDisplay({ score }: { score: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-3.5 w-3.5 ${
            star <= score
              ? "fill-yellow-400 text-yellow-400"
              : "text-muted-foreground/30"
          }`}
        />
      ))}
    </div>
  );
}

export function EditorProfile() {
  const { id } = useParams<{ id: string }>();
  const { getEditor, getReviewsForEditor, getClient } = useAppData();
  const navigate = useNavigate();

  const editor = id ? getEditor(id) : undefined;

  if (!editor) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div
          className="text-center space-y-4"
          data-ocid="editor_profile.error_state"
        >
          <p className="text-muted-foreground">Editor not found.</p>
          <Button variant="outline" onClick={() => navigate(-1)}>
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  const reviews = getReviewsForEditor(editor.id).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  const avgScore =
    reviews.length > 0
      ? reviews.reduce((s, r) => s + r.score, 0) / reviews.length
      : 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
          data-ocid="editor_profile.link"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>

        {/* Profile card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="border border-border rounded-sm p-6 bg-card mb-6"
          data-ocid="editor_profile.card"
        >
          <div className="flex items-start gap-5">
            <RatingBadge rating={editor.rating} size="lg" />

            <div className="flex-1 min-w-0">
              <h1 className="font-display text-2xl font-black text-foreground mb-1">
                {editor.name}
              </h1>
              <p className="text-xs text-muted-foreground mb-3">
                {RANK_DESCRIPTIONS[editor.rating]}
              </p>

              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <div>
                  <span className="font-mono font-bold text-foreground">
                    {editor.yearsOfExperience}
                  </span>{" "}
                  yrs experience
                </div>
                <div>
                  <span className="font-mono font-bold text-foreground">
                    {editor.reviewCount}
                  </span>{" "}
                  reviews
                </div>
                {editor.reviewCount > 0 && (
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-foreground">
                      {avgScore.toFixed(1)}
                    </span>
                    <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Software */}
          {editor.softwareUsed.length > 0 && (
            <>
              <Separator className="my-5" />
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2.5 font-mono">
                  Software
                </p>
                <div className="flex flex-wrap gap-2">
                  {editor.softwareUsed.map((s) => (
                    <span
                      key={s}
                      className="text-xs px-2.5 py-1 rounded-sm border border-border bg-secondary text-foreground"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Portfolio */}
          {editor.portfolioLinks.filter((l) => l).length > 0 && (
            <>
              <Separator className="my-5" />
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2.5 font-mono">
                  Portfolio
                </p>
                <div className="space-y-2">
                  {editor.portfolioLinks
                    .filter((l) => l)
                    .map((link) => (
                      <a
                        key={link}
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-primary hover:underline font-mono truncate group"
                        data-ocid="editor_profile.link"
                      >
                        <ExternalLink className="h-3.5 w-3.5 flex-shrink-0 group-hover:scale-110 transition-transform" />
                        <span className="truncate">{link}</span>
                      </a>
                    ))}
                </div>
              </div>
            </>
          )}
        </motion.div>

        {/* Reviews */}
        <div>
          <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-3">
            Reviews ({reviews.length})
          </h2>

          {reviews.length === 0 ? (
            <div
              className="border border-dashed border-border rounded-sm py-10 text-center"
              data-ocid="editor_profile.empty_state"
            >
              <Briefcase className="h-8 w-8 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                No reviews yet. This editor is just starting out.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map((review, idx) => {
                const client = getClient(review.clientId);
                return (
                  <motion.div
                    key={review.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.06 }}
                    className="border border-border rounded-sm p-4 bg-card"
                    data-ocid={`editor_profile.item.${idx + 1}`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <StarDisplay score={review.score} />
                        <p className="text-xs text-muted-foreground mt-1">
                          by {client?.companyName || client?.name || "Client"} ·{" "}
                          {new Date(review.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    {review.comment && (
                      <p className="text-sm text-foreground leading-relaxed">
                        "{review.comment}"
                      </p>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
