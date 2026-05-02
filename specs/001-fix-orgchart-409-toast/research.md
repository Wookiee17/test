# Research: Fix My OrgChart 409 Toast Message

**Date**: 2026-05-02 | **Branch**: `001-fix-orgchart-409-toast`

## Research Summary

No NEEDS CLARIFICATION items identified in the Technical Context. All decisions are resolved from existing codebase patterns.

## Decisions

### D1: 409 Handling Pattern

- **Decision**: Follow the existing pattern from OrgChart.tsx line 1286
- **Rationale**: Consistency with the same feature's existing error handling. The pattern is proven and already handles the identical API endpoint (3F53259B).
- **Alternatives considered**:
  - Client-side duplicate detection before API call — rejected because the server is the authoritative source for duplicate detection
  - Custom error class for 409 — rejected as over-engineered for a toast message change

### D2: Drop Confirm Dismissal on 409

- **Decision**: Dismiss the drop confirm card when 409 is received
- **Rationale**: The person was not added, so the confirmation UI should be cleared. This matches UX expectations — the user sees the toast explaining why and can continue working.
- **Alternatives considered**:
  - Keep drop confirm visible — rejected because it would confuse the user (action already failed)

### D3: Scope Limitation to My Org Chart Only

- **Decision**: Only add 409 handling for endpoint 3F53259B (My Org Chart view), not 87B71232 (default org chart)
- **Rationale**: The bug report specifically targets the My Org Chart endpoint. The default org chart may have different server-side duplicate logic.
- **Alternatives considered**:
  - Apply 409 handling for both endpoints — rejected per scope; default org chart not reported as having this issue
