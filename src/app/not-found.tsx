import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-surface px-4">
      <div className="w-full max-w-md rounded-xl border border-border-hairline bg-card p-6 shadow-card">
        <h1 className="text-xl font-bold text-on-surface">Page not found</h1>
        <p className="mt-2 text-sm text-on-surface-variant">
          The requested page does not exist or has been moved.
        </p>
        <Link
          href="/"
          className="mt-4 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
        >
          Return home
        </Link>
      </div>
    </main>
  );
}
