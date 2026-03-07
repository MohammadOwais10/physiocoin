import { cn } from "@/lib";

type BadgeVariant = "buy" | "sell" | "neutral" | "active" | "expired" | "pending";

const variants: Record<BadgeVariant, string> = {
  buy: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  sell: "bg-red-500/15 text-red-400 border-red-500/30",
  neutral: "bg-gray-500/15 text-gray-400 border-gray-500/30",
  active: "bg-brand-blue/15 text-brand-blue border-brand-blue/30",
  expired: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  pending: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
};

interface StatusBadgeProps {
  variant: BadgeVariant;
  label?: string;
  className?: string;
}

export function StatusBadge({ variant, label, className }: StatusBadgeProps) {
  const display = label ?? variant.charAt(0).toUpperCase() + variant.slice(1);
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-badge text-xs font-medium border",
        variants[variant],
        className
      )}
    >
      {display}
    </span>
  );
}
