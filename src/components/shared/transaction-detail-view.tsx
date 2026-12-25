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
  TransactionDetail,
  TransactionDetailViewProps,
} from "@/types";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { PortalShell } from "./portal-shell";
import { TransactionDetailPanel } from "./transaction-detail-panel";

export function TransactionDetailView({
  expectedRole,
  transactionId,
  backHref,
}: TransactionDetailViewProps) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [detail, setDetail] = useState<TransactionDetail | null>(null);
  const [quotes, setQuotes] = useState<CommodityMarketQuote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState<{
    message: string;
    isError: boolean;
  } | null>(null);

  const showToast = useCallback((message: string, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadTransaction = useCallback(async () => {
    const [txnDetail, market] = await Promise.all([
      prudentService.getTransactionDetail(transactionId),
      prudentService.getMarketPrices(false),
    ]);
    setDetail(txnDetail);
    setQuotes(market.quotes);
  }, [transactionId]);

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

    loadTransaction()
      .catch((err: unknown) => {
        showToast(
          err instanceof Error ? err.message : "Failed to load transaction",
          true,
        );
      })
      .finally(() => setIsLoading(false));
  }, [expectedRole, loadTransaction, router, showToast]);

  const handleDownloadEvidence = async (evidence: EvidenceFileItem) => {
    try {
      const { downloadUrl } = await prudentService.getEvidenceDownloadUrl(
        evidence.id,
      );
      window.open(downloadUrl, "_blank", "noopener,noreferrer");
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Unable to download evidence",
        true,
      );
    }
  };

  const handleLogout = () => {
    const refreshToken = getStoredRefreshToken();
    void prudentService.logout(refreshToken).catch(() => {});
    clearAuthSession();
    router.replace("/login");
  };

  if (isLoading || !user) {
    return (
      <div className="mx-auto max-w-[1320px] space-y-4 p-6">
        <div className="h-12 w-64 rounded-md bg-surface-high" />
        <div className="h-64 rounded-xl border border-border-hairline bg-card" />
      </div>
    );
  }

  return (
    <PortalShell
      user={user}
      title={detail ? `${detail.reference} — Details` : "Transaction Details"}
      subtitle={
        detail
          ? `${detail.investee.businessName} · ${detail.commodity}`
          : "Transaction monitoring record"
      }
      onLogout={handleLogout}
      toast={toast}
    >
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            if (typeof window !== "undefined" && window.history.length > 1) {
              router.back();
              return;
            }
            router.push(backHref);
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-border-hairline bg-card px-3.5 py-2 text-xs font-semibold text-on-surface hover:border-outline hover:bg-surface-low cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back</span>
        </button>
      </div>

      <TransactionDetailPanel
        detail={detail}
        marketQuote={quotes.find(
          (q) => q.commodity.toLowerCase() === detail?.commodity.toLowerCase(),
        )}
        isLoading={false}
        role={user.role}
        onDownloadEvidence={handleDownloadEvidence}
        onRefresh={loadTransaction}
      />
    </PortalShell>
  );
}
