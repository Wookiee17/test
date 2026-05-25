# Tasks: Deal Meeting Intelligence — Aggregated Meeting Synthesis on Deal Page

**Input**: Design documents from `specs/001-deal-meeting-intelligence/`
**Branch**: `feature/SAL-317-deal-meeting-intelligence`
**Jira**: [SAL-317](https://saleslifejira.atlassian.net/browse/SAL-317)
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/B2E4C812.md ✅, quickstart.md ✅

**Tests**: Optional. Project convention is Playwright E2E at phase end. Unit tests are NOT explicitly required.

**Organization**: Tasks grouped by user story. The four stories from the spec map to phases 3–6.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Maps to user story (US1, US2, US3, US4)
- File paths are absolute from repo root

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Sanity checks before touching code.

- [ ] T001 Verify dev environment is clean: run `npx tsc --noEmit` and `npm run build` against `develop` baseline and record the result.
- [ ] T002 Confirm `CORE_API_BASE_URL` is exported and populated in `src/config/env.ts` for dev / staging / prod profiles.
- [ ] T003 Confirm `trackEvent` from `src/utils/tracking.ts` is importable and wired to PostHog.
- [ ] T004 Locate or scaffold the Playwright E2E suite. Grep the repo for `playwright.config*` and `*.spec.ts` to identify the suite root. Document the absolute path here (e.g., `playwright/tests/` or `e2e/`). If none exists, plan to scaffold during T028.

---

## Phase 2: Foundational (Extract MeetingPreparationCard)

**Purpose**: Lift the shared types and extract the inline meeting-prep JSX into a standalone component. **This phase MUST complete before any user story phase begins** — every story renders the same card.

**⚠️ CRITICAL**: All user-story phases (US1–US4) depend on the extracted component existing and the meeting page being verified unchanged.

- [ ] T005 Promote `PrepActionItem` and `PrepSummary` type declarations from `src/components/meetings/MeetingDetail.tsx` (currently inline at ~lines 859–866) into `src/types/index.ts` and export them as named types.
- [ ] T006 Create `src/components/meetings/MeetingPreparationCard.tsx`. Move the inline JSX from `src/components/meetings/MeetingDetail.tsx` lines ~3047–3264 verbatim: card container, compact preview JSX, `PrepSummarySections` helper, expand-to-modal `<Dialog>`, `hasPrep` derivation. Component props: `{ title: string; data: PrepSummary | null; loading: boolean; error?: Error | null; meetingCount?: number | null; onModalOpen?: () => void; emptyAction?: { label: string; onClick: () => void } }`. Imports: types from `@/types`, icons from `lucide-react` (add `Plus`), `Skeleton`/`Dialog` from shadcn/ui, `cn` from `@/lib/utils`.
- [ ] T007 In `MeetingPreparationCard.tsx`, parameterize the header: render `{title}` instead of hardcoded "Meeting Preparation"; set Maximize2 `aria-label={\`Open ${title}\`}`. Render a "Based on N meetings" sub-label below the title only when `meetingCount != null`.
- [ ] T008 In `MeetingPreparationCard.tsx`, add the populated/empty/error/loading state matrix: `error` truthy → render inline error block "Meeting intelligence is temporarily unavailable. Try refreshing." (no skeleton, no preview); `loading && !data` → skeleton; populated → preview + expand button; not loading, no error, `!hasPrep` → italic muted "No preparation summary available yet." copy.
- [ ] T009 In `MeetingPreparationCard.tsx`, wire the `emptyAction` prop. When the empty-state branch renders AND `emptyAction` is provided, render a secondary button below the muted text using `Plus` icon + `{emptyAction.label}` calling `emptyAction.onClick`. Classes: `mt-2 inline-flex items-center gap-1.5 text-xs text-teams-icon-DEFAULT hover:underline`. When `emptyAction` is undefined → text only (preserves meeting page behavior).
- [ ] T010 In `MeetingPreparationCard.tsx`, call `onModalOpen?.()` immediately before `setPrepModalOpen(true)` in both the Maximize2 onClick and the "View full preparation summary…" inline link onClick.
- [ ] T011 Modify `src/components/meetings/MeetingDetail.tsx`: remove the inline `PrepActionItem` / `PrepSummary` type declarations; remove the inline JSX block (lines ~3047–3264 including `PrepSummarySections` and the prep modal `<Dialog>`); replace with `<MeetingPreparationCard title="Meeting Preparation" data={prepSummary} loading={prepLoading} />`. Preserve the surrounding `{!isPastMeeting && ...}` guard. Do NOT pass `onModalOpen`, `meetingCount`, or `emptyAction` (defaults preserve current behavior).
- [ ] T012 Smoke-test the meeting page after extraction: open one upcoming meeting with a deal (populated prep), one upcoming meeting without `selectedDealId` (card should not appear), one past meeting (card should not appear). Visual diff against `develop` baseline → **zero rendered-pixel changes**. Run `npx tsc --noEmit` — must be clean.

**Checkpoint**: `MeetingPreparationCard` exists, types are centralized, meeting page is byte-for-byte equivalent in behavior. User stories can now begin.

---

## Phase 3: User Story 1 — View Aggregated Meeting Intelligence on a Deal (Priority: P1) 🎯 MVP

**Goal**: Sales reps see a full-width "Meeting Intelligence" card on the Deal Detail page that calls `B2E4C812` and renders the returned `PrepSummary`. Compact preview + expand-to-modal works exactly like the meeting page.

**Independent Test**: Open any deal that has at least one meeting with a synthesis ready. Verify a full-width card titled "Meeting Intelligence" appears immediately below `DealHeader` and above the 3-column grid, shows preview content from the API, and clicking Maximize2 opens the full Dialog with all five sections.

### Implementation for User Story 1

- [ ] T013 [US1] Create `src/components/deal/hooks/useDealMeetingSynthesis.ts`. Implement TanStack Query v5 hook `useDealMeetingSynthesis(dealId: string | undefined)` per data-model.md and contracts/B2E4C812.md: `queryKey: ["dealMeetingSynthesis", dealId]`; `queryFn` does `fetch(\`${CORE_API_BASE_URL}/B2E4C812?deal_id=${dealId}\`, { method: "GET", headers: { accept: "application/json", authToken: localStorage.getItem("authToken") || "" }, signal })`; throw `new Error(\`HTTP ${r.status}\`)` on non-2xx; parse JSON and return `response.data`; `enabled: !!dealId`; `staleTime: 60_000`; `refetchOnWindowFocus: true`; `retry: 1`.
- [ ] T014 [US1] Inspect a live `B2E4C812` response (use `curl` with the sample `deal_id` to dev backend) to confirm the actual shape of `data.source`. Document the finding inline in `useDealMeetingSynthesis.ts` as a comment.
- [ ] T015 [US1] In `useDealMeetingSynthesis.ts`, add a `select` (or post-process) returning the flattened view-model: `{ data: response.data.summary ?? null, meetingCount, isLoading, isFetching, error }`. Derive `meetingCount` from `response.data.source`: array → `.length`; finite number → as-is; otherwise → `null`. Re-export the `DealMeetingSynthesisViewModel` type.
- [ ] T016 [US1] Modify `src/components/deal/DealView.tsx`: insert a new full-width `<section>` immediately after `<DealHeader />` (around current line 540) and immediately before the 3-column grid (around current line 555). Inside, call `useDealMeetingSynthesis(dealId)` and render `<MeetingPreparationCard title="Meeting Intelligence" data={vm.data} loading={vm.isLoading} error={vm.error} meetingCount={vm.meetingCount} />`. Import the component and hook via `@/` alias.
- [ ] T017 [US1] Smoke-test US1 on dev. Open a deal known to have multiple meetings with a synthesis available: section renders below DealHeader at full width; preview shows ≤2 overview bullets + ≤2 action-item bullets; "Based on N meetings" appears when `data.source` carries a count; clicking Maximize2 opens the modal with all five sections. Run `npx tsc --noEmit` — must be clean. **Measure first-paint timing — must be ≤ 3 s on a "Fast 3G" throttled load to satisfy SC-001.**

**Checkpoint**: At this point, the MVP (P1) is functional. Deploy/demo-able.

---

## Phase 4: User Story 2 — Empty State with "Schedule a meeting" CTA (Priority: P2)

**Goal**: When `B2E4C812` returns 2xx with an empty `summary`, the section displays the empty-state text PLUS a "Schedule a meeting" button that invokes the Deal page's existing meeting-creation flow (per Jira AC5).

**Independent Test**: Open a deal whose `B2E4C812` response is 2xx with all `summary` arrays empty. Verify the card displays italic muted text "No preparation summary available yet." AND a "Schedule a meeting" button. Click the button → the Deal page's existing meeting-creation trigger fires.

### Implementation for User Story 2

- [ ] T018 [US2] In `src/components/deal/DealView.tsx`, identify the existing meeting-creation / "log activity" trigger on the page (likely a button inside `PastActivitiesCard` or a top-level "Add Activity" handler). Extract the trigger handler (or the function it calls) so it can be reused. Document the trigger location in a code comment.
- [ ] T019 [US2] In `src/components/deal/DealView.tsx`, pass `emptyAction={{ label: "Schedule a meeting", onClick: <the existing trigger from T018> }}` to `<MeetingPreparationCard />`. If no suitable existing trigger exists on the Deal page, fall back to navigating the user to the Meetings page filtered by this deal (`navigate(\`/m/?dealId=${dealId}\`)` or equivalent — adapt to the actual route).
- [ ] T020 [US2] Smoke-test US2 on dev: temporarily mock the network response in DevTools (override → 2xx + `{ status: "OK", data: { summary: {}, source: [], ... } }`) and reload. Card renders muted empty-state text PLUS "Schedule a meeting" button. Click the button → existing flow opens. Restore.

**Checkpoint**: US1 + US2 both functional with Jira AC5 satisfied.

---

## Phase 5: User Story 3 — Synthesis Refreshes When Meeting Data Changes (Priority: P2)

**Goal**: Returning to the Deal page or window-focus revalidation surfaces the latest synthesis without a full reload. Stale-while-revalidate prevents loading flash.

**Independent Test**: Load the Deal page, navigate away within the SPA, return → cached payload paints immediately; background fetch fires (visible in Network tab). On upstream change (new meeting added externally), refresh/focus picks up the new content + updated `meetingCount`.

### Implementation for User Story 3

- [ ] T021 [US3] Confirm in `useDealMeetingSynthesis.ts` that `refetchOnWindowFocus: true` and `refetchOnMount: "always"` when stale (default for stale queries). Verify `staleTime: 60_000` (not Infinity).
- [ ] T022 [US3] Smoke-test US3: open Deal page A, navigate to Meeting list, come back — cached payload paints immediately, background Network call fires. Tab-switch and switch back — refetch on focus. With DevTools "Slow 3G" throttle, populated state does NOT collapse back to skeleton during background revalidation.

**Checkpoint**: Freshness behavior verified.

---

## Phase 6: User Story 4 — Read Access for Any Authorized Deal Viewer (Priority: P3)

**Goal**: The section is visible to any user with read access to the deal. No new permission gating.

**Independent Test**: Log in as a non-owner with read access to a deal with meetings → section renders identically to the owner's view. A user without access never reaches the Deal page at all.

### Implementation for User Story 4

- [ ] T023 [US4] Confirm `DealView.tsx` does NOT wrap the new `<section>` in any owner-only / role-only conditional. The card sits at the same access level as `DealHeader` (no new gate).
- [ ] T024 [US4] Smoke-test US4: log in as a non-owner test user with read access to a deal with meetings → section renders identically. Log in as a user with no deal access → DealView is access-gated at page level (unchanged behavior; verifies the new section did NOT bypass the existing gate).

**Checkpoint**: All four user stories pass independent test criteria.

---

## Phase 7: Analytics, Polish & Cross-Cutting Concerns

- [ ] T025 In `src/components/deal/DealView.tsx`, add a `useRef<boolean>(false)` flag for the "viewed" event. When the synthesis transitions to a populated state for the first time in this page session (`vm.data` non-null with `hasPrep === true` AND flag still false), call `trackEvent("deal_meeting_intelligence_viewed", { dealId, meetingCount: vm.meetingCount })` and flip the flag. Reset on `dealId` change.
- [ ] T026 In `src/components/deal/DealView.tsx`, pass `onModalOpen={() => trackEvent("deal_meeting_intelligence_expanded", { dealId, meetingCount: vm.meetingCount })}` to `<MeetingPreparationCard />`. Verify MeetingDetail.tsx still does NOT pass `onModalOpen`.
- [ ] T027 Verify both events fire correctly in PostHog dev: open a Deal page (impression fires once), open the modal (expand fires), close + reopen (expand fires twice total).
- [ ] T028 [P] Accessibility check on the Deal page: tab into the card, focus visible on Maximize2 button, screen reader announces "Open Meeting Intelligence." Dialog focus-traps; Escape closes. Empty-state "Schedule a meeting" button is keyboard-focusable and has accessible name. Compare against meeting page (unchanged baseline).
- [ ] T029 [P] Cross-browser smoke: open the Deal page in Chromium, WebKit (Safari Tech Preview), and Gecko (Firefox). Card renders, modal opens, empty-state CTA fires, no console errors.
- [ ] T030 [P] Write a Playwright E2E test in the suite identified by T004, covering: (a) populated state visible on a deal with synthesis, (b) modal opens via Maximize2, (c) empty state shows text + "Schedule a meeting" button, (d) clicking the button invokes the meeting-creation flow. Confirm it passes against dev.
- [ ] T031 Run final checks: `npx tsc --noEmit` clean, `npm run build` clean, `npm run lint` clean, `npm run dev` boots without console errors.
- [ ] T032 Run [quickstart.md](./quickstart.md) "Smoke test (5 minutes)" end-to-end — all five sub-steps pass.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No code dependencies. Verifies baseline + locates Playwright suite.
- **Phase 2 (Foundational)**: Depends on Phase 1. **BLOCKS all user-story phases** — the extracted `MeetingPreparationCard` is the substrate for every story.
- **Phase 3 (US1 — MVP)**: Depends on Phase 2 only. Delivers the MVP.
- **Phase 4 (US2)**: Depends on Phase 2 only. Adds the empty-state CTA wiring on DealView.
- **Phase 5 (US3)**: Depends on Phase 3.
- **Phase 6 (US4)**: Depends on Phase 3.
- **Phase 7 (Polish)**: Depends on US1 minimum; full polish requires US2 (for CTA E2E coverage).

### Within Phase 2 (Foundational)

- T005 (types) and T006 (extract component) are independent files → can run in parallel.
- T007–T010 are sequential edits inside `MeetingPreparationCard.tsx`.
- T011 (modify MeetingDetail.tsx) depends on T006–T010 (full component API must exist).
- T012 (verify) depends on T011.

### Within Phase 3 (US1)

- T013 → T014 → T015 are sequential (same file).
- T016 depends on T015 (hook must be view-model-shaped) and on Phase 2 (card must exist).
- T017 depends on T016.

### Parallel Opportunities

- **[P] tasks in Phase 7**: T028 (a11y), T029 (cross-browser), T030 (Playwright) — three independent verification surfaces.
- **Phase 5 + 6** can start in parallel with Phase 4 once Phase 3 completes.
- T005 and T006 within Phase 2 can run in parallel.

---

## Parallel Example: Phase 7 Polish

```bash
# Three independent verification surfaces:
Task: "T028 — Accessibility check on the Deal page (focus order, aria, Escape)"
Task: "T029 — Cross-browser smoke (Chromium / WebKit / Gecko)"
Task: "T030 — Write Playwright E2E covering populated, modal-open, empty + CTA states"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 (verify baseline + locate Playwright).
2. Complete Phase 2 (extract `MeetingPreparationCard`, verify meeting page parity). **Hard gate** — if MeetingDetail regresses, do not proceed.
3. Complete Phase 3 (mount on DealView). 🎯 **MVP shippable** (populated, loading, error states all work; empty state shows text-only until US2).
4. Stop and validate.

### Incremental Delivery

Realistic path — single PR (total surface is ~3 files + 1 hook + 1 component):

1. All phases on the feature branch.
2. One PR to `develop`: title `[subir] SAL-317: deal page meeting intelligence section`.

### Parallel Team Strategy

Not applicable — single-developer feature.

---

## Notes

- **Highest-risk task**: T011 (modify MeetingDetail.tsx). Take a screenshot of the meeting page on `develop` before T011, compare after T012.
- **"Based on N meetings" label** is best-effort (FR-004 allows omission if `data.source` is unsuitable). T014 confirms the live shape.
- **No retry button on error state** in v1 (FR-009 says OPTIONAL).
- **Backend follow-up**: AC3 mentions "pain points" and "stakeholder sentiment" that are NOT in `PrepSummary`. Flag to Amit (per ticket's "let Amit know" directive). Out of this story's frontend scope.
- **Commit grouping**: T005+T006+T007+T008+T009+T010 → "extract MeetingPreparationCard"; T011+T012 → "switch MeetingDetail to new card"; T013+T014+T015 → "useDealMeetingSynthesis hook"; T016+T017 → "mount Meeting Intelligence on DealView"; T018+T019+T020 → "empty-state CTA"; T025+T026+T027 → "analytics".
