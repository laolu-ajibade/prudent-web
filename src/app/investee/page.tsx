"use client";

import { MarketIntelligencePanel } from "@/components/shared/market-intelligence-panel";
import { MetricCard } from "@/components/shared/metric-card";
import { PortalHeader } from "@/components/shared/portal-header";
import { TransactionsTable } from "@/components/shared/transactions-table";
import { usePortalSession } from "@/hooks/usePortalSession";
import { formatCurrency } from "@/utils/currency";

export default function InvesteePortalPage() {
  const {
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
    handleRefreshAll,
    loadMarket,
    handleDownloadEvidence,
    handleExportExcel,
    handleLogout,
  } = usePortalSession("INVESTEE");

  if (isLoading || !user) {
    return (
      <div className="mx-auto max-w-7xl space-y-4 p-6">
        <div className="h-12 w-64 rounded-md bg-surface-high" />
        <div className="h-64 rounded-xl border border-border-hairline bg-card" />
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-surface">
      <PortalHeader
        user={user}
        title="Investee Operations Portal"
        subtitle="Transaction records, independent monitoring reports, obligations, and authorised investor access"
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

      <main className="mx-auto w-full max-w-[1320px] space-y-4 px-4 py-4 sm:space-y-6 sm:px-10 sm:py-6 lg:px-12">
        <section className="rounded-2xl border border-border-hairline bg-surface-low p-3 sm:p-4">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <MetricCard
              label="Total Capital Financed"
              value={formatCurrency(metrics.totalDeployedNgn)}
              sublabel={`${metrics.activeTransactionsCount} active facilities`}
              icon="deployed"
            />
            <MetricCard
              label="Principal Repaid"
              value={formatCurrency(metrics.totalRepaidNgn)}
              sublabel={`${
                metrics.totalDeployedNgn > 0
                  ? Math.round(
                      (metrics.totalRepaidNgn / metrics.totalDeployedNgn) * 100,
                    )
                  : 0
              }% settled`}
              icon="repaid"
              tone="mint"
              progressPct={
                metrics.totalDeployedNgn > 0
                  ? Math.round(
                      (metrics.totalRepaidNgn / metrics.totalDeployedNgn) * 100,
                    )
                  : 0
              }
            />
            <MetricCard
              label="Outstanding Obligations"
              value={formatCurrency(metrics.totalOutstandingExposureNgn)}
              sublabel="Remaining balance"
              icon="exposure"
            />
            <MetricCard
              label="Open Risk Flags"
              value={String(metrics.openAlertsCount)}
              sublabel="Monitoring flags"
              icon="alerts"
              tone={metrics.openAlertsCount > 0 ? "coral" : "mint"}
            />
          </div>
        </section>

        <TransactionsTable
          transactions={transactions}
          totalCount={totalCount}
          maxVisibleRows={10}
          viewAllHref="/investee/register"
          detailBaseHref="/investee/transactions"
          onExportExcel={handleExportExcel}
          isExporting={isExporting}
          showInvestee={false}
        />

        <MarketIntelligencePanel
          quotes={quotes}
          isRefreshing={isRefreshingMarket}
          onRefresh={() => loadMarket(true)}
        />
      </main>
    </div>
  );
}
