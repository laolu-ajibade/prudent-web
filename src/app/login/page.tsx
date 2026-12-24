"use client";

import { AuthSplitLayout } from "@/components/shared/auth-split-layout";
import { PrudentLogo } from "@/components/shared/prudent-logo";
import { ROLE_ROUTES } from "@/constants";
import { saveAuthSession } from "@/services/api/client";
import { prudentService } from "@/services/api/prudent.service";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await prudentService.login({ email, password });
      saveAuthSession(res.token, res.user, res.refreshToken);
      router.replace(ROLE_ROUTES[res.user.role]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Invalid credentials");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout variant="signin">
      <div className="flex items-center gap-2.5">
        <PrudentLogo />
        <div>
          <h1 className="text-lg font-bold text-on-surface">
            Sign in to Prudent
          </h1>
          <p className="text-xs text-on-surface-variant">
            Use the portal credentials for your assigned role.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-xs font-semibold text-on-surface-variant"
          >
            Email address
          </label>
          <input
            id="login-email"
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
              htmlFor="login-password"
              className="block text-xs font-semibold text-on-surface-variant"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative mt-1.5">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-md border border-border-hairline bg-surface-low py-2.5 pr-10 pl-3 text-sm text-on-surface"
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 p-1 text-on-surface-variant hover:text-on-surface cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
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
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-50 cursor-pointer"
        >
          <span>{isSubmitting ? "Signing in..." : "Sign in to portal"}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>

      <div className="mt-5 flex items-center justify-between border-t border-border-hairline pt-4 text-xs">
        <Link
          href="/signup"
          className="font-semibold text-primary hover:underline"
        >
          Create account
        </Link>
        <Link
          href="/"
          className="font-medium text-on-surface-variant hover:underline"
        >
          Back to home
        </Link>
      </div>
    </AuthSplitLayout>
  );
}
