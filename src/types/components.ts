import type { ReactNode } from "react";
import type { AuthUser } from "./auth";
import type {
  AuditLogItem,
  CommodityMarketQuote,
  EvidenceFileItem,
  InvesteeProfile,
  InvestorProfile,
  OperationRegisterItem,
  PortfolioMetrics,
  TransactionDetail,
  TransactionSummary,
} from "./domain";

export interface StatusBadgeProps {
  status: string;
  variant?: "badge" | "inline";
}

export interface PrudentLogoProps {
  size?: "sm" | "md";
}

export interface MetricCardProps {
  label: string;
  value: string;
  sublabel?: string;
  icon?: "deployed" | "repaid" | "exposure" | "alerts";
  tone?: "default" | "mint" | "coral";
  progressPct?: number;
}

export interface MarketIntelligencePanelProps {
  quotes: CommodityMarketQuote[];
  isRefreshing: boolean;
  onRefresh: () => void;
}

export interface TransactionsTableProps {
  transactions: TransactionSummary[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  detailBaseHref?: string;
  showInvestor?: boolean;
  showInvestee?: boolean;
  showProcurement?: boolean;
  showReference?: boolean;
  totalCount?: number;
  maxVisibleRows?: number;
  viewAllHref?: string;
  onExportExcel?: (search: string) => Promise<void>;
  isExporting?: boolean;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onRefresh?: () => Promise<void> | void;
}

export interface TransactionDetailViewProps {
  expectedRole: AuthUser["role"];
  transactionId: string;
  backHref: string;
}

export interface AuthSlideItem {
  url: string;
  alt: string;
}

export interface AuthSplitLayoutProps {
  variant: "signin" | "signup";
  children: ReactNode;
}

export interface TransactionRegisterViewProps {
  expectedRole: AuthUser["role"];
  title: string;
  showInvestor?: boolean;
  showInvestee?: boolean;
  showProcurement?: boolean;
  showReference?: boolean;
}

export interface AuditTrailTableProps {
  logs: AuditLogItem[];
  totalCount?: number;
  maxVisibleRows?: number;
  viewAllHref?: string;
  onExportExcel?: (search: string) => Promise<void>;
  isExporting?: boolean;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onRefresh?: () => Promise<void> | void;
}

export interface TransactionDetailPanelProps {
  detail: TransactionDetail | null;
  marketQuote?: CommodityMarketQuote;
  isLoading: boolean;
  role: AuthUser["role"];
  recordsHref?: string;
}

export interface OperationsRegisterViewProps {
  expectedRole: AuthUser["role"];
}

export interface OperationDetailModalProps {
  item: OperationRegisterItem | null;
  detailBaseHref: string;
  onClose: () => void;
  onDownloadEvidence: (evidence: EvidenceFileItem) => Promise<void>;
  onUpdateDraftReport?: (
    reportId: string,
    payload: {
      title: string;
      observations: string;
      verifiedVolumeMt: number;
    },
  ) => Promise<void>;
  onDeleteDraftReport?: (reportId: string) => Promise<void>;
  onDeleteDraftEvidence?: (
    reportId: string,
    evidenceId: string,
    fileName: string,
  ) => Promise<void>;
}

export interface PrudentActionsPanelProps {
  detail: TransactionDetail;
  onRefresh: () => Promise<void>;
  onToast: (message: string, isError?: boolean) => void;
}

export interface CreateTransactionModalProps {
  isOpen: boolean;
  investees: InvesteeProfile[];
  investors: InvestorProfile[];
  onClose: () => void;
  onCreated: () => Promise<void>;
  onToast: (message: string, isError?: boolean) => void;
}

export interface CreateInvesteeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => Promise<void>;
  onToast: (message: string, isError?: boolean) => void;
}

export interface ToastItem {
  id: string;
  message: string;
  isError: boolean;
}

export interface ToastContextValue {
  showToast: (message: string, isError?: boolean) => void;
  showError: (err: unknown, fallback?: string) => void;
}

export interface ToastProviderProps {
  children: ReactNode;
}

export interface QueryProviderProps {
  children: React.ReactNode;
}

export type PortalNavIconKey =
  | "overview"
  | "transactions"
  | "operations"
  | "audit"
  | "settings";

export interface PortalNavItem {
  label: string;
  href: string;
  icon: PortalNavIconKey;
}

export interface PortalShellProps {
  user: AuthUser;
  title: string;
  onLogout: () => void;
  toast?: { message: string; isError: boolean } | null;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export interface PortalBannerProps {
  user: AuthUser;
  roleLabel: string;
  latestTransaction?: TransactionSummary;
  detailBaseHref: string;
}

export interface PortalLoadingStateProps {
  variant?: "centered" | "dashboard" | "register" | "detail";
  label?: string;
  user?: AuthUser | null;
  title?: string;
}

export type PendingStatusChange =
  | {
      kind: "MILESTONE";
      id: string;
      title: string;
      fromStatus: string;
      toStatus: string;
    }
  | {
      kind: "ALERT";
      id: string;
      title: string;
      fromStatus: string;
      toStatus: string;
    };
