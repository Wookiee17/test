# Research: Fix Deal Owner Badge Hover Color

**Date**: 2026-05-02

## Decision Log

### 1. How to override shadcn/ui Badge hover style

- **Decision**: Add explicit `hover:bg-blue-100 hover:text-blue-700 hover:border-blue-200` classes at the usage site
- **Rationale**: The `cn()` utility uses `tailwind-merge` which correctly resolves conflicting Tailwind classes. Adding hover-state classes with the same values as the base state ensures the badge appearance is static. This is the idiomatic shadcn/ui approach — override at the usage site via className, not by modifying the shared component.
- **Alternatives considered**:
  - Modify `badge.tsx` to add a `static` variant without hover styles — rejected because it modifies a shared component for a single use case (violates SC-003)
  - Pass `variant={null}` to skip variant styles — rejected because cva still applies defaultVariants
  - Use `!important` overrides — rejected as anti-pattern in Tailwind

### 2. Scope of change

- **Decision**: Modify only `DealList.tsx` line 457
- **Rationale**: The bug is specific to one Badge instance. No other Badge usage in the app needs this fix based on the spec (FR-003).
- **Alternatives considered**:
  - Global CSS override targeting `.badge` — rejected as too broad and fragile
  - Creating a `StaticBadge` wrapper component — rejected as over-engineering for a single instance

## No NEEDS CLARIFICATION items

All technical decisions are resolved. Ready for Phase 1.
