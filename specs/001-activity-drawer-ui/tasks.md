# Tasks: Activity Drawer UI Polish (SAL-232)

**Input**: Design documents from `specs/001-activity-drawer-ui/`
**Branch**: `001-activity-drawer-ui`
**Tests**: Not requested — no test tasks generated

**Organization**: Tasks grouped by user story for independent implementation and testing.
**Single file scope**: All changes are in `src/components/deal/DealView.tsx` only. No new files, no new types, no API changes.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different sections of DealView.tsx, no blocking dependency)
- **[Story]**: User story label (US2, US5, US6, US1, US7 — in priority order P0 first, then P1)
- Exact file paths included in every task description

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Import additions that US-1 depends on. Must complete before Phase 5.

- [x] T001 In `src/components/deal/DealView.tsx`, add `Send` and `Inbox` to the Lucide React import line (alongside existing `Mail`, `MessageSquare`, `CalendarIcon` — do NOT remove `Mail` yet, it may be used elsewhere in the file)

**Checkpoint**: `Send` and `Inbox` are importable — no TypeScript import errors

---

## Phase 2: US-2 — Display-Only Badges (P0)

**Purpose**: Remove all click interaction from activity counter badges across all three card sections.

**Story goal**: Activity counter badges (email sent, email received, DM, events) are purely visual. No onClick. No modal or drawer opens. Cursor does not change to pointer on hover.

**Independent test**: Click any activity counter badge in People You Know, ELT, or Suggested People sections. Nothing opens. Hover shows default cursor.

- [x] T002 [US2] In `src/components/deal/DealView.tsx`, locate the People You Know section (~line 1020–1050): remove all `onClick` handler props from the activity counter badge `<div>` elements; remove any `cursor-pointer` Tailwind class from those elements
- [x] T00X [P] [US2] In `src/components/deal/DealView.tsx`, locate the ELT (`peopleYouShouldKnow`) section (~line 1095–1135): remove all `onClick` handler props from the activity counter badge `<div>` elements; remove any `cursor-pointer` Tailwind class from those elements
- [x] T00X [P] [US2] In `src/components/deal/DealView.tsx`, locate the Suggested People (`suggestedPeopleFromOrg`) section (~line 1155–1195): remove all `onClick` handler props from the activity counter badge `<div>` elements; remove any `cursor-pointer` Tailwind class from those elements

**Checkpoint**: All three card sections have display-only badges — no click handlers remain on counter elements

---

## Phase 3: US-5 — Hide Owner Pill in People You Know (P0)

**Purpose**: Remove the role/owner pill badge from People You Know contact rows.

**Story goal**: No pill, badge, or chip showing a role label (e.g., "Jason", "Owner") appears next to any contact name in People You Know. Avatar, name, email, and activity counters remain untouched.

**Independent test**: Open any deal page. People You Know card shows no role/owner pill next to any contact name. Layout is clean — no whitespace gap where pill was.

- [x] T00X [US5] In `src/components/deal/DealView.tsx`, locate the People You Know section (~line 960–1000): find the JSX element rendering `person.role`, `person.persona`, or any role/owner label as a pill, badge, or `<span>` with badge styling next to the contact name — delete that JSX element entirely. Verify the name and email fields still render correctly after removal.

**Checkpoint**: No owner pill visible in People You Know; name/email/avatar layout unaffected

---

## Phase 4: US-6 — Fix Missing Activity Counters in People You Know (P0)

**Purpose**: Fix the activity counter lookup so contacts with data in `contactActivities` always show their counter row.

**Story goal**: Every People You Know contact that has an entry in `contactActivities` renders the counter row (even if all counts are zero). Contacts with no entry still show no row.

**Independent test**: Open a deal page with multiple People You Know contacts. Confirm each contact with available activity data shows the counter row. Check a contact that was previously missing counters — it now shows counts.

- [x] T00X [US6] In `src/components/deal/DealView.tsx`, locate the People You Know section where `contactActivities` is accessed per contact (e.g., `contactActivities[person.id]`): update the lookup to `const stats = contactActivities[person.id ?? ""] ?? contactActivities[person.email ?? ""] ?? null;` and update the render condition to `const hasStats = stats !== undefined && stats !== null;` — render the counter row whenever `hasStats` is true, including when all counts are zero. Do NOT change ELT or Suggested People lookup (those use ID-only).

**Checkpoint**: All People You Know contacts with activity data show counters; ELT/Suggested lookup unchanged

---

## Phase 5: US-1 — Refreshed Activity Badge Icons (P1)

**Purpose**: Replace the two generic Mail icons with distinct Send (outgoing) and Inbox (incoming) icons in People You Know.

**Story goal**: Email-sent stat shows `Send` icon in blue; email-received shows `Inbox` icon in amber. DM (purple) and Events (orange) icons unchanged.

**Independent test**: People You Know card shows a paper-plane/send icon in blue for email-sent and an inbox/tray icon in amber for email-received. Both distinct by shape, not just color.

- [x] T00X [US1] In `src/components/deal/DealView.tsx`, locate the People You Know email-sent stat (`email_count` rendered with a `Mail` icon in blue): replace `<Mail className="w-3 h-3 text-blue-500" />` with `<Send className="w-3 h-3 text-blue-500" />` (requires T001 complete)
- [x] T00X [P] [US1] In `src/components/deal/DealView.tsx`, locate the People You Know email-received stat (`incoming_email_count` rendered with a `Mail` icon in amber): replace `<Mail className="w-3 h-3 text-amber-500" />` with `<Inbox className="w-3 h-3 text-amber-500" />` (requires T001 complete)
- [x] T00X [US1] In `src/components/deal/DealView.tsx`, search for remaining uses of `<Mail` in the file — if `Mail` is no longer used anywhere after T007 and T008, remove it from the Lucide React import line; if still used elsewhere, leave it

**Checkpoint**: Email-sent icon is Send (blue), email-received icon is Inbox (amber), no TypeScript errors

---

## Phase 6: US-7 — "No Name" Fallback (P1)

**Purpose**: Show "No name" in muted grey when a contact's name is null/undefined/empty/whitespace.

**Story goal**: No blank name fields in any of the three card sections. "No name" text appears in muted grey. Real names render unchanged.

**Independent test**: On a deal page with any nameless contact in any section, "No name" appears in grey. Real-name contacts are unaffected. All three sections behave identically.

- [x] T01X [US7] In `src/components/deal/DealView.tsx`, locate the People You Know contact name `<h3>` (or equivalent element): replace the name expression with `{person.name?.trim() || "No name"}` and add conditional className using `cn()`: `className={cn("text-xs font-medium break-words", person.name?.trim() ? "text-teams-foreground" : "text-muted-foreground")}`
- [x] T01X [P] [US7] In `src/components/deal/DealView.tsx`, locate the ELT (`peopleYouShouldKnow`) contact name field: apply the same "No name" fallback — `{person.name?.trim() || "No name"}` with `text-muted-foreground` conditional class via `cn()`
- [x] T01X [P] [US7] In `src/components/deal/DealView.tsx`, locate the Suggested People (`suggestedPeopleFromOrg`) contact name field: apply the same "No name" fallback — `{person.name?.trim() || "No name"}` with `text-muted-foreground` conditional class via `cn()`

**Checkpoint**: All three sections show "No name" in grey for blank/null contact names; real names unchanged

---

## Final Phase: Validation

**Purpose**: Confirm no regressions before committing

- [x] T01X Run `npx tsc --noEmit` from repo root — confirm zero TypeScript errors introduced by changes in `src/components/deal/DealView.tsx`
- [x] T01X [P] Visual QA: open deal page via `npm run dev` and verify all five changes together: (1) Send/Inbox icons distinct in People You Know, (2) clicking any counter badge opens nothing, (3) no owner pill in People You Know, (4) all contacts with activity data show counter row, (5) nameless contacts show "No name" in grey across all three card sections

---

## Dependencies

```
T001 (imports) ──────────────────────────────→ T007, T008 (icon swap)

T002 (PYK badges) ┐
T003 (ELT badges) ├─ independent, parallel
T004 (SG badges)  ┘

T005 (owner pill) ─── independent of all phases

T006 (counter fix) ─── independent of all phases

T007 ─┐
T008 ─┴──→ T009 (check Mail import)

T010 ┐
T011 ├─ parallel within US-7
T012 ┘

T013, T014 ─── after ALL implementation tasks complete
```

## Parallel Execution Opportunities

| Phase | Parallelizable Tasks | Notes |
|-------|---------------------|-------|
| Phase 2 | T003, T004 with T002 | Different card sections |
| Phase 5 | T007, T008 | Different icon instances |
| Phase 6 | T011, T012 with T010 | Different card sections |
| Final | T014 with T013 | Independent checks |

## Implementation Strategy (MVP → Full)

**MVP = P0 tasks first (Phases 2–4)**: T002–T006
These deliver the three most impactful fixes: no unwanted overlays, clean owner pill removal, consistent counters.

**Then P1 tasks (Phases 1, 5–6)**: T001 → T007–T009 → T010–T012
Icon refresh and "No name" fallback complete the feature.

**Final**: T013–T014 before commit.

---

**Total tasks**: 14
**P0 user story tasks**: T002–T006 (5)
**P1 user story tasks**: T001, T007–T012 (7)
**Validation tasks**: T013–T014 (2)
**Parallel opportunities**: 4 groups
