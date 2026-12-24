"use client";

export default function AppError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-surface px-4">
      <div className="w-full max-w-md rounded-xl border border-border-hairline bg-card p-6 shadow-card">
        <h1 className="text-lg font-bold text-on-surface">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-on-surface-variant">
          {error.message ||
            "An unexpected error occurred while loading this view."}
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-4 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-hover cursor-pointer"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
