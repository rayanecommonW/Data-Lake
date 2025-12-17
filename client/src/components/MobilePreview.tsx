import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface MobilePreviewProps {
  children: ReactNode;
  className?: string;
  showFrame?: boolean;
  deviceType?: "iphone" | "android";
}

/**
 * MobilePreview - Wraps content in a phone-shaped frame for mobile-first preview
 * Used to simulate mobile app experience on desktop
 */
export function MobilePreview({
  children,
  className,
  showFrame = true,
  deviceType = "iphone",
}: MobilePreviewProps) {
  if (!showFrame) {
    return <>{children}</>;
  }

  return (
    <div className={cn("flex items-center justify-center min-h-screen bg-muted/30 p-4", className)}>
      <div className="relative">
        {/* Phone frame */}
        <div
          className={cn(
            "relative bg-card rounded-[3rem] shadow-2xl border-[12px] border-foreground/90",
            "w-[375px] h-[812px]",
            deviceType === "android" && "rounded-[2rem] border-[10px]"
          )}
        >
          {/* Notch (iPhone style) */}
          {deviceType === "iphone" && (
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[150px] h-[30px] bg-foreground/90 rounded-b-2xl z-10" />
          )}

          {/* Status bar area */}
          <div className="absolute top-0 left-0 right-0 h-[44px] flex items-center justify-between px-6 z-20">
            <span className="text-xs font-medium text-card-foreground/70">9:41</span>
            <div className="flex items-center gap-1">
              <div className="w-4 h-2 border border-card-foreground/70 rounded-sm">
                <div className="w-3/4 h-full bg-card-foreground/70 rounded-sm" />
              </div>
            </div>
          </div>

          {/* Screen content */}
          <div className="absolute inset-0 overflow-hidden rounded-[2.5rem]">
            <div className="h-full overflow-y-auto overflow-x-hidden">
              {children}
            </div>
          </div>

          {/* Home indicator (iPhone style) */}
          {deviceType === "iphone" && (
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[134px] h-[5px] bg-foreground/50 rounded-full z-10" />
          )}
        </div>

        {/* Device shadow */}
        <div className="absolute -inset-4 bg-gradient-to-b from-transparent via-transparent to-black/10 rounded-[4rem] -z-10 blur-xl" />
      </div>
    </div>
  );
}

/**
 * MobileFrame - Smaller phone frame for component preview
 */
export function MobileFrame({
  children,
  className,
  scale = 0.8,
}: {
  children: ReactNode;
  className?: string;
  scale?: number;
}) {
  return (
    <div className={cn("flex items-center justify-center", className)}>
      <div
        className="origin-top"
        style={{ transform: `scale(${scale})` }}
      >
        <div className="relative bg-card rounded-[2.5rem] shadow-xl border-[8px] border-foreground/80 w-[320px] h-[693px]">
          {/* Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[120px] h-[24px] bg-foreground/80 rounded-b-xl z-10" />

          {/* Screen content */}
          <div className="absolute inset-0 overflow-hidden rounded-[2rem]">
            <div className="h-full overflow-y-auto overflow-x-hidden bg-background">
              {children}
            </div>
          </div>

          {/* Home indicator */}
          <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-[100px] h-[4px] bg-foreground/40 rounded-full z-10" />
        </div>
      </div>
    </div>
  );
}

export default MobilePreview;
