# Research: Show Overview Points as Bullet List

**Date**: 2026-04-28
**Feature**: 001-overview-points-bullets

## Summary

No external unknowns to research. This is a pure frontend display change using existing codebase patterns.

---

## Decision 1: Bullet List Rendering Pattern

- **Decision**: Use the same bullet rendering pattern already in use for `key_takeaways` and `topics_discussed` in `MeetingSummaryCard.tsx` — a `<ul>` with `<li>` items, each prefixed with a colored `•` span and the text in a `<span>`.
- **Rationale**: Consistency with existing UI. Key Takeaways and Topics Discussed use identical markup and Tailwind classes. Reusing the pattern requires zero new CSS and ensures visual coherence.
- **Alternatives considered**: Markdown renderer (overkill for plain strings), CSS `list-style-type` bullets (less control over color/style vs explicit `•` span), new component (unnecessary for a 5-line change).

## Decision 2: Fallback Priority

- **Decision**: `overview_points?.length > 0` check takes precedence. If truthy → render bullet list. Otherwise fall through to existing `data.overview &&` check.
- **Rationale**: Matches spec FR-001 and FR-002 exactly. Simple conditional, no new state.
- **Alternatives considered**: Showing both (`overview_points` bullets + `overview` paragraph) — rejected as redundant and not requested.

## Decision 3: Type Field Placement

- **Decision**: Add `overview_points?: string[]` to `MeetingSummaryData` in `src/types/index.ts`, placed immediately after the existing `overview: string` field for co-location.
- **Rationale**: Optional field (backward compat). Placement next to `overview` makes the relationship obvious to future developers.
- **Alternatives considered**: Separate interface extending `MeetingSummaryData` — unnecessary complexity for a single optional field.

## No NEEDS CLARIFICATION items

All decisions resolved from existing codebase patterns and spec requirements.
