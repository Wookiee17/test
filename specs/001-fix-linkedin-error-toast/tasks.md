# Tasks: Fix LinkedIn Error Toast Notification

**Input**: Design documents from `/specs/001-fix-linkedin-error-toast/`
**Prerequisites**: plan.md ✅, spec.md ✅

## Phase 1: Add Toast on LinkedIn Error (P1) 🎯 MVP

**Goal**: User sees a destructive toast with "Wrong LinkedIn" title when the LinkedIn enrichment API returns an error.

**Independent Test**: Set an invalid LinkedIn URL on a company profile. Navigate to the company's Prospecting Intelligence tab. A red toast with "Wrong LinkedIn" should appear.

### Implementation

- [x] T001 [P] [US1] In `src/components/company/CompanyInsightsTab.tsx`: add `useEffect` to the React import (line 1)
- [x] T002 [P] [US1] In `src/components/company/CompanyInsightsTab.tsx`: add `import { toast } from "@/components/ui/use-toast"` (line 2)
- [x] T003 [US1] In `src/components/company/CompanyInsightsTab.tsx`: add `useEffect(() => { if (error && linkedinUrl) { toast({ title: "Wrong LinkedIn", description: "Could not load data for this LinkedIn URL. Please verify it is correct.", variant: "destructive" }); } }, [error, linkedinUrl])` — placed after `useContactCardData` call and before any early returns (line ~231)

**Checkpoint**: Toast fires when `error` is truthy and `linkedinUrl` is present.

---

## Phase 2: Verify No Regression (P1)

- [x] T004 [US2] Confirm no toast appears when LinkedIn enrichment succeeds (error is null/undefined)
- [x] T005 [US1] Confirm `useEffect` is placed before any conditional returns — Rules of Hooks compliant
- [x] T006 Run `npx tsc --noEmit` — zero errors

---

## Dependencies & Execution Order

- T001 and T002 can run in parallel
- T003 depends on T001 and T002 (imports must exist first)
- T004–T006 depend on T003

## Status

✅ **All tasks complete** — implemented in `002-bug-fixes-batch1` branch.
