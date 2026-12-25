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
  PortfolioMetrics,
  UserRole,
} from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

const EMPTY_METRICS: PortfolioMetrics = {
  totalDeployedNgn: 0,
  totalRepaidNgn: 0,
  totalOutstandingExposureNgn: 0,
  activeTransactionsCount: 0,
  openAlertsCount: 0,
};

export function usePortalSession(expectedRole: UserRole) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    isError: boolean;
  } | null>(null);

  const showToast = useCallback((message: string, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => setToast(null), 4000);
  }, []);

  // Verify local session and role ownership before enabling portal queries.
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

  const portfolioQuery = useQuery({
    queryKey: [QUERY_KEYS.PORTFOLIO, expectedRole, user?.id],
    queryFn: () => prudentService.getTransactions(),
    enabled: Boolean(user),
  });

  const transactions = portfolioQuery.data?.transactions ?? [];
  const totalCount = portfolioQuery.data?.totalCount ?? transactions.length;
  const metrics = portfolioQuery.data?.metrics ?? EMPTY_METRICS;

  // Keep a valid default transaction selected whenever the portfolio list updates.
  useEffect(() => {
    if (!portfolioQuery.data) return;
    setSelectedId((prev) => {
      if (prev && portfolioQuery.data.transactions.some((t) => t.id === prev)) {
        return prev;
      }
      return portfolioQuery.data.transactions[0]?.id ?? null;
    });
  }, [portfolioQuery.data]);

  // Redirect to login if the initial portfolio fetch fails (e.g. revoked/expired session).
  useEffect(() => {
    if (!portfolioQuery.isError) return;
    const err = portfolioQuery.error;
    showToast(err instanceof Error ? err.message : "Session expired", true);
    clearAuthSession();
    queryClient.clear();
    router.replace("/login");
  }, [
    portfolioQuery.error,
    portfolioQuery.isError,
    queryClient,
    router,
    showToast,
  ]);

  const detailQuery = useQuery({
    queryKey: [QUERY_KEYS.TRANSACTION_DETAIL, expectedRole, selectedId],
    queryFn: () => prudentService.getTransactionDetail(selectedId as string),
    enabled: Boolean(user && selectedId),
  });

  useEffect(() => {
    if (!detailQuery.isError) return;
    const err = detailQuery.error;
    showToast(
      err instanceof Error ? err.message : "Failed to load transaction",
      true,
    );
  }, [detailQuery.error, detailQuery.isError, showToast]);

  const marketQuery = useQuery({
    queryKey: [QUERY_KEYS.MARKET_PRICES],
    queryFn: () => prudentService.getMarketPrices(false),
    enabled: Boolean(user),
    staleTime: 5 * 60_000,
  });

  const refreshMarketMutation = useMutation({
    mutationFn: () => prudentService.getMarketPrices(true),
    onSuccess: (data) => {
      // Seed the shared market cache directly so all mounted panels update immediately.
      queryClient.setQueryData([QUERY_KEYS.MARKET_PRICES], data);
    },
    onError: () => {
      showToast("Unable to refresh market prices", true);
    },
  });

  const loadMarket = useCallback(
    async (refresh = false) => {
      if (refresh) {
        await refreshMarketMutation.mutateAsync();
        return;
      }
      await queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.MARKET_PRICES],
      });
    },
    [queryClient, refreshMarketMutation],
  );

  // Invalidate portfolio, active detail, and operations register queries after mutations so server totals stay authoritative.
  const handleRefreshAll = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.PORTFOLIO] }),
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.TRANSACTION_DETAIL],
      }),
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.OPERATIONS_REGISTER],
      }),
    ]);
  }, [queryClient]);

  const handleDownloadEvidence = useCallback(
    async (evidence: EvidenceFileItem) => {
      try {
        const res = await prudentService.getEvidenceDownloadUrl(evidence.id);
        window.open(res.downloadUrl, "_blank", "noopener,noreferrer");
      } catch (err: unknown) {
        showToast(
          err instanceof Error ? err.message : "Unable to download evidence",
          true,
        );
      }
    },
    [showToast],
  );

  const handleExportExcel = useCallback(
    async (search?: string) => {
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
    },
    [showToast],
  );

  const handleLogout = useCallback(() => {
    const refreshToken = getStoredRefreshToken();
    void prudentService.logout(refreshToken).catch(() => {});
    clearAuthSession();
    // Clear cached role-scoped data so a subsequent login never sees stale state.
    queryClient.clear();
    router.replace("/login");
  }, [queryClient, router]);

  return {
    user,
    transactions,
    totalCount,
    metrics,
    selectedId,
    setSelectedId,
    detail: detailQuery.data ?? null,
    quotes: marketQuery.data?.quotes ?? [],
    isLoading: !user || portfolioQuery.isPending,
    isDetailLoading: Boolean(selectedId) && detailQuery.isPending,
    isRefreshingMarket:
      marketQuery.isFetching || refreshMarketMutation.isPending,
    isExporting,
    toast,
    showToast,
    handleRefreshAll,
    loadMarket,
    handleDownloadEvidence,
    handleExportExcel,
    handleLogout,
  };
}
