# Tasks: People You Know — Role & Persona Display

**Input**: Design documents from `specs/KAN-2719-contact-role-persona/`  
**Prerequisites**: plan.md ✅ | spec.md ✅ | research.md ✅ | data-model.md ✅

**Tests**: Not requested in spec — no test tasks generated.

**Organization**: Tasks grouped by user story for independent implementation and delivery.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no incomplete dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: No new tooling or dependencies are required — `Badge` already exists in `src/components/ui/badge.tsx`. No setup tasks needed; proceed directly to foundational work.

*(No tasks — setup is a no-op for this feature)*

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Extend the `Personnel` type with optional `role` and `persona` fields. This single change unblocks both user stories and carries zero breaking-change risk because both fields are optional.

**⚠️ CRITICAL**: Both user story phases depend on this task. Complete before starting Phase 3 or 4.

- [x] T001 Extend `Personnel` interface in `src/types/index.ts` (line ~1380) to add `role?: string` and `persona?: string` as optional fields after `is_contact`

**Checkpoint**: Run `npx tsc --noEmit` — zero new type errors. Both user story phases can now begin.

---

## Phase 3: User Story 1 — View Contact Role (Priority: P1) 🎯 MVP

**Goal**: Display the `role` value as a muted text line below `title` in every contact row of the "People you know" card, including the "Show All" dialog.

**Independent Test**: Open a deal/company detail page where the API returns at least one contact with a non-empty `role`. Verify the role text appears below the `title` line. Also verify a contact without `role` renders no extra blank space.

### Implementation for User Story 1

- [x] T002 [US1] In `src/components/cards/PeopleYouKnowCard.tsx`: after the `{person?.title}` paragraph, add a conditional `<p className="text-xs text-muted-foreground truncate">{person.role}</p>` rendered only when `person?.role` is truthy
- [x] T003 [P] [US1] In `src/components/company/CompanyTabularView.tsx` inside the `PersonItem` sub-component (line ~1402): after the `{person?.title}` paragraph, add the same conditional role `<p>` as T002 (different file — can run in parallel with T002)

**Checkpoint**: User Story 1 is fully functional. Role text appears in both the card list and the "Show All" dialog (dialog reuses `PersonItem` automatically). No persona work needed to validate this story independently.

---

## Phase 4: User Story 2 — View Contact Persona as Pill Badge (Priority: P2)

**Goal**: Display the `persona` value as a `Badge variant="secondary"` pill below the role line in every contact row, including the "Show All" dialog.

**Independent Test**: Open a deal/company detail page where the API returns at least one contact with a non-empty `persona`. Verify the `Badge` pill appears below the role line (or directly below `title` if no `role` is present). Verify a contact without `persona` renders no pill or gap.

**Depends on**: T002 and T003 (same files — add persona Badge after the role line added in US1).

### Implementation for User Story 2

- [x] T004 [US2] In `src/components/cards/PeopleYouKnowCard.tsx`: add `import { Badge } from "@/components/ui/badge"` at the top of the file; after the role `<p>` block, add `{person?.persona && <Badge variant="secondary" className="mt-1 text-xs">{person.persona}</Badge>}` (depends on T002 — same file)
- [x] T005 [P] [US2] In `src/components/company/CompanyTabularView.tsx`: confirm or add `import { Badge } from "@/components/ui/badge"` at the top of the file; in `PersonItem` (line ~1405), add the same conditional `Badge` after the role line (depends on T003 — same file; different file from T004 so T004 and T005 can run in parallel)

**Checkpoint**: User Stories 1 and 2 both work independently. Persona pill renders in both the card list and "Show All" dialog. Role text and persona pill are visible together with correct stacking order (name → title → role → persona pill).

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Validate type safety, visual correctness, and layout regression.

- [x] T006 Run `npx tsc --noEmit` from repo root — confirm zero new TypeScript errors introduced by the type extension and JSX changes
- [ ] T007 [P] Visual verification: load the deal detail page (`/d` route) and confirm: (1) role shows below title for contacts with role, (2) persona pill shows below role, (3) no blank gaps for contacts missing either field, (4) "Show All" dialog matches card layout, (5) existing name/avatar/title/action elements unchanged

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational (Phase 2)**: No dependencies — start immediately
- **User Story 1 (Phase 3)**: Depends on T001 (type extension)
- **User Story 2 (Phase 4)**: Depends on T001, T002, T003 (type + US1 file edits in same files)
- **Polish (Phase 5)**: Depends on all implementation tasks complete

### User Story Dependencies

- **US1 (P1)**: Unblocked after T001
- **US2 (P2)**: Unblocked after T001, T002, T003 (adds to the same files US1 touches)

### Within Each User Story

- T002 and T003 have no dependency on each other (different files) — run in parallel
- T004 depends on T002 (same file); T005 depends on T003 (same file)
- T004 and T005 have no dependency on each other (different files) — run in parallel

---

## Parallel Example: User Story 1

```
# Both can run simultaneously (different files):
Task T002: Edit src/components/cards/PeopleYouKnowCard.tsx — add role text
Task T003: Edit src/components/company/CompanyTabularView.tsx — add role text to PersonItem
```

## Parallel Example: User Story 2

```
# Both can run simultaneously (different files):
Task T004: Edit src/components/cards/PeopleYouKnowCard.tsx — add Badge import + persona pill
Task T005: Edit src/components/company/CompanyTabularView.tsx — add Badge import + persona pill
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete T001 — type extension
2. Complete T002 + T003 in parallel — role text in both components
3. **STOP and VALIDATE**: Role displays correctly; no persona work needed
4. Proceed to US2 only after US1 is confirmed

### Incremental Delivery

1. T001 → Foundation ready (type safe)
2. T002 + T003 → US1 complete (role text visible) → Validate → Demo
3. T004 + T005 → US2 complete (persona pill visible) → Validate → Demo
4. T006 + T007 → Polish complete → Ready to merge

---

## Notes

- [P] tasks touch different files — safe to run in parallel
- No new dependencies to install — `Badge` is already in the project
- "Show All" dialog in `CompanyTabularView.tsx` reuses `PersonItem` — T003 and T005 automatically cover the dialog view with no extra tasks
- `npx tsc --noEmit` is the primary correctness gate for this feature
