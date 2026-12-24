"use client";

import { PrudentLogo } from "@/components/shared/prudent-logo";
import { prudentService } from "@/services/api/prudent.service";
import Link from "next/link";
import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [devResetToken, setDevResetToken] = useState<string | null>(null);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setIsSubmitting(true);
    try {
      const res = await prudentService.forgotPassword(email);
      setMessage(res.message);
      setDevResetToken(res.devResetToken ?? null);
      setDevCode(res.devCode ?? null);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Unable to process request",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-border-hairline bg-card p-6 shadow-card sm:p-8">
        <div className="flex items-center gap-2.5">
          <PrudentLogo />
          <div>
            <h1 className="text-lg font-bold text-on-surface">
              Reset password
            </h1>
            <p className="text-xs text-on-surface-variant">
              Enter your account email to receive reset instructions.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="forgot-email"
              className="block text-xs font-semibold text-on-surface-variant"
            >
              Email address
            </label>
            <input
              id="forgot-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="mt-1.5 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2.5 text-sm text-on-surface"
            />
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-md bg-status-coral-bg px-3 py-2 text-xs font-medium text-status-coral-text"
            >
              {error}
            </p>
          ) : null}

          {message ? (
            <div className="space-y-2 rounded-md bg-status-mint-bg px-3 py-2.5 text-xs font-medium text-status-mint-text">
              <p>{message}</p>
              {devCode ? (
                <p className="font-mono text-on-surface">
                  Reset code (dev): {devCode}
                </p>
              ) : null}
              {devResetToken ? (
                <Link
                  href={`/reset-password?token=${devResetToken}`}
                  className="inline-block font-semibold text-primary underline"
                >
                  Open reset link
                </Link>
              ) : null}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? "Sending..." : "Send reset instructions"}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between border-t border-border-hairline pt-4 text-xs">
          <Link
            href="/reset-password"
            className="font-semibold text-primary hover:underline"
          >
            Have a reset code?
          </Link>
          <Link
            href="/login"
            className="font-medium text-on-surface-variant hover:underline"
          >
            Back to sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
