# Quickstart: Team Member Tag & Filter in Contact List

**Date**: 2026-04-02
**Branch**: `001-contact-team-member-filter`

---

## Overview

This feature adds two things to the contact list for team managers:
1. A colored chip after each contact's name showing which team member owns that contact
2. A "Team Members" multi-select filter in the filter panel that live-filters contacts by owner

**Scope**: 3 files to modify, no new files required (except possible minor type extension).

---

## Step-by-Step Implementation

### Step 1 — Extend the Contact type

**File**: `src/types/index.ts`

Add two optional fields to the `Contact` type (around line 848):

```typescript
export type Contact = {
  // ... existing fields ...
  crmRedirectUrl?: string;
  providerId?: string;
  ownerUserId?: string;   // ADD: UUID of owning team member (manager view only)
  ownerName?: string;     // ADD: Display name of owning team member (manager view only)
};
```

---

### Step 2 — Add new props to ContactListSimple

**File**: `src/components/contact/ContactListSimple.tsx`

Find the props type/interface (search for where `roleFilters`, `selectedRoleFilterId`, `onRoleFilterChange` props are declared) and add:

```typescript
isTeamManager?: boolean;
selectedMemberUserIds?: string[];
onMemberFilterChange?: (ids: string[]) => void;
```

Destructure them at the top of the component function:

```typescript
const {
  // ... existing props ...
  isTeamManager = false,
  selectedMemberUserIds = [],
  onMemberFilterChange,
} = props;
```

---

### Step 3 — Derive filter options inside ContactListSimple

Add this `useMemo` near the top of the component (after contacts is available):

```typescript
const teamMemberFilterOptions = useMemo(() => {
  if (!isTeamManager) return [];
  const seen = new Set<string>();
  const options: { userId: string; name: string }[] = [];
  for (const contact of contacts) {
    if (contact.ownerUserId && contact.ownerName && !seen.has(contact.ownerUserId)) {
      seen.add(contact.ownerUserId);
      options.push({ userId: contact.ownerUserId, name: contact.ownerName });
    }
  }
  return options.sort((a, b) => a.name.localeCompare(b.name));
}, [contacts, isTeamManager]);
```

---

### Step 4 — Add the Team Member chip to the contact row

**File**: `src/components/contact/ContactListSimple.tsx`
**Location**: ~line 1196, inside the `flex items-center gap-2` container, after the `<h3>` contact name tag.

```tsx
{isTeamManager && contact.ownerName && (
  <Badge
    className="text-xs px-1.5 py-0 bg-blue-100 text-blue-700 border-blue-200 font-normal flex-shrink-0"
  >
    {contact.ownerName}
  </Badge>
)}
```

Make sure `Badge` is imported: `import { Badge } from "@/components/ui/badge";`

The chip sits inline in the existing `flex items-center gap-2` row alongside the LinkedIn button — no layout changes needed.

---

### Step 5 — Add Team Members filter section

**File**: `src/components/contact/ContactListSimple.tsx`
**Location**: Inside the filter panel (`showFilters` block, ~line 881), add a new section after the existing Role Filter section (~line 936).

Add local state for expand/collapse:
```typescript
const [memberFilterExpanded, setMemberFilterExpanded] = useState(false);
```

Add the filter UI:
```tsx
{/* Team Members Filter — manager only */}
{isTeamManager && teamMemberFilterOptions.length > 0 && (
  <div className="mb-1">
    <button
      onClick={() => setMemberFilterExpanded(!memberFilterExpanded)}
      className="w-full flex items-center justify-between py-1.5 text-xs text-muted-foreground hover:text-foreground teams-transition"
    >
      <span>By Team Member</span>
      {memberFilterExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
    </button>
    {memberFilterExpanded && (
      <div className="flex flex-col gap-1 mt-1 mb-2">
        {teamMemberFilterOptions.map((member) => {
          const isSelected = selectedMemberUserIds.includes(member.userId);
          return (
            <button
              key={member.userId}
              onClick={() => {
                const next = isSelected
                  ? selectedMemberUserIds.filter((id) => id !== member.userId)
                  : [...selectedMemberUserIds, member.userId];
                onMemberFilterChange?.(next);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm ${
                isSelected
                  ? 'bg-teams-icon-hover text-white'
                  : 'bg-teams-hover hover:bg-teams-hover-darker'
              }`}
            >
              <span>{member.name}</span>
              {isSelected && <Check className="w-4 h-4 flex-shrink-0" />}
            </button>
          );
        })}
      </div>
    )}
  </div>
)}
```

---

### Step 6 — Wire up in Dashboard

**File**: `src/pages/Dashboard.tsx`

**6a. Add state:**
```typescript
const [contactsMemberUserIds, setContactsMemberUserIds] = useState<string[]>([]);
```

**6b. Compute isTeamManager** (add near `currentUserRoleId` derivation, ~line 308):
```typescript
const currentUserId = localStorage.getItem("userId") ?? "";
const isTeamManager = teams.some((t) => t.manager.id === currentUserId);
```

**6c. Add handler:**
```typescript
const handleContactMemberFilterChange = (ids: string[]) => {
  setContactsMemberUserIds(ids);
  // Reset to page 1 and re-fetch
  fetchContacts(1, true);
};
```

**6d. Update API URL** (in `fetchContacts` and related fetch functions, ~line 1129 and 3961):
```typescript
const memberParam = contactsMemberUserIds.length > 0
  ? `&memberUserIds=${contactsMemberUserIds.join(",")}`
  : "";

const url = `${API_BASE_URL}/F4012DB6?page=${page}&pageSize=${contactsPageSize}&filter=${contactsFilter}${roleParams}${memberParam}`;
```

> Note: `contactsMemberUserIds` must be in the closure scope or passed as a parameter when building the URL. Follow the same pattern as `contactsRoleFilterId`.

**6e. Pass new props to ContactListSimple** (at the `<ContactListSimple>` usage ~line 9623):
```tsx
isTeamManager={isTeamManager}
selectedMemberUserIds={contactsMemberUserIds}
onMemberFilterChange={handleContactMemberFilterChange}
```

**6f. Reset member filter** when view changes (wherever other filters are reset, e.g., `handleContactViewFilterChange`):
```typescript
setContactsMemberUserIds([]);
```

---

## Test Scenarios

### Chip Tests

| Scenario | Expected |
|----------|----------|
| Team manager loads contact list | Chip with team member name appears after each contact name |
| Contact has no `ownerName` | No chip rendered for that row |
| Regular user loads contact list | No chips visible at all |

### Filter Tests

| Scenario | Expected |
|----------|----------|
| Manager opens filter panel | "By Team Member" section visible with member checkboxes |
| Select 1 member | API call includes `&memberUserIds=guid1` |
| Select 2 members | API call includes `&memberUserIds=guid1,guid2` |
| Deselect all | `memberUserIds` param absent from API call |
| Regular user opens filter panel | No "By Team Member" section |

---

## Files Changed Summary

| File | Change Type | Description |
|------|-------------|-------------|
| `src/types/index.ts` | Extend | Add `ownerUserId?` and `ownerName?` to `Contact` |
| `src/components/contact/ContactListSimple.tsx` | Extend | Add chip, filter section, 3 new props |
| `src/pages/Dashboard.tsx` | Extend | isTeamManager, state, handler, URL update, prop pass-through |
