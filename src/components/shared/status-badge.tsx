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

export function StatusBadge({ status, variant = "badge" }: StatusBadgeProps) {
  const normalized = status.toUpperCase();
  const isInline = variant === "inline";

  let textClass = "text-on-surface-variant";
  let boxClass = "bg-surface-high border-border-hairline";
  let glyph = "•";

  if (MINT_STATUSES.has(normalized)) {
    textClass = "text-status-mint-text";
    boxClass = "bg-status-mint-bg border-status-mint-border";
    glyph = "↗";
  } else if (CORAL_STATUSES.has(normalized)) {
    textClass = "text-status-coral-text";
    boxClass = "bg-status-coral-bg border-status-coral-border";
    glyph = "↘";
  }

  return (
    <span
      className={`inline-flex items-center gap-1 ${textClass} ${
        isInline
          ? "text-[10.5px] font-bold tracking-wide"
          : `rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-tight ${boxClass}`
      }`}
    >
      <span aria-hidden="true">{glyph}</span>
      <span>{normalized.replace(/_/g, " ")}</span>
    </span>
  );
}
