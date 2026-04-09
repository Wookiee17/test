# Quickstart: Audit Log Panel

**Branch**: `001-audit-log-panel` | **Date**: 2026-04-08

## Overview

Add a `ClipboardList` icon to AppHeader's top-right button group. Clicking it opens a right-side Sheet panel that fetches and displays audit log entries from `GET /7A3F2B1C`.

## Files to Create

| File | Purpose |
|------|---------|
| `src/components/auditLog/AuditLogPanel.tsx` | The slide-in panel component |
| `src/components/auditLog/hooks/useAuditLog.ts` | TanStack Query hook for fetching entries |

## Files to Modify

| File | Change |
|------|--------|
| `src/components/AppHeader.tsx` | Add `isAuditLogOpen` state + icon button + `<AuditLogPanel>` |
| `src/config/env.ts` | Add `VITE_AUDIT_LOG_ENDPOINT` env var (if needed) |

## Implementation Steps

### Step 1 — Create the data hook

`src/components/auditLog/hooks/useAuditLog.ts`

```typescript
import { useQuery } from '@tanstack/react-query';
import { config } from '@/config/env';

const AUDIT_LOG_ENDPOINT = '7A3F2B1C';

async function fetchAuditLog() {
  const authToken = localStorage.getItem('authToken');
  const response = await fetch(`${config.apiBaseUrl}/${AUDIT_LOG_ENDPOINT}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(authToken ? { authToken } : {}),
    },
  });
  if (!response.ok) throw new Error('Failed to fetch audit log');
  return response.json();
}

export function useAuditLog(enabled: boolean) {
  return useQuery({
    queryKey: ['auditLog'],
    queryFn: fetchAuditLog,
    enabled,
    staleTime: 30_000,
  });
}
```

### Step 2 — Create AuditLogPanel component

`src/components/auditLog/AuditLogPanel.tsx`

- Import `Sheet, SheetContent, SheetHeader` from `@/components/ui/sheet`
- Import `useAuditLog` hook
- Import `useLocation` from `react-router-dom` — close panel on route change
- Render loading skeleton, error message, empty state, or entry list
- Each entry row shows: entityType badge, action, userId (truncated), timestamp

### Step 3 — Add icon + panel to AppHeader

`src/components/AppHeader.tsx`

- Add `useState(false)` for `isAuditLogOpen`
- Import `ClipboardList` from `lucide-react`
- Add icon button in the top-right button group (before Help & Support)
- Render `<AuditLogPanel open={isAuditLogOpen} onClose={() => setIsAuditLogOpen(false)} />`

## Test Scenarios

| Scenario | Expected Result |
|----------|----------------|
| Click icon on any page | Panel slides in from right, current page unchanged |
| API returns entries | List of entries shown with entityType, action, userId, timestamp |
| API returns empty array | "No audit log entries found" empty state message |
| API returns error / network fail | Error state message shown in panel |
| Navigate to different route while panel open | Panel closes automatically |
| Click X button or overlay | Panel closes |

## API Reference

```
GET {apiBaseUrl}/7A3F2B1C
Headers: authToken: <token>
Response: { entries: AuditLogEntry[] }
```
