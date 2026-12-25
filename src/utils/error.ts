const FIELD_LABELS: Record<string, string> = {
  title: "Title",
  observations: "Observations & Findings",
  verifiedVolumeMt: "Verified Volume (MT)",
  summaryOfChanges: "Reason for Amendment",
  amountNgn: "Amount (₦)",
  reference: "Reference",
  mitigationAction: "Mitigation Action",
  commercialActivity: "Commercial Activity",
  capitalDeployedNgn: "Capital Deployed (₦)",
  expectedProcurementMt: "Expected Procurement (MT)",
  procurementDeviationThresholdPct: "Deviation Threshold (%)",
  businessName: "Business Name",
  contactName: "Contact Name",
  contactEmail: "Contact Email",
  email: "Email Address",
  name: "Full Name",
  password: "Password",
  currentPassword: "Current Password",
  newPassword: "New Password",
  targetDate: "Target Date",
  paidAt: "Payment Date",
};

export function formatFieldName(rawField?: string): string {
  if (!rawField) return "This field";
  const key = rawField.split(".").pop() ?? rawField;
  if (FIELD_LABELS[key]) return FIELD_LABELS[key];
  return key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .replace(/^./, (c) => c.toUpperCase());
}

export function humanizeValidationIssue(
  rawField: string | undefined,
  rawIssue: string | undefined,
): string {
  const label = formatFieldName(rawField);
  const issue = (rawIssue ?? "").trim();
  if (!issue) return `${label} is invalid.`;

  const minChars = issue.match(
    /String must contain at least (\d+) character\(s\)/i,
  );
  if (minChars) {
    const count = Number(minChars[1]);
    return `${label} must be at least ${count} ${count === 1 ? "character" : "characters"}.`;
  }

  const maxChars = issue.match(
    /String must contain at most (\d+) character\(s\)/i,
  );
  if (maxChars) {
    return `${label} must be ${maxChars[1]} characters or fewer.`;
  }

  const exactChars = issue.match(
    /String must contain exactly (\d+) character\(s\)/i,
  );
  if (exactChars) {
    return `${label} must be exactly ${exactChars[1]} characters.`;
  }

  const gtNum = issue.match(/Number must be greater than (-?\d+(?:\.\d+)?)/i);
  if (gtNum) {
    return `${label} must be greater than ${gtNum[1]}.`;
  }

  const gteNum = issue.match(
    /Number must be greater than or equal to (-?\d+(?:\.\d+)?)/i,
  );
  if (gteNum) {
    return `${label} must be at least ${gteNum[1]}.`;
  }

  const ltNum = issue.match(/Number must be less than (-?\d+(?:\.\d+)?)/i);
  if (ltNum) {
    return `${label} must be less than ${ltNum[1]}.`;
  }

  const lteNum = issue.match(
    /Number must be less than or equal to (-?\d+(?:\.\d+)?)/i,
  );
  if (lteNum) {
    return `${label} must be ${lteNum[1]} or less.`;
  }

  if (/^Required$/i.test(issue)) {
    return `${label} is required.`;
  }
  if (/Invalid email/i.test(issue)) {
    return `${label} must be a valid email address.`;
  }
  if (/Invalid datetime|Invalid date/i.test(issue)) {
    return `${label} must be a valid date.`;
  }
  if (/Expected number/i.test(issue)) {
    return `${label} must be a valid number.`;
  }
  if (/Invalid enum value/i.test(issue)) {
    return `Please select a valid ${label.toLowerCase()}.`;
  }

  const cleaned = issue.replace(/^(String|Number)\s+/i, "");
  return `${label}: ${cleaned}`;
}

const TECHNICAL_ERROR_PATTERNS = [
  /prismaclient/i,
  /prisma\./i,
  /connection terminated/i,
  /connection timeout/i,
  /can't reach database/i,
  /econnrefused/i,
  /econnreset/i,
  /etimedout/i,
  /enotfound/i,
  /failed to fetch/i,
  /networkerror/i,
  /load failed/i,
  /unexpected token/i,
  /\/users\/|\/home\/|\/app\/|\/var\/|server\/src\//i,
];

const CONNECTION_ERROR_PATTERNS = [
  /connection terminated/i,
  /connection timeout/i,
  /can't reach database/i,
  /econnrefused/i,
  /econnreset/i,
  /etimedout/i,
  /enotfound/i,
  /failed to fetch/i,
  /networkerror/i,
  /load failed/i,
];

export function toUserFriendlyError(
  err: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  const raw =
    err instanceof Error
      ? err.message
      : typeof err === "string"
        ? err
        : fallback;
  const message = raw.trim();
  if (!message) return fallback;

  if (CONNECTION_ERROR_PATTERNS.some((pattern) => pattern.test(message))) {
    return "We're having trouble connecting to our servers right now. Please check your connection and try again.";
  }

  if (TECHNICAL_ERROR_PATTERNS.some((pattern) => pattern.test(message))) {
    return fallback;
  }

  return message;
}
