# Research: Fix Contact Page Bugs

**Branch**: `001-fix-contact-bugs` | **Date**: 2026-03-12

## Bug #2263 — Contact Cards Showing Raw JSON Errors

### Root Cause

**File**: `src/components/contact/cards/ContactIcebreakersCard.tsx`

The Icebreakers card uses `useContactCardData` hook to fetch conversation starters from the GoLang API endpoint `773F2795`. When the API returns a non-200 response (e.g., 404), the fetch handler at lines 30-32 reads the entire response body as text and throws it as an error:

```typescript
if (!resp.ok) {
  const text = await resp.text();
  throw new Error(text || `Request failed: ${resp.status}`);
}
```

The API returns JSON error bodies like `{"success":false,"status_code":404,"error_code":"G0..."}`. This raw JSON string becomes the `errorCS` value.

At lines 91-93, the error is rendered directly into the DOM:

```tsx
{errorCS && (
  <div className="text-xs text-red-500 mb-3">{errorCS}</div>
)}
```

### Decision

Parse or replace the raw error message with a user-friendly string before rendering. The `useContactCardData` hook (at `src/components/contact/hooks/useContactCardData.ts`, line 147-148) already normalizes errors to strings — but it preserves the full message text from the thrown Error, which contains the raw JSON.

**Fix approach**: In the Icebreakers card's `fetchFn`, replace the raw text error with a clean message. Also add a guard in the error rendering to never display JSON-like strings.

### Alternatives Considered

1. **Fix in useContactCardData hook globally** — Too broad; some callers may want the raw error for debugging
2. **Fix only in the card's render** — Fragile; error could still leak through other paths
3. **Fix in both fetchFn and render (chosen)** — Defense in depth; clean error in fetch, guard in render

---

## Bug #2262 — Tabs Unclickable During Loading

### Root Cause

**File**: `src/components/contact/ContactTabularView.tsx`

There are **two tab rendering sections** with different disabled logic:

1. **Skeleton state tabs** (line 2355-2362): Disabled when `(loading || externalLoading || isSubmittingEdit) && !hasContactData`
   - This correctly allows tabs when contact data exists

2. **Normal state tabs** (line 2512-2514): Disabled when `loading || externalLoading || isSubmittingEdit || isEnrichmentLoading || waitForEnrichmentApi`
   - This disables tabs whenever ANY enrichment API is loading, even after contact data arrives

**The problem**: After basic contact data arrives (`hasContactData = true`), enrichment APIs (personality insights, behavioral data) may still be loading. The normal state tab rendering disables tabs unconditionally during enrichment loading, preventing users from switching tabs.

### Decision

Apply the same `&& !hasContactData` guard to the normal state tab disabled logic. Tabs should only be disabled before any contact data arrives. Once basic contact data is available, tabs must remain clickable — each tab's content area handles its own loading/skeleton states independently.

**Fix approach**: Change line 2512-2514 to match the skeleton state pattern: `(loading || externalLoading || isSubmittingEdit) && !hasContactData`. Remove `isEnrichmentLoading` and `waitForEnrichmentApi` from the tab disabled condition.

### Skeleton Coverage

Existing skeleton components per tab (from `ContactCardSkeleton.tsx`):
- **Personal Intelligence**: `PersonalIntelligenceSkeletons` (already used at line 2121)
- **Behavioral Intelligence**: `BehavioralIntelligenceSkeletons` (already used at line 2123)
- **Prospecting Intelligence**: `ProspectingIntelligenceSkeletons` (imported but tab handles own skeletons via card-level loading)
- **Ask Vivi**: Has its own loading state (line 2119)

All tabs already have skeleton support — the fix only requires enabling tab clicking.

### Alternatives Considered

1. **Remove disabled prop entirely** — Risky; tabs should still be disabled during initial load (no contact data at all)
2. **Guard with `!hasContactData` (chosen)** — Matches existing skeleton tab pattern; allows switching once basic data arrives

---

## Bug #2260 — Enter Key Removes File Instead of Sending in Ask Vivi

### Root Cause

**File**: `src/components/askVivi/AskViviContact.tsx`

The textarea `onKeyDown` handler (lines 1105-1111):

```typescript
onKeyDown={(e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    if (question.trim() && !isLoading) {
      handleSubmit(e);
    }
  }
}}
```

The `handleSubmit` function (line 351-388) clears attached files at line 388: `setAttachedFiles([])`.

**Key issue**: The `handleSubmit` function at line 353 has a guard: `if (!question.trim() || isLoading) return;` — if the user hasn't typed text or is somehow in a loading state, the function returns early. But even when it proceeds, `attachedFiles` are cleared (line 388) but **never actually included in the API call**. The files are stored in state but the submit logic doesn't send them.

Additionally, the form structure has attached file chips rendered before the textarea. Each chip has a remove button. If there's any focus/keyboard interaction issue where Enter activates the remove button instead of submitting, the file would be removed.

### Decision

Two fixes needed:
1. **Ensure Enter key always triggers handleSubmit when text exists** — The current logic looks correct for this, but need to verify no event propagation issues with file chips
2. **Include attachedFiles in the API call** — The `handleSubmit` function must pass files to the API, not just clear them
3. **Guard file clearing** — Only clear files after successful submission, not at the start

### Alternatives Considered

1. **Only fix the Enter key handler** — Incomplete; files still wouldn't be sent
2. **Fix both Enter key and file sending (chosen)** — Addresses the complete workflow

---

## Cross-Cutting Concerns

### Existing Patterns to Follow

- **Error handling in cards**: `useContactCardData` hook provides `{ data, isLoading, error }` — cards should handle all three states
- **Skeleton components**: Already co-located in `src/components/contact/skeletons/ContactCardSkeleton.tsx` with per-tab groupings
- **Tab state management**: `activeTab` state in ContactTabularView controls which tab content renders; `handleTabChange` updates it
- **File attachments**: `attachedFiles` state array with `addFiles`, `removeAttachedFile` handlers

### Files to Modify

| File | Bug | Change |
|------|-----|--------|
| `src/components/contact/cards/ContactIcebreakersCard.tsx` | #2263 | Parse error messages; show friendly empty state |
| `src/components/contact/ContactTabularView.tsx` | #2262 | Fix tab disabled logic (line 2512-2514) |
| `src/components/askVivi/AskViviContact.tsx` | #2260 | Fix Enter key + file submission logic |
