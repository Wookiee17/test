/**
 * Representative test for the US4 call-site change (SAL-460 follow-up):
 * captureApiError is invoked only for 5xx/network failures, NOT for 4xx,
 * while the existing throw behavior is preserved for all non-ok responses.
 * The pattern is identical across all src/api/*.ts files.
 */
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("@/utils/errorTracking", () => ({
  captureApiError: vi.fn(),
}));

import { activityApi } from "@/api/activityApi";
import { captureApiError } from "@/utils/errorTracking";

function mockFetchStatus(status: number): void {
  global.fetch = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => ({}),
  }) as typeof global.fetch;
}

describe("activityApi.getActivity — US4 4xx noise reduction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const store = new Map<string, string>([["authToken", "test-token"]]);
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
      setItem: (k: string, v: string) => void store.set(k, String(v)),
      removeItem: (k: string) => void store.delete(k),
      clear: () => store.clear(),
    });
  });

  it("does NOT call captureApiError on a 404, but still throws", async () => {
    mockFetchStatus(404);
    await expect(activityApi.getActivity("a1")).rejects.toThrow();
    expect(captureApiError).not.toHaveBeenCalled();
  });

  it("does NOT call captureApiError on a 401, but still throws", async () => {
    mockFetchStatus(401);
    await expect(activityApi.getActivity("a1")).rejects.toThrow();
    expect(captureApiError).not.toHaveBeenCalled();
  });

  it("calls captureApiError on a 500 and still throws", async () => {
    mockFetchStatus(500);
    await expect(activityApi.getActivity("a1")).rejects.toThrow();
    expect(captureApiError).toHaveBeenCalledTimes(1);
    expect(captureApiError).toHaveBeenCalledWith(
      expect.objectContaining({ endpoint: "/C3D4E5F6", httpStatus: 500 })
    );
  });

  it("does NOT call captureApiError on a successful 200", async () => {
    mockFetchStatus(200);
    await expect(activityApi.getActivity("a1")).resolves.toBeDefined();
    expect(captureApiError).not.toHaveBeenCalled();
  });
});
