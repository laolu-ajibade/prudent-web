import type { LogContext, LogEntry, LogLevel, LoggerService } from "@/types";

const SENSITIVE_KEYS = new Set([
  "password",
  "token",
  "accesstoken",
  "refreshtoken",
  "authorization",
  "secret",
  "cookie",
  "apikey",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sanitizeValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item));
  }
  if (isRecord(value)) {
    const clean: LogContext = {};
    for (const [key, val] of Object.entries(value)) {
      clean[key] = SENSITIVE_KEYS.has(key.toLowerCase())
        ? "[REDACTED]"
        : sanitizeValue(val);
    }
    return clean;
  }
  return value;
}

function sanitizeContext(context?: LogContext): LogContext | undefined {
  if (!context) return undefined;
  return sanitizeValue(context) as LogContext;
}

function isErrorLike(value: unknown): boolean {
  if (value instanceof Error) return true;
  if (!isRecord(value)) return false;
  return "message" in value || "stack" in value;
}

function extractErrorDetails(err: unknown): LogEntry["error"] {
  const isProd = process.env.NODE_ENV === "production";
  if (err instanceof Error) {
    const extra = err as Error & { status?: number; code?: string };
    return {
      name: err.name,
      message: err.message,
      ...(typeof extra.status === "number" ? { status: extra.status } : {}),
      ...(typeof extra.code === "string" ? { code: extra.code } : {}),
      ...(!isProd && err.stack ? { stack: err.stack } : {}),
    };
  }
  if (isRecord(err)) {
    return {
      name: typeof err.name === "string" ? err.name : undefined,
      message:
        typeof err.message === "string" ? err.message : JSON.stringify(err),
      status: typeof err.status === "number" ? err.status : undefined,
      code: typeof err.code === "string" ? err.code : undefined,
      ...(!isProd && typeof err.stack === "string" ? { stack: err.stack } : {}),
    };
  }
  return {
    message: typeof err === "string" ? err : String(err),
  };
}

class ClientLogger implements LoggerService {
  private emit(
    level: LogLevel,
    message: string,
    errorOrContext?: unknown,
    context?: LogContext,
  ): void {
    const isProd = process.env.NODE_ENV === "production";
    if (isProd && (level === "debug" || level === "info")) {
      return;
    }

    let resolvedError: LogEntry["error"];
    let resolvedContext: LogContext | undefined;

    if (context !== undefined) {
      resolvedError =
        errorOrContext !== undefined
          ? extractErrorDetails(errorOrContext)
          : undefined;
      resolvedContext = sanitizeContext(context);
    } else if (errorOrContext !== undefined) {
      if (isErrorLike(errorOrContext)) {
        resolvedError = extractErrorDetails(errorOrContext);
      } else if (isRecord(errorOrContext)) {
        resolvedContext = sanitizeContext(errorOrContext);
      } else {
        resolvedError = extractErrorDetails(errorOrContext);
      }
    }

    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      ...(resolvedContext ? { context: resolvedContext } : {}),
      ...(resolvedError ? { error: resolvedError } : {}),
    };

    const prefix = `[${entry.timestamp}] [${entry.level.toUpperCase()}]`;
    const payload = {
      ...(entry.context ? { context: entry.context } : {}),
      ...(entry.error ? { error: entry.error } : {}),
    };
    const hasPayload = Object.keys(payload).length > 0;

    if (level === "debug") {
      hasPayload
        ? console.debug(prefix, entry.message, payload)
        : console.debug(prefix, entry.message);
    } else if (level === "info") {
      hasPayload
        ? console.info(prefix, entry.message, payload)
        : console.info(prefix, entry.message);
    } else if (level === "warn") {
      hasPayload
        ? console.warn(prefix, entry.message, payload)
        : console.warn(prefix, entry.message);
    } else {
      hasPayload
        ? console.error(prefix, entry.message, payload)
        : console.error(prefix, entry.message);
    }
  }

  debug(message: string, context?: LogContext): void {
    this.emit("debug", message, undefined, context);
  }

  info(message: string, context?: LogContext): void {
    this.emit("info", message, undefined, context);
  }

  warn(message: string, errorOrContext?: unknown, context?: LogContext): void {
    this.emit("warn", message, errorOrContext, context);
  }

  error(message: string, errorOrContext?: unknown, context?: LogContext): void {
    this.emit("error", message, errorOrContext, context);
  }
}

export const logger: LoggerService = new ClientLogger();
