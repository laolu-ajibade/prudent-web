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
  TransactionDetail,
  TransactionDetailViewProps,
} from "@/types";
import { ArrowLeft, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { PortalLoadingState } from "./portal-loading-state";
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

  const handleLogout = () => {
    const refreshToken = getStoredRefreshToken();
    void prudentService.logout(refreshToken).catch(() => {});
    clearAuthSession();
    router.replace("/login");
  };

  if (isLoading || !user) {
    return (
      <PortalLoadingState
        variant="detail"
        label="Loading transaction details..."
      />
    );
  }

  return (
    <PortalShell
      user={user}
      title={
        detail ? `View Transaction: ${detail.reference}` : "View Transaction"
      }
      onLogout={handleLogout}
      toast={toast}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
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

        {user.role === "PRUDENT_ADMIN" && detail ? (
          <Link
            href={`/prudent/operations?txn=${detail.id}`}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-border-hairline bg-card px-3.5 py-2 text-xs font-semibold text-on-surface transition-colors hover:border-outline hover:bg-surface-low"
          >
            <SlidersHorizontal
              className="h-3.5 w-3.5 text-tertiary"
              aria-hidden="true"
            />
            <span>Open in Operations</span>
          </Link>
        ) : null}
      </div>

      <TransactionDetailPanel
        detail={detail}
        marketQuote={quotes.find(
          (q) => q.commodity.toLowerCase() === detail?.commodity.toLowerCase(),
        )}
        isLoading={false}
        role={user.role}
        recordsHref={`${ROLE_ROUTES[user.role]}/operations?txn=${transactionId}`}
      />
    </PortalShell>
  );
}
