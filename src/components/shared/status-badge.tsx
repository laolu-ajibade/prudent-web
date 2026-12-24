import type { StatusBadgeProps } from "@/types";

const MINT_STATUSES = new Set([
  "ACTIVE",
  "COMPLETED",
  "VERIFIED_PUBLISHED",
  "RESOLVED",
  "LIVE",
]);

const CORAL_STATUSES = new Set([
  "AT_RISK",
  "DELAYED",
  "OPEN",
  "HIGH",
  "CRITICAL",
  "STALE",
]);

export function StatusBadge({ status }: StatusBadgeProps) {
  const normalized = status.toUpperCase();
  let toneClasses =
    "bg-surface-high text-on-surface-variant border-border-hairline";
  let glyph = "•";

  if (MINT_STATUSES.has(normalized)) {
    toneClasses =
      "bg-status-mint-bg text-status-mint-text border-status-mint-border";
    glyph = "↗";
  } else if (CORAL_STATUSES.has(normalized)) {
    toneClasses =
      "bg-status-coral-bg text-status-coral-text border-status-coral-border";
    glyph = "↘";
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-tight ${toneClasses}`}
    >
      <span aria-hidden="true">{glyph}</span>
      <span>{normalized.replace(/_/g, " ")}</span>
    </span>
  );
}
