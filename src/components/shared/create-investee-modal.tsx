"use client";

import { prudentService } from "@/services/api/prudent.service";
import type { CreateInvesteeModalProps } from "@/types";
import { X } from "lucide-react";
import { useState } from "react";

type ProfileKind = "INVESTEE" | "INVESTOR";

export function CreateInvesteeModal({
  isOpen,
  onClose,
  onCreated,
  onToast,
}: CreateInvesteeModalProps) {
  const [profileKind, setProfileKind] = useState<ProfileKind>("INVESTEE");
  const [businessName, setBusinessName] = useState("");
  const [sector, setSector] = useState("Agriculture");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [investorName, setInvestorName] = useState("");
  const [investorCode, setInvestorCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (profileKind === "INVESTEE") {
        await prudentService.createInvestee({
          businessName,
          sector,
          contactName,
          contactEmail,
        });
        setBusinessName("");
        setContactName("");
        setContactEmail("");
        onToast("Investee profile created and invite email sent");
      } else {
        await prudentService.createInvestor({
          name: investorName,
          contactEmail,
          code: investorCode.trim() || undefined,
        });
        setInvestorName("");
        setInvestorCode("");
        setContactEmail("");
        onToast("Investor profile created and invite email sent");
      }
      await onCreated();
      onClose();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : `Failed to create ${profileKind === "INVESTEE" ? "investee" : "investor"}`;
      onToast(msg, true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 p-4">
      <dialog
        open
        aria-labelledby="create-profile-title"
        className="static m-0 w-full max-w-md rounded-xl border border-border-hairline bg-card p-6 shadow-hero"
      >
        <div className="flex items-center justify-between">
          <h2
            id="create-profile-title"
            className="text-base font-bold text-on-surface"
          >
            {profileKind === "INVESTEE"
              ? "Add Investee Profile"
              : "Add Investor Profile"}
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

        <div
          role="tablist"
          aria-label="Profile type"
          className="mt-4 grid grid-cols-2 gap-1 rounded-lg border border-border-hairline bg-surface-low p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={profileKind === "INVESTEE"}
            onClick={() => setProfileKind("INVESTEE")}
            className={`rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              profileKind === "INVESTEE"
                ? "bg-card text-on-surface shadow-card"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Investee
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={profileKind === "INVESTOR"}
            onClick={() => setProfileKind("INVESTOR")}
            className={`rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              profileKind === "INVESTOR"
                ? "bg-card text-on-surface shadow-card"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Investor
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {profileKind === "INVESTEE" ? (
            <>
              <div>
                <label
                  htmlFor="inv-business"
                  className="block text-[11px] font-semibold text-on-surface-variant"
                >
                  Business Name{" "}
                  <span aria-hidden="true" className="text-status-coral-text">
                    *
                  </span>
                </label>
                <input
                  id="inv-business"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Savannah Agro Ltd"
                  className="mt-1 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2 text-xs text-on-surface"
                />
              </div>

              <div>
                <label
                  htmlFor="inv-sector"
                  className="block text-[11px] font-semibold text-on-surface-variant"
                >
                  Sector{" "}
                  <span aria-hidden="true" className="text-status-coral-text">
                    *
                  </span>
                </label>
                <input
                  id="inv-sector"
                  required
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  className="mt-1 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2 text-xs text-on-surface"
                />
              </div>

              <div>
                <label
                  htmlFor="inv-contact-name"
                  className="block text-[11px] font-semibold text-on-surface-variant"
                >
                  Contact Name{" "}
                  <span aria-hidden="true" className="text-status-coral-text">
                    *
                  </span>
                </label>
                <input
                  id="inv-contact-name"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Ibrahim Musa"
                  className="mt-1 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2 text-xs text-on-surface"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label
                  htmlFor="investor-name"
                  className="block text-[11px] font-semibold text-on-surface-variant"
                >
                  Investor / Fund Name{" "}
                  <span aria-hidden="true" className="text-status-coral-text">
                    *
                  </span>
                </label>
                <input
                  id="investor-name"
                  required
                  value={investorName}
                  onChange={(e) => setInvestorName(e.target.value)}
                  placeholder="Zenith Agro Capital"
                  className="mt-1 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2 text-xs text-on-surface"
                />
              </div>

              <div>
                <label
                  htmlFor="investor-code"
                  className="block text-[11px] font-semibold text-on-surface-variant"
                >
                  Investor Code
                </label>
                <input
                  id="investor-code"
                  maxLength={20}
                  value={investorCode}
                  onChange={(e) => setInvestorCode(e.target.value)}
                  placeholder="Auto-generated if left blank (e.g. INV-C)"
                  className="mt-1 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2 font-mono text-xs uppercase text-on-surface"
                />
              </div>
            </>
          )}

          <div>
            <label
              htmlFor="inv-contact-email"
              className="block text-[11px] font-semibold text-on-surface-variant"
            >
              Contact Email{" "}
              <span aria-hidden="true" className="text-status-coral-text">
                *
              </span>
            </label>
            <input
              id="inv-contact-email"
              type="email"
              required
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder={
                profileKind === "INVESTEE"
                  ? "ops@savannahagro.test"
                  : "desk@zenithcapital.test"
              }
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
              {isSubmitting
                ? "Creating..."
                : profileKind === "INVESTEE"
                  ? "Create Investee"
                  : "Create Investor"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
