"use client";

import { MarketIntelligencePanel } from "@/components/shared/market-intelligence-panel";
import { MetricCard } from "@/components/shared/metric-card";
import { PortalBanner } from "@/components/shared/portal-banner";
import { PortalShell } from "@/components/shared/portal-shell";
import { TransactionsTable } from "@/components/shared/transactions-table";
import { usePortalSession } from "@/hooks/usePortalSession";
import { formatCurrency } from "@/utils/currency";

export default function InvestorPortalPage() {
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
  } = usePortalSession("INVESTOR");

  if (isLoading || !user) {
    return (
      <div className="mx-auto max-w-7xl space-y-4 p-6">
        <div className="h-12 w-64 rounded-md bg-surface-high" />
        <div className="h-64 rounded-xl border border-border-hairline bg-card" />
      </div>
    );
  }

  return (
    <PortalShell
      user={user}
      title="Investor Portfolio Dashboard"
      subtitle="Consolidated exposure, verified monitoring reports, and commodity risk intelligence"
      onLogout={handleLogout}
      toast={toast}
    >
      <PortalBanner
        user={user}
        roleLabel="Investor Overview"
        latestTransaction={transactions[0]}
        detailBaseHref="/investor/transactions"
      />

      <section className="grid grid-cols-2 divide-y divide-border-hairline overflow-hidden rounded-lg border border-border-hairline bg-card lg:grid-cols-4 lg:divide-x lg:divide-y-0">
        <MetricCard
          label="Capital Deployed"
          value={formatCurrency(metrics.totalDeployedNgn)}
          sublabel={`${metrics.activeTransactionsCount} financed transactions`}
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
          }% recovery rate`}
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
          label="Total Outstanding Exposure"
          value={formatCurrency(metrics.totalOutstandingExposureNgn)}
          sublabel="Remaining principal"
          icon="exposure"
        />
        <MetricCard
          label="Active Risk Alerts"
          value={String(metrics.openAlertsCount)}
          sublabel="Verified & system-triggered"
          icon="alerts"
          tone={metrics.openAlertsCount > 0 ? "coral" : "mint"}
        />
      </section>

      <TransactionsTable
        transactions={transactions}
        totalCount={totalCount}
        maxVisibleRows={10}
        viewAllHref="/investor/register"
        detailBaseHref="/investor/transactions"
        onExportExcel={handleExportExcel}
        isExporting={isExporting}
        showInvestor={false}
      />

      <MarketIntelligencePanel
        quotes={quotes}
        isRefreshing={isRefreshingMarket}
        onRefresh={() => loadMarket(true)}
      />
    </PortalShell>
  );
}
