"use client";

import { CHART_THEME } from "@/constants";
import type { MarketIntelligencePanelProps } from "@/types";
import { formatCurrency, formatDateShort } from "@/utils/currency";
import { RefreshCw } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { StatusBadge } from "./status-badge";

export function MarketIntelligencePanel({
  quotes,
  isRefreshing,
  onRefresh,
}: MarketIntelligencePanelProps) {
  const chartData = quotes.map((q) => ({
    commodity: q.commodity,
    priceUsd: q.priceUsd,
  }));

  return (
    <section className="rounded-xl border border-border-hairline bg-card p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-on-surface">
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
          title="Refresh Prices"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border-hairline bg-surface-low text-on-surface transition-colors hover:border-outline hover:bg-surface-high disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw
            className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {quotes.map((quote) => (
          <div
            key={quote.commodity}
            className="rounded-lg border border-border-hairline bg-surface-low p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-on-surface">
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

            <div className="mt-2 flex items-baseline justify-between gap-2">
              <span className="font-sans text-xl font-bold tracking-tight text-on-surface tabular-nums">
                {formatCurrency(quote.priceNgn, "NGN")}
              </span>
              <span className="font-sans text-xs font-semibold text-primary tabular-nums">
                {formatCurrency(quote.priceUsd, "USD")}
              </span>
            </div>

            <div className="mt-2 space-y-0.5 text-[11px] text-on-surface-variant">
              <p>Unit: {quote.unit}</p>
              <p>Source: {quote.source}</p>
              <p className="font-mono text-[10px] text-outline">
                Updated: {formatDateShort(quote.fetchedAt)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {chartData.length > 0 ? (
        <div className="mt-5 h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={CHART_THEME.grid} />
              <XAxis
                dataKey="commodity"
                tick={{ fill: CHART_THEME.textMuted, fontSize: 12 }}
              />
              <YAxis tick={{ fill: CHART_THEME.textMuted, fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: CHART_THEME.tooltipBg,
                  border: "none",
                  borderRadius: "8px",
                  color: "#ffffff",
                  fontSize: "12px",
                }}
              />
              <Bar
                dataKey="priceUsd"
                name="Price (USD/MT)"
                fill={CHART_THEME.primary}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : null}
    </section>
  );
}
