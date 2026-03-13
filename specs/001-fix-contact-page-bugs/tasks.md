# Tasks: Fix Contact Page Bugs — Profile Pic Cache & Tab Animation

**Input**: Design documents from `/specs/001-fix-contact-page-bugs/`
**Prerequisites**: plan.md (required), spec.md (required), research.md

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

---

## Phase 1: User Story 1 - Profile Picture Shows Stale/Cached Image (Priority: P1)

**Goal**: Ensure profile pictures always display the current version by fixing the cache-busting mechanism.

**Independent Test**: Navigate to a contact whose profile picture was recently updated and verify the new image displays without a hard browser refresh.

### Implementation for User Story 1

- [x] T001 [US1] Remove the `useMemo` wrapper from the cache-busted profile picture URL computation in src/components/contact/cards/ContactBasicInfoCard.tsx (lines ~55-61) — replace with a direct computation so `Date.now()` generates a fresh cache-bust key on every render

**Checkpoint**: Profile pictures display fresh on every contact page load, bypassing browser cache.

---

## Phase 2: User Story 2 - Remove Tab Switching Animation Effects (Priority: P1)

**Goal**: Remove all transition, animation, glow, ripple, and scale effects from the contact page tab buttons so tab switching is instant.

**Independent Test**: Click through all tabs on a contact page and verify instant switching with no visible animation effects.

### Implementation for User Story 2

- [x] T002 [US2] Remove `transition-all duration-300 ease-in-out` from the primary tab button className in src/components/contact/ContactTabularView.tsx (lines ~2504-2525, the main tab rendering loop)
- [x] T003 [US2] Remove `transition-transform duration-200` and `transform scale-105` from the active tab text span className in src/components/contact/ContactTabularView.tsx (lines ~2526-2533)
- [x] T004 [US2] Remove the "Subtle glow effect for active tab" span element (`animate-pulse-subtle`) in src/components/contact/ContactTabularView.tsx (lines ~2535-2537)
- [x] T005 [US2] Remove the "Ripple effect on click" span element (`animate-ripple`) in src/components/contact/ContactTabularView.tsx (lines ~2539-2547)
- [x] T006 [US2] Remove `transition-all duration-300 ease-in-out` from the skeleton/loading tab button className in src/components/contact/ContactTabularView.tsx (lines ~2357-2391)
- [x] T007 [US2] Remove animation classes and decorative spans from any alternate tab rendering path in src/components/contact/ContactTabularView.tsx (lines ~2919-2937)

**Checkpoint**: All tab buttons switch instantly with no transitions, glow, ripple, or scale effects across all rendering paths.

---

## Phase 3: Polish & Cross-Cutting Concerns

**Purpose**: Validate no regressions introduced

- [x] T008 Run TypeScript type check (`npx tsc --noEmit`) to ensure no type errors introduced
- [x] T009 Run production build (`npm run build`) to ensure build succeeds

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (US1)**: No dependencies — can start immediately
- **Phase 2 (US2)**: No dependencies — can start immediately (different file from US1)
- **Phase 3 (Polish)**: Runs after all implementation is complete

### User Story Dependencies

- **User Story 1 (P1)**: Independent — modifies ContactBasicInfoCard.tsx only
- **User Story 2 (P1)**: Independent — modifies ContactTabularView.tsx only
- US1 and US2 can run in **parallel** (different files, no shared dependencies)

### Within User Story 2

- T002 through T007 all modify the same file — execute sequentially

---

## Parallel Opportunities

```text
# US1 and US2 can run in parallel (different files):
Task: T001 [US1] Fix profile pic cache in ContactBasicInfoCard.tsx
Task: T002-T007 [US2] Remove tab animations in ContactTabularView.tsx

# T008 and T009 can run in parallel:
Task: T008 TypeScript type check
Task: T009 Production build
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Complete T001: Fix profile pic cache-busting
2. **STOP and VALIDATE**: Verify profile pic loads fresh
3. Complete T002-T007: Remove all tab animations
4. **STOP and VALIDATE**: Verify instant tab switching
5. Complete T008 + T009: Type check and build

### Scope

- **Total tasks**: 9
- **US1 tasks**: 1 (profile pic fix)
- **US2 tasks**: 6 (tab animation removal across all rendering paths)
- **Polish tasks**: 2 (type check + build)
- **Parallel opportunities**: US1 + US2 (different files); T008 + T009
- **Files modified**: 2 (ContactBasicInfoCard.tsx, ContactTabularView.tsx)

---

## Notes

- T002 through T007 are separated by specific animation effect for clarity, but can be done as a batch edit since they're in the same file
- T001 is a single file change — remove `useMemo` wrapper and compute cache-busted URL directly
- The tailwind.config.ts keyframe definitions (`pulse-subtle`, `ripple`) are NOT removed — only their usage in ContactTabularView.tsx
