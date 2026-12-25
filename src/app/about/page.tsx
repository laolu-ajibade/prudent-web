import { HeroActions } from "@/components/landing/hero-actions";
import { LandingFooter } from "@/components/landing/landing-footer";
import { PrudentLogo } from "@/components/shared/prudent-logo";
import {
  ArrowRight,
  Building2,
  ClipboardCheck,
  Mail,
  MapPin,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "How Prudent Monitoring independently verifies commercial transactions for investors and investees across agriculture, trading, and mining.",
  alternates: {
    canonical: "/about",
  },
};

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Deal setup & milestones",
    body: "Prudent registers the investee business, assigns the investor, and records deployed capital, expected tonnage, shortfall limits, and delivery checkpoints.",
  },
  {
    step: "02",
    title: "Field inspection & draft evidence",
    body: "Field officers inspect stock, capture weighbridge tickets and photos, and save a draft report. Drafts stay hidden from investors and investees until reviewed.",
  },
  {
    step: "03",
    title: "Verification & automatic alerts",
    body: "Once a reviewer verifies and publishes the report, dashboards update automatically. Any shortfall past the agreed threshold triggers a risk alert.",
  },
  {
    step: "04",
    title: "Mitigation, repayments & audit trail",
    body: "Prudent publishes action steps for both parties, logs principal repayments to recalculate exposure, and preserves an immutable history of any amendments.",
  },
] as const;

export default function AboutPage() {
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

      <main className="mx-auto w-full max-w-[1320px] flex-1 px-6 py-12 sm:px-10 sm:py-16 lg:px-12">
        <section className="max-w-3xl">
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-on-surface sm:text-4xl">
            Independent verification for real-world commercial investments.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-on-surface-variant">
            When an investor finances physical trade like 100 tonnes of sesame,
            soybeans, or lithium they need proof that capital is backed by real
            inventory. Prudent Monitoring acts as the independent referee on the
            ground: counting goods, verifying documents, and sharing one trusted
            record with both sides.
          </p>
        </section>

        <section className="mt-12 overflow-hidden rounded-lg border border-border-hairline bg-card shadow-card">
          <div className="border-b border-border-hairline px-6 py-4">
            <h2 className="text-base font-bold text-on-surface">
              How Our Workflow Works
            </h2>
            <p className="mt-0.5 text-xs text-on-surface-variant">
              Four clear stages from deal creation to principal settlement.
            </p>
          </div>
          <div className="grid grid-cols-1 divide-y divide-border-hairline md:grid-cols-2 md:divide-x md:divide-y-0 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item) => (
              <div key={item.step} className="p-6">
                <span className="font-mono text-xs font-semibold text-secondary">
                  {item.step}
                </span>
                <h3 className="mt-2 text-sm font-bold text-on-surface">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-on-surface-variant">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-12 space-y-6">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-on-surface">
              Three Portals, Clear Responsibilities
            </h2>
            <p className="mt-1 text-sm text-on-surface-variant">
              Every participant sees what they need nothing more, nothing less.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="flex flex-col justify-between rounded-lg border border-border-hairline bg-card p-6 shadow-card">
              <div>
                <div className="flex items-center gap-2.5">
                  <ClipboardCheck
                    className="h-5 w-5 text-primary"
                    aria-hidden="true"
                  />
                  <h3 className="text-base font-bold text-on-surface">
                    Prudent Team (Admin)
                  </h3>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-on-surface-variant">
                  Our internal monitoring team creates investee profiles,
                  assigns deals to investors, conducts physical inspections,
                  uploads supporting evidence, verifies reports before
                  publication, and records principal repayments.
                </p>
              </div>
              <div className="mt-6 border-t border-border-hairline pt-4">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                >
                  <span>Admin sign in</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-lg border border-border-hairline bg-card p-6 shadow-card">
              <div>
                <div className="flex items-center gap-2.5">
                  <Wallet
                    className="h-5 w-5 text-secondary"
                    aria-hidden="true"
                  />
                  <h3 className="text-base font-bold text-on-surface">
                    Investors
                  </h3>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-on-surface-variant">
                  Financial institutions and funds view only the deals they
                  finance. Track total deployed capital, repayments, and
                  outstanding exposure in real time, download verified field
                  evidence, and compare commodity prices against contract
                  margins.
                </p>
              </div>
              <div className="mt-6 border-t border-border-hairline pt-4">
                <Link
                  href="/signup?role=INVESTOR"
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
                >
                  <span>Sign up as Investor</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-lg border border-border-hairline bg-card p-6 shadow-card">
              <div>
                <div className="flex items-center gap-2.5">
                  <Building2
                    className="h-5 w-5 text-secondary"
                    aria-hidden="true"
                  />
                  <h3 className="text-base font-bold text-on-surface">
                    Investees
                  </h3>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-on-surface-variant">
                  Operating businesses track their active facilities, remaining
                  repayment obligations, upcoming milestones, and Prudent&apos;s
                  mitigation guidance. Records belong to the business, while
                  verified reports are shared with authorised investors under
                  contractual terms.
                </p>
              </div>
              <div className="mt-6 border-t border-border-hairline pt-4">
                <Link
                  href="/signup?role=INVESTEE"
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-md border border-border-hairline bg-surface-low px-4 py-2 text-xs font-semibold text-on-surface transition-colors hover:border-outline hover:bg-surface-high"
                >
                  <span>Sign up as Investee</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section
          id="contact"
          className="mt-12 grid grid-cols-1 gap-6 rounded-lg border border-border-hairline bg-card p-6 shadow-card md:grid-cols-12 sm:p-8"
        >
          <div className="md:col-span-6">
            <div className="flex items-center gap-2 text-secondary">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span className="text-xs font-semibold">Contact Prudent</span>
            </div>
            <h2 className="mt-2 text-lg font-bold text-on-surface">
              Need help onboarding an investment or business?
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-on-surface-variant">
              Reach our monitoring operations desk for institutional onboarding,
              verification inquiries, or account support.
            </p>
          </div>

          <div className="flex flex-col justify-center gap-3 border-t border-border-hairline pt-4 text-xs md:col-span-6 md:border-t-0 md:border-l md:pt-0 md:pl-8">
            <div className="flex items-center gap-2.5 text-on-surface">
              <Mail
                className="h-4 w-4 shrink-0 text-on-surface-variant"
                aria-hidden="true"
              />
              <a
                href="mailto:prudent@prudent.com"
                className="font-medium underline decoration-border-hairline underline-offset-4 hover:text-primary"
              >
                prudent@prudent.com
              </a>
            </div>
            <div className="flex items-center gap-2.5 text-on-surface-variant">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Lagos, Nigeria</span>
            </div>
            <div className="pt-1">
              <Link
                href="/privacy"
                className="text-xs font-medium text-primary hover:underline"
              >
                Read our Privacy Policy
              </Link>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
