import { humanizeValidationIssue, toUserFriendlyError } from "@/utils/error";
import { describe, expect, it } from "vitest";

describe("humanizeValidationIssue", () => {
  it("converts Zod minimum string length into plain-English message", () => {
    expect(
      humanizeValidationIssue(
        "observations",
        "String must contain at least 5 character(s)",
      ),
    ).toBe("Observations & Findings must be at least 5 characters.");
  });

  it("converts Zod numeric constraints into readable field messages", () => {
    expect(
      humanizeValidationIssue("amountNgn", "Number must be greater than 0"),
    ).toBe("Amount (₦) must be greater than 0.");
  });

  it("converts email and required errors into plain-English messages", () => {
    expect(humanizeValidationIssue("contactEmail", "Invalid email")).toBe(
      "Contact Email must be a valid email address.",
    );
    expect(humanizeValidationIssue("title", "Required")).toBe(
      "Title is required.",
    );
  });
});

describe("toUserFriendlyError", () => {
  it("maps database and connection errors to a friendly message", () => {
    expect(
      toUserFriendlyError(
        new Error("Can't reach database server at aws-1-eu-west-1.pooler.supabase.com"),
      ),
    ).toBe(
      "We're having trouble connecting to our servers right now. Please check your connection and try again.",
    );
    expect(
      toUserFriendlyError(new Error("Connection terminated due to connection timeout")),
    ).toBe(
      "We're having trouble connecting to our servers right now. Please check your connection and try again.",
    );
  });

  it("hides Prisma stack traces and file paths behind fallback", () => {
    expect(
      toUserFriendlyError(
        new Error(
          "PrismaClientKnownRequestError in /Users/ajibade/server/src/auth.ts:303",
        ),
        "Unable to sign in.",
      ),
    ).toBe("Unable to sign in.");
  });

  it("preserves clean user-facing error messages", () => {
    expect(toUserFriendlyError(new Error("Invalid email or password."))).toBe(
      "Invalid email or password.",
    );
  });
});
