import { Target } from "lucide-react";
import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-primary-foreground shadow-card",
        className,
      )}
    >
      <Target className="size-5" strokeWidth={2.4} />
    </div>
  );
}

export function BrandLockup({
  className,
  compact = false,
  onDark = false,
}: {
  className?: string;
  compact?: boolean;
  onDark?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <BrandMark />
      <div className="leading-tight">
        <p
          className={cn(
            "text-lg font-extrabold tracking-[0.14em]",
            onDark ? "text-sidebar-foreground" : "text-foreground",
          )}
        >
          TARGET
        </p>
        {!compact && (
          <p
            className={cn(
              "text-[11px] font-medium",
              onDark ? "text-sidebar-foreground/70" : "text-muted-foreground",
            )}
          >
            Gestão de Metas e Performance
          </p>
        )}
      </div>
    </div>
  );
}
