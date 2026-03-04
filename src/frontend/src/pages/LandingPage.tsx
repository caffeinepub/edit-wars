import { Button } from "@/components/ui/button";
import { ChevronRight, Film, Loader2, Trophy, Users, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAppData } from "../hooks/useAppData";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export function LandingPage() {
  const { identity, login, isInitializing, isLoggingIn } =
    useInternetIdentity();
  const { getUserRole } = useAppData();
  const navigate = useNavigate();

  const principalId = identity?.getPrincipal().toString();
  const role = principalId ? getUserRole(principalId) : "none";

  useEffect(() => {
    if (identity && !isInitializing) {
      if (role === "editor") {
        navigate("/dashboard/editor");
      } else if (role === "client") {
        navigate("/dashboard/client");
      }
      // else stay on landing — show role selection below
    }
  }, [identity, role, isInitializing, navigate]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12, delayChildren: 0.1 },
    },
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  return (
    <div className="min-h-screen bg-background overflow-hidden relative">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] opacity-[0.07]"
          style={{
            background:
              "radial-gradient(ellipse, oklch(0.75 0.18 196) 0%, transparent 70%)",
          }}
        />
        <div className="scanline absolute inset-0 opacity-30" />
        {/* Grid lines */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(oklch(0.75 0.18 196) 1px, transparent 1px), linear-gradient(90deg, oklch(0.75 0.18 196) 1px, transparent 1px)",
            backgroundSize: "80px 80px",
          }}
        />
      </div>

      <div className="relative container mx-auto px-4 pt-20 pb-16">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-4xl mx-auto"
        >
          {/* Logo + Badge */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col items-center gap-4 mb-8"
          >
            <div className="relative">
              <div
                className="absolute inset-0 blur-2xl opacity-40 animate-pulse-glow"
                style={{ background: "oklch(0.75 0.18 196 / 0.4)" }}
              />
              <div className="relative flex items-center gap-3 border border-primary/30 rounded-sm px-4 py-2 bg-primary/5">
                <Zap className="h-5 w-5 text-primary" strokeWidth={2.5} />
                <span className="text-xs font-mono tracking-[0.3em] text-primary uppercase">
                  competitive editing platform
                </span>
              </div>
            </div>
          </motion.div>

          {/* Main headline */}
          <motion.div variants={itemVariants} className="text-center mb-6">
            <h1 className="font-display text-6xl sm:text-7xl md:text-8xl font-black tracking-tighter leading-none mb-4">
              <span className="text-foreground">EDIT</span>
              <span
                className="text-primary"
                style={{ textShadow: "0 0 40px oklch(0.75 0.18 196 / 0.4)" }}
              >
                WARS
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground font-medium tracking-wide">
              The battlefield for elite video editors
            </p>
          </motion.div>

          {/* Stats row */}
          <motion.div
            variants={itemVariants}
            className="flex justify-center gap-8 sm:gap-12 mb-12 text-center"
          >
            {[
              { label: "Active Editors", value: "500+" },
              { label: "Projects Posted", value: "1.2K" },
              { label: "Avg. Response", value: "< 2hr" },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="font-display text-2xl font-black text-primary">
                  {stat.value}
                </div>
                <div className="text-xs text-muted-foreground uppercase tracking-widest mt-0.5">
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>

          {/* CTA section — depends on auth state */}
          {isInitializing ? (
            <motion.div variants={itemVariants} className="flex justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </motion.div>
          ) : !identity ? (
            <motion.div
              variants={itemVariants}
              className="flex flex-col items-center gap-4"
            >
              <Button
                size="lg"
                onClick={login}
                disabled={isLoggingIn}
                className="h-12 px-8 text-base font-bold tracking-wide bg-primary text-primary-foreground hover:bg-primary/90 glow-primary-strong transition-all"
                data-ocid="landing.primary_button"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <Zap className="mr-2 h-5 w-5" />
                    Enter the Arena
                  </>
                )}
              </Button>
              <p className="text-xs text-muted-foreground">
                Secure login via Internet Identity — no passwords needed
              </p>
            </motion.div>
          ) : role === "none" ? (
            /* Logged in but not registered — show role selection */
            <motion.div variants={itemVariants} className="space-y-4">
              <p className="text-center text-sm text-muted-foreground mb-6 uppercase tracking-widest">
                Choose your role
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
                {/* Editor card */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate("/register/editor")}
                  className="group relative clip-corner border border-primary/30 bg-primary/5 hover:bg-primary/10 hover:border-primary/60 transition-all p-6 text-left glow-primary"
                  data-ocid="landing.primary_button"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-10 h-10 rounded-sm border border-primary/40 bg-primary/10 flex items-center justify-center">
                      <Film className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-display font-black text-lg text-foreground mb-1">
                        I'm an Editor
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        Compete for projects, build your rank, and earn from
                        your craft.
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="absolute right-4 bottom-4 h-4 w-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.button>

                {/* Client card */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate("/register/client")}
                  className="group relative clip-corner border border-border hover:border-primary/40 bg-card hover:bg-accent/50 transition-all p-6 text-left"
                  data-ocid="landing.secondary_button"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-10 h-10 rounded-sm border border-border bg-secondary flex items-center justify-center">
                      <Users className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                      <h3 className="font-display font-black text-lg text-foreground mb-1">
                        I'm a Client
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        Post projects, receive competitive bids, and find the
                        perfect editor.
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="absolute right-4 bottom-4 h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.button>
              </div>
            </motion.div>
          ) : null}

          {/* Features */}
          <motion.div
            variants={containerVariants}
            className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-4"
          >
            {[
              {
                icon: Trophy,
                title: "Ranked Competition",
                desc: "Editors earn S, A, B, C ranks based on client reviews. Rise through the tiers.",
              },
              {
                icon: Zap,
                title: "Live Bidding",
                desc: "Post a project and watch editors compete with their best prices in real time.",
              },
              {
                icon: Film,
                title: "All Content Types",
                desc: "Ads, Reels, YouTube videos, Shorts — any format, any platform.",
              },
            ].map((feature) => (
              <motion.div
                key={feature.title}
                variants={itemVariants}
                className="border border-border bg-card p-5 rounded-sm"
              >
                <feature.icon className="h-5 w-5 text-primary mb-3" />
                <h3 className="font-display font-bold text-sm text-foreground mb-1.5">
                  {feature.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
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
