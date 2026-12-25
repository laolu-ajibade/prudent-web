"use client";

import type { MarketIntelligencePanelProps } from "@/types";
import { formatCurrency, formatDateShort } from "@/utils/currency";
import { RefreshCw } from "lucide-react";
import { StatusBadge } from "./status-badge";

export function MarketIntelligencePanel({
  quotes,
  isRefreshing,
  onRefresh,
}: MarketIntelligencePanelProps) {
  return (
    <section className="overflow-hidden rounded-lg border border-border-hairline bg-card shadow-card">
      <div className="flex items-center justify-between gap-3 border-b border-border-hairline px-5 py-3.5">
        <div>
          <h2 className="text-sm font-semibold text-on-surface">
            Commodity Market Intelligence
          </h2>
          <p className="text-xs text-on-surface-variant">
            Prevailing market benchmarks converted at live USD/NGN rates.
          </p>
        </div>
        <button
          type="button"
          aria-label={
            isRefreshing ? "Refreshing market prices" : "Refresh market prices"
          }
          onClick={onRefresh}
          disabled={isRefreshing}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-border-hairline bg-card px-2.5 text-xs font-medium text-on-surface transition-colors hover:border-outline hover:bg-surface-low disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span className="hidden sm:inline">
            {isRefreshing ? "Refreshing" : "Refresh"}
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 divide-y divide-border-hairline lg:grid-cols-3 lg:divide-x lg:divide-y-0">
        {quotes.map((quote) => (
          <div key={quote.commodity} className="p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-on-surface">
                {quote.commodity}
              </span>
              <StatusBadge
                status={
                  quote.isStale
                    ? "STALE"
                    : quote.isSimulated
                      ? "SIMULATED"
                      : "LIVE"
                }
              />
            </div>

            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <span className="font-sans text-xl font-bold tracking-tight text-on-surface tabular-nums">
                {formatCurrency(quote.priceNgn, "NGN")}
              </span>
              <span className="font-sans text-xs font-semibold text-on-surface-variant tabular-nums">
                {formatCurrency(quote.priceUsd, "USD")} / MT
              </span>
            </div>

            <dl className="mt-3 space-y-1.5 border-t border-border-hairline pt-3 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <dt className="shrink-0 text-on-surface-variant">Source</dt>
                <dd className="min-w-0 truncate font-medium text-on-surface">
                  {quote.source}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-on-surface-variant">Updated</dt>
                <dd className="font-mono text-outline">
                  {formatDateShort(quote.fetchedAt)}
                </dd>
              </div>
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}
