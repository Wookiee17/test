# Research: UI Bug Fixes Batch

**Date**: 2026-03-27
**Spec**: [spec.md](./spec.md)

---

## Bug 1 — Company Page "Recent Organizational Changes" Position

### Finding
`RecentOrgChangesCard` is rendered **twice** in the "all" tab view:

1. **Hardcoded at the top** (lines ~2089–2095 in `CompanyTabularView.tsx`) — a special grid `div` renders it **before** the main Masonry grid, causing it to always appear first.
2. **Inside `getPersonnelCards()`** — appears as the second card in the personnel group, which is the 3rd card group in `getAllCards()` → `[getCorporateIntelligenceCards, getFinancialIntelligenceCards, getPersonnelCards(true), ...]`. Note: `getPersonnelCards` is called with `skipOrgChanges=true` in `getAllCards`, so the card is **skipped** in the normal order and only shows via the top hardcoded block.

### Decision
Remove the hardcoded top-of-page grid block that forces `RecentOrgChangesCard` to the top. Change `getPersonnelCards(true)` → `getPersonnelCards(false)` (or remove the `skipOrgChanges` flag) so it renders in its natural position within the personnel group — which sits after `getCorporateIntelligenceCards` and `getFinancialIntelligenceCards` (well past 5 core cards).

### Rationale
The personnel group is the 3rd card group and contains many cards before it (Corporate Intelligence = ~16 cards, Financial Intelligence = ~6+ cards). Moving it there satisfies "slot 6+" without hardcoding a specific index.

### Alternatives Considered
- Hardcode an array index: brittle, breaks when cards are added/removed
- Move to a separate "middle" group: unnecessary complexity

---

## Bug 2 — Contact Tab Switching Without Blocking

### Finding
- **APIs are NOT re-called on tab switch** — already correct behaviour. All 3 global APIs (74683A13, 391ECA2F, CACDC50C) fire once on contact load and results are shared across all tabs.
- **Tabs were being disabled** during `isEnrichmentLoading` / `waitForEnrichmentApi` — this was the root cause, already partially fixed in the current branch.
- **Banner**: Controlled by `isContactEnriched` prop from parent Dashboard. This is the correct global signal.
- **Skeletons**: `getActiveTabSkeletons()` already returns per-tab skeleton components. Shown when `shouldShowSkeletons` is true (needs contact data not loaded yet).
- **Tab switching still partially blocked** in some states due to the condition in `handleTabChange`.

### Decision
- Tabs must NEVER be disabled — remove all `isTabDisabled` conditions except true no-data state (already done in current branch).
- The global `isContactEnriched` banner already satisfies FR-004 (global banner until all data loaded).
- Skeleton cards per tab: ensure `getActiveTabSkeletons()` shows for the active tab when enrichment APIs haven't returned data yet (`isEnrichmentLoading || waitForEnrichmentApi`).
- The `shouldShowSkeletons` condition currently only covers the initial no-data state — needs to also cover the enrichment loading state (data present but enrichment APIs still running).

### Rationale
Since APIs aren't re-called on tab switch, the main work is UI state: keep tabs clickable, show skeletons for unloaded data, keep global banner.

### Alternatives Considered
- Per-tab API caching: unnecessary — APIs already fire once globally
- Suspense/lazy loading per tab: overengineered for this use case

---

## Bug 3 — Remove Join Button from Ask Vivi Meetings Card

### Finding
**File**: `src/components/askVivi/home/MeetingsPanel.tsx`
**Lines 42–53**: `MeetingCard` component renders a Join button conditionally:
```tsx
{joinLink && (
  <button onClick={...} className="...">
    <Video className="w-3 h-3" />
    Join
  </button>
)}
```
This is scoped to the Ask Vivi home panel only — not shared with the main Meetings page.

### Decision
Delete lines 42–53 (the `{joinLink && (...)}` block) from `MeetingsPanel.tsx`. The `joinLink` variable and its extraction from meeting data can also be cleaned up if it's not used elsewhere in that file.

### Rationale
The Join button has no useful function in Ask Vivi context (users are researching contacts, not joining meetings). Simple deletion with zero risk to other components.

---

## Bug 4 — Remove Mandatory Title from My Org Chart Add Contact

### Finding
**File**: `src/components/company/orgChartComponents/AddPersonModal.tsx`
One shared component handles Add Contact for all org chart views (default, my, buying). The `orgView` prop (`'default' | 'my' | 'buying'`) distinguishes views.

**Validation** (lines ~160–162):
```typescript
if (!formData.title.trim()) {
  newErrors.title = 'Job title is required';
}
```

**Display** (lines ~299–313): Label shows `Job Title <span>*</span>` and error message below input.

The `orgView` prop is already available and used for other conditional behaviour (e.g., "None (Top-level)" in Reports To).

### Decision
Wrap the title validation in a check: `if (orgView !== 'my' && !formData.title.trim())`. Also conditionally render the asterisk and error text only when `orgView !== 'my'`.

### Rationale
Single component, minimal conditional logic change using existing `orgView` prop. No new props, no new components needed.

### Alternatives Considered
- Separate component for My Org Chart: overengineered, shares 95% of the same form
- New `requireTitle` prop: clean but unnecessary abstraction for a single use case
