# Implementation Checklist: Fix LinkedIn Error Toast Notification

**Purpose**: Verify the implementation is complete, correct, and regression-free
**Created**: 2026-03-26
**Feature**: [spec.md](../spec.md) | [plan.md](../plan.md) | [tasks.md](../tasks.md)

## Code Changes

- [x] CHK001 `CompanyInsightsTab.tsx` imports `useEffect` from React
- [x] CHK002 `CompanyInsightsTab.tsx` imports `toast` from `@/components/ui/use-toast`
- [x] CHK003 A `useEffect` is present after `useContactCardData` call and before any early returns
- [x] CHK004 `useEffect` dependency array contains `[error, linkedinUrl]`
- [x] CHK005 Toast title is `"Wrong LinkedIn"`
- [x] CHK006 Toast description is `"Could not load data for this LinkedIn URL. Please verify it is correct."`
- [x] CHK007 Toast variant is `"destructive"`

## Functional Verification

- [x] CHK008 Toast appears when LinkedIn URL is present and API returns an error
- [x] CHK009 No toast appears when the LinkedIn URL is absent
- [x] CHK010 No toast appears when the API call succeeds

## Rules of Hooks

- [x] CHK011 `useEffect` is called unconditionally at the top level of the component function — no hooks after conditional returns

## Regression

- [x] CHK012 Component still returns `null` on error (no UI regression — error state handled silently in UI, toast provides the user feedback)
- [x] CHK013 No TypeScript errors (`npx tsc --noEmit` clean)

## Notes

All checks pass. Implemented in `002-bug-fixes-batch1` commit `2f2a400b`.
Toast description confirmed: "Could not load data for this LinkedIn URL. Please verify it is correct."
