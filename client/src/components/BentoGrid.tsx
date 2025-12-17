import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface BentoGridProps {
  children: ReactNode;
  className?: string;
  columns?: 2 | 3 | 4;
}

export function BentoGrid({ children, className, columns = 4 }: BentoGridProps) {
  return (
    <div
      className={cn(
        "grid gap-4 auto-rows-min",
        columns === 2 && "grid-cols-1 md:grid-cols-2",
        columns === 3 && "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
        columns === 4 && "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
        className
      )}
    >
      {children}
    </div>
  );
}

interface BentoCardProps {
  children: ReactNode;
  className?: string;
  span?: "default" | "wide" | "tall" | "large";
  variant?: "default" | "glass" | "gradient";
}

export function BentoCard({
  children,
  className,
  span = "default",
  variant = "default",
}: BentoCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border p-5 transition-all duration-300",
        "hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5",
        variant === "default" && "bg-card",
        variant === "glass" && "glass",
        variant === "gradient" && "bg-gradient-to-br from-card to-muted",
        span === "wide" && "md:col-span-2",
        span === "tall" && "md:row-span-2",
        span === "large" && "md:col-span-2 md:row-span-2",
        className
      )}
    >
      {children}
    </div>
  );
}

interface BentoHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function BentoHeader({ title, description, action, className }: BentoHeaderProps) {
  return (
    <div className={cn("flex items-start justify-between gap-4 mb-4", className)}>
      <div>
        <h3 className="font-display font-semibold text-lg text-card-foreground">{title}</h3>
        {description && (
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export default BentoGrid;
