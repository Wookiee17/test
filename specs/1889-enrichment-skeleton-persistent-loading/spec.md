# Feature: Enrichment Skeleton Persistent Loading

## Overview

**Feature Name**: Enrichment Skeleton Persistent Loading
**Short Name**: `1889-enrichment-skeleton-persistent-loading`
**Created**: 2026-02-28
**Status**: Spec Complete
**Priority**: High

---

## 1. User Story

As a **sales user** opening a contact from any entry point (org chart, contact list, search, deal page),
I want to **see skeleton loading states continuously across all tabs until both enrichment APIs finish**,
So that **I never see a blank card flash between skeleton disappearing and data arriving**.

---

## 2. Problem Statement

### Current Pain Point

When a contact is opened, `ContactTabularView` triggers two enrichment API calls in parallel:

| API | Endpoint ID | Purpose | Speed |
|-----|-------------|---------|-------|
| LinkedIn Profile Enrichment | `74683A13` | Personality, communication, prospecting cards | **Slow** |
| Content Analysis | `391ECA2F` | Personality insights data | Fast |

The skeleton currently hides as soon as `personalityInsightsData?.data` becomes truthy — which is populated by `391ECA2F`. Because `391ECA2F` responds faster than `74683A13`, the skeleton vanishes while `74683A13` is still in-flight. This leaves all tabs showing empty/blank cards until `74683A13` finally responds.

**Affected condition in `ContactTabularView.tsx`:**
```typescript
const shouldShowPersonalitySkeletons =
  (contactData?.data && !personalityInsightsData?.data) ||
  (contactData?.data && externalLoading);
```
This condition only tracks `personalityInsightsData` (391ECA2F), not `74683A13`'s loading state.

### User Impact
- **All entry points affected**: org chart, contact list, search, deal page (same `ContactTabularView` component)
- Users see a jarring blank-card flash between skeleton and loaded content
- Perceived performance is poor — it looks like a loading error

---

## 3. Goals & Objectives

### Primary Goals
1. **Persistent skeletons across all tabs**: All tabs (Personal Intelligence, Behavioral Intelligence, Prospecting Intelligence) show skeleton cards until **both** `74683A13` AND `391ECA2F` APIs have completed (success or failure).
2. **No blank-card flash**: Eliminate the gap between skeleton disappearing and cards rendering with data.
3. **Consistent with existing error behavior**: When APIs fail, hide skeletons and show available cards; hide enrichment-only cards (consistent with `013-contact-enrichment-skeleton-loading` spec).

### Success Criteria
- Skeletons remain visible on **all tabs** until **both** `74683A13` and `391ECA2F` APIs complete
- No blank-card flash visible between skeleton removal and card render
- On API failure: skeletons hide, available cards show, enrichment-only cards hide
- Skeleton waits indefinitely — no forced timeout
- Fix applies to **all entry points**: org chart, contact list, search, deal page

---

## 4. Clarifications

### Session 2026-02-28
- Q: Does the skeleton issue affect only org chart or all entry points? → A: All entry points (org chart, contact list, search, deal page)
- Q: Should skeleton wait for both 74683A13 AND 391ECA2F, or just the slow one? → A: Both APIs must complete before skeleton hides
- Q: What happens on API failure? → A: Hide skeleton, show available cards, hide enrichment-only cards
- Q: Should there be a maximum timeout for the skeleton? → A: No timeout — wait indefinitely until APIs respond or fail
- Q: Should Personal Intelligence tab load independently or also wait for enrichment? → A: All tabs show skeletons until both enrichment APIs complete

---

## 5. User Scenarios

### Scenario 1: Normal Load — Both APIs Succeed
**Given**: User opens a contact (from any entry point) with valid LinkedIn URL
**When**: `ContactTabularView` mounts
**Then**:
1. All tab skeletons display immediately on mount
2. `391ECA2F` responds (fast) — skeletons **do not** hide yet
3. `74683A13` responds (slow) — **both** APIs now complete
4. All skeletons hide simultaneously; all cards render with full data

**Acceptance Criteria**:
- [ ] Skeleton visible across all tabs until Promise.allSettled resolves for both APIs
- [ ] No tab shows real cards before both APIs complete
- [ ] Cards appear in one clean transition, no flash

### Scenario 2: One API Fails (e.g., invalid LinkedIn URL)
**Given**: User opens a contact with invalid LinkedIn URL or email
**When**: `ContactTabularView` mounts
**Then**:
1. All tab skeletons display immediately
2. APIs attempt to fetch; one or both fail
3. On failure detection: skeletons hide
4. Available cards (basic info) show; enrichment-only cards (email template, personality) hide

**Acceptance Criteria**:
- [ ] Skeletons hide on API failure (same as existing 013 spec behavior)
- [ ] Enrichment-only cards are not rendered when enrichment data is unavailable
- [ ] No crash or stuck skeleton

### Scenario 3: Both APIs Fail
**Given**: Network error or both APIs return error responses
**When**: `ContactTabularView` mounts
**Then**:
1. All tab skeletons display immediately
2. Both APIs fail (Promise.allSettled resolves with rejected status)
3. Skeletons hide; only non-enrichment cards visible

**Acceptance Criteria**:
- [ ] Skeleton hides when both APIs settle (even on failure)
- [ ] Page does not stay in permanent skeleton state

---

## 6. Technical Approach

### Root Cause
`shouldShowPersonalitySkeletons` only tracks `personalityInsightsData?.data` (from `391ECA2F`). There is no loading flag for `74683A13`.

### Fix
Add a dedicated loading state `isLinkedinProfileLoading` (boolean) in `ContactTabularView`:
- Set to `true` before the parallel API fetch block
- Set to `false` in the `Promise.allSettled` callback (after both settle)

Update the skeleton condition to require **both** loading flags to be false:
```typescript
const shouldShowPersonalitySkeletons =
  contactData?.data && (isEnrichmentLoading || isLinkedinProfileLoading);
```

Or more precisely, use a single unified flag `isBothEnrichmentComplete` that only becomes true after `Promise.allSettled` resolves.

### Affected File
- **Primary**: `src/components/contact/ContactTabularView.tsx`
  - Add `isLinkedinProfileLoading` state or unify into a single `isEnrichmentComplete` flag
  - Update `shouldShowPersonalitySkeletons` condition
  - Ensure `Promise.allSettled` sets the flag after both `74683A13` and `391ECA2F` settle

---

## 7. Non-Functional Requirements

- **No timeout**: Skeleton waits for API response regardless of duration
- **No new dependencies**: Use existing React state and `Promise.allSettled` pattern
- **No regression**: Existing error handling (013 spec) must remain intact
- **Entry point agnostic**: Fix is in `ContactTabularView`, applies to all callers

---

## 8. Out of Scope

- Changing API speed or adding request caching for `74683A13`
- Per-card granular loading states (existing `useCardLoading` hook handles this)
- New skeleton variants — use existing `ContactCardSkeleton` variants
- Tab switching lock during loading (already handled by existing spec)

---

## 9. Definition of Done

- [ ] `shouldShowPersonalitySkeletons` (or equivalent) only becomes false after both APIs settle
- [ ] Manually tested: open contact from org chart, contact list, and deal page — no blank flash
- [ ] API failure tested: invalid LinkedIn URL → skeleton hides cleanly
- [ ] No TypeScript errors (`npx tsc --noEmit` passes)
- [ ] Build passes (`npm run build`)
