"use client";

import type { TransactionDetailPanelProps } from "@/types";
import { formatCurrency } from "@/utils/currency";
import {
  ArrowRight,
  Banknote,
  ChevronDown,
  ChevronUp,
  FileText,
  Flag,
  ShieldAlert,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { StatusBadge } from "./status-badge";

export function TransactionDetailPanel({
  detail,
  marketQuote,
  isLoading,
  role,
  recordsHref,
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

      {recordsHref ? (
        <section className="overflow-hidden rounded-lg border border-border-hairline bg-card shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-hairline px-5 py-3.5">
            <h3 className="text-sm font-semibold text-on-surface">
              Operations Register
            </h3>
            <Link
              href={recordsHref}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-tertiary hover:underline"
            >
              <span>Open Operations Register</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 divide-y divide-border-hairline sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            <Link
              href={recordsHref}
              className="flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-surface-low"
            >
              <div className="flex items-center gap-2.5">
                <FileText className="h-4 w-4 text-primary" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-on-surface">
                    Reports &amp; Evidence
                  </p>
                  <p className="text-[11px] text-on-surface-variant">
                    {detail.reports.length} recorded
                  </p>
                </div>
              </div>
              <ArrowRight
                className="h-3.5 w-3.5 text-outline"
                aria-hidden="true"
              />
            </Link>

            <Link
              href={recordsHref}
              className="flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-surface-low"
            >
              <div className="flex items-center gap-2.5">
                <Banknote
                  className="h-4 w-4 text-status-mint-text"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-semibold text-on-surface">
                    Principal Repayments
                  </p>
                  <p className="text-[11px] text-on-surface-variant">
                    {detail.repayments.length} recorded
                  </p>
                </div>
              </div>
              <ArrowRight
                className="h-3.5 w-3.5 text-outline"
                aria-hidden="true"
              />
            </Link>

            <Link
              href={recordsHref}
              className="flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-surface-low"
            >
              <div className="flex items-center gap-2.5">
                <Flag className="h-4 w-4 text-primary" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-on-surface">
                    Milestones
                  </p>
                  <p className="text-[11px] text-on-surface-variant">
                    {detail.milestones.length} recorded
                  </p>
                </div>
              </div>
              <ArrowRight
                className="h-3.5 w-3.5 text-outline"
                aria-hidden="true"
              />
            </Link>

            <Link
              href={recordsHref}
              className="flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-surface-low"
            >
              <div className="flex items-center gap-2.5">
                <ShieldAlert
                  className="h-4 w-4 text-status-coral-text"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-semibold text-on-surface">
                    Risk &amp; Mitigation
                  </p>
                  <p className="text-[11px] text-on-surface-variant">
                    {detail.riskAlerts.length + detail.recommendations.length}{" "}
                    recorded
                  </p>
                </div>
              </div>
              <ArrowRight
                className="h-3.5 w-3.5 text-outline"
                aria-hidden="true"
              />
            </Link>
          </div>
        </section>
      ) : null}
    </div>
  );
}
