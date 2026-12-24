import { describe, expect, it, vi } from "vitest";
import { logger } from "../src/lib/logger";

describe("ClientLogger", () => {
  it("redacts sensitive keys recursively and formats error details", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    logger.error("Auth failed", new Error("Token expired"), {
      userId: "u_1",
      nested: {
        accessToken: "secret-jwt",
        password: "my-password",
      },
    });

    expect(spy).toHaveBeenCalledTimes(1);
    const [, message, payload] = spy.mock.calls[0] as [
      string,
      string,
      { context: { userId: string; nested: { accessToken: string; password: string } }; error: { message: string } },
    ];
    expect(message).toBe("Auth failed");
    expect(payload.context.userId).toBe("u_1");
    expect(payload.context.nested.accessToken).toBe("[REDACTED]");
    expect(payload.context.nested.password).toBe("[REDACTED]");
    expect(payload.error.message).toBe("Token expired");
    spy.mockRestore();
  });
});
