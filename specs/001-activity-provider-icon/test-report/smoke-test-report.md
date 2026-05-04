# Smoke Test Report: Deal Past Activities — Provider Icon on Hover

**Feature**: `001-activity-provider-icon`
**Branch**: `001-activity-provider-icon`
**Test File**: `tests/e2e/specs/deal-activity-provider-icon.spec.ts`
**Date**: 2026-05-04
**Tester**: _fill in_
**Environment**: _staging / production_

---

## Test Results

### US1 — Badge Visible on Hover (activities with providerId)

| # | Test | Status | Notes |
|---|------|--------|-------|
| 1 | Provider icon badge is hidden by default (opacity-0) | ⬜ PENDING | |
| 2 | Provider icon badge appears on row hover for Event activities | ⬜ PENDING | |
| 3 | Provider icon badge disappears after hover ends | ⬜ PENDING | |

### US2 — No Badge for Activities Without providerId

| # | Test | Status | Notes |
|---|------|--------|-------|
| 4 | CRM activities show no provider icon badge on hover | ⬜ PENDING | |

### US3 — Provider Badge in Full Modal

| # | Test | Status | Notes |
|---|------|--------|-------|
| 5 | Provider icon badge appears on hover inside full activities modal | ⬜ PENDING | |

---

## Manual Verification Checklist

- [ ] Open a deal page with Event-sourced past activities (source=3, has `providerId`)
- [ ] Hover over an Event activity row → provider icon PNG appears bottom-right of the activity icon circle
- [ ] Move cursor away → provider icon disappears
- [ ] Open a deal with a CRM activity (source=1, no `providerId`) → hover shows no provider badge
- [ ] Click "Show all" / "Show More" to open the full Past Activities modal
- [ ] Hover an Event activity row in the modal → same provider icon badge appears
- [ ] Confirm image loads correctly from `https://wcst01.blob.core.windows.net/provider/{providerId}.png`
- [ ] Confirm no layout shift when badge appears/disappears

---

## Pass / Fail Summary

| User Story | Result |
|-----------|--------|
| US1 — Badge on hover | ⬜ PENDING |
| US2 — No badge without providerId | ⬜ PENDING |
| US3 — Modal parity | ⬜ PENDING |

**Overall**: ⬜ PENDING

---

## Issues Found

_None reported yet._

---

## Sign-off

| Role | Name | Date | Signature |
|------|------|------|-----------|
| QA Tester | | | |
| QA Manager | | | |
