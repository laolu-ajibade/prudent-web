import type { MetricCardProps } from "@/types";
import { CheckCircle2, ShieldAlert, TrendingUp, Wallet } from "lucide-react";

const TONE_CLASSES: Record<
  NonNullable<MetricCardProps["tone"]>,
  { iconWrap: string; value: string; bar: string }
> = {
  default: {
    iconWrap: "bg-surface-low text-on-surface-variant",
    value: "text-on-surface",
    bar: "bg-primary",
  },
  mint: {
    iconWrap: "bg-status-mint-bg text-status-mint-text",
    value: "text-status-mint-text",
    bar: "bg-status-mint-text",
  },
  coral: {
    iconWrap: "bg-status-coral-bg text-status-coral-text",
    value: "text-status-coral-text",
    bar: "bg-status-coral-text",
  },
};

function renderMetricIcon(icon: MetricCardProps["icon"]) {
  if (icon === "deployed") {
    return <Wallet className="h-4 w-4" aria-hidden="true" />;
  }
  if (icon === "repaid") {
    return <CheckCircle2 className="h-4 w-4" aria-hidden="true" />;
  }
  if (icon === "exposure") {
    return <TrendingUp className="h-4 w-4" aria-hidden="true" />;
  }
  if (icon === "alerts") {
    return <ShieldAlert className="h-4 w-4" aria-hidden="true" />;
  }
  return null;
}

export function MetricCard({
  label,
  value,
  sublabel,
  icon,
  tone = "default",
  progressPct,
}: MetricCardProps) {
  const styles = TONE_CLASSES[tone];
  const clampedProgress =
    progressPct !== undefined
      ? Math.max(0, Math.min(100, progressPct))
      : undefined;

  return (
    <div className="flex flex-col justify-between rounded-xl border border-border-hairline bg-card p-3.5 shadow-card transition-colors hover:border-primary/40 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant sm:text-xs">
          {label}
        </span>
        {icon ? (
          <span
            className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md sm:h-7 sm:w-7 sm:rounded-lg ${styles.iconWrap}`}
          >
            {renderMetricIcon(icon)}
          </span>
        ) : null}
      </div>

      <span
        className={`mt-1.5 font-sans text-[15px] font-bold tracking-tight tabular-nums sm:mt-2 sm:text-2xl ${styles.value}`}
      >
        {value}
      </span>

      {clampedProgress !== undefined ? (
        <div className="mt-2.5 space-y-1">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-low">
            <div
              className={`h-full rounded-full transition-all ${styles.bar}`}
              style={{ width: `${clampedProgress}%` }}
            />
          </div>
          {sublabel ? (
            <span className="block text-[11px] leading-snug text-outline sm:text-xs">
              {sublabel}
            </span>
          ) : null}
        </div>
      ) : sublabel ? (
        <span className="mt-1 text-[11px] leading-snug text-outline sm:text-xs">
          {sublabel}
        </span>
      ) : null}
    </div>
  );
}
