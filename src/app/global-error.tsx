"use client";

export default function GlobalError({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh items-center justify-center bg-surface px-4 text-on-surface">
        <div className="w-full max-w-md rounded-xl border border-border-hairline bg-card p-6 shadow-card">
          <h1 className="text-lg font-bold">Application Error</h1>
          <p className="mt-2 text-sm text-on-surface-variant">
            Please reload the page to continue.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-4 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover cursor-pointer"
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
