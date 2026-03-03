# Implementation Plan: Fix UI Encoding Corruption and Empty State Icon

**Branch**: `001-fix-ui-bugs` | **Date**: 2026-03-02 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-fix-ui-bugs/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command.

## Summary

Fix two corrupted byte sequences in JSX source files caused by Windows-1252→UTF-8 double-encoding. Replace the corrupted bullet separator in `VersionsPanel.tsx` with a JSX Unicode escape, and replace the corrupted emoji placeholder in `DMManager.tsx` with a proper lucide-react icon component.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: lucide-react (already in project), Tailwind CSS 3, shadcn/ui
**Storage**: N/A
**Testing**: npx tsc --noEmit (type check), npm run build (build check)
**Target Platform**: Web browser (all modern browsers)
**Project Type**: web-app
**Performance Goals**: N/A — no performance impact
**Constraints**: Minimum lines changed; no layout/style changes; no new dependencies
**Scale/Scope**: 2 files, 2 line changes total

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Based on CLAUDE.md project rules:

| Gate | Status | Notes |
|------|--------|-------|
| Use `cn()` for classNames | PASS | No className changes needed |
| No axios / native `fetch` only | PASS | No API changes |
| No new Context providers | PASS | No state changes |
| No hardcoded API URLs | PASS | No URL changes |
| Use shadcn/ui / lucide-react | PASS | Replacing raw emoji with lucide-react icon |
| No global CSS | PASS | No CSS changes |
| Minimum necessary changes | PASS | Only 2 lines changed |

No violations. No complexity justification needed.

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-ui-bugs/
├── plan.md              # This file
├── research.md          # Phase 0 output — encoding root cause analysis
├── spec.md              # Feature specification
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (affected files only)

```text
src/components/prompts/VersionsPanel.tsx    # Line 63: corrupted bullet → '\u2022'
src/components/dms/DMManager.tsx            # Line 281: corrupted emoji → <MessageSquare>
```

## Phase 0: Research

**Status**: Complete. See [research.md](research.md).

**Key findings**:
- `VersionsPanel.tsx:63` — bytes `c3 a2 e2 82 ac c2 a2` are Win-1252→UTF-8 double-encoding of `•` (U+2022)
- `DMManager.tsx:281` — bytes `c3 b0 c5 b8 e2 80 9c c2 a7` are Win-1252→UTF-8 double-encoding of 📧 (U+1F4E7)
- `ContactEventsCard.tsx:121` and `InteractionHistoryCard.tsx:296` both have correct UTF-8 encoding — no fix needed

## Phase 1: Design

### Fix 1 — VersionsPanel.tsx separator

**File**: `src/components/prompts/VersionsPanel.tsx`
**Line**: 63
**Before**: `<span>â€¢</span>` (corrupted bytes in source)
**After**: `<span>{'\u2022'}</span>`

- No imports needed
- No layout change

### Fix 2 — DMManager.tsx empty state icon

**File**: `src/components/dms/DMManager.tsx`
**Line**: 281
**Before**: `<span className="text-xs">ðŸ"§</span>` (corrupted bytes in source)
**After**: `<MessageSquare className="w-8 h-8 text-muted-foreground" />`

- Add `MessageSquare` to existing lucide-react import on line 1 of DMManager.tsx (currently imports `useState, useEffect, useCallback` from react, not lucide-react — check actual imports)
- Wrap icon in existing `div.rounded-full` container (already present)
- No layout change

### No data-model.md — Not applicable (no data model changes)

### No contracts/ — Not applicable (no API surface changes)

## Complexity Tracking

No violations to justify.
