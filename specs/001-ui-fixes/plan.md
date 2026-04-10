# Implementation Plan: UI Fixes – Release Notes Version, Team Pills Layout, LinkedIn Window

**Branch**: `001-ui-fixes` | **Date**: 2026-04-07 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-ui-fixes/spec.md`

## Summary

Three focused UI fixes: (1) hide the version badge from the release notes modal header, (2) move team/owner pills below the subtitle in Contact, Deal, and Account list items, and (3) change LinkedIn icon clicks to open a new browser window (not tab) with popup-blocked fallback notification.

All changes are purely frontend, touch no APIs, and affect 4 source files total.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, Tailwind CSS 3, shadcn/ui (Radix), Lucide React
**Storage**: N/A (no data changes)
**Testing**: Manual browser testing (Chrome, Firefox, Edge)
**Target Platform**: Web browser (desktop)
**Project Type**: React web application
**Performance Goals**: No performance impact — cosmetic and behavioral changes only
**Constraints**: No new dependencies; no API changes; no breaking changes to existing layout
**Scale/Scope**: 4 files modified; ~20 lines of code changed total

## Constitution Check

Constitution file is a blank template — no project-specific gates defined. Applying CLAUDE.md standards:

- ✅ No axios — native fetch only (not applicable here, no API calls)
- ✅ No new Context providers
- ✅ No hardcoded API URLs
- ✅ Uses existing shadcn/ui components (Badge)
- ✅ Uses `cn()` for classNames
- ✅ No new files needed — all changes are in-place edits

**Gate status: PASS**

## Project Structure

### Documentation (this feature)

```text
specs/001-ui-fixes/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (files to modify)

```text
src/
├── components/
│   ├── releaseNotes/
│   │   └── WhatsNewCard.tsx          # Fix 1: hide version badge
│   ├── contact/
│   │   └── ContactListSimple.tsx     # Fix 2: pills below subtitle + Fix 3: LinkedIn window
│   ├── deal/
│   │   └── DealList.tsx              # Fix 2: pills below subtitle
│   └── company/
│       └── CompanyListSimple.tsx     # Fix 2: pills below subtitle
```

**Structure Decision**: Single project, frontend-only. All changes confined to existing feature component files. No new files required.

## Phase 0: Research

See [research.md](./research.md) for full findings.

**Key decisions:**
- Version badge: conditionally rendered `<span>` — hidden by removing/conditionally suppressing the render
- Pills layout: currently in a `flex items-center gap-2` row — move Badge outside this row into a new `flex` row below
- LinkedIn window: `window.open(url, '_blank', 'noopener,noreferrer')` → replace with named window + explicit size features; detect null return for popup-blocked state

## Phase 1: Design

See [data-model.md](./data-model.md) and [quickstart.md](./quickstart.md).

### Fix 1 — Release Notes Version Badge

**File**: `src/components/releaseNotes/WhatsNewCard.tsx`

**Current code:**
```jsx
{note.version && (
  <span className="shrink-0 text-xs text-muted-foreground">
    {note.version}
  </span>
)}
```

**Change**: Remove or comment out this conditional render block. The version data still exists in the model — only the display is suppressed.

---

### Fix 2 — Team Pills Below Subtitle

**Pattern** (same across all 3 list components):

Current structure (pills inline with name):
```jsx
<div className="flex items-center gap-2 flex-1 min-w-0">
  <h3>Name</h3>
  {isTeamManager && ownerName && (
    <Badge>ownerName</Badge>
  )}
</div>
```

Target structure (pills below subtitle):
```jsx
<div className="flex flex-col min-w-0">
  <div className="flex items-center gap-2 flex-1 min-w-0">
    <h3>Name</h3>
    {/* LinkedIn icon stays here in ContactListSimple */}
  </div>
  <p className="text-xs text-muted-foreground truncate">Subtitle/Role</p>
  {isTeamManager && ownerName && (
    <div className="mt-0.5">
      <Badge>ownerName</Badge>
    </div>
  )}
</div>
```

**Files**:
- `src/components/contact/ContactListSimple.tsx` — Badge moves below subtitle (job title/role)
- `src/components/deal/DealList.tsx` — Badge moves below deal subtitle
- `src/components/company/CompanyListSimple.tsx` — Badge moves below company subtitle

---

### Fix 3 — LinkedIn Opens New Window

**Helper function** (inline in each component or extracted):
```typescript
const openLinkedInWindow = (url: string) => {
  const linkedinUrl = url.startsWith('http') ? url : `https://linkedin.com/in/${url}`;
  const newWindow = window.open(
    linkedinUrl,
    'linkedin_window',
    'noopener,noreferrer,width=1024,height=768'
  );
  if (!newWindow) {
    // Popup was blocked — notify user
    // Use existing toast system
    toast({ title: "Popup blocked", description: "Please allow popups for this site to open LinkedIn profiles." });
  }
};
```

**Files to update**: `src/components/contact/ContactListSimple.tsx` (primary location with inline LinkedIn button). Other locations (`ContactBasicInfoCard.tsx`, `ContactDMsCard.tsx`) are out of scope per FR-010 scoping — list views only.

> **Note**: `ContactBasicInfoCard.tsx` and `ContactDMsCard.tsx` are detail panel components, not list views. Per FR-010, only list view components are in scope for this feature. LinkedIn behavior in detail panels can be addressed in a follow-up.
