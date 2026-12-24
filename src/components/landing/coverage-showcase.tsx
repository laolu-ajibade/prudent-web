import {
  Activity,
  BarChart3,
  CheckCircle2,
  Compass,
  FileCheck2,
  Layers,
  Package,
  Scale,
  ShieldCheck,
  Truck,
  Warehouse,
} from "lucide-react";

const METRIC_HIGHLIGHTS = [
  {
    value: "₦210M+",
    label: "capital monitored across active commercial mandates",
    valueColor: "text-primary",
  },
  {
    value: "100%",
    label: "field observations verified before investor publication",
    valueColor: "text-status-mint-text",
  },
  {
    value: "24/7",
    label: "commodity benchmark & shortfall deviation tracking",
    valueColor: "text-tertiary",
  },
];

const ROW_ONE_ITEMS = [
  { label: "White Sesame", icon: Package, badgeClass: "bg-primary text-white" },
  {
    label: "Non-GMO Soybeans",
    icon: Layers,
    badgeClass: "bg-status-mint-text text-white",
  },
  {
    label: "Lithium Concentrate",
    icon: Compass,
    badgeClass: "bg-tertiary text-white",
  },
  {
    label: "Agriculture",
    icon: CheckCircle2,
    badgeClass: "bg-secondary-container text-primary",
  },
  {
    label: "Commodities Trading",
    icon: BarChart3,
    badgeClass: "bg-secondary text-white",
  },
  {
    label: "Mining & Minerals",
    icon: ShieldCheck,
    badgeClass: "bg-tertiary-container text-tertiary",
  },
  {
    label: "General Commerce",
    icon: Activity,
    badgeClass: "bg-status-coral-text text-white",
  },
];

const ROW_TWO_ITEMS = [
  {
    label: "Weighbridge Audits",
    icon: Scale,
    badgeClass: "bg-secondary text-white",
  },
  {
    label: "Warehouse Stocking",
    icon: Warehouse,
    badgeClass: "bg-primary text-white",
  },
  {
    label: "Export Logistics",
    icon: Truck,
    badgeClass: "bg-tertiary-container text-tertiary",
  },
  {
    label: "Verified Reports",
    icon: FileCheck2,
    badgeClass: "bg-status-mint-text text-white",
  },
  {
    label: "Shortfall Alerts",
    icon: Activity,
    badgeClass: "bg-status-coral-text text-white",
  },
  {
    label: "Principal Tracking",
    icon: BarChart3,
    badgeClass: "bg-secondary-container text-primary",
  },
  {
    label: "Milestone Oversight",
    icon: CheckCircle2,
    badgeClass: "bg-tertiary text-white",
  },
];

export function CoverageShowcase() {
  return (
    <section
      id="coverage"
      className="bg-dot-matrix border-y border-border-hairline bg-surface py-10 sm:py-16 lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-10 lg:px-12">
        <h2 className="mx-auto max-w-xl text-center text-xl font-bold tracking-tight text-on-surface sm:text-3xl">
          We Know Where Your Capital Is, And How It Performs
        </h2>

        <div className="mt-7 grid grid-cols-1 gap-3 sm:mt-10 sm:gap-4 md:grid-cols-3 md:gap-5">
          {METRIC_HIGHLIGHTS.map((item) => (
            <div
              key={item.value}
              className="flex items-center justify-between gap-4 rounded-xl border-2 border-on-surface bg-card px-4 py-4 text-left shadow-[3px_3px_0_0_var(--color-on-surface)] md:flex-col md:justify-center md:px-6 md:py-7 md:text-center"
            >
              <span
                className={`min-w-[92px] shrink-0 font-sans text-2xl font-bold tracking-tight tabular-nums sm:min-w-[110px] sm:text-3xl md:min-w-0 md:text-4xl ${item.valueColor}`}
              >
                {item.value}
              </span>
              <p className="flex-1 text-xs leading-relaxed text-on-surface-variant md:mt-1 md:max-w-[220px] md:flex-none">
                {item.label}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-12 text-center text-xs font-semibold text-on-surface">
          Prudent tracks commercial activities and commodities across sectors
          like
        </p>

        <div className="marquee-group mt-5 space-y-3 overflow-hidden">
          <div className="flex w-max gap-3 animate-marquee-left">
            {[...ROW_ONE_ITEMS, ...ROW_ONE_ITEMS].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={`${item.label}-${idx < ROW_ONE_ITEMS.length ? "a" : "b"}`}
                  className="inline-flex shrink-0 items-center gap-2.5 rounded-lg border border-on-surface/80 bg-card py-1.5 pr-4 pl-2 text-xs font-semibold text-on-surface shadow-card"
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-md ${item.badgeClass}`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>

          <div className="flex w-max gap-3 animate-marquee-right">
            {[...ROW_TWO_ITEMS, ...ROW_TWO_ITEMS].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={`${item.label}-${idx < ROW_TWO_ITEMS.length ? "a" : "b"}`}
                  className="inline-flex shrink-0 items-center gap-2.5 rounded-lg border border-on-surface/80 bg-card py-1.5 pr-4 pl-2 text-xs font-semibold text-on-surface shadow-card"
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-md ${item.badgeClass}`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
