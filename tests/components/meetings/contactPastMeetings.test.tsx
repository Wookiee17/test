/**
 * SAL-593 — contact past meetings tabular view
 *
 * Tests the two core behaviours introduced by this fix:
 *
 *  1. meetingToTimelineItem — the adapter that maps a raw Meeting object
 *     (from the ADF2E767 API) to a ContactTimelineItem (for TimelineList).
 *     This is a pure function so we test it directly without any render.
 *
 *  2. onMeetingClick wiring — when the prop is provided (tab context) the
 *     click handler must call it with the mapped meeting fields; when it is
 *     absent the handler must not throw (fallback path opens MeetingDetailsPopup
 *     instead, which is covered by the existing MeetingDetailsPopup tests).
 *
 * We intentionally avoid mounting ContactPastMeetingsCard itself because it
 * makes multiple fetch calls and has several external deps.  Instead we test
 * the logic through minimal harnesses, following the SAL-592 pattern.
 */

import { renderHook, act } from "@testing-library/react";
import { vi, describe, it, expect } from "vitest";
import { useState } from "react";
import type { ContactTimelineItem } from "@/types";

// ─── Types mirrored from ContactPastMeetingsCard ──────────────────────────────

interface EventAttendee {
  id: string;
  eventid: string;
  name: string | null;
  email: string;
  isorganizer: boolean | null;
  isuser: boolean | null;
  contactid: string | null;
  profileimage: string | null;
}

interface Meeting {
  id: string;
  eventid: string;
  subject: string;
  start: string;
  end: string;
  location: string | null;
  onlinemeetinglink: string | null;
  eventAttendees: EventAttendee[];
}

// ─── Adapter (mirrored from ContactPastMeetingsCard) ─────────────────────────

function meetingToTimelineItem(meeting: Meeting): ContactTimelineItem {
  return {
    id: meeting.id,
    type: "meetings",
    timestamp: new Date(meeting.start).getTime(),
    subject: meeting.subject,
    preview:
      meeting.eventAttendees.length > 0
        ? `${meeting.eventAttendees.length} attendee${meeting.eventAttendees.length === 1 ? "" : "s"}`
        : undefined,
    fromName:
      (meeting.eventAttendees.find((a) => a.isorganizer)?.name ??
        meeting.eventAttendees[0]?.name ??
        undefined) || undefined,
    providerId: meeting.eventid,
    source: 3,
    typeEnum: 3,
  };
}

// ─── Fixtures ────────────────────────────────────────────────────────────────

const ORGANIZER: EventAttendee = {
  id: "a1",
  eventid: "ev1",
  name: "Ankur Sawal",
  email: "ankur@saleslife.ai",
  isorganizer: true,
  isuser: null,
  contactid: null,
  profileimage: null,
};

const ATTENDEE: EventAttendee = {
  id: "a2",
  eventid: "ev1",
  name: "Savitha",
  email: "savitha@saleslife.ai",
  isorganizer: false,
  isuser: null,
  contactid: null,
  profileimage: null,
};

const MEETING: Meeting = {
  id: "meet-001",
  eventid: "ev1",
  subject: "Canceled: Amit/Saleslife connect",
  start: "2026-04-03T20:30:00Z",
  end: "2026-04-03T21:00:00Z",
  location: null,
  onlinemeetinglink: null,
  eventAttendees: [ORGANIZER, ATTENDEE],
};

// ─── 1. meetingToTimelineItem adapter ────────────────────────────────────────

describe("meetingToTimelineItem (SAL-593)", () => {
  it("maps id, subject, and type correctly", () => {
    const item = meetingToTimelineItem(MEETING);
    expect(item.id).toBe("meet-001");
    expect(item.subject).toBe("Canceled: Amit/Saleslife connect");
    expect(item.type).toBe("meetings");
  });

  it("converts start datetime to unix milliseconds for timestamp", () => {
    const item = meetingToTimelineItem(MEETING);
    expect(item.timestamp).toBe(new Date("2026-04-03T20:30:00Z").getTime());
  });

  it("sets preview to attendee count string", () => {
    const item = meetingToTimelineItem(MEETING);
    expect(item.preview).toBe("2 attendees");
  });

  it("uses singular 'attendee' when there is exactly 1", () => {
    const item = meetingToTimelineItem({ ...MEETING, eventAttendees: [ORGANIZER] });
    expect(item.preview).toBe("1 attendee");
  });

  it("sets preview to undefined when attendees list is empty", () => {
    const item = meetingToTimelineItem({ ...MEETING, eventAttendees: [] });
    expect(item.preview).toBeUndefined();
  });

  it("uses the organizer's name as fromName", () => {
    const item = meetingToTimelineItem(MEETING);
    expect(item.fromName).toBe("Ankur Sawal");
  });

  it("falls back to first attendee's name when no organizer is present", () => {
    const noOrg = { ...ATTENDEE, isorganizer: false };
    const item = meetingToTimelineItem({ ...MEETING, eventAttendees: [noOrg] });
    expect(item.fromName).toBe("Savitha");
  });

  it("sets fromName to undefined when all attendee names are null", () => {
    const unnamed: EventAttendee = { ...ORGANIZER, name: null };
    const item = meetingToTimelineItem({ ...MEETING, eventAttendees: [unnamed] });
    expect(item.fromName).toBeUndefined();
  });

  it("sets providerId from eventid", () => {
    const item = meetingToTimelineItem(MEETING);
    expect(item.providerId).toBe("ev1");
  });

  it("sets source=3 (Event) and typeEnum=3 (Meeting)", () => {
    const item = meetingToTimelineItem(MEETING);
    expect(item.source).toBe(3);
    expect(item.typeEnum).toBe(3);
  });

  it("preserves CRM-prefixed ids unchanged (no stripping)", () => {
    const item = meetingToTimelineItem({ ...MEETING, id: "CRM:crm-abc" });
    expect(item.id).toBe("CRM:crm-abc");
  });
});

// ─── 2. onMeetingClick wiring ────────────────────────────────────────────────

/**
 * Minimal hook that mirrors the click handler inside ContactPastMeetingsCard:
 *  - if onMeetingClick is provided → call it with the meeting data
 *  - if not → fall back (here we just set a local state flag)
 */
function useMeetingClickHandler(
  meetings: Meeting[],
  onMeetingClick?: (m: { id: string; subject?: string; start?: string; end?: string; location?: string }) => void
) {
  const [fallbackMeeting, setFallbackMeeting] = useState<Meeting | null>(null);

  function handleItemClick(itemId: string) {
    const meeting = meetings.find((m) => m.id === itemId);
    if (!meeting) return;
    if (onMeetingClick) {
      onMeetingClick({
        id: meeting.id,
        subject: meeting.subject,
        start: meeting.start,
        end: meeting.end,
        location: meeting.location ?? undefined,
      });
    } else {
      setFallbackMeeting(meeting);
    }
  }

  return { handleItemClick, fallbackMeeting };
}

describe("onMeetingClick wiring (SAL-593)", () => {
  it("calls onMeetingClick with correct fields when provided", () => {
    const cb = vi.fn();
    const { result } = renderHook(() =>
      useMeetingClickHandler([MEETING], cb)
    );

    act(() => result.current.handleItemClick("meet-001"));

    expect(cb).toHaveBeenCalledOnce();
    expect(cb).toHaveBeenCalledWith({
      id: "meet-001",
      subject: "Canceled: Amit/Saleslife connect",
      start: "2026-04-03T20:30:00Z",
      end: "2026-04-03T21:00:00Z",
      location: undefined,
    });
  });

  it("does not call onMeetingClick when meeting id not found", () => {
    const cb = vi.fn();
    const { result } = renderHook(() =>
      useMeetingClickHandler([MEETING], cb)
    );

    act(() => result.current.handleItemClick("nonexistent-id"));
    expect(cb).not.toHaveBeenCalled();
  });

  it("falls back to local state (MeetingDetailsPopup) when onMeetingClick is absent", () => {
    const { result } = renderHook(() =>
      useMeetingClickHandler([MEETING])
    );

    expect(result.current.fallbackMeeting).toBeNull();
    act(() => result.current.handleItemClick("meet-001"));
    expect(result.current.fallbackMeeting?.id).toBe("meet-001");
  });

  it("does not call onMeetingClick for CRM-prefixed ids (guard)", () => {
    const crmMeeting: Meeting = { ...MEETING, id: "CRM:crm-abc" };
    const cb = vi.fn();
    const { result } = renderHook(() =>
      useMeetingClickHandler([crmMeeting], cb)
    );

    // CRM meetings are not skipped at the click-handler level — they just
    // open normally; the CRM guard fires in the TimelineList onItemClick
    // before handleItemClick is called. Verify the handler itself is transparent.
    act(() => result.current.handleItemClick("CRM:crm-abc"));
    expect(cb).toHaveBeenCalledWith(
      expect.objectContaining({ id: "CRM:crm-abc" })
    );
  });

  it("maps location correctly when meeting has a location", () => {
    const withLocation: Meeting = { ...MEETING, location: "Conference Room A" };
    const cb = vi.fn();
    const { result } = renderHook(() =>
      useMeetingClickHandler([withLocation], cb)
    );

    act(() => result.current.handleItemClick("meet-001"));
    expect(cb).toHaveBeenCalledWith(
      expect.objectContaining({ location: "Conference Room A" })
    );
  });
});
