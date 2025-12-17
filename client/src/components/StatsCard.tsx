import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: "default" | "primary" | "accent";
  className?: string;
}

export function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = "default",
  className,
}: StatsCardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-border p-5 transition-all duration-300",
        "hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5",
        variant === "default" && "bg-card",
        variant === "primary" && "bg-primary/5 border-primary/20",
        variant === "accent" && "bg-accent/5 border-accent/20",
        className
      )}
    >
      {/* Background decoration */}
      <div
        className={cn(
          "absolute -right-4 -top-4 w-24 h-24 rounded-full opacity-10",
          variant === "default" && "bg-muted-foreground",
          variant === "primary" && "bg-primary",
          variant === "accent" && "bg-accent"
        )}
      />

      <div className="relative">
        <div className="flex items-center justify-between mb-3">
          <div
            className={cn(
              "p-2.5 rounded-xl",
              variant === "default" && "bg-muted",
              variant === "primary" && "bg-primary/10",
              variant === "accent" && "bg-accent/10"
            )}
          >
            <Icon
              className={cn(
                "w-5 h-5",
                variant === "default" && "text-muted-foreground",
                variant === "primary" && "text-primary",
                variant === "accent" && "text-accent"
              )}
            />
          </div>
          {trend && (
            <span
              className={cn(
                "text-xs font-medium px-2 py-1 rounded-full",
                trend.isPositive
                  ? "bg-chart-4/10 text-chart-4"
                  : "bg-destructive/10 text-destructive"
              )}
            >
              {trend.isPositive ? "+" : ""}
              {trend.value}%
            </span>
          )}
        </div>

        <p className="text-sm text-muted-foreground mb-1">{title}</p>
        <p
          className={cn(
            "text-2xl font-display font-bold",
            variant === "default" && "text-card-foreground",
            variant === "primary" && "text-primary",
            variant === "accent" && "text-accent"
          )}
        >
          {value}
        </p>
        {subtitle && (
          <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
        )}
      </div>
    </div>
  );
}

export default StatsCard;
