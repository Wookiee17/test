# Implementation Plan: Contact Timeline Redesign — Detail-Card Layout

**Branch**: `001-contact-timeline-redesign` | **Date**: 2026-06-12 | **Spec**: [spec.md](./spec.md)

## Summary

Redesign the contact-page Activity Timeline to match the "Deal Activity Timeline – Final" design prototype. The current implementation renders flat row-style items; the new design uses **Option B detail-cards**: each activity gets a bordered card with bold title, summary snippet, right-aligned timestamp, and an actor row, anchored by a 32px circular icon marker with a direction badge (top-right) and a provider badge (bottom-left). Future items use a dashed rail + outlined markers; past items use a solid rail + filled markers. The Today divider becomes a teal branded pill badge. The sidebar "Key" panel (Event types, Sources, Deal team) is explicitly excluded.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18  
**Primary Dependencies**: Tailwind CSS 3, shadcn/ui, Fluent UI icons (`@fluentui/react-icons`), Lucide React, `date-fns`  
**Storage**: N/A (pure UI change — no data model changes)  
**Testing**: Manual visual inspection + `npx tsc --noEmit` build check  
**Target Platform**: Web (Chrome/Edge/Firefox desktop)  
**Project Type**: Web application — React frontend  
**Performance Goals**: No degradation; item rendering is purely CSS/layout  
**Constraints**: Must preserve all existing click, edit, delete, and infinite-scroll behaviours  
**Scale/Scope**: 3 timeline item components + 1 feed container file

## Constitution Check

No constitution gates are defined for this project. All implementation follows the project coding standards from CLAUDE.md:

- ✅ Use `cn()` from `@/lib/utils` for conditional Tailwind classes
- ✅ No new Context providers or state libraries
- ✅ PascalCase components, camelCase utilities
- ✅ Native `fetch` with `authToken` — not affected by this change
- ✅ Co-locate changes inside `src/components/contact/timeline/`

## Project Structure

### Documentation (this feature)

```text
specs/001-contact-timeline-redesign/
├── plan.md          ← this file
├── research.md      ← Phase 0 output
├── data-model.md    ← Phase 1 output
└── tasks.md         ← /speckit.tasks output
```

### Source Code (changed files only)

```text
src/components/contact/
├── timeline/
│   ├── TimelineInteractionItem.tsx   ← full redesign
│   ├── TimelineEmailCard.tsx         ← full redesign
│   ├── TimelineMeetingCard.tsx       ← full redesign
│   └── types.ts                      ← add `isFuture` helper if needed
└── cards/
    └── ContactTimelineFeed.tsx       ← rail line + Today divider styling only
```

## Complexity Tracking

No constitution violations.

---

## Phase 0: Research

*All research is resolved — the design prototype provides exact pixel-level specs.*

### research.md

See [research.md](./research.md).

---

## Phase 1: Design & Contracts

### Icon marker variants

| Variant | Background | Border | Icon color |
|---------|-----------|--------|------------|
| Past (default) | `#2e2e2e` | `1px solid #3d3d3d` | `#c7c7c7` |
| Future (upcoming) | `#242424` | `1px dashed #575757` | `#949494` |
| Milestone (deal / stage) | `#003843` | `1px solid #004a58` | `#48c4db` |
| Task completed | green-tinted | green border | green icon |

### Direction badge (top-right of marker)
- Outgoing/sent: 14px circle, `#242424` bg, teal SVG arrow `color: #2cb6d0`
- Incoming/received: 14px circle, `#242424` bg, grey SVG arrow `color: #9e9e9e`
- Neutral (note, task, meeting): no badge

### Provider badge (bottom-left of marker)
- 15px × 15px, `border-radius: 5px`, `background: #242424`
- Image from CDN: `https://wcst01.blob.core.windows.net/provider/${providerId}.png`
- Hide on image load error (existing pattern)

### Card layout
- `background: #292929; border: 1px solid #383838; border-radius: 8px; padding: 10px 12px`
- Hover: `background: #2e2e2e; border-color: #575757`
- Row 1: `font: 600 13px/18px; color: #f5f5f5` (title) + `font: 400 11px/16px; color: #757575` (timestamp, right)
- Row 2: `font: 400 12.5px/17px; color: #c7c7c7` (summary, truncated to 1 line)

### Today divider
- Two `h-[1.5px] bg-teams-primary/80` lines flanking a pill: `color: #6ed0e4; background: #003843; border-radius: 9999px; padding: 2px 9px; font: 600 10px uppercase letter-spacing`
- Date format: `"Today · MMM d"` using `date-fns/format`

### Rail lines (in ContactTimelineFeed.tsx)
- Future zone: `repeating-linear-gradient(to bottom, #575757 0 4px, transparent 4px 9px)` at `left: 23.5px`
- Past zone: solid `background: #3d3d3d` at `left: 23.5px`

### data-model.md

No data model changes — purely visual. See [data-model.md](./data-model.md).
