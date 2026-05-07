# Implementation Plan: Meeting Page UI Fixes

**Branch**: `001-fix-meeting-ui` | **Date**: 2026-04-21 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/001-fix-meeting-ui/spec.md`

## Summary

Update `MeetingList.tsx` to match the contact list card visual style. The primary change is increasing the meeting subject font size from `text-xs` to `text-sm` to match the contact name size in `ContactListSimple.tsx`. Card padding (`px-4 py-3`) and icon-to-content gap (`gap-3`) already match — no changes needed there. The calendar widget icon is intentionally preserved. All existing interactions and data display remain unchanged.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, Tailwind CSS 3, Lucide React
**Storage**: N/A — pure UI change, no data persistence
**Testing**: Manual visual comparison (no automated tests required for CSS-only change)
**Target Platform**: Web browser (desktop)
**Project Type**: React web application — single component modification
**Performance Goals**: N/A
**Constraints**: Changes scoped to `src/components/meetings/MeetingList.tsx` only — zero blast radius
**Scale/Scope**: 1 file modified, 1 class changed on 1 element

## Constitution Check

Constitution template is unpopulated for this project — no project-specific gates apply.

**Result**: PASS — no gates to evaluate.

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-meeting-ui/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── quickstart.md        # Phase 1 output
├── checklists/
│   └── requirements.md  # Spec quality checklist (all pass)
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (affected file only)

```text
src/components/meetings/
└── MeetingList.tsx      # MODIFY: line 568 text-xs → text-sm on meeting subject h3
```

**Files NOT modified** (confirmed by research):
- `src/components/meetings/MeetingDetail.tsx` — out of scope
- `src/components/contact/ContactListSimple.tsx` — reference only, no changes
- All other files — untouched

## Change Detail

| File | Line | Current | Target | Reason |
|------|------|---------|--------|--------|
| `MeetingList.tsx` | ~568 | `text-xs font-medium truncate leading-tight` | `text-sm font-medium truncate leading-tight` | Match contact name font size |

**Already consistent (no changes needed)**:
- Card padding: `px-4 py-3` ✓ matches contact list
- Icon-to-content gap: `gap-3` ✓ matches contact list
- Secondary text: `text-xs text-muted-foreground` ✓ matches contact list
- Calendar icon: preserved intentionally (date-at-a-glance value)

## Phase Roadmap

### Phase 1: Setup (Verification)

Verify `MeetingList.tsx` line 568 contains `text-xs font-medium truncate leading-tight` on the meeting subject `<h3>`.

### Phase 2: Implementation

Change `text-xs` to `text-sm` on the `<h3>` at line 568 in `MeetingList.tsx`.

### Phase 3: Validation

- Run `npx tsc --noEmit` — verify zero type errors (CSS class change should not affect types)
- Run `npm run build` — verify production build passes
- Visual smoke test per `quickstart.md`
