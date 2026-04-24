# Quickstart: Contact Page Bug Fixes

**Branch**: `002-fix-contact-bugs` | **Date**: 2026-04-15

---

## Overview

4 isolated frontend bug fixes across 3 files. No new components, no API changes, no new dependencies.

| Bug | File | Type of Fix |
|-----|------|-------------|
| Bug 1 — LinkedIn toast | `src/pages/Dashboard.tsx` | Add toast condition after enrichment API resolves |
| Bug 2 — Enrichment data not rendering | `src/pages/Dashboard.tsx` + `src/components/contact/cards/ContactInfoCard.tsx` | Fix rendering condition blocking enrichment display |
| Bug 3 — Email missing on first load | `src/pages/Dashboard.tsx` | Seed display state from navigation state before async API resolves |
| Bug 4 — Prompt encoding | `src/components/prompts/PreviewModal.tsx` | Replace corrupted literal `â€"` with `—` |

---

## Bug 1: LinkedIn Toast — Implementation Guide

**File**: `src/pages/Dashboard.tsx`

**Where to add**: In `fetchContactData()` after the `74683A13` enrichment API call resolves.

**Logic**:
```typescript
// After enrichment API resolves (success or G010):
const linkedinUrl = (contactData.linkedin || contactData.linkedin_url || contactData.linkedinUrl || linkedinOverride || "").trim();
const timelineHasData = /* check if ADF2E767 returned at least 1 event */;

if (!linkedinUrl && timelineHasData) {
  toast({
    variant: "destructive",
    title: "No LinkedIn URL found",
    description: "Unable to enrich this contact",
  });
}
```

**Test scenarios**:
1. Contact with timeline events, no LinkedIn URL → toast appears
2. Contact with timeline events, has LinkedIn URL → no toast
3. Contact with no timeline events, no LinkedIn URL → no toast
4. Same contact navigated to twice in same session → toast appears each time (no deduplication needed)

---

## Bug 2: Enrichment Data Rendering — Implementation Guide

**Context**: `ADF2E767` is the meetings/timeline API. The enrichment data (name, company, role) comes from `74683A13`. The "No Data Found" toast is the G010 error from `74683A13`.

**Investigation checklist** (verify before coding):
- [ ] Does `ContactInfoCard.tsx` hide enrichment fields when `linkedinUrl` is empty?
  - Line 87-102: The LinkedIn warning only shows in edit mode (`isEditable`). The fields themselves may not be conditionally hidden.
- [ ] Does `Dashboard.tsx` set `contactApiResponse` to null/empty when G010 fires?
  - If yes, the card has nothing to render — fix: keep whatever partial data was returned
- [ ] Is `setShowOnlyPersonalIntelligence(true)` (line 3819 for G010) hiding the Contact Info section?
  - If yes: when G010 fires for no-LinkedIn contacts, investigate whether it should still show basic contact data

**Fix direction**: Ensure that when the G010 enrichment error fires, any partial contact data that was already in state (email, name from navigation state) remains visible in the card rather than being cleared.

---

## Bug 3: Email on First Load — Implementation Guide

**File**: `src/pages/Dashboard.tsx`

**Where**: Around lines 1273-1296, in the `location.state` fallback handler.

**Current**:
```typescript
const minimalContact = { ..., email: fallbackEmail || '', ... };
setSelectedContactId(id!);
setSelectedSecondaryItem(id!);
fetchContactData(minimalContact, false); // async - email won't show until this resolves
```

**Fix**: Before calling `fetchContactData`, seed the contact display state with the fallback email so it's immediately available:
```typescript
// Immediately seed UI with navigation state data
if (fallbackEmail) {
  // Update whatever state ContactInfoCard reads `data.email` from
  // so it renders before fetchContactData resolves
}
fetchContactData(minimalContact, false);
```

**Key question to verify**: What state variable does `ContactInfoCard` read `data.email` from? Is it `contactApiResponse`? If so, set a partial `contactApiResponse` with the fallback email before the async call starts.

**Test scenario**:
1. From homepage, click any contact with a known email
2. Contact detail loads → email visible immediately in Contact Information card
3. Navigate back to homepage → click same contact → email visible again (not just second time)

---

## Bug 4: Prompt Encoding — Implementation Guide

**File**: `src/components/prompts/PreviewModal.tsx`

**Fix**: Search for `â€"` (and similar mojibake patterns) in the file and replace with proper Unicode characters.

Common corrupted patterns to find and fix:
| Corrupted | Correct | Character |
|-----------|---------|-----------|
| `â€"` | `—` | Em dash |
| `â€˜` | `'` | Left single quote |
| `â€™` | `'` | Right single quote |
| `â€œ` | `"` | Left double quote |
| `â€` | `"` | Right double quote |
| `Ã©` | `é` | é (e with accent) |

**In JSX**, prefer using the HTML entity or Unicode escape:
```tsx
// Option 1: Unicode escape (safest)
{r.name} {"\u2014"} {r.model}

// Option 2: Direct Unicode (works if file is saved as UTF-8)
{r.name} — {r.model}
```

**Verify**: After fix, run the Prompt Preview with a prompt that returns text containing em dashes or curly quotes. Confirm they render correctly.

---

## Dev Commands

```bash
npm run dev          # Start dev server on port 3000
npx tsc --noEmit     # Type check (no output files)
npm run lint         # ESLint
```

## Files to Touch

```
src/pages/Dashboard.tsx                              # Bugs 1, 2, 3
src/components/contact/cards/ContactInfoCard.tsx     # Bug 2 (investigate)
src/components/prompts/PreviewModal.tsx              # Bug 4
```

No new files. No new dependencies. No API changes.
