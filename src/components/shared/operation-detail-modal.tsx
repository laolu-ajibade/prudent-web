"use client";

import { prudentService } from "@/services/api/prudent.service";
import type {
  EvidenceFileItem,
  OperationDetailModalProps,
  OperationType,
  ReportStatus,
} from "@/types";
import { formatCurrency, formatDateShort } from "@/utils/currency";
import {
  ArrowUpRight,
  Download,
  Eye,
  FileText,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { StatusBadge } from "./status-badge";
import { useToast } from "./toast-provider";

const DRAFT_REPORT_STATUS: ReportStatus = "DRAFT";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const OPERATION_TYPE_LABELS: Record<OperationType, string> = {
  REPORT: "Monitoring Report",
  REPAYMENT: "Principal Repayment",
  MILESTONE: "Milestone",
  RISK_ALERT: "Risk Alert",
  RECOMMENDATION: "Mitigation Recommendation",
};

function stripVersionSuffix(title: string): string {
  return title.replace(/\s*\(v\d+\)$/i, "");
}

export function OperationDetailModal({
  item,
  detailBaseHref,
  onClose,
  onDownloadEvidence,
  onUpdateDraftReport,
  onDeleteDraftReport,
  onDeleteDraftEvidence,
}: OperationDetailModalProps) {
  const { showError } = useToast();
  const [previewUrls, setPreviewUrls] = useState<Record<string, string>>({});
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [evidenceToDelete, setEvidenceToDelete] =
    useState<EvidenceFileItem | null>(null);
  const [previewingFile, setPreviewingFile] = useState<EvidenceFileItem | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editVerifiedMt, setEditVerifiedMt] = useState("");
  const [editObservations, setEditObservations] = useState("");

  useEffect(() => {
    setIsEditing(false);
    setIsConfirmingDelete(false);
    setEvidenceToDelete(null);
    setPreviewingFile(null);
    setIsSubmitting(false);
    if (item) {
      setEditTitle(stripVersionSuffix(item.title));
      setEditVerifiedMt(String(item.verifiedVolumeMt ?? 0));
      setEditObservations(item.summary);
    }
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (previewingFile) {
          setPreviewingFile(null);
          return;
        }
        onClose();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [item, onClose, previewingFile]);

  useEffect(() => {
    const files = item?.evidenceFiles;
    if (!files || files.length === 0) {
      setPreviewUrls({});
      return;
    }

    let cancelled = false;
    const loadPreviews = async () => {
      const entries = await Promise.all(
        files.map(async (file) => {
          try {
            const res = await prudentService.getEvidenceDownloadUrl(file.id);
            return [file.id, res.downloadUrl] as const;
          } catch {
            return null;
          }
        }),
      );
      if (cancelled) return;
      const next: Record<string, string> = {};
      for (const entry of entries) {
        if (entry) next[entry[0]] = entry[1];
      }
      setPreviewUrls(next);
    };

    void loadPreviews();
    return () => {
      cancelled = true;
    };
  }, [item]);

  if (!item) return null;

  const isEditableDraft =
    item.type === "REPORT" && item.status === DRAFT_REPORT_STATUS;
  const canEditDraft = isEditableDraft && Boolean(onUpdateDraftReport);
  const canDeleteDraft = isEditableDraft && Boolean(onDeleteDraftReport);
  const canDeleteEvidence = isEditableDraft && Boolean(onDeleteDraftEvidence);

  const handleSaveDraft = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!onUpdateDraftReport) return;

    const parsedVolume = Number(editVerifiedMt);
    if (Number.isNaN(parsedVolume) || parsedVolume < 0) {
      showError("Verified volume must be 0 or greater.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onUpdateDraftReport(item.id, {
        title: editTitle.trim(),
        observations: editObservations.trim(),
        verifiedVolumeMt: parsedVolume,
      });
      setIsEditing(false);
    } catch (err: unknown) {
      showError(err, "Failed to update draft report.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!onDeleteDraftReport) return;
    setIsSubmitting(true);
    try {
      await onDeleteDraftReport(item.id);
    } catch (err: unknown) {
      showError(err, "Failed to delete draft report.");
      setIsConfirmingDelete(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDeleteEvidence = async () => {
    if (!onDeleteDraftEvidence || !evidenceToDelete) return;
    setIsSubmitting(true);
    try {
      await onDeleteDraftEvidence(
        item.id,
        evidenceToDelete.id,
        evidenceToDelete.fileName,
      );
      setEvidenceToDelete(null);
    } catch (err: unknown) {
      showError(err, "Failed to delete evidence file.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 p-4">
      <dialog
        open
        aria-labelledby="op-detail-title"
        className="static m-0 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-border-hairline bg-card p-6 shadow-hero"
      >
        <div className="flex items-start justify-between gap-4 border-b border-border-hairline pb-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-tertiary">
              {OPERATION_TYPE_LABELS[item.type]}
            </p>
            <h2
              id="op-detail-title"
              className="mt-1 text-base font-bold text-on-surface"
            >
              {item.title}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {canEditDraft && !isEditing && !isConfirmingDelete ? (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setIsEditing(true);
                }}
                aria-label="Edit draft report"
                title="Edit draft report"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-outline hover:bg-surface-low hover:text-on-surface disabled:opacity-50 cursor-pointer"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
            {canDeleteDraft && !isEditing && !isConfirmingDelete ? (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setIsConfirmingDelete(true);
                }}
                aria-label="Delete draft report"
                title="Delete draft report"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-status-coral-text hover:bg-status-coral-bg disabled:opacity-50 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-outline hover:bg-surface-low cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 rounded-md border border-border-hairline bg-surface-low p-3.5 text-xs sm:grid-cols-4">
          <div>
            <span className="block text-[11px] text-on-surface-variant">
              Transaction
            </span>
            <span className="font-mono font-semibold text-primary">
              {item.transactionReference}
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-on-surface-variant">
              Counterparty
            </span>
            <span className="font-medium text-on-surface">
              {item.investeeName}
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-on-surface-variant">
              Date
            </span>
            <span className="font-mono text-on-surface">
              {formatDateShort(item.occurredAt)}
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-on-surface-variant">
              Status
            </span>
            <div className="mt-0.5">
              <StatusBadge
                status={item.severity ?? item.status}
                variant="inline"
              />
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-4 text-xs">
          {item.type === "REPORT" ? (
            <>
              {isEditing ? (
                <form
                  id="edit-draft-report-form"
                  onSubmit={handleSaveDraft}
                  className="space-y-3 rounded-md border border-border-hairline bg-surface-low p-4"
                >
                  <div>
                    <label
                      htmlFor="edit-draft-title"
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
                      id="edit-draft-title"
                      type="text"
                      required
                      minLength={3}
                      maxLength={160}
                      disabled={isSubmitting}
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="mt-1 w-full rounded-md border border-border-hairline bg-card px-3 py-2 text-xs text-on-surface disabled:opacity-60"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="edit-draft-volume"
                      className="block text-[11px] font-semibold text-on-surface-variant"
                    >
                      Verified Actual Procurement (MT){" "}
                      <span
                        aria-hidden="true"
                        className="text-status-coral-text"
                      >
                        *
                      </span>
                    </label>
                    <input
                      id="edit-draft-volume"
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      disabled={isSubmitting}
                      value={editVerifiedMt}
                      onChange={(e) => setEditVerifiedMt(e.target.value)}
                      className="mt-1 w-full rounded-md border border-border-hairline bg-card px-3 py-2 font-mono text-xs text-on-surface disabled:opacity-60"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="edit-draft-observations"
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
                      id="edit-draft-observations"
                      rows={4}
                      required
                      minLength={5}
                      maxLength={3000}
                      disabled={isSubmitting}
                      value={editObservations}
                      onChange={(e) => setEditObservations(e.target.value)}
                      className="mt-1 w-full rounded-md border border-border-hairline bg-card px-3 py-2 text-xs leading-relaxed text-on-surface disabled:opacity-60"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => {
                        setIsEditing(false);
                        setEditTitle(stripVersionSuffix(item.title));
                        setEditVerifiedMt(String(item.verifiedVolumeMt ?? 0));
                        setEditObservations(item.summary);
                      }}
                      className="inline-flex min-h-[38px] items-center justify-center rounded-md border border-border-hairline bg-card px-3.5 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-low disabled:opacity-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex min-h-[38px] items-center justify-center rounded-md bg-primary px-4 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover disabled:opacity-50 cursor-pointer"
                    >
                      {isSubmitting ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="flex flex-wrap gap-6 text-on-surface-variant">
                    <span>
                      Verified Volume:{" "}
                      <strong className="font-mono text-on-surface">
                        {item.verifiedVolumeMt ?? 0} MT
                      </strong>
                    </span>
                    {item.authorName ? (
                      <span>
                        Author:{" "}
                        <strong className="text-on-surface">
                          {item.authorName}
                        </strong>
                      </span>
                    ) : null}
                  </div>

                  <div>
                    <p className="font-semibold text-on-surface">
                      Observations &amp; Findings
                    </p>
                    <p className="mt-1 leading-relaxed text-on-surface-variant">
                      {item.summary}
                    </p>
                  </div>
                </>
              )}

              {item.evidenceFiles && item.evidenceFiles.length > 0 ? (
                <div>
                  <p className="font-semibold text-on-surface">
                    Attached Evidence ({item.evidenceFiles.length})
                  </p>
                  <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {item.evidenceFiles.map((file) => {
                      const previewUrl = previewUrls[file.id];
                      const isImage = file.mimeType.startsWith("image/");
                      const isPdf = file.mimeType === "application/pdf";
                      const handleConfirmDeleteEvidence = async () => {
                        if (!onDeleteDraftEvidence || !evidenceToDelete) return;
                        setIsSubmitting(true);
                        try {
                          await onDeleteDraftEvidence(
                            item.id,
                            evidenceToDelete.id,
                            evidenceToDelete.fileName,
                          );
                          setEvidenceToDelete(null);
                        } catch (err: unknown) {
                          showError(err, "Failed to delete evidence file.");
                        } finally {
                          setIsSubmitting(false);
                        }
                      };

                      return (
                        <div
                          key={file.id}
                          className="relative overflow-hidden rounded-md border border-border-hairline bg-surface-low"
                        >
                          {canDeleteEvidence ? (
                            <button
                              type="button"
                              disabled={isSubmitting}
                              onClick={() => {
                                setIsConfirmingDelete(false);
                                setEvidenceToDelete(file);
                              }}
                              aria-label={`Delete ${file.fileName}`}
                              title={`Delete ${file.fileName}`}
                              className="absolute top-2 right-2 z-10 inline-flex h-7 w-7 items-center justify-center text-status-coral-text transition-opacity hover:opacity-75 disabled:opacity-40 cursor-pointer"
                            >
                              <X
                                className="h-4 w-4"
                                strokeWidth={2.5}
                                aria-hidden="true"
                              />
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => setPreviewingFile(file)}
                            aria-label={`Preview ${file.fileName}`}
                            className="group relative block w-full border-b border-border-hairline bg-card text-left cursor-pointer"
                          >
                            {isImage && previewUrl ? (
                              <img
                                src={previewUrl}
                                alt={file.fileName}
                                className="h-32 w-full object-cover"
                              />
                            ) : isPdf && previewUrl ? (
                              <iframe
                                src={previewUrl}
                                title={file.fileName}
                                className="pointer-events-none h-32 w-full bg-card"
                              />
                            ) : (
                              <div className="flex h-20 items-center justify-center bg-card text-outline">
                                <FileText
                                  className="h-6 w-6"
                                  aria-hidden="true"
                                />
                              </div>
                            )}
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 flex items-center justify-center bg-on-surface/20 opacity-90 transition-opacity group-hover:bg-on-surface/35 group-hover:opacity-100"
                            >
                              <Eye
                                className="h-6 w-6 text-white"
                                strokeWidth={2.25}
                              />
                            </span>
                          </button>

                          <div className="flex items-center justify-between gap-2 px-3 py-2">
                            <div className="min-w-0">
                              <p className="truncate text-xs font-medium text-on-surface">
                                {file.fileName}
                              </p>
                              <p className="text-[11px] text-outline">
                                {formatFileSize(file.sizeBytes)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => void onDownloadEvidence(file)}
                              aria-label={`Download ${file.fileName}`}
                              title={`Download ${file.fileName}`}
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-primary transition-opacity hover:opacity-75 cursor-pointer"
                            >
                              <Download
                                className="h-4 w-4"
                                strokeWidth={2.5}
                                aria-hidden="true"
                              />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {item.amendments && item.amendments.length > 0 ? (
                <div className="border-t border-border-hairline pt-3">
                  <p className="font-semibold text-on-surface">
                    Amendment History
                  </p>
                  <div className="mt-1.5 space-y-1 text-[11px] text-on-surface-variant">
                    {item.amendments.map((am) => (
                      <p key={am.id}>
                        {formatDateShort(am.createdAt)} by {am.editorName}:{" "}
                        {am.summaryOfChanges}
                      </p>
                    ))}
                  </div>
                </div>
              ) : null}
            </>
          ) : null}

          {item.type === "REPAYMENT" ? (
            <div className="space-y-3">
              <div>
                <p className="text-[11px] text-on-surface-variant">
                  Repayment Amount
                </p>
                <p className="mt-0.5 font-sans text-lg font-bold text-status-mint-text tabular-nums">
                  {formatCurrency(item.amountNgn ?? 0)}
                </p>
              </div>
              <div>
                <p className="font-semibold text-on-surface">Notes</p>
                <p className="mt-1 text-on-surface-variant">{item.summary}</p>
              </div>
            </div>
          ) : null}

          {item.type === "MILESTONE" ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-6 text-on-surface-variant">
                {item.targetDate ? (
                  <span>
                    Target Date:{" "}
                    <strong className="font-mono text-on-surface">
                      {formatDateShort(item.targetDate)}
                    </strong>
                  </span>
                ) : null}
                <span>
                  Completed:{" "}
                  <strong className="font-mono text-on-surface">
                    {item.completedAt ? formatDateShort(item.completedAt) : "—"}
                  </strong>
                </span>
              </div>
              <div>
                <p className="font-semibold text-on-surface">Description</p>
                <p className="mt-1 leading-relaxed text-on-surface-variant">
                  {item.summary}
                </p>
              </div>
            </div>
          ) : null}

          {item.type === "RISK_ALERT" ? (
            <div>
              <p className="font-semibold text-on-surface">Alert Details</p>
              <p className="mt-1 leading-relaxed text-on-surface-variant">
                {item.summary}
              </p>
            </div>
          ) : null}

          {item.type === "RECOMMENDATION" ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-6 text-on-surface-variant">
                <span>
                  Audience:{" "}
                  <strong className="font-mono text-on-surface">
                    {item.targetAudience ?? item.status}
                  </strong>
                </span>
                {item.authorName ? (
                  <span>
                    Published by:{" "}
                    <strong className="text-on-surface">
                      {item.authorName}
                    </strong>
                  </span>
                ) : null}
              </div>
              <div>
                <p className="font-semibold text-on-surface">
                  Mitigation Action
                </p>
                <p className="mt-1 leading-relaxed text-on-surface-variant">
                  {item.summary}
                </p>
              </div>
            </div>
          ) : null}
        </div>

        {evidenceToDelete ? (
          <div className="mt-5 rounded-md border border-status-coral-border bg-status-coral-bg p-3.5 text-xs">
            <p className="font-semibold text-status-coral-text">
              Delete Evidence File
            </p>
            <p className="mt-1 text-on-surface-variant">
              Are you sure you want to delete{" "}
              <strong className="text-on-surface">
                {evidenceToDelete.fileName}
              </strong>
              ? This cannot be undone.
            </p>
            <div className="mt-3 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setEvidenceToDelete(null)}
                className="inline-flex min-h-[36px] items-center justify-center rounded-md border border-border-hairline bg-card px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-low disabled:opacity-50 cursor-pointer"
              >
                Keep File
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleConfirmDeleteEvidence()}
                className="inline-flex min-h-[36px] items-center justify-center rounded-md bg-status-coral-text px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        ) : null}

        {isConfirmingDelete ? (
          <div className="mt-5 rounded-md border border-status-coral-border bg-status-coral-bg p-3.5 text-xs">
            <p className="font-semibold text-status-coral-text">
              Delete Draft Report
            </p>
            <p className="mt-1 text-on-surface-variant">
              Are you sure you want to delete{" "}
              <strong className="text-on-surface">{item.title}</strong> and any
              attached evidence? This cannot be undone.
            </p>
            <div className="mt-3 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setIsConfirmingDelete(false);
                }}
                className="inline-flex min-h-[36px] items-center justify-center rounded-md border border-border-hairline bg-card px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-low disabled:opacity-50 cursor-pointer"
              >
                Keep Draft
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex min-h-[36px] items-center justify-center rounded-md bg-status-coral-text px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        ) : null}

        <div className="mt-6 flex items-center justify-between border-t border-border-hairline pt-4">
          <Link
            href={`${detailBaseHref}/${item.transactionId}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-tertiary hover:underline"
          >
            <span>View Parent Transaction</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </dialog>

      {previewingFile ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-on-surface/75 p-4">
          <button
            type="button"
            aria-label="Close preview"
            onClick={() => setPreviewingFile(null)}
            className="fixed inset-0 cursor-default"
          />
          <dialog
            open
            aria-label={`Preview ${previewingFile.fileName}`}
            className="relative z-10 m-0 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-border-hairline bg-card p-0 shadow-hero"
          >
            <div className="flex items-center justify-between gap-3 border-b border-border-hairline px-4 py-3">
              <p className="min-w-0 truncate text-xs font-semibold text-on-surface">
                {previewingFile.fileName}
              </p>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => void onDownloadEvidence(previewingFile)}
                  aria-label={`Download ${previewingFile.fileName}`}
                  title={`Download ${previewingFile.fileName}`}
                  className="inline-flex h-8 w-8 items-center justify-center text-primary transition-opacity hover:opacity-75 cursor-pointer"
                >
                  <Download
                    className="h-4 w-4"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewingFile(null)}
                  aria-label="Close preview"
                  className="inline-flex h-8 w-8 items-center justify-center text-on-surface transition-opacity hover:opacity-75 cursor-pointer"
                >
                  <X className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="flex min-h-[300px] flex-1 items-center justify-center overflow-auto bg-surface-low p-4">
              {previewingFile.mimeType.startsWith("image/") &&
              previewUrls[previewingFile.id] ? (
                <img
                  src={previewUrls[previewingFile.id]}
                  alt={previewingFile.fileName}
                  className="max-h-[75vh] w-auto rounded object-contain"
                />
              ) : previewingFile.mimeType === "application/pdf" &&
                previewUrls[previewingFile.id] ? (
                <iframe
                  src={previewUrls[previewingFile.id]}
                  title={previewingFile.fileName}
                  className="h-[75vh] w-full rounded bg-card"
                />
              ) : (
                <div className="space-y-2 text-center text-xs text-on-surface-variant">
                  <FileText
                    className="mx-auto h-10 w-10 text-outline"
                    aria-hidden="true"
                  />
                  <p>
                    Inline preview is not available for this file type. Use the
                    download icon above to open it.
                  </p>
                </div>
              )}
            </div>
          </dialog>
        </div>
      ) : null}
    </div>
  );
}
