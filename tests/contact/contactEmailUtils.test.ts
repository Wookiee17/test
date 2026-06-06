/**
 * Unit tests for multi-email combining helpers on the contact page.
 * Covers: building the email list from email_ids, the &contactEmails= param,
 * the cache key, and the client-side per-email past-meetings merge/dedupe.
 */
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("@/lib/utils", () => ({ API_BASE_URL: "https://api.test" }));

import {
  buildContactEmailList,
  buildContactEmailsParam,
  buildEmailSetCacheKey,
  fetchPastMeetingsAcrossEmails,
} from "@/components/contact/utils/contactEmailUtils";

describe("buildContactEmailList", () => {
  it("returns primary first, then active email_ids, deduped case-insensitively", () => {
    const { primary, all } = buildContactEmailList({
      email: "Gji@apple.com",
      email_ids: [
        { email_address: "gji@apple.com", is_active: true }, // dup of primary
        { email_address: "gji@personal.com", is_active: true },
        { email_address: "old@apple.com", is_active: false }, // inactive → excluded
      ],
    });
    expect(primary).toBe("Gji@apple.com");
    expect(all).toEqual(["Gji@apple.com", "gji@personal.com"]);
  });

  it("falls back to the provided fallback email when data has none", () => {
    const { primary, all } = buildContactEmailList(null, "fallback@x.com");
    expect(primary).toBe("fallback@x.com");
    expect(all).toEqual(["fallback@x.com"]);
  });

  it("keeps addresses with undefined is_active (only excludes explicit false)", () => {
    const { all } = buildContactEmailList({
      email: "a@x.com",
      email_ids: [{ email_address: "b@x.com" }],
    });
    expect(all).toEqual(["a@x.com", "b@x.com"]);
  });
});

describe("buildContactEmailsParam", () => {
  it("lists the additional addresses, excluding the primary", () => {
    expect(buildContactEmailsParam("a@x.com", ["a@x.com", "b@x.com", "c@x.com"])).toBe(
      "&contactEmails=" + encodeURIComponent("b@x.com,c@x.com")
    );
  });

  it("returns empty string when there is only the primary", () => {
    expect(buildContactEmailsParam("a@x.com", ["a@x.com"])).toBe("");
  });
});

describe("buildEmailSetCacheKey", () => {
  it("is stable regardless of the order of additional addresses", () => {
    const k1 = buildEmailSetCacheKey("a@x.com", ["a@x.com", "b@x.com", "c@x.com"]);
    const k2 = buildEmailSetCacheKey("a@x.com", ["a@x.com", "c@x.com", "b@x.com"]);
    expect(k1).toBe(k2);
    expect(k1).toBe("a@x.com|b@x.com|c@x.com");
  });

  it("differs when the email set differs", () => {
    expect(buildEmailSetCacheKey("a@x.com", ["a@x.com"])).not.toBe(
      buildEmailSetCacheKey("a@x.com", ["a@x.com", "b@x.com"])
    );
  });
});

describe("fetchPastMeetingsAcrossEmails", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const store = new Map<string, string>([["authToken", "t"]]);
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
      setItem: (k: string, v: string) => void store.set(k, String(v)),
      removeItem: (k: string) => void store.delete(k),
      clear: () => store.clear(),
    });
  });

  it("fetches once per email and merges + dedupes events by id", async () => {
    const byEmail: Record<string, unknown> = {
      "a%40x.com": { events: [{ id: "m1" }, { id: "m2" }], hasMore: false },
      "b%40x.com": { events: [{ id: "m2" }, { id: "m3" }], hasMore: true, crmProviderId: "crm-1" },
    };
    global.fetch = vi.fn().mockImplementation((url: string) => {
      const match = Object.keys(byEmail).find((e) => url.includes(`emailId=${e}`));
      return Promise.resolve({ ok: true, status: 200, json: async () => byEmail[match!] });
    }) as typeof global.fetch;

    const merged = await fetchPastMeetingsAcrossEmails({ emails: ["a@x.com", "b@x.com"], pageSize: 3 });

    expect((global.fetch as ReturnType<typeof vi.fn>)).toHaveBeenCalledTimes(2);
    expect(merged.events.map((m) => m.id)).toEqual(["m1", "m2", "m3"]); // m2 deduped
    expect(merged.totalEvents).toBe(3);
    expect(merged.hasMore).toBe(true); // OR across responses
    expect(merged.crmProviderId).toBe("crm-1");
  });

  it("treats 404 from one email as empty without failing the merge", async () => {
    global.fetch = vi.fn().mockImplementation((url: string) => {
      if (url.includes("gone%40x.com")) return Promise.resolve({ ok: false, status: 404 });
      return Promise.resolve({ ok: true, status: 200, json: async () => ({ events: [{ id: "m1" }] }) });
    }) as typeof global.fetch;

    const merged = await fetchPastMeetingsAcrossEmails({ emails: ["ok@x.com", "gone@x.com"], pageSize: 3 });
    expect(merged.events.map((m) => m.id)).toEqual(["m1"]);
  });

  it("de-dupes the input email list (case-insensitive) before fetching", async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ events: [] }) }) as typeof global.fetch;
    await fetchPastMeetingsAcrossEmails({ emails: ["A@x.com", "a@x.com"], pageSize: 3 });
    expect((global.fetch as ReturnType<typeof vi.fn>)).toHaveBeenCalledTimes(1);
  });
});
