# Quickstart: Log Manual Activity from Contact Timeline Card

**Branch**: `001-log-manual-activity` | **Date**: 2026-04-15

---

## Overview

This feature adds a "Log Activity" icon button to the contact timeline card (`ContactTimelineFeed.tsx`). Clicking it opens a dialog where users log manual activities (EMAIL, CALL, DM, MESSAGE) against the current contact. The timeline refreshes on success.

---

## Files to Create

### 1. `src/api/activityApi.ts`

API module for all 3 activity endpoints. Follow the `releaseNotesApi.ts` pattern exactly.

```typescript
import { config } from '@/config/env';
import appVersion from '@/version';

function authHeaders(): Record<string, string> {
  return {
    authToken: localStorage.getItem('authToken') || '',
    'Content-Type': 'application/json',
  };
}

const BASE = config.apis.main;
const ACTIVITY_TYPES_FALLBACK = ['EMAIL', 'CALL', 'DM', 'MESSAGE'] as const;

export type ActivityType = 'EMAIL' | 'CALL' | 'DM' | 'MESSAGE';

export interface LogActivityRequest {
  contactId: string;
  activityType: ActivityType;
  subject: string;
  body?: string;
  occurredAt?: string; // ISO 8601, today only
}

export interface LogActivityResponse {
  success: boolean;
  activityId: string;
  taskId: string;
}

export const activityApi = {
  // GET D8F4A291 — fetch entity types (with fallback)
  getEntityTypes: async (): Promise<string[]> => {
    try {
      const res = await fetch(`${BASE}/D8F4A291`, {
        headers: { authToken: localStorage.getItem('authToken') || '' },
      });
      if (!res.ok) return [...ACTIVITY_TYPES_FALLBACK];
      return res.json();
    } catch {
      return [...ACTIVITY_TYPES_FALLBACK];
    }
  },

  // POST F3A1B290 — log manual activity
  logActivity: async (data: LogActivityRequest): Promise<LogActivityResponse> => {
    const versionParam = `appVersion=${encodeURIComponent(appVersion.version)}`;
    const res = await fetch(
      `${BASE}/api/LinkedinOutreach/F3A1B290?${versionParam}`,
      {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(data),
      }
    );
    if (!res.ok) throw new Error(`${res.status}`);
    return res.json();
  },

  // GET D4E5F6A7 — search activity logs
  searchActivityLogs: async (params: Record<string, string>): Promise<any> => {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${BASE}/D4E5F6A7?${query}`, {
      headers: { authToken: localStorage.getItem('authToken') || '' },
    });
    if (!res.ok) throw new Error(`${res.status}`);
    return res.json();
  },
};
```

---

### 2. `src/components/contact/cards/LogActivityDialog.tsx`

Dialog form component. Opened from `ContactTimelineFeed` via an icon button.

**Props interface:**
```typescript
interface LogActivityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contactId: string;
  onSuccess: () => void; // called after successful submission → triggers timeline refresh
}
```

**Key implementation notes:**
- Use shadcn/ui `Dialog`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogFooter`
- State: `activityType` (default `"CALL"`), `subject`, `body`, `occurredAt` (time only, HH:MM), `isSubmitting`, `subjectError`
- `occurredAt` sent as: today's date (`new Date().toISOString().split('T')[0]`) + `T` + selected time + `:00Z`
- Validate subject on submit (set `subjectError` if empty, return early)
- Call `activityApi.logActivity()`, on success call `onSuccess()` + close dialog + show success toast
- On error: show error toast, keep dialog open, re-enable submit button
- Import `useToast` from `@/components/ui/use-toast`

**Activity type options** (static, no API call needed for MVP):
```typescript
const ACTIVITY_TYPES = ['EMAIL', 'CALL', 'DM', 'MESSAGE'] as const;
```

---

## Files to Modify

### 3. `src/components/contact/cards/ContactTimelineFeed.tsx`

**Changes needed:**

#### a) Add Log Activity icon button to card header
- Import `PlusCircle` (or `FilePlus`) from `lucide-react`
- Import `LogActivityDialog`
- Add state: `const [logDialogOpen, setLogDialogOpen] = useState(false)`
- In the card header area (top-right corner), add:
  ```tsx
  <button
    onClick={() => setLogDialogOpen(true)}
    title="Log Activity"
    className="text-muted-foreground hover:text-foreground transition-colors"
  >
    <PlusCircle className="h-4 w-4" />
  </button>
  ```
- Render `<LogActivityDialog>` below the card:
  ```tsx
  <LogActivityDialog
    open={logDialogOpen}
    onOpenChange={setLogDialogOpen}
    contactId={contactId}
    onSuccess={() => {
      // invalidate timeline query key here
      queryClient.invalidateQueries({ queryKey: ['timeline', contactId] });
    }}
  />
  ```

#### b) Determine the exact timeline query key
- Check `useContactTimelineData` hook to confirm the query key structure
- Use `useQueryClient()` from `@tanstack/react-query` to call `invalidateQueries`

#### c) Add filter controls (US2 — P2, implement after P1)
- Add a collapsible filter row above timeline entries
- Filter by: activityType (dropdown), date range (start/end date inputs)
- On filter change: call `activityApi.searchActivityLogs()` and display results

---

## Test Scenarios

### Happy Path
1. Navigate to any contact detail page
2. Scroll to timeline card — verify "Log Activity" icon is visible in top-right of card header
3. Click icon → dialog opens with CALL pre-selected, subject empty, time = current time
4. Enter subject "Test call", click Submit
5. Verify: success toast appears, dialog closes, timeline refreshes showing new entry

### Validation
6. Open dialog, leave subject empty, click Submit
7. Verify: inline error shown under subject field, form does NOT submit

### Cancel / Escape
8. Open dialog, type some text, press Escape
9. Verify: dialog closes, no activity is logged

### Error Handling
10. Open dialog with network offline or invalid token
11. Verify: error toast shown, dialog stays open, submit re-enables

### Date Constraint
12. Open dialog, verify the time picker only allows time selection (not date) — date is fixed to today
13. Verify the `occurredAt` in the API payload matches today's date

### All Activity Types
14. Open dialog, cycle through EMAIL, CALL, DM, MESSAGE types
15. Verify each type submits successfully

---

## Query Key Reference

Check `src/components/contact/cards/hooks/useContactTimelineData.ts` (or similar) for the exact query key. Look for the `queryKey` in the `useQuery` call. The invalidation call must match exactly.

---

## Icon Choice

Use `PlusCircle` from `lucide-react` for the Log Activity button (consistent with "add" actions in the codebase). Size: `h-4 w-4`. Position: in the card header, right side, alongside any existing header actions.
