"use client";

import { PortalLoadingState } from "@/components/shared/portal-loading-state";
import { PortalShell } from "@/components/shared/portal-shell";
import { PrudentActionsPanel } from "@/components/shared/prudent-actions-panel";
import { usePortalSession } from "@/hooks/usePortalSession";
import { formatCurrency } from "@/utils/currency";
import { ArrowLeft, ArrowUpRight, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";

export default function NewOperationPage() {
  const {
    user,
    transactions,
    selectedId,
    setSelectedId,
    detail,
    isLoading,
    toast,
    showToast,
    handleRefreshAll,
    handleLogout,
  } = usePortalSession("PRUDENT_ADMIN");

  const didApplyQueryRef = useRef(false);

  useEffect(() => {
    if (didApplyQueryRef.current || transactions.length === 0) return;
    if (typeof window === "undefined") return;
    const txnParam = new URLSearchParams(window.location.search).get("txn");
    if (txnParam && transactions.some((txn) => txn.id === txnParam)) {
      setSelectedId(txnParam);
    }
    didApplyQueryRef.current = true;
  }, [transactions, setSelectedId]);

  if (isLoading || !user) {
    return (
      <PortalLoadingState
        variant="detail"
        label="Loading operations workspace..."
      />
    );
  }

  return (
    <PortalShell
      user={user}
      title="New Operation"
      onLogout={handleLogout}
      toast={toast}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={
            selectedId
              ? `/prudent/operations?txn=${selectedId}`
              : "/prudent/operations"
          }
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-border-hairline bg-card px-3.5 py-2 text-xs font-semibold text-on-surface transition-colors hover:border-outline hover:bg-surface-low"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Operations</span>
        </Link>

        <button
          type="button"
          onClick={() => void handleRefreshAll()}
          className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-md border border-border-hairline bg-card px-3.5 py-2 text-xs font-semibold text-on-surface transition-colors hover:border-outline hover:bg-surface-low cursor-pointer"
        >
          <RefreshCw
            className="h-3.5 w-3.5 shrink-0 text-on-surface-variant"
            aria-hidden="true"
          />
          <span>Refresh</span>
        </button>
      </div>

      {transactions.length === 0 ? (
        <div className="rounded-lg border border-border-hairline bg-card p-8 text-center">
          <p className="text-sm font-semibold text-on-surface">
            No monitored transactions yet
          </p>
          <p className="mt-1 text-xs text-on-surface-variant">
            Create a transaction from Overview before recording reports,
            evidence, or repayments.
          </p>
          <Link
            href="/prudent"
            className="mt-4 inline-flex min-h-[38px] items-center justify-center rounded-md bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
          >
            Go to Overview
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          <section className="flex flex-col gap-3 rounded-lg border border-border-hairline bg-card p-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0 flex-1">
              <label
                htmlFor="ops-new-txn-select"
                className="block text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant"
              >
                Active Transaction
              </label>
              <select
                id="ops-new-txn-select"
                value={selectedId ?? ""}
                onChange={(e) => setSelectedId(e.target.value)}
                className="mt-1.5 w-full max-w-xl rounded-md border border-border-hairline bg-surface-low py-2 pl-3 pr-9 text-sm font-medium text-on-surface"
              >
                {transactions.map((txn) => (
                  <option key={txn.id} value={txn.id}>
                    {txn.reference} — {txn.investee.businessName} (
                    {txn.commodity})
                  </option>
                ))}
              </select>
            </div>

            {detail ? (
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <div>
                  <span className="text-on-surface-variant">Deployed: </span>
                  <span className="font-mono font-semibold text-on-surface">
                    {formatCurrency(detail.capitalDeployedNgn)}
                  </span>
                </div>
                <div>
                  <span className="text-on-surface-variant">Verified: </span>
                  <span className="font-mono font-semibold text-on-surface">
                    {detail.verifiedProcurementMt} /{" "}
                    {detail.expectedProcurementMt} MT
                  </span>
                </div>
                <Link
                  href={`/prudent/transactions/${detail.id}`}
                  className="inline-flex items-center gap-1 font-semibold text-tertiary hover:underline"
                >
                  <span>View record</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : null}
          </section>

          {detail ? (
            <PrudentActionsPanel
              key={detail.id}
              detail={detail}
              onRefresh={handleRefreshAll}
              onToast={showToast}
            />
          ) : null}
        </div>
      )}
    </PortalShell>
  );
}
