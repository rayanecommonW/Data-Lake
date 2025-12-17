import { cn } from "@/lib/utils";
import { Video, Image, AudioLines, FileText, LucideIcon } from "lucide-react";

export type DataType = "video" | "photo" | "audio" | "text";

interface DataTypeIconProps {
  type: DataType;
  size?: "sm" | "md" | "lg" | "xl";
  showLabel?: boolean;
  className?: string;
}

const config: Record<DataType, { icon: LucideIcon; color: string; bgColor: string; label: string }> = {
  video: {
    icon: Video,
    color: "text-chart-1",
    bgColor: "bg-chart-1/10",
    label: "Video",
  },
  photo: {
    icon: Image,
    color: "text-chart-2",
    bgColor: "bg-chart-2/10",
    label: "Photo",
  },
  audio: {
    icon: AudioLines,
    color: "text-chart-3",
    bgColor: "bg-chart-3/10",
    label: "Audio",
  },
  text: {
    icon: FileText,
    color: "text-chart-4",
    bgColor: "bg-chart-4/10",
    label: "Text",
  },
};

const sizeConfig = {
  sm: { container: "p-1.5", icon: "w-3.5 h-3.5", text: "text-xs" },
  md: { container: "p-2", icon: "w-5 h-5", text: "text-sm" },
  lg: { container: "p-3", icon: "w-6 h-6", text: "text-base" },
  xl: { container: "p-4", icon: "w-8 h-8", text: "text-lg" },
};

export function DataTypeIcon({
  type,
  size = "md",
  showLabel = false,
  className,
}: DataTypeIconProps) {
  const { icon: Icon, color, bgColor, label } = config[type];
  const sizes = sizeConfig[size];

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className={cn("rounded-lg", bgColor, sizes.container)}>
        <Icon className={cn(color, sizes.icon)} />
      </div>
      {showLabel && (
        <span className={cn("font-medium", color, sizes.text)}>{label}</span>
      )}
    </div>
  );
}

export function DataTypeBadge({ type, className }: { type: DataType; className?: string }) {
  const { icon: Icon, color, label } = config[type];

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted text-sm font-medium",
        className
      )}
    >
      <Icon className={cn("w-3.5 h-3.5", color)} />
      <span className="text-card-foreground">{label}</span>
    </div>
  );
}

export default DataTypeIcon;
