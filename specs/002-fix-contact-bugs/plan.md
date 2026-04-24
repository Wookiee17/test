# Implementation Plan: Contact Page Bug Fixes

**Branch**: `002-fix-contact-bugs` | **Date**: 2026-04-15 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/002-fix-contact-bugs/spec.md`

## Summary

Fix 4 frontend bugs in the contact detail page and prompts preview dialog. All fixes are isolated to 3 existing files (`Dashboard.tsx`, `ContactInfoCard.tsx`, `PreviewModal.tsx`) with no API changes, no new components, and no new dependencies.

| # | Bug | Root Cause | File |
|---|-----|-----------|------|
| 1 | LinkedIn missing toast | No toast fires when LinkedIn URL is empty and timeline has data | `Dashboard.tsx` |
| 2 | Enrichment data not rendering | G010 error clears state, hiding partial contact data already available | `Dashboard.tsx` + `ContactInfoCard.tsx` |
| 3 | Email missing on first load | Navigation state email not seeded into display state before async API resolves | `Dashboard.tsx` |
| 4 | Prompt encoding symbols | Mojibake literal `â€"` in JSX source file | `PreviewModal.tsx` |

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: shadcn/ui toast (`useToast`), React Router v6 (`useLocation`), TanStack Query v5, native `fetch`
**Storage**: `localStorage` (authToken, contactLinkedinOverride)
**Testing**: Manual QA (Playwright E2E for regression)
**Target Platform**: Web browser (Vite 5 + SWC dev server, port 3000)
**Project Type**: React SPA (web application)
**Performance Goals**: No regression — fixes must not add render cycles or extra API calls
**Constraints**: No new dependencies, no API changes, no new components
**Scale/Scope**: 4 isolated bug fixes across 3 files

## Constitution Check

Constitution is a template (not yet filled in for this project). No gates to validate. Proceeding per CLAUDE.md standards:
- ✅ Native `fetch` (no axios)
- ✅ `cn()` for classNames
- ✅ shadcn/ui toast system
- ✅ No new Context providers
- ✅ No hardcoded API URLs

## Project Structure

### Documentation (this feature)

```text
specs/002-fix-contact-bugs/
├── plan.md              ← This file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
├── quickstart.md        ← Phase 1 output
├── checklists/
│   └── requirements.md
└── tasks.md             ← Phase 2 output (via /speckit.tasks)
```

### Source Code (files touched)

```text
src/
├── pages/
│   └── Dashboard.tsx              ← Bugs 1, 2, 3 (primary fix file)
├── components/
│   ├── contact/
│   │   └── cards/
│   │       └── ContactInfoCard.tsx  ← Bug 2 (investigate rendering condition)
│   └── prompts/
│       └── PreviewModal.tsx         ← Bug 4 (encoding fix)
```

**Structure Decision**: Pure frontend bug fix. No new directories, no new files.

---

## Phase 0: Research — Complete ✅

See [research.md](research.md) for full findings. Summary:

| Bug | Root Cause | Fix Location |
|-----|-----------|-------------|
| 1 | No toast for empty `linkedinUrl` when timeline has events | `Dashboard.tsx` — after enrichment API resolves |
| 2 | G010 error handling clears/hides partial contact data | `Dashboard.tsx` G010 handler + `ContactInfoCard.tsx` display condition |
| 3 | `minimalContact.email` from `location.state` not seeded into display state before async | `Dashboard.tsx` — lines 1273-1296 |
| 4 | Mojibake `â€"` in JSX literal at `PreviewModal.tsx:632` | `PreviewModal.tsx` — replace corrupted chars |

---

## Phase 1: Design — Complete ✅

### Bug 1 — LinkedIn Toast Design

**Trigger condition**: `linkedinUrl === ""` AND timeline events > 0, checked AFTER the enrichment API call (`74683A13`) resolves (not on mount).

**Toast spec**:
```typescript
toast({
  variant: "destructive",
  title: "No LinkedIn URL found",
  description: "Unable to enrich this contact",
});
```

**Guard**: Must not fire if:
- Contact has a LinkedIn URL (any of the 3 field names or localStorage override)
- Timeline has zero events
- The G009 toast already fired (invalid URL — different condition)

---

### Bug 2 — Enrichment Data Rendering Design

**Investigation steps** (required before coding):
1. Trace what `ContactInfoCard` reads for `data` prop — is it `contactApiResponse` or a separate state?
2. When G010 fires at `Dashboard.tsx:3818`, does it call `setContactApiResponse(null)` or clear related state?
3. Does `setShowOnlyPersonalIntelligence(true)` at line 3819 hide the Contact Information card entirely?

**Fix direction**: When G010 fires for a contact with no LinkedIn URL, preserve any partial data already in state (email from navigation, name from navigation state). Do not clear the contact info section.

---

### Bug 3 — Email First Load Design

**Fix**: In `Dashboard.tsx` lines 1273-1296, immediately after reading `fallbackEmail` from `location.state`, seed the contact display state:

```typescript
// BEFORE calling fetchContactData, seed email into display state
if (fallbackEmail) {
  // Determine which state variable ContactInfoCard reads `data.email` from
  // Set a partial initial value with at minimum the email address
}
fetchContactData(minimalContact, false); // continues async as before
```

**Both sources handled**: If the API call later returns a different email, the API response takes precedence (React state update triggers re-render with full data).

---

### Bug 4 — Encoding Fix Design

**Find in `PreviewModal.tsx`**: All instances of mojibake character sequences.

**Replace**:
- `â€"` → `{"\u2014"}` (em dash) in JSX, or `—` if file encoding is guaranteed UTF-8
- Audit entire file for similar corrupted byte sequences (Ã©, â€˜, â€™, etc.)

**No logic changes** — only character replacement in string literals.

---

## Phase 2: Roadmap

### Phase A — Bug 4 (Quickest win, fully isolated)
Fix the encoding issue in `PreviewModal.tsx`. No logic, no state, pure text replacement. Verify in browser.

### Phase B — Bug 1 (New toast logic)
Add the LinkedIn-missing toast in `Dashboard.tsx` after enrichment resolves. Add timeline data gate check.

### Phase C — Bug 3 (Email seeding)
Fix navigation state email seeding in `Dashboard.tsx`. Requires understanding which state variable ContactInfoCard's `data.email` reads from.

### Phase D — Bug 2 (Enrichment rendering, requires investigation)
Investigate the G010 handler and `setShowOnlyPersonalIntelligence` flow. Fix the condition that hides partial data. This phase may require changes to `ContactInfoCard.tsx` in addition to `Dashboard.tsx`.

### Phase E — QA & Verification
Manually test all 4 bugs using the scenarios in `quickstart.md`. Confirm no regressions on existing toast behavior (G009, G010 for other cases).
