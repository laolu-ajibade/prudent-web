import { describe, expect, it } from "vitest";
import { MAX_FILE_SIZE_BYTES, ROLE_ROUTES } from "../src/constants";
import {
  formatCompactNgn,
  formatCurrency,
  formatDateShort,
  getInitials,
} from "../src/utils/currency";
import { evaluatePasswordStrength } from "../src/utils/password";

describe("Currency formatting utilities", () => {
  it("formats NGN and USD cleanly", () => {
    expect(formatCurrency(80000000, "NGN")).toBe("₦80,000,000");
    expect(formatCurrency(1259.5, "USD")).toBe("$1,259.5");
  });

  it("formats compact NGN millions", () => {
    expect(formatCompactNgn(130000000)).toBe("₦130.0m");
    expect(formatCompactNgn(500000)).toBe("₦500,000");
  });

  it("formats ISO dates cleanly", () => {
    expect(formatDateShort("2026-12-24T12:00:00.000Z")).toContain("2026");
  });

  it("extracts first and second word initials", () => {
    expect(getInitials("Prudent Admin")).toBe("PA");
    expect(getInitials("Zenith Agro Capital (Investor A)")).toBe("ZA");
  });
});

describe("Portal constants & limits", () => {
  it("maps each role to its dedicated portal route", () => {
    expect(ROLE_ROUTES.PRUDENT_ADMIN).toBe("/prudent");
    expect(ROLE_ROUTES.INVESTOR).toBe("/investor");
    expect(ROLE_ROUTES.INVESTEE).toBe("/investee");
  });

  it("enforces default 10MB file size constant", () => {
    expect(MAX_FILE_SIZE_BYTES).toBe(10 * 1024 * 1024);
  });
});

describe("Password strength evaluator", () => {
  it("flags weak passwords and validates strong passwords", () => {
    const weak = evaluatePasswordStrength("abc");
    expect(weak.isValid).toBe(false);
    expect(weak.label).toBe("Weak");

    const strong = evaluatePasswordStrength("Prudent!2026");
    expect(strong.isValid).toBe(true);
    expect(strong.label).toBe("Strong");
    expect(strong.score).toBe(5);
  });
});
