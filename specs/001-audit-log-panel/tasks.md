# Tasks: Audit Log Panel

**Input**: Design documents from `/specs/001-audit-log-panel/`
**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ quickstart.md ✅

**Organization**: Tasks grouped by phase. Single user story (US1) covers the full feature.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on each other)
- **[US1]**: Belongs to User Story 1 (View Audit Log from Any Page)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify project structure and confirm existing components are available

- [x] T001 Verify `src/components/ui/sheet.tsx` exists and exports Sheet, SheetContent, SheetHeader
- [x] T002 Verify `src/config/env.ts` exports the main API base URL (`apiBaseUrl` or equivalent)
- [x] T003 Create feature folder `src/components/auditLog/` and `src/components/auditLog/hooks/`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core hook that all rendering depends on — must complete before panel component

**⚠️ CRITICAL**: Panel component (Phase 3) cannot be built until this hook exists

- [x] T004 Create `src/components/auditLog/hooks/useAuditLog.ts` — TanStack Query `useQuery` hook that fetches `GET {apiBaseUrl}/7A3F2B1C` with `authToken` header from `localStorage.getItem('authToken')`; accepts `enabled: boolean` param; returns `{ data, isLoading, isError }`

**Checkpoint**: Hook is importable and returns correct TanStack Query shape

---

## Phase 3: User Story 1 - View Audit Log from Any Page (Priority: P1) 🎯 MVP

**Goal**: Persistent icon in AppHeader opens a right-side slide-in panel showing all audit log entries with loading, error, and empty states. Closes on navigation or user dismissal.

**Independent Test**: Click the audit log icon on any page → panel slides in from right → entries show entityType, action, userId, timestamp → navigate to another route → panel closes automatically

### Implementation for User Story 1

- [x] T00X [US1] Create `src/components/auditLog/AuditLogPanel.tsx` — Sheet component (`side="right"`) that accepts `open: boolean` and `onClose: () => void` props; calls `useAuditLog(open)` to fetch data
- [x] T00X [US1] Add loading state to `src/components/auditLog/AuditLogPanel.tsx` — render a simple spinner or skeleton rows when `isLoading` is true
- [x] T00X [US1] Add error state to `src/components/auditLog/AuditLogPanel.tsx` — render an error message (e.g., "Unable to load audit log. Please try again.") when `isError` is true
- [x] T00X [US1] Add empty state to `src/components/auditLog/AuditLogPanel.tsx` — render "No audit log entries found." when data is an empty array
- [x] T00X [US1] Add entries list to `src/components/auditLog/AuditLogPanel.tsx` — render a scrollable list; each row shows: entityType, action, userId (truncated), timestamp formatted as readable date/time
- [x] T01X [US1] Add route change auto-close to `src/components/auditLog/AuditLogPanel.tsx` — use `useLocation()` from `react-router-dom` in a `useEffect`; call `onClose()` when location changes
- [x] T01X [US1] Modify `src/components/AppHeader.tsx` — add `isAuditLogOpen` state with `useState(false)`; import `ClipboardList` from `lucide-react`; add icon button in top-right button group (before Help & Support button); button calls `setIsAuditLogOpen(true)` on click
- [x] T01X [US1] Modify `src/components/AppHeader.tsx` — import and render `<AuditLogPanel open={isAuditLogOpen} onClose={() => setIsAuditLogOpen(false)} />` inside the AppHeader return

**Checkpoint**: User Story 1 fully functional — icon visible on all pages, panel opens/closes, all states render correctly, panel closes on navigation

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Visual consistency with the app's teams theme and UX polish

- [x] T013 [P] Style entry rows in `src/components/auditLog/AuditLogPanel.tsx` using teams theme Tailwind classes: `bg-teams-secondary`, `border-teams-divider`, `text-teams-foreground` for consistency with the rest of the app
- [x] T014 [P] Style the SheetHeader in `src/components/auditLog/AuditLogPanel.tsx` — use `bg-teams-header`, add panel title "Audit Log", and ensure the close button is visible
- [x] T015 [P] Add `title` attribute to truncated userId in `src/components/auditLog/AuditLogPanel.tsx` so full GUID shows on hover
- [x] T016 [P] Add entityType colored badge in `src/components/auditLog/AuditLogPanel.tsx` — different background color per entityType (Contact, Company, Deal, Meeting) using Tailwind utility classes
- [x] T017 Validate all quickstart.md test scenarios manually against the running dev server (`npm run dev`)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — **blocks Phase 3**
- **User Story (Phase 3)**: Depends on Phase 2 (T004 must be complete)
  - T005 must complete before T006–T010 (panel shell before states)
  - T005–T010 must complete before T011–T012 (panel before AppHeader wiring)
- **Polish (Phase 4)**: Depends on Phase 3 completion

### Within Phase 3

```
T004 (hook) → T005 (panel shell) → T006, T007, T008, T009, T010 (states + close) → T011, T012 (AppHeader wiring)
```

### Parallel Opportunities

- T001, T002, T003 can run in parallel (Phase 1)
- T006, T007, T008, T009, T010 can run in parallel (all modify different parts of AuditLogPanel.tsx but each adds a distinct state — coordinate carefully or split into clearly separate sections)
- T013, T014, T015, T016 can run in parallel (Phase 4 polish — all in same file but independent style concerns)

---

## Parallel Example: Phase 3 States

```
# After T005 (panel shell) is done, launch these together:
Task: "Add loading state" (T006)
Task: "Add error state" (T007)
Task: "Add empty state" (T008)
Task: "Add entries list" (T009)
Task: "Add route change close" (T010)
```

---

## Implementation Strategy

### MVP (Single Developer, ~2 hours)

1. Complete Phase 1: Setup (verify files exist, create folder)
2. Complete Phase 2: Hook (`useAuditLog`)
3. Complete Phase 3: Panel + AppHeader wiring
4. **STOP and VALIDATE**: Click icon → panel opens → entries display → navigate away → panel closes
5. Complete Phase 4: Polish

### Incremental Delivery

1. T001–T004: Foundation ready
2. T005–T010: Panel component functional (can test in isolation)
3. T011–T012: Wired into AppHeader — **feature is live**
4. T013–T017: Polish and validation

---

## Notes

- [P] tasks = different concerns, can run in parallel
- [US1] maps all tasks to User Story 1 (only story in this feature)
- No tests generated — not requested in spec
- Commit after T012 (end of Phase 3) before starting Polish phase
- API endpoint ID `7A3F2B1C` is hardcoded in the hook — matches the curl examples in the original request
- authToken header key is literally `authToken` (not `Authorization`) — matches existing AppHeader pattern
