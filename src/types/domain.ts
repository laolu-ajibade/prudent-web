export type TransactionStatus = "ACTIVE" | "COMPLETED" | "AT_RISK";
export type MilestoneStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "DELAYED";
export type ReportStatus = "DRAFT" | "VERIFIED_PUBLISHED";
export type EvidenceCategory =
  | "DOCUMENT"
  | "PHOTO"
  | "INSPECTION_REPORT"
  | "VIDEO";
export type AlertSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type AlertStatus = "OPEN" | "ACKNOWLEDGED" | "RESOLVED";
export type RecommendationAudience = "INVESTOR" | "INVESTEE" | "BOTH";

export interface InvesteeProfile {
  id: string;
  businessName: string;
  sector: string;
  contactName: string;
  contactEmail: string;
  createdAt: string;
}

export interface InvestorProfile {
  id: string;
  name: string;
  code: string;
}

export interface TransactionSummary {
  id: string;
  reference: string;
  commodity: string;
  commercialActivity: string;
  status: TransactionStatus;
  investee: {
    id: string;
    businessName: string;
    sector: string;
  };
  investor: {
    id: string;
    name: string;
    code: string;
  };
  capitalDeployedNgn: number;
  totalRepaidNgn: number;
  outstandingPrincipalNgn: number;
  expectedProcurementMt: number;
  verifiedProcurementMt: number;
  procurementDeviationThresholdPct: number;
  procurementDeviationPct: number;
  procurementUnitPriceNgn: number | null;
  projectedSellingPriceNgn: number | null;
  estimatedMarginPct: number | null;
  openAlertsCount: number;
  timelineStart: string;
  timelineEnd: string;
}

export interface PortfolioMetrics {
  totalDeployedNgn: number;
  totalRepaidNgn: number;
  totalOutstandingExposureNgn: number;
  activeTransactionsCount: number;
  openAlertsCount: number;
}

export interface TransactionPortfolioResponse {
  transactions: TransactionSummary[];
  totalCount?: number;
  page?: number;
  limit?: number;
  hasMore?: boolean;
  metrics: PortfolioMetrics;
}

export interface MilestoneItem {
  id: string;
  title: string;
  description: string | null;
  targetDate: string;
  status: MilestoneStatus;
  completedAt: string | null;
}

export interface RepaymentItem {
  id: string;
  amountNgn: number;
  paidAt: string;
  reference: string;
  notes: string | null;
}

export interface EvidenceFileItem {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  category: EvidenceCategory;
  createdAt: string;
}

export interface ReportAmendmentItem {
  id: string;
  summaryOfChanges: string;
  createdAt: string;
  editorName: string;
}

export interface MonitoringReportItem {
  id: string;
  title: string;
  observations: string;
  verifiedVolumeMt: number;
  status: ReportStatus;
  version: number;
  publishedAt: string | null;
  createdAt: string;
  authorName: string;
  verifierName: string | null;
  evidenceFiles: EvidenceFileItem[];
  amendments: ReportAmendmentItem[];
}

export interface RiskAlertItem {
  id: string;
  transactionId?: string;
  transactionReference?: string;
  commodity?: string;
  investeeName?: string;
  type: string;
  severity: AlertSeverity;
  title: string;
  message: string;
  status: AlertStatus;
  createdAt: string;
}

export interface RecommendationItem {
  id: string;
  targetAudience: RecommendationAudience;
  title: string;
  mitigationAction: string;
  createdAt: string;
  authorName: string;
}

export interface TransactionDetail extends TransactionSummary {
  milestones: MilestoneItem[];
  repayments: RepaymentItem[];
  reports: MonitoringReportItem[];
  riskAlerts: RiskAlertItem[];
  recommendations: RecommendationItem[];
}

export interface CommodityMarketQuote {
  commodity: string;
  symbol: string;
  priceUsd: number;
  priceNgn: number;
  fxRateNgn: number;
  unit: string;
  currency: string;
  source: string;
  isSimulated: boolean;
  isStale: boolean;
  fetchedAt: string;
}

export interface MarketPricesResponse {
  quotes: CommodityMarketQuote[];
  lastSyncedAt: string;
}

export interface AuditLogItem {
  id: string;
  actorName: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  createdAt: string;
}

export interface AuditLogPageResponse {
  logs: AuditLogItem[];
  totalCount: number;
}

export interface UploadedMediaResult {
  url: string;
  key: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

export type OperationType =
  | "REPORT"
  | "REPAYMENT"
  | "MILESTONE"
  | "RISK_ALERT"
  | "RECOMMENDATION";

export interface OperationRegisterItem {
  id: string;
  type: OperationType;
  transactionId: string;
  transactionReference: string;
  commodity: string;
  investeeName: string;
  title: string;
  summary: string;
  status: string;
  occurredAt: string;
  amountNgn?: number;
  verifiedVolumeMt?: number;
  version?: number;
  targetDate?: string;
  completedAt?: string | null;
  severity?: AlertSeverity;
  targetAudience?: RecommendationAudience;
  authorName?: string;
  evidenceFiles?: EvidenceFileItem[];
  amendments?: ReportAmendmentItem[];
}

export interface ApiErrorDetail {
  field?: string;
  issue?: string;
}

export interface ApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
    details?: ApiErrorDetail[];
  };
}

export interface OperationsRegisterResponse {
  items: OperationRegisterItem[];
  totalCount: number;
  page: number;
  limit: number;
  hasMore: boolean;
}
