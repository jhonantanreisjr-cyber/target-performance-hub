import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import {
  formatPercent,
  performanceTier,
  tierClass,
  tierLabel,
  type PerformanceTier,
} from "@/lib/target-format";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  highlight = false,
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: ReactNode;
  highlight?: boolean;
}) {
  return (
    <Card className={cn("shadow-card", highlight && "border-accent/50 bg-accent-soft/50")}>
      <CardContent className="flex items-start justify-between gap-3 p-4 sm:p-5">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 truncate text-2xl font-bold tabular-nums sm:text-3xl">{value}</p>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        {icon && (
          <span
            className={cn(
              "flex size-10 items-center justify-center rounded-lg",
              highlight ? "bg-accent text-accent-foreground" : "bg-primary-soft text-primary-dark",
            )}
          >
            {icon}
          </span>
        )}
      </CardContent>
    </Card>
  );
}

export function TierBadge({ atingimento }: { atingimento: number | null | undefined }) {
  const tier: PerformanceTier = performanceTier(atingimento);
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        tierClass[tier],
      )}
    >
      {tierLabel[tier]}
    </span>
  );
}

export function GoalProgress({
  atingimento,
  showLabel = true,
}: {
  atingimento: number | null | undefined;
  showLabel?: boolean;
}) {
  const tier = performanceTier(atingimento);
  const pct = Math.max(0, Math.min(100, atingimento ?? 0));
  const barColor =
    tier === "atingida"
      ? "bg-primary"
      : tier === "proxima"
        ? "bg-accent"
        : tier === "abaixo"
          ? "bg-destructive"
          : "bg-muted-foreground/40";

  return (
    <div className="w-full">
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-all duration-500", barColor)}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <p className="mt-1 text-xs font-medium tabular-nums text-muted-foreground">
          {formatPercent(atingimento)} da meta
        </p>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
      {icon && (
        <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary-dark">
          {icon}
        </span>
      )}
      <p className="text-base font-semibold">{title}</p>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
