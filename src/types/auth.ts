export type UserRole = "PRUDENT_ADMIN" | "INVESTOR" | "INVESTEE";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  investorProfileId: string | null;
  investeeProfileId: string | null;
  investorProfile?: {
    name: string;
    code: string;
  } | null;
  investeeProfile?: {
    businessName: string;
    sector: string;
    contactName: string;
    contactEmail: string;
  } | null;
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
  user: AuthUser;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
  role: "INVESTOR" | "INVESTEE";
  organizationName: string;
  sector?: string;
}

export interface SignupResponse {
  email: string;
  requiresVerification: boolean;
  message: string;
  devOtp?: string;
}

export interface VerifyOtpPayload {
  email: string;
  otp: string;
}

export interface ForgotPasswordResponse {
  message: string;
  devResetToken?: string;
  devCode?: string;
}

export interface ResetPasswordPayload {
  token?: string;
  email?: string;
  code?: string;
  newPassword: string;
}

export interface PasswordRuleCheck {
  id: string;
  label: string;
  passed: boolean;
}

export interface PasswordStrengthResult {
  score: number;
  label: "Weak" | "Fair" | "Strong";
  isValid: boolean;
  rules: PasswordRuleCheck[];
}
