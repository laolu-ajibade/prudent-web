"use client";

import { AuditTrailTable } from "@/components/shared/audit-trail-table";
import { CreateInvesteeModal } from "@/components/shared/create-investee-modal";
import { CreateTransactionModal } from "@/components/shared/create-transaction-modal";
import { MarketIntelligencePanel } from "@/components/shared/market-intelligence-panel";
import { MetricCard } from "@/components/shared/metric-card";
import { PortalHeader } from "@/components/shared/portal-header";
import { PrudentActionsPanel } from "@/components/shared/prudent-actions-panel";
import { TransactionsTable } from "@/components/shared/transactions-table";
import { usePortalSession } from "@/hooks/usePortalSession";
import { prudentService } from "@/services/api/prudent.service";
import type { AuditLogItem, InvesteeProfile, InvestorProfile } from "@/types";
import { formatCurrency } from "@/utils/currency";
import { Building2, Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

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

  const [investees, setInvestees] = useState<InvesteeProfile[]>([]);
  const [investors, setInvestors] = useState<InvestorProfile[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isInvesteeModalOpen, setIsInvesteeModalOpen] = useState(false);
  const [isExportingAudit, setIsExportingAudit] = useState(false);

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

  const loadAdminLookups = useCallback(async () => {
    try {
      const [invList, instList, logs] = await Promise.all([
        prudentService.listInvestees(),
        prudentService.listInvestors(),
        prudentService.listAuditLogs(),
      ]);
      setInvestees(invList);
      setInvestors(instList);
      setAuditLogs(logs);
    } catch {
      // handled by portal toast if needed
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    void loadAdminLookups();
  }, [user, loadAdminLookups]);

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
        title="Prudent Management Portal"
        subtitle="Independent transaction monitoring, verification, and risk oversight"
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
        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:justify-end">
          <button
            type="button"
            onClick={() => setIsInvesteeModalOpen(true)}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-border-hairline bg-card px-4 py-2 text-xs font-semibold text-on-surface shadow-card transition-all hover:border-outline hover:bg-surface-low cursor-pointer"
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
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white shadow-card transition-all hover:bg-primary-hover cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>New Transaction</span>
          </button>
        </div>

        <section className="rounded-2xl border border-border-hairline bg-surface-low p-3 sm:p-4">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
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
          </div>
        </section>

        <TransactionsTable
          transactions={transactions}
          totalCount={totalCount}
          maxVisibleRows={10}
          viewAllHref="/prudent/register"
          detailBaseHref="/prudent/transactions"
          onExportExcel={handleExportExcel}
          isExporting={isExporting}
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
        />
      </main>

      <CreateTransactionModal
        isOpen={isModalOpen}
        investees={investees}
        investors={investors}
        onClose={() => setIsModalOpen(false)}
        onCreated={async () => {
          await handleRefreshAll();
          await loadAdminLookups();
        }}
        onToast={showToast}
      />

      <CreateInvesteeModal
        isOpen={isInvesteeModalOpen}
        onClose={() => setIsInvesteeModalOpen(false)}
        onCreated={loadAdminLookups}
        onToast={showToast}
      />
    </div>
  );
}
