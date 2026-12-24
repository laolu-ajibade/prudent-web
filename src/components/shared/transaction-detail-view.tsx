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
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { PortalHeader } from "./portal-header";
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
    <div className="min-h-dvh bg-surface">
      <PortalHeader
        user={user}
        title={detail ? `${detail.reference} — Details` : "Transaction Details"}
        subtitle={
          detail
            ? `${detail.investee.businessName} · ${detail.commodity}`
            : "Transaction monitoring record"
        }
        onLogout={handleLogout}
      />

      {toast ? (
        <output
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 block rounded-lg border border-border-hairline bg-card px-4 py-3 text-xs font-semibold shadow-hero"
        >
          <span className="text-on-surface">{toast.message}</span>
        </output>
      ) : null}

      <main className="mx-auto w-full max-w-[1320px] space-y-5 px-4 py-4 sm:px-10 sm:py-6 lg:px-12">
        <div className="flex items-center justify-between">
          <Link
            href={backHref}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-border-hairline bg-card px-3.5 py-2 text-xs font-semibold text-on-surface hover:border-outline hover:bg-surface-low"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Dashboard</span>
          </Link>
        </div>

        <TransactionDetailPanel
          detail={detail}
          marketQuote={quotes.find(
            (q) =>
              q.commodity.toLowerCase() === detail?.commodity.toLowerCase(),
          )}
          isLoading={false}
          role={user.role}
          onDownloadEvidence={handleDownloadEvidence}
          onRefresh={loadTransaction}
        />
      </main>
    </div>
  );
}
