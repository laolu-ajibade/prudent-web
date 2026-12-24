"use client";

import { AuditTrailTable } from "@/components/shared/audit-trail-table";
import { PortalHeader } from "@/components/shared/portal-header";
import { ROLE_ROUTES } from "@/constants";
import {
  clearAuthSession,
  getStoredRefreshToken,
  getStoredToken,
  getStoredUser,
} from "@/services/api/client";
import { prudentService } from "@/services/api/prudent.service";
import type { AuditLogItem, AuthUser } from "@/types";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

const AUDIT_PAGE_SIZE = 50;

export default function PrudentAuditTrailPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    isError: boolean;
  } | null>(null);

  const showToast = useCallback((message: string, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const fetchAuditPage = useCallback(
    async (targetPage: number, query: string) => {
      const data = await prudentService.listAuditLogsPage({
        page: targetPage,
        limit: AUDIT_PAGE_SIZE,
        search: query,
      });
      setLogs(data.logs);
      setTotalCount(data.totalCount);
    },
    [],
  );

  useEffect(() => {
    const token = getStoredToken();
    const storedUser = getStoredUser();
    if (!token || !storedUser) {
      router.replace("/login");
      return;
    }
    if (storedUser.role !== "PRUDENT_ADMIN") {
      router.replace(ROLE_ROUTES[storedUser.role]);
      return;
    }
    setUser(storedUser);

    fetchAuditPage(1, "")
      .catch(() => {
        clearAuthSession();
        router.replace("/login");
      })
      .finally(() => setIsLoading(false));
  }, [fetchAuditPage, router]);

  useEffect(() => {
    if (!user) return;
    void fetchAuditPage(page, searchQuery).catch((err: unknown) =>
      showToast(
        err instanceof Error ? err.message : "Failed to load audit trail",
        true,
      ),
    );
  }, [fetchAuditPage, page, searchQuery, showToast, user]);

  const handleExportExcel = async (search: string) => {
    setIsExporting(true);
    try {
      await prudentService.exportAuditLogsExcel(search);
      showToast("Audit trail exported (.xlsx)");
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Failed to export Excel",
        true,
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleLogout = () => {
    const refreshToken = getStoredRefreshToken();
    void prudentService.logout(refreshToken).catch(() => {});
    clearAuthSession();
    router.replace("/login");
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / AUDIT_PAGE_SIZE));

  if (isLoading || !user) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-surface text-xs text-on-surface-variant">
        Loading audit trail...
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-surface">
      <PortalHeader
        user={user}
        title="Audit Trail Register"
        subtitle="Complete activity and verification log across monitored transactions (50 per page)"
        onLogout={handleLogout}
      />

      {toast ? (
        <output
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 block rounded-lg border border-border-hairline bg-card px-4 py-3 text-xs font-semibold shadow-hero"
        >
          <div className="flex items-center gap-2">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                toast.isError ? "bg-error" : "bg-status-mint-text"
              }`}
            />
            <span className="text-on-surface">{toast.message}</span>
          </div>
        </output>
      ) : null}

      <main className="mx-auto w-full max-w-[1320px] space-y-6 px-4 py-4 sm:px-10 sm:py-6 lg:px-12">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/prudent"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Portal</span>
          </Link>
        </div>

        <AuditTrailTable
          logs={logs}
          totalCount={totalCount}
          onExportExcel={handleExportExcel}
          isExporting={isExporting}
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            setPage(1);
          }}
        />

        {totalPages > 1 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-hairline bg-card px-4 py-3 shadow-card">
            <p className="text-xs text-on-surface-variant">
              Page <span className="font-semibold text-on-surface">{page}</span>{" "}
              of{" "}
              <span className="font-semibold text-on-surface">
                {totalPages}
              </span>{" "}
              ({totalCount} total)
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-border-hairline bg-card px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-low disabled:opacity-50 cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-border-hairline bg-card px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-low disabled:opacity-50 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}
