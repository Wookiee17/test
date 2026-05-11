import { describe, it, expect } from "vitest";
import {
  formatDealSize,
  formatStage,
  resolveSelectedDealId,
} from "@/components/meetings/utils/dealCardUtils";

describe("formatDealSize", () => {
  it("formats numbers >= 1M with one decimal", () => {
    expect(formatDealSize(1_500_000)).toBe("$1.5M");
    expect(formatDealSize(2_300_000)).toBe("$2.3M");
  });

  it("strips trailing .0 on whole millions", () => {
    expect(formatDealSize(1_000_000)).toBe("$1M");
    expect(formatDealSize(5_000_000)).toBe("$5M");
  });

  it("formats numbers >= 1k as rounded thousands", () => {
    expect(formatDealSize(500_000)).toBe("$500k");
    expect(formatDealSize(12_000)).toBe("$12k");
    expect(formatDealSize(1_499)).toBe("$1k");
    expect(formatDealSize(1_500)).toBe("$2k");
  });

  it("returns plain dollar amount for values < 1k", () => {
    expect(formatDealSize(42)).toBe("$42");
    expect(formatDealSize(0)).toBe("$0");
  });

  it("accepts numeric strings", () => {
    expect(formatDealSize("500000")).toBe("$500k");
    expect(formatDealSize("1500000")).toBe("$1.5M");
  });

  it("returns null for empty / nullish / NaN", () => {
    expect(formatDealSize(null)).toBeNull();
    expect(formatDealSize(undefined)).toBeNull();
    expect(formatDealSize("")).toBeNull();
    expect(formatDealSize("not a number")).toBeNull();
  });
});

describe("formatStage", () => {
  it("splits camelCase into spaced words", () => {
    expect(formatStage("closedWon")).toBe("Closed Won");
    expect(formatStage("appointmentScheduled")).toBe("Appointment Scheduled");
  });

  it("replaces underscores and dashes with spaces", () => {
    expect(formatStage("negotiation_step")).toBe("Negotiation Step");
    expect(formatStage("decision-maker-bought-in")).toBe("Decision Maker Bought In");
  });

  it("title-cases each word", () => {
    expect(formatStage("discovery")).toBe("Discovery");
    expect(formatStage("DISCOVERY")).toBe("DISCOVERY");
    expect(formatStage("contract sent")).toBe("Contract Sent");
  });

  it("trims surrounding whitespace", () => {
    expect(formatStage("  proposal  ")).toBe("Proposal");
  });
});

describe("resolveSelectedDealId", () => {
  const base = {
    hasDeal: true,
    hasMultipleDeals: false,
    defaultDealId: null as string | null,
    dealIds: ["a", "b", "c"],
    storedAssoc: null as string | null,
  };

  it("returns null when hasDeal is false", () => {
    expect(resolveSelectedDealId({ ...base, hasDeal: false })).toBeNull();
  });

  it("returns null when there are no deals", () => {
    expect(resolveSelectedDealId({ ...base, dealIds: [] })).toBeNull();
  });

  it("returns the stored localStorage pick when it matches a known deal", () => {
    expect(
      resolveSelectedDealId({ ...base, hasMultipleDeals: true, storedAssoc: "b" })
    ).toBe("b");
  });

  it("ignores a stored pick that no longer matches a known deal", () => {
    expect(
      resolveSelectedDealId({
        ...base,
        hasMultipleDeals: true,
        storedAssoc: "zzz",
        defaultDealId: "c",
      })
    ).toBe("c");
  });

  it("falls back to defaultDealId when no stored pick exists", () => {
    expect(
      resolveSelectedDealId({ ...base, hasMultipleDeals: true, defaultDealId: "c" })
    ).toBe("c");
  });

  it("ignores defaultDealId that points to a non-existent deal", () => {
    expect(
      resolveSelectedDealId({ ...base, hasMultipleDeals: true, defaultDealId: "zzz" })
    ).toBeNull();
  });

  it("auto-picks the only deal when hasMultipleDeals is false", () => {
    expect(
      resolveSelectedDealId({ ...base, hasMultipleDeals: false, dealIds: ["only"] })
    ).toBe("only");
  });

  it("returns null when multi-deal + no default + nothing stored", () => {
    expect(
      resolveSelectedDealId({ ...base, hasMultipleDeals: true, dealIds: ["a", "b"] })
    ).toBeNull();
  });

  it("prefers stored pick over defaultDealId", () => {
    expect(
      resolveSelectedDealId({
        ...base,
        hasMultipleDeals: true,
        storedAssoc: "a",
        defaultDealId: "b",
      })
    ).toBe("a");
  });
});
