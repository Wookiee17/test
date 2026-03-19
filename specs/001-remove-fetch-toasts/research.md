# Research: Remove Data-Fetch Toast Notifications

**Date**: 2026-03-13

## Summary

No unknowns or NEEDS CLARIFICATION items exist. All 6 toast locations are confirmed via codebase search. This document records the findings.

## Toast Inventory

### Decision: 6 toasts identified for removal

**Rationale**: Exhaustive search of all toast calls in contact, company, meeting, deal, and dashboard components. Each toast was classified as data-fetch (remove) or error/action (keep).

**Toasts to Remove**:

| # | File | Line | Message | Trigger |
|---|------|------|---------|---------|
| 1 | `useDealCache.ts` | ~216 | "Deal data updated" | Cache refresh completion |
| 2 | `Dashboard.tsx` | ~2215 | "Deals updated" | Cached deal list refresh |
| 3 | `useMeetingCache.ts` | ~351 | "Meeting data updated" | Cache refresh completion |
| 4 | `MeetingList.tsx` | ~299 | "Meetings updated" | Cached meeting list refresh |
| 5 | `ContactTabularView.tsx` | ~993 | "Refreshing contact data..." | Refresh button click |
| 6 | `Dashboard.tsx` | ~1987 | "Success stories refreshed successfully" | Success stories refresh |

**Toasts to Keep (confirmed)**:
- `useDealCache.ts:~339` — "Session expired" (auth error)
- `DealView.tsx:~370` — "Error: Failed to create contact" (action error)
- `MeetingList.tsx:~311` — "Error" (fetch error)
- `MeetingDetail.tsx:~575` — "Saved" (user action)
- `MeetingDetail.tsx:~578` — "Error: Failed to save answers" (action error)
- `SuccessCard.tsx:~240` — "Download successful" (user action)
- `SuccessCard.tsx:~250` — "Download failed" (action error)
- `ContactDMsCard.tsx:~126,~145` — "LinkedIn Profile Required" (validation)
- `Dashboard.tsx:~1781` — "Failed to load success stories" (error)
- `Dashboard.tsx:~1992` — "Failed to refresh success stories" (error)

**Alternatives considered**: None — the task is clearly scoped as toast removal.

## Company Pages

**Decision**: No changes needed for company pages.
**Rationale**: No data-fetch toast notifications found in any company component (`CompanyDetailsPanel`, `CompanyTabularView`, etc.).
