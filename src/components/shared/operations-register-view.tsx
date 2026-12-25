"use client";

import { QUERY_KEYS, ROLE_ROUTES } from "@/constants";
import {
  clearAuthSession,
  getStoredRefreshToken,
  getStoredToken,
  getStoredUser,
} from "@/services/api/client";
import { prudentService } from "@/services/api/prudent.service";
import type {
  AuthUser,
  EvidenceFileItem,
  OperationRegisterItem,
  OperationType,
  OperationsRegisterViewProps,
} from "@/types";
import { formatCurrency, formatDateShort } from "@/utils/currency";
import { truncateWithEllipsis } from "@/utils/text";
import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Plus,
  RotateCcw,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { OperationDetailModal } from "./operation-detail-modal";
import { PortalLoadingState } from "./portal-loading-state";
import { PortalShell } from "./portal-shell";
import { StatusBadge } from "./status-badge";

const OPERATIONS_PAGE_SIZE = 15;
const SEARCH_DEBOUNCE_MS = 250;
const MAX_OPERATION_TITLE_LENGTH = 44;
const MAX_OPERATION_SUMMARY_LENGTH = 16;
const MAX_OPERATION_SUBTITLE_LENGTH = 26;

const TYPE_LABELS: Record<OperationType, string> = {
  REPORT: "Report",
  REPAYMENT: "Repayment",
  MILESTONE: "Milestone",
  RISK_ALERT: "Risk Alert",
  RECOMMENDATION: "Mitigation",
};

export function OperationsRegisterView({
  expectedRole,
}: OperationsRegisterViewProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [transactionFilter, setTransactionFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState<OperationType | "">("");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewingItem, setViewingItem] = useState<OperationRegisterItem | null>(
    null,
  );
  const [toast, setToast] = useState<{
    message: string;
    isError: boolean;
  } | null>(null);

  const showToast = useCallback((message: string, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    const storedUser = getStoredUser();
    if (!token || !storedUser) {
      router.replace("/login");
      return;
    }
    if (storedUser.role !== expectedRole) {
      router.replace(ROLE_ROUTES[storedUser.role]);
      return;
    }
    setUser(storedUser);
    if (typeof window !== "undefined") {
      const txnParam = new URLSearchParams(window.location.search).get("txn");
      if (txnParam) {
        setTransactionFilter(txnParam);
      }
    }
  }, [expectedRole, router]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const portfolioQuery = useQuery({
    queryKey: [QUERY_KEYS.PORTFOLIO],
    queryFn: () => prudentService.getTransactions({ page: 1, limit: 100 }),
    enabled: Boolean(user),
    staleTime: 30_000,
  });

  const transactions = portfolioQuery.data?.transactions ?? [];

  const operationsQuery = useQuery({
    queryKey: [
      QUERY_KEYS.OPERATIONS_REGISTER,
      expectedRole,
      page,
      transactionFilter,
      typeFilter,
      debouncedSearch,
      sortOrder,
    ],
    queryFn: () =>
      prudentService.getOperations({
        page,
        limit: OPERATIONS_PAGE_SIZE,
        transactionId: transactionFilter || undefined,
        type: typeFilter || undefined,
        search: debouncedSearch || undefined,
        sort: sortOrder,
      }),
    enabled: Boolean(user),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  useEffect(() => {
    if (operationsQuery.error) {
      showToast(
        operationsQuery.error instanceof Error
          ? operationsQuery.error.message
          : "Unable to load operations register",
        true,
      );
    }
  }, [operationsQuery.error, showToast]);

  const handleRefreshAll = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.OPERATIONS_REGISTER],
        }),
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.PORTFOLIO] }),
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.TRANSACTION_DETAIL],
        }),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleResetFilters = async () => {
    setSearchQuery("");
    setDebouncedSearch("");
    setTransactionFilter("");
    setTypeFilter("");
    setSortOrder("desc");
    setPage(1);
    await handleRefreshAll();
  };

  const handleDownloadEvidence = async (evidence: EvidenceFileItem) => {
    try {
      const res = await prudentService.getEvidenceDownloadUrl(evidence.id);
      window.open(res.downloadUrl, "_blank", "noopener,noreferrer");
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Unable to download evidence",
        true,
      );
    }
  };

  const handleUpdateDraftReport = async (
    reportId: string,
    payload: {
      title: string;
      observations: string;
      verifiedVolumeMt: number;
    },
  ) => {
    try {
      await prudentService.updateDraftReport(reportId, payload);
      setViewingItem((current) =>
        current && current.id === reportId
          ? {
              ...current,
              title: payload.title,
              summary: payload.observations,
              verifiedVolumeMt: payload.verifiedVolumeMt,
            }
          : current,
      );
      await handleRefreshAll();
      showToast("Draft report updated");
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Unable to update draft report",
        true,
      );
      throw err;
    }
  };

  const handleDeleteDraftReport = async (reportId: string) => {
    try {
      await prudentService.deleteDraftReport(reportId);
      setViewingItem(null);
      await handleRefreshAll();
      showToast("Draft report deleted");
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Unable to delete draft report",
        true,
      );
      throw err;
    }
  };

  const handleDeleteDraftEvidence = async (
    reportId: string,
    evidenceId: string,
    fileName: string,
  ) => {
    try {
      await prudentService.deleteEvidence(reportId, evidenceId);
      setViewingItem((current) =>
        current && current.id === reportId
          ? {
              ...current,
              evidenceFiles: (current.evidenceFiles ?? []).filter(
                (file) => file.id !== evidenceId,
              ),
            }
          : current,
      );
      await handleRefreshAll();
      showToast(`Deleted ${fileName}`);
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Unable to delete evidence file",
        true,
      );
      throw err;
    }
  };

  const handleLogout = async () => {
    const refreshToken = getStoredRefreshToken();
    if (refreshToken) {
      try {
        await prudentService.logout(refreshToken);
      } catch {
        // Proceed with local sign-out regardless
      }
    }
    clearAuthSession();
    queryClient.clear();
    router.replace("/login");
  };

  if (!user || (operationsQuery.isLoading && !operationsQuery.data)) {
    return (
      <PortalLoadingState
        variant="register"
        label="Loading operations register..."
      />
    );
  }

  const items = operationsQuery.data?.items ?? [];
  const totalCount = operationsQuery.data?.totalCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / OPERATIONS_PAGE_SIZE));
  const detailBaseHref = `${ROLE_ROUTES[user.role]}/transactions`;

  return (
    <PortalShell
      user={user}
      title="Operations"
      onLogout={handleLogout}
      toast={toast}
    >
      {user.role === "PRUDENT_ADMIN" ? (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Link
            href={
              transactionFilter
                ? `/prudent/operations/new?txn=${transactionFilter}`
                : "/prudent/operations/new"
            }
            className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-md bg-primary px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>New Operation</span>
          </Link>
        </div>
      ) : null}

      <section className="overflow-hidden rounded-lg border border-border-hairline bg-card shadow-card">
        <div className="flex flex-col gap-2.5 border-b border-border-hairline px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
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
              onClick={() => {
                setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
                setPage(1);
              }}
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer ${
                sortOrder === "asc"
                  ? "border-primary bg-primary text-white"
                  : "border-border-hairline bg-card text-on-surface hover:border-outline hover:bg-surface-low"
              }`}
            >
              <ArrowUpDown className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="relative min-w-0 flex-1 basis-[180px] sm:max-w-xs">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-outline"
                aria-hidden="true"
              />
              <label htmlFor="ops-register-search" className="sr-only">
                Search operations
              </label>
              <input
                id="ops-register-search"
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search operation, transaction, commodity..."
                className="h-9 w-full rounded-md border border-border-hairline bg-surface-low py-1.5 pr-3 pl-8 text-xs text-on-surface"
              />
            </div>

            <select
              aria-label="Filter by transaction"
              value={transactionFilter}
              onChange={(e) => {
                setTransactionFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 w-full min-w-0 max-w-full rounded-md border border-border-hairline bg-surface-low py-1.5 pl-3 pr-8 text-xs text-on-surface sm:w-auto sm:max-w-[240px]"
            >
              <option value="">All Transactions</option>
              {transactions.map((txn) => (
                <option key={txn.id} value={txn.id}>
                  {txn.reference} — {txn.investee.businessName}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by operation type"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as OperationType | "");
                setPage(1);
              }}
              className="h-9 w-full min-w-0 max-w-full rounded-md border border-border-hairline bg-surface-low py-1.5 pl-3 pr-8 text-xs text-on-surface sm:w-auto"
            >
              <option value="">All Types</option>
              <option value="REPORT">Reports</option>
              <option value="REPAYMENT">Repayments</option>
              <option value="MILESTONE">Milestones</option>
              <option value="RISK_ALERT">Risk Alerts</option>
              <option value="RECOMMENDATION">Mitigations</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => void handleResetFilters()}
            disabled={isRefreshing}
            title="Reset filters & refresh"
            aria-label="Reset filters and refresh operations"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center self-end rounded-md border border-border-hairline bg-card text-on-surface transition-colors hover:border-outline hover:bg-surface-low disabled:opacity-50 lg:self-auto cursor-pointer"
          >
            <RotateCcw
              className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
          </button>
        </div>

        {items.length === 0 ? (
          <p className="px-5 py-10 text-center text-xs text-on-surface-variant">
            No operations recorded for the current filter.
          </p>
        ) : (
          <>
            <div className="divide-y divide-border-hairline md:hidden">
              {items.map((item) => {
                const summaryText =
                  item.type === "REPAYMENT" && item.amountNgn !== undefined
                    ? `${formatCurrency(item.amountNgn)} — ${item.summary}`
                    : item.summary;

                return (
                  <div key={`mobile-${item.type}-${item.id}`} className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <Link
                            href={`${detailBaseHref}/${item.transactionId}`}
                            className="font-mono text-xs font-semibold text-primary hover:underline"
                          >
                            {item.transactionReference}
                          </Link>
                          <span className="font-mono text-[11px] text-on-surface-variant">
                            {formatDateShort(item.occurredAt)}
                          </span>
                        </div>
                        <p
                          title={`${item.investeeName} · ${item.commodity}`}
                          className="mt-0.5 truncate text-[11px] text-on-surface-variant"
                        >
                          {truncateWithEllipsis(
                            `${item.investeeName} · ${item.commodity}`,
                            MAX_OPERATION_SUBTITLE_LENGTH,
                          )}{" "}
                          · {TYPE_LABELS[item.type]}
                        </p>
                      </div>
                      <div className="shrink-0">
                        <StatusBadge
                          status={item.severity ?? item.status}
                          variant="inline"
                        />
                      </div>
                    </div>

                    <p
                      title={item.title}
                      className="mt-2 text-xs font-semibold text-on-surface"
                    >
                      {truncateWithEllipsis(
                        item.title,
                        MAX_OPERATION_TITLE_LENGTH,
                      )}
                    </p>
                    <p
                      title={summaryText}
                      className="mt-0.5 text-[11px] text-on-surface-variant"
                    >
                      {truncateWithEllipsis(
                        summaryText,
                        MAX_OPERATION_SUMMARY_LENGTH,
                      )}
                    </p>

                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setViewingItem(item)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-border-hairline bg-card px-3 py-1.5 text-xs font-semibold text-on-surface transition-colors hover:border-outline hover:bg-surface-low cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full table-fixed border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border-hairline bg-surface-low text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                    <th className="w-[96px] px-3 py-3 lg:px-4 whitespace-nowrap">
                      Date
                    </th>
                    <th className="w-[150px] px-3 py-3 lg:w-[175px] lg:px-4 xl:w-[210px] whitespace-nowrap">
                      Transaction
                    </th>
                    <th className="w-[84px] px-3 py-3 lg:px-4 whitespace-nowrap">
                      Type
                    </th>
                    <th className="px-3 py-3 lg:px-4">Operation</th>
                    <th className="w-[146px] px-3 py-3 lg:px-4 whitespace-nowrap">
                      Status
                    </th>
                    <th className="w-[82px] px-3 py-3 text-right lg:px-4 whitespace-nowrap">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-hairline">
                  {items.map((item) => (
                    <tr
                      key={`${item.type}-${item.id}`}
                      className="transition-colors hover:bg-surface-low/60"
                    >
                      <td className="px-3 py-3 font-mono text-[11px] text-on-surface-variant lg:px-4 whitespace-nowrap">
                        {formatDateShort(item.occurredAt)}
                      </td>
                      <td className="px-3 py-3 lg:px-4">
                        <Link
                          href={`${detailBaseHref}/${item.transactionId}`}
                          className="block truncate font-mono font-semibold text-primary hover:underline"
                        >
                          {item.transactionReference}
                        </Link>
                        <p
                          title={`${item.investeeName} · ${item.commodity}`}
                          className="truncate text-[11px] text-on-surface-variant"
                        >
                          {truncateWithEllipsis(
                            `${item.investeeName} · ${item.commodity}`,
                            MAX_OPERATION_SUBTITLE_LENGTH,
                          )}
                        </p>
                      </td>
                      <td className="px-3 py-3 lg:px-4 whitespace-nowrap">
                        <span className="font-medium text-on-surface">
                          {TYPE_LABELS[item.type]}
                        </span>
                      </td>
                      <td className="px-3 py-3 lg:px-4">
                        <p
                          title={item.title}
                          className="truncate font-semibold text-on-surface"
                        >
                          {truncateWithEllipsis(
                            item.title,
                            MAX_OPERATION_TITLE_LENGTH,
                          )}
                        </p>
                        <p
                          title={
                            item.type === "REPAYMENT" &&
                            item.amountNgn !== undefined
                              ? `${formatCurrency(item.amountNgn)} — ${item.summary}`
                              : item.summary
                          }
                          className="truncate text-[11px] text-on-surface-variant"
                        >
                          {truncateWithEllipsis(
                            item.type === "REPAYMENT" &&
                              item.amountNgn !== undefined
                              ? `${formatCurrency(item.amountNgn)} — ${item.summary}`
                              : item.summary,
                            MAX_OPERATION_SUMMARY_LENGTH,
                          )}
                        </p>
                      </td>
                      <td className="px-3 py-3 lg:px-4 whitespace-nowrap">
                        <StatusBadge
                          status={item.severity ?? item.status}
                          variant="inline"
                        />
                      </td>
                      <td className="px-3 py-3 text-right lg:px-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setViewingItem(item)}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-border-hairline bg-card px-2.5 py-1 text-xs font-semibold text-on-surface transition-colors hover:border-outline hover:bg-surface-low cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>View</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {totalCount > 0 ? (
          <div className="flex flex-col gap-2 border-t border-border-hairline bg-surface-low/60 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between">
            <span className="text-on-surface-variant">
              Showing {(page - 1) * OPERATIONS_PAGE_SIZE + 1}–
              {Math.min(page * OPERATIONS_PAGE_SIZE, totalCount)} of{" "}
              {totalCount}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-border-hairline bg-card px-2.5 py-1 text-xs font-medium text-on-surface hover:bg-surface-low disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <span className="px-1 font-mono text-[11px] text-on-surface-variant">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-border-hairline bg-card px-2.5 py-1 text-xs font-medium text-on-surface hover:bg-surface-low disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}
      </section>

      <OperationDetailModal
        item={viewingItem}
        detailBaseHref={detailBaseHref}
        onClose={() => setViewingItem(null)}
        onDownloadEvidence={handleDownloadEvidence}
        onUpdateDraftReport={
          expectedRole === "PRUDENT_ADMIN" ? handleUpdateDraftReport : undefined
        }
        onDeleteDraftReport={
          expectedRole === "PRUDENT_ADMIN" ? handleDeleteDraftReport : undefined
        }
        onDeleteDraftEvidence={
          expectedRole === "PRUDENT_ADMIN"
            ? handleDeleteDraftEvidence
            : undefined
        }
      />
    </PortalShell>
  );
}
