"use client";

import { uploadMediaFile } from "@/services/api/media.service";
import { prudentService } from "@/services/api/prudent.service";
import type {
  AlertStatus,
  EvidenceCategory,
  MilestoneStatus,
  PrudentActionsPanelProps,
  RecommendationAudience,
} from "@/types";
import {
  Banknote,
  CheckCircle2,
  FilePlus2,
  Flag,
  ShieldAlert,
  Upload,
} from "lucide-react";
import { useState } from "react";

type OperationsTabId = "reports" | "repayments" | "milestones" | "risk";

const OPERATIONS_TABS: ReadonlyArray<{
  id: OperationsTabId;
  label: string;
}> = [
  { id: "reports", label: "Reports" },
  { id: "repayments", label: "Repayments" },
  { id: "milestones", label: "Milestones" },
  { id: "risk", label: "Risk & Mitigation" },
];

export function PrudentActionsPanel({
  detail,
  onRefresh,
  onToast,
}: PrudentActionsPanelProps) {
  const [reportTitle, setReportTitle] = useState("");
  const [reportObs, setReportObs] = useState("");
  const [verifiedMt, setVerifiedMt] = useState(
    String(detail.verifiedProcurementMt),
  );
  const [repayAmount, setRepayAmount] = useState("");
  const [repayRef, setRepayRef] = useState("");
  const [recTitle, setRecTitle] = useState("");
  const [recAction, setRecAction] = useState("");
  const [recAudience, setRecAudience] =
    useState<RecommendationAudience>("BOTH");
  const [milestoneTitle, setMilestoneTitle] = useState("");
  const [milestoneDate, setMilestoneDate] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [amendReportId, setAmendReportId] = useState("");
  const [amendSummary, setAmendSummary] = useState("");
  const [amendVolumeMt, setAmendVolumeMt] = useState("");
  const [activeTab, setActiveTab] = useState<OperationsTabId>("reports");

  const handleMilestoneStatusChange = async (
    milestoneId: string,
    status: MilestoneStatus,
  ) => {
    setIsBusy(true);
    try {
      await prudentService.updateMilestone(detail.id, milestoneId, status);
      onToast("Milestone status updated");
      await onRefresh();
    } catch (err: unknown) {
      onToast(err instanceof Error ? err.message : "Update failed", true);
    } finally {
      setIsBusy(false);
    }
  };

  const handleAlertStatusChange = async (
    alertId: string,
    status: AlertStatus,
  ) => {
    setIsBusy(true);
    try {
      await prudentService.updateAlertStatus(alertId, status);
      onToast("Alert status updated");
      await onRefresh();
    } catch (err: unknown) {
      onToast(err instanceof Error ? err.message : "Update failed", true);
    } finally {
      setIsBusy(false);
    }
  };

  const handleAmendReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amendReportId) return;
    setIsBusy(true);
    try {
      await prudentService.amendReport(amendReportId, {
        summaryOfChanges: amendSummary,
        verifiedVolumeMt: amendVolumeMt ? Number(amendVolumeMt) : undefined,
      });
      setAmendReportId("");
      setAmendSummary("");
      setAmendVolumeMt("");
      onToast("Published report amended with audit trail");
      await onRefresh();
    } catch (err: unknown) {
      onToast(err instanceof Error ? err.message : "Amendment failed", true);
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBusy(true);
    try {
      await prudentService.createDraftReport({
        transactionId: detail.id,
        title: reportTitle,
        observations: reportObs,
        verifiedVolumeMt: Number(verifiedMt),
      });
      setReportTitle("");
      setReportObs("");
      onToast("Draft monitoring report saved");
      await onRefresh();
    } catch (err: unknown) {
      onToast(
        err instanceof Error ? err.message : "Failed to save draft",
        true,
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handlePublishReport = async (reportId: string) => {
    setIsBusy(true);
    try {
      const res = await prudentService.publishReport(reportId);
      onToast(
        res.generatedAlertId
          ? "Report verified & published — deviation alert generated"
          : "Report verified & published",
      );
      await onRefresh();
    } catch (err: unknown) {
      onToast(err instanceof Error ? err.message : "Publish failed", true);
    } finally {
      setIsBusy(false);
    }
  };

  const handleUploadEvidence = async (
    reportId: string,
    file: File | undefined,
    category: EvidenceCategory,
  ) => {
    if (!file) return;
    setIsUploading(true);
    try {
      const uploaded = await uploadMediaFile(file);
      await prudentService.attachEvidence(reportId, {
        fileName: uploaded.fileName,
        mimeType: uploaded.mimeType,
        sizeBytes: uploaded.sizeBytes,
        r2Key: uploaded.key,
        publicUrl: uploaded.url,
        category,
      });
      onToast(`Uploaded ${uploaded.fileName}`);
      await onRefresh();
    } catch (err: unknown) {
      onToast(
        err instanceof Error ? err.message : "Evidence upload failed",
        true,
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleRecordRepayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBusy(true);
    try {
      await prudentService.recordRepayment(detail.id, {
        amountNgn: Number(repayAmount),
        paidAt: new Date().toISOString(),
        reference: repayRef,
      });
      setRepayAmount("");
      setRepayRef("");
      onToast("Principal repayment recorded");
      await onRefresh();
    } catch (err: unknown) {
      onToast(err instanceof Error ? err.message : "Repayment failed", true);
    } finally {
      setIsBusy(false);
    }
  };

  const handleAddRecommendation = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBusy(true);
    try {
      await prudentService.createRecommendation({
        transactionId: detail.id,
        targetAudience: recAudience,
        title: recTitle,
        mitigationAction: recAction,
      });
      setRecTitle("");
      setRecAction("");
      onToast("Recommendation published");
      await onRefresh();
    } catch (err: unknown) {
      onToast(
        err instanceof Error ? err.message : "Failed to save recommendation",
        true,
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBusy(true);
    try {
      await prudentService.addMilestone(detail.id, {
        title: milestoneTitle,
        targetDate: new Date(milestoneDate).toISOString(),
      });
      setMilestoneTitle("");
      setMilestoneDate("");
      onToast("Milestone added");
      await onRefresh();
    } catch (err: unknown) {
      onToast(
        err instanceof Error ? err.message : "Failed to add milestone",
        true,
      );
    } finally {
      setIsBusy(false);
    }
  };

  const draftReports = detail.reports.filter((r) => r.status === "DRAFT");
  const hasPublishedReports = detail.reports.some(
    (r) => r.status === "VERIFIED_PUBLISHED",
  );

  const renderTabIcon = (id: OperationsTabId) => {
    if (id === "reports") {
      return <FilePlus2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    }
    if (id === "repayments") {
      return <Banknote className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    }
    if (id === "milestones") {
      return <Flag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    }
    return <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  };

  return (
    <div className="space-y-4 rounded-xl border border-border-hairline bg-card p-4 shadow-card sm:p-5">
      <div className="flex flex-col gap-3 border-b border-border-hairline pb-4 lg:flex-row lg:items-center lg:justify-between">
        <h2 className="text-base font-bold text-on-surface">
          Prudent Operations
        </h2>

        <div
          role="tablist"
          aria-label="Operations sections"
          className="flex gap-1 overflow-x-auto rounded-lg border border-border-hairline bg-surface-low p-1"
        >
          {OPERATIONS_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const suffix =
              tab.id === "reports" && draftReports.length > 0
                ? ` (${draftReports.length})`
                : "";
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? "border border-border-hairline bg-card text-on-surface shadow-2xs"
                    : "border border-transparent text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {renderTabIcon(tab.id)}
                <span>
                  {tab.label}
                  {suffix}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === "reports" ? (
        <div className="space-y-4">
          {draftReports.length > 0 ? (
            <div className="space-y-3 rounded-lg border border-border-hairline bg-surface-low p-4">
              <p className="text-xs font-bold text-on-surface">
                Pending Draft Reports ({draftReports.length})
              </p>
              {draftReports.map((draft) => (
                <div
                  key={draft.id}
                  className="flex flex-col gap-3 rounded-md border border-border-hairline bg-card p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-xs font-bold text-on-surface">
                      {draft.title}
                    </p>
                    <p className="text-[11px] text-on-surface-variant">
                      Draft volume: {draft.verifiedVolumeMt} MT •{" "}
                      {draft.evidenceFiles.length} evidence file(s)
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-border-hairline bg-card px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-low cursor-pointer">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {isUploading ? "Uploading..." : "Attach Evidence"}
                      </span>
                      <input
                        type="file"
                        className="sr-only"
                        disabled={isUploading}
                        onChange={(e) =>
                          handleUploadEvidence(
                            draft.id,
                            e.target.files?.[0],
                            "INSPECTION_REPORT",
                          )
                        }
                      />
                    </label>
                    <button
                      type="button"
                      disabled={isBusy || isUploading}
                      onClick={() => handlePublishReport(draft.id)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover disabled:opacity-50 cursor-pointer"
                    >
                      <CheckCircle2
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      <span>Verify & Publish</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          <div
            className={`grid grid-cols-1 gap-4 ${
              hasPublishedReports ? "lg:grid-cols-2" : ""
            }`}
          >
            <form
              onSubmit={handleCreateDraft}
              className="space-y-3 rounded-lg border border-border-hairline p-4"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-on-surface">
                <FilePlus2
                  className="h-4 w-4 text-primary"
                  aria-hidden="true"
                />
                <span>New Monitoring Report (Draft)</span>
              </div>
              <div>
                <label
                  htmlFor="rep-title"
                  className="block text-[11px] font-semibold text-on-surface-variant"
                >
                  Report Title
                </label>
                <input
                  id="rep-title"
                  required
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                  placeholder="Site Inspection & Weighbridge Audit"
                  className="mt-1 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2 text-xs text-on-surface"
                />
              </div>
              <div>
                <label
                  htmlFor="rep-mt"
                  className="block text-[11px] font-semibold text-on-surface-variant"
                >
                  Verified Actual Procurement (MT)
                </label>
                <input
                  id="rep-mt"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={verifiedMt}
                  onChange={(e) => setVerifiedMt(e.target.value)}
                  className="mt-1 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2 text-xs text-on-surface"
                />
              </div>
              <div>
                <label
                  htmlFor="rep-obs"
                  className="block text-[11px] font-semibold text-on-surface-variant"
                >
                  Observations & Findings
                </label>
                <textarea
                  id="rep-obs"
                  required
                  rows={2}
                  value={reportObs}
                  onChange={(e) => setReportObs(e.target.value)}
                  className="mt-1 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2 text-xs text-on-surface"
                />
              </div>
              <button
                type="submit"
                disabled={isBusy}
                className="inline-flex min-h-[40px] items-center justify-center rounded-md bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover disabled:opacity-50 cursor-pointer"
              >
                Save Draft Report
              </button>
            </form>

            {hasPublishedReports ? (
              <form
                onSubmit={handleAmendReport}
                className="space-y-3 rounded-lg border border-border-hairline p-4"
              >
                <p className="text-xs font-bold text-on-surface">
                  Amend Published Report (Creates Audit Snapshot)
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <select
                    aria-label="Select published report"
                    required
                    value={amendReportId}
                    onChange={(e) => setAmendReportId(e.target.value)}
                    className="rounded-md border border-border-hairline bg-surface-low py-2 pl-3 pr-9 text-xs text-on-surface sm:col-span-2"
                  >
                    <option value="">Select published report...</option>
                    {detail.reports
                      .filter((r) => r.status === "VERIFIED_PUBLISHED")
                      .map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.title} (v{r.version})
                        </option>
                      ))}
                  </select>
                  <input
                    aria-label="Updated verified volume (MT)"
                    type="number"
                    step="0.01"
                    min="0"
                    value={amendVolumeMt}
                    onChange={(e) => setAmendVolumeMt(e.target.value)}
                    placeholder="New Volume (MT, optional)"
                    className="rounded-md border border-border-hairline bg-surface-low px-3 py-2 text-xs text-on-surface"
                  />
                </div>
                <input
                  aria-label="Summary of changes"
                  required
                  value={amendSummary}
                  onChange={(e) => setAmendSummary(e.target.value)}
                  placeholder="Reason for amendment..."
                  className="w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2 text-xs text-on-surface"
                />
                <button
                  type="submit"
                  disabled={isBusy}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-md border border-border-hairline bg-card px-4 py-2 text-xs font-semibold text-on-surface hover:bg-surface-low disabled:opacity-50 cursor-pointer"
                >
                  Amend Published Report
                </button>
              </form>
            ) : null}
          </div>
        </div>
      ) : null}

      {activeTab === "repayments" ? (
        <form
          onSubmit={handleRecordRepayment}
          className="space-y-3 rounded-lg border border-border-hairline p-4"
        >
          <p className="text-xs font-bold text-on-surface">
            Record Principal Repayment
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="repay-amt"
                className="block text-[11px] font-semibold text-on-surface-variant"
              >
                Amount (₦)
              </label>
              <input
                id="repay-amt"
                type="number"
                min="1"
                required
                value={repayAmount}
                onChange={(e) => setRepayAmount(e.target.value)}
                className="mt-1 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2 text-xs text-on-surface"
              />
            </div>
            <div>
              <label
                htmlFor="repay-ref"
                className="block text-[11px] font-semibold text-on-surface-variant"
              >
                Reference
              </label>
              <input
                id="repay-ref"
                required
                value={repayRef}
                onChange={(e) => setRepayRef(e.target.value)}
                placeholder="REP-2026-003"
                className="mt-1 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2 text-xs text-on-surface"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={isBusy}
            className="inline-flex min-h-[40px] items-center justify-center rounded-md bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover disabled:opacity-50 cursor-pointer"
          >
            Record Repayment
          </button>
        </form>
      ) : null}

      {activeTab === "milestones" ? (
        <div
          className={`grid grid-cols-1 gap-4 ${
            detail.milestones.length > 0 ? "lg:grid-cols-2" : ""
          }`}
        >
          <form
            onSubmit={handleAddMilestone}
            className="space-y-3 rounded-lg border border-border-hairline p-4"
          >
            <p className="text-xs font-bold text-on-surface">Add Milestone</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                aria-label="Milestone title"
                required
                value={milestoneTitle}
                onChange={(e) => setMilestoneTitle(e.target.value)}
                placeholder="Milestone title"
                className="w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2 text-xs text-on-surface"
              />
              <input
                aria-label="Milestone target date"
                type="date"
                required
                value={milestoneDate}
                onChange={(e) => setMilestoneDate(e.target.value)}
                className="w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2 text-xs text-on-surface"
              />
            </div>
            <button
              type="submit"
              disabled={isBusy}
              className="inline-flex min-h-[40px] items-center justify-center rounded-md border border-border-hairline bg-card px-4 py-2 text-xs font-semibold text-on-surface hover:bg-surface-low disabled:opacity-50 cursor-pointer"
            >
              Add Milestone
            </button>
          </form>

          {detail.milestones.length > 0 ? (
            <div className="space-y-2 rounded-lg border border-border-hairline p-4">
              <p className="text-xs font-bold text-on-surface">
                Update Milestone Status
              </p>
              {detail.milestones.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="truncate text-on-surface-variant">
                    {m.title}
                  </span>
                  <select
                    aria-label={`Status for ${m.title}`}
                    disabled={isBusy}
                    value={m.status}
                    onChange={(e) =>
                      handleMilestoneStatusChange(
                        m.id,
                        e.target.value as MilestoneStatus,
                      )
                    }
                    className="shrink-0 rounded-md border border-border-hairline bg-surface-low py-1.5 pl-2.5 pr-9 text-xs text-on-surface"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="IN_PROGRESS">IN PROGRESS</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="DELAYED">DELAYED</option>
                  </select>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {activeTab === "risk" ? (
        <div
          className={`grid grid-cols-1 gap-4 ${
            detail.riskAlerts.length > 0 ? "lg:grid-cols-2" : ""
          }`}
        >
          <form
            onSubmit={handleAddRecommendation}
            className="space-y-3 rounded-lg border border-border-hairline p-4"
          >
            <p className="text-xs font-bold text-on-surface">
              Publish Mitigation Recommendation
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                aria-label="Recommendation title"
                required
                value={recTitle}
                onChange={(e) => setRecTitle(e.target.value)}
                placeholder="Recommendation title"
                className="rounded-md border border-border-hairline bg-surface-low px-3 py-2 text-xs text-on-surface sm:col-span-2"
              />
              <select
                aria-label="Target audience"
                value={recAudience}
                onChange={(e) =>
                  setRecAudience(e.target.value as RecommendationAudience)
                }
                className="rounded-md border border-border-hairline bg-surface-low py-2 pl-3 pr-9 text-xs text-on-surface"
              >
                <option value="BOTH">Investor & Investee</option>
                <option value="INVESTOR">Investor Only</option>
                <option value="INVESTEE">Investee Only</option>
              </select>
            </div>
            <textarea
              aria-label="Mitigation action"
              required
              rows={2}
              value={recAction}
              onChange={(e) => setRecAction(e.target.value)}
              placeholder="Describe mitigation steps..."
              className="w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2 text-xs text-on-surface"
            />
            <button
              type="submit"
              disabled={isBusy}
              className="inline-flex min-h-[40px] items-center justify-center rounded-md bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover disabled:opacity-50 cursor-pointer"
            >
              Publish Recommendation
            </button>
          </form>

          {detail.riskAlerts.length > 0 ? (
            <div className="space-y-2 rounded-lg border border-border-hairline p-4">
              <p className="text-xs font-bold text-on-surface">
                Update Risk Alert Status
              </p>
              {detail.riskAlerts.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="truncate text-on-surface-variant">
                    {a.title}
                  </span>
                  <select
                    aria-label={`Alert status for ${a.title}`}
                    disabled={isBusy}
                    value={a.status}
                    onChange={(e) =>
                      handleAlertStatusChange(
                        a.id,
                        e.target.value as AlertStatus,
                      )
                    }
                    className="shrink-0 rounded-md border border-border-hairline bg-surface-low py-1.5 pl-2.5 pr-9 text-xs text-on-surface"
                  >
                    <option value="OPEN">OPEN</option>
                    <option value="ACKNOWLEDGED">ACKNOWLEDGED</option>
                    <option value="RESOLVED">RESOLVED</option>
                  </select>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
