"use client";

import { clearAuthSession, getStoredUser } from "@/services/api/client";
import type { AuthUser, PortalLoadingStateProps, UserRole } from "@/types";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PortalShell } from "./portal-shell";
import { PrudentLogo } from "./prudent-logo";

function inferRoleFromPathname(pathname: string): UserRole | null {
  if (pathname.startsWith("/prudent")) return "PRUDENT_ADMIN";
  if (pathname.startsWith("/investor")) return "INVESTOR";
  if (pathname.startsWith("/investee")) return "INVESTEE";
  return null;
}

export function PortalLoadingState({
  variant = "dashboard",
  label = "Loading workspace...",
  user: userProp,
  title = "Loading",
}: PortalLoadingStateProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [storedUser, setStoredUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    setStoredUser(getStoredUser());
  }, []);

  const inferredRole = inferRoleFromPathname(pathname);
  const resolvedUser: AuthUser | null =
    userProp ??
    storedUser ??
    (inferredRole
      ? {
          id: "",
          name: "Prudent Portal",
          email: "",
          role: inferredRole,
          investorProfileId: null,
          investeeProfileId: null,
        }
      : null);

  if (variant === "centered" && !resolvedUser) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-surface p-6">
        <PrudentLogo />
        <p className="text-xs font-medium text-on-surface-variant">{label}</p>
      </div>
    );
  }

  const skeletonBody = (
    <div className="space-y-5">
      <div className="flex items-center justify-center gap-3 py-3">
        <PrudentLogo size="sm" />
        <span className="text-xs font-medium text-on-surface-variant">
          {label}
        </span>
      </div>

      {variant === "centered" ? (
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
          <PrudentLogo />
          <p className="text-xs font-medium text-on-surface-variant">{label}</p>
        </div>
      ) : null}

      {variant === "dashboard" ? (
        <>
          <div className="grid grid-cols-2 divide-y divide-border-hairline overflow-hidden rounded-lg border border-border-hairline bg-card lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            <div className="space-y-2 p-5">
              <div className="h-3 w-24 rounded bg-surface-high" />
              <div className="h-6 w-32 rounded bg-surface-low" />
            </div>
            <div className="space-y-2 p-5">
              <div className="h-3 w-24 rounded bg-surface-high" />
              <div className="h-6 w-32 rounded bg-surface-low" />
            </div>
            <div className="space-y-2 p-5">
              <div className="h-3 w-24 rounded bg-surface-high" />
              <div className="h-6 w-32 rounded bg-surface-low" />
            </div>
            <div className="space-y-2 p-5">
              <div className="h-3 w-24 rounded bg-surface-high" />
              <div className="h-6 w-16 rounded bg-surface-low" />
            </div>
          </div>
          <div className="overflow-hidden rounded-lg border border-border-hairline bg-card">
            <div className="h-14 border-b border-border-hairline bg-surface-low/60 px-4" />
            <div className="divide-y divide-border-hairline">
              <div className="h-12 px-4 py-3.5">
                <div className="h-4 w-full rounded bg-surface-low" />
              </div>
              <div className="h-12 px-4 py-3.5">
                <div className="h-4 w-full rounded bg-surface-low" />
              </div>
              <div className="h-12 px-4 py-3.5">
                <div className="h-4 w-full rounded bg-surface-low" />
              </div>
            </div>
          </div>
        </>
      ) : null}

      {variant === "register" ? (
        <div className="overflow-hidden rounded-lg border border-border-hairline bg-card">
          <div className="h-14 border-b border-border-hairline bg-surface-low/60 px-4" />
          <div className="divide-y divide-border-hairline">
            <div className="h-12 px-4 py-3.5">
              <div className="h-4 w-full rounded bg-surface-low" />
            </div>
            <div className="h-12 px-4 py-3.5">
              <div className="h-4 w-full rounded bg-surface-low" />
            </div>
            <div className="h-12 px-4 py-3.5">
              <div className="h-4 w-full rounded bg-surface-low" />
            </div>
            <div className="h-12 px-4 py-3.5">
              <div className="h-4 w-full rounded bg-surface-low" />
            </div>
            <div className="h-12 px-4 py-3.5">
              <div className="h-4 w-full rounded bg-surface-low" />
            </div>
          </div>
        </div>
      ) : null}

      {variant === "detail" ? (
        <div className="space-y-5">
          <div className="h-48 rounded-lg border border-border-hairline bg-card" />
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="h-64 rounded-lg border border-border-hairline bg-card xl:col-span-8" />
            <div className="h-64 rounded-lg border border-border-hairline bg-card xl:col-span-4" />
          </div>
        </div>
      ) : null}
    </div>
  );

  if (resolvedUser) {
    return (
      <PortalShell
        user={resolvedUser}
        title={title}
        onLogout={() => {
          clearAuthSession();
          router.replace("/login");
        }}
      >
        {skeletonBody}
      </PortalShell>
    );
  }

  return (
    <div className="min-h-dvh bg-surface">
      <div className="mx-auto w-full max-w-[1360px] px-4 py-6 sm:px-8">
        {skeletonBody}
      </div>
    </div>
  );
}
