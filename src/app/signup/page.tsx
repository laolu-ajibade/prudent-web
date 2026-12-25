"use client";

import { AuthSplitLayout } from "@/components/shared/auth-split-layout";
import { PrudentLogo } from "@/components/shared/prudent-logo";
import { ROLE_ROUTES } from "@/constants";
import { saveAuthSession } from "@/services/api/client";
import { prudentService } from "@/services/api/prudent.service";
import { evaluatePasswordStrength } from "@/utils/password";
import { Check, Eye, EyeOff, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

export default function SignupPage() {
  const router = useRouter();
  const [step, setStep] = useState<"register" | "verify">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<"INVESTOR" | "INVESTEE">("INVESTOR");

  useEffect(() => {
    const paramRole = new URLSearchParams(window.location.search).get("role");
    if (paramRole === "INVESTOR" || paramRole === "INVESTEE") {
      setRole(paramRole);
    }
  }, []);
  const [organizationName, setOrganizationName] = useState("");
  const [sector, setSector] = useState("Agriculture");
  const [otp, setOtp] = useState("");
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordCheck = useMemo(
    () => evaluatePasswordStrength(password),
    [password],
  );
  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!passwordCheck.isValid) {
      setError("Please satisfy all password requirements before continuing.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await prudentService.signup({
        name,
        email,
        password,
        role,
        organizationName,
        sector: role === "INVESTEE" ? sector : undefined,
      });
      setDevOtpHint(res.devOtp ?? null);
      setNotice(res.message);
      setStep("verify");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Signup failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await prudentService.verifyOtp({ email, otp });
      saveAuthSession(res.token, res.user, res.refreshToken);
      router.replace(ROLE_ROUTES[res.user.role]);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Invalid verification code",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    setNotice(null);
    setIsSubmitting(true);
    try {
      const res = await prudentService.resendOtp(email);
      setDevOtpHint(res.devOtp ?? null);
      setNotice(res.message);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unable to resend code");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout variant="signup">
      <div className="flex items-center gap-2.5">
        <PrudentLogo />
        <div>
          <h1 className="text-lg font-bold text-on-surface">
            {step === "register" ? "Create an account" : "Verify your email"}
          </h1>
          <p className="text-xs text-on-surface-variant">
            {step === "register"
              ? "Register as an Investor or Investee."
              : `Enter the 6-digit code sent to ${email}.`}
          </p>
        </div>
      </div>

      {step === "register" ? (
        <form onSubmit={handleRegister} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="signup-role"
              className="block text-xs font-semibold text-on-surface-variant"
            >
              Account type
            </label>
            <select
              id="signup-role"
              value={role}
              onChange={(e) =>
                setRole(e.target.value as "INVESTOR" | "INVESTEE")
              }
              className="mt-1.5 w-full rounded-md border border-border-hairline bg-surface-low py-2.5 pl-3 pr-9 text-sm text-on-surface"
            >
              <option value="INVESTOR">Investor</option>
              <option value="INVESTEE">Investee</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="signup-name"
              className="block text-xs font-semibold text-on-surface-variant"
            >
              Full name
            </label>
            <input
              id="signup-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Adaeze Nwosu"
              className="mt-1.5 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2.5 text-sm text-on-surface"
            />
          </div>

          <div>
            <label
              htmlFor="signup-org"
              className="block text-xs font-semibold text-on-surface-variant"
            >
              {role === "INVESTOR" ? "Investment firm name" : "Business name"}
            </label>
            <input
              id="signup-org"
              required
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              placeholder={
                role === "INVESTOR"
                  ? "Meridian Capital Ltd"
                  : "Savannah Agro Ltd"
              }
              className="mt-1.5 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2.5 text-sm text-on-surface"
            />
          </div>

          {role === "INVESTEE" ? (
            <div>
              <label
                htmlFor="signup-sector"
                className="block text-xs font-semibold text-on-surface-variant"
              >
                Sector
              </label>
              <input
                id="signup-sector"
                required
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2.5 text-sm text-on-surface"
              />
            </div>
          ) : null}

          <div>
            <label
              htmlFor="signup-email"
              className="block text-xs font-semibold text-on-surface-variant"
            >
              Work email
            </label>
            <input
              id="signup-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="mt-1.5 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2.5 text-sm text-on-surface"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="signup-password"
                className="block text-xs font-semibold text-on-surface-variant"
              >
                Password
              </label>
              {password.length > 0 ? (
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
                id="signup-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

            {password.length > 0 ? (
              <div className="mt-2.5 space-y-2 rounded-md border border-border-hairline bg-surface-low p-3">
                <div className="grid grid-cols-3 gap-1.5">
                  <div
                    className={`h-1.5 rounded-sm ${
                      passwordCheck.score >= 1
                        ? passwordCheck.label === "Strong"
                          ? "bg-secondary"
                          : passwordCheck.label === "Fair"
                            ? "bg-primary"
                            : "bg-status-coral-text"
                        : "bg-surface-high"
                    }`}
                  />
                  <div
                    className={`h-1.5 rounded-sm ${
                      passwordCheck.score >= 3
                        ? passwordCheck.label === "Strong"
                          ? "bg-secondary"
                          : "bg-primary"
                        : "bg-surface-high"
                    }`}
                  />
                  <div
                    className={`h-1.5 rounded-sm ${
                      passwordCheck.score >= 5
                        ? "bg-secondary"
                        : "bg-surface-high"
                    }`}
                  />
                </div>
                <ul className="space-y-1">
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
                        <Check
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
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
              </div>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="signup-confirm-password"
              className="block text-xs font-semibold text-on-surface-variant"
            >
              Confirm password
            </label>
            <input
              id="signup-confirm-password"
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

          <button
            type="submit"
            disabled={isSubmitting || !passwordCheck.isValid || !passwordsMatch}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? "Creating account..." : "Continue"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
          {notice ? (
            <p className="rounded-md bg-status-mint-bg px-3 py-2 text-xs font-medium text-status-mint-text">
              {notice}
            </p>
          ) : null}

          {devOtpHint ? (
            <p className="rounded-md border border-border-hairline bg-surface-low px-3 py-2 font-mono text-xs text-on-surface">
              Verification code (dev): {devOtpHint}
            </p>
          ) : null}

          <div>
            <label
              htmlFor="verify-otp"
              className="block text-xs font-semibold text-on-surface-variant"
            >
              6-digit verification code
            </label>
            <input
              id="verify-otp"
              required
              maxLength={6}
              pattern="\d{6}"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="123456"
              className="mt-1.5 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2.5 font-mono text-base tracking-widest text-on-surface"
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

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? "Verifying..." : "Verify & Sign in"}
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleResend}
            className="inline-flex min-h-[40px] w-full items-center justify-center rounded-md border border-border-hairline bg-card px-4 py-2 text-xs font-semibold text-on-surface hover:bg-surface-low disabled:opacity-50 cursor-pointer"
          >
            Resend code
          </button>
        </form>
      )}

      <div className="mt-5 border-t border-border-hairline pt-4 text-center text-xs">
        <span className="text-on-surface-variant">Already registered? </span>
        <Link
          href="/login"
          className="font-semibold text-primary hover:underline"
        >
          Sign in
        </Link>
      </div>
    </AuthSplitLayout>
  );
}
