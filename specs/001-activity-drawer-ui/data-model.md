# Data Model: Activity Drawer UI Polish (SAL-232)

**Branch**: `001-activity-drawer-ui` | **Updated**: 2026-05-01

> **REVISION NOTE**: Original data model (2026-04-29) defined `ActivityDrawerSelection` and `ContactTimelineItem` types for the drawer feature. Those types are no longer needed for this phase — drawer is deferred. No new TypeScript types are introduced.

---

## No New Types

All changes in this phase are pure JSX/rendering changes in `DealView.tsx`. No modifications to `src/types/index.ts`.

---

## Existing Types — In Use (Unchanged)

### PeopleYouKnowPerson (in useDealCache.ts)

Used for the People You Know section. Has both `id` and `email` fields — both available for activity lookup.

```typescript
interface PeopleYouKnowPerson {
  id?: string;
  name: string;        // ← "No name" fallback applies when empty/null
  email: string;       // ← Used as fallback key in contactActivities lookup
  title?: string;
  company?: string;
  linkedin?: string;
  twitter?: string;
  phone?: string;
  location?: string;
  avatar?: string;
}
```

### KeyPersonnel (in useDealCache.ts)

Used for both `peopleYouShouldKnow` (ELT) and `suggestedPeopleFromOrg` sections. Has `id` but `email` is not guaranteed.

```typescript
export interface KeyPersonnel {
  id: string;
  name: string;         // ← "No name" fallback applies when empty/null
  title?: string;
  email?: string;       // ← NOT used for lookup — ID-only per Decision 10
  linked_in?: string;
  profile_pic?: string;
  is_contact?: boolean;
  role?: string;        // ← Owner pill sourced from here (to be removed from JSX)
  persona?: string;     // ← Also used for owner pill (to be removed from JSX)
  isAlumni?: boolean | string;
}
```

### ContactActivitiesMap (in useDealCache.ts)

Already loaded at deal page load. Keyed by contact ID (or sometimes email, per data source).

```typescript
type ContactActivitiesMap = Record<
  string,  // key: contact ID or email
  {
    email_count?: number;
    incoming_email_count?: number;
    dm_sent?: number;
    event_count?: number;
  }
>;
```

---

## Lookup Patterns

### People You Know — ID + Email Fallback

```typescript
const stats = contactActivities[person.id ?? ""]
  ?? contactActivities[person.email ?? ""]
  ?? null;
const hasStats = stats !== undefined && stats !== null;
```

### ELT (peopleYouShouldKnow) — ID Only

```typescript
const stats = contactActivities[person.id] ?? null;
const hasStats = stats !== undefined && stats !== null;
```

### Suggested People (suggestedPeopleFromOrg) — ID Only

```typescript
const stats = contactActivities[person.id] ?? null;
const hasStats = stats !== undefined && stats !== null;
```

---

## JSX Rendering Patterns

### "No name" Fallback (all three sections)

```tsx
// Condition: name is null, undefined, empty string, or whitespace-only
<h3
  className={cn(
    "text-xs font-medium break-words",
    person.name?.trim() ? "text-teams-foreground" : "text-muted-foreground"
  )}
>
  {person.name?.trim() || "No name"}
</h3>
```

### Activity Counter Row — Display Only (no onClick)

```tsx
// Render condition: hasStats === true
// All onClick handlers removed; cursor-pointer class removed
<div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
  <div className="flex items-center gap-1" title="Emails sent">
    <span className="font-medium">{stats.email_count ?? 0}</span>
    <Send className="w-3 h-3 text-blue-500" />
  </div>
  <div className="flex items-center gap-1" title="Emails received">
    <span className="font-medium">{stats.incoming_email_count ?? 0}</span>
    <Inbox className="w-3 h-3 text-amber-500" />
  </div>
  <div className="flex items-center gap-1" title="DMs sent">
    <span className="font-medium">{stats.dm_sent ?? 0}</span>
    <MessageSquare className="w-3 h-3 text-purple-500" />
  </div>
  <div className="flex items-center gap-1" title="Events">
    <span className="font-medium">{stats.event_count ?? 0}</span>
    <CalendarIcon className="w-3 h-3" style={{ color: COLORS.STATUS.WARNING }} />
  </div>
</div>
```

### Owner Pill — Removed

The owner pill was a JSX element in the People You Know contact row rendering `person.role` or `person.persona` as a badge. It is removed entirely. No replacement. The contact name and email fill the space naturally.

---

## Import Change (DealView.tsx)

```typescript
// Add to Lucide React imports:
import { Send, Inbox, /* existing imports */ } from "lucide-react";

// Remove Mail from the People You Know stat row
// (Mail may still be used elsewhere in DealView — check before removing import)
```

---

## Deferred Types (not needed this phase)

These were designed for the drawer feature (deferred):

- `ActivityType` — not needed (no drawer)
- `ActivityDrawerSelection` — not needed (no drawer state)
- `ContactTimelineItem` — not needed (no timeline fetch)
- `ActivityDrawer` component props — not needed
- `useActivityDrawerData` hook — not needed
- IndexedDB cache key pattern `contact_timeline_*` — not needed
