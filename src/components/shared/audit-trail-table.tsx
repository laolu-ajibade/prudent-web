"use client";

import type { AuditTrailTableProps } from "@/types";
import { formatDateShort } from "@/utils/currency";
import { ArrowRight, Download, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

export function AuditTrailTable({
  logs,
  totalCount,
  maxVisibleRows,
  viewAllHref,
  onExportExcel,
  isExporting = false,
  searchQuery,
  onSearchChange,
}: AuditTrailTableProps) {
  const [internalQuery, setInternalQuery] = useState("");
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

  const visibleRows = useMemo(() => {
    if (!maxVisibleRows) return filtered;
    return filtered.slice(0, maxVisibleRows);
  }, [filtered, maxVisibleRows]);

  const effectiveTotal = totalCount ?? filtered.length;

  return (
    <section className="overflow-hidden rounded-xl border border-border-hairline bg-card shadow-card">
      <div className="flex flex-col gap-3 border-b border-border-hairline px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between gap-3 sm:justify-start">
          <h2 className="text-sm font-bold text-on-surface">Recent Activity</h2>
          {viewAllHref ? (
            <Link
              href={viewAllHref}
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-secondary hover:underline"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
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
              className="min-h-[40px] w-full rounded-md border border-border-hairline bg-surface-low py-2 pr-3 pl-8 text-xs text-on-surface sm:min-h-[36px] sm:py-1.5"
            />
          </div>

          {onExportExcel ? (
            <button
              type="button"
              aria-label={
                isExporting ? "Exporting audit trail" : "Export audit trail"
              }
              title="Export"
              disabled={isExporting || effectiveTotal === 0}
              onClick={() => onExportExcel(activeQuery)}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center gap-1.5 rounded-md border border-border-hairline bg-card text-xs font-semibold text-on-surface transition-colors hover:border-outline hover:bg-surface-low disabled:opacity-50 cursor-pointer sm:h-9 sm:w-auto sm:px-3"
            >
              <Download
                className="h-4 w-4 sm:h-3.5 sm:w-3.5"
                aria-hidden="true"
              />
              <span className="hidden sm:inline">
                {isExporting ? "Exporting..." : "Export"}
              </span>
            </button>
          ) : null}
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
                <span className="truncate font-mono text-xs font-semibold text-primary">
                  {log.action}
                </span>
                <span className="shrink-0 font-mono text-[11px] text-outline">
                  {formatDateShort(log.createdAt)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-medium text-on-surface">
                  {log.actorName}
                </span>
                {!viewAllHref ? (
                  <span className="shrink-0 text-on-surface-variant">
                    {log.entityType}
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
                  <td className="px-4 py-2.5 font-medium text-on-surface">
                    {log.actorName}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-primary">
                    {log.action}
                  </td>
                  <td className="px-4 py-2.5 text-on-surface-variant">
                    {log.entityType}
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
