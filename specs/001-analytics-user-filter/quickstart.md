# Quickstart: Analytics User Filter Dropdown

**Branch**: `001-analytics-user-filter` | **Date**: 2026-04-16

---

## Overview

This feature adds a user filter combobox to `ReportsPage.tsx`. When a user is selected, all 12 analytics API calls append `?userIds={guid}`. When "All" is selected (default), behaviour is unchanged.

---

## Key Files

| File | Role |
|------|------|
| `src/components/reports/ReportsPage.tsx` | Main page — add state + fetch users + wire dropdown |
| `src/lib/reportsApi.ts` | API layer — add `userId` param to 12 functions |
| `src/components/reports/UserFilterSelect.tsx` | **NEW** dropdown component |
| `src/components/reports/cards/*.tsx` | Each card — add `userId` prop + pass to fetch call |

---

## Step-by-Step Implementation

### Step 1 — Create `UserFilterSelect` component

**File**: `src/components/reports/UserFilterSelect.tsx`

Pattern: `Command` + `Popover` combobox (same pattern used elsewhere in the codebase).

```tsx
// Props
interface UserFilterSelectProps {
  users: User[];
  loading: boolean;
  selectedUserId: string | null;
  onSelect: (userId: string | null) => void;
}
```

- Trigger button shows "All Users" when `selectedUserId === null`, otherwise the selected user's full name
- `CommandInput` provides the search/filter input (FR-009a)
- First item is always "All Users" (maps to `null`)
- Remaining items are `users.map(u => ({ id: u.id, label: u.firstName + " " + u.lastName }))`
- On item select: call `onSelect(userId)` or `onSelect(null)` for "All Users"

---

### Step 2 — Update `ReportsPage.tsx`

Add these state variables (after existing state, ~line 39):

```tsx
const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
const [orgUsers, setOrgUsers] = useState<User[]>([]);
const [loadingUsers, setLoadingUsers] = useState(false);
```

Add user fetch on mount (after existing useEffects):

```tsx
useEffect(() => {
  const fetchOrgUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await fetch(`${config.apiBaseUrl}/345C8531`, {
        headers: { authToken: localStorage.getItem("authToken") || "" },
      });
      if (res.ok) setOrgUsers(await res.json());
    } catch {
      // FR-010: silent failure — dropdown still shows "All"
    } finally {
      setLoadingUsers(false);
    }
  };
  fetchOrgUsers();
}, []);
```

Add `handleUserSelect` with tracking:

```tsx
const handleUserSelect = (userId: string | null) => {
  setSelectedUserId(userId);
  trackEvent({
    page: "Reports",
    element: "UserFilter",
    pageAction: userId ? "selected" : "cleared",
  });
};
```

Render `UserFilterSelect` in the header row, to the right of the date preset buttons:

```tsx
<UserFilterSelect
  users={orgUsers}
  loading={loadingUsers}
  selectedUserId={selectedUserId}
  onSelect={handleUserSelect}
/>
```

Pass `selectedUserId` to each card component:

```tsx
<TotalDMsCard dateRange={dateRange} userId={selectedUserId} />
// ... repeat for all 12 cards
```

---

### Step 3 — Update `reportsApi.ts` (12 functions)

For each of the 12 fetch functions, add `userId?: string` to the parameter and inject into params:

```typescript
// Before
export async function fetchTotalDMsKpi(range: DateRange): Promise<TotalDMsKpiResponse> {
  const params: Record<string, string | undefined> = { range: range.preset };
  if (range.preset === "custom") { params.from = range.startUtc; params.to = range.endUtc; }
  return apiGet("4659CA33", params);
}

// After
export async function fetchTotalDMsKpi(range: DateRange, userId?: string): Promise<TotalDMsKpiResponse> {
  const params: Record<string, string | undefined> = { range: range.preset, userIds: userId };
  if (range.preset === "custom") { params.from = range.startUtc; params.to = range.endUtc; }
  return apiGet("4659CA33", params);
}
```

The 12 endpoint IDs and their functions:

| Endpoint | Function(s) to update |
|----------|----------------------|
| `A1B2C3D4` | `fetchAccountsWithOrgChartBuilt`, `fetchAccountsWithOrgChartBuiltByUser` |
| `B7C3D9E1` | `fetchDmsByTitleDetails` |
| `B2C3D4E5` | `fetchOrgChartContactsPerAccount` |
| `C3D4E5F6` | `fetchProspectingStatusPerAccount` |
| `8C4D2A17` | `fetchContactsPerStage` |
| `2235E344` | `fetchTotalVoiceNotesSentPerUser` *(confirm function name)* |
| `E5F6A7B8` | `fetchNotesPerAccount` |
| `4659CA33` | `fetchTotalDMsKpi`, `fetchTotalDMsTrend` |
| `9F3C21A8` | `fetchDmsPerAccount` |
| `A8F4D2E1` | `fetchDmsPerAccountV2`, `fetchDmsPerAccountDetails` |
| `7A52E3F9` | `fetchDmsByTitle`, `fetchDmsByTitleV2` |
| `E1F2A3B4` | `fetchMeetingsBetweenOrgAndContacts` |

---

### Step 4 — Update each card component

Each card currently accepts a `dateRange: DateRange` prop. Add `userId?: string`:

```tsx
// Before
interface TotalDMsCardProps {
  dateRange: DateRange;
}

// After
interface TotalDMsCardProps {
  dateRange: DateRange;
  userId?: string;
}
```

Pass `userId` into the fetch call inside the card's `useEffect`/`useQuery`:

```tsx
// Before
const data = await fetchTotalDMsKpi(dateRange);

// After
const data = await fetchTotalDMsKpi(dateRange, userId);
```

Add `userId` to the dependency array so the card re-fetches when it changes:

```tsx
useEffect(() => {
  fetchData();
}, [dateRange, userId]); // ← add userId
```

---

## Test Scenarios

| Scenario | Expected Result |
|----------|----------------|
| Page loads | Dropdown shows "All Users", all cards load with org-wide data |
| Select a user | All 12 cards refresh showing only that user's data |
| Switch tab while user selected | Selected user persists, new tab cards load with user filter |
| Change date range while user selected | Cards refresh with both user + date filters |
| Switch back to "All Users" | All 12 cards refresh with org-wide data |
| Navigate away and return | Dropdown resets to "All Users" |
| User list API fails | Dropdown shows only "All Users", cards load normally |
| User list is loading | Dropdown shows loading state, cards are not blocked |
| Type in search box | Dropdown filters users by name in real time |

---

## Config Reference

```typescript
// API base URL
import { config } from "@/config/env";
config.apiBaseUrl  // e.g. "https://api.saleslife.com"

// User list endpoint
"345C8531"  // GET → User[]

// Auth header
{ authToken: localStorage.getItem("authToken") || "" }
```
