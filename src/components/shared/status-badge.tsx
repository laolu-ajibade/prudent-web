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

const AMBER_STATUSES = new Set(["DRAFT"]);

const SKY_STATUSES = new Set(["IN_PROGRESS"]);

export function StatusBadge({ status, variant = "badge" }: StatusBadgeProps) {
  const normalized = status.toUpperCase();
  const isInline = variant === "inline";

  let textClass = "text-on-surface-variant";
  let glyph = "•";

  if (MINT_STATUSES.has(normalized)) {
    textClass = "text-status-mint-text";
    glyph = "↗";
  } else if (CORAL_STATUSES.has(normalized)) {
    textClass = "text-status-coral-text";
    glyph = "↘";
  } else if (AMBER_STATUSES.has(normalized)) {
    textClass = "text-amber-600";
  } else if (SKY_STATUSES.has(normalized)) {
    textClass = "text-sky-700";
  }

  return (
    <span
      className={`inline-flex items-center gap-1 font-bold tracking-wide ${textClass} ${
        isInline ? "text-[10.5px]" : "text-xs"
      }`}
    >
      <span aria-hidden="true">{glyph}</span>
      <span>{normalized.replace(/_/g, " ")}</span>
    </span>
  );
}
