import type { SkillRating } from "../hooks/useAppData";

interface RatingBadgeProps {
  rating: SkillRating;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const ratingConfig: Record<
  SkillRating,
  { label: string; glowClass: string; colorStyle: string; bgStyle: string }
> = {
  S: {
    label: "S",
    glowClass: "glow-s",
    colorStyle: "oklch(0.88 0.18 85)",
    bgStyle: "oklch(0.82 0.18 85 / 0.15)",
  },
  A: {
    label: "A",
    glowClass: "glow-a",
    colorStyle: "oklch(0.72 0.22 250)",
    bgStyle: "oklch(0.62 0.2 250 / 0.15)",
  },
  B: {
    label: "B",
    glowClass: "glow-b",
    colorStyle: "oklch(0.78 0.18 150)",
    bgStyle: "oklch(0.68 0.18 150 / 0.15)",
  },
  C: {
    label: "C",
    glowClass: "glow-c",
    colorStyle: "oklch(0.6 0.01 260)",
    bgStyle: "oklch(0.5 0.01 260 / 0.2)",
  },
};

const sizeClasses = {
  sm: "w-6 h-6 text-xs font-bold",
  md: "w-8 h-8 text-sm font-bold",
  lg: "w-12 h-12 text-xl font-black",
};

export function RatingBadge({
  rating,
  size = "md",
  className = "",
}: RatingBadgeProps) {
  const config = ratingConfig[rating];

  return (
    <span
      className={`inline-flex items-center justify-center rounded-sm font-display tracking-widest border ${sizeClasses[size]} ${config.glowClass} ${className}`}
      style={{
        color: config.colorStyle,
        background: config.bgStyle,
        borderColor: config.colorStyle,
        fontFamily: '"Bricolage Grotesque", sans-serif',
      }}
      title={`Rank ${rating}`}
    >
      {config.label}
    </span>
  );
}
