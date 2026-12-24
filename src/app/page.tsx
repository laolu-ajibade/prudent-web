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
  TrendingUp,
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

          <div className="relative lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border-2 border-on-surface bg-card shadow-[6px_6px_0_0_var(--color-on-surface)]">
              <div className="flex items-center justify-between gap-2 border-b border-on-surface bg-primary px-4 py-3 text-white sm:px-5 sm:py-3.5">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-tertiary-container">
                    LIVE PORTFOLIO TELEMETRY
                  </p>
                  <p className="text-sm font-bold">
                    Zenith Agro Capital — Investor Overview
                  </p>
                </div>
                <span className="shrink-0 rounded-md bg-tertiary-container px-2.5 py-1 font-mono text-[11px] font-bold text-tertiary">
                  VERIFIED
                </span>
              </div>

              <div className="space-y-4 p-4 sm:p-5">
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  <div className="min-w-0 rounded-lg border border-border-hairline bg-surface-low p-3 sm:p-3.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant sm:text-[11px]">
                      Outstanding
                    </p>
                    <p className="mt-1 font-sans text-[15px] font-bold tracking-tight text-on-surface tabular-nums sm:text-2xl">
                      ₦130,000,000
                    </p>
                  </div>
                  <div className="min-w-0 rounded-lg border border-border-hairline bg-surface-low p-3 sm:p-3.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant sm:text-[11px]">
                      Principal Repaid
                    </p>
                    <p className="mt-1 font-sans text-[15px] font-bold tracking-tight text-secondary tabular-nums sm:text-2xl">
                      ₦20,000,000
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-status-coral-border bg-status-coral-bg p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <AlertTriangle
                        className="h-4 w-4 shrink-0 text-status-coral-text"
                        aria-hidden="true"
                      />
                      <span className="text-xs font-bold text-on-surface">
                        TXN-2026-001 • Alpha Commodities (Sesame)
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-bold text-status-coral-text tabular-nums">
                      -20.0%
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-on-surface-variant">
                    Verified 80 MT vs 100 MT expected — exceeds 10% alert
                    threshold.
                  </p>
                </div>

                <div className="space-y-2 border-t border-border-hairline pt-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-on-surface">
                      TXN-2026-002 • Horizon Trading (Soybeans)
                    </span>
                    <span className="shrink-0 whitespace-nowrap font-mono font-bold text-status-mint-text tabular-nums">
                      108 / 110 MT
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-on-surface">
                      TXN-2026-003 • Meridian Minerals (Lithium)
                    </span>
                    <span className="shrink-0 whitespace-nowrap font-mono font-bold text-status-mint-text tabular-nums">
                      12 / 12 MT
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 inline-flex items-center gap-2.5 rounded-xl border-2 border-on-surface bg-tertiary-container px-4 py-2.5 shadow-[4px_4px_0_0_var(--color-on-surface)] sm:absolute sm:-right-3 sm:-bottom-5 sm:mt-0">
              <TrendingUp
                className="h-4 w-4 text-tertiary"
                aria-hidden="true"
              />
              <span className="text-xs font-bold text-tertiary tabular-nums">
                Estimated Margin +21.9% • Benchmark Synced
              </span>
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
