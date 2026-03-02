# Research: Sidebar Access Control

**Date**: 2026-02-26
**Branch**: `1887-sidebar-access-control`

## Research Summary

No unknowns (NEEDS CLARIFICATION) were identified in the Technical Context. All technologies, patterns, and dependencies are established in the existing codebase. Research focused on confirming existing patterns.

## R1: Access Control Pattern in Dashboard.tsx

**Decision**: Extend the existing `getRequiredMenuName()` function with additional route-to-menu name mappings.

**Rationale**: The pattern is already implemented and proven for ~12 existing routes (Contacts, Companies, Deals, etc.). Adding new entries follows the same `if (path.startsWith(...)) return '...'` pattern with no architectural change.

**Alternatives considered**:
- Centralized route config object (single source of truth for Sidebar + access check) — Rejected because it would require refactoring both `Sidebar.tsx` and `Dashboard.tsx` which is out of scope for this bugfix.
- Middleware/wrapper component for route protection — Rejected because the existing pattern in the `useEffect` hook works correctly and is consistent with the codebase.

## R2: Case-Insensitive Menu Name Matching

**Decision**: The existing access check already normalizes both the route's required menu name and the API response menu item names using `.trim().toLowerCase()` before comparison.

**Rationale**: Confirmed in `Dashboard.tsx` lines 4602-4606 — the `normalize` helper handles casing. No additional work needed.

**Alternatives considered**: None — the existing pattern is correct.

## R3: ViewTypeName Field Source

**Decision**: Change `vt.cardName` to `vt.viewTypeName` in the request payload construction in `CustomerDetailView.tsx`.

**Rationale**: The `FeatureViewType` interface has both `cardName` and `viewTypeName` fields. The API expects the view type name (e.g., "CRM Chat"), which is stored in `viewTypeName`. The `cardName` field is often empty for view types that aren't card-based.

**Alternatives considered**: None — this is a straightforward field reference bug.

## R4: Permissions API Response Structure

**Decision**: The 9777BE8E (GET_MENU_ITEMS) API returns an array of menu items with a `name` field used for matching.

**Rationale**: Confirmed from user-provided API response. The `name` field values (e.g., "Users", "Roles", "Customers", "Knowledge base groups", "Battle card template") are the canonical names matched against in `getRequiredMenuName()`.

**Alternatives considered**: None — the API structure is fixed by the backend.
