# Research: Log Manual Activity from Contact Timeline Card

**Branch**: `001-log-manual-activity` | **Date**: 2026-04-15

---

## Decision 1: Timeline Card Location

- **Decision**: `src/components/contact/cards/ContactTimelineFeed.tsx`
- **Rationale**: This is the exact timeline card component on the contact detail page. It already accepts `contactId` as a required prop, so the contactId will be available without any additional lookup.
- **Alternatives considered**: None — confirmed by codebase search.

---

## Decision 2: POST API Pattern

- **Decision**: Native `fetch` with `authHeaders()` helper function returning `{ authToken: localStorage.getItem('authToken'), 'Content-Type': 'application/json' }`, `JSON.stringify(body)`, `!res.ok` throw pattern.
- **Rationale**: Established project standard. Every API file in `src/api/` uses this exact pattern (confirmed in `releaseNotesApi.ts`, `filesApi.ts`, etc.).
- **Alternatives considered**: Axios (project explicitly bans it).

---

## Decision 3: State Management for Form Submission

- **Decision**: Direct `async` call inside an `onClick` handler with `useState` for loading/error state — NOT `useMutation`.
- **Rationale**: The project does not use TanStack Query `useMutation` — confirmed by codebase scan. Mutations are handled as direct async calls in components (e.g., `ReleaseNoteDialog.tsx`). Using the established pattern avoids introducing new patterns.
- **Alternatives considered**: `useMutation` from TanStack Query — valid but unused in this codebase.

---

## Decision 4: appVersion Parameter

- **Decision**: Use `getAppVersionParam()` from `src/lib/utils.ts` to append `?appVersion=...` to the POST URL.
- **Rationale**: This helper is already used in API calls across the codebase (e.g., `ContactTabularView.tsx`). It returns a pre-encoded query string fragment.
- **Alternatives considered**: None — standard project utility.

---

## Decision 5: Dialog Component

- **Decision**: shadcn/ui `Dialog` with controlled `open`/`onOpenChange` props. Import from `@/components/ui/dialog`.
- **Rationale**: All existing modals in the project use this pattern (`ReleaseNoteDialog.tsx`, `SupportDialog.tsx`). Consistent with project UI library standards.
- **Alternatives considered**: Sheet/Drawer — appropriate for forms but dialogs are the established pattern here.

---

## Decision 6: Form Implementation

- **Decision**: Uncontrolled `useState` for each field (activityType, subject, body, occurredAt) — NOT React Hook Form + Zod.
- **Rationale**: Existing dialog forms in the codebase use simple `useState` (see `ReleaseNoteDialog.tsx`). React Hook Form + Zod is reserved for larger forms. This form has 4 fields with only 1 required — `useState` is sufficient.
- **Alternatives considered**: React Hook Form + Zod — valid but over-engineered for a 4-field form.

---

## Decision 7: Timeline Refresh After Submission

- **Decision**: Use TanStack Query `queryClient.invalidateQueries` with the timeline's query key after successful submission.
- **Rationale**: `ContactTimelineFeed.tsx` uses a `useContactTimelineData` hook which is TanStack Query-backed. Invalidating the query key causes automatic refetch.
- **Alternatives considered**: Manual re-fetch via callback — less clean than query invalidation.

---

## Decision 8: occurredAt Date Constraint

- **Decision**: Use an HTML `<input type="time">` (not `type="datetime-local"`) alongside a fixed display of today's date. The `occurredAt` value sent to the API will be `today's date + selected time` in ISO 8601 format.
- **Rationale**: Per clarification, only today's date is allowed. A time picker on today's date is the simplest UX. If `occurredAt` is left blank, the current datetime is used as default.
- **Alternatives considered**: Full datetime picker locked to today — more complex, same result.

---

## Decision 9: Search/Filter UI Placement

- **Decision**: Add search/filter controls (activityType dropdown + date range inputs) as a collapsible filter row directly inside `ContactTimelineFeed.tsx` above the timeline entries.
- **Rationale**: The spec assumption states search/filter controls are added to the existing card. The GET D4E5F6A7 endpoint supports all required filter params. Collapsible row avoids cluttering the card header.
- **Alternatives considered**: Separate panel/modal — too heavyweight for inline filtering.

---

## Decision 10: New Files vs. Modification

**New files:**
- `src/api/activityApi.ts` — API layer for all 3 endpoints
- `src/components/contact/cards/LogActivityDialog.tsx` — dialog form component

**Modified files:**
- `src/components/contact/cards/ContactTimelineFeed.tsx` — add Log Activity icon + filter controls

**No changes needed to:**
- Routing, types/index.ts (types can be local to the feature), context providers
