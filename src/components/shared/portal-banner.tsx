"use client";

import { PORTAL_BANNER_IMAGE_URL } from "@/constants";
import type { PortalBannerProps } from "@/types";
import { formatDateShort } from "@/utils/currency";
import { ArrowRight, Calendar } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export function PortalBanner({
  user,
  roleLabel,
  latestTransaction,
  detailBaseHref,
}: PortalBannerProps) {
  const organizationName =
    user.investorProfile?.name ??
    user.investeeProfile?.businessName ??
    user.name;

  return (
    <section className="relative overflow-hidden rounded-xl border border-border-hairline bg-primary">
      <Image
        src={PORTAL_BANNER_IMAGE_URL}
        alt="Commercial agriculture farmland overview"
        fill
        priority
        sizes="(min-width: 1024px) 1100px, 100vw"
        className="object-cover object-center"
      />
      <div className="relative z-10 flex min-h-[148px] flex-col justify-between gap-4 bg-primary/55 px-5 py-6 sm:min-h-[176px] sm:flex-row sm:items-end sm:px-7 sm:py-8">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-tertiary-container">
            Live Portfolio
          </p>
          <h2 className="mt-1 truncate text-xl font-bold tracking-tight text-white sm:text-2xl">
            {organizationName}
          </h2>
          <p className="mt-0.5 text-xs font-medium text-white/80">
            {roleLabel}
          </p>
        </div>

        {latestTransaction ? (
          <Link
            href={`${detailBaseHref}/${latestTransaction.id}`}
            className="inline-flex w-fit max-w-full shrink-0 items-center gap-2 rounded-lg border border-white/15 bg-primary/80 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-primary"
          >
            <Calendar
              className="h-3.5 w-3.5 shrink-0 text-tertiary-container"
              aria-hidden="true"
            />
            <span className="truncate tabular-nums">
              Latest: {latestTransaction.reference} ·{" "}
              {formatDateShort(latestTransaction.timelineStart)}
            </span>
            <ArrowRight
              className="h-3.5 w-3.5 shrink-0 text-white/70"
              aria-hidden="true"
            />
          </Link>
        ) : (
          <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg border border-white/15 bg-primary/80 px-3.5 py-2 text-xs font-medium text-white/80">
            <Calendar
              className="h-3.5 w-3.5 text-tertiary-container"
              aria-hidden="true"
            />
            <span>No transactions recorded yet</span>
          </div>
        )}
      </div>
    </section>
  );
}
