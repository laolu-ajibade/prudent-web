import { CoverageShowcase } from "@/components/landing/coverage-showcase";
import { FaqSection } from "@/components/landing/faq-section";
import { HeroActions } from "@/components/landing/hero-actions";
import { LandingFooter } from "@/components/landing/landing-footer";
import { PrudentLogo } from "@/components/shared/prudent-logo";
import {
  AlertTriangle,
  ArrowDownRight,
  BarChart3,
  CheckCircle2,
  FileCheck2,
  ShieldCheck,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Transaction Monitoring & Portfolio Intelligence",
  description:
    "Track deployed capital, verify commercial activities, and surface commodity risks in real time.",
};

const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Prudent Monitoring",
  description:
    "Independent transaction monitoring, capital exposure tracking, and commodity market intelligence.",
};

const HERO_PILLARS = [
  "Independent field verification before investor publication",
  "Contractual data isolation across investors and investees",
  "Automated procurement shortfall and commodity price alerts",
];

export default function HomePage() {
  return (
    <main className="flex min-h-dvh flex-col justify-between bg-surface">
      <header className="border-b border-border-hairline bg-card">
        <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between px-6 py-4 sm:px-10 lg:px-12">
          <div className="flex items-center gap-2.5">
            <PrudentLogo />
            <span className="text-base font-bold tracking-tight text-on-surface">
              Prudent Monitoring
            </span>
          </div>
          <HeroActions />
        </div>
      </header>

      <section className="mx-auto w-full max-w-[1320px] px-6 py-14 sm:px-10 sm:py-20 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h1 className="text-3xl font-bold leading-[1.12] tracking-tight text-on-surface sm:text-5xl">
              Verified Commercial Oversight For{" "}
              <span className="text-secondary">Deployed Capital.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-on-surface-variant">
              Prudent Monitoring records independent field inspections, tracks
              principal repayments, and alerts investors to procurement
              shortfalls across agriculture, commodities trading, and mining.
            </p>

            <ul className="mt-6 space-y-2.5">
              {HERO_PILLARS.map((pillar) => (
                <li
                  key={pillar}
                  className="flex items-center gap-2.5 text-sm font-medium text-on-surface"
                >
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-secondary"
                    aria-hidden="true"
                  />
                  <span>{pillar}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="#coverage"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-on-surface bg-card px-5 py-2.5 text-xs font-semibold text-on-surface shadow-[2px_2px_0_0_var(--color-on-surface)] transition-colors hover:bg-surface-low"
              >
                <span>Explore Coverage</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="#faq"
                className="inline-flex min-h-[44px] items-center justify-center px-3 py-2.5 text-xs font-semibold text-on-surface-variant underline decoration-border-hairline underline-offset-4 hover:text-on-surface"
              >
                How Data Ownership Works
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-lg border border-white/10 bg-primary text-white shadow-hero">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-primary-hover/60 px-4 py-3 sm:px-5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-white">
                      Zenith Agro Capital
                    </p>
                    <span className="font-mono text-[11px] text-slate-400">
                      INV-A
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Portfolio Oversight · 2 Active Facilities
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-tertiary-container">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Verified Ledger</span>
                </div>
              </div>

              <div className="grid grid-cols-1 divide-y divide-white/10 border-b border-white/10 sm:grid-cols-12 sm:divide-x sm:divide-y-0">
                <div className="px-4 py-4 sm:col-span-7 sm:px-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-[11px] font-medium text-slate-400">
                      Outstanding Exposure
                    </p>
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                      13.3% repaid
                    </span>
                  </div>
                  <p className="mt-1 font-sans text-2xl font-bold tracking-tight text-white tabular-nums">
                    ₦130,000,000
                  </p>
                  <div
                    className="mt-2.5 h-1.5 w-full overflow-hidden rounded-sm bg-white/10"
                    aria-hidden="true"
                  >
                    <div className="h-full w-[13.3%] bg-tertiary-container" />
                  </div>
                </div>

                <div className="grid grid-cols-2 divide-x divide-white/10 sm:col-span-5 sm:grid-cols-1 sm:divide-x-0 sm:divide-y">
                  <div className="px-4 py-2.5 sm:px-4">
                    <p className="text-[11px] text-slate-400">
                      Capital Deployed
                    </p>
                    <p className="mt-0.5 font-sans text-sm font-bold text-white tabular-nums">
                      ₦150,000,000
                    </p>
                  </div>
                  <div className="px-4 py-2.5 sm:px-4">
                    <p className="text-[11px] text-slate-400">
                      Principal Repaid
                    </p>
                    <p className="mt-0.5 font-sans text-sm font-bold text-tertiary-container tabular-nums">
                      ₦20,000,000
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-12 items-center border-b border-white/10 bg-primary-hover/40 px-4 py-2 text-[11px] font-medium text-slate-400 sm:px-5">
                <div className="col-span-6">Facility</div>
                <div className="col-span-3 text-right">Procurement</div>
                <div className="col-span-3 text-right">Exposure</div>
              </div>

              <div className="divide-y divide-white/10">
                <div className="border-l-2 border-l-rose-400 px-4 py-3.5 sm:px-5">
                  <div className="grid grid-cols-12 items-start gap-2">
                    <div className="col-span-6 min-w-0">
                      <p className="truncate text-xs font-semibold text-white">
                        Alpha Commodities
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                        TXN-2026-001 · Sesame
                      </p>
                    </div>
                    <div className="col-span-3 text-right">
                      <p className="font-mono text-xs font-semibold text-white tabular-nums">
                        80 / 100 MT
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] font-semibold text-rose-400 tabular-nums">
                        -20.0%
                      </p>
                    </div>
                    <div className="col-span-3 text-right">
                      <p className="font-sans text-xs font-bold text-white tabular-nums">
                        ₦80,000,000
                      </p>
                      <p className="mt-0.5 text-[11px] text-rose-400">
                        At Risk
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-1.5 text-[11px] text-rose-400">
                    <AlertTriangle
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      Shortfall exceeds 10% threshold · Field Report v1
                      published
                    </span>
                  </div>
                </div>

                <div className="px-4 py-3.5 sm:px-5">
                  <div className="grid grid-cols-12 items-start gap-2">
                    <div className="col-span-6 min-w-0">
                      <p className="truncate text-xs font-semibold text-white">
                        Horizon Trading
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                        TXN-2026-002 · Soybeans
                      </p>
                    </div>
                    <div className="col-span-3 text-right">
                      <p className="font-mono text-xs font-semibold text-white tabular-nums">
                        108 / 110 MT
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] font-semibold text-tertiary-container tabular-nums">
                        98.2%
                      </p>
                    </div>
                    <div className="col-span-3 text-right">
                      <p className="font-sans text-xs font-bold text-white tabular-nums">
                        ₦50,000,000
                      </p>
                      <p className="mt-0.5 text-[11px] text-tertiary-container">
                        On Track
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-primary-hover/60 px-4 py-2.5 text-[11px] text-slate-400 sm:px-5">
                <span>
                  Est. Portfolio Margin:{" "}
                  <strong className="font-semibold text-tertiary-container tabular-nums">
                    +21.9%
                  </strong>
                </span>
                <span className="font-mono">
                  1 Open Alert · Benchmarks Synced
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CoverageShowcase />

      <section className="bg-surface py-10 sm:py-16 lg:py-20">
        <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-10 lg:px-12">
          <h2 className="text-center text-xl font-bold tracking-tight text-on-surface sm:text-3xl">
            Built For Independent Oversight
          </h2>
          <div className="mt-7 grid grid-cols-1 gap-3 sm:mt-10 sm:gap-4 md:grid-cols-3 md:gap-5">
            <div className="flex items-start gap-3.5 rounded-xl border border-border-hairline bg-card p-4 shadow-card md:block md:p-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-low md:h-auto md:w-auto md:justify-start md:bg-transparent">
                <FileCheck2
                  className="h-5 w-5 text-secondary"
                  aria-hidden="true"
                />
              </span>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-on-surface md:mt-3">
                  Verified Monitoring Records
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-on-surface-variant md:mt-1.5">
                  Draft observations stay internal until reviewed, verified, and
                  published with traceable evidence.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 rounded-xl border border-border-hairline bg-card p-4 shadow-card md:block md:p-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-low md:h-auto md:w-auto md:justify-start md:bg-transparent">
                <ShieldCheck
                  className="h-5 w-5 text-secondary"
                  aria-hidden="true"
                />
              </span>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-on-surface md:mt-3">
                  Contractual Data Isolation
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-on-surface-variant md:mt-1.5">
                  Investors view only their financed transactions, while
                  investees retain full visibility into shared records.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 rounded-xl border border-border-hairline bg-card p-4 shadow-card md:block md:p-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-low md:h-auto md:w-auto md:justify-start md:bg-transparent">
                <BarChart3
                  className="h-5 w-5 text-secondary"
                  aria-hidden="true"
                />
              </span>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-on-surface md:mt-3">
                  Live Market Intelligence
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-on-surface-variant md:mt-1.5">
                  Track prevailing commodity benchmarks and automated deviation
                  alerts against agreed procurement targets.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FaqSection />

      <LandingFooter />

      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized JSON-LD structured data
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(ORGANIZATION_JSON_LD).replace(/</g, "\\u003c"),
        }}
      />
    </main>
  );
}
