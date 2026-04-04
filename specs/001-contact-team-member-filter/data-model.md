# Data Model: Team Member Tag & Filter in Contact List

**Date**: 2026-04-02
**Branch**: `001-contact-team-member-filter`

---

## Modified Entity: Contact

**File**: `src/types/index.ts` (line ~820)

### Changes

Add two optional fields to the existing `Contact` type:

```typescript
export type Contact = {
  // ... existing fields unchanged ...
  ownerUserId?: string;   // UUID of the team member who owns this contact (manager view only)
  ownerName?: string;     // Display name of the owning team member (manager view only)
};
```

**Why optional**: These fields are only populated by the API when the requesting user is a team manager viewing the combined team list. Regular user contact lists will not include these fields, so existing code paths are unaffected.

**Source**: Populated from the contact list API response (`F4012DB6`). No frontend computation required.

---

## New State: selectedMemberUserIds

**Location**: `src/pages/Dashboard.tsx`

```typescript
const [contactsMemberUserIds, setContactsMemberUserIds] = useState<string[]>([]);
```

**Purpose**: Tracks which team member user IDs are currently selected in the filter.
**Default**: Empty array (no filter applied — show all combined contacts).
**Lifecycle**: Reset to `[]` when switching contact list views or on logout.

---

## New State: isTeamManager

**Location**: `src/pages/Dashboard.tsx`

```typescript
// Derived — not useState; computed when teams load
const isTeamManager = teams.some(
  (t) => t.manager.id === (localStorage.getItem("userId") ?? "")
);
```

**Purpose**: Controls visibility of chips and filter in `ContactListSimple`.
**Type**: `boolean`
**Dependency**: Requires `teams: Team[]` to be loaded (already fetched when the teams section is visited).

> **Note**: If `teams` hasn't loaded yet (e.g., user goes directly to contacts without visiting teams), `isTeamManager` will be `false` and chips/filter won't show. A more robust approach (if needed) is a dedicated lightweight API call for manager status — defer to implementation phase decision.

---

## New State: teamMemberFilterOptions (derived)

**Location**: `src/components/contact/ContactListSimple.tsx` (internal, derived from contacts prop)

```typescript
// Derived inside ContactListSimple — not a prop
const teamMemberFilterOptions = useMemo(() => {
  const seen = new Set<string>();
  const options: { userId: string; name: string }[] = [];
  for (const contact of contacts) {
    if (contact.ownerUserId && contact.ownerName && !seen.has(contact.ownerUserId)) {
      seen.add(contact.ownerUserId);
      options.push({ userId: contact.ownerUserId, name: contact.ownerName });
    }
  }
  return options.sort((a, b) => a.name.localeCompare(b.name));
}, [contacts]);
```

**Purpose**: Deduped, sorted list of team members who own at least one visible contact. Used to populate the Team Members filter checkboxes.

---

## New Props: ContactListSimple

**File**: `src/components/contact/ContactListSimple.tsx`

The following new props are added to `ContactListSimple`:

| Prop | Type | Required | Purpose |
|------|------|----------|---------|
| `isTeamManager` | `boolean` | No (default: `false`) | Controls chip and filter visibility |
| `selectedMemberUserIds` | `string[]` | No (default: `[]`) | Currently selected member filter values |
| `onMemberFilterChange` | `(ids: string[]) => void` | No | Called on each checkbox toggle |

---

## API Query Param: memberUserIds

**Applied to**: `F4012DB6` (contacts paginated) endpoint
**Format**: `&memberUserIds=guid1,guid2` (comma-separated, URL-safe GUIDs)
**Condition**: Only appended when `selectedMemberUserIds.length > 0`

**URL construction pattern** (in Dashboard):
```typescript
const memberUserIdsParam = contactsMemberUserIds.length > 0
  ? `&memberUserIds=${contactsMemberUserIds.join(",")}`
  : "";

const url = `${API_BASE_URL}/F4012DB6?page=${page}&pageSize=${contactsPageSize}&filter=${contactsFilter}${roleParams}${memberUserIdsParam}`;
```

---

## State Transitions: Team Member Filter

```
Initial State: selectedMemberUserIds = []
  → API call: no memberUserIds param
  → Contact list: all combined contacts shown
  → Chip: shown on all contacts with ownerName

Toggle member ON (e.g., select "Alice"):
  selectedMemberUserIds = ["alice-guid"]
  → API call: &memberUserIds=alice-guid
  → Contact list: only Alice's contacts
  → Chip: still shown (Alice's chip on her contacts)

Toggle second member ON (e.g., add "Bob"):
  selectedMemberUserIds = ["alice-guid", "bob-guid"]
  → API call: &memberUserIds=alice-guid,bob-guid
  → Contact list: Alice's + Bob's contacts

Toggle member OFF (deselect "Alice"):
  selectedMemberUserIds = ["bob-guid"]
  → API call: &memberUserIds=bob-guid

Clear all:
  selectedMemberUserIds = []
  → API call: no memberUserIds param
  → Contact list: all combined contacts restored
```

---

## No New API Endpoints

All changes are frontend-only. The backend API contract is unchanged.
