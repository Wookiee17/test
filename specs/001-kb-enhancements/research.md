# Research: Knowledge Base & KB Groups — Bug Fixes and Enhancements

**Branch**: `001-kb-enhancements` | **Date**: 2026-04-06

---

## Bug Root Cause Analysis

### #347 — Auto-Save Debounce Bug

**Decision**: Replace the broken `debouncedSaveAnswer` wrapper with a stable `useRef`-stored debounce instance per component, created once and reused across renders.

**Root Cause Found**:
In `KnowledgeDetailView.tsx` lines 243–255, `debouncedSaveAnswer` creates a **new** `debounce()` instance on every call:
```ts
const debouncedSaveAnswer = useCallback(
  (questionId: string, value: string) => {
    const save = debounce(..., 1000);  // ← NEW debounce object every call
    save(questionId, value);
  },
  [saveAnswer]
);
```
Each keystroke creates a fresh timer, so no cancellation occurs — every keystroke fires its own save after 1000ms.

**Fix Pattern**: Create the debounce function once using `useRef` and reference it stably:
```ts
const debouncedSaveRef = useRef(
  debounce((id: string, val: string, fn: typeof saveAnswer) => fn(id, val), 1000)
);
```
Call it as `debouncedSaveRef.current(questionId, value, saveAnswer)`. Cancel on unmount.

**Rationale**: `useRef` persists across renders without triggering re-renders. The debounce timer resets correctly on each call. This is the standard React pattern for stable debounced callbacks.

---

### #350 — Delete Heading Fails After First Time

**Decision**: Fix state reset in `GroupDetailView.tsx` — ensure the delete handler clears any stale `editingQuestion` ref and forces React to re-render the confirm dialog.

**Root Cause Found**:
`handleDeleteQuestion` in `GroupDetailView.tsx` (line 137) uses `window.confirm()`. After the first confirmation, if React's reconciliation doesn't fully reset the component's internal state between deletions (stale `editingQuestion` or question ID collision), subsequent `window.confirm` calls may be swallowed or the state may not clear correctly.

**Additionally**: The hardcoded `authtoken` header in `GroupDetailView.tsx` lines 105, 145 uses a hardcoded UUID token `'bef101cd-...'` instead of `localStorage.getItem('authToken')`. This will cause auth failures after the first call invalidates the session state.

**Fix**:
1. Replace hardcoded `authtoken` with `localStorage.getItem('authToken') || ''` in all `GroupDetailView.tsx` API calls
2. Ensure `setEditingQuestion(null)` is explicitly called before and after deletion
3. Add local state reset after successful deletion to force clean re-render

---

### #676 — Delete Group Not Working

**Decision**: Fix the delete group API call in `GroupView.tsx` — the endpoint uses wrong parameter format.

**Root Cause Found**:
In `GroupView.tsx` line 72, the delete group endpoint is:
```ts
fetch(`${API_BASE_URL}/3B5EBA48?id=${group.id}`, { method: 'DELETE' })
```
This endpoint `3B5EBA48` is **the same endpoint used for deleting a question** in `GroupDetailView.tsx` line 141:
```ts
fetch(`${API_BASE_URL}/3B5EBA48/${questionId}`, { method: 'DELETE' })
```
One uses a query param `?id=`, the other uses a path param `/{id}`. This mismatch strongly suggests either:
- The group delete endpoint is wrong (wrong hash code), OR
- The endpoint format is wrong for group deletion

**Fix**: The correct group delete endpoint needs to be confirmed. As a best practice, `GroupView.tsx` should use `localStorage.getItem('authToken')` (not `'authToken'` capitalization) consistent with other KB API calls. Flag endpoint `3B5EBA48` as potentially wrong for group delete — a separate group delete endpoint likely exists.

**Note for implementation**: Developer must confirm the correct group delete endpoint before implementing. Use `PLACEHOLDER_GROUP_DELETE_ENDPOINT` in code until confirmed.

---

### #2508 — Left Side Panel Navigation

**Decision**: Fix `KnowledgeList.tsx` + `Dashboard.tsx` — the `selectedGroup` comparison uses `group.name` (a string) but `KnowledgeGroupQuestionModel` uses `groupId` as the unique key.

**Root Cause Found**:
In `Dashboard.tsx` line 10342:
```tsx
selectedGroup={selectedGroup?.name || ""}
```
And in `KnowledgeList.tsx` line 105:
```tsx
selectedGroup === group.name
```
The `selectedGroup` state in Dashboard is `GroupQuestionModel | null` (the **playbook groups** type), not `KnowledgeGroupQuestionModel`. For the knowledge-base menu, `selectedKnowledgeGroup` is the correct state, but it is **not passed** to `KnowledgeList` as the selected group — `selectedGroup?.name` (wrong type) is passed instead.

Additionally, when `handleKnowledgeGroupClick` fires, it calls `setSelectedSecondaryItem("details")`, but `KnowledgeDetailView` is rendered conditionally on `selectedKnowledgeGroup` being truthy (line 10348) — this is correct. The issue is `KnowledgeList` is using the wrong state for its highlight comparison.

**Fix**:
1. Pass `selectedKnowledgeGroup?.groupId` to `KnowledgeList` as the selected group identifier
2. Update `KnowledgeList` comparison to use `groupId` not `name`
3. Ensure `handleKnowledgeGroupClick` also calls `setSelectedKnowledgeGroup` before `setSelectedSecondaryItem`

---

## Enhancement Patterns

### #194 — Add Questions to KB Groups

**Decision**: Reuse the existing `GroupDetailView.tsx` pattern (inline add form with API_BASE_URL endpoint `0C32DF0C`) but adapt it for `KnowledgeDetailView.tsx`.

**Finding**: `GroupDetailView.tsx` already has a working "Add Question" flow (lines 45–93) using endpoint `${API_BASE_URL}/0C32DF0C`. The KB detail view (`KnowledgeDetailView.tsx`) has no such capability. The KB questions use `KnowledgeQuestionModel` (with `questionId`, `question`, `hint`) while groups use `Question` (with `id`, `groupId`, `question`, `hint`, `showSequence`).

**Fix**: Add an inline "Add Question" row at the bottom of each group's question list in `KnowledgeDetailView.tsx`. On submit, call `${API_BASE_URL}/0C32DF0C` using the same payload pattern as `GroupDetailView`. On success, update the local `knowledgeGroups` state via a callback to Dashboard or by calling `refreshAnswers()`.

---

### #333 — Reorder Questions

**Decision**: Up/down arrow buttons (confirmed). Save reorder via PUT to existing question update endpoint `${API_BASE_URL}/E18837CA/{questionId}` updating `ShowSequence`.

**Finding**: The update question endpoint `E18837CA` already accepts `ShowSequence` in its payload (seen in `GroupDetailView.tsx` lines 101–118). Reordering just requires swapping `showSequence` values between adjacent questions and PUTting both.

---

### #607 — Products Association

**Decision**: Products API endpoint is **not yet known** — use placeholder `PLACEHOLDER_PRODUCTS_ENDPOINT` until developer confirms. Implement as multi-select using shadcn/ui `Popover` + checkboxes (standard multi-select pattern in the app).

---

### #608 — Department Assignment

**Decision**: Departments API endpoint is **not yet known** — use placeholder `PLACEHOLDER_DEPARTMENTS_ENDPOINT` until developer confirms. Implement as single-select using shadcn/ui `Select` dropdown.

---

## Key API Endpoints Inventory

| Endpoint | Method | Purpose | Used In |
|----------|--------|---------|---------|
| `${API_BASE_URL}/5D6FBF0C` | GET | Fetch all KB groups | Dashboard.tsx |
| `${GoLang_API_BASE_URL2}/F1E2D3C4` | GET | Fetch all KB answers | KnowledgeDetailView.tsx |
| `${GoLang_API_BASE_URL2}/C9D0E1F2/{questionId}` | POST | Save manual answer | KnowledgeDetailView.tsx |
| `${GoLang_API_BASE_URL2}/A1B2C3D4` | POST | Upload file | KnowledgeDetailView.tsx |
| `${GoLang_API_BASE_URL2}/E5F6A7B8` | POST | Submit URL | KnowledgeDetailView.tsx |
| `${API_BASE_URL}/0C32DF0C` | POST | Add question to group | GroupDetailView.tsx |
| `${API_BASE_URL}/E18837CA/{questionId}` | PUT | Update/reorder question | GroupDetailView.tsx |
| `${API_BASE_URL}/3B5EBA48/{questionId}` | DELETE | Delete question (heading) | GroupDetailView.tsx |
| `${API_BASE_URL}/7D90DED5/{groupId}` | PUT | Update group | GroupView.tsx |
| `PLACEHOLDER_GROUP_DELETE` | DELETE | Delete KB group | TBD — to confirm |
| `PLACEHOLDER_PRODUCTS` | GET | Fetch product list | TBD — to confirm |
| `PLACEHOLDER_DEPARTMENTS` | GET | Fetch department list | TBD — to confirm |

## Auth Pattern

All API calls use:
```ts
headers: { authToken: localStorage.getItem('authToken') || '' }
```
Note: `GroupDetailView.tsx` uses a **hardcoded** token — this must be fixed as part of #350.
