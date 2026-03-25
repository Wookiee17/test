# Quickstart: Fix Auth Token Expiry (001-fix-auth-401)

**Branch**: `001-fix-auth-401`

---

## What This Fix Does

1. Creates a shared `handleAuthFailure()` utility in `src/utils/authUtils.ts`
2. Updates `src/components/deal/hooks/useDealCache.ts` — adds 401 handling to all 7 fetch functions (the primary bug)
3. Updates 3 existing pages (Dashboard, KnowledgeChat, CompanyDetails) to use the shared utility instead of inline token removal

---

## Files Changed

| File | Change |
|------|--------|
| `src/utils/authUtils.ts` | NEW — shared auth failure handler |
| `src/components/deal/hooks/useDealCache.ts` | MODIFY — 401 handling in 7 fetch functions |
| `src/pages/Dashboard.tsx` | MODIFY — replace inline 401 handlers |
| `src/components/knowledge/KnowledgeChatView.tsx` | MODIFY — replace inline 401 handler |
| `src/components/company/CompanyDetailsPanel.tsx` | MODIFY — replace inline 401 handler |

---

## How to Test

### Manual test — Deal page 401 redirect:
1. Log in and navigate to any deal page (`/d/...`)
2. Open DevTools → Application → Local Storage → delete `authToken`
3. Trigger any action that calls the API (scroll, click a section)
4. **Expected**: Immediate redirect to `/auth/login`, IndexedDB cleared, no network requests after redirect

### Manual test — No API loop:
1. Log in and navigate to any deal page
2. Open DevTools → Network tab
3. Delete `authToken` from Local Storage
4. Wait for the page to fire API calls
5. **Expected**: At most 7 requests visible (the concurrent initial fetches), then redirect — no retries, no loop

### Manual test — Other pages:
1. Navigate to Dashboard, Company details, or Chat view
2. Delete `authToken`
3. Trigger any API-dependent action
4. **Expected**: Same redirect behaviour as deal page

### Manual test — No redirect loop:
1. Navigate directly to `/auth/login` in a fresh browser tab (no token)
2. Open DevTools console
3. **Expected**: No repeated redirect or console errors related to auth

---

## Key APIs Used

```typescript
// src/utils/authUtils.ts — the new shared utility
import { handleAuthFailure } from '@/utils/authUtils';

// Usage in any fetch handler:
if (response.status === 401) {
  handleAuthFailure();
  return;
}
```

```typescript
// Dependencies (already exist, do not modify):
import { clearAllUserData } from '@/utils/indexedDB';
import { stopConnection } from '@/services/webSocketService';
```
