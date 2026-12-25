"use client";

import type { TransactionDetailPanelProps } from "@/types";
import { formatCurrency, formatDateShort } from "@/utils/currency";
import {
  Banknote,
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  Flag,
  Lightbulb,
  ShieldAlert,
} from "lucide-react";
import { useState } from "react";
import { StatusBadge } from "./status-badge";

export function TransactionDetailPanel({
  detail,
  marketQuote,
  isLoading,
  role,
  onDownloadEvidence,
}: TransactionDetailPanelProps) {
  const [showPricing, setShowPricing] = useState(true);

  if (isLoading) {
    return (
      <div className="rounded-lg border border-border-hairline bg-card p-6 shadow-card">
        <div className="h-6 w-48 rounded bg-surface-high" />
        <div className="mt-4 h-32 rounded bg-surface-low" />
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="rounded-lg border border-border-hairline bg-card p-6 text-center shadow-card">
        <p className="text-sm text-on-surface-variant">
          Select a transaction row above to inspect milestones, reports,
          evidence, and alerts.
        </p>
      </div>
    );
  }

  const repaymentPct =
    detail.capitalDeployedNgn > 0
      ? Math.min(
          100,
          Math.round((detail.totalRepaidNgn / detail.capitalDeployedNgn) * 100),
        )
      : 0;
  const procurementPct =
    detail.expectedProcurementMt > 0
      ? Math.min(
          100,
          Math.round(
            (detail.verifiedProcurementMt / detail.expectedProcurementMt) * 100,
          ),
        )
      : 0;
  const isDeviationHigh =
    detail.procurementDeviationPct > detail.procurementDeviationThresholdPct;

  return (
    <div id="transaction-detail" className="space-y-5 scroll-mt-6">
      <section className="overflow-hidden rounded-lg border border-border-hairline bg-card shadow-card">
        <div className="p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-primary">
              {detail.reference}
            </span>
            <StatusBadge status={detail.status} />
          </div>
          <h2 className="mt-1.5 text-lg font-bold tracking-tight text-on-surface">
            {detail.investee.businessName} — {detail.commodity}
          </h2>
          <p className="mt-0.5 text-xs text-on-surface-variant">
            {detail.commercialActivity}
          </p>
          <p className="mt-2 text-xs text-outline">
            Authorised Investor:{" "}
            <span className="font-semibold text-on-surface">
              {detail.investor.name} ({detail.investor.code})
            </span>
            {role === "INVESTEE" ? " · Read-only mandated access" : ""}
          </p>
        </div>

        <div className="grid grid-cols-2 divide-y divide-border-hairline border-t border-border-hairline sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="p-4">
            <p className="text-[11px] font-medium text-on-surface-variant">
              Deployed
            </p>
            <p className="mt-1 font-sans text-base font-bold text-on-surface tabular-nums">
              {formatCurrency(detail.capitalDeployedNgn)}
            </p>
          </div>
          <div className="p-4">
            <p className="text-[11px] font-medium text-on-surface-variant">
              Repaid
            </p>
            <p className="mt-1 font-sans text-base font-bold text-status-mint-text tabular-nums">
              {formatCurrency(detail.totalRepaidNgn)}
            </p>
          </div>
          <div className="p-4">
            <p className="text-[11px] font-medium text-on-surface-variant">
              Outstanding
            </p>
            <p className="mt-1 font-sans text-base font-bold text-on-surface tabular-nums">
              {formatCurrency(detail.outstandingPrincipalNgn)}
            </p>
          </div>
          <div className="p-4">
            <p className="text-[11px] font-medium text-on-surface-variant">
              Deviation (Max {detail.procurementDeviationThresholdPct}%)
            </p>
            <p
              className={`mt-1 font-sans text-base font-bold tabular-nums ${
                isDeviationHigh ? "text-status-coral-text" : "text-on-surface"
              }`}
            >
              {detail.procurementDeviationPct.toFixed(1)}%
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-border-hairline px-5 py-3.5 sm:grid-cols-2">
          <div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium text-on-surface-variant">
                Repayment Recovery
              </span>
              <span className="font-sans font-semibold text-status-mint-text tabular-nums">
                {repaymentPct}%
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-low">
              <div
                className="h-full rounded-full bg-status-mint-text transition-all"
                style={{ width: `${repaymentPct}%` }}
              />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium text-on-surface-variant">
                Procurement Delivery ({detail.verifiedProcurementMt}/
                {detail.expectedProcurementMt} MT)
              </span>
              <span
                className={`font-sans font-semibold tabular-nums ${
                  isDeviationHigh ? "text-status-coral-text" : "text-on-surface"
                }`}
              >
                {procurementPct}%
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-low">
              <div
                className={`h-full rounded-full transition-all ${
                  isDeviationHigh ? "bg-status-coral-text" : "bg-secondary"
                }`}
                style={{ width: `${procurementPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="border-t border-border-hairline bg-surface-low/50">
          <button
            type="button"
            aria-expanded={showPricing}
            onClick={() => setShowPricing((prev) => !prev)}
            className="flex w-full items-center justify-between gap-2 px-5 py-3 text-left text-xs font-medium text-on-surface-variant transition-colors hover:text-on-surface cursor-pointer"
          >
            <span>
              Unit Pricing &amp; Market Benchmarks
              {detail.estimatedMarginPct !== null
                ? ` · Est. Margin ${detail.estimatedMarginPct.toFixed(1)}%`
                : ""}
            </span>
            {showPricing ? (
              <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
          </button>

          {showPricing ? (
            <div className="grid grid-cols-2 divide-y divide-border-hairline border-t border-border-hairline bg-card sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              <div className="px-5 py-3">
                <p className="text-[11px] text-on-surface-variant">
                  Procurement (/MT)
                </p>
                <p className="mt-0.5 font-sans text-sm font-semibold text-on-surface tabular-nums">
                  {detail.procurementUnitPriceNgn !== null
                    ? formatCurrency(detail.procurementUnitPriceNgn)
                    : "—"}
                </p>
              </div>
              <div className="px-5 py-3">
                <p className="text-[11px] text-on-surface-variant">
                  Projected Selling (/MT)
                </p>
                <p className="mt-0.5 font-sans text-sm font-semibold text-on-surface tabular-nums">
                  {detail.projectedSellingPriceNgn !== null
                    ? formatCurrency(detail.projectedSellingPriceNgn)
                    : "—"}
                </p>
              </div>
              <div className="px-5 py-3">
                <p className="text-[11px] text-on-surface-variant">
                  Prevailing Market (/MT)
                </p>
                <p className="mt-0.5 font-sans text-sm font-semibold text-primary tabular-nums">
                  {marketQuote ? formatCurrency(marketQuote.priceNgn) : "—"}
                </p>
              </div>
              <div className="px-5 py-3">
                <p className="text-[11px] text-on-surface-variant">
                  Estimated Margin
                </p>
                <p className="mt-0.5 font-sans text-sm font-semibold text-status-mint-text tabular-nums">
                  {detail.estimatedMarginPct !== null
                    ? `${detail.estimatedMarginPct.toFixed(1)}%`
                    : "—"}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-8">
          <section className="overflow-hidden rounded-lg border border-border-hairline bg-card shadow-card">
            <div className="flex items-center justify-between gap-2 border-b border-border-hairline px-5 py-3.5">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-on-surface">
                <FileText className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>
                  Monitoring Reports &amp; Evidence ({detail.reports.length})
                </span>
              </h3>
            </div>

            {detail.reports.length === 0 ? (
              <p className="px-5 py-4 text-xs text-on-surface-variant">
                No verified monitoring reports published yet.
              </p>
            ) : (
              <div className="divide-y divide-border-hairline">
                {detail.reports.map((report) => (
                  <div key={report.id} className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-on-surface">
                          {report.title} (v{report.version})
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-outline">
                          Verified Volume: {report.verifiedVolumeMt} MT
                          {report.publishedAt
                            ? ` · Published ${formatDateShort(report.publishedAt)}`
                            : " · Draft (Hidden from Investor/Investee)"}
                        </p>
                      </div>
                      <StatusBadge status={report.status} />
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-on-surface-variant">
                      {report.observations}
                    </p>

                    {report.evidenceFiles.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {report.evidenceFiles.map((file) => (
                          <button
                            key={file.id}
                            type="button"
                            onClick={() => onDownloadEvidence(file)}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-border-hairline bg-surface-low px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:border-outline hover:bg-surface cursor-pointer"
                          >
                            <FileText
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>{file.fileName}</span>
                            <Download className="h-3 w-3" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    ) : null}

                    {report.amendments.length > 0 ? (
                      <div className="mt-3 space-y-1 border-t border-border-hairline pt-2.5 text-[11px] text-outline">
                        {report.amendments.map((am) => (
                          <p key={am.id}>
                            Amendment ({formatDateShort(am.createdAt)} by{" "}
                            {am.editorName}): {am.summaryOfChanges}
                          </p>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="overflow-hidden rounded-lg border border-border-hairline bg-card shadow-card">
            <div className="flex items-center justify-between gap-2 border-b border-border-hairline px-5 py-3.5">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-on-surface">
                <Banknote
                  className="h-4 w-4 text-status-mint-text"
                  aria-hidden="true"
                />
                <span>Principal Repayments ({detail.repayments.length})</span>
              </h3>
              {detail.repayments.length === 0 ? (
                <span className="text-xs text-outline">None recorded</span>
              ) : null}
            </div>

            {detail.repayments.length > 0 ? (
              <div className="divide-y divide-border-hairline">
                {detail.repayments.map((rep) => (
                  <div
                    key={rep.id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5"
                  >
                    <div>
                      <p className="font-mono text-xs font-semibold text-primary">
                        {rep.reference}
                      </p>
                      <p className="mt-0.5 text-[11px] text-on-surface-variant">
                        {formatDateShort(rep.paidAt)}
                        {rep.notes ? ` — ${rep.notes}` : ""}
                      </p>
                    </div>
                    <span className="font-sans text-sm font-bold text-status-mint-text tabular-nums">
                      {formatCurrency(rep.amountNgn)}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
          </section>
        </div>

        <div className="space-y-5 xl:col-span-4">
          <section className="overflow-hidden rounded-lg border border-border-hairline bg-card shadow-card">
            <div className="flex items-center justify-between gap-2 border-b border-border-hairline px-4 py-3">
              <h3 className="flex items-center gap-2 text-xs font-semibold text-on-surface">
                <ShieldAlert
                  className="h-4 w-4 text-status-coral-text"
                  aria-hidden="true"
                />
                <span>Risk Alerts ({detail.riskAlerts.length})</span>
              </h3>
              {detail.riskAlerts.length === 0 ? (
                <span className="text-xs text-outline">None recorded</span>
              ) : null}
            </div>

            {detail.riskAlerts.length > 0 ? (
              <div className="divide-y divide-border-hairline">
                {detail.riskAlerts.map((alert) => (
                  <div key={alert.id} className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-on-surface">
                        {alert.title}
                      </span>
                      <StatusBadge status={alert.severity} />
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
                      {alert.message}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}
          </section>

          <section className="overflow-hidden rounded-lg border border-border-hairline bg-card shadow-card">
            <div className="flex items-center justify-between gap-2 border-b border-border-hairline px-4 py-3">
              <h3 className="flex items-center gap-2 text-xs font-semibold text-on-surface">
                <Lightbulb
                  className="h-4 w-4 text-secondary"
                  aria-hidden="true"
                />
                <span>
                  Mitigation Recommendations ({detail.recommendations.length})
                </span>
              </h3>
              {detail.recommendations.length === 0 ? (
                <span className="text-xs text-outline">None published</span>
              ) : null}
            </div>

            {detail.recommendations.length > 0 ? (
              <div className="divide-y divide-border-hairline">
                {detail.recommendations.map((rec) => (
                  <div key={rec.id} className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-on-surface">
                        {rec.title}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-outline">
                        {rec.targetAudience}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
                      {rec.mitigationAction}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}
          </section>

          <section className="overflow-hidden rounded-lg border border-border-hairline bg-card shadow-card">
            <div className="flex items-center justify-between gap-2 border-b border-border-hairline px-4 py-3">
              <h3 className="flex items-center gap-2 text-xs font-semibold text-on-surface">
                <Flag className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>Milestones ({detail.milestones.length})</span>
              </h3>
              {detail.milestones.length === 0 ? (
                <span className="text-xs text-outline">None set</span>
              ) : null}
            </div>

            {detail.milestones.length > 0 ? (
              <div className="divide-y divide-border-hairline">
                {detail.milestones.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-start justify-between gap-3 p-4"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-on-surface">
                        {m.title}
                      </p>
                      {m.description ? (
                        <p className="mt-0.5 text-xs text-on-surface-variant">
                          {m.description}
                        </p>
                      ) : null}
                      <p className="mt-1 font-mono text-[10px] text-outline">
                        Target: {formatDateShort(m.targetDate)}
                      </p>
                    </div>
                    <StatusBadge status={m.status} />
                  </div>
                ))}
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}
