# Research: Org Chart Add Contact - Phone Number Field

**Date**: 2026-04-03
**Feature**: 5163-orgchart-add-phone

## Findings

### Decision: Field type for phone number input
- **Decision**: Use `type="tel"` HTML input with no format validation
- **Rationale**: Consistent with existing optional fields (email, LinkedIn URL). Free-text accepted as-is per spec. `type="tel"` triggers mobile numeric keyboard on mobile devices — a UX improvement at zero cost.
- **Alternatives considered**: `type="text"` (also acceptable, no functional difference on desktop); phone masking library (rejected — over-engineering for optional field).

### Decision: Where phoneNumber lives in the type hierarchy
- **Decision**: Add `phoneNumber?: string` only to `NewPersonData` (form/API payload type), not to `OrgChartPosition` (display type)
- **Rationale**: The feature is scoped to form capture and API submission. Displaying phone on the card node is out of scope. Adding it to `OrgChartPosition` would require API response changes and card UI changes — neither is in scope.
- **Alternatives considered**: Adding to `OrgChartPosition` — rejected, out of scope per spec.

### Decision: Empty value sent to API
- **Decision**: Send `phoneNumber: personData.phoneNumber || ''` (empty string when blank)
- **Rationale**: Matches existing pattern for `email`, `linkedInUrl`, `notes` — all use `|| ''` fallback. Avoids sending `undefined` which could cause API type errors.
- **Alternatives considered**: Sending `undefined`/omitting key — rejected, inconsistent with existing patterns.

### Decision: My Org Chart endpoint (3F53259B) payload
- **Decision**: Add `phoneNumber` to both My Org Chart POST payload sites in `OrgChart.tsx` (lines ~1261 and ~2277)
- **Rationale**: Two separate payload construction sites exist for the same endpoint. Both must be updated for consistency. The endpoint is confirmed in scope per clarification Q2.
- **Alternatives considered**: Only updating one site — rejected, would create inconsistent behavior.

### Existing form field order (confirmed from source)
Current order in `AddPersonModal.tsx`:
1. Full Name + Job Title (grid row)
2. Email
3. LinkedIn Profile
4. Notes
5. Reports To

Phone Number will be inserted at position 3 (after Email, before LinkedIn Profile) per clarification Q1.
