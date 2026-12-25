"use client";

import { QUERY_KEYS, ROLE_ROUTES } from "@/constants";
import {
  clearAuthSession,
  getStoredRefreshToken,
  getStoredToken,
  getStoredUser,
} from "@/services/api/client";
import { prudentService } from "@/services/api/prudent.service";
import type { AuthUser, TransactionRegisterViewProps } from "@/types";
import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { PortalLoadingState } from "./portal-loading-state";
import { PortalShell } from "./portal-shell";
import { TransactionsTable } from "./transactions-table";

const REGISTER_PAGE_SIZE = 50;
const SEARCH_DEBOUNCE_MS = 250;

export function TransactionRegisterView({
  expectedRole,
  title,
  showInvestor = true,
  showInvestee = true,
  showProcurement = false,
  showReference = false,
}: TransactionRegisterViewProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isExporting, setIsExporting] = useState(false);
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
  }, [expectedRole, router]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const registerQuery = useQuery({
    queryKey: [
      QUERY_KEYS.REGISTER_TRANSACTIONS,
      expectedRole,
      page,
      debouncedSearch,
    ],
    queryFn: () =>
      prudentService.getTransactions({
        page,
        limit: REGISTER_PAGE_SIZE,
        search: debouncedSearch,
      }),
    enabled: Boolean(user),
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    if (!registerQuery.isError) return;
    const err = registerQuery.error;
    showToast(
      err instanceof Error ? err.message : "Failed to load register",
      true,
    );
  }, [registerQuery.error, registerQuery.isError, showToast]);

  const transactions = registerQuery.data?.transactions ?? [];
  const totalCount = registerQuery.data?.totalCount ?? transactions.length;

  const handleExportExcel = async (search: string) => {
    setIsExporting(true);
    try {
      await prudentService.exportTransactionsExcel(search);
      showToast("Transaction register exported (.xlsx)");
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Failed to export Excel",
        true,
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleLogout = () => {
    const refreshToken = getStoredRefreshToken();
    void prudentService.logout(refreshToken).catch(() => {});
    clearAuthSession();
    queryClient.clear();
    router.replace("/login");
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / REGISTER_PAGE_SIZE));

  if (!user || registerQuery.isPending) {
    return (
      <PortalLoadingState
        variant="register"
        label="Loading transaction register..."
      />
    );
  }

  return (
    <PortalShell
      user={user}
      title={title}
      onLogout={handleLogout}
      toast={toast}
    >
      <TransactionsTable
        transactions={transactions}
        totalCount={totalCount}
        detailBaseHref={`${ROLE_ROUTES[expectedRole]}/transactions`}
        showInvestor={showInvestor}
        showInvestee={showInvestee}
        showProcurement={showProcurement}
        showReference={showReference}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          setPage(1);
        }}
        onExportExcel={handleExportExcel}
        isExporting={isExporting}
        onRefresh={async () => {
          setPage(1);
          await queryClient.invalidateQueries({
            queryKey: [QUERY_KEYS.REGISTER_TRANSACTIONS, expectedRole],
          });
        }}
      />

      <div className="flex flex-col gap-2 rounded-xl border border-border-hairline bg-card px-4 py-3 text-xs shadow-card sm:flex-row sm:items-center sm:justify-between">
        <span className="text-on-surface-variant">
          Page {page} of {totalPages} ({totalCount} total records,{" "}
          {REGISTER_PAGE_SIZE} per page)
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-border-hairline bg-card px-3 py-1.5 font-semibold text-on-surface hover:bg-surface-low disabled:opacity-50 cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Previous</span>
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-border-hairline bg-card px-3 py-1.5 font-semibold text-on-surface hover:bg-surface-low disabled:opacity-50 cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </PortalShell>
  );
}
