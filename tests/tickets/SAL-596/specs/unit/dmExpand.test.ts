// SAL-596 unit tests: DM inline-expand type predicate.
import { describe, it, expect } from "vitest";
import { isExpandableDmType } from "@/components/contact/timeline/TimelineInteractionItem";

describe("isExpandableDmType", () => {
  it("matches dm", () => {
    expect(isExpandableDmType("dm")).toBe(true);
    expect(isExpandableDmType("DM")).toBe(true);
  });

  it("matches directmessage and message (incl. spacing/case)", () => {
    expect(isExpandableDmType("direct message")).toBe(true);
    expect(isExpandableDmType("directMessage")).toBe(true);
    expect(isExpandableDmType("Message")).toBe(true);
  });

  it("does not match non-DM interaction types", () => {
    expect(isExpandableDmType("email")).toBe(false);
    expect(isExpandableDmType("call")).toBe(false);
    expect(isExpandableDmType("note")).toBe(false);
    expect(isExpandableDmType("task")).toBe(false);
    expect(isExpandableDmType("meeting")).toBe(false);
  });

  it("handles empty/undefined safely", () => {
    expect(isExpandableDmType(undefined)).toBe(false);
    expect(isExpandableDmType("")).toBe(false);
  });
});
