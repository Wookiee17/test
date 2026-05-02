# Implementation Plan: Fix Owner Pill Hover Color

**Branch**: `001-fix-pill-hover` | **Date**: 2026-05-02 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-fix-pill-hover/spec.md`

## Summary

Owner name pills (Badge components) across deal, contact, and company views lose their blue background on hover due to the Badge component's default variant applying `hover:bg-primary/80`. The fix adds explicit hover classes to each affected pill's className so the blue background remains stable on hover in both light and dark modes. Five Badge instances across four files are affected.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: shadcn/ui Badge (Radix), Tailwind CSS 3, class-variance-authority, tailwind-merge via `cn()`
**Storage**: N/A
**Testing**: Visual verification (hover state), Playwright E2E
**Target Platform**: Web (all modern browsers)
**Project Type**: Web application (SPA)
**Performance Goals**: N/A (CSS-only change)
**Constraints**: Must not modify the shared Badge component; changes scoped to individual className overrides only
**Scale/Scope**: 5 Badge instances across 4 files

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is not configured (template only). No gates to enforce. Proceeding.

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-pill-hover/
├── plan.md              # This file
├── research.md          # Phase 0 output (root cause analysis)
├── spec.md              # Feature specification
├── checklists/
│   └── requirements.md  # Quality checklist
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (affected files)

```text
src/components/
├── deal/
│   ├── DealView.tsx          # 2 owner pill Badge instances (~line 703, ~line 1205)
│   └── DealList.tsx          # 1 owner pill Badge instance (~line 457)
├── contact/
│   └── ContactListSimple.tsx # 1 owner pill Badge instance (~line 1340)
└── company/
    └── CompanyListSimple.tsx  # 1 owner pill Badge instance (~line 1577)
```

**Structure Decision**: No new files created. Fix is applied as className additions to 5 existing Badge instances across 4 existing component files.

## Root Cause Analysis

The Badge component (`src/components/ui/badge.tsx`) defines its default variant as:

```
border-transparent bg-primary text-primary-foreground hover:bg-primary/80
```

Owner pills override the base styles with custom blue classes:

```
bg-blue-100 text-blue-700 border border-blue-200 font-normal
```

When merged via `cn()` (tailwind-merge), `bg-blue-100` overrides `bg-primary` for the base state. However, `hover:bg-primary/80` from the default variant is **not** overridden because no `hover:bg-*` class is provided. On hover, the pill flips to `bg-primary/80` (dark theme color).

## Fix Strategy

Add explicit hover classes to each owner pill Badge so tailwind-merge overrides the variant's hover style:

**Light mode**: Add `hover:bg-blue-100` (same as base — no visual change on hover)
**Dark mode**: Add `dark:hover:bg-blue-900/50` (same as dark base — no visual change on hover)

This approach:
- Fixes the hover regression at each call site
- Does NOT modify the shared Badge component (FR-007)
- Does NOT affect other Badge usages (FR-006)
- Works in both light and dark modes (FR-001, FR-002)

## Complexity Tracking

No constitution violations. No complexity justifications needed.
