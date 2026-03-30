# Tasks: Ask Vivi People Card — Contact Load Fix

**Input**: Design documents from `specs/016-askvivi-contact-load/`
**Branch**: `001-contacts-elt-style`
**Date**: 2026-03-27

---

## Phase 1: Setup

- [x] T001 Read `src/components/askVivi/home/CrmPanel.tsx` — understand CrmRecord interface and navigate call
- [x] T002 Read `src/components/askVivi/home/types.ts` — confirm AgendaContact has email field
- [x] T003 Read `src/pages/Dashboard.tsx` contact route handler (~lines 1054–1204) — understand fallback flow

---

## Phase 2: User Story 1 — Pass Email from CrmPanel (Priority: P1)

**Goal**: Forward the contact's email and linkedIn from the agenda API through navigation state so Dashboard can use it.

### Implementation

- [ ] T004 [US1] In `src/components/askVivi/home/CrmPanel.tsx`: add `email: string | null` to the local `CrmRecord` interface
- [ ] T005 [US1] In `src/components/askVivi/home/CrmPanel.tsx`: map `email: c.email ?? null` in the people array mapping inside `CrmPanel`
- [ ] T006 [US1] In `src/components/askVivi/home/CrmPanel.tsx`: update navigate call to pass `{ state: { email: record.email, linkedIn: record.linkedIn } }` — only for 'people' type (accounts and deals don't need it; but since all types share the same onClick, pass it for all or only add email/linkedIn fields for people)

**Checkpoint**: Navigate to `/c/{id}` from People card now carries email + linkedIn in `location.state`.

---

## Phase 3: User Story 2 — Dashboard Fallback for Not-Found Contacts (Priority: P1)

**Goal**: When a contact is not found in the paginated list, use the navigate state email/linkedIn to still load contact data.

### Implementation

- [ ] T007 [US2] In `src/pages/Dashboard.tsx`: in the "contact not found" block (~line 1189), read `location.state` for `email` and `linkedIn` fallback values
- [ ] T008 [US2] In `src/pages/Dashboard.tsx`: if fallback email or linkedIn exists, build a minimal Contact object and call `fetchContactData` instead of resetting to null
- [ ] T009 [US2] In `src/pages/Dashboard.tsx`: if no fallback data either, keep the existing null-reset behavior (no change)
- [ ] T010 [US2] Verify stale data clearing is correct: confirm lines 1068–1073 already clear `contactApiResponse` and set `loading(true)` when switching to a new contact ID — no change needed

**Checkpoint**: Clicking a person in Ask Vivi People card now loads their contact detail with skeleton + data.

---

## Phase 4: Polish & Commit

- [ ] T011 Run `npx tsc --noEmit` and fix any type errors from the Contact cast
- [ ] T012 Commit all changes on branch `001-contacts-elt-style`

---

## Dependencies

- T004 → T005 → T006 (sequential within CrmPanel)
- T007 → T008 → T009 (sequential within Dashboard)
- T006 must complete before T007 (CrmPanel passes state, Dashboard reads it)
- T011 after T004–T010
