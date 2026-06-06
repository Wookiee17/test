/**
 * Unit tests for Sentry observability follow-up fixes (SAL-460 follow-up):
 * - US1: restoreSentryUser() restores user context from localStorage on startup
 * - US3: captureApiError() attaches the environment baseUrl to every event/breadcrumb
 */
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("@sentry/react", () => ({
  setUser: vi.fn(),
  setTag: vi.fn(),
  addBreadcrumb: vi.fn(),
  captureEvent: vi.fn(),
  captureException: vi.fn(),
  withScope: vi.fn((cb: (scope: { setExtra: () => void }) => void) =>
    cb({ setExtra: vi.fn() })
  ),
}));

vi.mock("@/config/env", () => ({
  default: {
    apis: { main: "https://staging.main.saleslife.ai" },
    app: { env: "staging" },
  },
  config: {
    apis: { main: "https://staging.main.saleslife.ai" },
    app: { env: "staging" },
  },
}));

import * as Sentry from "@sentry/react";
import { restoreSentryUser, captureApiError } from "@/utils/errorTracking";

const MOCK_BASE = "https://staging.main.saleslife.ai";

function stubLocalStorage(): Map<string, string> {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => void store.set(k, String(v)),
    removeItem: (k: string) => void store.delete(k),
    clear: () => store.clear(),
  });
  return store;
}

describe("errorTracking — Sentry observability fixes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    stubLocalStorage();
  });

  describe("restoreSentryUser (US1)", () => {
    it("calls Sentry.setUser with the persisted userId when present", () => {
      localStorage.setItem("userId", "u123");
      restoreSentryUser();
      expect(Sentry.setUser).toHaveBeenCalledWith({ id: "u123" });
    });

    it("does not call Sentry.setUser when userId is absent", () => {
      restoreSentryUser();
      expect(Sentry.setUser).not.toHaveBeenCalled();
    });

    it("does not call Sentry.setUser when userId is an empty string", () => {
      localStorage.setItem("userId", "");
      restoreSentryUser();
      expect(Sentry.setUser).not.toHaveBeenCalled();
    });

    it("never throws (best-effort)", () => {
      localStorage.setItem("userId", "u123");
      (Sentry.setUser as ReturnType<typeof vi.fn>).mockImplementationOnce(() => {
        throw new Error("sentry down");
      });
      expect(() => restoreSentryUser()).not.toThrow();
    });
  });

  describe("captureApiError baseUrl (US3)", () => {
    it("includes baseUrl in the event extra for a 5xx", () => {
      captureApiError({ endpoint: "/X", httpStatus: 500, responseTimeMs: 5 });
      expect(Sentry.captureEvent).toHaveBeenCalledTimes(1);
      const arg = (Sentry.captureEvent as ReturnType<typeof vi.fn>).mock.calls[0][0];
      expect(arg.extra.baseUrl).toBe(MOCK_BASE);
      expect(arg.extra.endpoint).toBe("/X");
    });

    it("includes baseUrl in the breadcrumb data for a 4xx", () => {
      captureApiError({ endpoint: "/Y", httpStatus: 404, responseTimeMs: 3 });
      expect(Sentry.captureEvent).not.toHaveBeenCalled();
      expect(Sentry.addBreadcrumb).toHaveBeenCalledTimes(1);
      const arg = (Sentry.addBreadcrumb as ReturnType<typeof vi.fn>).mock.calls[0][0];
      expect(arg.data.baseUrl).toBe(MOCK_BASE);
    });

    it("treats network failure (status 0) as a full event", () => {
      captureApiError({ endpoint: "/Z", httpStatus: 0, responseTimeMs: 0 });
      expect(Sentry.captureEvent).toHaveBeenCalledTimes(1);
    });
  });
});
