# Implementation Plan: UI Bug Fixes Batch

**Branch**: `001-contacts-elt-style` | **Date**: 2026-03-27 | **Spec**: [spec.md](./spec.md)

---

## Summary

Four targeted UI bug fixes:
1. Move "Recent Organizational Changes" out of the hardcoded top position in company all-cards view
2. Keep contact tabs always enabled; show skeletons and global banner during background loading
3. Remove Join button from Ask Vivi Meetings card
4. Make Title field optional in My Org Chart Add Contact form only

---

## Technical Context

**Language/Version**: TypeScript 5, React 18
**Primary Dependencies**: React Hook Form (forms), Zod (validation), TanStack Query, Tailwind CSS, shadcn/ui
**Storage**: IndexedDB (custom wrapper) for contact card caching
**Testing**: Manual/visual verification
**Target Platform**: Web (Vite 5 SPA)
**Project Type**: Web application (frontend only for all 4 fixes)
**Performance Goals**: Tab switch < 100ms (no blocking)
**Constraints**: No new dependencies; no API changes; no new branches
**Scale/Scope**: 4 component-level changes across 4 files

---

## Constitution Check

No project constitution defined. Proceeding with CLAUDE.md conventions:
- ✅ Native `fetch` (no axios)
- ✅ Tailwind + shadcn/ui components
- ✅ No new Context providers
- ✅ Co-located changes within existing component files

---

## Project Structure

### Documentation (this feature)

```text
specs/015-ui-bug-fixes/
├── spec.md           ✅ done
├── research.md       ✅ done
├── plan.md           ✅ this file
├── checklists/
│   └── requirements.md  ✅ done
└── tasks.md          → next (/speckit.tasks)
```

### Source Files Changed

```text
src/
├── components/
│   ├── company/
│   │   ├── CompanyTabularView.tsx          # Bug 1: remove hardcoded top card block
│   │   └── orgChartComponents/
│   │       └── AddPersonModal.tsx          # Bug 4: conditional title validation
│   ├── askVivi/
│   │   └── home/
│   │       └── MeetingsPanel.tsx           # Bug 3: remove Join button block
│   └── contact/
│       └── ContactTabularView.tsx          # Bug 2: tab disable + skeleton state
```

---

## Phase 1: Design

### Bug 1 — Company Card Order

**Root Cause**: `getActiveTabCards()` has a special block for `activeTab === "all"` that renders `RecentOrgChangesCard` at the top before the Masonry grid. The card is passed `skipOrgChanges=true` in `getAllCards()` specifically to prevent double rendering — so it only appears via the hardcoded top block.

**Fix**:
1. Remove the hardcoded top-of-page `RecentOrgChangesCard` grid block in the `activeTab === "all"` section (~lines 2080–2096)
2. Change `getPersonnelCards(true)` → `getPersonnelCards(false)` in `getAllCards()` so the card renders in its natural position in the personnel group (after Corporate Intelligence + Financial Intelligence cards)

**Result**: Card appears naturally in the middle of the full card list — well past slot 5.

---

### Bug 2 — Contact Tab Switching

**Root Cause Analysis**:
- ✅ APIs are NOT re-called on tab switch (already correct)
- ✅ `isContactEnriched` banner is already global (correct)
- ❌ Tabs being disabled during enrichment loading (partially fixed in current branch)
- ❌ Skeletons not showing when tab switches during enrichment state (data present but enrichment pending)

**Current `shouldShowSkeletons` condition**:
```
(isNewContactLoading || loading || externalLoading) && !hasContactData
```
This only shows skeletons when there's NO contact data. When contact data is present but enrichment APIs are still running, no skeletons show on tab switch.

**Fix**:
1. **Tab disabled state** (`isTabDisabled`): Already fixed to `((loading || externalLoading) && !hasContactData) || isSubmittingEdit`
2. **Skeleton visibility**: Extend to also show tab-appropriate skeletons when `isEnrichmentLoading || waitForEnrichmentApi` is true AND contact data IS present
3. **`shouldShowSkeletons` update**: Add enrichment loading condition so skeletons show during enrichment phase too:
   ```
   shouldShowPersonalitySkeletons = isEnrichmentLoading || waitForEnrichmentApi || isWaitingForEnrichmentData
   ```
   This already exists at line 1682 — verify it feeds into each tab's card rendering correctly
4. **`handleTabChange` guard**: Already updated to only block on `!hasContactData || isSubmittingEdit`

**Verify**: When switching tabs during enrichment loading, each tab should show its respective skeleton (`PersonalIntelligenceSkeletons`, `BehavioralIntelligenceSkeletons`) while the global banner remains.

---

### Bug 3 — Remove Join Button (Ask Vivi Meetings)

**File**: `src/components/askVivi/home/MeetingsPanel.tsx`

**Change**: Delete the `{joinLink && (...)}` conditional block (lines ~42–53) from `MeetingCard` component.

**Cleanup**: Check if `joinLink` variable is used anywhere else in the file — if not, remove its declaration too.

**No impact on**: Main Meetings page, meeting detail views, or any other component.

---

### Bug 4 — Title Optional in My Org Chart

**File**: `src/components/company/orgChartComponents/AddPersonModal.tsx`

**Changes**:

1. **Validation** (~line 160): Wrap title check with `orgView !== 'my'`:
   ```typescript
   if (orgView !== 'my' && !formData.title.trim()) {
     newErrors.title = 'Job title is required';
   }
   ```

2. **Asterisk indicator** (~line 302): Conditionally render:
   ```tsx
   {orgView !== 'my' && <span className="text-destructive">*</span>}
   ```

3. **Error display** (~line 310): Already conditional on `errors.title` — no change needed since validation won't set the error when `orgView === 'my'`.

**Default/company org chart**: Validation remains mandatory — no change to that flow.

---

## Complexity Tracking

No violations. All 4 fixes are minimal, targeted, and contained within existing files.

| Fix | Lines Changed | Risk |
|-----|--------------|------|
| Bug 1 — Card order | ~10 lines removed + 1 arg change | Low |
| Bug 2 — Tab skeletons | ~5 lines modified | Medium |
| Bug 3 — Join button | ~12 lines removed | Low |
| Bug 4 — Title optional | ~3 lines modified | Low |
