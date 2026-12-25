"use client";

import { MarketIntelligencePanel } from "@/components/shared/market-intelligence-panel";
import { MetricCard } from "@/components/shared/metric-card";
import { PortalBanner } from "@/components/shared/portal-banner";
import { PortalLoadingState } from "@/components/shared/portal-loading-state";
import { PortalShell } from "@/components/shared/portal-shell";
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
      <PortalLoadingState
        variant="dashboard"
        label="Loading business overview..."
      />
    );
  }

  return (
    <PortalShell
      user={user}
      title="Overview"
      onLogout={handleLogout}
      toast={toast}
    >
      <PortalBanner
        user={user}
        roleLabel="Investee Overview"
        latestTransaction={transactions[0]}
        detailBaseHref="/investee/transactions"
      />

      <section className="grid grid-cols-2 divide-y divide-border-hairline overflow-hidden rounded-lg border border-border-hairline bg-card lg:grid-cols-4 lg:divide-x lg:divide-y-0">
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
      </section>

      <TransactionsTable
        transactions={transactions}
        totalCount={totalCount}
        maxVisibleRows={10}
        viewAllHref="/investee/transactions"
        detailBaseHref="/investee/transactions"
        onExportExcel={handleExportExcel}
        isExporting={isExporting}
        onRefresh={handleRefreshAll}
        showInvestee={false}
      />

      <MarketIntelligencePanel
        quotes={quotes}
        isRefreshing={isRefreshingMarket}
        onRefresh={() => loadMarket(true)}
      />
    </PortalShell>
  );
}
