import type { AuthSlideItem, UserRole } from "@/types";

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

export const CHART_THEME = {
  primary: "#0F171A",
  secondary: "#15803D",
  tertiary: "#81EFD2",
  grid: "#E2E8F0",
  textMuted: "#64748B",
  tooltipBg: "#0F171A",
} as const;

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
export const MAX_VIDEO_SIZE_BYTES = 50 * 1024 * 1024;
export const MAX_BATCH_FILES = 20;

export const QUERY_KEYS = {
  PORTFOLIO: "portal-portfolio",
  TRANSACTION_DETAIL: "portal-transaction-detail",
  MARKET_PRICES: "portal-market-prices",
} as const;

export const SIGNIN_SLIDES: ReadonlyArray<AuthSlideItem> = [
  {
    url: "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/test/prudent-monitoring/brand/2b35bd29c8249b9bdecdd1053840d811.jpg",
    alt: "Commodity procurement sacks and portfolio telemetry tablet",
    metricLabel: "Field Verification",
    metricValue: "100% Pre-Publication Audit",
    accentLabel: "Deviation Guard",
    accentValue: "Automated Shortfall Alerts",
  },
  {
    url: "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/test/prudent-monitoring/brand/2570aa43afcac666050eef5005874caa.jpg",
    alt: "Field verification inspector reviewing grain warehouse stock on a tablet",
    metricLabel: "Intake Audits",
    metricValue: "Verified Tonnage Logs",
    accentLabel: "Evidence Vault",
    accentValue: "Tamper-Evident Records",
  },
  {
    url: "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/test/prudent-monitoring/brand/ec20222f537c7e5236e8a0d812619450.jpg",
    alt: "Mining quality-assurance engineers inspecting lithium ore samples",
    metricLabel: "Mineral Assay",
    metricValue: "Grade & Batch Tracking",
    accentLabel: "Repayment Math",
    accentValue: "Real-Time Exposure",
  },
  {
    url: "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/test/prudent-monitoring/brand/b2773319e993c06e869e904b1b27b32e.jpg",
    alt: "Commercial export port and container logistics terminal",
    metricLabel: "Export Logistics",
    metricValue: "Milestone Oversight",
    accentLabel: "Audit Trail",
    accentValue: "Immutable Amendments",
  },
];

export const SIGNUP_SLIDES: ReadonlyArray<AuthSlideItem> = [
  {
    url: "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/test/prudent-monitoring/brand/2ef3925cb73c572256cc2c251624c311.jpg",
    alt: "Institutional investment analysts reviewing portfolio telemetry together",
    metricLabel: "Capital Mandates",
    metricValue: "Role-Isolated Portals",
    accentLabel: "Access Control",
    accentValue: "Contractually Mandated",
  },
  {
    url: "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/test/prudent-monitoring/brand/fc73aff6fa51230130f0436e64982156.jpg",
    alt: "Field monitor and agribusiness founder inspecting harvested sesame and soybeans",
    metricLabel: "Sector Coverage",
    metricValue: "Agro, Trading & Mining",
    accentLabel: "Draft Isolation",
    accentValue: "Verified Reports Only",
  },
  {
    url: "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/test/prudent-monitoring/brand/73795f9f9db39b9953414c680d1cb05a.jpg",
    alt: "Commodity market price benchmark workspace",
    metricLabel: "Market Benchmarks",
    metricValue: "Live NGN & USD Rates",
    accentLabel: "Margin Tracking",
    accentValue: "Dynamic Price Spreads",
  },
  {
    url: "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/test/prudent-monitoring/brand/5ce35f45e65abd3280100cfb0c1ad5ef.jpg",
    alt: "Verified trade governance document folio",
    metricLabel: "Onboarding",
    metricValue: "6-Digit Email Verification",
    accentLabel: "Compliance",
    accentValue: "Full Activity Registers",
  },
];
