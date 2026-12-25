"use client";

import type { TransactionsTableProps } from "@/types";
import { formatCurrency } from "@/utils/currency";
import { truncateWithEllipsis } from "@/utils/text";
import {
  ArrowRight,
  ArrowUpDown,
  Eye,
  Printer,
  RotateCcw,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { StatusBadge } from "./status-badge";

const MAX_INVESTEE_NAME_LENGTH = 24;
const MAX_INVESTOR_NAME_LENGTH = 22;
const MAX_COMMODITY_LENGTH = 18;

export function TransactionsTable({
  transactions,
  selectedId,
  onSelect,
  detailBaseHref,
  showInvestor = true,
  showInvestee = true,
  showProcurement = false,
  showReference = false,
  totalCount,
  maxVisibleRows,
  viewAllHref,
  onExportExcel,
  isExporting = false,
  searchQuery,
  onSearchChange,
  onRefresh,
}: TransactionsTableProps) {
  const router = useRouter();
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

  const handleSelectRow = (id: string) => {
    if (onSelect) {
      onSelect(id);
      return;
    }
    if (detailBaseHref) {
      router.push(`${detailBaseHref}/${id}`);
    }
  };

  const filtered = useMemo(() => {
    if (onSearchChange) return transactions;
    const q = activeQuery.trim().toLowerCase();
    if (!q) return transactions;
    return transactions.filter(
      (t) =>
        t.reference.toLowerCase().includes(q) ||
        t.commodity.toLowerCase().includes(q) ||
        t.investee.businessName.toLowerCase().includes(q) ||
        t.investor.name.toLowerCase().includes(q),
    );
  }, [activeQuery, onSearchChange, transactions]);

  const sorted = useMemo(() => {
    return sortOrder === "desc" ? filtered : [...filtered].reverse();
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
  const showViewAll = Boolean(viewAllHref);

  return (
    <div className="overflow-hidden rounded-lg border border-border-hairline bg-card shadow-card">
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
            <label htmlFor="txn-search" className="sr-only">
              Search transactions
            </label>
            <input
              id="txn-search"
              type="search"
              value={activeQuery}
              onChange={(e) => handleSearchInput(e.target.value)}
              placeholder="Search reference, commodity..."
              className="h-9 w-full rounded-md border border-border-hairline bg-surface-low py-1.5 pr-3 pl-8 text-xs text-on-surface"
            />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {showViewAll && viewAllHref ? (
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
                isExporting ? "Exporting transactions" : "Export transactions"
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
            <p>No matching transactions found.</p>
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
          visibleRows.map((txn) => {
            const isSelected = txn.id === selectedId;
            return (
              <div
                key={txn.id}
                className={`p-4 transition-colors ${
                  isSelected
                    ? "border-l-2 border-l-primary bg-secondary-container/40"
                    : "hover:bg-surface-low/50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectRow(txn.id)}
                    className="font-mono text-xs font-semibold text-primary text-left cursor-pointer"
                  >
                    {txn.reference}
                  </button>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={txn.status} variant="inline" />
                    {detailBaseHref ? (
                      <Link
                        href={`${detailBaseHref}/${txn.id}`}
                        aria-label={`View ${txn.reference}`}
                        title={`View ${txn.reference}`}
                        className="inline-flex h-8 w-8 items-center justify-center text-on-surface-variant transition-colors hover:text-on-surface"
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    ) : null}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectRow(txn.id)}
                  className="mt-2 block w-full text-left cursor-pointer"
                >
                  <div className="space-y-0.5">
                    {showInvestee ? (
                      <p
                        title={txn.investee.businessName}
                        className="truncate text-sm font-semibold text-on-surface"
                      >
                        {truncateWithEllipsis(
                          txn.investee.businessName,
                          MAX_INVESTEE_NAME_LENGTH,
                        )}
                      </p>
                    ) : null}
                    <p
                      title={txn.commodity}
                      className="text-xs text-on-surface-variant"
                    >
                      {truncateWithEllipsis(
                        txn.commodity,
                        MAX_COMMODITY_LENGTH,
                      )}{" "}
                      · {txn.verifiedProcurementMt}/{txn.expectedProcurementMt}{" "}
                      MT
                    </p>
                    {showInvestor ? (
                      <p
                        title={txn.investor.name}
                        className="truncate text-xs text-outline"
                      >
                        {truncateWithEllipsis(
                          txn.investor.name,
                          MAX_INVESTOR_NAME_LENGTH,
                        )}
                      </p>
                    ) : null}
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-surface-low p-2.5">
                    <div>
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">
                        Deployed
                      </span>
                      <span className="mt-0.5 block font-sans text-xs font-bold tracking-tight text-on-surface tabular-nums">
                        {formatCurrency(txn.capitalDeployedNgn)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">
                        Repaid
                      </span>
                      <span className="mt-0.5 block font-sans text-xs font-bold tracking-tight text-status-mint-text tabular-nums">
                        {formatCurrency(txn.totalRepaidNgn)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">
                        Outstanding
                      </span>
                      <span className="mt-0.5 block font-sans text-xs font-bold tracking-tight text-on-surface tabular-nums">
                        {formatCurrency(txn.outstandingPrincipalNgn)}
                      </span>
                    </div>
                  </div>
                </button>
              </div>
            );
          })
        )}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-border-hairline bg-surface-low text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
              {showReference ? <th className="px-4 py-3">Reference</th> : null}
              {showInvestee ? <th className="px-4 py-3">Investee</th> : null}
              {showInvestor ? <th className="px-4 py-3">Investor</th> : null}
              <th className="px-4 py-3">Commodity</th>
              <th className="px-4 py-3 text-right">Deployed</th>
              <th className="px-4 py-3 text-right">Repaid</th>
              <th className="px-4 py-3 text-right">Outstanding</th>
              {showProcurement ? (
                <th className="px-4 py-3 text-right">Procurement</th>
              ) : null}
              <th className="px-4 py-3">Status</th>
              {detailBaseHref ? (
                <th className="px-4 py-3 text-right">View</th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={detailBaseHref ? 10 : 9}
                  className="px-4 py-8 text-center text-xs text-on-surface-variant"
                >
                  <p>No matching transactions found.</p>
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
              visibleRows.map((txn) => {
                const isSelected = txn.id === selectedId;
                return (
                  <tr
                    key={txn.id}
                    tabIndex={0}
                    onClick={() => handleSelectRow(txn.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleSelectRow(txn.id);
                      }
                    }}
                    className={`border-b border-border-hairline transition-colors cursor-pointer ${
                      isSelected
                        ? "border-l-2 border-l-primary bg-secondary-container/40"
                        : "hover:bg-surface-low/50"
                    }`}
                  >
                    {showReference ? (
                      <td
                        title={txn.reference}
                        className="max-w-[140px] truncate whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-primary"
                      >
                        {txn.reference}
                      </td>
                    ) : null}
                    {showInvestee ? (
                      <td
                        title={txn.investee.businessName}
                        className="max-w-[170px] truncate px-4 py-3 text-xs font-semibold text-on-surface"
                      >
                        {truncateWithEllipsis(
                          txn.investee.businessName,
                          MAX_INVESTEE_NAME_LENGTH,
                        )}
                      </td>
                    ) : null}
                    {showInvestor ? (
                      <td
                        title={txn.investor.name}
                        className="max-w-[145px] truncate px-4 py-3 text-xs text-on-surface-variant"
                      >
                        {truncateWithEllipsis(
                          txn.investor.name,
                          MAX_INVESTOR_NAME_LENGTH,
                        )}
                      </td>
                    ) : null}
                    <td
                      title={txn.commodity}
                      className="max-w-[120px] truncate whitespace-nowrap px-4 py-3 text-xs font-medium text-on-surface"
                    >
                      {truncateWithEllipsis(
                        txn.commodity,
                        MAX_COMMODITY_LENGTH,
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-sans text-xs font-bold text-on-surface tabular-nums">
                      {formatCurrency(txn.capitalDeployedNgn)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-sans text-xs font-bold text-status-mint-text tabular-nums">
                      {formatCurrency(txn.totalRepaidNgn)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-sans text-xs font-bold text-on-surface tabular-nums">
                      {formatCurrency(txn.outstandingPrincipalNgn)}
                    </td>
                    {showProcurement ? (
                      <td className="whitespace-nowrap px-4 py-3 text-right font-sans text-xs tabular-nums text-on-surface-variant">
                        {txn.verifiedProcurementMt}/{txn.expectedProcurementMt}{" "}
                        MT
                      </td>
                    ) : null}
                    <td className="whitespace-nowrap px-4 py-3">
                      <StatusBadge status={txn.status} variant="inline" />
                    </td>
                    {detailBaseHref ? (
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`${detailBaseHref}/${txn.id}`}
                          aria-label={`View ${txn.reference}`}
                          title={`View ${txn.reference}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex h-8 w-8 items-center justify-center text-on-surface-variant transition-colors hover:text-on-surface"
                        >
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </td>
                    ) : null}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
