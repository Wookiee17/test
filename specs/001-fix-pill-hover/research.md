# Research: Fix Owner Pill Hover Color

## Root Cause

- **Decision**: The hover color regression is caused by tailwind-merge not overriding the Badge default variant's `hover:bg-primary/80` when custom className only provides base-state `bg-blue-100`.
- **Rationale**: `cn()` uses tailwind-merge which correctly deduplicates conflicting utility classes at the same state level. Since `bg-blue-100` conflicts with `bg-primary` (both base state), it wins. But `hover:bg-primary/80` has no conflicting `hover:bg-*` class, so it persists.
- **Alternatives considered**:
  - Modifying Badge component to remove hover from default variant — rejected because it would affect all Badge usages globally.
  - Using `variant={null}` or `variant="outline"` — rejected because it would remove other default styles (border, text color) that would need to be re-added manually.

## Fix Approach

- **Decision**: Add `hover:bg-blue-100 dark:hover:bg-blue-900/50` to each affected pill's className.
- **Rationale**: This is the minimal, targeted fix that overrides the variant hover style without modifying shared components. The hover color matches the base color, resulting in zero visual change on hover.
- **Alternatives considered**:
  - Creating a custom Badge variant for owner pills — over-engineered for 5 instances of the same pattern.
  - Using `!important` — violates Tailwind best practices and breaks the utility class precedence model.
