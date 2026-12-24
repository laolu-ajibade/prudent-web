"use client";

import { PortalHeader } from "@/components/shared/portal-header";
import { ROLE_ROUTES } from "@/constants";
import {
  clearAuthSession,
  getStoredRefreshToken,
  getStoredToken,
  getStoredUser,
  saveAuthSession,
} from "@/services/api/client";
import { prudentService } from "@/services/api/prudent.service";
import type { AuthUser } from "@/types";
import { getInitials } from "@/utils/currency";
import { evaluatePasswordStrength } from "@/utils/password";
import { ArrowLeft, Check, Eye, EyeOff, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [name, setName] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [sector, setSector] = useState("");
  const [contactName, setContactName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    isError: boolean;
  } | null>(null);

  const showToast = (message: string, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    const token = getStoredToken();
    const storedUser = getStoredUser();
    if (!token || !storedUser) {
      router.replace("/login");
      return;
    }
    setUser(storedUser);
    setName(storedUser.name);

    void prudentService
      .getMe()
      .then((freshUser) => {
        setUser(freshUser);
        setName(freshUser.name);
        if (freshUser.investorProfile) {
          setOrganizationName(freshUser.investorProfile.name);
        }
        if (freshUser.investeeProfile) {
          setOrganizationName(freshUser.investeeProfile.businessName);
          setSector(freshUser.investeeProfile.sector);
          setContactName(freshUser.investeeProfile.contactName);
        }
        saveAuthSession(token, freshUser);
      })
      .catch(() => {});
  }, [router]);

  const passwordCheck = useMemo(
    () => evaluatePasswordStrength(newPassword),
    [newPassword],
  );
  const passwordsMatch =
    confirmPassword.length > 0 && newPassword === confirmPassword;

  const isProfileDirty = useMemo(() => {
    if (!user) return false;
    if (name.trim() !== user.name.trim()) return true;
    if (
      user.role === "INVESTOR" &&
      user.investorProfile &&
      organizationName.trim() !== user.investorProfile.name.trim()
    ) {
      return true;
    }
    if (user.role === "INVESTEE" && user.investeeProfile) {
      if (
        organizationName.trim() !== user.investeeProfile.businessName.trim()
      ) {
        return true;
      }
      if (sector.trim() !== user.investeeProfile.sector.trim()) {
        return true;
      }
      if (contactName.trim() !== user.investeeProfile.contactName.trim()) {
        return true;
      }
    }
    return false;
  }, [contactName, name, organizationName, sector, user]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      const updatedUser = await prudentService.updateProfile({
        name,
        organizationName:
          user?.role === "INVESTOR" || user?.role === "INVESTEE"
            ? organizationName
            : undefined,
        sector: user?.role === "INVESTEE" ? sector : undefined,
        contactName: user?.role === "INVESTEE" ? contactName : undefined,
      });
      const token = getStoredToken();
      if (token) {
        saveAuthSession(token, updatedUser);
      }
      setUser(updatedUser);
      setName(updatedUser.name);
      if (updatedUser.investorProfile) {
        setOrganizationName(updatedUser.investorProfile.name);
      }
      if (updatedUser.investeeProfile) {
        setOrganizationName(updatedUser.investeeProfile.businessName);
        setSector(updatedUser.investeeProfile.sector);
        setContactName(updatedUser.investeeProfile.contactName);
      }
      showToast("Profile details updated");
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Failed to update profile",
        true,
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordCheck.isValid || !passwordsMatch) {
      showToast("Please satisfy all password requirements", true);
      return;
    }
    setIsSavingPassword(true);
    try {
      const res = await prudentService.changePassword({
        currentPassword,
        newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showToast(res.message);
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Failed to change password",
        true,
      );
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleLogout = () => {
    const refreshToken = getStoredRefreshToken();
    void prudentService.logout(refreshToken).catch(() => {});
    clearAuthSession();
    router.replace("/login");
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-[1320px] space-y-4 p-6">
        <div className="h-12 w-64 rounded-md bg-surface-high" />
        <div className="h-64 rounded-xl border border-border-hairline bg-card" />
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-surface">
      <PortalHeader
        user={user}
        title="Account Settings"
        subtitle="Manage your profile name and account password"
        onLogout={handleLogout}
      />

      {toast ? (
        <output className="mx-auto mt-4 block w-full max-w-[1320px] px-6 sm:px-10 lg:px-12">
          <div
            className={`rounded-md border px-4 py-2.5 text-xs font-semibold ${
              toast.isError
                ? "border-status-coral-border bg-status-coral-bg text-status-coral-text"
                : "border-status-mint-border bg-status-mint-bg text-status-mint-text"
            }`}
          >
            {toast.message}
          </div>
        </output>
      ) : null}

      <main className="mx-auto w-full max-w-[1320px] space-y-6 px-6 py-6 sm:px-10 lg:px-12">
        <Link
          href={ROLE_ROUTES[user.role]}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-border-hairline bg-card px-3.5 py-2 text-xs font-semibold text-on-surface hover:border-outline hover:bg-surface-low"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Dashboard</span>
        </Link>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <form
            onSubmit={handleProfileSave}
            className="space-y-4 rounded-xl border border-border-hairline bg-card p-6 shadow-card"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary font-sans text-base font-bold tracking-tight text-white">
                {getInitials(name || user.name)}
              </div>
              <div>
                <h2 className="text-base font-bold text-on-surface">
                  Profile Details
                </h2>
              </div>
            </div>

            <div>
              <label
                htmlFor="settings-name"
                className="block text-xs font-semibold text-on-surface-variant"
              >
                Profile name
              </label>
              <input
                id="settings-name"
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2.5 text-sm text-on-surface"
              />
            </div>

            <div>
              <label
                htmlFor="settings-email"
                className="block text-xs font-semibold text-on-surface-variant"
              >
                Email address
              </label>
              <input
                id="settings-email"
                type="email"
                value={user.email}
                readOnly
                disabled
                className="mt-1.5 w-full cursor-not-allowed rounded-md border border-border-hairline bg-surface-low px-3 py-2.5 text-sm text-on-surface-variant opacity-75"
              />
            </div>

            {user.role === "INVESTOR" && user.investorProfile ? (
              <>
                <div>
                  <label
                    htmlFor="settings-firm"
                    className="block text-xs font-semibold text-on-surface-variant"
                  >
                    Investment firm name
                  </label>
                  <input
                    id="settings-firm"
                    required
                    minLength={2}
                    maxLength={120}
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2.5 text-sm text-on-surface"
                  />
                </div>
                <div>
                  <label
                    htmlFor="settings-investor-code"
                    className="block text-xs font-semibold text-on-surface-variant"
                  >
                    Investor code
                  </label>
                  <input
                    id="settings-investor-code"
                    value={user.investorProfile.code}
                    readOnly
                    disabled
                    className="mt-1.5 w-full cursor-not-allowed rounded-md border border-border-hairline bg-surface-low px-3 py-2.5 font-mono text-sm text-on-surface-variant opacity-75"
                  />
                </div>
              </>
            ) : null}

            {user.role === "INVESTEE" && user.investeeProfile ? (
              <>
                <div>
                  <label
                    htmlFor="settings-business"
                    className="block text-xs font-semibold text-on-surface-variant"
                  >
                    Business Name
                  </label>
                  <input
                    id="settings-business"
                    required
                    minLength={2}
                    maxLength={120}
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2.5 text-sm text-on-surface"
                  />
                </div>
                <div>
                  <label
                    htmlFor="settings-sector"
                    className="block text-xs font-semibold text-on-surface-variant"
                  >
                    Sector
                  </label>
                  <select
                    id="settings-sector"
                    required
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-border-hairline bg-surface-low py-2.5 pl-3 pr-9 text-sm text-on-surface"
                  >
                    <option value="Agriculture">Agriculture</option>
                    <option value="Commodities Trading">
                      Commodities Trading
                    </option>
                    <option value="Mining">Mining</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="settings-contact-name"
                    className="block text-xs font-semibold text-on-surface-variant"
                  >
                    Contact Name
                  </label>
                  <input
                    id="settings-contact-name"
                    required
                    minLength={2}
                    maxLength={100}
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2.5 text-sm text-on-surface"
                  />
                </div>
              </>
            ) : null}

            <button
              type="submit"
              disabled={isSavingProfile || !isProfileDirty}
              className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-primary px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-50 cursor-pointer"
            >
              {isSavingProfile ? "Saving..." : "Save Profile"}
            </button>
          </form>

          <form
            onSubmit={handlePasswordSave}
            className="space-y-4 rounded-xl border border-border-hairline bg-card p-6 shadow-card"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-on-surface">
                Change Password
              </h2>
              <button
                type="button"
                onClick={() => setShowPasswords((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs font-medium text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                {showPasswords ? (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{showPasswords ? "Hide" : "Show"}</span>
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="current-password"
                  className="block text-xs font-semibold text-on-surface-variant"
                >
                  Current password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Forgot current password?
                </Link>
              </div>
              <input
                id="current-password"
                type={showPasswords ? "text" : "password"}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2.5 text-sm text-on-surface"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="new-password"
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
              <input
                id="new-password"
                type={showPasswords ? "text" : "password"}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-border-hairline bg-surface-low px-3 py-2.5 text-sm text-on-surface"
              />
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
              ) : null}
            </div>

            <div>
              <label
                htmlFor="confirm-new-password"
                className="block text-xs font-semibold text-on-surface-variant"
              >
                Confirm new password
              </label>
              <input
                id="confirm-new-password"
                type={showPasswords ? "text" : "password"}
                required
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
                  {passwordsMatch
                    ? "Passwords match"
                    : "Passwords do not match"}
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={
                isSavingPassword || !passwordCheck.isValid || !passwordsMatch
              }
              className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-primary px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-50 cursor-pointer"
            >
              {isSavingPassword ? "Updating..." : "Update Password"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
