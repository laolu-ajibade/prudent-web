export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl space-y-4 p-6">
      <div className="h-8 w-56 rounded-md bg-surface-high" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="h-28 rounded-xl border border-border-hairline bg-card" />
        <div className="h-28 rounded-xl border border-border-hairline bg-card" />
        <div className="h-28 rounded-xl border border-border-hairline bg-card" />
        <div className="h-28 rounded-xl border border-border-hairline bg-card" />
      </div>
      <div className="h-72 rounded-xl border border-border-hairline bg-card" />
    </div>
  );
}
