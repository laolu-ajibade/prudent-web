import type { PortalLoadingStateProps } from "@/types";
import { PrudentLogo } from "./prudent-logo";

export function PortalLoadingState({
  variant = "dashboard",
  label = "Loading workspace...",
}: PortalLoadingStateProps) {
  if (variant === "centered") {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-surface p-6">
        <PrudentLogo />
        <p className="text-xs font-medium text-on-surface-variant">{label}</p>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-surface">
      <div className="mx-auto w-full max-w-[1360px] space-y-5 px-4 py-6 sm:px-8">
        <div className="flex items-center justify-center gap-3 py-3">
          <PrudentLogo size="sm" />
          <span className="text-xs font-medium text-on-surface-variant">
            {label}
          </span>
        </div>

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
    </div>
  );
}
