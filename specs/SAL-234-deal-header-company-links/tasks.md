# Tasks: SAL-234 — Deal Header Company Quick Links

**Input**: Design documents from `specs/SAL-234-deal-header-company-links/`
**Branch**: `feature/SAL-234-deal-header-company-links`
**Jira**: SAL-234

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to
- No tests requested — implementation tasks only

---

## Phase 1: Setup (Imports & Infrastructure)

**Purpose**: Add required imports to DealHeader before any feature work begins

- [ ] T001 Add `Globe`, `Network` to the Lucide React import in `src/components/deal/DealHeader.tsx` (line 1: currently imports `DollarSign, BarChart2, Info`)
- [ ] T002 Add `Tooltip`, `TooltipContent`, `TooltipProvider`, `TooltipTrigger` imports from `@/components/ui/tooltip` in `src/components/deal/DealHeader.tsx`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Extend the props interface and derive the company name variable — required before any user story implementation

**⚠️ CRITICAL**: Both tasks must complete before Phase 3 begins

- [ ] T003 Extend `DealHeaderProps` interface in `src/components/deal/DealHeader.tsx` — add four optional props: `companyName?: string | null`, `companyDomain?: string | null`, `companyId?: string | null`, `onOrgChartClick?: () => void`
- [ ] T004 Destructure the four new props in the `DealHeader` function signature in `src/components/deal/DealHeader.tsx`
- [ ] T005 Add `orgChartCompanyName` derived variable in `src/components/deal/DealView.tsx` after line 502 (after the existing `orgChartCompanyDomain` block): `const orgChartCompanyName = deal?.companies?.[0]?.companyName || deal?.Companies?.[0]?.CompanyName || null;`

**Checkpoint**: Props interface extended, company name available in DealView — ready for user story implementation

---

## Phase 3: User Story 1 — Company Identity in Deal Header (Priority: P1) 🎯 MVP

**Goal**: Show company logo + name inline with the deal name in the header left side

**Independent Test**: Open a deal with a linked company — header shows `[$ icon] [Deal Name] | [Logo] [Company Name]` on one line; stage badge is still below; no Company Information card needed to see the company.

### Implementation for User Story 1

- [ ] T006 [US1] Update the `DealHeader` call in `src/components/deal/DealView.tsx` (line 566) to pass all four new props: `companyName={orgChartCompanyName}`, `companyDomain={orgChartCompanyDomain}`, `companyId={orgChartCompanyId}`, `onOrgChartClick={handleOrgChartClick}`
- [ ] T007 [US1] In `src/components/deal/DealHeader.tsx`, inside the left-side `flex items-center gap-3` div (after the existing `flex-col` block containing the deal name h2 and stage Badge), add a conditional block: if `companyName` is truthy, render a thin vertical divider (`div w-px h-5 bg-teams-divider mx-1`) followed by a `flex items-center gap-2 min-w-0` container
- [ ] T008 [US1] Inside the company container added in T007, add the logo element in `src/components/deal/DealHeader.tsx`: a `div` (w-6 h-6 rounded flex-shrink-0 overflow-hidden bg-white border border-teams-divider flex items-center justify-center) containing an `img` with `src={https://logo.clearbit.com/${companyDomain}?size=80}` — only rendered when `companyDomain` is truthy; otherwise render the initial-letter fallback directly
- [ ] T009 [US1] Add the `onError` handler to the Clearbit `img` in `src/components/deal/DealHeader.tsx`: on error, hide the img (`target.style.display='none'`) and set parent innerHTML to `<span class='text-teams-accent text-xs font-semibold'>{initial}</span>` where initial is `companyName.charAt(0).toUpperCase()`
- [ ] T010 [US1] When `companyDomain` is falsy (but `companyName` is truthy), render the initial-letter fallback directly in the logo container in `src/components/deal/DealHeader.tsx` (no img tag — just the span with the initial)
- [ ] T011 [US1] Add the company name `span` after the logo container in `src/components/deal/DealHeader.tsx`: `<span className="font-semibold truncate max-w-[120px] text-sm">{companyName}</span>`

**Checkpoint**: US1 complete — deal header shows company logo + name inline with deal name. Verify with a real deal in the browser.

---

## Phase 4: User Story 2 — Org Chart One-Click Access (Priority: P2)

**Goal**: Add website domain link and org chart icon to the right side of the deal header

**Independent Test**: Right side of header shows `[domain.com] [Network icon]` before the amount. Clicking the domain opens the company site in a new tab. Clicking the Network icon navigates to `/a/{companyId}/orgChart`. Both elements are hidden when domain/id is missing.

### Implementation for User Story 2

- [ ] T012 [US2] In `src/components/deal/DealHeader.tsx`, in the right-side `flex items-center gap-3` div, add a website link **before** the amount element: conditionally render `{companyDomain && (<a href={https://${companyDomain}} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-teams-link hover:underline" onClick={(e) => e.stopPropagation()}><Globe className="w-3 h-3 text-muted-foreground flex-shrink-0" /><span className="truncate max-w-[100px]">{companyDomain}</span></a>)}`
- [ ] T013 [US2] In `src/components/deal/DealHeader.tsx`, after the website link (T012) and before the amount, add the org chart icon button wrapped in `TooltipProvider` + `Tooltip`: conditionally render `{companyId && companyDomain && onOrgChartClick && (<TooltipProvider><Tooltip><TooltipTrigger asChild><button type="button" onClick={onOrgChartClick} className="flex items-center justify-center h-8 w-8 rounded-md hover:bg-teams-hover teams-transition"><Network className="w-4 h-4 text-teams-accent" /></button></TooltipTrigger><TooltipContent><p>View Org Chart</p></TooltipContent></Tooltip></TooltipProvider>)}`

**Checkpoint**: US2 complete — website link and org chart icon appear correctly on the right side. Both are hidden on deals with missing company data.

---

## Phase 5: User Story 3 — Company Information Card Removal (Priority: P3)

**Goal**: Remove the entire "Company Information" card from the deal detail right column

**Independent Test**: Open any deal detail page — the "Company Information" section is absent from the right column. The Masonry layout reflows cleanly with no visual gaps or broken layout.

### Implementation for User Story 3

- [ ] T014 [US3] In `src/components/deal/DealView.tsx`, locate and delete the entire `{/* Company Information */}` block — from the opening `<Card className="relative">` (line ~916) through its closing `</Card>` tag (line ~1131), including both the `deal.companies` map and the `deal.Companies` map sections and the empty-state fallback

**Checkpoint**: US3 complete — Company Information card is gone. Verify the right column layout is intact in the browser.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [ ] T015 Remove the debug `console.log("DealView org chart debug", {...})` statement from `src/components/deal/DealView.tsx` (lines ~507–511)
- [ ] T016 Run `npx tsc --noEmit` from repo root and fix any TypeScript errors introduced by the new props or JSX changes in `src/components/deal/DealHeader.tsx` or `src/components/deal/DealView.tsx`
- [ ] T017 [P] Visual verification: open a deal with a linked company (e.g. Cartier Deal 1) and confirm: (a) company logo + name appear inline with deal name, (b) website link + org chart icon appear on the right, (c) Company Information card is absent from right column, (d) no layout overflow
- [ ] T018 [P] Visual verification: open a deal with NO linked companies and confirm: (a) header shows only deal name + stage, (b) no empty company placeholder, (c) no website link or org chart icon in the right side

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 — BLOCKS all user stories
- **Phase 3 (US1)**: Depends on Phase 2 — no dependency on US2/US3
- **Phase 4 (US2)**: Depends on Phase 2 — no dependency on US1/US3 (touches different parts of DealHeader)
- **Phase 5 (US3)**: Depends on Phase 2 — fully independent of US1/US2
- **Phase 6 (Polish)**: Depends on Phases 3 + 4 + 5

### User Story Dependencies

- **US1 (P1)**: Can start after Phase 2 — modifies DealHeader left side + DealView call
- **US2 (P2)**: Can start after Phase 2 — modifies DealHeader right side (different JSX location from US1)
- **US3 (P3)**: Can start after Phase 2 — only touches DealView card removal (no DealHeader changes)

### Within Each User Story

- T006 (DealView wiring) before T007–T011 (DealHeader rendering) for US1
- T012 before T013 for US2 (website link before org chart icon, same area)
- T014 is self-contained for US3

### Parallel Opportunities

- T001 and T002 can run in parallel (both are import additions to same file but non-conflicting lines)
- T003 and T005 can run in parallel (different files)
- US3 (T014) can run in parallel with US1 or US2 (different file sections)
- T017 and T018 can run in parallel (both are read-only browser verification)

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 (T001–T002)
2. Complete Phase 2 (T003–T005)
3. Complete Phase 3 (T006–T011)
4. **STOP and VALIDATE**: Company logo + name appear in header
5. Proceed to US2 and US3

### Incremental Delivery

1. Phase 1 + 2 → Foundation ready (5 tasks)
2. Phase 3 → Company identity visible in header (6 tasks) → MVP ✅
3. Phase 4 → Website link + org chart icon active (2 tasks)
4. Phase 5 → Company Information card removed (1 task)
5. Phase 6 → Polish + type check (4 tasks)

### Total Task Count

| Phase | Tasks | Story |
|-------|-------|-------|
| Phase 1: Setup | 2 | — |
| Phase 2: Foundational | 3 | — |
| Phase 3: US1 | 6 | Company identity in header |
| Phase 4: US2 | 2 | Org chart + website access |
| Phase 5: US3 | 1 | Card removal |
| Phase 6: Polish | 4 | — |
| **Total** | **18** | |

---

## Notes

- All changes are in exactly 2 files: `src/components/deal/DealHeader.tsx` and `src/components/deal/DealView.tsx`
- No new files, no new routes, no type file changes needed
- The `handleOrgChartClick` function already exists in DealView — just pass it as a prop
- Clearbit logo pattern already proven in the existing Company Information card — reuse it exactly
- `font-semibold` is the existing deal name style (DealHeader.tsx line 85) — match it exactly for company name
