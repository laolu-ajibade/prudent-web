"use client";

import { MAX_EVIDENCE_FILES_PER_REPORT } from "@/constants";
import { uploadMultipleMediaFiles } from "@/services/api/media.service";
import { prudentService } from "@/services/api/prudent.service";
import type {
  AlertStatus,
  MilestoneStatus,
  PendingStatusChange,
  PrudentActionsPanelProps,
  RecommendationAudience,
  UploadedMediaResult,
} from "@/types";
import {
  CheckCircle2,
  FilePlus2,
  HelpCircle,
  Loader2,
  Pencil,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

type OperationsTabId = "reports" | "repayments" | "milestones" | "risk";

const OPERATIONS_TABS: ReadonlyArray<{
  id: OperationsTabId;
  label: string;
}> = [
  { id: "reports", label: "Reports & Evidence" },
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
  const [draftFiles, setDraftFiles] = useState<UploadedMediaResult[]>([]);
  const [pendingDraftFiles, setPendingDraftFiles] = useState<
    Array<{ key: string; name: string }>
  >([]);
  const [isDraftUploading, setIsDraftUploading] = useState(false);
  const [showDraftTip, setShowDraftTip] = useState(false);
  const [repayAmount, setRepayAmount] = useState("");
  const [repayRef, setRepayRef] = useState("");
  const [recTitle, setRecTitle] = useState("");
  const [recAction, setRecAction] = useState("");
  const [recAudience, setRecAudience] =
    useState<RecommendationAudience>("BOTH");
  const [milestoneTitle, setMilestoneTitle] = useState("");
  const [milestoneDate, setMilestoneDate] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [uploadingDraftId, setUploadingDraftId] = useState<string | null>(null);
  const [stagedEvidenceByDraft, setStagedEvidenceByDraft] = useState<
    Record<string, UploadedMediaResult[]>
  >({});
  const [amendReportId, setAmendReportId] = useState("");
  const [amendSummary, setAmendSummary] = useState("");
  const [amendVolumeMt, setAmendVolumeMt] = useState("");
  const [activeTab, setActiveTab] = useState<OperationsTabId>("reports");
  const [draftToDelete, setDraftToDelete] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
  const [editDraftTitle, setEditDraftTitle] = useState("");
  const [editDraftVolumeMt, setEditDraftVolumeMt] = useState("");
  const [editDraftObs, setEditDraftObs] = useState("");
  const [pendingStatusChange, setPendingStatusChange] =
    useState<PendingStatusChange | null>(null);

  const reportError = (err: unknown, fallback: string) => {
    onToast(err instanceof Error ? err.message : fallback, true);
  };

  useEffect(() => {
    setVerifiedMt(String(detail.verifiedProcurementMt));
  }, [detail.verifiedProcurementMt]);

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
      reportError(err, "Update failed");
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
      reportError(err, "Update failed");
    } finally {
      setIsBusy(false);
    }
  };

  const handleConfirmStatusChange = async () => {
    if (!pendingStatusChange) return;
    if (pendingStatusChange.kind === "MILESTONE") {
      await handleMilestoneStatusChange(
        pendingStatusChange.id,
        pendingStatusChange.toStatus as MilestoneStatus,
      );
    } else {
      await handleAlertStatusChange(
        pendingStatusChange.id,
        pendingStatusChange.toStatus as AlertStatus,
      );
    }
    setPendingStatusChange(null);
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
      reportError(err, "Amendment failed");
    } finally {
      setIsBusy(false);
    }
  };

  const handleSelectDraftFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const incoming = Array.from(fileList);
    const remaining = MAX_EVIDENCE_FILES_PER_REPORT - draftFiles.length;
    if (remaining <= 0) {
      reportError(
        new Error(
          `Maximum ${MAX_EVIDENCE_FILES_PER_REPORT} evidence files allowed per report.`,
        ),
        "Evidence limit reached",
      );
      return;
    }
    if (incoming.length > remaining) {
      reportError(
        new Error(
          `You can attach up to ${MAX_EVIDENCE_FILES_PER_REPORT} evidence files per report (${remaining} remaining).`,
        ),
        "Too many files selected",
      );
      return;
    }

    setPendingDraftFiles(
      incoming.map((file) => ({
        key: `${file.name}-${file.size}-${file.lastModified}`,
        name: file.name,
      })),
    );
    setIsDraftUploading(true);
    try {
      const uploaded = await uploadMultipleMediaFiles(incoming);
      setDraftFiles((prev) => [...prev, ...uploaded]);
      onToast(
        uploaded.length === 1
          ? `Uploaded ${uploaded[0].fileName}`
          : `Uploaded ${uploaded.length} evidence files`,
      );
    } catch (err: unknown) {
      reportError(err, "Evidence upload failed");
    } finally {
      setPendingDraftFiles([]);
      setIsDraftUploading(false);
    }
  };

  const handleCreateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDraftUploading) return;
    setIsBusy(true);
    try {
      await prudentService.createDraftReport({
        transactionId: detail.id,
        title: reportTitle,
        observations: reportObs,
        verifiedVolumeMt: Number(verifiedMt),
        evidenceFiles:
          draftFiles.length > 0
            ? draftFiles.map((uploaded) => ({
                fileName: uploaded.fileName,
                mimeType: uploaded.mimeType,
                sizeBytes: uploaded.sizeBytes,
                r2Key: uploaded.key,
                publicUrl: uploaded.url,
                category: "INSPECTION_REPORT",
              }))
            : undefined,
      });

      setReportTitle("");
      setReportObs("");
      const attachedCount = draftFiles.length;
      setDraftFiles([]);
      onToast(
        attachedCount > 0
          ? `Draft saved with ${attachedCount} evidence ${
              attachedCount === 1 ? "file" : "files"
            }`
          : "Draft monitoring report saved",
      );
      await onRefresh();
    } catch (err: unknown) {
      reportError(err, "Failed to save draft");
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
      reportError(err, "Publish failed");
    } finally {
      setIsBusy(false);
    }
  };

  const handleStageDraftEvidence = async (
    reportId: string,
    fileList: FileList | null,
    existingCount: number,
  ) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const stagedCount = stagedEvidenceByDraft[reportId]?.length ?? 0;
    const remaining =
      MAX_EVIDENCE_FILES_PER_REPORT - existingCount - stagedCount;
    if (remaining <= 0) {
      reportError(
        new Error(
          `Maximum ${MAX_EVIDENCE_FILES_PER_REPORT} evidence files allowed per report.`,
        ),
        "Evidence limit reached",
      );
      return;
    }
    if (files.length > remaining) {
      reportError(
        new Error(
          `You can attach up to ${MAX_EVIDENCE_FILES_PER_REPORT} evidence files per report (${remaining} remaining).`,
        ),
        "Too many files selected",
      );
      return;
    }

    setUploadingDraftId(reportId);
    try {
      const uploadedList = await uploadMultipleMediaFiles(files);
      setStagedEvidenceByDraft((prev) => ({
        ...prev,
        [reportId]: [...(prev[reportId] ?? []), ...uploadedList],
      }));
      onToast(
        uploadedList.length === 1
          ? `Uploaded ${uploadedList[0].fileName} — click Save to attach`
          : `Uploaded ${uploadedList.length} files — click Save to attach`,
      );
    } catch (err: unknown) {
      reportError(err, "Evidence upload failed");
    } finally {
      setUploadingDraftId(null);
    }
  };

  const handleSaveStagedEvidence = async (reportId: string) => {
    const staged = stagedEvidenceByDraft[reportId];
    if (!staged || staged.length === 0) return;
    setIsBusy(true);
    try {
      await prudentService.updateDraftReport(reportId, {
        evidenceFiles: staged.map((uploaded) => ({
          fileName: uploaded.fileName,
          mimeType: uploaded.mimeType,
          sizeBytes: uploaded.sizeBytes,
          r2Key: uploaded.key,
          publicUrl: uploaded.url,
          category: "INSPECTION_REPORT",
        })),
      });
      setStagedEvidenceByDraft((prev) => {
        const next = { ...prev };
        delete next[reportId];
        return next;
      });
      onToast(
        staged.length === 1
          ? `Saved ${staged[0].fileName} to draft`
          : `Saved ${staged.length} evidence files to draft`,
      );
      await onRefresh();
    } catch (err: unknown) {
      reportError(err, "Failed to save evidence to draft");
    } finally {
      setIsBusy(false);
    }
  };

  const handleDeleteEvidence = async (
    reportId: string,
    evidenceId: string,
    fileName: string,
  ) => {
    setIsBusy(true);
    try {
      await prudentService.deleteEvidence(reportId, evidenceId);
      onToast(`Removed ${fileName}`);
      await onRefresh();
    } catch (err: unknown) {
      reportError(err, "Failed to remove evidence");
    } finally {
      setIsBusy(false);
    }
  };

  const handleSaveDraftEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDraftId) return;
    setIsBusy(true);
    try {
      await prudentService.updateDraftReport(editingDraftId, {
        title: editDraftTitle.trim(),
        observations: editDraftObs.trim(),
        verifiedVolumeMt: Number(editDraftVolumeMt),
      });
      setEditingDraftId(null);
      onToast("Draft report updated");
      await onRefresh();
    } catch (err: unknown) {
      reportError(err, "Failed to update draft");
    } finally {
      setIsBusy(false);
    }
  };

  const handleDeleteDraft = async () => {
    if (!draftToDelete) return;
    setIsBusy(true);
    try {
      await prudentService.deleteDraftReport(draftToDelete.id);
      onToast(`Deleted draft "${draftToDelete.title}"`);
      setDraftToDelete(null);
      await onRefresh();
    } catch (err: unknown) {
      reportError(err, "Failed to delete draft");
    } finally {
      setIsBusy(false);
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
      reportError(err, "Repayment failed");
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
      reportError(err, "Failed to save recommendation");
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
      reportError(err, "Failed to add milestone");
    } finally {
      setIsBusy(false);
    }
  };

  const draftReports = detail.reports.filter((r) => r.status === "DRAFT");
  const hasPublishedReports = detail.reports.some(
    (r) => r.status === "VERIFIED_PUBLISHED",
  );

  return (
    <div className="bg-transparent">
      <div
        role="tablist"
        aria-label="Operations sections"
        className="flex items-end overflow-x-auto border-b border-tertiary"
      >
        {OPERATIONS_TABS.map((tab, index) => {
          const isActive = activeTab === tab.id;
          const suffix =
            tab.id === "reports" && draftReports.length > 0
              ? ` (${draftReports.length})`
              : "";
          const isFirst = index === 0;
          const isLast = index === OPERATIONS_TABS.length - 1;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`relative inline-flex min-h-[42px] shrink-0 items-center whitespace-nowrap px-5 py-2.5 text-sm transition-colors cursor-pointer ${
                isActive
                  ? "z-10 -mb-px rounded-t-md border-b border-card bg-card font-semibold text-tertiary"
                  : `bg-surface-high/75 font-normal text-on-surface-variant hover:text-on-surface ${
                      isFirst ? "rounded-tl-md" : ""
                    } ${isLast ? "rounded-tr-md" : ""}`
              }`}
            >
              <span>
                {tab.label}
                {suffix}
              </span>
            </button>
          );
        })}
      </div>

      <div className="rounded-b-lg border-x border-b border-border-hairline bg-card p-5 shadow-card sm:p-6">
        {activeTab === "reports" ? (
          <div className="space-y-4">
            {draftReports.length > 0 ? (
              <div className="space-y-3 rounded-lg border border-border-hairline bg-surface-low p-4">
                <p className="text-xs font-bold text-on-surface">
                  Pending Draft Reports ({draftReports.length})
                </p>
                {draftReports.map((draft) => {
                  const stagedFiles = stagedEvidenceByDraft[draft.id] ?? [];
                  const isThisDraftUploading = uploadingDraftId === draft.id;
                  const isAtLimit =
                    draft.evidenceFiles.length + stagedFiles.length >=
                    MAX_EVIDENCE_FILES_PER_REPORT;
                  return (
                    <div
                      key={draft.id}
                      className="relative flex flex-col gap-3 rounded-md border border-border-hairline bg-card p-3.5 sm:flex-row sm:items-start sm:justify-between"
                    >
                      <button
                        type="button"
                        disabled={isBusy || isThisDraftUploading}
                        onClick={() =>
                          setDraftToDelete({ id: draft.id, title: draft.title })
                        }
                        title={`Delete draft ${draft.title}`}
                        aria-label={`Delete draft ${draft.title}`}
                        className="absolute -top-2.5 -right-2.5 z-20 inline-flex h-6 w-6 items-center justify-center rounded-full border border-status-coral-border bg-card text-status-coral-text shadow-xs transition-colors hover:bg-status-coral-bg disabled:opacity-40 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <div className="min-w-0 flex-1">
                        {editingDraftId === draft.id ? (
                          <form
                            onSubmit={handleSaveDraftEdit}
                            className="space-y-2.5"
                          >
                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                              <div>
                                <label
                                  htmlFor={`edit-draft-title-${draft.id}`}
                                  className="block text-[11px] font-semibold text-on-surface-variant"
                                >
                                  Report Title{" "}
                                  <span
                                    aria-hidden="true"
                                    className="text-status-coral-text"
                                  >
                                    *
                                  </span>
                                </label>
                                <input
                                  id={`edit-draft-title-${draft.id}`}
                                  type="text"
                                  required
                                  minLength={3}
                                  maxLength={160}
                                  disabled={isBusy}
                                  value={editDraftTitle}
                                  onChange={(e) =>
                                    setEditDraftTitle(e.target.value)
                                  }
                                  className="mt-1 w-full rounded-md border border-border-hairline bg-surface-low px-2.5 py-1.5 text-xs text-on-surface"
                                />
                              </div>
                              <div>
                                <label
                                  htmlFor={`edit-draft-mt-${draft.id}`}
                                  className="block text-[11px] font-semibold text-on-surface-variant"
                                >
                                  Verified Volume (MT){" "}
                                  <span
                                    aria-hidden="true"
                                    className="text-status-coral-text"
                                  >
                                    *
                                  </span>
                                </label>
                                <input
                                  id={`edit-draft-mt-${draft.id}`}
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  required
                                  disabled={isBusy}
                                  value={editDraftVolumeMt}
                                  onChange={(e) =>
                                    setEditDraftVolumeMt(e.target.value)
                                  }
                                  className="mt-1 w-full rounded-md border border-border-hairline bg-surface-low px-2.5 py-1.5 font-mono text-xs text-on-surface"
                                />
                              </div>
                            </div>
                            <div>
                              <label
                                htmlFor={`edit-draft-obs-${draft.id}`}
                                className="block text-[11px] font-semibold text-on-surface-variant"
                              >
                                Observations &amp; Findings{" "}
                                <span
                                  aria-hidden="true"
                                  className="text-status-coral-text"
                                >
                                  *
                                </span>
                              </label>
                              <textarea
                                id={`edit-draft-obs-${draft.id}`}
                                rows={2}
                                required
                                minLength={5}
                                maxLength={3000}
                                disabled={isBusy}
                                value={editDraftObs}
                                onChange={(e) =>
                                  setEditDraftObs(e.target.value)
                                }
                                className="mt-1 w-full rounded-md border border-border-hairline bg-surface-low px-2.5 py-1.5 text-xs text-on-surface"
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="submit"
                                disabled={isBusy}
                                className="inline-flex min-h-[34px] items-center justify-center rounded-md bg-primary px-3 py-1 text-xs font-semibold text-white hover:bg-primary-hover disabled:opacity-50 cursor-pointer"
                              >
                                {isBusy ? "Saving..." : "Save Changes"}
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setEditingDraftId(null)}
                                className="inline-flex min-h-[34px] items-center justify-center rounded-md border border-border-hairline bg-card px-3 py-1 text-xs font-semibold text-on-surface hover:bg-surface-low disabled:opacity-50 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        ) : (
                          <>
                            <p className="text-xs font-bold text-on-surface">
                              {draft.title}
                            </p>
                            <p className="mt-0.5 text-[11px] text-on-surface-variant">
                              Draft volume: {draft.verifiedVolumeMt} MT ·{" "}
                              {draft.evidenceFiles.length}/
                              {MAX_EVIDENCE_FILES_PER_REPORT} evidence attached
                            </p>
                          </>
                        )}
                        {draft.evidenceFiles.length > 0 ? (
                          <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
                            {draft.evidenceFiles.map((file) => (
                              <div
                                key={file.id}
                                className="flex min-w-0 items-center justify-between gap-1 rounded border border-border-hairline bg-surface-low px-2 py-0.5 text-[11px] text-on-surface-variant"
                              >
                                <span
                                  title={file.fileName}
                                  className="min-w-0 truncate"
                                >
                                  {file.fileName}
                                </span>
                                <button
                                  type="button"
                                  disabled={isThisDraftUploading || isBusy}
                                  onClick={() =>
                                    void handleDeleteEvidence(
                                      draft.id,
                                      file.id,
                                      file.fileName,
                                    )
                                  }
                                  title={`Delete ${file.fileName}`}
                                  aria-label={`Delete ${file.fileName}`}
                                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-status-coral-text hover:bg-status-coral-bg disabled:opacity-40 cursor-pointer"
                                >
                                  <Trash2
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : null}
                        {stagedFiles.length > 0 ? (
                          <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
                            {stagedFiles.map((file, idx) => (
                              <div
                                key={`${file.key}-${idx}`}
                                className="flex min-w-0 items-center justify-between gap-1 rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] text-amber-800"
                              >
                                <span
                                  title={file.fileName}
                                  className="min-w-0 truncate"
                                >
                                  {file.fileName}
                                </span>
                                <button
                                  type="button"
                                  disabled={isThisDraftUploading || isBusy}
                                  onClick={() =>
                                    setStagedEvidenceByDraft((prev) => ({
                                      ...prev,
                                      [draft.id]: (prev[draft.id] ?? []).filter(
                                        (_, i) => i !== idx,
                                      ),
                                    }))
                                  }
                                  title={`Remove ${file.fileName}`}
                                  aria-label={`Remove ${file.fileName}`}
                                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-status-coral-text hover:bg-status-coral-bg disabled:opacity-40 cursor-pointer"
                                >
                                  <Trash2
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
                        <button
                          type="button"
                          disabled={isBusy || isThisDraftUploading}
                          onClick={() => {
                            if (editingDraftId === draft.id) {
                              setEditingDraftId(null);
                            } else {
                              setEditingDraftId(draft.id);
                              setEditDraftTitle(draft.title);
                              setEditDraftVolumeMt(
                                String(draft.verifiedVolumeMt),
                              );
                              setEditDraftObs(draft.observations);
                            }
                          }}
                          title={`Edit draft ${draft.title}`}
                          aria-label={`Edit draft ${draft.title}`}
                          className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-md border border-border-hairline bg-card text-on-surface hover:bg-surface-low disabled:opacity-50 cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <label
                          className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-md border border-border-hairline bg-card px-3 py-1.5 text-xs font-semibold text-on-surface ${
                            isThisDraftUploading || isAtLimit
                              ? "cursor-not-allowed opacity-50"
                              : "hover:bg-surface-low cursor-pointer"
                          }`}
                        >
                          {isThisDraftUploading ? (
                            <Loader2
                              className="h-3.5 w-3.5 animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <Upload
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          )}
                          <span>
                            {isThisDraftUploading
                              ? "Uploading..."
                              : isAtLimit
                                ? "Max 4 Attached"
                                : "Attach Evidence"}
                          </span>
                          <input
                            type="file"
                            accept="image/*,.pdf,.xlsx,.xls,.csv"
                            multiple
                            className="sr-only"
                            disabled={isThisDraftUploading || isAtLimit}
                            onChange={(e) => {
                              void handleStageDraftEvidence(
                                draft.id,
                                e.target.files,
                                draft.evidenceFiles.length,
                              );
                              e.target.value = "";
                            }}
                          />
                        </label>
                        {stagedFiles.length > 0 ? (
                          <button
                            type="button"
                            disabled={isBusy || isThisDraftUploading}
                            onClick={() =>
                              void handleSaveStagedEvidence(draft.id)
                            }
                            className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-md bg-tertiary px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
                          >
                            <span>
                              {isBusy
                                ? "Saving..."
                                : `Save (${stagedFiles.length})`}
                            </span>
                          </button>
                        ) : null}
                        <button
                          type="button"
                          disabled={isBusy || isThisDraftUploading}
                          onClick={() => handlePublishReport(draft.id)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover disabled:opacity-50 cursor-pointer"
                        >
                          <CheckCircle2
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span>Verify & Publish</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : null}

            <div
              className={`grid grid-cols-1 gap-4 ${
                hasPublishedReports ? "lg:grid-cols-2" : ""
              }`}
            >
              <form
                onSubmit={handleCreateDraft}
                className="relative space-y-3 rounded-lg border border-border-hairline p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-on-surface">
                    <FilePlus2
                      className="h-4 w-4 text-primary"
                      aria-hidden="true"
                    />
                    <span>New Monitoring Report (Draft)</span>
                  </div>

                  <div className="relative shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowDraftTip((prev) => !prev)}
                      onMouseEnter={() => setShowDraftTip(true)}
                      onMouseLeave={() => setShowDraftTip(false)}
                      aria-expanded={showDraftTip}
                      aria-label="Why save as draft first?"
                      className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-2 py-1 text-[11px] font-bold text-white shadow-card transition-colors hover:bg-amber-600 cursor-pointer"
                    >
                      <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Why Draft?</span>
                    </button>

                    {showDraftTip ? (
                      <div
                        role="tooltip"
                        className="absolute top-full right-0 z-30 mt-2 w-72 rounded-lg border border-amber-300 bg-card p-3.5 text-[11px] leading-relaxed text-on-surface shadow-hero sm:w-80"
                      >
                        <p className="font-bold text-amber-700">
                          Why save as Draft before publishing?
                        </p>
                        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-on-surface-variant">
                          <li>
                            <strong className="text-on-surface">
                              Attach evidence safely:
                            </strong>{" "}
                            Saving as draft creates the report record so your
                            weighbridge slips, photos, or PDFs link directly to
                            it.
                          </li>
                          <li>
                            <strong className="text-on-surface">
                              Review before alerts &amp; exposure:
                            </strong>{" "}
                            Drafts stay private to Prudent and don&apos;t update
                            verified tonnage or trigger shortfall alerts until
                            you click <em>Verify &amp; Publish</em>.
                          </li>
                          <li>
                            <strong className="text-on-surface">
                              Edit freely before locking:
                            </strong>{" "}
                            You can edit or delete a draft anytime; once
                            published, changes require a formal Amendment.
                          </li>
                          <li>
                            <strong className="text-on-surface">
                              Version tags (v1, v2, …):
                            </strong>{" "}
                            Every new report starts at <code>v1</code>; amending
                            a published report increments the version and keeps
                            an audit snapshot.
                          </li>
                        </ul>
                      </div>
                    ) : null}
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="rep-title"
                    className="block text-[11px] font-semibold text-on-surface-variant"
                  >
                    Report Title{" "}
                    <span aria-hidden="true" className="text-status-coral-text">
                      *
                    </span>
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
                    Verified Actual Procurement (MT){" "}
                    <span aria-hidden="true" className="text-status-coral-text">
                      *
                    </span>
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
                    Observations & Findings{" "}
                    <span aria-hidden="true" className="text-status-coral-text">
                      *
                    </span>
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
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="block text-[11px] font-semibold text-on-surface-variant">
                      Evidence Files (max {MAX_EVIDENCE_FILES_PER_REPORT})
                    </span>
                    <label
                      className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-border-hairline bg-surface-low px-2.5 py-1 text-[11px] font-semibold text-on-surface ${
                        isBusy ||
                        isDraftUploading ||
                        draftFiles.length >= MAX_EVIDENCE_FILES_PER_REPORT
                          ? "cursor-not-allowed opacity-50"
                          : "hover:bg-surface-high cursor-pointer"
                      }`}
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {draftFiles.length >= MAX_EVIDENCE_FILES_PER_REPORT
                          ? "Max 4 Selected"
                          : "Attach Evidence"}
                      </span>
                      <input
                        type="file"
                        accept="image/*,.pdf,.xlsx,.xls,.csv"
                        multiple
                        className="sr-only"
                        disabled={
                          isBusy ||
                          isDraftUploading ||
                          draftFiles.length >= MAX_EVIDENCE_FILES_PER_REPORT
                        }
                        onChange={(e) => {
                          void handleSelectDraftFiles(e.target.files);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>

                  {draftFiles.length > 0 || pendingDraftFiles.length > 0 ? (
                    <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {draftFiles.map((file, idx) => (
                        <div
                          key={`${file.key}-${idx}`}
                          className="flex min-w-0 items-center justify-between gap-1 rounded border border-border-hairline bg-surface-low px-2 py-1 text-[11px] text-on-surface-variant"
                        >
                          <span
                            title={file.fileName}
                            className="min-w-0 truncate"
                          >
                            {file.fileName}
                          </span>
                          <button
                            type="button"
                            disabled={isBusy || isDraftUploading}
                            onClick={() =>
                              setDraftFiles((prev) =>
                                prev.filter((_, i) => i !== idx),
                              )
                            }
                            aria-label={`Remove ${file.fileName}`}
                            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-status-coral-text hover:bg-status-coral-bg disabled:opacity-40 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                      {pendingDraftFiles.map((pending) => (
                        <div
                          key={pending.key}
                          className="flex min-w-0 items-center gap-1.5 rounded border border-border-hairline bg-surface-low px-2 py-1 text-[11px] text-on-surface-variant"
                        >
                          <Loader2
                            className="h-3 w-3 shrink-0 animate-spin text-primary"
                            aria-hidden="true"
                          />
                          <span
                            title={pending.name}
                            className="min-w-0 truncate"
                          >
                            Uploading {pending.name}...
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>

                <button
                  type="submit"
                  disabled={isBusy || isDraftUploading}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-md bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  {isBusy ? "Saving Draft..." : "Save as Draft"}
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
                      placeholder="New Volume (MT)"
                      className="rounded-md border border-border-hairline bg-surface-low px-3 py-2 text-xs text-on-surface"
                    />
                  </div>
                  <input
                    aria-label="Summary of changes"
                    required
                    value={amendSummary}
                    onChange={(e) => setAmendSummary(e.target.value)}
                    placeholder="Reason for amendment... *"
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
                  Amount (₦){" "}
                  <span aria-hidden="true" className="text-status-coral-text">
                    *
                  </span>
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
                  Reference{" "}
                  <span aria-hidden="true" className="text-status-coral-text">
                    *
                  </span>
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
                  placeholder="Milestone title *"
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
                      onChange={(e) => {
                        const nextStatus = e.target.value as MilestoneStatus;
                        if (nextStatus === m.status) return;
                        setPendingStatusChange({
                          kind: "MILESTONE",
                          id: m.id,
                          title: m.title,
                          fromStatus: m.status,
                          toStatus: nextStatus,
                        });
                      }}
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
                  placeholder="Recommendation title *"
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
                placeholder="Describe mitigation steps... *"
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
                      onChange={(e) => {
                        const nextStatus = e.target.value as AlertStatus;
                        if (nextStatus === a.status) return;
                        setPendingStatusChange({
                          kind: "ALERT",
                          id: a.id,
                          title: a.title,
                          fromStatus: a.status,
                          toStatus: nextStatus,
                        });
                      }}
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

      {pendingStatusChange ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 p-4">
          <dialog
            open
            aria-labelledby="confirm-status-title"
            className="static m-0 w-full max-w-md rounded-lg border border-border-hairline bg-card p-6 shadow-hero"
          >
            <div className="flex items-start justify-between gap-3">
              <h3
                id="confirm-status-title"
                className="text-base font-bold text-on-surface"
              >
                Confirm Status Change
              </h3>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setPendingStatusChange(null)}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-outline hover:bg-surface-low cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-on-surface-variant">
              Change status for{" "}
              <strong className="text-on-surface">
                {pendingStatusChange.title}
              </strong>{" "}
              from{" "}
              <strong className="text-on-surface">
                {pendingStatusChange.fromStatus.replace(/_/g, " ")}
              </strong>{" "}
              to{" "}
              <strong className="text-on-surface">
                {pendingStatusChange.toStatus.replace(/_/g, " ")}
              </strong>
              ?
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setPendingStatusChange(null)}
                className="inline-flex min-h-[38px] items-center justify-center rounded-md border border-border-hairline bg-card px-4 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-low disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleConfirmStatusChange()}
                className="inline-flex min-h-[38px] items-center justify-center rounded-md bg-primary px-4 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover disabled:opacity-50 cursor-pointer"
              >
                {isBusy ? "Updating..." : "Confirm Change"}
              </button>
            </div>
          </dialog>
        </div>
      ) : null}

      {draftToDelete ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 p-4">
          <dialog
            open
            aria-labelledby="delete-draft-title"
            className="static m-0 w-full max-w-md rounded-lg border border-border-hairline bg-card p-6 shadow-hero"
          >
            <div className="flex items-start justify-between gap-3">
              <h3
                id="delete-draft-title"
                className="text-base font-bold text-on-surface"
              >
                Delete Draft Report
              </h3>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setDraftToDelete(null)}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-outline hover:bg-surface-low cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-on-surface-variant">
              Are you sure you want to delete{" "}
              <strong className="text-on-surface">{draftToDelete.title}</strong>{" "}
              and any attached draft evidence? This cannot be undone.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setDraftToDelete(null)}
                className="inline-flex min-h-[38px] items-center justify-center rounded-md border border-border-hairline bg-card px-4 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-low disabled:opacity-50 cursor-pointer"
              >
                Keep Draft
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleDeleteDraft()}
                className="inline-flex min-h-[38px] items-center justify-center rounded-md bg-status-coral-text px-4 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {isBusy ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </dialog>
        </div>
      ) : null}
    </div>
  );
}
