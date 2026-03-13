# Implementation Plan: Fix Contact Page Bugs — Profile Pic Cache & Tab Animation

**Branch**: `001-fix-contact-page-bugs` | **Date**: 2026-03-13 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-fix-contact-page-bugs/spec.md`

## Summary

Two targeted UI fixes on the contact page:
1. **Profile picture cache**: The `useMemo` hook caches the cache-busting parameter based on the `profilePic` URL dependency. When the URL doesn't change but the image content does, the memo doesn't recompute and the browser serves stale images. Fix by ensuring a fresh cache-bust key on every render/contact load.
2. **Tab animation removal**: Remove all transition, animation, glow, ripple, and scale effects from the contact page tab buttons in `ContactTabularView.tsx`.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: shadcn/ui, Tailwind CSS 3, useMemo hook
**Storage**: N/A (no storage changes)
**Testing**: Manual verification
**Target Platform**: Web application (Vite 5 + SWC)
**Project Type**: Web application (React SPA)
**Performance Goals**: Tab switch <50ms, profile pic always fresh
**Constraints**: None — CSS class removal and memo dependency change
**Scale/Scope**: 2 files modified (ContactBasicInfoCard.tsx, ContactTabularView.tsx)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is a blank template — no project-specific gates defined. Gate passes.

## Project Structure

### Documentation (this feature)

```text
specs/001-fix-contact-page-bugs/
├── spec.md              # Feature specification
├── plan.md              # This file
├── research.md          # Phase 0 output
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (affected files)

```text
src/
├── components/
│   └── contact/
│       └── cards/
│           └── ContactBasicInfoCard.tsx    # Profile pic cache-busting fix
│       └── ContactTabularView.tsx          # Tab animation removal
└── tailwind.config.ts                      # Custom keyframes (no changes needed — only usage removed)
```

**Structure Decision**: No new files or directories. Two existing component files modified.

## Complexity Tracking

No constitution violations. Minimal, low-risk UI changes.
