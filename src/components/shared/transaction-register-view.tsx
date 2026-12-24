"use client";

import { ROLE_ROUTES } from "@/constants";
import {
  clearAuthSession,
  getStoredRefreshToken,
  getStoredToken,
  getStoredUser,
} from "@/services/api/client";
import { prudentService } from "@/services/api/prudent.service";
import type {
  AuthUser,
  TransactionRegisterViewProps,
  TransactionSummary,
} from "@/types";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { PortalHeader } from "./portal-header";
import { TransactionsTable } from "./transactions-table";

const REGISTER_PAGE_SIZE = 50;

export function TransactionRegisterView({
  expectedRole,
  title,
  subtitle,
  backHref,
  showInvestor = true,
  showInvestee = true,
}: TransactionRegisterViewProps) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [transactions, setTransactions] = useState<TransactionSummary[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    isError: boolean;
  } | null>(null);

  const showToast = useCallback((message: string, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const fetchRegisterPage = useCallback(
    async (targetPage: number, query: string) => {
      const data = await prudentService.getTransactions({
        page: targetPage,
        limit: REGISTER_PAGE_SIZE,
        search: query,
      });
      setTransactions(data.transactions);
      setTotalCount(data.totalCount ?? data.transactions.length);
    },
    [],
  );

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

    fetchRegisterPage(1, "")
      .catch(() => {
        clearAuthSession();
        router.replace("/login");
      })
      .finally(() => setIsLoading(false));
  }, [expectedRole, fetchRegisterPage, router]);

  useEffect(() => {
    if (!user) return;
    void fetchRegisterPage(page, searchQuery).catch((err: unknown) =>
      showToast(
        err instanceof Error ? err.message : "Failed to load register",
        true,
      ),
    );
  }, [fetchRegisterPage, page, searchQuery, showToast, user]);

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
    router.replace("/login");
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / REGISTER_PAGE_SIZE));

  if (isLoading || !user) {
    return (
      <div className="mx-auto max-w-[1320px] space-y-4 p-6">
        <div className="h-12 w-64 rounded-md bg-surface-high" />
        <div className="h-64 rounded-xl border border-border-hairline bg-card" />
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-surface">
      <PortalHeader
        user={user}
        title={title}
        subtitle={subtitle}
        onLogout={handleLogout}
      />

      {toast ? (
        <output className="mx-auto mt-4 block w-full max-w-[1320px] px-6 sm:px-10 lg:px-12">
          <div
            className={`rounded-md border px-4 py-2.5 text-xs font-semibold ${
              toast.isError
                ? "border-status-coral-border bg-status-coral-bg text-status-coral-text"
                : "border-status-mint-border bg-status-mint-bg text-status-mint-text"
            }`}
          >
            {toast.message}
          </div>
        </output>
      ) : null}

      <main className="mx-auto w-full max-w-[1320px] space-y-6 px-6 py-6 sm:px-10 lg:px-12">
        <div className="flex items-center justify-between">
          <Link
            href={backHref}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-border-hairline bg-card px-3.5 py-2 text-xs font-semibold text-on-surface hover:border-outline hover:bg-surface-low"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Dashboard</span>
          </Link>
        </div>

        <TransactionsTable
          transactions={transactions}
          totalCount={totalCount}
          detailBaseHref={`${ROLE_ROUTES[expectedRole]}/transactions`}
          showInvestor={showInvestor}
          showInvestee={showInvestee}
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            setPage(1);
          }}
          onExportExcel={handleExportExcel}
          isExporting={isExporting}
        />

        <div className="flex items-center justify-between rounded-xl border border-border-hairline bg-card px-4 py-3 text-xs shadow-card">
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
      </main>
    </div>
  );
}
