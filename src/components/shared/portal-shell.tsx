"use client";

import {
  PORTAL_NAV_ITEMS,
  ROLE_ROUTES,
  SIDEBAR_FEATURE_IMAGE_URL,
} from "@/constants";
import type { PortalNavIconKey, PortalShellProps, UserRole } from "@/types";
import { getInitials } from "@/utils/currency";
import {
  AlertCircle,
  ArrowLeftRight,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  SlidersHorizontal,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { PrudentLogo } from "./prudent-logo";

const ROLE_SUBTITLES: Record<UserRole, string> = {
  PRUDENT_ADMIN: "Management Portal",
  INVESTOR: "Investor Portal",
  INVESTEE: "Investee Portal",
};

function renderNavIcon(icon: PortalNavIconKey, isActive: boolean) {
  const cls = `h-4 w-4 shrink-0 ${
    isActive ? "text-tertiary-container" : "text-white/60"
  }`;
  if (icon === "overview")
    return <LayoutDashboard className={cls} aria-hidden="true" />;
  if (icon === "transactions")
    return <ArrowLeftRight className={cls} aria-hidden="true" />;
  if (icon === "operations")
    return <SlidersHorizontal className={cls} aria-hidden="true" />;
  if (icon === "audit")
    return <ClipboardList className={cls} aria-hidden="true" />;
  return <Settings className={cls} aria-hidden="true" />;
}

function isNavItemActive(pathname: string, href: string): boolean {
  if (pathname === href) return true;
  if (href.endsWith("/transactions") || href.endsWith("/operations")) {
    return pathname.startsWith(`${href}/`);
  }
  return false;
}

export function PortalShell({
  user,
  title,
  onLogout,
  toast,
  actions,
  children,
}: PortalShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  const navItems = PORTAL_NAV_ITEMS[user.role];
  const homeHref = ROLE_ROUTES[user.role];
  const initials = getInitials(user.name);

  const sidebarBody = (
    <div className="flex h-full flex-col justify-between bg-primary text-white">
      <div>
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <Link
            href={homeHref}
            onClick={() => setMobileOpen(false)}
            className="flex min-w-0 items-center gap-3"
          >
            <PrudentLogo />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-tight text-white">
                Prudent
              </p>
              <p className="truncate text-[11px] text-white/60">
                {ROLE_SUBTITLES[user.role]}
              </p>
            </div>
          </Link>
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-white/70 hover:bg-white/10 hover:text-white lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Portal navigation" className="space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const active = isNavItemActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`relative flex min-h-[40px] items-center gap-3 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                  active
                    ? "bg-white/10 font-semibold text-white"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-2 left-0 w-0.5 rounded-r bg-tertiary-container"
                  />
                ) : null}
                {renderNavIcon(item.icon, active)}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 p-3">
        <div className="relative h-44 overflow-hidden rounded-lg border border-white/10">
          <Image
            src={SIDEBAR_FEATURE_IMAGE_URL}
            alt="Young green sprout growing in dark soil"
            fill
            sizes="216px"
            className="object-cover"
          />
          <div className="relative z-10 flex h-full flex-col justify-start bg-black/20 p-3.5">
            <p className="text-sm font-bold leading-snug text-white drop-shadow-sm">
              Growing
              <br />
              Together
            </p>
            <p className="mt-1 text-[11px] font-medium text-white/95 drop-shadow-sm">
              Invest. Farm. Prosper.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-2.5 rounded-md px-2 py-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/10 font-sans text-xs font-semibold text-tertiary-container">
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">
              {user.name}
            </p>
            <p className="truncate font-mono text-[10px] text-white/55">
              {user.email}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            onLogout();
          }}
          className="mt-1 flex min-h-[38px] w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-xs font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-surface">
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-60 lg:border-r lg:border-white/10">
        {sidebarBody}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-primary/60"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] shadow-hero">
            {sidebarBody}
          </aside>
        </div>
      ) : null}

      <div className="min-w-0 lg:pl-60">
        <header className="sticky top-0 z-20 border-b border-border-hairline bg-card">
          <div className="mx-auto flex w-full max-w-[1360px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Open navigation menu"
                onClick={() => setMobileOpen(true)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border-hairline bg-surface-low text-on-surface hover:bg-surface-high lg:hidden cursor-pointer"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-base font-bold tracking-tight text-on-surface sm:text-lg">
                  {title}
                </h1>
              </div>
            </div>

            {actions ? (
              <div className="flex flex-wrap items-center gap-2">{actions}</div>
            ) : null}
          </div>
        </header>

        {toast ? (
          <output
            aria-live="polite"
            className="fixed top-16 right-4 z-50 w-full max-w-md sm:right-8"
          >
            <div
              className={`flex items-start gap-2.5 rounded-md border px-4 py-3 text-xs font-semibold shadow-hero ${
                toast.isError
                  ? "border-status-coral-border bg-status-coral-bg text-status-coral-text"
                  : "border-status-mint-border bg-status-mint-bg text-status-mint-text"
              }`}
            >
              {toast.isError ? (
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
              )}
              <span>{toast.message}</span>
            </div>
          </output>
        ) : null}

        <main className="mx-auto w-full max-w-[1360px] space-y-5 px-4 py-5 sm:px-8 sm:py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
