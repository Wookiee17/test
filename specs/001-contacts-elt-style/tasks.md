# Tasks: Contacts Card — ELT Style Alignment

**Input**: Design documents from `/specs/001-contacts-elt-style/`
**Prerequisites**: plan.md ✓, spec.md ✓
**Tests**: Not requested — visual review only
**Target file**: `src/components/company/CompanyContactsCard.tsx`

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (logically independent sections)
- **[Story]**: Which user story this task belongs to (US1, US2)

---

## Phase 1: Setup

**Purpose**: Confirm environment is ready before making changes

- [x] T001 Verify `npm run dev` runs cleanly and Company detail page loads in browser
- [x] T002 Open `src/components/company/CompanyContactsCard.tsx` and confirm it matches the known baseline (241 lines, AVATAR_COLORS array at line 12, ContactRow at line 31)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Remove dead code and add new import — must complete before avatar or row tasks

- [ ] T003 Add `User` to the lucide-react import line in `src/components/company/CompanyContactsCard.tsx` (alongside existing `Linkedin, RefreshCw, Search, Users, X`)
- [ ] T004 Remove the `AVATAR_COLORS` array (lines 12–21) from `src/components/company/CompanyContactsCard.tsx`
- [ ] T005 Remove the `getAvatarColor()` function (lines 23–29) from `src/components/company/CompanyContactsCard.tsx`

**Checkpoint**: File compiles with no unused-variable errors before continuing

---

## Phase 3: User Story 1 — View Aligned Contacts Card (Priority: P1) 🎯 MVP

**Goal**: Contacts Card chrome, avatars, row layout, and header color tokens all match the ELT Card visually

**Independent Test**: Navigate to a Company detail page, visually compare Contacts Card against ELT Card — padding, avatar size, hover color, row spacing, and header tokens must match

### Implementation for User Story 1

- [ ] T006 [US1] In `ContactRow`, remove `initial` and `avatarColor` variables, then replace the avatar `<div>` (colored-initial circle) with ELT-style fallback in `src/components/company/CompanyContactsCard.tsx`:
  ```tsx
  <div className="relative w-10 h-10 flex-shrink-0">
    <div className="absolute inset-0 rounded-full bg-teams-hover flex items-center justify-center">
      <User className="w-6 h-6 text-teams-foreground/70" />
    </div>
  </div>
  ```

- [ ] T007 [US1] In `ContactRow`, update the row container `className` in `src/components/company/CompanyContactsCard.tsx`:
  - Remove: `px-4 py-3 border-b border-teams-border last:border-b-0`
  - Add: `group p-2 rounded-md`
  - Change hover: `hover:bg-muted/50` → `hover:bg-teams-hover` (clickable variant)
  - Change hover: `hover:bg-muted/30` → `hover:bg-teams-hover` (non-clickable variant)

- [ ] T008 [US1] In `ContactRow`, update contact name `<p>` className in `src/components/company/CompanyContactsCard.tsx`:
  - Change: `text-sm font-medium text-foreground truncate`
  - To: `text-sm font-medium text-teams-foreground break-words`

- [ ] T009 [US1] In `ContactRow`, update LinkedIn anchor and icon in `src/components/company/CompanyContactsCard.tsx`:
  - Anchor: change `hover:text-blue-600` → `hover:text-[#0077b5]`
  - Icon: change `w-4 h-4` → `w-3.5 h-3.5`

- [ ] T010 [US1] Update the card header wrapper in `CompanyContactsCardInner` in `src/components/company/CompanyContactsCard.tsx`:
  - Change header `<div>` padding: `px-4 py-3` → `p-3`
  - Change `Users` icon: `text-muted-foreground` → `text-teams-accent`
  - Change title `<span>`: `text-foreground` → `text-teams-foreground`

- [ ] T011 [US1] Update the contact list section in `CompanyContactsCardInner` in `src/components/company/CompanyContactsCard.tsx`:
  - Keep outer `<div className="max-h-72 overflow-y-auto">` unchanged
  - Wrap the `filteredContacts.map(...)` output in a new inner div:
    ```tsx
    <div className="flex flex-col space-y-2 p-3">
      {filteredContacts.map(...)}
    </div>
    ```

**Checkpoint**: Contacts Card and ELT Card look visually consistent — same padding, avatar size, hover color, no border dividers, matching header tokens

---

## Phase 4: User Story 2 — Search Remains Functional and Styled (Priority: P2)

**Goal**: Search toggle and input area use ELT-aligned spacing/token while filtering behavior is completely unchanged

**Independent Test**: Click search icon → type a name → confirm list filters → confirm search area padding matches card's p-3 rhythm

### Implementation for User Story 2

- [ ] T012 [US2] Update search toggle button className in `src/components/company/CompanyContactsCard.tsx`:
  - Change: `hover:bg-muted/60 text-muted-foreground hover:text-foreground`
  - To: `hover:bg-teams-hover text-muted-foreground hover:text-teams-foreground`

- [ ] T013 [US2] Update search input area wrapper in `src/components/company/CompanyContactsCard.tsx`:
  - Change outer wrapper: `px-4 py-2` → `px-3 py-2`

**Checkpoint**: Click search icon, type, filter works identically; search area visually fits within the restyled card

---

## Phase 5: Polish & Edge States

**Purpose**: Align all edge-state padding to match the new card spacing rhythm

- [ ] T014 Update loading skeleton wrapper in `src/components/company/CompanyContactsCard.tsx`:
  - Change: `px-4 py-3 space-y-3` → `p-3 space-y-3`
  - Change skeleton avatar: `w-8 h-8 rounded-full` → `w-10 h-10 rounded-full`

- [ ] T015 Update error state wrapper in `src/components/company/CompanyContactsCard.tsx`:
  - Change: `px-4 py-4 flex items-center gap-3` → `p-3 flex items-center gap-3`

- [ ] T016 Update empty state and no-results wrappers in `src/components/company/CompanyContactsCard.tsx`:
  - Empty state: `px-4 py-8 text-center` → `p-3 py-8 text-center`
  - No-results: `px-4 py-6 text-center` → `p-3 py-6 text-center`

- [ ] T017 Run `npx tsc --noEmit` and confirm zero TypeScript errors
- [ ] T018 Visual review: desktop — side-by-side Contacts Card vs ELT Card, confirm visual parity (SC-001)
- [ ] T019 Visual review: tablet-width viewport (≤768px) — confirm no layout breakage, email column hidden, card wraps correctly (SC-004)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — blocks Phases 3 & 4
- **US1 (Phase 3)**: Depends on Phase 2 — core visual alignment
- **US2 (Phase 4)**: Depends on Phase 2 — can run after Phase 2, independently of Phase 3
- **Polish (Phase 5)**: Depends on Phases 3 and 4 complete

### Within Phase 3 (US1)

```
T003–T005 (foundational) → T006 (avatar) → T007 (row layout) → T008, T009 (typography/LinkedIn) → T010 (header) → T011 (list wrapper)
```

T008 and T009 can be done in parallel (different JSX elements in the same render).

### Parallel Opportunities

- T008 + T009: Both in `ContactRow` but different JSX elements — edit simultaneously
- T014 + T015 + T016: All edge-state sections are independent sections of the file

---

## Parallel Example: Phase 3 (US1)

```
# After T003–T007 complete:
Edit T008: contact name className   ← ContactRow name <p>
Edit T009: LinkedIn icon/hover      ← ContactRow LinkedIn <a>
# Both in same component, different JSX nodes — can be done in one pass
```

---

## Implementation Strategy

### MVP (User Story 1 Only)

1. Phase 1: Verify dev server
2. Phase 2: Remove dead code, add User import (T003–T005)
3. Phase 3: T006 → T007 → T008+T009 → T010 → T011
4. **STOP and VALIDATE**: Visual review against ELT Card
5. Proceed to Phase 4 (US2) and Phase 5 (Polish)

### Single-Developer Sequence (recommended)

Work top-to-bottom through the file in this order to minimize context switching:

1. Imports (T003–T005) — top of file
2. `ContactRow` (T006–T009) — lines 31–94
3. `CompanyContactsCardInner` header (T010) — lines 127–154
4. Search area (T012–T013) — lines 157–179
5. Edge states (T014–T016) — lines 182–224
6. Contact list wrapper (T011) — lines 227–237
7. TypeScript check + visual review (T017–T019)

---

## Notes

- All 19 tasks are in a single file: `src/components/company/CompanyContactsCard.tsx`
- No prop changes, no hook changes, no API changes
- Search filtering logic (lines 113–119) is **not touched**
- Email display logic (lines 68–77) is **not touched** — only color tokens may change if needed (none needed per analysis)
- ELT reference: `src/components/company/CompanyTabularView.tsx` lines 262–374
