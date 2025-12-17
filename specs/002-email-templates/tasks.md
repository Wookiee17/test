---

description: "Task list for Email Templates feature implementation"
---

# Tasks: Email Templates

**Input**: Design documents from `/specs/002-email-templates/`
**Prerequisites**: plan.md (required), spec.md (required)

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

- [x] T001 Confirm the backend menu label for this feature (must be "Email Templates") and required route is `/email-templates` (spec: specs/002-email-templates/spec.md)
- [x] T002 [P] Create Email Templates feature folder `src/components/emailTemplates/` (new components will live here)

---

## Phase 2: Foundational (Blocking Prerequisites)

- [x] T003 [P] Add Email Templates types to `src/types/index.ts` (EmailTemplate, EmailTemplateType, response shapes)
- [x] T004 [P] Add API endpoint constants to `src/lib/utils.ts` for Email Templates (types/list/create/edit/delete)
- [x] T005 Add resilient cache helpers for Email Templates to `src/utils/indexedDB.ts` (cache-first read, 30-minute TTL, write-on-success, clear-expired)
- [x] T006 Update `src/components/Sidebar.tsx` to map "Email Templates" menu item to `selectedMenu` key and navigate to `/email-templates` (match DM Templates normalization patterns)
- [x] T007 Update `src/pages/Dashboard.tsx` route-to-menu sync to recognize `/email-templates` and render the Email Templates manager component

**Checkpoint**: App navigates to `/email-templates` and renders the Email Templates feature shell.

---

## Phase 3: User Story 1 - Browse and view Email Templates (Priority: P1) 🎯 MVP

**Goal**: User can open Email Templates, see list, select item, and view details in the details pane.

**Independent Test**: Navigate to `/email-templates`, list renders, click list row, details pane shows that template.

### Implementation for User Story 1

- [x] T008 [P] [US1] Create manager container `src/components/emailTemplates/EmailTemplateManager.tsx` (state: templates list, selected template, secondary view mode, loading/error)
- [x] T009 [P] [US1] Create list UI `src/components/emailTemplates/EmailTemplateList.tsx` (search, add icon, row selection, edit/delete icons gated by CanEdit/CanDelete)
- [x] T010 [P] [US1] Create detail UI `src/components/emailTemplates/EmailTemplateView.tsx` (display Name, Email Type label, Subject, Template, Citations; match DM Templates styles)
- [x] T011 [US1] Implement GET templates logic in `src/components/emailTemplates/EmailTemplateManager.tsx` with try/catch/finally + cache-first fallback (30-minute TTL; show cached list if available, refresh in background) and default sort Name (A–Z)
- [x] T012 [US1] Wire list row click to select template and show details pane in `src/components/emailTemplates/EmailTemplateManager.tsx`

**Checkpoint**: US1 fully functional and demoable.

---

## Phase 4: User Story 2 - Create an Email Template (Priority: P2)

**Goal**: User can open add form, select Email Type, add citations list, and create a template.

**Independent Test**: Click add, fill required fields + add multiple citations via plus, save, new template appears in list and can be opened.

### Implementation for User Story 2

- [x] T013 [P] [US2] Create form UI `src/components/emailTemplates/EmailTemplateForm.tsx` (fields: Name, EmailType dropdown, Subject, Template, Citations input + plus button + citations list)
- [x] T014 [US2] Implement GET Email Template Types fetch in `src/components/emailTemplates/EmailTemplateForm.tsx` with try/catch/finally + cache-first fallback (30-minute TTL; uses `/ETT2B3C4`)
- [x] T015 [US2] Implement citations UX in `src/components/emailTemplates/EmailTemplateForm.tsx` (add/remove citations, validate URL starts with http:// or https://, prevent duplicates, submit as comma-separated string by trimming each URL and joining with "," with no spaces)
- [x] T016 [US2] Implement POST create in `src/components/emailTemplates/EmailTemplateManager.tsx` (uses `/ET1A2B3C`, refresh list on success, update cache on success only)
- [x] T017 [US2] Wire add icon in `src/components/emailTemplates/EmailTemplateList.tsx` to open create form view (state in manager)

**Checkpoint**: US2 fully functional and demoable.

---

## Phase 5: User Story 3 - Edit and delete Email Templates (Priority: P3)

**Goal**: User can edit/delete templates when allowed by CanEdit/CanDelete.

**Independent Test**: Edit/delete icons appear only when allowed; edit saves changes; delete requires confirmation and removes from list.

### Implementation for User Story 3

- [x] T018 [US3] Implement edit flow in `src/components/emailTemplates/EmailTemplateManager.tsx` (open form in edit mode pre-filled, call edit API `/ET4D5E6F`, refresh list, update cache on success)
- [x] T019 [US3] Enforce CanEdit gating in `src/components/emailTemplates/EmailTemplateList.tsx` and `src/components/emailTemplates/EmailTemplateView.tsx` (show edit icon disabled with "No permission" tooltip when false)
- [x] T020 [US3] Add delete confirmation modal in `src/components/emailTemplates/EmailTemplateList.tsx` (match DM Templates delete modal styling)
- [x] T021 [US3] Implement delete API call in `src/components/emailTemplates/EmailTemplateManager.tsx` (uses `/ET5E6F7G`, remove from state + cache on success only; preserve selection if delete fails)
- [x] T022 [US3] Enforce CanDelete gating in `src/components/emailTemplates/EmailTemplateList.tsx` (show delete icon disabled with "No permission" tooltip when false)

**Checkpoint**: US3 fully functional and demoable.

---

## Final Phase: Polish & Cross-Cutting Concerns

- [x] T023 Add analytics events for key actions (view list, select template, create, edit, delete) mirroring DM Templates patterns in `src/components/emailTemplates/*`
- [ ] T024 Verify dark/light theme parity by reusing DM Templates classnames/tokens; ensure no hardcoded colors in Email Templates components
- [ ] T025 Run manual regression checklist: navigation, list caching fallback, create/edit/delete error handling, permissions gating (doc: specs/002-email-templates/spec.md)

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 are prerequisites
- US1 depends on Phase 2
- US2 depends on US1 (to reuse list refresh + selection patterns)
- US3 depends on US1 (list + selection exists) and benefits from US2 form reuse

## Parallel Example: US1

```text
T008 [US1] Manager container (EmailTemplateManager.tsx)
T009 [US1] List UI (EmailTemplateList.tsx)
T010 [US1] Detail UI (EmailTemplateView.tsx)
```
