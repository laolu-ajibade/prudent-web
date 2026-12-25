import { humanizeValidationIssue } from "@/utils/error";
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
