/**
 * Unit tests for the global fetch interceptor 5xx safety net (US2, SAL-460 follow-up).
 * Verifies that setupFetchInterceptor captures 5xx via captureApiError, preserves the
 * 401 logout path, and ignores 2xx/4xx.
 */
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("@/utils/errorTracking", () => ({
  captureApiError: vi.fn(),
  clearUser: vi.fn(),
  addBreadcrumb: vi.fn(),
}));

vi.mock("@/utils/indexedDB", () => ({
  clearAllUserData: vi.fn(),
}));

import { setupFetchInterceptor } from "@/utils/authUtils";
import { captureApiError, clearUser } from "@/utils/errorTracking";

/** Install the interceptor over a fresh mock that resolves the given response. */
function installWithResponse(resp: Partial<Response>): void {
  window.fetch = vi.fn().mockResolvedValue(resp) as typeof window.fetch;
  setupFetchInterceptor();
}

describe("setupFetchInterceptor — 5xx safety net (US2)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
      setItem: (k: string, v: string) => void store.set(k, String(v)),
      removeItem: (k: string) => void store.delete(k),
      clear: () => store.clear(),
    });
  });

  it("captures a 5xx with the request URL and responseTimeMs 0", async () => {
    installWithResponse({ status: 503 });
    await window.fetch("/Y");
    expect(captureApiError).toHaveBeenCalledWith({
      endpoint: "/Y",
      httpStatus: 503,
      responseTimeMs: 0,
    });
  });

  it("does NOT capture a 200 response", async () => {
    installWithResponse({ status: 200 });
    await window.fetch("/ok");
    expect(captureApiError).not.toHaveBeenCalled();
  });

  it("does NOT capture a 404 response", async () => {
    installWithResponse({ status: 404 });
    await window.fetch("/missing");
    expect(captureApiError).not.toHaveBeenCalled();
  });

  it("routes a 401 to the auth-failure path, not captureApiError", async () => {
    // Swap in a writable location so handleAuthFailure's `location.href = ...`
    // sets a property instead of triggering a (jsdom-unimplemented) navigation.
    const orig = window.location;
    Object.defineProperty(window, "location", {
      configurable: true,
      writable: true,
      value: { pathname: "/", href: "" },
    });
    try {
      installWithResponse({ status: 401 });
      await window.fetch("/protected");
      expect(captureApiError).not.toHaveBeenCalled();
      // handleAuthFailure clears Sentry user context as part of logout
      expect(clearUser).toHaveBeenCalled();
    } finally {
      Object.defineProperty(window, "location", {
        configurable: true,
        writable: true,
        value: orig,
      });
    }
  });

  it("extracts the URL from a Request object for a 5xx", async () => {
    installWithResponse({ status: 500 });
    const req = new Request("http://localhost/from-request");
    await window.fetch(req);
    expect(captureApiError).toHaveBeenCalledWith({
      endpoint: "http://localhost/from-request",
      httpStatus: 500,
      responseTimeMs: 0,
    });
  });

  it("returns the original response unchanged", async () => {
    const resp = { status: 503, marker: "orig" } as unknown as Response;
    installWithResponse(resp);
    const out = await window.fetch("/Y");
    expect(out).toBe(resp);
  });
});
