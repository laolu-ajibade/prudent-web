import { HeroActions } from "@/components/landing/hero-actions";
import { LandingFooter } from "@/components/landing/landing-footer";
import { PrudentLogo } from "@/components/shared/prudent-logo";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Prudent Monitoring collects, protects, and shares transaction monitoring records and account data.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-dvh flex-col justify-between bg-surface">
      <header className="border-b border-border-hairline bg-card">
        <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between px-6 py-4 sm:px-10 lg:px-12">
          <Link href="/" className="flex items-center gap-2.5">
            <PrudentLogo />
            <span className="text-base font-bold tracking-tight text-on-surface">
              Prudent Monitoring
            </span>
          </Link>
          <HeroActions />
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12 sm:px-10 sm:py-16">
        <h1 className="text-3xl font-bold tracking-tight text-on-surface">
          Privacy Policy
        </h1>
        <p className="mt-2 font-mono text-xs text-outline">
          Effective Date: 24 December 2026
        </p>

        <div className="mt-8 space-y-8 rounded-lg border border-border-hairline bg-card p-6 text-sm leading-relaxed text-on-surface-variant shadow-card sm:p-8">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-on-surface">
              1. Information We Collect
            </h2>
            <p>
              Prudent Monitoring collects account details (full name, work email
              address, role, and organization profile) alongside commercial
              transaction records, field inspection observations, supporting
              evidence files, milestone updates, and repayment logs recorded in
              connection with monitored investments.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-on-surface">
              2. How We Use &amp; Share Transaction Records
            </h2>
            <p>
              Transaction records belong to the respective investee business and
              are shared strictly with authorised investors as mandated by the
              governing investment agreement. Unverified draft monitoring
              reports remain internal to Prudent&apos;s review team and are
              never shared with investors or investees until verified and
              published.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-on-surface">
              3. Access Control &amp; Security
            </h2>
            <p>
              Every portal session is protected by authenticated access tokens
              and role-based isolation. Investors can only view transactions
              associated with their capital commitments, and investees can only
              view records belonging to their business. Evidence downloads use
              time-limited, permission-checked links, and all material actions
              are recorded in an audit trail.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-on-surface">
              4. Data Retention
            </h2>
            <p>
              Verified monitoring reports, amendment histories, repayment
              records, and audit logs are retained for the duration of active
              contractual obligations and any applicable regulatory or
              audit-compliance period.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-on-surface">
              5. Your Rights &amp; Contact
            </h2>
            <p>
              Account holders may update their profile details from the Settings
              page or contact our operations desk at{" "}
              <a
                href="mailto:prudent@prudent.com"
                className="font-medium text-primary underline underline-offset-4"
              >
                prudent@prudent.com
              </a>{" "}
              for privacy or data-access inquiries.
            </p>
          </section>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
