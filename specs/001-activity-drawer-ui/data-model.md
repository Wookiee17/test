# Data Model: Timeline Activity Drawer UI

**Branch**: `001-activity-drawer-ui` | **Date**: 2026-04-29

---

## New Types (src/types/index.ts)

### ActivityDrawerSelection

Represents the currently-active drawer state. `null` = drawer closed.

```typescript
export type ActivityType = "email-sent" | "email-received" | "dm" | "meetings";

export interface ActivityDrawerSelection {
  contactId: string;       // person.id — used for API calls + filter
  contactName: string;     // Display name in drawer heading
  contactEmail?: string;   // Used for F9F0A1B2 (email endpoint) and ADF2E767 (meetings)
  activityType: ActivityType;
}
```

**Validation rules:**
- `contactId` must be non-empty string
- `activityType` must be one of four values
- `contactEmail` optional but needed for email/meeting fetches

---

### ContactTimelineItem

Normalized shape for a single item shown in the drawer timeline. Derived from three source endpoints.

```typescript
export interface ContactTimelineItem {
  id: string;                    // Unique per item (engagement id or email id)
  type: ActivityType;
  timestamp: number;             // Unix ms — for sorting
  subject?: string;              // Email subject, meeting title, or DM snippet
  preview?: string;              // Body preview (truncated)
  link?: string;                 // Deep-link to open full item (null if unavailable)
  fromName?: string;             // Sender/organizer name
}
```

**Source mapping:**

| ActivityType | Source Endpoint | Key Fields Used |
|---|---|---|
| `email-sent` | F9F0A1B2 | `id`, `subject`, `bodyPreview`, `date`, `from.name` |
| `email-received` | F9F0A1B2 | `id`, `subject`, `bodyPreview`, `date`, `from.name` |
| `dm` | B9C4E2A7 | `engagement.id`, `engagement.type`, `engagement.bodyPreview`, `engagement.timestamp` |
| `meetings` | ADF2E767 | `id`, `subject`, `start`, `link` |

---

## Existing Types — No Changes

### ContactActivityStat (already in codebase)

```typescript
// From useDealCache.ts (ContactActivitiesMap)
type ContactActivityStat = {
  email_count?: number;
  incoming_email_count?: number;
  dm_sent?: number;
  event_count?: number;
};
// Accessed via: contactActivities[person.id]
```

No changes needed — this drives the badge count displays.

### DealEvent (already in codebase)

```typescript
// From useDealCache.ts — used in Past Activity card
interface DealEvent {
  id?: string;
  subject?: string;
  start?: string;
  end?: string;
  timestamp?: number | string;
  date?: string;
  location?: string;
  description?: string;
  link?: string | null;
  htmlbody?: string | null;
}
```

No changes needed — Past Activity card continues to use `dealEvents` array from `useDealCache`. Filtering is client-side.

---

## State Shape in DealView.tsx

```typescript
// New state added to DealView
const [activityDrawerSelection, setActivityDrawerSelection] =
  useState<ActivityDrawerSelection | null>(null);

// Derived: Past Activity filter is active when selection exists
const pastActivityFilter = activityDrawerSelection
  ? { contactId: activityDrawerSelection.contactId, contactName: activityDrawerSelection.contactName }
  : null;
```

---

## Cache Key Pattern (IndexedDB deal_cache store)

Per-contact timeline items are cached in the existing `deal_cache` store using a namespaced composite key:

```
Key pattern:  contact_timeline_{contactId}_{activityType}
Example:      contact_timeline_abc123_email-sent

Stored value: {
  id: "contact_timeline_abc123_email-sent",
  data: {
    dealId: "contact_timeline_abc123_email-sent",  // reusing dealId field as key
    sectionType: "contact_activities",              // closest existing enum value
    payload: ContactTimelineItem[],
    timestamp: Date.now()
  },
  timestamp: Date.now()
}

TTL: 30 minutes (1,800,000 ms)
```

No new IndexedDB store required. No DB_VERSION bump.

---

## Component Props

### ActivityDrawer

```typescript
interface ActivityDrawerProps {
  selection: ActivityDrawerSelection | null;         // null = closed
  onClose: () => void;
  dealId: string;                                    // For cache key scoping
}
```

### useActivityDrawerData

```typescript
interface UseActivityDrawerDataResult {
  items: ContactTimelineItem[];
  isLoading: boolean;
  error: string | null;
  hasMore: boolean;   // true if > 5 items exist (enables View All)
}

function useActivityDrawerData(
  selection: ActivityDrawerSelection | null,
  dealId: string
): UseActivityDrawerDataResult
```
