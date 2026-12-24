"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";

const FAQ_ITEMS = [
  {
    question: "Who owns the underlying transaction records?",
    answer:
      "Investees own their underlying commercial transaction records. Prudent independently collects, verifies, and maintains these records on their behalf, and shares verified data with authorised investors as a contractual condition of the investment.",
  },
  {
    question: "Can an investee revoke an investor's access?",
    answer:
      "No. While contractual obligations remain in effect, investees can see which investors have access to their records, but cannot unilaterally revoke an authorised investor's visibility.",
  },
  {
    question: "Do draft monitoring reports affect investor metrics?",
    answer:
      "Never. Unverified draft reports stay strictly inside the Prudent Management Portal. Metrics, procurement volumes, and investor dashboards only update after a report is formally verified and published.",
  },
  {
    question: "How are procurement shortfalls detected?",
    answer:
      "Each transaction defines an expected procurement volume and a deviation alert threshold (for example, 10%). When a monitoring report is verified and published, the platform calculates the deviation and automatically raises a risk alert if the threshold is breached.",
  },
  {
    question: "How is commodity pricing sourced and converted?",
    answer:
      "Market benchmarks are fetched from external commodity and FX feeds and converted into NGN/MT equivalents with source and timestamp metadata. When a regional commodity is unavailable on global tickers, clearly labeled reference data supplements the feed.",
  },
  {
    question: "What happens when a principal repayment is recorded?",
    answer:
      "Recording a repayment dynamically recalculates the transaction's outstanding principal and updates the assigned investor's consolidated portfolio exposure in real time, with a full audit log entry.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-card py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <h2 className="text-center text-2xl font-bold tracking-tight text-on-surface sm:text-3xl">
          Questions People Ask
        </h2>

        <div className="mt-10 divide-y divide-border-hairline border-y border-border-hairline">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex min-h-[56px] w-full items-center justify-between gap-4 py-4 text-left text-sm font-medium text-on-surface transition-colors hover:text-primary cursor-pointer"
                >
                  <span>{item.question}</span>
                  {isOpen ? (
                    <Minus
                      className="h-4 w-4 shrink-0 text-outline"
                      aria-hidden="true"
                    />
                  ) : (
                    <Plus
                      className="h-4 w-4 shrink-0 text-outline"
                      aria-hidden="true"
                    />
                  )}
                </button>
                {isOpen ? (
                  <p className="pb-5 pr-8 text-xs leading-relaxed text-on-surface-variant">
                    {item.answer}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
