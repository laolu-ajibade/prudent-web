"use client";

import type { AuditTrailTableProps } from "@/types";
import { formatDateShort } from "@/utils/currency";
import { truncateWithEllipsis } from "@/utils/text";
import {
  ArrowRight,
  ArrowUpDown,
  Printer,
  RotateCcw,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

const MAX_ACTOR_NAME_LENGTH = 28;
const MAX_AUDIT_ACTION_LENGTH = 36;
const MAX_ENTITY_TYPE_LENGTH = 24;

export function AuditTrailTable({
  logs,
  totalCount,
  maxVisibleRows,
  viewAllHref,
  onExportExcel,
  isExporting = false,
  searchQuery,
  onSearchChange,
  onRefresh,
}: AuditTrailTableProps) {
  const [internalQuery, setInternalQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const activeQuery = searchQuery !== undefined ? searchQuery : internalQuery;

  const handleSearchInput = (value: string) => {
    if (onSearchChange) {
      onSearchChange(value);
    } else {
      setInternalQuery(value);
    }
  };

  const filtered = useMemo(() => {
    if (onSearchChange) return logs;
    const q = activeQuery.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter(
      (log) =>
        log.actorName.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.entityType.toLowerCase().includes(q),
    );
  }, [activeQuery, logs, onSearchChange]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const diff =
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return sortOrder === "desc" ? diff : -diff;
    });
  }, [filtered, sortOrder]);

  const visibleRows = useMemo(() => {
    if (!maxVisibleRows) return sorted;
    return sorted.slice(0, maxVisibleRows);
  }, [maxVisibleRows, sorted]);

  const handleReset = async () => {
    handleSearchInput("");
    setSortOrder("desc");
    if (!onRefresh) return;
    setIsRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setIsRefreshing(false);
    }
  };

  const effectiveTotal = totalCount ?? filtered.length;

  return (
    <section className="overflow-hidden rounded-lg border border-border-hairline bg-card shadow-card">
      <div className="flex items-center justify-between gap-2 border-b border-border-hairline px-4 py-3">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <button
            type="button"
            aria-label={
              sortOrder === "desc"
                ? "Sorted newest to oldest. Click for oldest first"
                : "Sorted oldest to newest. Click for newest first"
            }
            title={
              sortOrder === "desc"
                ? "Sort: Newest to oldest"
                : "Sort: Oldest to newest"
            }
            onClick={() =>
              setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"))
            }
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer ${
              sortOrder === "asc"
                ? "border-primary bg-primary text-white"
                : "border-border-hairline bg-card text-on-surface hover:border-outline hover:bg-surface-low"
            }`}
          >
            <ArrowUpDown className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="relative min-w-0 flex-1 sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-outline"
              aria-hidden="true"
            />
            <label htmlFor="audit-search" className="sr-only">
              Search audit trail
            </label>
            <input
              id="audit-search"
              type="search"
              value={activeQuery}
              onChange={(e) => handleSearchInput(e.target.value)}
              placeholder="Search actor, action, entity..."
              className="h-9 w-full rounded-md border border-border-hairline bg-surface-low py-1.5 pr-3 pl-8 text-xs text-on-surface"
            />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {viewAllHref ? (
            <Link
              href={viewAllHref}
              className="inline-flex h-9 shrink-0 items-center gap-1 rounded-md border border-border-hairline bg-card px-2.5 text-xs font-semibold text-secondary transition-colors hover:border-outline hover:bg-surface-low"
            >
              <span className="hidden sm:inline">View All</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : null}

          {onExportExcel ? (
            <button
              type="button"
              aria-label={
                isExporting ? "Exporting audit trail" : "Export audit trail"
              }
              title={isExporting ? "Exporting..." : "Export (.xlsx)"}
              disabled={isExporting || effectiveTotal === 0}
              onClick={() => onExportExcel(activeQuery)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border-hairline bg-card text-on-surface transition-colors hover:border-outline hover:bg-surface-low disabled:opacity-50 cursor-pointer"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}

          <button
            type="button"
            aria-label="Reset and refresh"
            title="Reset & Refresh"
            disabled={isRefreshing}
            onClick={() => void handleReset()}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border-hairline bg-card text-on-surface transition-colors hover:border-outline hover:bg-surface-low disabled:opacity-50 cursor-pointer"
          >
            <RotateCcw
              className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      <div className="divide-y divide-border-hairline md:hidden">
        {visibleRows.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-on-surface-variant">
            <p>No matching audit logs found.</p>
            {activeQuery.trim() ? (
              <button
                type="button"
                onClick={() => handleSearchInput("")}
                className="mt-2 inline-flex min-h-[32px] items-center justify-center rounded-md border border-border-hairline bg-card px-3 py-1 text-xs font-semibold text-on-surface hover:bg-surface-low cursor-pointer"
              >
                Clear search
              </button>
            ) : null}
          </div>
        ) : (
          visibleRows.map((log) => (
            <div key={log.id} className="space-y-1.5 p-4">
              <div className="flex items-center justify-between gap-2">
                <span
                  title={log.action}
                  className="truncate font-mono text-xs font-semibold text-primary"
                >
                  {truncateWithEllipsis(log.action, MAX_AUDIT_ACTION_LENGTH)}
                </span>
                <span className="shrink-0 font-mono text-[11px] text-outline">
                  {formatDateShort(log.createdAt)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span
                  title={log.actorName}
                  className="truncate font-medium text-on-surface"
                >
                  {truncateWithEllipsis(log.actorName, MAX_ACTOR_NAME_LENGTH)}
                </span>
                {!viewAllHref ? (
                  <span
                    title={log.entityType}
                    className="shrink-0 text-on-surface-variant"
                  >
                    {truncateWithEllipsis(
                      log.entityType,
                      MAX_ENTITY_TYPE_LENGTH,
                    )}
                  </span>
                ) : null}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-border-hairline bg-surface-low text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
              <th className="px-4 py-2.5">Timestamp</th>
              <th className="px-4 py-2.5">Actor</th>
              <th className="px-4 py-2.5">Action</th>
              <th className="px-4 py-2.5">Entity</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-8 text-center text-xs text-on-surface-variant"
                >
                  <p>No matching audit logs found.</p>
                  {activeQuery.trim() ? (
                    <button
                      type="button"
                      onClick={() => handleSearchInput("")}
                      className="mt-2 inline-flex min-h-[32px] items-center justify-center rounded-md border border-border-hairline bg-card px-3 py-1 text-xs font-semibold text-on-surface hover:bg-surface-low cursor-pointer"
                    >
                      Clear search
                    </button>
                  ) : null}
                </td>
              </tr>
            ) : (
              visibleRows.map((log) => (
                <tr
                  key={log.id}
                  className="border-b border-border-hairline text-xs"
                >
                  <td className="px-4 py-2.5 font-mono text-[11px] text-outline">
                    {formatDateShort(log.createdAt)}
                  </td>
                  <td
                    title={log.actorName}
                    className="max-w-[200px] truncate px-4 py-2.5 font-medium text-on-surface"
                  >
                    {truncateWithEllipsis(log.actorName, MAX_ACTOR_NAME_LENGTH)}
                  </td>
                  <td
                    title={log.action}
                    className="max-w-[260px] truncate px-4 py-2.5 font-mono text-[11px] text-primary"
                  >
                    {truncateWithEllipsis(log.action, MAX_AUDIT_ACTION_LENGTH)}
                  </td>
                  <td
                    title={log.entityType}
                    className="max-w-[160px] truncate px-4 py-2.5 text-on-surface-variant"
                  >
                    {truncateWithEllipsis(
                      log.entityType,
                      MAX_ENTITY_TYPE_LENGTH,
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
