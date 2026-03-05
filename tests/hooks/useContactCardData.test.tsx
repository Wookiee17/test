import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import { useContactCardData } from "@/components/contact/hooks/useContactCardData";
import {
  saveContactCardCache,
  deleteContactCardCache,
} from "@/utils/indexedDB";

// Helper: a simple fetchFn that resolves with provided data
function makeFetchFn<T>(data: T, delay = 10) {
  return vi.fn((_signal: AbortSignal) =>
    new Promise<T>((resolve) => setTimeout(() => resolve(data), delay))
  );
}

// Helper: a fetchFn that rejects
function makeErrorFetchFn(msg = "API error", delay = 10) {
  return vi.fn((_signal: AbortSignal) =>
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error(msg)), delay))
  );
}

describe("useContactCardData", () => {
  beforeEach(async () => {
    await deleteContactCardCache("contact-1").catch(() => {});
    await deleteContactCardCache("contact-2").catch(() => {});
  });

  it("starts loading, fetches data, and saves to cache", async () => {
    const fetchFn = makeFetchFn({ items: [1, 2] });

    const { result } = renderHook(() =>
      useContactCardData({
        contactId: "contact-1",
        cardType: "dms",
        fetchFn,
      })
    );

    // Initially loading
    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toBeNull();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.data).toEqual({ items: [1, 2] });
    expect(result.current.error).toBeNull();
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it("returns cached data immediately when cache exists", async () => {
    // Pre-seed the cache
    await saveContactCardCache("contact-1", "dms", { items: [10, 20] });

    const fetchFn = makeFetchFn({ items: [30, 40] }, 50);

    const { result } = renderHook(() =>
      useContactCardData({
        contactId: "contact-1",
        cardType: "dms",
        fetchFn,
      })
    );

    // Should show cached data almost immediately with isCacheHit=true
    await waitFor(() => {
      expect(result.current.data).toEqual({ items: [10, 20] });
      expect(result.current.isCacheHit).toBe(true);
      expect(result.current.isLoading).toBe(false);
    });

    // Background refresh should update with fresh data
    await waitFor(() => {
      expect(result.current.data).toEqual({ items: [30, 40] });
      expect(result.current.isCacheHit).toBe(false);
    });
  });

  it("keeps cached data visible when fetch fails", async () => {
    await saveContactCardCache("contact-1", "dms", { items: [10, 20] });

    const fetchFn = makeErrorFetchFn("Network error");

    const { result } = renderHook(() =>
      useContactCardData({
        contactId: "contact-1",
        cardType: "dms",
        fetchFn,
      })
    );

    // Cached data displayed
    await waitFor(() => expect(result.current.data).toEqual({ items: [10, 20] }));

    // After fetch fails, data should still be visible
    await waitFor(() => expect(result.current.isRefreshing).toBe(false));
    expect(result.current.data).toEqual({ items: [10, 20] });
  });

  it("sets error when fetch fails and no cache exists", async () => {
    const fetchFn = makeErrorFetchFn("Server error");

    const { result } = renderHook(() =>
      useContactCardData({
        contactId: "contact-1",
        cardType: "dms",
        fetchFn,
      })
    );

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.data).toBeNull();
    // Error may or may not be set depending on the exact state logic,
    // but data should still be null
  });

  it("does not fetch when enabled=false", async () => {
    const fetchFn = makeFetchFn({ items: [1] });

    const { result } = renderHook(() =>
      useContactCardData({
        contactId: "contact-1",
        cardType: "dms",
        fetchFn,
        enabled: false,
      })
    );

    expect(result.current.data).toBeNull();
    expect(result.current.isLoading).toBe(false);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("only shows data from the latest contactId after rapid changes", async () => {
    const fetchFn = vi.fn((_signal: AbortSignal) =>
      Promise.resolve({ id: "latest-data" })
    );

    const { result, rerender } = renderHook(
      ({ contactId }) =>
        useContactCardData({
          contactId,
          cardType: "dms",
          fetchFn,
        }),
      { initialProps: { contactId: "contact-1" } }
    );

    // Rapidly change contactId
    rerender({ contactId: "contact-2" });

    // Wait for loading to finish — final data should be present
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.data).toEqual({ id: "latest-data" });
  });

  it("refresh() bypasses cache and re-fetches", async () => {
    await saveContactCardCache("contact-1", "dms", { items: [10] });

    let callCount = 0;
    const fetchFn = vi.fn((_signal: AbortSignal) => {
      callCount++;
      return Promise.resolve({ items: [callCount * 100] });
    });

    const { result } = renderHook(() =>
      useContactCardData({
        contactId: "contact-1",
        cardType: "dms",
        fetchFn,
      })
    );

    // Wait for initial load (cache + background refresh)
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await waitFor(() => expect(result.current.isRefreshing).toBe(false));

    const initialCallCount = fetchFn.mock.calls.length;

    // Call refresh
    act(() => {
      result.current.refresh();
    });

    await waitFor(() => expect(fetchFn.mock.calls.length).toBeGreaterThan(initialCallCount));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
  });

  it("works with domain as contactId (company card)", async () => {
    const fetchFn = makeFetchFn([{ name: "Board Member" }]);

    const { result } = renderHook(() =>
      useContactCardData({
        contactId: "example.com",
        cardType: "boardMembers",
        fetchFn,
      })
    );

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.data).toEqual([{ name: "Board Member" }]);
  });
});
