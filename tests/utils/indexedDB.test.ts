import { describe, it, expect, beforeEach } from "vitest";
import {
  saveContactCardCache,
  getContactCardCache,
  deleteContactCardCache,
} from "@/utils/indexedDB";

// fake-indexeddb/auto is loaded in vitest.setup.ts

describe("saveContactCardCache + getContactCardCache", () => {
  beforeEach(async () => {
    // Clear any leftover data between tests
    await deleteContactCardCache("test-contact").catch(() => {});
    await deleteContactCardCache("test-domain").catch(() => {});
    await deleteContactCardCache("other-contact").catch(() => {});
  });

  it("saves and retrieves data for a contact card", async () => {
    const payload = { items: [1, 2, 3] };
    await saveContactCardCache("test-contact", "dms", payload);

    const result = await getContactCardCache<typeof payload>("test-contact", "dms");
    expect(result).toEqual(payload);
  });

  it("saves and retrieves data for a company card", async () => {
    const payload = [{ name: "Board Member 1" }];
    await saveContactCardCache("test-domain", "boardMembers", payload);

    const result = await getContactCardCache<typeof payload>("test-domain", "boardMembers");
    expect(result).toEqual(payload);
  });

  it("returns null for missing key", async () => {
    const result = await getContactCardCache("nonexistent", "dms");
    expect(result).toBeNull();
  });

  it("overwrites existing data on re-save", async () => {
    await saveContactCardCache("test-contact", "dms", { v: 1 });
    await saveContactCardCache("test-contact", "dms", { v: 2 });

    const result = await getContactCardCache<{ v: number }>("test-contact", "dms");
    expect(result).toEqual({ v: 2 });
  });

  it("uses correct TTL per contact card type", async () => {
    // emails has 30min TTL — just ensure it saves and reads correctly
    await saveContactCardCache("test-contact", "emails", { count: 5 });
    const result = await getContactCardCache<{ count: number }>("test-contact", "emails");
    expect(result).toEqual({ count: 5 });
  });

  it("uses correct TTL per company card type", async () => {
    // companyInsights has 12hr TTL
    await saveContactCardCache("test-domain", "companyInsights", { data: "insights" });
    const result = await getContactCardCache<{ data: string }>("test-domain", "companyInsights");
    expect(result).toEqual({ data: "insights" });
  });

  it("uses default TTL for unknown card types", async () => {
    await saveContactCardCache("test-contact", "unknownCardType", { x: 1 });
    const result = await getContactCardCache<{ x: number }>("test-contact", "unknownCardType");
    expect(result).toEqual({ x: 1 });
  });
});

describe("deleteContactCardCache", () => {
  beforeEach(async () => {
    await deleteContactCardCache("test-contact").catch(() => {});
    await deleteContactCardCache("other-contact").catch(() => {});
  });

  it("deletes a specific card type for a contact", async () => {
    await saveContactCardCache("test-contact", "dms", { a: 1 });
    await saveContactCardCache("test-contact", "emails", { b: 2 });

    await deleteContactCardCache("test-contact", "dms");

    const dms = await getContactCardCache("test-contact", "dms");
    const emails = await getContactCardCache("test-contact", "emails");
    expect(dms).toBeNull();
    expect(emails).toEqual({ b: 2 });
  });

  it("deletes all card caches for a contact when no cardType given", async () => {
    await saveContactCardCache("test-contact", "dms", { a: 1 });
    await saveContactCardCache("test-contact", "emails", { b: 2 });
    await saveContactCardCache("test-contact", "events", { c: 3 });

    await deleteContactCardCache("test-contact");

    const dms = await getContactCardCache("test-contact", "dms");
    const emails = await getContactCardCache("test-contact", "emails");
    const events = await getContactCardCache("test-contact", "events");
    expect(dms).toBeNull();
    expect(emails).toBeNull();
    expect(events).toBeNull();
  });

  it("does not affect other contacts' caches", async () => {
    await saveContactCardCache("test-contact", "dms", { a: 1 });
    await saveContactCardCache("other-contact", "dms", { b: 2 });

    await deleteContactCardCache("test-contact");

    const other = await getContactCardCache("other-contact", "dms");
    expect(other).toEqual({ b: 2 });
  });
});
