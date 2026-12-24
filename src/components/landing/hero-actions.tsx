"use client";

import { ROLE_ROUTES } from "@/constants";
import { getStoredToken, getStoredUser } from "@/services/api/client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export function HeroActions() {
  const [portalHref, setPortalHref] = useState<string | null>(null);

  useEffect(() => {
    const token = getStoredToken();
    const user = getStoredUser();
    if (token && user) {
      setPortalHref(ROLE_ROUTES[user.role]);
    }
  }, []);

  if (portalHref) {
    return (
      <Link
        href={portalHref}
        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
      >
        <span>Go to App</span>
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/login"
        className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-border-hairline bg-card px-4 py-2 text-xs font-semibold text-on-surface transition-colors hover:border-outline hover:bg-surface-low"
      >
        Sign in
      </Link>
      <Link
        href="/signup"
        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
      >
        <span>Sign up</span>
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}
