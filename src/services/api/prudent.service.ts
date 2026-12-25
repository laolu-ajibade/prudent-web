import type {
  AlertStatus,
  AuditLogItem,
  AuditLogPageResponse,
  AuthUser,
  EvidenceCategory,
  ForgotPasswordResponse,
  InvesteeProfile,
  InvestorProfile,
  LoginCredentials,
  LoginResponse,
  MarketPricesResponse,
  MilestoneStatus,
  OperationType,
  OperationsRegisterResponse,
  RecommendationAudience,
  ResetPasswordPayload,
  RiskAlertItem,
  SignupPayload,
  SignupResponse,
  TransactionDetail,
  TransactionPortfolioResponse,
  VerifyOtpPayload,
} from "@/types";
import { apiBlobRequest, apiRequest } from "./client";

async function downloadExcelExport(
  endpoint: string,
  filename: string,
  search?: string,
): Promise<void> {
  const qs = search?.trim()
    ? `?search=${encodeURIComponent(search.trim())}`
    : "";
  const blob = await apiBlobRequest(`${endpoint}${qs}`);
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export const prudentService = {
  login: (credentials: LoginCredentials) =>
    apiRequest<LoginResponse>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),

  signup: (payload: SignupPayload) =>
    apiRequest<SignupResponse>("/api/v1/auth/signup", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  verifyOtp: (payload: VerifyOtpPayload) =>
    apiRequest<LoginResponse>("/api/v1/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  resendOtp: (email: string) =>
    apiRequest<SignupResponse>("/api/v1/auth/resend-otp", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  logout: (refreshToken: string | null) =>
    apiRequest<{ loggedOut: boolean }>("/api/v1/auth/logout", {
      method: "POST",
      body: JSON.stringify({ refreshToken: refreshToken ?? undefined }),
    }),

  forgotPassword: (email: string) =>
    apiRequest<ForgotPasswordResponse>("/api/v1/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  resetPassword: (payload: ResetPasswordPayload) =>
    apiRequest<{ message: string }>("/api/v1/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getMe: () => apiRequest<AuthUser>("/api/v1/auth/me"),

  updateProfile: (payload: {
    name: string;
    organizationName?: string;
    sector?: string;
    contactName?: string;
  }) =>
    apiRequest<AuthUser>("/api/v1/auth/profile", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    apiRequest<{ message: string }>("/api/v1/auth/change-password", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getTransactions: (params?: {
    page?: number;
    limit?: number;
    search?: string;
  }) => {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", String(params.page));
    if (params?.limit) query.set("limit", String(params.limit));
    if (params?.search?.trim()) query.set("search", params.search.trim());
    const qs = query.toString();
    return apiRequest<TransactionPortfolioResponse>(
      `/api/v1/transactions${qs ? `?${qs}` : ""}`,
    );
  },

  exportTransactionsExcel: (search?: string): Promise<void> =>
    downloadExcelExport(
      "/api/v1/transactions/export",
      "prudent-transaction-register.xlsx",
      search,
    ),

  getTransactionDetail: (id: string) =>
    apiRequest<TransactionDetail>(`/api/v1/transactions/${id}`),

  getOperations: (params?: {
    page?: number;
    limit?: number;
    transactionId?: string;
    type?: OperationType;
    search?: string;
    sort?: "desc" | "asc";
  }) => {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", String(params.page));
    if (params?.limit) query.set("limit", String(params.limit));
    if (params?.transactionId) query.set("transactionId", params.transactionId);
    if (params?.type) query.set("type", params.type);
    if (params?.search?.trim()) query.set("search", params.search.trim());
    if (params?.sort) query.set("sort", params.sort);
    const qs = query.toString();
    return apiRequest<OperationsRegisterResponse>(
      `/api/v1/transactions/operations${qs ? `?${qs}` : ""}`,
    );
  },

  createTransaction: (payload: {
    investeeId: string;
    investorId: string;
    commodity: string;
    commercialActivity: string;
    capitalDeployedNgn: number;
    expectedProcurementMt: number;
    procurementDeviationThresholdPct: number;
    procurementUnitPriceNgn?: number;
    projectedSellingPriceNgn?: number;
    timelineStart: string;
    timelineEnd: string;
    milestones?: Array<{
      title: string;
      description?: string;
      targetDate: string;
    }>;
  }) =>
    apiRequest<{ id: string; reference: string }>("/api/v1/transactions", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  addMilestone: (
    transactionId: string,
    payload: { title: string; description?: string; targetDate: string },
  ) =>
    apiRequest<unknown>(`/api/v1/transactions/${transactionId}/milestones`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateMilestone: (
    transactionId: string,
    milestoneId: string,
    status: MilestoneStatus,
  ) =>
    apiRequest<unknown>(
      `/api/v1/transactions/${transactionId}/milestones/${milestoneId}`,
      {
        method: "PATCH",
        body: JSON.stringify({ status }),
      },
    ),

  recordRepayment: (
    transactionId: string,
    payload: {
      amountNgn: number;
      paidAt: string;
      reference: string;
      notes?: string;
    },
  ) =>
    apiRequest<{ outstandingPrincipalNgn: number }>(
      `/api/v1/transactions/${transactionId}/repayments`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    ),

  createDraftReport: (payload: {
    transactionId: string;
    title: string;
    observations: string;
    verifiedVolumeMt: number;
    evidenceFiles?: Array<{
      fileName: string;
      mimeType: string;
      sizeBytes: number;
      r2Key: string;
      publicUrl: string;
      category: EvidenceCategory;
    }>;
  }) =>
    apiRequest<{ id: string; status: string }>("/api/v1/reports", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateDraftReport: (
    reportId: string,
    payload: {
      title?: string;
      observations?: string;
      verifiedVolumeMt?: number;
      evidenceFiles?: Array<{
        fileName: string;
        mimeType: string;
        sizeBytes: number;
        r2Key: string;
        publicUrl: string;
        category: EvidenceCategory;
      }>;
    },
  ) =>
    apiRequest<{ id: string; status: string }>(`/api/v1/reports/${reportId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  publishReport: (reportId: string) =>
    apiRequest<{ id: string; generatedAlertId: string | null }>(
      `/api/v1/reports/${reportId}/publish`,
      {
        method: "POST",
        body: JSON.stringify({}),
      },
    ),

  amendReport: (
    reportId: string,
    payload: {
      summaryOfChanges: string;
      title?: string;
      observations?: string;
      verifiedVolumeMt?: number;
    },
  ) =>
    apiRequest<{ id: string; version: number }>(
      `/api/v1/reports/${reportId}/amend`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    ),

  deleteDraftReport: (reportId: string) =>
    apiRequest<{ deletedId: string }>(`/api/v1/reports/${reportId}`, {
      method: "DELETE",
    }),

  attachEvidence: (
    reportId: string,
    payload: {
      fileName: string;
      mimeType: string;
      sizeBytes: number;
      r2Key: string;
      publicUrl: string;
      category: EvidenceCategory;
    },
  ) =>
    apiRequest<unknown>(`/api/v1/reports/${reportId}/evidence`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  deleteEvidence: (reportId: string, evidenceId: string) =>
    apiRequest<{ deletedId: string }>(
      `/api/v1/reports/${reportId}/evidence/${evidenceId}`,
      {
        method: "DELETE",
      },
    ),

  getEvidenceDownloadUrl: (evidenceId: string) =>
    apiRequest<{ downloadUrl: string; fileName: string }>(
      `/api/v1/reports/evidence/${evidenceId}/download`,
    ),

  getMarketPrices: (refresh = false) =>
    apiRequest<MarketPricesResponse>(
      `/api/v1/market-prices${refresh ? "?refresh=true" : ""}`,
    ),

  listInvestees: () =>
    apiRequest<InvesteeProfile[]>("/api/v1/profiles/investees"),

  createInvestee: (payload: {
    businessName: string;
    sector: string;
    contactName: string;
    contactEmail: string;
    password?: string;
  }) =>
    apiRequest<InvesteeProfile>("/api/v1/profiles/investees", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  listInvestors: () =>
    apiRequest<InvestorProfile[]>("/api/v1/profiles/investors"),

  createInvestor: (payload: {
    name: string;
    contactEmail: string;
    code?: string;
    password?: string;
  }) =>
    apiRequest<InvestorProfile>("/api/v1/profiles/investors", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  listAlerts: () => apiRequest<RiskAlertItem[]>("/api/v1/risks/alerts"),

  updateAlertStatus: (alertId: string, status: AlertStatus) =>
    apiRequest<unknown>(`/api/v1/risks/alerts/${alertId}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  createRecommendation: (payload: {
    transactionId: string;
    targetAudience: RecommendationAudience;
    title: string;
    mitigationAction: string;
  }) =>
    apiRequest<unknown>("/api/v1/risks/recommendations", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  listAuditLogs: () => apiRequest<AuditLogItem[]>("/api/v1/risks/audit-logs"),

  listAuditLogsPage: (params?: {
    page?: number;
    limit?: number;
    search?: string;
  }) => {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", String(params.page));
    if (params?.limit) query.set("limit", String(params.limit));
    if (params?.search?.trim()) query.set("search", params.search.trim());
    const qs = query.toString();
    return apiRequest<AuditLogPageResponse>(
      `/api/v1/risks/audit-logs/page${qs ? `?${qs}` : ""}`,
    );
  },

  exportAuditLogsExcel: (search?: string): Promise<void> =>
    downloadExcelExport(
      "/api/v1/risks/audit-logs/export",
      "prudent-audit-trail.xlsx",
      search,
    ),
};
