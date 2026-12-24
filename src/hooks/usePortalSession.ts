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
  CommodityMarketQuote,
  EvidenceFileItem,
  PortfolioMetrics,
  TransactionDetail,
  TransactionSummary,
  UserRole,
} from "@/types";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

export function usePortalSession(expectedRole: UserRole) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [transactions, setTransactions] = useState<TransactionSummary[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [metrics, setMetrics] = useState<PortfolioMetrics>({
    totalDeployedNgn: 0,
    totalRepaidNgn: 0,
    totalOutstandingExposureNgn: 0,
    activeTransactionsCount: 0,
    openAlertsCount: 0,
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<TransactionDetail | null>(null);
  const [quotes, setQuotes] = useState<CommodityMarketQuote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [isRefreshingMarket, setIsRefreshingMarket] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    isError: boolean;
  } | null>(null);

  const showToast = useCallback((message: string, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadPortfolio = useCallback(async () => {
    const data = await prudentService.getTransactions();
    setTransactions(data.transactions);
    setTotalCount(data.totalCount ?? data.transactions.length);
    setMetrics(data.metrics);
    setSelectedId((prev) => {
      if (prev && data.transactions.some((t) => t.id === prev)) return prev;
      return data.transactions[0]?.id ?? null;
    });
  }, []);

  const loadDetail = useCallback(
    async (id: string | null) => {
      if (!id) {
        setDetail(null);
        return;
      }
      setIsDetailLoading(true);
      try {
        const data = await prudentService.getTransactionDetail(id);
        setDetail(data);
      } catch (err: unknown) {
        showToast(
          err instanceof Error ? err.message : "Failed to load transaction",
          true,
        );
      } finally {
        setIsDetailLoading(false);
      }
    },
    [showToast],
  );

  const loadMarket = useCallback(
    async (refresh = false) => {
      setIsRefreshingMarket(true);
      try {
        const market = await prudentService.getMarketPrices(refresh);
        setQuotes(market.quotes);
      } catch {
        showToast("Unable to refresh market prices", true);
      } finally {
        setIsRefreshingMarket(false);
      }
    },
    [showToast],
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

    Promise.all([loadPortfolio(), loadMarket(false)])
      .catch((err: unknown) => {
        showToast(err instanceof Error ? err.message : "Session expired", true);
        clearAuthSession();
        router.replace("/login");
      })
      .finally(() => setIsLoading(false));
  }, [expectedRole, loadMarket, loadPortfolio, router, showToast]);

  useEffect(() => {
    if (selectedId) {
      void loadDetail(selectedId);
    }
  }, [selectedId, loadDetail]);

  const handleRefreshAll = useCallback(async () => {
    await loadPortfolio();
    if (selectedId) {
      await loadDetail(selectedId);
    }
  }, [loadDetail, loadPortfolio, selectedId]);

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
    router.replace("/login");
  }, [router]);

  return {
    user,
    transactions,
    totalCount,
    metrics,
    selectedId,
    setSelectedId,
    detail,
    quotes,
    isLoading,
    isDetailLoading,
    isRefreshingMarket,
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
