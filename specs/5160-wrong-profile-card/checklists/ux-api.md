# UX & API Requirements Quality Checklist: Wrong Profile Card

**Purpose**: Validate that UX interaction and API integration requirements are complete, clear, consistent, and measurable before implementation
**Created**: 2026-03-17
**Feature**: [spec.md](../spec.md)
**Depth**: Standard | **Audience**: Reviewer (PR) | **Focus**: UX/Interaction, API Integration

## Requirement Completeness

- [ ] CHK001 - Are loading/spinner state requirements defined for the Save action while the API call is in progress? [Gap]
- [ ] CHK002 - Are requirements specified for what the card looks like (sizing, icon, visual weight) relative to other Personal Intelligence cards? [Gap, Spec §FR-001]
- [ ] CHK003 - Is the popover placement/positioning specified (e.g., above, below, or beside the card trigger)? [Gap, Spec §FR-003]
- [ ] CHK004 - Are requirements defined for popover dismissal behavior when clicking outside the popover? [Gap]
- [ ] CHK005 - Is the initial state of the "Save" button explicitly specified as disabled? [Completeness, Spec §FR-005]

## Requirement Clarity

- [ ] CHK006 - Is "refresh the contact data" in FR-008 quantified with a specific mechanism (re-fetch, cache invalidation, callback)? [Clarity, Spec §FR-008]
- [ ] CHK007 - Is the relationship between `contact_id` and `person_id` clearly documented in the spec (both map to `contactData.data.id`)? [Clarity, Spec §Key Entities]
- [ ] CHK008 - Is "valid LinkedIn URL" precisely defined beyond the startsWith pattern — e.g., minimum path length after `/in/`? [Clarity, Spec §FR-006]
- [ ] CHK009 - Are the success and error toast message contents specified (exact wording or template)? [Clarity, Spec §FR-008, §FR-009]

## Requirement Consistency

- [ ] CHK010 - Are the "Edit" button behavior requirements consistent with other editable fields in the contact page? [Consistency, Spec §FR-004]
- [ ] CHK011 - Is the card styling consistent with existing card requirements (Teams design tokens, CardActions component)? [Consistency, Spec §FR-001]
- [ ] CHK012 - Are toast notification patterns (variant, title, description) consistent with existing toast usage across the application? [Consistency, Spec §FR-008, §FR-009]

## Acceptance Criteria Quality

- [ ] CHK013 - Can SC-001 ("under 30 seconds") be objectively measured given the current acceptance scenarios? [Measurability, Spec §SC-001]
- [ ] CHK014 - Can SC-004 ("zero data loss") be objectively verified — is "data loss" precisely scoped to LinkedIn URL changes only? [Measurability, Spec §SC-004]

## Scenario Coverage

- [ ] CHK015 - Are requirements defined for what happens when the contact's LinkedIn URL changes externally while the popover is open? [Coverage, Edge Case]
- [ ] CHK016 - Are requirements specified for the card's behavior during the enrichment/loading phase of the contact page? [Coverage, Gap]
- [ ] CHK017 - Is the behavior specified when `person_id` (contactData.data.id) is unavailable or null? [Coverage, Edge Case]
- [ ] CHK018 - Are requirements defined for multiple rapid Save clicks (debounce/prevent double submission)? [Coverage, Edge Case]

## Edge Case Coverage

- [ ] CHK019 - Is the behavior specified for LinkedIn URLs with trailing slashes or query parameters? [Edge Case, Spec §FR-006]
- [ ] CHK020 - Are requirements defined for very long LinkedIn URLs that may overflow the input field visually? [Edge Case, Gap]
- [ ] CHK021 - Is the behavior specified when the LinkedIn URL comes from the `contactLinkedinOverride` localStorage fallback rather than `contactData.data.linkedin_url`? [Edge Case, Gap]

## API Integration Requirements

- [ ] CHK022 - Is the expected API response format for success explicitly documented beyond `{ "success": true }`? [Completeness, Contract]
- [ ] CHK023 - Are specific HTTP error codes and their corresponding user-facing messages defined? [Completeness, Gap]
- [ ] CHK024 - Are timeout requirements specified for the API call? [Gap]
- [ ] CHK025 - Is the requirement to update the `contactLinkedinOverride` localStorage key after successful save documented? [Gap]

## Dependencies & Assumptions

- [ ] CHK026 - Is the assumption that `contactData.data.id` serves as both `contact_id` and `person_id` validated against the API contract? [Assumption]
- [ ] CHK027 - Is the assumption that the backend endpoint `E4F7A1B2` is already deployed and available documented with a verification step? [Assumption]

## Notes

- Check items off as completed: `[x]`
- Items marked `[Gap]` indicate potentially missing requirements — evaluate if they need to be added to the spec
- Items marked `[Clarity]` indicate requirements that could be more precisely defined
- Focus areas: UX/Interaction patterns and API integration quality
