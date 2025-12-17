import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Video,
  Image,
  AudioLines,
  FileText,
  Fish,
  Clock,
  Users,
  DollarSign,
} from "lucide-react";

export type DataType = "video" | "photo" | "audio" | "text";

export interface RequestCardProps {
  id: number;
  title: string;
  description?: string;
  dataType: DataType;
  quantityNeeded: number;
  quantityFulfilled: number;
  bountyPerItem: string;
  totalBounty: string;
  deadline?: Date | null;
  status: string;
  tags?: string[];
  onClick?: () => void;
  onFishThis?: () => void;
  className?: string;
  size?: "default" | "large" | "featured";
}

const dataTypeConfig: Record<DataType, { icon: typeof Video; color: string; label: string }> = {
  video: { icon: Video, color: "text-chart-1", label: "Video" },
  photo: { icon: Image, color: "text-chart-2", label: "Photo" },
  audio: { icon: AudioLines, color: "text-chart-3", label: "Audio" },
  text: { icon: FileText, color: "text-chart-4", label: "Text" },
};

export function RequestCard({
  id,
  title,
  description,
  dataType,
  quantityNeeded,
  quantityFulfilled,
  bountyPerItem,
  totalBounty,
  deadline,
  status,
  tags,
  onClick,
  onFishThis,
  className,
  size = "default",
}: RequestCardProps) {
  const config = dataTypeConfig[dataType];
  const Icon = config.icon;
  const progress = Math.round((quantityFulfilled / quantityNeeded) * 100);
  const remaining = quantityNeeded - quantityFulfilled;

  const isLarge = size === "large" || size === "featured";

  return (
    <div
      onClick={onClick}
      className={cn(
        "group relative bg-card border border-border rounded-2xl overflow-hidden transition-all duration-300",
        "hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5",
        onClick && "cursor-pointer",
        isLarge && "row-span-2",
        size === "featured" && "col-span-2",
        className
      )}
    >
      {/* Gradient accent top */}
      <div className={cn(
        "absolute top-0 left-0 right-0 h-1 bg-gradient-to-r",
        dataType === "video" && "from-chart-1 to-chart-1/50",
        dataType === "photo" && "from-chart-2 to-chart-2/50",
        dataType === "audio" && "from-chart-3 to-chart-3/50",
        dataType === "text" && "from-chart-4 to-chart-4/50"
      )} />

      <div className={cn("p-5", isLarge && "p-6")}>
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className={cn(
            "p-3 rounded-xl bg-muted",
            isLarge && "p-4"
          )}>
            <Icon className={cn("w-6 h-6", config.color, isLarge && "w-8 h-8")} />
          </div>
          <Badge variant="secondary" className="text-xs">
            {config.label}
          </Badge>
        </div>

        {/* Title & Description */}
        <h3 className={cn(
          "font-display font-semibold text-card-foreground mb-2 line-clamp-2",
          isLarge ? "text-xl" : "text-lg"
        )}>
          {title}
        </h3>
        {description && (
          <p className={cn(
            "text-muted-foreground text-sm mb-4 line-clamp-2",
            isLarge && "line-clamp-3"
          )}>
            {description}
          </p>
        )}

        {/* Tags */}
        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {tags.slice(0, 3).map((tag, i) => (
              <span
                key={i}
                className="px-2 py-0.5 text-xs bg-muted text-muted-foreground rounded-full"
              >
                {tag}
              </span>
            ))}
            {tags.length > 3 && (
              <span className="px-2 py-0.5 text-xs text-muted-foreground">
                +{tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="flex items-center gap-2 text-sm">
            <Users className="w-4 h-4 text-muted-foreground" />
            <span className="text-card-foreground font-medium">{remaining}</span>
            <span className="text-muted-foreground">needed</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <DollarSign className="w-4 h-4 text-muted-foreground" />
            <span className="text-card-foreground font-medium">${bountyPerItem}</span>
            <span className="text-muted-foreground">/item</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mb-4">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-muted-foreground">Progress</span>
            <span className="text-card-foreground font-medium">{progress}%</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500",
                dataType === "video" && "bg-chart-1",
                dataType === "photo" && "bg-chart-2",
                dataType === "audio" && "bg-chart-3",
                dataType === "text" && "bg-chart-4"
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Bounty & Deadline */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-muted-foreground mb-0.5">Total Bounty</p>
            <p className="text-xl font-display font-bold gradient-text">${totalBounty}</p>
          </div>
          {deadline && (
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>{new Date(deadline).toLocaleDateString()}</span>
            </div>
          )}
        </div>

        {/* Action Button */}
        <Button
          onClick={(e) => {
            e.stopPropagation();
            onFishThis?.();
          }}
          className={cn(
            "w-full gap-2 font-medium",
            isLarge && "h-12 text-base"
          )}
          disabled={status !== "open"}
        >
          <Fish className="w-4 h-4" />
          Fish This
        </Button>
      </div>
    </div>
  );
}

export default RequestCard;
