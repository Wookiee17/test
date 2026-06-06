// SAL-596 unit tests: email-detail helper functions.
import { describe, it, expect } from "vitest";
import { getEmailActivityUuid, extractEmailBody } from "@/components/contact/hooks/useEmailDetail";
import type { RawEmail } from "@/components/contact/timeline/types";

describe("getEmailActivityUuid", () => {
  it("prefers activityId over id", () => {
    const email = { activityId: "act-1", id: "id-2" } as unknown as RawEmail;
    expect(getEmailActivityUuid(email)).toBe("act-1");
  });

  it("falls back to id when activityId absent", () => {
    const email = { id: "id-2" } as unknown as RawEmail;
    expect(getEmailActivityUuid(email)).toBe("id-2");
  });

  it("falls back to microsoft_mail_id last", () => {
    const email = { microsoft_mail_id: "msg-9" } as unknown as RawEmail;
    expect(getEmailActivityUuid(email)).toBe("msg-9");
  });

  it("coerces numeric id to string", () => {
    const email = { id: 42 } as unknown as RawEmail;
    expect(getEmailActivityUuid(email)).toBe("42");
  });

  it("returns empty string when no id present", () => {
    expect(getEmailActivityUuid({} as RawEmail)).toBe("");
    expect(getEmailActivityUuid(null)).toBe("");
  });
});

describe("extractEmailBody", () => {
  it("reads lowercase body", () => {
    expect(extractEmailBody({ body: "hello" })).toBe("hello");
  });

  it("reads PascalCase HtmlBody", () => {
    expect(extractEmailBody({ HtmlBody: "<p>hi</p>" })).toBe("<p>hi</p>");
  });

  it("prefers body over textBody", () => {
    expect(extractEmailBody({ body: "primary", textBody: "secondary" })).toBe("primary");
  });

  it("reads nested object content", () => {
    expect(extractEmailBody({ body: { content: "deep" } })).toBe("deep");
  });

  it("returns empty string when no body field exists", () => {
    expect(extractEmailBody({ subject: "x" })).toBe("");
    expect(extractEmailBody(null)).toBe("");
  });
});
