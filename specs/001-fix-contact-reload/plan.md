# Implementation Plan: Fix Contact Page Reload State Loss

**Branch**: `001-fix-contact-reload` | **Date**: 2026-03-31 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-fix-contact-reload/spec.md`

---

## Summary

Three distinct bugs share this branch. On hard reload (or direct URL navigation to `/c/:contactId/:tabPath`):
1. The selected tab renders all cards instead of the tab-specific card set
2. The contact name is blank in the tab chip and header
3. No centered "not found" state exists for invalid contact/company/meeting IDs

Root causes and fixes are fully researched. All changes are surgical edits to existing components — no new files, no new abstractions.

---

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React Router v6 (`useParams`, `useLocation`), IndexedDB custom wrapper (`src/utils/indexedDB.ts`)
**Storage**: IndexedDB (contact cache), localStorage (tab config from `askViviCards`)
**Testing**: Manual browser testing + Playwright E2E
**Target Platform**: Web (Chrome, primary)
**Project Type**: Web application (React SPA)
**Performance Goals**: Contact name + tab skeleton visible within same latency as normal navigation (~no regression)
**Constraints**: Changes must not break list-click navigation (FR-008)
**Scale/Scope**: 5 files, ~20 lines changed total

---

## Constitution Check

Constitution file contains only template placeholders — no project-specific principles defined. No gate violations.

---

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-contact-reload/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
└── tasks.md             ← Phase 2 output (/speckit.tasks)
```

### Source Code (files modified)

```text
src/
├── pages/
│   └── Dashboard.tsx                           ← Bug 2: selectedContact name on URL nav
└── components/
    ├── contact/
    │   └── ContactTabularView.tsx              ← Bug 1: activeTab/isFirstLoad reset
    │                                           ← Bug 3: Contact not found state
    ├── company/
    │   └── CompanyTabularView.tsx              ← Bug 3: Company not found state
    └── meetings/
        └── MeetingDetail.tsx                   ← Bug 3: Meeting not found state
```

**Structure Decision**: Single project web app. All changes are edits to existing component files.

---

## Phase 0: Research Findings

Full details in [research.md](research.md). Key findings:

| # | Finding | Location |
|---|---------|----------|
| 1 | `selectedContactId` change effect resets `activeTab=""` and `isFirstLoad=true`, overwriting URL-based init | `ContactTabularView.tsx:235-242` |
| 2 | `getActiveTabCards()` checks `isFirstLoad` before the tab switch, so all cards always show on first render after contact change | `ContactTabularView.tsx:2110-2142` |
| 3 | `selectedContact` (name string) starts as `null`; minimal Contact fallback has empty `displayName` until `contacts` array is populated | `Dashboard.tsx:343, 9624` |
| 4 | DealView already has a not-found pattern; Company and Meeting do not | `DealView.tsx:548-558` |

---

## Phase 1: Design

### Fix 1 — Tab Content (ContactTabularView.tsx:235-242)

**Change**: In the `selectedContactId` reset effect, restore `activeTab` from URL and tie `isFirstLoad` to whether a URL tab is present.

```tsx
// BEFORE
useEffect(() => {
  setApisHaveFailed(false);
  setWaitForEnrichmentApi(false);
  setIsEnrichmentLoading(false);
  setIsContactLongLoading(false);
  setActiveTab("");
  setIsFirstLoad(true);
}, [selectedContactId]);

// AFTER
useEffect(() => {
  setApisHaveFailed(false);
  setWaitForEnrichmentApi(false);
  setIsEnrichmentLoading(false);
  setIsContactLongLoading(false);
  const urlTab = getTabFromUrl();
  setActiveTab(urlTab || "");
  setIsFirstLoad(!urlTab);
}, [selectedContactId, getTabFromUrl]);
```

**Why this works**: `getTabFromUrl()` reads `tabPath` from `useParams()` and `location.pathname`. On reload, these are populated immediately from the URL before any async calls. So after the reset, `activeTab` is restored to the correct tab and `isFirstLoad` is `false`, causing `getActiveTabCards()` to route via the switch statement.

**Non-regression**: When navigating list → contact (no tab in URL), `getTabFromUrl()` returns `null`, so `activeTab = ""` and `isFirstLoad = true` — identical to current behaviour.

---

### Fix 2 — Contact Name (Dashboard.tsx, routing effect ~line 1077)

**Change**: After `setSelectedContactId(id)` at line 1077, immediately look up the contact in the current `contacts` array and call `setSelectedContact` if found.

```tsx
// After line 1077: setSelectedContactId(id);
const existingContact = contacts.find((c) => c.id === id);
if (existingContact) {
  setSelectedContact(existingContact.displayName || `${existingContact.firstName} ${existingContact.lastName}`.trim());
}
```

**Why this works**: When the user navigates via list click, `contacts` is already populated and this code fires immediately. On hard reload, `contacts` is empty so `existingContact` is undefined and nothing changes — the name resolves after `fetchContacts()` completes and the component re-renders with `contacts.find()` returning the real Contact object.

**Verify also**: Ensure `setSelectedContact` is called in the post-`fetchContacts` path (after line 1093 resolves). If it already is, no change needed there.

---

### Fix 3 — "Not Found" Centered State

**Pattern** (derived from `DealView.tsx:548-558`):
```tsx
if (!record && !loading) {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="text-center">
        <p className="text-sm font-medium text-muted-foreground">[RecordType] not found</p>
      </div>
    </div>
  );
}
```

**Per-file trigger conditions**:

| File | Guard condition | Label |
|------|----------------|-------|
| `ContactTabularView.tsx` | After loading settles: contact resolves to nothing | `Contact not found` |
| `CompanyTabularView.tsx` | `selectedCompanyId` present but company not found post-fetch | `Company not found` |
| `MeetingDetail.tsx` | `!meeting && !loading` after fetch | `Meeting not found` |

Note: Place the guard **after** the loading state check (skeleton display) so it only fires once loading has fully resolved — no false positives during the loading window.

---

## Contracts

This is a pure frontend bug fix with no API surface changes. No contract files needed.

---

## Quickstart

```bash
# 1. Ensure you are on the correct branch
git checkout 001-fix-contact-reload

# 2. Start dev server
npm run dev

# 3. Manual test — Bug 1 (tab content)
# Navigate to a contact, select "Prospecting Intelligence" tab
# Note the URL: /c/:contactId/prospecting-intelligence
# Press F5 → verify only Prospecting Intelligence cards show

# 4. Manual test — Bug 2 (contact name)
# Press F5 on any contact URL with a tab segment
# Verify contact name appears in the header/tab chip after data loads

# 5. Manual test — Bug 3 (not found)
# Manually edit the URL to use a fake contactId
# Verify "Contact not found" message appears centered

# 6. Regression test — list click navigation
# Click a contact from the list → verify behaviour unchanged
# Switch tabs → verify only that tab's cards show
```
