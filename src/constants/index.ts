import type { AuthSlideItem, PortalNavItem, UserRole } from "@/types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export const TOKEN_STORAGE_KEY = "prudent_auth_token";
export const REFRESH_TOKEN_STORAGE_KEY = "prudent_refresh_token";
export const USER_STORAGE_KEY = "prudent_auth_user";

export const ROLE_ROUTES: Record<UserRole, string> = {
  PRUDENT_ADMIN: "/prudent",
  INVESTOR: "/investor",
  INVESTEE: "/investee",
};

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
export const MAX_VIDEO_SIZE_BYTES = 50 * 1024 * 1024;
export const MAX_BATCH_FILES = 20;
export const MAX_EVIDENCE_FILES_PER_REPORT = 4;

export const SIDEBAR_FEATURE_IMAGE_URL =
  "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/test/prudent-monitoring/brand/7479bb22a7516bb7bbcda5525bf7c7ef.jpg";

export const PORTAL_BANNER_IMAGE_URL =
  "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/test/prudent-monitoring/brand/c975c87042b2f80fa415333cbee5143a.jpg";

export const QUERY_KEYS = {
  PORTFOLIO: "portal-portfolio",
  TRANSACTION_DETAIL: "portal-transaction-detail",
  MARKET_PRICES: "portal-market-prices",
  ADMIN_INVESTEES: "admin-investees",
  ADMIN_INVESTORS: "admin-investors",
  ADMIN_AUDIT_LOGS: "admin-audit-logs",
  REGISTER_TRANSACTIONS: "register-transactions",
  OPERATIONS_REGISTER: "operations-register",
  AUDIT_TRAIL_PAGE: "audit-trail-page",
} as const;

export const PORTAL_NAV_ITEMS: Record<
  UserRole,
  ReadonlyArray<PortalNavItem>
> = {
  PRUDENT_ADMIN: [
    { label: "Overview", href: "/prudent", icon: "overview" },
    {
      label: "Transactions",
      href: "/prudent/transactions",
      icon: "transactions",
    },
    { label: "Operations", href: "/prudent/operations", icon: "operations" },
    { label: "Audit Trail", href: "/prudent/audit-trail", icon: "audit" },
    { label: "Settings", href: "/settings", icon: "settings" },
  ],
  INVESTOR: [
    { label: "Portfolio", href: "/investor", icon: "overview" },
    {
      label: "Transactions",
      href: "/investor/transactions",
      icon: "transactions",
    },
    { label: "Operations", href: "/investor/operations", icon: "operations" },
    { label: "Settings", href: "/settings", icon: "settings" },
  ],
  INVESTEE: [
    { label: "Overview", href: "/investee", icon: "overview" },
    {
      label: "Transactions",
      href: "/investee/transactions",
      icon: "transactions",
    },
    { label: "Operations", href: "/investee/operations", icon: "operations" },
    { label: "Settings", href: "/settings", icon: "settings" },
  ],
};

export const SIGNIN_SLIDES: ReadonlyArray<AuthSlideItem> = [
  {
    url: "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/test/prudent-monitoring/brand/2b35bd29c8249b9bdecdd1053840d811.jpg",
    alt: "Commodity procurement sacks and portfolio telemetry tablet",
  },
  {
    url: "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/test/prudent-monitoring/brand/2570aa43afcac666050eef5005874caa.jpg",
    alt: "Field verification inspector reviewing grain warehouse stock on a tablet",
  },
  {
    url: "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/test/prudent-monitoring/brand/95316a8050798ace794104ca8d28c86a.jpg",
    alt: "Emirati executives reviewing trade and shipment telemetry overlooking a Dubai commercial port",
  },
  {
    url: "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/test/prudent-monitoring/brand/b2773319e993c06e869e904b1b27b32e.jpg",
    alt: "Commercial export port and container logistics terminal",
  },
];

export const SIGNUP_SLIDES: ReadonlyArray<AuthSlideItem> = [
  {
    url: "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/test/prudent-monitoring/brand/f6732f85306e5534cc89a5526dd351db.jpg",
    alt: "Emirati institutional investors reviewing portfolio telemetry in a Dubai boardroom",
  },
  {
    url: "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/test/prudent-monitoring/brand/fc73aff6fa51230130f0436e64982156.jpg",
    alt: "Field monitor and agribusiness founder inspecting harvested sesame and soybeans",
  },
  {
    url: "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/test/prudent-monitoring/brand/73795f9f9db39b9953414c680d1cb05a.jpg",
    alt: "Commodity market price benchmark workspace",
  },
  {
    url: "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/test/prudent-monitoring/brand/5ce35f45e65abd3280100cfb0c1ad5ef.jpg",
    alt: "Verified trade governance document folio",
  },
];
