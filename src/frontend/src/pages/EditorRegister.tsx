import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Loader2, Plus, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAppData } from "../hooks/useAppData";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const SOFTWARE_OPTIONS = [
  "Adobe Premiere Pro",
  "DaVinci Resolve",
  "Final Cut Pro",
  "After Effects",
  "CapCut",
  "Vegas Pro",
];

export function EditorRegister() {
  const { identity } = useInternetIdentity();
  const { registerEditor } = useAppData();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    age: "",
    email: "",
    yearsOfExperience: "",
    softwareInput: "",
    softwareUsed: [] as string[],
    portfolioLinks: [""],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSoftwareAdd = () => {
    const s = form.softwareInput.trim();
    if (s && !form.softwareUsed.includes(s)) {
      setForm((f) => ({
        ...f,
        softwareUsed: [...f.softwareUsed, s],
        softwareInput: "",
      }));
    }
  };

  const handleSoftwareRemove = (s: string) => {
    setForm((f) => ({
      ...f,
      softwareUsed: f.softwareUsed.filter((x) => x !== s),
    }));
  };

  const handleAddLink = () => {
    setForm((f) => ({ ...f, portfolioLinks: [...f.portfolioLinks, ""] }));
  };

  const handleLinkChange = (idx: number, val: string) => {
    setForm((f) => {
      const links = [...f.portfolioLinks];
      links[idx] = val;
      return { ...f, portfolioLinks: links };
    });
  };

  const handleLinkRemove = (idx: number) => {
    setForm((f) => ({
      ...f,
      portfolioLinks: f.portfolioLinks.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const principalId = identity?.getPrincipal().toString();
    if (!principalId) {
      toast.error("You must be logged in to register.");
      return;
    }

    setIsSubmitting(true);
    try {
      registerEditor(principalId, {
        name: form.name.trim(),
        age: Number.parseInt(form.age),
        email: form.email.trim(),
        yearsOfExperience: Number.parseFloat(form.yearsOfExperience),
        softwareUsed: form.softwareUsed,
        portfolioLinks: form.portfolioLinks.filter((l) => l.trim()),
      });
      toast.success("Editor profile created! Welcome to the arena.");
      navigate("/dashboard/editor");
    } catch {
      toast.error("Failed to create profile. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Back */}
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
          data-ocid="editor_register.link"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Header */}
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 text-xs text-primary uppercase tracking-widest mb-3 font-mono">
              <span className="w-4 h-px bg-primary" />
              Editor Registration
            </div>
            <h1 className="font-display text-4xl font-black text-foreground">
              Join the Arena
            </h1>
            <p className="text-muted-foreground mt-2">
              Build your profile and start competing for projects.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic info */}
            <div className="border border-border rounded-sm p-5 space-y-4 bg-card">
              <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
                Basic Info
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="name"
                    className="text-xs text-muted-foreground uppercase tracking-wider"
                  >
                    Full Name *
                  </Label>
                  <Input
                    id="name"
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, name: e.target.value }))
                    }
                    required
                    placeholder="Alex Chen"
                    className="bg-secondary border-border focus:border-primary/50"
                    data-ocid="editor_register.input"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="age"
                    className="text-xs text-muted-foreground uppercase tracking-wider"
                  >
                    Age *
                  </Label>
                  <Input
                    id="age"
                    type="number"
                    value={form.age}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, age: e.target.value }))
                    }
                    required
                    min={16}
                    max={99}
                    placeholder="24"
                    className="bg-secondary border-border focus:border-primary/50"
                    data-ocid="editor_register.input"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="email"
                    className="text-xs text-muted-foreground uppercase tracking-wider"
                  >
                    Email *
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, email: e.target.value }))
                    }
                    required
                    placeholder="alex@example.com"
                    className="bg-secondary border-border focus:border-primary/50"
                    data-ocid="editor_register.input"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="years"
                    className="text-xs text-muted-foreground uppercase tracking-wider"
                  >
                    Years of Experience *
                  </Label>
                  <Input
                    id="years"
                    type="number"
                    value={form.yearsOfExperience}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        yearsOfExperience: e.target.value,
                      }))
                    }
                    required
                    min={0}
                    step={0.5}
                    placeholder="3"
                    className="bg-secondary border-border focus:border-primary/50"
                    data-ocid="editor_register.input"
                  />
                </div>
              </div>
            </div>

            {/* Software */}
            <div className="border border-border rounded-sm p-5 space-y-4 bg-card">
              <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
                Software Used
              </h2>

              {/* Quick add from preset */}
              <div className="flex flex-wrap gap-2">
                {SOFTWARE_OPTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      if (!form.softwareUsed.includes(s)) {
                        setForm((f) => ({
                          ...f,
                          softwareUsed: [...f.softwareUsed, s],
                        }));
                      }
                    }}
                    className={`text-xs px-2.5 py-1 rounded-sm border transition-all ${
                      form.softwareUsed.includes(s)
                        ? "border-primary/60 bg-primary/10 text-primary"
                        : "border-border bg-secondary text-muted-foreground hover:border-primary/30"
                    }`}
                    data-ocid="editor_register.toggle"
                  >
                    {s}
                  </button>
                ))}
              </div>

              {/* Custom input */}
              <div className="flex gap-2">
                <Input
                  value={form.softwareInput}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, softwareInput: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleSoftwareAdd();
                    }
                  }}
                  placeholder="Other software..."
                  className="bg-secondary border-border focus:border-primary/50"
                  data-ocid="editor_register.input"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSoftwareAdd}
                  className="border-border hover:border-primary/40"
                  data-ocid="editor_register.button"
                >
                  Add
                </Button>
              </div>

              {form.softwareUsed.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {form.softwareUsed.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-sm border border-primary/30 bg-primary/10 text-primary"
                    >
                      {s}
                      <button
                        type="button"
                        onClick={() => handleSoftwareRemove(s)}
                        className="hover:text-destructive transition-colors"
                        data-ocid="editor_register.delete_button"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Portfolio links */}
            <div className="border border-border rounded-sm p-5 space-y-4 bg-card">
              <h2 className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
                Portfolio Links
              </h2>
              <p className="text-xs text-muted-foreground">
                Add links to your best work (YouTube, Vimeo, Drive, etc.)
              </p>

              {form.portfolioLinks.map((link, idx) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: portfolio links are positional
                <div key={idx} className="flex gap-2">
                  <Input
                    value={link}
                    onChange={(e) => handleLinkChange(idx, e.target.value)}
                    placeholder="https://youtube.com/watch?v=..."
                    className="bg-secondary border-border focus:border-primary/50 font-mono text-xs"
                    data-ocid={"editor_register.input"}
                  />
                  {form.portfolioLinks.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleLinkRemove(idx)}
                      className="h-9 w-9 text-muted-foreground hover:text-destructive"
                      data-ocid="editor_register.delete_button"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              ))}

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleAddLink}
                className="text-xs text-primary hover:text-primary border border-primary/20 hover:border-primary/40 hover:bg-primary/5"
                data-ocid="editor_register.button"
              >
                <Plus className="h-3 w-3 mr-1" />
                Add another link
              </Button>
            </div>

            {/* Submit */}
            <Button
              type="submit"
              disabled={isSubmitting || !form.name || !form.email || !form.age}
              className="w-full h-11 font-bold tracking-wide bg-primary text-primary-foreground hover:bg-primary/90 glow-primary"
              data-ocid="editor_register.submit_button"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating Profile...
                </>
              ) : (
                "Enter the Arena"
              )}
            </Button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
