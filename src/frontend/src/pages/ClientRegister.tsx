import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAppData } from "../hooks/useAppData";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export function ClientRegister() {
  const { identity } = useInternetIdentity();
  const { registerClient } = useAppData();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    companyName: "",
    email: "",
    contactDetails: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const principalId = identity?.getPrincipal().toString();
    if (!principalId) {
      toast.error("You must be logged in to register.");
      return;
    }

    setIsSubmitting(true);
    try {
      registerClient(principalId, {
        name: form.name.trim(),
        companyName: form.companyName.trim(),
        email: form.email.trim(),
        contactDetails: form.contactDetails.trim(),
      });
      toast.success("Client account created! Post your first project.");
      navigate("/dashboard/client");
    } catch {
      toast.error("Failed to create account. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-xl">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
          data-ocid="client_register.link"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 text-xs text-primary uppercase tracking-widest mb-3 font-mono">
              <span className="w-4 h-px bg-primary" />
              Client Registration
            </div>
            <h1 className="font-display text-4xl font-black text-foreground">
              Find Your Editor
            </h1>
            <p className="text-muted-foreground mt-2">
              Create your account and start posting projects.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="border border-border rounded-sm p-5 space-y-4 bg-card">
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
                    placeholder="Sarah Johnson"
                    className="bg-secondary border-border focus:border-primary/50"
                    data-ocid="client_register.input"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="company"
                    className="text-xs text-muted-foreground uppercase tracking-wider"
                  >
                    Company Name
                  </Label>
                  <Input
                    id="company"
                    value={form.companyName}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, companyName: e.target.value }))
                    }
                    placeholder="Acme Corp (optional)"
                    className="bg-secondary border-border focus:border-primary/50"
                    data-ocid="client_register.input"
                  />
                </div>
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
                  placeholder="sarah@acmecorp.com"
                  className="bg-secondary border-border focus:border-primary/50"
                  data-ocid="client_register.input"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="contact"
                  className="text-xs text-muted-foreground uppercase tracking-wider"
                >
                  Contact Details *
                </Label>
                <Textarea
                  id="contact"
                  value={form.contactDetails}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, contactDetails: e.target.value }))
                  }
                  required
                  placeholder="Phone number, social media handles, or any other contact info..."
                  rows={3}
                  className="bg-secondary border-border focus:border-primary/50 resize-none"
                  data-ocid="client_register.textarea"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={
                isSubmitting ||
                !form.name ||
                !form.email ||
                !form.contactDetails
              }
              className="w-full h-11 font-bold tracking-wide bg-primary text-primary-foreground hover:bg-primary/90 glow-primary"
              data-ocid="client_register.submit_button"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                "Create Account"
              )}
            </Button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
