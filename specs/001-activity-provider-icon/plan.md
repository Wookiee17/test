# Implementation Plan: Deal Page Past Activities — Provider Icon on Hover

**Branch**: `001-activity-provider-icon` | **Date**: 2026-05-04 | **Spec**: [spec.md](./spec.md)

## Summary

Extend the deal page Past Activities timeline to surface a visual provider badge on hover for activity items that carry a `providerId`. The API already returns `providerId` per item; the frontend data pipeline and rendering layer simply need to be wired up to pass and display it. No new API calls, no new routes, no new components beyond a small inline badge element inside the existing `TimelineList`.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, Tailwind CSS 3, shadcn/ui (Radix Tooltip), Lucide React icons
**Storage**: N/A — no persistence changes
**Testing**: Playwright E2E
**Target Platform**: Web browser (all modern browsers)
**Project Type**: Web application (React SPA)
**Performance Goals**: Badge appears within one rendering cycle of pointer enter — no perceptible delay
**Constraints**: Zero layout shift; badge must not displace existing text/icon layout
**Scale/Scope**: Applies to deal page Past Activities card and full modal only

## Constitution Check

*Constitution file contains only a placeholder template — no project-specific principles defined. No gate violations to evaluate.*

**Post-research re-check**: No violations. Change is additive and contained within existing components.

## Project Structure

### Documentation (this feature)

```text
specs/001-activity-provider-icon/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (files touched)

```text
src/
├── types/
│   └── index.ts                              # Add providerId?: string to ContactTimelineItem
└── components/deal/
    ├── hooks/
    │   └── usePastActivities.ts              # Add providerId to RawTimelineItem + mapRawItem
    └── ActivityDrawer.tsx                    # Update TimelineList to render provider badge on hover
```

**Structure Decision**: Single-project web app. All changes are additive modifications to three existing files. No new files required.

## Phases

### Phase 1: Type Layer (FR-001)

Add `providerId?: string` to:
1. `RawTimelineItem` interface in `usePastActivities.ts` so the field is typed during mapping
2. `ContactTimelineItem` interface in `src/types/index.ts` so it flows through to rendering

### Phase 2: Data Pipeline (FR-001)

In `mapRawItem()` in `usePastActivities.ts`, pass `providerId: item.providerId` into the returned `ContactTimelineItem` object alongside the existing fields.

### Phase 3: UI — Provider Badge in TimelineList (FR-002 – FR-007)

In `TimelineList` in `ActivityDrawer.tsx`:
- Wrap the activity icon container in a `relative` positioned div
- Track hover state per row using Tailwind group hover (`group` on the row, `group-hover:opacity-100` on the badge)
- Render a small `<div>` badge (12×12 px, absolute positioned bottom-right of icon circle) containing a Lucide `Plug` or `Link2` icon — visible only when `item.providerId` is non-empty
- Wrap the badge in a Radix `Tooltip` (via shadcn/ui `<Tooltip>`) that shows the `providerId` string as tooltip content
- Badge uses `opacity-0 group-hover:opacity-100 transition-opacity` — no JS hover state needed
