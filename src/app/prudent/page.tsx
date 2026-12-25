"use client";

import { AuditTrailTable } from "@/components/shared/audit-trail-table";
import { CreateInvesteeModal } from "@/components/shared/create-investee-modal";
import { CreateTransactionModal } from "@/components/shared/create-transaction-modal";
import { MarketIntelligencePanel } from "@/components/shared/market-intelligence-panel";
import { MetricCard } from "@/components/shared/metric-card";
import { PortalLoadingState } from "@/components/shared/portal-loading-state";
import { PortalShell } from "@/components/shared/portal-shell";
import { PrudentActionsPanel } from "@/components/shared/prudent-actions-panel";
import { TransactionsTable } from "@/components/shared/transactions-table";
import { QUERY_KEYS } from "@/constants";
import { usePortalSession } from "@/hooks/usePortalSession";
import { prudentService } from "@/services/api/prudent.service";
import { formatCurrency } from "@/utils/currency";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Plus } from "lucide-react";
import { useState } from "react";

export default function PrudentPortalPage() {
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
    showToast,
    handleRefreshAll,
    loadMarket,
    handleDownloadEvidence,
    handleExportExcel,
    handleLogout,
  } = usePortalSession("PRUDENT_ADMIN");

  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isInvesteeModalOpen, setIsInvesteeModalOpen] = useState(false);
  const [isExportingAudit, setIsExportingAudit] = useState(false);

  const auditLogsQuery = useQuery({
    queryKey: [QUERY_KEYS.ADMIN_AUDIT_LOGS],
    queryFn: () => prudentService.listAuditLogs(),
    enabled: Boolean(user),
    staleTime: 30_000,
  });

  // Lazy-load investees and investors only when the New Transaction modal opens.
  const investeesQuery = useQuery({
    queryKey: [QUERY_KEYS.ADMIN_INVESTEES],
    queryFn: () => prudentService.listInvestees(),
    enabled: Boolean(user && isModalOpen),
    staleTime: 5 * 60_000,
  });

  const investorsQuery = useQuery({
    queryKey: [QUERY_KEYS.ADMIN_INVESTORS],
    queryFn: () => prudentService.listInvestors(),
    enabled: Boolean(user && isModalOpen),
    staleTime: 5 * 60_000,
  });

  const auditLogs = auditLogsQuery.data ?? [];
  const investees = investeesQuery.data ?? [];
  const investors = investorsQuery.data ?? [];

  const handleExportAuditLogs = async (search: string) => {
    setIsExportingAudit(true);
    try {
      await prudentService.exportAuditLogsExcel(search);
      showToast("Audit trail exported (.xlsx)");
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Failed to export audit trail",
        true,
      );
    } finally {
      setIsExportingAudit(false);
    }
  };

  const refreshAuditLogs = async () => {
    await queryClient.invalidateQueries({
      queryKey: [QUERY_KEYS.ADMIN_AUDIT_LOGS],
    });
  };

  if (isLoading || !user) {
    return (
      <PortalLoadingState
        variant="dashboard"
        label="Loading management portal..."
      />
    );
  }

  return (
    <PortalShell
      user={user}
      title="Overview"
      onLogout={handleLogout}
      toast={toast}
      actions={
        <>
          <button
            type="button"
            onClick={() => setIsInvesteeModalOpen(true)}
            className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-md border border-border-hairline bg-card px-3.5 py-2 text-xs font-semibold text-on-surface transition-colors hover:border-outline hover:bg-surface-low cursor-pointer"
          >
            <Building2
              className="h-3.5 w-3.5 shrink-0 text-on-surface-variant"
              aria-hidden="true"
            />
            <span>New Investee</span>
          </button>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-md bg-primary px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-hover cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>New Transaction</span>
          </button>
        </>
      }
    >
      <section className="grid grid-cols-2 divide-y divide-border-hairline overflow-hidden rounded-lg border border-border-hairline bg-card lg:grid-cols-4 lg:divide-x lg:divide-y-0">
        <MetricCard
          label="Total Capital Deployed"
          value={formatCurrency(metrics.totalDeployedNgn)}
          sublabel={`${metrics.activeTransactionsCount} monitored transactions`}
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
          label="Outstanding Exposure"
          value={formatCurrency(metrics.totalOutstandingExposureNgn)}
          sublabel="Active capital at risk"
          icon="exposure"
        />
        <MetricCard
          label="Open Risk Alerts"
          value={String(metrics.openAlertsCount)}
          sublabel="Automated & analyst flags"
          icon="alerts"
          tone={metrics.openAlertsCount > 0 ? "coral" : "mint"}
        />
      </section>

      <TransactionsTable
        transactions={transactions}
        totalCount={totalCount}
        maxVisibleRows={10}
        viewAllHref="/prudent/transactions"
        detailBaseHref="/prudent/transactions"
        onExportExcel={handleExportExcel}
        isExporting={isExporting}
        onRefresh={handleRefreshAll}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />

      {detail ? (
        <PrudentActionsPanel
          detail={detail}
          onRefresh={handleRefreshAll}
          onToast={showToast}
        />
      ) : null}

      <MarketIntelligencePanel
        quotes={quotes}
        isRefreshing={isRefreshingMarket}
        onRefresh={() => loadMarket(true)}
      />

      <AuditTrailTable
        logs={auditLogs}
        maxVisibleRows={10}
        viewAllHref="/prudent/audit-trail"
        onExportExcel={handleExportAuditLogs}
        isExporting={isExportingAudit}
        onRefresh={refreshAuditLogs}
      />

      <CreateTransactionModal
        isOpen={isModalOpen}
        investees={investees}
        investors={investors}
        onClose={() => setIsModalOpen(false)}
        onCreated={async () => {
          await Promise.all([handleRefreshAll(), refreshAuditLogs()]);
        }}
        onToast={showToast}
      />

      <CreateInvesteeModal
        isOpen={isInvesteeModalOpen}
        onClose={() => setIsInvesteeModalOpen(false)}
        onCreated={async () => {
          await Promise.all([
            queryClient.invalidateQueries({
              queryKey: [QUERY_KEYS.ADMIN_INVESTEES],
            }),
            refreshAuditLogs(),
          ]);
        }}
        onToast={showToast}
      />
    </PortalShell>
  );
}
