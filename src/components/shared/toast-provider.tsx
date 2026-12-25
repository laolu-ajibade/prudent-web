"use client";

import type { ToastContextValue, ToastItem, ToastProviderProps } from "@/types";
import { toUserFriendlyError } from "@/utils/error";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const TOAST_AUTO_DISMISS_MS = 5000;
const TOAST_DEDUPE_WINDOW_MS = 1500;

const ToastContext = createContext<ToastContextValue | null>(null);

let globalToastListener: ((message: string, isError?: boolean) => void) | null =
  null;

export function emitGlobalToast(message: string, isError = false): void {
  globalToastListener?.(message, isError);
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      showToast: emitGlobalToast,
      showError: (err: unknown, fallback?: string) => {
        emitGlobalToast(toUserFriendlyError(err, fallback), true);
      },
    };
  }
  return ctx;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const recentRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (rawMessage: string, isError = false) => {
      const message = isError
        ? toUserFriendlyError(rawMessage)
        : rawMessage.trim();
      if (!message) return;

      const dedupeKey = `${isError ? "err" : "ok"}:${message}`;
      const now = Date.now();
      const lastShown = recentRef.current.get(dedupeKey);
      if (lastShown !== undefined && now - lastShown < TOAST_DEDUPE_WINDOW_MS) {
        return;
      }
      recentRef.current.set(dedupeKey, now);

      const id = `${now}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, isError }]);

      window.setTimeout(() => {
        dismissToast(id);
      }, TOAST_AUTO_DISMISS_MS);
    },
    [dismissToast],
  );

  const showError = useCallback(
    (err: unknown, fallback?: string) => {
      showToast(toUserFriendlyError(err, fallback), true);
    },
    [showToast],
  );

  useEffect(() => {
    globalToastListener = showToast;
    return () => {
      if (globalToastListener === showToast) {
        globalToastListener = null;
      }
    };
  }, [showToast]);

  useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      if (reason instanceof Error && reason.name === "AbortError") {
        return;
      }
      showError(reason, "An unexpected error occurred. Please try again.");
    };

    const handleWindowError = (event: ErrorEvent) => {
      if (!event.message) return;
      showError(
        event.error ?? event.message,
        "An unexpected error occurred. Please try again.",
      );
    };

    window.addEventListener("unhandledrejection", handleUnhandledRejection);
    window.addEventListener("error", handleWindowError);
    return () => {
      window.removeEventListener(
        "unhandledrejection",
        handleUnhandledRejection,
      );
      window.removeEventListener("error", handleWindowError);
    };
  }, [showError]);

  const value = useMemo<ToastContextValue>(
    () => ({ showToast, showError }),
    [showToast, showError],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toasts.length > 0 ? (
        <div
          aria-live="polite"
          className="pointer-events-none fixed top-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              role={toast.isError ? "alert" : "status"}
              className={`pointer-events-auto flex items-start gap-2.5 rounded-lg border px-4 py-3 text-xs font-medium shadow-hero ${
                toast.isError
                  ? "border-status-coral-border bg-status-coral-bg text-status-coral-text"
                  : "border-status-mint-border bg-status-mint-bg text-status-mint-text"
              }`}
            >
              {toast.isError ? (
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
              )}
              <p className="min-w-0 flex-1 leading-relaxed">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded opacity-70 hover:opacity-100 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </ToastContext.Provider>
  );
}
