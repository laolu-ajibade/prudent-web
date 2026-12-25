import { PrudentLogo } from "@/components/shared/prudent-logo";
import Link from "next/link";

const FOOTER_COLUMNS = [
  {
    title: "Platform",
    links: [
      { label: "Sign in", href: "/login" },
      { label: "Create account", href: "/signup" },
      { label: "Reset password", href: "/forgot-password" },
    ],
  },
  {
    title: "Portals",
    links: [
      { label: "Prudent Management", href: "/prudent" },
      { label: "Investor Portal", href: "/investor" },
      { label: "Investee Portal", href: "/investee" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Coverage & Sectors", href: "/#coverage" },
      { label: "Questions", href: "/#faq" },
      { label: "Contact", href: "/about#contact" },
      { label: "Privacy Policy", href: "/privacy" },
    ],
  },
];

export function LandingFooter() {
  return (
    <footer className="bg-dot-matrix border-t border-border-hairline bg-surface py-12">
      <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 gap-10 px-6 sm:px-10 md:grid-cols-12 lg:px-12">
        <div className="md:col-span-5">
          <div className="flex items-center gap-2.5">
            <PrudentLogo size="sm" />
            <span className="text-base font-bold tracking-tight text-on-surface">
              Prudent Monitoring
            </span>
          </div>
          <p className="mt-3 max-w-xs text-xs leading-relaxed text-on-surface-variant">
            Independent transaction verification, capital exposure tracking, and
            commodity risk intelligence for commercial investments.
          </p>
          <p className="mt-4 text-xs text-on-surface-variant">
            <a
              href="mailto:prudent@prudent.com"
              className="underline decoration-border-hairline underline-offset-4 hover:text-primary"
            >
              prudent@prudent.com
            </a>
            <span className="mx-2 text-outline">•</span>
            <span>Lagos, Nigeria</span>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="font-mono text-xs font-semibold text-primary">
                {col.title}
              </h3>
              <ul className="mt-3 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-xs text-on-surface-variant transition-colors hover:text-on-surface"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}
