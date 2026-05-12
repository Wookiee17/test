# Implementation Plan: Fix Deal Owner Badge Hover Color

**Branch**: `001-fix-badge-hover` | **Date**: 2026-05-02 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-fix-badge-hover/spec.md`

## Summary

Fix the unintended hover color change on the deal owner name badge in the deals sidebar. The shadcn/ui Badge component's default variant applies `hover:bg-primary/80`, which overrides the custom blue styling on hover. The fix adds explicit hover class overrides at the usage site in DealList.tsx to maintain the static blue appearance.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: shadcn/ui Badge (Radix), Tailwind CSS 3, class-variance-authority (cva)
**Storage**: N/A (no data changes)
**Testing**: Visual verification (hover state), Playwright E2E (optional)
**Target Platform**: Web (all modern browsers)
**Project Type**: Web application (SPA)
**Performance Goals**: N/A (CSS-only change, zero runtime impact)
**Constraints**: Must not modify the shared Badge component; change scoped to DealList.tsx only
**Scale/Scope**: Single file, single line change

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is a blank template with no active gates. No violations possible. Gate passes.

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-badge-hover/
├── spec.md              # Feature specification
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output (N/A for this fix)
└── checklists/
    └── requirements.md  # Spec quality checklist
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── ui/
│   │   └── badge.tsx            # Shared Badge component (DO NOT MODIFY)
│   └── deal/
│       └── DealList.tsx         # Line 457 — Badge className override (MODIFY)
```

**Structure Decision**: Single file modification in `src/components/deal/DealList.tsx`. The shared `src/components/ui/badge.tsx` must remain untouched per SC-003.

## Complexity Tracking

No constitution violations. No complexity justifications needed.

## Implementation Approach

### Root Cause

The `Badge` component in `src/components/ui/badge.tsx` defines variants via `cva()`. The `default` variant includes `hover:bg-primary/80`. When the deal owner badge in `DealList.tsx` uses `<Badge className="...bg-blue-100...">`, the custom `bg-blue-100` overrides the base background but does NOT override the hover state. On hover, `hover:bg-primary/80` activates, changing the badge color.

### Fix

Add `hover:bg-blue-100 hover:text-blue-700 hover:border-blue-200` to the Badge's className at line 457 of DealList.tsx. The `cn()` utility (tailwind-merge) will merge these correctly, and the explicit hover classes will override the default variant's hover styles.

### Files Modified

| File | Change |
|------|--------|
| `src/components/deal/DealList.tsx` (line 457) | Add hover overrides to Badge className |

### Change Detail

**Before:**
```tsx
<Badge className="text-xs px-1.5 py-0 bg-blue-100 text-blue-700 border border-blue-200 font-normal">
```

**After:**
```tsx
<Badge className="text-xs px-1.5 py-0 bg-blue-100 text-blue-700 border border-blue-200 font-normal hover:bg-blue-100 hover:text-blue-700 hover:border-blue-200">
```

### Risk Assessment

- **Risk**: Minimal — CSS-only change, no logic or data modifications
- **Blast radius**: Single Badge instance in DealList.tsx
- **Regression potential**: None — no shared component modified
