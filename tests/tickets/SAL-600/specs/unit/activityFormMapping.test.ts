import { describe, it, expect } from "vitest";
import {
  buildCreatePayload,
  buildEditPatch,
  formsFromActivity,
  emptyForms,
  isTabValid,
  tabForActivityType,
  type ActivityForms,
} from "@/components/contact/cards/activityFormMapping";
import type { ContactActivity } from "@/api/activityApi";

const CONTACT = "contact-123";

function withForm<K extends keyof ActivityForms>(tab: K, data: ActivityForms[K]): ActivityForms {
  return { ...emptyForms(), [tab]: data };
}

describe("SAL-600 buildCreatePayload", () => {
  it("CALL maps notes/outcome/direction/duration", () => {
    const forms = withForm("CALL", {
      callOutcome: "CONNECTED",
      callDirection: "OUTBOUND",
      callNotes: "Discussed pricing",
      callDurationMinutes: "5",
      occurredAt: "2026-06-04T10:00",
    });
    const p = buildCreatePayload("CALL", forms, CONTACT);
    expect(p.activityType).toBe("CALL");
    expect(p.contactId).toBe(CONTACT);
    expect(p.callOutcome).toBe("CONNECTED");
    expect(p.callDirection).toBe("OUTBOUND");
    expect(p.callDurationSeconds).toBe(300);
    expect(p.callNotes).toBe("Discussed pricing");
  });

  it("NOTE maps body only", () => {
    const forms = withForm("NOTE", { body: "Met at conference.", occurredAt: "2026-06-04T10:00" });
    const p = buildCreatePayload("NOTE", forms, CONTACT);
    expect(p.activityType).toBe("NOTE");
    expect(p.body).toBe("Met at conference.");
  });

  it("TASK maps body/dueDate/isCompleted", () => {
    const forms = withForm("TASK", { body: "Send deck", dueDate: "2026-06-10", isCompleted: false });
    const p = buildCreatePayload("TASK", forms, CONTACT);
    expect(p.activityType).toBe("TASK");
    expect(p.body).toBe("Send deck");
    expect(p.isCompleted).toBe(false);
    expect(p.dueDate).toContain("2026-06-10");
  });

  it("EMAIL maps subject/body/direction", () => {
    const forms = withForm("EMAIL", { subject: "Proposal", emailBody: "Sent proposal", emailDirection: "OUTBOUND", occurredAt: "2026-06-04T10:00" });
    const p = buildCreatePayload("EMAIL", forms, CONTACT);
    expect(p.subject).toBe("Proposal");
    expect(p.emailBody).toBe("Sent proposal");
    expect(p.emailDirection).toBe("OUTBOUND");
  });

  it("MEETING maps notes/outcome/start/duration and falls back to contact email for attendees", () => {
    const forms = withForm("MEETING", {
      meetingOutcome: "COMPLETED",
      meetingStartTime: "2026-06-04T14:00",
      meetingDurationMinutes: "30",
      meetingNotes: "Demo call",
      attendees: "",
    });
    const p = buildCreatePayload("MEETING", forms, CONTACT, "lead@acme.com");
    expect(p.meetingOutcome).toBe("COMPLETED");
    expect(p.meetingDurationSeconds).toBe(1800);
    expect(p.meetingNotes).toBe("Demo call");
    expect(p.attendees).toEqual(["lead@acme.com"]);
  });

  it("DM maps subject/body", () => {
    const forms = withForm("DM", { subject: "Intro template", body: "Hi, following up", occurredAt: "2026-06-04T10:00" });
    const p = buildCreatePayload("DM", forms, CONTACT);
    expect(p.subject).toBe("Intro template");
    expect(p.body).toBe("Hi, following up");
  });
});

describe("SAL-600 buildEditPatch", () => {
  it("CALL puts notes in note and the rest in metadata (full set)", () => {
    const forms = withForm("CALL", {
      callOutcome: "BUSY",
      callDirection: "INBOUND",
      callNotes: "Updated note",
      callDurationMinutes: "2",
      occurredAt: "2026-06-04T10:00",
    });
    const patch = buildEditPatch("CALL", forms);
    expect(patch.note).toBe("Updated note");
    expect(patch.metadata?.callOutcome).toBe("BUSY");
    expect(patch.metadata?.callDirection).toBe("INBOUND");
    expect(patch.metadata?.callDurationSeconds).toBe(120);
  });

  it("TASK puts body in note and dueDate/isCompleted in metadata", () => {
    const forms = withForm("TASK", { body: "Follow up", dueDate: "2026-06-10", isCompleted: true });
    const patch = buildEditPatch("TASK", forms);
    expect(patch.note).toBe("Follow up");
    expect(patch.metadata?.isCompleted).toBe(true);
    expect(String(patch.metadata?.dueDate)).toContain("2026-06-10");
  });
});

describe("SAL-600 formsFromActivity (edit pre-fill)", () => {
  it("round-trips a CALL activity into the call form", () => {
    const activity: ContactActivity = {
      activityId: "a1",
      activityType: "CALL",
      occurredAt: "2026-06-04T10:00:00.000Z",
      note: "Talked pricing",
      metadata: { callOutcome: "CONNECTED", callDirection: "OUTBOUND", callDurationSeconds: 600 },
    };
    const forms = formsFromActivity(activity);
    expect(forms.CALL.callNotes).toBe("Talked pricing");
    expect(forms.CALL.callOutcome).toBe("CONNECTED");
    expect(forms.CALL.callDurationMinutes).toBe("10");
  });

  it("maps MESSAGE activity into the DM tab", () => {
    expect(tabForActivityType("MESSAGE")).toBe("DM");
    const forms = formsFromActivity({ activityId: "a2", activityType: "MESSAGE", note: "hi" });
    expect(forms.DM.body).toBe("hi");
  });
});

describe("SAL-600 isTabValid", () => {
  it("requires call outcome", () => {
    expect(isTabValid("CALL", emptyForms())).toBe(false);
    expect(isTabValid("CALL", withForm("CALL", { callOutcome: "CONNECTED", callDirection: "", callNotes: "", callDurationMinutes: "", occurredAt: "" }))).toBe(true);
  });

  it("requires note/task/dm/email body or subject", () => {
    expect(isTabValid("NOTE", emptyForms())).toBe(false);
    expect(isTabValid("NOTE", withForm("NOTE", { body: "x", occurredAt: "" }))).toBe(true);
    expect(isTabValid("EMAIL", withForm("EMAIL", { subject: "S", emailBody: "", emailDirection: "", occurredAt: "" }))).toBe(true);
  });
});
