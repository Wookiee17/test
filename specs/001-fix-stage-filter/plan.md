# Implementation Plan: Fix Contact By Stage Filter — Activity-Based Color Mapping

**Branch**: `001-fix-stage-filter` | **Date**: 2026-03-02 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-fix-stage-filter/spec.md`

## Summary

Replace the server-side stage filter (which incorrectly called `/DFE44EAD` based on `outreachCooldown`) with a client-side filter derived from `lastActivityTime.lastTime`. Green = < 3 days, Yellow = 3–14 days, Red = > 14 days or null. The contacts are already fetched with `lastActivityTime` included, so no API changes are needed. Two files change: Dashboard.tsx (filter logic) and ContactListSimple.tsx (color dot logic).

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: `date-fns` (already in project — `differenceInDays` already used in ContactListSimple.tsx)
**Storage**: N/A — client-side state only
**Testing**: `npx tsc --noEmit`, `npm run build`
**Target Platform**: Web browser
**Project Type**: web-app
**Performance Goals**: Filter must be instantaneous — no loading state, no network request
**Constraints**: Only 2 files changed; no new dependencies; `fetchContactsByStage` remains in code but is no longer called from stage filter path
**Scale/Scope**: Affects contacts list rendering across two components

## Constitution Check

| Gate | Status | Notes |
|------|--------|-------|
| No axios / native fetch only | PASS | No new API calls |
| No new Context providers | PASS | Uses existing state |
| No hardcoded API URLs | PASS | No URL changes |
| Use date-fns utilities | PASS | `differenceInDays` already imported |
| Minimum necessary changes | PASS | 2 files, targeted edits only |
| No new dependencies | PASS | `date-fns` already present |

No violations. No complexity justification needed.

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-stage-filter/
├── plan.md       # This file
├── research.md   # Phase 0 — root cause and architecture decisions
├── spec.md       # Feature specification
└── tasks.md      # Phase 2 output (/speckit.tasks)
```

### Source Code (affected files only)

```text
src/pages/Dashboard.tsx
  - Add getContactActivityStage(contact) helper function
  - Add stageFilteredContacts derived value
  - handleContactStageFilterChange: remove fetchContactsByStage call
  - refreshContacts callback: remove fetchContactsByStage branch
  - Load-more handler (~line 7148): remove fetchContactsByStage branch
  - ContactListSimple contacts prop: pass stageFilteredContacts

src/components/contact/ContactListSimple.tsx
  - getStageIndicator(): use lastActivityTime.lastTime instead of outreachCooldown
  - getInteractionRecencyColor(): update yellow threshold from 7 → 14 days
```

## Phase 0: Research

**Status**: Complete. See [research.md](research.md).

**Key findings**:
- Root cause: `handleContactStageFilterChange` called `fetchContactsByStage` → API `/DFE44EAD?stage=` → server filtered by `outreachCooldown` (wrong field)
- Fix: Client-side filter using `differenceInDays(now, lastActivityTime.lastTime)` thresholds: < 3 / 3–14 / > 14 days
- `fetchContactsByStage` function stays in code (may be used elsewhere) but is no longer called from stage filter UI
- Load-more and refreshContacts callbacks also need the `fetchContactsByStage` branch removed

## Phase 1: Design

### Helper Function: `getContactActivityStage`

```
function getContactActivityStage(contact: Contact): 'green' | 'yellow' | 'red'
  lastTime = contact.lastActivityTime?.lastTime
  if (!lastTime) → return 'red'
  days = differenceInDays(now, new Date(lastTime))
  if days < 3  → return 'green'
  if days <= 14 → return 'yellow'
  return 'red'
```

### Derived Value: `stageFilteredContacts`

```
stageFilteredContacts = contactsStageFilter
  ? contacts.filter(c => getContactActivityStage(c) === contactsStageFilter)
  : contacts
```

Pass `stageFilteredContacts` instead of `contacts` to ContactListSimple.

### Updated `getStageIndicator` in ContactListSimple.tsx

```
function getStageIndicator(contact: Contact) {
  const lastTime = contact.lastActivityTime?.lastTime
  if (!lastTime) return { color: COLORS.STATUS.ERROR, title: 'Cold' }
  const days = differenceInDays(new Date(), new Date(lastTime))
  if (days < 3)  return { color: COLORS.STATUS.SUCCESS, title: 'Active' }
  if (days <= 14) return { color: COLORS.STATUS.WARNING, title: 'Warm' }
  return { color: COLORS.STATUS.ERROR, title: 'Cold' }
}
```

Note: `selectedStageFilter` parameter is no longer needed — remove it.

### Updated `getInteractionRecencyColor`

```
if (days < 3)  return '#10B981'  // green
if (days <= 14) return '#F59E0B'  // yellow (was <= 7)
return '#EF4444'                  // red
```

### No data-model.md — no data model changes
### No contracts/ — no API surface changes

## Complexity Tracking

No violations to justify.
