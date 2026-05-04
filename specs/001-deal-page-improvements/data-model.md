# Data Model: SAL-232 Deal Page Improvements

## Existing Types (unchanged)

```typescript
// src/types/index.ts — already exists
type ActivityType = "email-sent" | "email-received" | "dm" | "meetings";

interface ActivityDrawerSelection {
  contactId: string;
  contactName: string;
  contactEmail?: string;
  activityType: ActivityType;
}

interface ContactTimelineItem {
  id: string;
  type: ActivityType;
  timestamp: number;
  subject?: string;
  preview?: string;
  link?: string;
  fromName?: string;
  source?: number;
  typeEnum?: number;
}
```

## New Types

```typescript
// Add to src/types/index.ts

/** Filter state for the Past Activities section */
interface PastActivitiesFilter {
  contactId: string | null;    // null = all contacts
  activityType: ActivityType | null;  // null = all types
}

/** A known contact for display in filter dropdown */
interface PastActivitiesContact {
  id: string;
  name: string;
  email: string;
  profile_pic?: string;
}
```

## Hook Interfaces (new)

```typescript
// src/components/deal/hooks/usePastActivities.ts (NEW)

interface UsePastActivitiesParams {
  dealId: string;
  contactIds: string[];         // from peopleYouKnow — fetches progressively as contacts load
  filter: PastActivitiesFilter;
  pageSize?: number;            // default: 5
}

interface UsePastActivitiesResult {
  items: ContactTimelineItem[];
  isLoading: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => void;         // used by "Show More" modal
}
```

## API Contract (existing endpoint, new usage)

```
GET /117FED7D
  dealId:     string    (required)
  contactIds: string    (CSV of contact IDs — all People You Know)
  page:       number    (1-based)
  pageSize:   number    (5 for card, 15 for modal)
  types:      string?   ("email" | "dm" | "meeting" — omit for all types)

Response:
  { items: RawTimelineItem[], hasMore: boolean }
```

**AND filter logic**: When `filter.contactId` AND `filter.activityType` both set:
- Pass only that `contactId` in `contactIds` param
- Pass the mapped `types` param
- Client-side email direction filter applies for email-sent/email-received as before

## State Changes in DealView.tsx

```typescript
// Replace activityDrawerSelection with:
const [activityModalSelection, setActivityModalSelection] = useState<ActivityDrawerSelection | null>(null);

// New state for Past Activities section:
const [pastActivitiesFilter, setPastActivitiesFilter] = useState<PastActivitiesFilter>({
  contactId: null,
  activityType: null,
});
const [showPastActivitiesModal, setShowPastActivitiesModal] = useState(false);
```

## Component Tree (changes only)

```
DealView
├── DealHeader (MODIFIED: add overview row, change org chart handler)
├── Masonry grid
│   ├── [Deal Overview card REMOVED]
│   ├── PastActivitiesCard (NEW — replaces deal-level activities section)
│   │   ├── ActivityFilterDropdown (NEW)
│   │   └── TimelineList (reused from ActivityDrawer.tsx)
│   ├── People You Know card (MODIFIED: click sets pastActivitiesFilter)
│   ├── Deal Health card (MODIFIED: WIP watermark wrapper)
│   └── Deal Summary card (MODIFIED: WIP watermark wrapper)
├── ActivityModal (MODIFIED ActivityDrawer: sidebar → Dialog)
└── PastActivitiesFullModal (NEW: "Show More" modal)
    └── TimelineList (reused)
```
