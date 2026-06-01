# Data Model: Contact Past Meetings Tabular View

No new data entities or storage introduced. This feature is a pure UI refactor.

## Existing Types Used

### Meeting (local interface in ContactPastMeetingsCard)

```
Meeting {
  id: string               — unique meeting identifier (may be CRM-prefixed)
  eventid: string          — provider event ID
  subject: string          — meeting title displayed in timeline
  start: string            — ISO datetime string for meeting start
  end: string              — ISO datetime string for meeting end
  location: string | null
  onlinemeetinglink: string | null
  eventAttendees: EventAttendee[]
}
```

### ContactTimelineItem (shared type in src/types/index.ts)

```
ContactTimelineItem {
  id: string               — required
  type: ActivityType       — "meetings" for all items here
  timestamp: number        — Unix milliseconds
  subject?: string         — meeting subject
  preview?: string         — attendee count string e.g. "3 attendees"
  fromName?: string        — organizer or first attendee name
  providerId?: string      — eventid from Meeting
  source?: number          — 3 = Event
  typeEnum?: number        — 3 = Meeting
}
```

## Adapter: Meeting → ContactTimelineItem

```
function meetingToTimelineItem(meeting: Meeting): ContactTimelineItem {
  return {
    id: meeting.id,
    type: "meetings",
    timestamp: new Date(meeting.start).getTime(),
    subject: meeting.subject,
    preview: meeting.eventAttendees.length > 0
      ? `${meeting.eventAttendees.length} attendee${meeting.eventAttendees.length === 1 ? "" : "s"}`
      : undefined,
    fromName: meeting.eventAttendees.find(a => a.isorganizer)?.name
           ?? meeting.eventAttendees[0]?.name
           ?? undefined,
    providerId: meeting.eventid,
    source: 3,
    typeEnum: 3,
  };
}
```

No database migrations, IndexedDB schema changes, or API contract changes required.
