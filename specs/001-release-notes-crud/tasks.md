# Tasks: Release Notes — "What's New" System

**Input**: Design documents from `specs/001-release-notes-crud/`
**Branch**: `001-release-notes-crud`
**Spec**: [spec.md](spec.md) | **Plan**: [plan.md](plan.md)

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2)
- Exact file paths included in all task descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Establish types, constants, and API module. Unblocks all user story phases.

- [ ] T001 Add `ReleaseNote`, `CreateReleaseNoteRequest`, `UpdateReleaseNoteRequest`, `ReleaseNotesListResponse` interfaces to `src/types/index.ts`
- [ ] T002 [P] Create `src/components/releaseNotes/releaseNotes.constants.ts` with `RELEASE_NOTES_CALENDLY_URL` placeholder and `RELEASE_NOTES_PAGE_SIZE = 30`
- [ ] T003 [P] Create `src/api/releaseNotesApi.ts` with `list(page, pageSize)`, `create(data)`, `update(id, data)`, `delete(id)`, `getById(id)` functions using native `fetch` and `authToken` header from `localStorage`

**Checkpoint**: `npx tsc --noEmit` passes with no new errors. Types available for use in all components.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core shared component required by both user stories before either can be implemented.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [ ] T004 Create `src/components/releaseNotes/WhatsNewCard.tsx` — card component that accepts a `ReleaseNote` prop and renders: title (bold, `text-sm font-semibold`), version badge (`bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full`), body via `ReactMarkdown` with `remarkGfm` inside a `markdown-content` div, and "Talk to Success Team" anchor link using `RELEASE_NOTES_CALENDLY_URL` (`target="_blank" rel="noopener noreferrer"`). The `src/components/releaseNotes/` directory is auto-created with this file.

**Checkpoint**: `WhatsNewCard` renders a release note card correctly with markdown body and Calendly link.

> **Note**: T005 was removed (empty-directory task is a no-op — directory is created automatically when T004 writes the first file). Task IDs T006–T020 remain unchanged.

---

## Phase 3: User Story 1 — "What's New" Viewer Panel (Priority: P1) 🎯 MVP

**Goal**: ⓘ icon in `AppHeader` opens a right-anchored popover panel listing release notes with infinite scroll.

**Independent Test**: Click the ⓘ icon in the header → panel opens, first page of release note cards renders, scrolling loads more pages, clicking outside or pressing Escape closes it, re-opening resets to top.

### Implementation for User Story 1

- [ ] T006 [US1] Create `src/components/releaseNotes/WhatsNewPanel.tsx` — component with local state: `items: ReleaseNote[]`, `page: number`, `isLoading: boolean`, `hasMore: boolean`, `error: string | null`. Implement `resetAndLoad()` that sets `items=[]`, `page=1`, then fetches page 1 via `releaseNotesApi.list(1, RELEASE_NOTES_PAGE_SIZE)`. Implement `loadMore()` that fetches `page+1` and appends to `items`. Set `hasMore = response.releaseNotes.length === RELEASE_NOTES_PAGE_SIZE`.
- [ ] T007 [US1] In `WhatsNewPanel.tsx`, add `IntersectionObserver` infinite scroll: create `loadingRef = useRef<HTMLDivElement>(null)` and `observerRef = useRef<IntersectionObserver | null>(null)`. In `useEffect` observe `loadingRef.current` with `{ threshold: 0.1, rootMargin: "100px" }`. Callback: if `entry.isIntersecting && hasMore && !isLoading` call `loadMore()`. Clean up observer on unmount.
- [ ] T008 [US1] In `WhatsNewPanel.tsx`, implement the full JSX: wrap in `<Popover onOpenChange={(open) => { if (open) resetAndLoad(); }}>`. Trigger: `<PopoverTrigger asChild><button className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-teams-hover teams-transition" title="What's new"><Info className="w-5 h-5 text-muted-foreground" /></button></PopoverTrigger>`. Content: `<PopoverContent align="end" sideOffset={8} className="w-[380px] max-h-[520px] p-0 overflow-y-auto">` with sticky header "What's new", cards list, sentinel div `ref={loadingRef}`, loading spinner (`<Loader2 className="animate-spin" />`), empty state ("No updates yet"), and error state with Retry button.
- [ ] T009 [US1] Modify `src/components/AppHeader.tsx`: add `import { WhatsNewPanel } from '@/components/releaseNotes/WhatsNewPanel'` at top. Insert `<WhatsNewPanel />` inside the `flex items-center gap-4` div, immediately before the `HelpCircle` button (around line 451).

**Checkpoint**: Click ⓘ icon → "What's new" panel opens right-aligned, release note cards render with title/version/body/CTA, scrolling near bottom loads next page, click outside or Escape closes panel, re-open starts from top.

---

## Phase 4: User Story 2 — Admin CRUD Page (Priority: P2)

**Goal**: Sidebar "Release Notes" item navigates to `/release-notes` admin page with full create/edit/delete functionality.

**Independent Test**: Navigate to `/release-notes` → table of release notes renders. Click "New Release Note" → dialog form opens → fill in title/body/version → submit → new row appears in table. Edit a row → pre-filled form → save → row updates. Delete a row → confirmation → row removed. All operations show success/error toasts.

### Implementation for User Story 2

- [ ] T010 [US2] Create `src/components/releaseNotes/ReleaseNoteDialog.tsx` — accepts props: `mode: "create" | "edit"`, `note?: ReleaseNote`, `onSuccess: () => void`, `onClose: () => void`. Form state: `title`, `body`, `appVersionId` (pre-populate `appVersionId` with `appVersion.version` from `src/version.ts` for create mode, or `note.version` for edit mode). Validation: trim-check title and body on submit. On submit: call `releaseNotesApi.create()` or `releaseNotesApi.update()` → `onSuccess()` + `toast({ title: "Saved successfully" })`. On error: `toast({ title: "Error", description: err.message, variant: "destructive" })`. Use shadcn/ui `Dialog`, `Input` for title, `RichTextEditor` for body, `Input` for appVersionId.
- [ ] T011 [US2] Create `src/components/releaseNotes/ReleaseNoteDeleteDialog.tsx` — accepts props: `note: ReleaseNote`, `onSuccess: () => void`, `onClose: () => void`. Uses shadcn/ui `AlertDialog` with "Are you sure?" message, confirm/cancel buttons. On confirm: call `releaseNotesApi.delete(note.id)` → `onSuccess()` + `toast({ title: "Deleted successfully" })`. On error: `toast({ title: "Error", description: err.message, variant: "destructive" })`.
- [ ] T012 [US2] Create `src/components/releaseNotes/ReleaseNotesPage.tsx` — full admin page. State: `notes: ReleaseNote[]`, `isLoading: boolean`, `showCreateDialog: boolean`, `editingNote: ReleaseNote | null`, `deletingNote: ReleaseNote | null`. Fetch on mount via `releaseNotesApi.list(1, 200)` (intentional load-all for admin table — max 200 items is sufficient for admin use; not a user-facing infinite scroll list). Render: page header "Release Notes" with "New Release Note" `Button` (primary). shadcn/ui `Table` with columns: Title, Version, Created Date (formatted), Actions (`Pencil` icon button → set `editingNote`, `Trash2` icon button → set `deletingNote`). Loading state: skeleton rows. Empty state: "No release notes yet. Click 'New Release Note' to create one." Mount `ReleaseNoteDialog` when `showCreateDialog || editingNote`. Mount `ReleaseNoteDeleteDialog` when `deletingNote`. On `onSuccess` of any dialog: close dialog + refetch list.
- [ ] T013 [US2] Modify `src/components/Sidebar.tsx`: add `import { Newspaper } from 'lucide-react'` to existing lucide-react import. Add entry `"Release Notes": Newspaper` to the `iconMap` object. Add `case "release-notes": return "/release-notes";` to the `routeForMenu` switch statement.
- [ ] T014 [US2] Modify `src/App.tsx`: add `import ReleaseNotesPage from '@/components/releaseNotes/ReleaseNotesPage'` near other admin imports. Add route: `<Route path="/release-notes" element={<AuthWrapper><Dashboard initialMenu="release-notes" /></AuthWrapper>} />` following the same pattern as `/roles` and `/teams` routes. Also update `Dashboard` component to render `ReleaseNotesPage` when `initialMenu === "release-notes"`.

**Checkpoint**: Sidebar shows "Release Notes" item (when included in sidebar API response). `/release-notes` route renders the admin table. Full CRUD cycle works with toasts. TypeScript compiles cleanly.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Final validation, styling consistency, and Calendly URL configuration.

- [ ] T015 [P] Update `RELEASE_NOTES_CALENDLY_URL` in `src/components/releaseNotes/releaseNotes.constants.ts` with the actual Calendly booking URL provided by the team (replace placeholder).
- [ ] T016 [P] Verify `WhatsNewCard.tsx` card styling matches wireframe: rounded card border (`border rounded-lg`), spacing between cards (`mb-3 mx-3`), version badge right-aligned on same row as title, "Talk to Success Team" text link at card bottom, body text in muted color.
- [ ] T017 [P] Verify `WhatsNewPanel.tsx` panel header "What's new" styling: sticky at top (`sticky top-0 bg-background z-10`), bold text (`font-semibold text-base`), bottom border separator.
- [ ] T018 Run `npx tsc --noEmit` and resolve any TypeScript errors in new files.
- [ ] T019 Run `npm run build` and confirm build passes cleanly with no new errors or warnings from new files.
- [ ] T020 [P] Manually validate all test scenarios from `specs/001-release-notes-crud/quickstart.md` — 8 viewer scenarios (US1) and 11 admin CRUD scenarios (US2). Include cross-browser testing on Chrome, Edge, and Firefox (latest) per SC-007.
- [ ] T021 [P] Verify keyboard navigation (Tab/Enter/Escape) on `WhatsNewPanel.tsx` (open/close/card focus) and admin CRUD table (New/Edit/Delete dialogs openable and closeable via keyboard) per SC-006.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately. T002 and T003 are parallel.
- **Phase 2 (Foundational)**: Depends on Phase 1 (T001 for types). T004 depends on T001 (needs ReleaseNote type).
- **Phase 3 (US1)**: Depends on Phase 2 complete. T006→T007→T008 are sequential (same file). T009 depends on T008.
- **Phase 4 (US2)**: Depends on Phase 1 complete. T010, T011 are parallel. T012 depends on T010+T011. T013, T014 are parallel after T012.
- **Phase 5 (Polish)**: Depends on Phase 3 + Phase 4 complete.

### User Story Dependencies

- **US1 (P1)**: Depends on Phase 1 + Phase 2. Independent of US2.
- **US2 (P2)**: Depends on Phase 1 complete. Independent of US1.
- US1 and US2 can be developed in **parallel** after Phase 2 completes.

### Within Each User Story

- US1: T006 → T007 → T008 → T009 (sequential, same component file)
- US2: T010 ∥ T011 → T012 → T013 ∥ T014 (T010/T011 parallel, T013/T014 parallel)

---

## Parallel Example: US2 Admin CRUD

```
# After Phase 1 complete — start these in parallel:
Task T010: Create ReleaseNoteDialog.tsx
Task T011: Create ReleaseNoteDeleteDialog.tsx

# After T010 + T011 complete:
Task T012: Create ReleaseNotesPage.tsx (uses both dialogs)

# After T012 — start these in parallel:
Task T013: Modify Sidebar.tsx (add Release Notes icon + route)
Task T014: Modify App.tsx (add /release-notes route)
```

---

## Implementation Strategy

### MVP First (US1 — What's New Viewer only)

1. Complete **Phase 1** (T001–T003): Types + API module
2. Complete **Phase 2** (T004): WhatsNewCard component
3. Complete **Phase 3** (T006–T009): WhatsNewPanel + AppHeader integration
4. **STOP and VALIDATE**: Click ⓘ icon → panel works end-to-end
5. Demo to stakeholders → confirms US1 before investing in admin page

### Full Delivery (US1 + US2)

1. Phase 1 + Phase 2 → Foundation ready
2. Phase 3 (US1) + Phase 4 (US2) in parallel (if two developers available)
3. Phase 5 (Polish) → Final validation
4. Commit + push + PR to `develop`

### Single Developer (Sequential)

1. Phase 1 → Phase 2 → Phase 3 (US1 complete) → Phase 4 (US2 complete) → Phase 5
2. Estimated time: ~3–4 hours total

---

## Notes

- [P] tasks operate on different files — safe to parallelize
- All API calls in `releaseNotesApi.ts` follow the `authToken` + native `fetch` pattern (no axios)
- Calendly URL in `constants.ts` is a placeholder — **must be replaced before production release**
- `RichTextEditor` component is an auto-expanding textarea (not a WYSIWYG editor) — no markdown preview built in; body is stored and displayed as raw markdown rendered by `ReactMarkdown` in the viewer
- `appVersionId` in the create form pre-fills with `appVersion.version` string from `src/version.ts` as a hint — the actual UUID must be provided/confirmed by the admin
- Sidebar "Release Notes" item only appears for admins because the **sidebar data API** controls which menu items are returned — no frontend visibility check needed
