# Research: Graceful 404 Error Handling

**Date**: 2026-03-06
**Branch**: `002-graceful-404-handling`

## Decision 1: Approach for Silencing 404 Errors

**Decision**: Per-endpoint 404 handling at the fetch call site, returning `null` or empty arrays for GET/read operations, consistent with existing patterns in `chatApi.ts` and `ContactDMsCard.tsx`.

**Rationale**: The codebase already has two proven patterns for graceful 404 handling:
1. `chatApi.ts:138` — returns `null` when session not found (404)
2. `ContactDMsCard.tsx:95` — returns `[]` for 404 or 204 responses

These patterns work well with the existing architecture (no global interceptor, each API call handles its own response). Adding a global interceptor would require refactoring every fetch call and could introduce unintended side effects with existing special-case 404 logic (G010 detection, deal cache clearing).

**Alternatives considered**:
- **Global fetch wrapper/interceptor**: Would centralize 404 handling but risks breaking existing special-case logic (G010, deal cache clearing). Also requires migrating ~40+ fetch call sites.
- **TanStack Query global error handler**: Only covers queries using TanStack Query; many components use raw fetch directly. Incomplete coverage.
- **Custom Error class with `is404` flag**: Adds complexity without solving the root issue — components would still need to check the flag and decide whether to show errors.

## Decision 2: Where to Apply 404 Silencing

**Decision**: Apply to all components that make GET/read fetch calls and currently throw or show error UI on `!response.ok` without checking for 404 specifically.

**Rationale**: The audit found ~40+ files with `!response.ok` checks that throw generic errors or show toasts. These are the files that need updating. Mutation endpoints (POST/PUT/DELETE) should continue to show 404 errors to users.

**Key files needing updates** (grouped by priority):

### Already Handled (no changes needed):
- `src/api/chatApi.ts:138` — returns null on 404
- `src/components/contact/cards/ContactDMsCard.tsx:95` — returns [] on 404/204
- `src/components/deal/hooks/useDealCache.ts:345,413` — clears cache + empty state on 404
- `src/pages/Dashboard.tsx:3542` — G010 error code detection on 404
- `src/components/company/orgChartComponents/OrgChart.tsx:543` — G010 detection on 404
- `src/components/contact/cards/EmailTemplatesCard.tsx:193` — G010 detection on 404
- `src/components/contact/cards/InteractionHistoryCard.tsx:236` — returns [] on 404

### Need 404 Handling Added (GET/read operations):
- `src/api/filesApi.ts` — getFiles, getFileStatuses, getFileProgress
- `src/api/promptsApi.ts` — getPrompts, getPrompt (getUserReadablePromptError already maps 404, but callers show destructive toasts)
- `src/components/contact/ContactDetailPanel.tsx` — past role plays, LinkedIn profile, moods
- `src/components/company/CompanyDetailsPanel.tsx` — company details fetch
- `src/components/company/CompanyMeetingsTab.tsx` — meetings fetch
- `src/components/meetings/SoundBitesCard.tsx` — sound bites fetch, phrases fetch
- `src/components/meetings/PlaybookAnswersCard.tsx` — playbook analysis fetch
- `src/pages/Dashboard.tsx:528` — stock graph fetch
- `src/services/versionService.ts` — version fetch
- Additional card/list components (~30+ files with generic !response.ok throws)

### Should Keep Showing 404 Errors (mutation operations):
- `src/api/filesApi.ts` — uploadFile, deleteFile, retryFileProcessing
- `src/api/chatApi.ts` — createSession, deleteSession
- `src/components/deal/DealView.tsx` — create contact mutation
- `src/components/meetings/SoundBitesCard.tsx:167` — create soundbite mutation

## Decision 3: Pattern for Consistent 404 Handling

**Decision**: Add a utility helper `is404Response(response)` and apply the pattern `if (response.status === 404) return null/[]` before the existing `!response.ok` check in each GET/read fetch call.

**Rationale**: A small helper keeps the pattern consistent and readable. Each call site decides the appropriate empty return value (null for single entities, [] for lists). This preserves existing special-case 404 logic since those checks already happen before or instead of the generic `!response.ok` check.

**Alternatives considered**:
- **Modifying the fetch wrapper**: No centralized fetch wrapper exists — calls use native `fetch` directly.
- **Adding response middleware**: Would add architectural complexity disproportionate to the change.

## Decision 4: Cache Preservation on 404

**Decision**: When a GET returns 404 and cached data exists in IndexedDB, keep the cached data visible. Do not clear the cache. Only clear cache when TTL expires naturally or when the resource is explicitly known to be deleted (existing deal cache logic).

**Rationale**: The existing `useContactCardData.ts` hook already implements this pattern (lines 142-167): errors are silently swallowed if cached data exists, preventing error toast spam. This pattern should be the standard for all cached data scenarios.

**Alternatives considered**:
- **Clear cache on 404**: Would cause data to disappear for users, especially if the 404 is transient (server hiccup, endpoint temporarily unavailable).
- **Mark cache as stale but keep visible**: Adds complexity; users don't need to know about staleness for this use case.
