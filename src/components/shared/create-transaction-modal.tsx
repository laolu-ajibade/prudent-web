"use client";

import { prudentService } from "@/services/api/prudent.service";
import type { CreateTransactionModalProps } from "@/types";
import { X } from "lucide-react";
import { useState } from "react";

export function CreateTransactionModal({
  isOpen,
  investees,
  investors,
  onClose,
  onCreated,
  onToast,
}: CreateTransactionModalProps) {
  const [investeeId, setInvesteeId] = useState(investees[0]?.id ?? "");
  const [investorId, setInvestorId] = useState(investors[0]?.id ?? "");
  const [commodity, setCommodity] = useState("Sesame");
  const [commercialActivity, setCommercialActivity] = useState("");
  const [capitalDeployedNgn, setCapitalDeployedNgn] = useState("50000000");
  const [expectedProcurementMt, setExpectedProcurementMt] = useState("50");
  const [thresholdPct, setThresholdPct] = useState("10");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const now = new Date();
      const end = new Date(now.getTime() + 90 * 86400 * 1000);
      await prudentService.createTransaction({
        investeeId: investeeId || investees[0]?.id || "",
        investorId: investorId || investors[0]?.id || "",
        commodity,
        commercialActivity,
        capitalDeployedNgn: Number(capitalDeployedNgn),
        expectedProcurementMt: Number(expectedProcurementMt),
        procurementDeviationThresholdPct: Number(thresholdPct),
        timelineStart: now.toISOString(),
        timelineEnd: end.toISOString(),
      });
      onToast("Transaction created and assigned");
      await onCreated();
      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to create transaction";
      onToast(msg, true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 p-4">
      <dialog
        open
        aria-labelledby="create-txn-title"
        className="static m-0 w-full max-w-lg rounded-xl border border-border-hairline bg-card p-6 shadow-hero"
      >
        <div className="flex items-center justify-between">
          <h2
            id="create-txn-title"
            className="text-base font-bold text-on-surface"
          >
            Create Transaction Record
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-outline hover:bg-surface-low cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="txn-investee"
                className="block text-[11px] font-semibold text-on-surface-variant"
              >
                Investee{" "}
                <span aria-hidden="true" className="text-status-coral-text">
                  *
                </span>
              </label>
              <select
                id="txn-investee"
                value={investeeId || investees[0]?.id || ""}
                onChange={(e) => setInvesteeId(e.target.value)}
                className="mt-1 w-full rounded-md border border-border-hairline bg-surface-low py-2 pl-3 pr-9 text-xs text-on-surface"
              >
                {investees.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    {inv.businessName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="txn-investor"
                className="block text-[11px] font-semibold text-on-surface-variant"
              >
                Assigned Investor{" "}
                <span aria-hidden="true" className="text-status-coral-text">
                  *
                </span>
              </label>
              <select
                id="txn-investor"
                value={investorId || investors[0]?.id || ""}
                onChange={(e) => setInvestorId(e.target.value)}
                className="mt-1 w-full rounded-md border border-border-hairline bg-surface-low py-2 pl-3 pr-9 text-xs text-on-surface"
              >
                {investors.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    {inv.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="txn-commodity"
                className="block text-[11px] font-semibold text-on-surface-variant"
              >
                Commodity{" "}
                <span aria-hidden="true" className="text-status-coral-text">
                  *
                </span>
              </label>
              <select
                id="txn-commodity"
                value={commodity}
                onChange={(e) => setCommodity(e.target.value)}
                className="mt-1 w-full rounded-md border border-border-hairline bg-surface-low py-2 pl-3 pr-9 text-xs text-on-surface"
              >
                <option value="Sesame">Sesame</option>
                <option value="Soybeans">Soybeans</option>
                <option value="Lithium">Lithium</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="txn-capital"
                className="block text-[11px] font-semibold text-on-surface-variant"
              >
                Capital Deployed (₦){" "}
                <span aria-hidden="true" className="text-status-coral-text">
                  *
                </span>
              </label>
              <input
                id="txn-capital"
                type="number"
                min="1"
                required
                value={capitalDeployedNgn}
                onChange={(e) => setCapitalDeployedNgn(e.target.value)}
                className="mt-1 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2 text-xs text-on-surface"
              />
            </div>
            <div>
              <label
                htmlFor="txn-mt"
                className="block text-[11px] font-semibold text-on-surface-variant"
              >
                Expected Volume (MT){" "}
                <span aria-hidden="true" className="text-status-coral-text">
                  *
                </span>
              </label>
              <input
                id="txn-mt"
                type="number"
                min="1"
                required
                value={expectedProcurementMt}
                onChange={(e) => setExpectedProcurementMt(e.target.value)}
                className="mt-1 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2 text-xs text-on-surface"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="txn-threshold"
              className="block text-[11px] font-semibold text-on-surface-variant"
            >
              Deviation Alert Threshold (%){" "}
              <span aria-hidden="true" className="text-status-coral-text">
                *
              </span>
            </label>
            <input
              id="txn-threshold"
              type="number"
              min="1"
              max="100"
              required
              value={thresholdPct}
              onChange={(e) => setThresholdPct(e.target.value)}
              className="mt-1 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2 text-xs text-on-surface"
            />
          </div>

          <div>
            <label
              htmlFor="txn-activity"
              className="block text-[11px] font-semibold text-on-surface-variant"
            >
              Commercial Activity{" "}
              <span aria-hidden="true" className="text-status-coral-text">
                *
              </span>
            </label>
            <textarea
              id="txn-activity"
              required
              rows={2}
              value={commercialActivity}
              onChange={(e) => setCommercialActivity(e.target.value)}
              placeholder="Commodity aggregation and export delivery..."
              className="mt-1 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2 text-xs text-on-surface"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-border-hairline bg-card px-4 py-2 text-xs font-semibold text-on-surface hover:bg-surface-low cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? "Creating..." : "Create Transaction"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
