"use client";

import type { PortalHeaderProps } from "@/types";
import { getInitials } from "@/utils/currency";
import { LogOut, Settings } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PrudentLogo } from "./prudent-logo";

const ROLE_LABELS: Record<PortalHeaderProps["user"]["role"], string> = {
  PRUDENT_ADMIN: "Admin",
  INVESTOR: "Investor",
  INVESTEE: "Investee",
};

export function PortalHeader({
  user,
  title,
  subtitle,
  onLogout,
}: PortalHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const initials = getInitials(user.name);
  const roleLabel = ROLE_LABELS[user.role];

  return (
    <header className="sticky top-0 z-30 border-b border-border-hairline bg-card/95 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between gap-4 px-6 py-3.5 sm:px-10 lg:px-12">
        <Link
          href="/"
          aria-label="Go to home"
          className="flex min-w-0 items-center gap-3.5"
        >
          <PrudentLogo />
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight text-on-surface sm:text-lg">
              {title}
            </h1>
            <p className="hidden truncate text-xs text-on-surface-variant sm:block">
              {subtitle}
            </p>
          </div>
        </Link>

        <div ref={menuRef} className="relative">
          <button
            type="button"
            aria-label="Account menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-on-surface bg-primary font-sans text-xs font-bold tracking-tight text-white transition-colors hover:bg-primary-hover cursor-pointer"
          >
            {initials}
          </button>

          {menuOpen ? (
            <div className="absolute right-0 z-40 mt-2 w-56 rounded-xl border border-border-hairline bg-card p-1.5 shadow-hero">
              <div className="border-b border-border-hairline px-3 py-2">
                <p className="truncate text-xs font-bold text-on-surface">
                  {user.name}
                </p>
                <p className="truncate font-mono text-[11px] text-outline">
                  {user.email}
                </p>
                <p className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-secondary">
                  {roleLabel}
                </p>
              </div>
              <div className="py-1">
                <Link
                  href="/settings"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[40px] w-full items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold text-on-surface transition-colors hover:bg-surface-low"
                >
                  <Settings
                    className="h-3.5 w-3.5 text-on-surface-variant"
                    aria-hidden="true"
                  />
                  <span>Settings</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="flex min-h-[40px] w-full items-center gap-2 rounded-md px-3 py-2 text-left text-xs font-semibold text-status-coral-text transition-colors hover:bg-status-coral-bg cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
