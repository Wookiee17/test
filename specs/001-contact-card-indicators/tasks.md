# Tasks: Contact Card Indicators

**Input**: Design documents from `/specs/001-contact-card-indicators/`
**Prerequisites**: plan.md, spec.md

## Format: `[ID] [P?] [Story] Description`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Confirm scope, dev environment, and design references before coding.

- [ ] T001 Review feature specification in `specs/001-contact-card-indicators/spec.md` to restate user stories, priorities, and edge cases.
- [ ] T002 Review implementation plan in `specs/001-contact-card-indicators/plan.md` to understand phase deliverables and file touchpoints.
- [ ] T003 Verify local workspace by running `npm install` / `npm run dev` from repository root to ensure the React/Vite app and contact list render as baseline.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Data contracts and helpers shared across all user stories.

- [ ] T004 Update `src/types/index.ts` to extend the `Contact` interface with an optional `lastActivityTime` object (email, dm, meeting, call, videoNote, voiceNote, lastType, lastTime).
- [ ] T005 Create/expand interaction helper module in `src/components/contact/utils.ts` (or inline in `ContactListSimple.tsx` if acceptable) to map interaction types to Fluent UI icons/colors and to normalize timestamps.
- [ ] T006 Add shared time-format utility leveraging `date-fns` inside `src/components/contact/ContactListSimple.tsx` (or adjacent helper) to produce relative + exact strings for reuse by all stories.
- [ ] T007 Document expected interaction payload in `specs/001-contact-card-indicators/contracts/contact-interactions.md` (create file) summarizing `lastActivityTime` shape for backend alignment.

**Checkpoint**: Contact data structures and helpers ready; user story implementation can begin.

---

## Phase 3: User Story 1 – Latest interaction pill (Priority: P1) 🎯 MVP

**Goal**: Show the most recent interaction on each contact card with matching icon/color, stage dot, and “about X ago” text.

**Independent Test**: Seed contacts with varied `lastActivityTime` entries; verify each card shows stage-colored dot + Fluent icon + label + relative time without opening tooltips.

### Implementation

- [ ] T008 [US1] Implement `getStageIndicator` logic in `src/components/contact/ContactListSimple.tsx` (or helper) to compute green/yellow/red dot using outreach cooldown + filters.
- [ ] T009 [P] [US1] Render the interaction pill below the contact header in `src/components/contact/ContactListSimple.tsx`, wiring stage dot, Fluent icon, label text, and relative time (no tooltip).
- [ ] T010 [P] [US1] Ensure zero-data state (no `lastActivityTime`) shows only the stage dot and “No interactions yet” copy inside `ContactListSimple.tsx`.
- [ ] T011 [US1] Add unit tests in `tests/components/contact/contactListSimple.test.tsx` (or new file) covering stage indicator selection and relative-time formatting.

**Checkpoint**: Contact cards display the latest interaction pill accurately without tooltip info.

---

## Phase 4: User Story 2 – Tooltip interaction history (Priority: P1)

**Goal**: Hovering or tapping the pill reveals all interaction types with icons/colors and timestamps per Fluent reference.

**Independent Test**: Hover over varied contacts; ensure tooltip lists “Latest” row plus all available channels sorted newest-first, each with stage-colored Fluent icon and relative+exact time, and closes via keyboard.

### Implementation

- [ ] T012 [US2] Add channel extraction + sorting logic in `src/components/contact/ContactListSimple.tsx` to produce arrays for tooltip rendering (email, dm, meeting, call, videoNote, voiceNote).
- [ ] T013 [P] [US2] Implement tooltip UI using `Popover` in `src/components/contact/ContactListSimple.tsx`, including “Latest” row, per-channel rows, and accessibility attributes (focus trapping, Escape to close).
- [ ] T014 [P] [US2] Style tooltip rows to follow Fluent spacing/colors in `src/components/contact/ContactListSimple.tsx` and `src/components/contact/ContactListSimple.module.css` (create if needed) so icons and timestamps align responsively.
- [ ] T015 [US2] Extend tests in `tests/components/contact/contactListSimple.test.tsx` to cover tooltip data ordering and formatting (e.g., DM + Voice Note presence when timestamps exist).

**Checkpoint**: Tooltip reveals the interaction history exactly as specified.

---

## Phase 5: User Story 3 – Preserve outreach stage cues (Priority: P2)

**Goal**: Maintain the existing green/yellow/red workflow, apply stage colors to icons, and ensure stage filters keep working with the new UI.

**Independent Test**: Toggle each stage filter and confirm that stage-colored dots and icons update accordingly across cards/tooltip without losing interaction data.

### Implementation

- [ ] T016 [US3] Ensure stage filters still derive from `selectedStageFilter` in `src/components/contact/ContactListSimple.tsx`, falling back to `getOutreachPriorityColor` when none selected.
- [ ] T017 [P] [US3] Apply stage color overrides to Fluent icons/dots in both pill and tooltip (latest + channel rows) within `src/components/contact/ContactListSimple.tsx`.
- [ ] T018 [US3] Regression-test stage-filter combinations in `tests/components/contact/contactListSimple.test.tsx` (or Cypress if available) to verify red/yellow/green cases.

**Checkpoint**: Color logic and stage filters remain intact with the new UI.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Cleanup, documentation, and QA across stories.

- [ ] T019 [P] Refresh `specs/001-contact-card-indicators/quickstart.md` with instructions to validate the contact card UI in development builds (navigation path, sample contacts, hover steps).
- [ ] T020 [P] Update `specs/001-contact-card-indicators/research.md` with final decisions about icon mapping, accessibility trade-offs, and fallback behavior.
- [ ] T021 Run `npm run lint` and `npm run test` at repo root to ensure no regressions from the feature branch.
- [ ] T022 Capture before/after screenshots or short Loom for QA documentation in `specs/001-contact-card-indicators/README-attachments/` (create folder if needed).

---

## Dependencies & Execution Order

### Phase Dependencies

1. Setup → must finish before Foundational.
2. Foundational → unlocks all user stories.
3. User Story 1 (P1) delivers MVP; US2 depends on foundational but can start parallel once helpers exist; US3 depends on Stage helper from US1.
4. Polish runs after desired stories complete.

### User Story Dependencies

- US1 is prerequisite for US2/US3 because their UI builds on the latest-interaction pill.
- US2 can partially proceed once channel extraction helper exists but should validate against final pill markup.
- US3 depends on both pill and tooltip to apply stage colors.

### Parallel Opportunities

- Within US1, tasks T008–T010 can run in parallel except T009 depends on T008’s helper exports.
- Tooltip styling (T014) can progress alongside data extraction (T012) after helper signatures decided.
- Tests (T011, T015, T018) can be written concurrently with implementation by different contributors.

## Implementation Strategy

1. Complete Setup + Foundational to ensure helpers and types exist.
2. Deliver US1 as MVP for immediate value.
3. Layer in US2 tooltip experience once MVP stable.
4. Apply stage-color regressions (US3) and polish artifacts.
5. Keep commits scoped per task for easier review.
