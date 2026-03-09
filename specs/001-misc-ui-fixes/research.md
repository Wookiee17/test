# Research: Miscellaneous UI Fixes

**Feature**: 001-misc-ui-fixes
**Date**: 2026-03-09

## Summary

No unknowns or NEEDS CLARIFICATION items exist for this feature. All three fixes are straightforward UI changes with clear requirements and known target files.

## Decisions

### D1: Expand/Collapse Pattern for Direct Reports

- **Decision**: Use React `useState` toggle with conditional slicing (`slice(0, 5)` vs full array)
- **Rationale**: Simplest approach consistent with existing patterns in the codebase. No external library needed.
- **Alternatives considered**: Accordion component (overkill for a simple list), virtualized list (unnecessary for typical report counts)

### D2: Brand Color Application Method

- **Decision**: Use inline `style` prop with `color: '#5558b6'` and `backgroundColor: 'rgba(85, 88, 182, 0.15)'`
- **Rationale**: Matches existing pattern in PersonDetailsModal line 201 where the same color is applied inline for "Added to my org chart" badge
- **Alternatives considered**: Tailwind custom color class (would require tailwind config changes for a single use), CSS variable (not used elsewhere for this color)

### D3: Icon Removal Approach

- **Decision**: Delete the entire `<button>` element containing the manage prompts icon from AskVivi.tsx
- **Rationale**: The button was explicitly a placeholder with no functionality. Clean removal is preferred over hiding.
- **Alternatives considered**: CSS `display: none` (leaves dead code), feature flag (unnecessary for permanent removal)
