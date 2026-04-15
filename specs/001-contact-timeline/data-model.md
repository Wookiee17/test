# Data Model: Contact Unified Timeline Feed

**Branch**: `001-contact-timeline` | **Date**: 2026-04-10

---

## Core Types

### TimelineActivityItemType (discriminated union discriminant)

```typescript
type TimelineActivityItemType =
  | 'interaction'        // From APIs 1F26265E / B9C4E2A7: DMs, calls, voice notes, video notes, email log, meeting log
  | 'email-card'         // From API F9F0A1B2: rich email card with subject, direction, thread
  | 'meeting-card'       // From API ADF2E767: rich meeting card with attendees, location
  | 'upcoming-meeting';  // Reserved: future upcoming meetings API (not yet active)
```

### TimelineActivityItem (unified feed item)

```typescript
interface TimelineActivityItem {
  id: string;                          // Unique ID: `${type}-${source_id}-${timestamp}`
  type: TimelineActivityItemType;      // Discriminant for rendering switch
  timestamp: string;                   // ISO 8601 — used for sort and past/upcoming split
  isPast: boolean;                     // true if timestamp < Date.now()
  payload: InteractionPayload | EmailPayload | MeetingPayload;
}
```

---

## Payload Types (per source)

### InteractionPayload (type: 'interaction')

From APIs `1F26265E` (interaction history) and `B9C4E2A7` (timeline entries):

```typescript
interface InteractionPayload {
  source: '1F26265E' | 'B9C4E2A7';
  interactionType: 'email' | 'dm' | 'meeting' | 'call' | 'voiceNote' | 'videoNote' | string;
  activityText?: string;   // From B9C4E2A7 timeline entries
  activityType?: string;   // From B9C4E2A7 timeline entries
  sourceLabel?: string;    // From B9C4E2A7 timeline entries
  raw: Record<string, unknown>; // Original API response (normalized with fallback field detection)
}
```

### EmailPayload (type: 'email-card')

From API `F9F0A1B2`:

```typescript
interface EmailPayload {
  id: string | number;
  subject: string;
  from: string;
  to: unknown;
  receivedAt: string;
  bodyPreview?: string;     // Truncated for inline display (220 chars)
  hasAttachments?: boolean;
  providerId?: string;
  replies?: RawEmail[];     // For thread reply count badge
  direction: 'sent' | 'received'; // Derived: 'sent' if from matches user email
  replyCount: number;       // replies?.length ?? 0
  raw: RawEmail;            // Original API response
}
```

### MeetingPayload (type: 'meeting-card')

From API `ADF2E767`:

```typescript
interface MeetingPayload {
  id: string;
  eventid: string;
  subject: string;
  start: string;            // ISO date
  end: string;
  location?: string;
  onlinemeetinglink?: string;
  attendeeCount: number;    // eventAttendees.length
  isOnline: boolean;        // !!onlinemeetinglink
  raw: Meeting;             // Original API response
}
```

---

## Feed State (from useContactTimelineData hook)

```typescript
interface ContactTimelineState {
  pastItems: TimelineActivityItem[];       // timestamp < now, sorted newest-first
  upcomingItems: TimelineActivityItem[];   // timestamp >= now, sorted soonest-first
  isLoading: boolean;                      // true only when ALL sources are loading with no cache
  errors: {
    interaction: string | null;
    emails: string | null;
    meetings: string | null;
  };
  hasMoreEmails: boolean;                  // From F9F0A1B2 response.hasMore
  loadMoreEmails: () => void;              // Fetch next page of emails
  refresh: () => void;                     // Manual full refresh (triggered by WebSocket events)
}
```

---

## Normalization Rules

### Timestamp Resolution (interaction history items)

The `1F26265E` API returns interactions with inconsistent timestamp field names. Normalization checks in order:
1. `timestamp`
2. `date`
3. `createdAt`
4. `created_at`
5. `time`
6. Falls back to `new Date().toISOString()` if none found

### Type Resolution (interaction history items)

Checks in order:
1. `type`
2. `interactionType`
3. `interaction_type`
4. `activityType`
5. Falls back to `'unknown'`

### ID Generation

Since interaction history items may lack stable IDs:
```
id = `interaction-${interactionType}-${timestamp}-${index}`
id = `email-card-${email.id}-${email.receivedAt}`
id = `meeting-card-${meeting.eventid}-${meeting.start}`
```

---

## Sorting & Splitting

```typescript
// Sort all merged items newest-first
allItems.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

// Split by current time
const now = Date.now();
const pastItems = allItems.filter(item => new Date(item.timestamp).getTime() < now);
const upcomingItems = allItems.filter(item => new Date(item.timestamp).getTime() >= now);

// Upcoming sorted soonest-first (ascending)
upcomingItems.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
```

---

## API Sources Summary

| Source API | Endpoint ID | Contact Param | Page Size | Cache Key |
|------------|-------------|---------------|-----------|-----------|
| Interaction History | `1F26265E` | `/{contactId}` | N/A (all) | `interactionHistory` |
| Timeline Entries | `B9C4E2A7` | `?contactId=` | N/A (all) | `timelineEntries` |
| Emails | `F9F0A1B2` | `?contactEmail=` | 20 | `emails` |
| Past Meetings | `ADF2E767` | `?emailId=` | 10 | `pastMeetings` |
| Upcoming Meetings | TBD | TBD | TBD | `upcomingMeetings` |

---

## Component Props Contracts

### ContactTimelineFeed

```typescript
interface ContactTimelineFeedProps {
  contactId: string;
  contactEmail?: string;      // Required for emails + meetings APIs
  outreachCooldown?: string;  // Passed through from parent (for future use)
}
```

### TimelineEmailCard

```typescript
interface TimelineEmailCardProps {
  email: EmailPayload;
  onOpen: (raw: RawEmail) => void;
}
```

### TimelineMeetingCard

```typescript
interface TimelineMeetingCardProps {
  meeting: MeetingPayload;
  onOpen: (raw: Meeting) => void;
}
```

### TimelineInteractionItem

```typescript
interface TimelineInteractionItemProps {
  item: InteractionPayload;
  timestamp: string;
}
```

### TimelineUpcomingSeparator

```typescript
// No props — purely presentational
interface TimelineUpcomingSeparatorProps {}
```

### TimelineSkeletonRows

```typescript
interface TimelineSkeletonRowsProps {
  count?: number; // default: 5
}
```
