import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAppData } from "../hooks/useAppData";
import type { ContentType } from "../hooks/useAppData";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const CONTENT_TYPES: { value: ContentType; label: string }[] = [
  { value: "Ad", label: "Advertisement" },
  { value: "Reel", label: "Instagram / TikTok Reel" },
  { value: "YouTubeVideo", label: "YouTube Video (Long Form)" },
  { value: "YouTubeShort", label: "YouTube Short" },
  { value: "Post", label: "Social Media Post" },
  { value: "Other", label: "Other" },
];

export function NewProject() {
  const { identity } = useInternetIdentity();
  const { createProject } = useAppData();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    contentType: "" as ContentType | "",
    description: "",
    editingStyleNotes: "",
    deadline: "",
    budgetMin: "",
    budgetMax: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const principalId = identity?.getPrincipal().toString();
    if (!principalId) {
      toast.error("You must be logged in.");
      return;
    }
    if (!form.contentType) {
      toast.error("Please select a content type.");
      return;
    }
    if (Number.parseInt(form.budgetMin) > Number.parseInt(form.budgetMax)) {
      toast.error("Minimum budget cannot exceed maximum budget.");
      return;
    }

    setIsSubmitting(true);
    try {
      createProject({
        clientId: principalId,
        title: form.title.trim(),
        contentType: form.contentType,
        description: form.description.trim(),
        editingStyleNotes: form.editingStyleNotes.trim(),
        deadline: new Date(form.deadline).toISOString(),
        budgetMin: Number.parseInt(form.budgetMin),
        budgetMax: Number.parseInt(form.budgetMax),
      });
      toast.success("Project posted! Editors are being notified.");
      navigate("/dashboard/client");
    } catch {
      toast.error("Failed to post project. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isValid =
    form.title &&
    form.contentType &&
    form.description &&
    form.deadline &&
    form.budgetMin &&
    form.budgetMax;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Link
          to="/dashboard/client"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
          data-ocid="new_project.link"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 text-xs text-primary uppercase tracking-widest mb-3 font-mono">
              <span className="w-4 h-px bg-primary" />
              New Project
            </div>
            <h1 className="font-display text-4xl font-black text-foreground">
              Post a Battle
            </h1>
            <p className="text-muted-foreground mt-2">
              Describe your project and let editors compete for it.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Project basics */}
            <div className="border border-border rounded-sm p-5 space-y-4 bg-card">
              <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
                Project Details
              </h2>

              <div className="space-y-1.5">
                <Label
                  htmlFor="title"
                  className="text-xs text-muted-foreground uppercase tracking-wider"
                >
                  Project Title *
                </Label>
                <Input
                  id="title"
                  value={form.title}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, title: e.target.value }))
                  }
                  required
                  placeholder="Brand Launch Reel — Q1 Campaign"
                  className="bg-secondary border-border focus:border-primary/50"
                  data-ocid="new_project.input"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                  Content Type *
                </Label>
                <Select
                  value={form.contentType}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, contentType: v as ContentType }))
                  }
                >
                  <SelectTrigger
                    className="bg-secondary border-border focus:border-primary/50"
                    data-ocid="new_project.select"
                  >
                    <SelectValue placeholder="Select type..." />
                  </SelectTrigger>
                  <SelectContent>
                    {CONTENT_TYPES.map((ct) => (
                      <SelectItem key={ct.value} value={ct.value}>
                        {ct.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="description"
                  className="text-xs text-muted-foreground uppercase tracking-wider"
                >
                  Description *
                </Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, description: e.target.value }))
                  }
                  required
                  rows={4}
                  placeholder="Describe what you need edited — the raw footage, the final goal, the audience..."
                  className="bg-secondary border-border focus:border-primary/50 resize-none"
                  data-ocid="new_project.textarea"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="style"
                  className="text-xs text-muted-foreground uppercase tracking-wider"
                >
                  Editing Style & Notes
                </Label>
                <Textarea
                  id="style"
                  value={form.editingStyleNotes}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      editingStyleNotes: e.target.value,
                    }))
                  }
                  rows={3}
                  placeholder="Fast cuts, cinematic feel, specific music style, color grading preferences..."
                  className="bg-secondary border-border focus:border-primary/50 resize-none"
                  data-ocid="new_project.textarea"
                />
              </div>
            </div>

            {/* Budget & Deadline */}
            <div className="border border-border rounded-sm p-5 space-y-4 bg-card">
              <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
                Budget & Timeline
              </h2>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="budgetMin"
                    className="text-xs text-muted-foreground uppercase tracking-wider"
                  >
                    Min Budget ($) *
                  </Label>
                  <Input
                    id="budgetMin"
                    type="number"
                    value={form.budgetMin}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, budgetMin: e.target.value }))
                    }
                    required
                    min={1}
                    placeholder="50"
                    className="bg-secondary border-border focus:border-primary/50"
                    data-ocid="new_project.input"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="budgetMax"
                    className="text-xs text-muted-foreground uppercase tracking-wider"
                  >
                    Max Budget ($) *
                  </Label>
                  <Input
                    id="budgetMax"
                    type="number"
                    value={form.budgetMax}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, budgetMax: e.target.value }))
                    }
                    required
                    min={1}
                    placeholder="500"
                    className="bg-secondary border-border focus:border-primary/50"
                    data-ocid="new_project.input"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="deadline"
                  className="text-xs text-muted-foreground uppercase tracking-wider"
                >
                  Deadline *
                </Label>
                <Input
                  id="deadline"
                  type="date"
                  value={form.deadline}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, deadline: e.target.value }))
                  }
                  required
                  min={new Date().toISOString().split("T")[0]}
                  className="bg-secondary border-border focus:border-primary/50"
                  data-ocid="new_project.input"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting || !isValid}
              className="w-full h-11 font-bold tracking-wide bg-primary text-primary-foreground hover:bg-primary/90 glow-primary"
              data-ocid="new_project.submit_button"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Posting...
                </>
              ) : (
                "Post Project & Notify Editors"
              )}
            </Button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
