# Implementation Plan: Activity Drawer UI Polish (SAL-232)

**Branch**: `001-activity-drawer-ui` | **Date**: 2026-05-01 | **Spec**: [spec.md](./spec.md)
**Input**: Revised feature specification — drawer deferred; 4 UI polish changes scoped.

> **REVISION NOTE**: Original plan (2026-04-29) designed a full activity drawer with API fetches and IndexedDB caching. That work is deferred. This plan covers only the 4 in-scope changes: icon updates, display-only badges, owner pill removal, counter lookup fix, and "No name" fallback.

---

## Summary

Four targeted UI polish changes to `DealView.tsx` affecting three contact card sections (People You Know, ELT `peopleYouShouldKnow`, Suggested People `suggestedPeopleFromOrg`):

1. **Icon refresh** — Replace generic mail icons with distinct Send/Inbox icons in People You Know (US-1)
2. **Display-only badges** — Remove all `onClick` handlers from activity counter badges in all three sections (US-2)
3. **Owner pill removal** — Remove the role/owner pill badge from People You Know contact rows (US-5)
4. **Counter lookup fix** — Fix missing counters in People You Know via ID-first + email-fallback lookup; ELT/Suggested use ID-only (US-6)
5. **"No name" fallback** — Show "No name" in muted grey when contact name is null/undefined/"" in all three sections (US-7)

All changes are in a single file (`DealView.tsx`) with no new components, no API calls, and no IndexedDB changes.

---

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, Lucide React (already installed), Tailwind CSS 3, shadcn/ui
**Storage**: N/A — no data layer changes; `contactActivities` map already loaded in DealView state
**Testing**: Manual visual verification (no automated test suite for this feature)
**Target Platform**: Web browser (React SPA)
**Project Type**: Web application — React frontend
**Performance Goals**: N/A — purely display changes, no new renders or fetches
**Constraints**: Must not modify "Deal Activities" card; must not introduce new API calls or context providers
**Scale/Scope**: Affects DealView.tsx only — 3 card sections, ~50 lines of JSX changed

---

## Constitution Check

No project-specific constitution has been ratified (constitution.md is a blank template). No gates to evaluate.

**CLAUDE.md alignment check** (from project rules):
- ✅ Use `cn()` for conditional classNames — applied where needed
- ✅ No axios — no API changes
- ✅ No new Context providers — pure JSX changes
- ✅ Shadcn/ui + Lucide React only — no new libraries
- ✅ Co-locate: all changes in existing `DealView.tsx` — no new files

---

## Project Structure

### Documentation (this feature)

```text
specs/001-activity-drawer-ui/
├── plan.md        ← This file
├── research.md    ← Updated Phase 0 (icon decisions, lookup strategy)
├── data-model.md  ← Updated Phase 1 (lookup patterns, no new types)
├── spec.md        ← Revised spec (2026-05-01)
├── tasks.md       ← Phase 2 output (/speckit.tasks — not yet regenerated)
└── checklists/
    └── requirements.md
```

### Source Code (affected files only)

```text
src/
└── components/
    └── deal/
        └── DealView.tsx      ← Single file for all 5 changes
```

**No new files.** No changes to:
- `src/types/index.ts` (no new types needed)
- `src/utils/indexedDB.ts` (no caching)
- Any hook files
- Any other component

---

## Complexity Tracking

No constitution violations. No complexity justification required.

---

## Phase 0: Research Findings

See [research.md](./research.md) for full decisions.

**Summary of key decisions:**

| Decision | Outcome |
|----------|---------|
| Icon for email-sent | Lucide `Send` (blue) |
| Icon for email-received | Lucide `Inbox` (amber) |
| Drawer/modal on badge click | Removed — no onClick |
| Owner pill source field | `person.role` / `person.persona` — JSX element to be removed |
| Counter lookup strategy (People You Know) | `contactActivities[person.id] ?? contactActivities[person.email]` |
| Counter lookup strategy (ELT/Suggested) | `contactActivities[person.id]` only |
| "No name" trigger condition | `!name \|\| name.trim() === ""` → render `"No name"` with `text-muted-foreground` |
| New components | None |
| New API calls | None |

---

## Phase 1: Design

See [data-model.md](./data-model.md) for full data model.

### Change Map — DealView.tsx

| Change | Location in DealView | Lines (approx) |
|--------|----------------------|----------------|
| US-1: Send icon (email-sent) | People You Know stat row | ~1025 |
| US-1: Inbox icon (email-received) | People You Know stat row | ~1028 |
| US-2: Remove onClick (People You Know) | Activity badge divs | ~1020–1050 |
| US-2: Remove onClick (ELT) | ELT badge divs | ~1100–1130 |
| US-2: Remove onClick (Suggested) | Suggested People badge divs | ~1160–1190 |
| US-5: Owner pill removal | People You Know contact row header | ~980–990 |
| US-6: Counter lookup fix | People You Know stats lookup | ~1010–1015 |
| US-7: No name — People You Know | Contact name field | ~975 |
| US-7: No name — ELT | Contact name field | ~1085 |
| US-7: No name — Suggested | Contact name field | ~1145 |

### Implementation Pattern — "No name" fallback

```tsx
// Pattern to apply in all three card sections
<h3 className={cn(
  "text-xs font-medium break-words",
  person.name?.trim() ? "text-teams-foreground" : "text-muted-foreground"
)}>
  {person.name?.trim() || "No name"}
</h3>
```

### Implementation Pattern — Counter lookup fix (People You Know only)

```tsx
// People You Know — ID first, email fallback
const stats = contactActivities[person.id] ?? contactActivities[person.email] ?? null;
const hasStats = stats !== null && stats !== undefined;

// ELT / Suggested — ID only
const stats = contactActivities[person.id] ?? null;
const hasStats = stats !== null && stats !== undefined;
```

### Implementation Pattern — Display-only badges

```tsx
// Remove onClick handler, remove cursor-pointer class
// Before:
<div className="flex items-center gap-1 cursor-pointer" onClick={() => openDrawer(...)}>

// After:
<div className="flex items-center gap-1">
```

### Implementation Pattern — Icon swap (US-1)

```tsx
// Before: two Mail icons in different colors
<Mail className="w-3 h-3 text-blue-500" />   // email sent
<Mail className="w-3 h-3 text-amber-500" />  // email received

// After:
<Send className="w-3 h-3 text-blue-500" />   // email sent
<Inbox className="w-3 h-3 text-amber-500" /> // email received
// Add Send, Inbox to Lucide imports in DealView.tsx
```
