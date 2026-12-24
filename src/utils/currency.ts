export function formatCurrency(
  amount: number,
  currencyCode: "NGN" | "USD" = "NGN",
): string {
  const symbol = currencyCode === "NGN" ? "₦" : "$";
  return `${symbol}${new Intl.NumberFormat("en-NG", {
    maximumFractionDigits: currencyCode === "NGN" ? 0 : 2,
  }).format(amount)}`;
}

export function formatCompactNgn(amount: number): string {
  if (amount >= 1_000_000) {
    return `₦${(amount / 1_000_000).toFixed(1)}m`;
  }
  return formatCurrency(amount, "NGN");
}

export function formatDateShort(isoString: string): string {
  return new Date(isoString).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
