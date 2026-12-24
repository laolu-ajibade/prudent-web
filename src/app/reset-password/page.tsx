"use client";

import { PrudentLogo } from "@/components/shared/prudent-logo";
import { prudentService } from "@/services/api/prudent.service";
import { evaluatePasswordStrength } from "@/utils/password";
import { Check, Eye, EyeOff, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tokenFromUrl = searchParams.get("token") ?? "";

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordCheck = useMemo(
    () => evaluatePasswordStrength(newPassword),
    [newPassword],
  );
  const passwordsMatch =
    confirmPassword.length > 0 && newPassword === confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!passwordCheck.isValid) {
      setError("Please satisfy all password requirements.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await prudentService.resetPassword(
        tokenFromUrl
          ? { token: tokenFromUrl, newPassword }
          : { email, code, newPassword },
      );
      setMessage(res.message);
      setTimeout(() => router.replace("/login"), 1200);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Password reset failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      {!tokenFromUrl ? (
        <>
          <div>
            <label
              htmlFor="reset-email"
              className="block text-xs font-semibold text-on-surface-variant"
            >
              Email address
            </label>
            <input
              id="reset-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2.5 text-sm text-on-surface"
            />
          </div>
          <div>
            <label
              htmlFor="reset-code"
              className="block text-xs font-semibold text-on-surface-variant"
            >
              6-digit reset code from email
            </label>
            <input
              id="reset-code"
              required
              maxLength={6}
              pattern="\d{6}"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
              className="mt-1.5 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2.5 font-mono text-sm tracking-widest text-on-surface"
            />
          </div>
        </>
      ) : null}

      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="reset-password"
            className="block text-xs font-semibold text-on-surface-variant"
          >
            New password
          </label>
          {newPassword.length > 0 ? (
            <span
              className={`text-[11px] font-bold ${
                passwordCheck.label === "Strong"
                  ? "text-secondary"
                  : passwordCheck.label === "Fair"
                    ? "text-primary"
                    : "text-status-coral-text"
              }`}
            >
              {passwordCheck.label}
            </span>
          ) : null}
        </div>
        <div className="relative mt-1.5">
          <input
            id="reset-password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-md border border-border-hairline bg-surface-low py-2.5 pr-10 pl-3 text-sm text-on-surface"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 text-outline hover:text-on-surface cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {newPassword.length > 0 ? (
          <ul className="mt-2 space-y-1 rounded-md border border-border-hairline bg-surface-low p-3">
            {passwordCheck.rules.map((rule) => (
              <li
                key={rule.id}
                className={`flex items-center gap-1.5 text-[11px] ${
                  rule.passed
                    ? "font-medium text-secondary"
                    : "text-on-surface-variant"
                }`}
              >
                {rule.passed ? (
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <X
                    className="h-3.5 w-3.5 shrink-0 text-outline"
                    aria-hidden="true"
                  />
                )}
                <span>{rule.label}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="reset-confirm-password"
          className="block text-xs font-semibold text-on-surface-variant"
        >
          Confirm new password
        </label>
        <input
          id="reset-confirm-password"
          type={showPassword ? "text" : "password"}
          required
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="mt-1.5 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2.5 text-sm text-on-surface"
        />
        {confirmPassword.length > 0 ? (
          <p
            className={`mt-1 text-[11px] font-medium ${
              passwordsMatch ? "text-secondary" : "text-status-coral-text"
            }`}
          >
            {passwordsMatch ? "Passwords match" : "Passwords do not match"}
          </p>
        ) : null}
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
        <p className="rounded-md bg-status-mint-bg px-3 py-2 text-xs font-medium text-status-mint-text">
          {message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting || !passwordCheck.isValid || !passwordsMatch}
        className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-50 cursor-pointer"
      >
        {isSubmitting ? "Updating..." : "Update password"}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-border-hairline bg-card p-6 shadow-card sm:p-8">
        <div className="flex items-center gap-2.5">
          <PrudentLogo />
          <div>
            <h1 className="text-lg font-bold text-on-surface">
              Set a new password
            </h1>
            <p className="text-xs text-on-surface-variant">
              Choose a strong password for your account.
            </p>
          </div>
        </div>

        <Suspense
          fallback={
            <p className="mt-6 text-xs text-on-surface-variant">Loading...</p>
          }
        >
          <ResetPasswordForm />
        </Suspense>

        <div className="mt-5 border-t border-border-hairline pt-4 text-center text-xs">
          <Link
            href="/login"
            className="font-medium text-primary hover:underline"
          >
            Back to sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
