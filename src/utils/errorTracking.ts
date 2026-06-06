import * as Sentry from "@sentry/react";
import config from "@/config/env";

type EntityTagType = "contactId" | "dealId" | "meetingId";
export type BreadcrumbCategory = "auth" | "enrichment" | "vivi" | "signalr";

export interface ApiErrorParams {
  endpoint: string;
  httpStatus: number;
  responseTimeMs: number;
  errorMessage?: string;
}

export function setUser(userId: string): void {
  try {
    Sentry.setUser({ id: userId });
  } catch {
    // best-effort — must never throw
  }
}

export function clearUser(): void {
  try {
    Sentry.setUser(null);
  } catch {
    // best-effort
  }
}

// Restore Sentry user context from the persisted session on app startup, so
// errors after a page reload / new tab are attributable to the logged-in user
// (setUser is only called on the login flow otherwise). Best-effort — never throws.
export function restoreSentryUser(): void {
  try {
    const storedUserId = localStorage.getItem("userId");
    if (storedUserId) {
      setUser(storedUserId);
    }
  } catch {
    // best-effort
  }
}

export function setEntityTag(type: EntityTagType, id: string): void {
  try {
    Sentry.setTag(type, id);
  } catch {
    // best-effort
  }
}

export function clearEntityTag(type: EntityTagType): void {
  try {
    Sentry.setTag(type, null);
  } catch {
    // best-effort
  }
}

export function addBreadcrumb(
  category: BreadcrumbCategory,
  message: string,
  data?: Record<string, unknown>
): void {
  try {
    Sentry.addBreadcrumb({ category, message, data, level: "info" });
  } catch {
    // best-effort
  }
}

export function captureApiError(params: ApiErrorParams): void {
  try {
    const { endpoint, httpStatus, responseTimeMs, errorMessage } = params;
    const extra = {
      endpoint,
      httpStatus,
      responseTimeMs,
      errorMessage,
      baseUrl: config.apis.main,
    };
    if (httpStatus >= 500 || httpStatus === 0) {
      Sentry.captureEvent({
        message: `API error: ${endpoint} → ${httpStatus}`,
        level: "error",
        extra,
      });
    } else {
      Sentry.addBreadcrumb({
        category: "api",
        message: `API ${httpStatus}: ${endpoint}`,
        data: extra,
        level: "warning",
      });
    }
  } catch {
    // best-effort
  }
}

export function captureException(
  error: unknown,
  context?: Record<string, unknown>
): void {
  try {
    Sentry.withScope((scope) => {
      if (context) {
        Object.entries(context).forEach(([key, value]) => {
          scope.setExtra(key, value);
        });
      }
      Sentry.captureException(error);
    });
  } catch {
    // best-effort
  }
}

export function generateTraceId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}

export function setTraceTag(traceId: string): void {
  try {
    Sentry.setTag("traceId", traceId);
  } catch {
    // best-effort
  }
}

export function clearTraceTag(): void {
  try {
    Sentry.setTag("traceId", null);
  } catch {
    // best-effort
  }
}
