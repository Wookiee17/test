# State Management Checklist: Fix "Add to My Org Chart" Race Condition

**Purpose**: Validate requirements quality for the race condition fix — completeness, clarity, consistency, and edge case coverage of state management requirements.
**Created**: 2026-03-17
**Feature**: [spec.md](../spec.md)

## Requirement Completeness

- [ ] CHK001 - Are all possible state combinations of `fetchedCompanyInfo` and `isAddToOrgChartDisabled` explicitly documented? [Completeness, Spec §FR-004/FR-005]
- [ ] CHK002 - Are requirements defined for the initial state period before the API responds (button state during loading)? [Gap]
- [ ] CHK003 - Is the relationship between `extractCompanyDomain` returning a domain vs. the API call path fully specified? [Completeness, Spec §FR-001]
- [ ] CHK004 - Are requirements specified for what happens when the ref guard is reset but the effect doesn't re-run? [Gap]

## Requirement Clarity

- [ ] CHK005 - Is "valid company info" in FR-004 quantified with specific field requirements (which fields must be non-empty)? [Clarity, Spec §FR-004]
- [ ] CHK006 - Is "appropriate messaging" in FR-005 defined with exact message text or message categories? [Clarity, Spec §FR-005]
- [ ] CHK007 - Is the distinction between "discard" (FR-002) and "cancel/ignore" (FR-003) clearly defined? [Clarity, Spec §FR-002/FR-003]

## Requirement Consistency

- [ ] CHK008 - Are the button disabled states consistent between the ContactHeader tooltip ("Add email to fetch company") and the toast message ("Please add an email ID for this contact to fetch company details")? [Consistency, Spec §US2]
- [ ] CHK009 - Is the initial value of `isAddToOrgChartDisabled` (false) consistent with the expected button state before data loads? [Consistency, Spec §FR-004]

## Acceptance Criteria Quality

- [ ] CHK010 - Can SC-001 ("100% of contacts with valid company associations") be measured without knowing the full dataset? [Measurability, Spec §SC-001]
- [ ] CHK011 - Is the 2-second threshold in SC-002 specified relative to page navigation start or API response time? [Clarity, Spec §SC-002]
- [ ] CHK012 - Is "rapid contact switching" in SC-004 defined with precise timing constraints beyond "3+ contacts within 5 seconds"? [Measurability, Spec §SC-004]

## Scenario Coverage

- [ ] CHK013 - Are requirements defined for the scenario where `extractCompanyDomain` returns a domain on a later render but not the first? [Coverage, Alternate Flow]
- [ ] CHK014 - Are requirements specified for what happens when the user adds an email to a contact and then clicks "Add to Org Chart" without page refresh? [Coverage, Gap]
- [ ] CHK015 - Are requirements defined for concurrent API calls if the effect runs multiple times before any response arrives? [Coverage, Exception Flow]

## Edge Case Coverage

- [ ] CHK016 - Are requirements specified for when the `7B2F4C19` API returns `hasCompany: true` but `company.domain` is empty? [Edge Case, Gap]
- [ ] CHK017 - Is behavior defined when the API returns a different company on re-fetch (e.g., company changed between calls)? [Edge Case, Gap]
- [ ] CHK018 - Are requirements specified for when `selectedContactId` changes during an in-flight API call to the same endpoint? [Edge Case, Spec §FR-003]

## Dependencies & Assumptions

- [ ] CHK019 - Is the assumption that `extractCompanyDomain` correctly extracts domains validated against actual contact data shapes? [Assumption]
- [ ] CHK020 - Are the assumptions about API endpoint stability (7B2F4C19 and 3F53259B) documented with fallback requirements if they change? [Dependency, Spec §Assumptions]

## Notes

- Check items off as completed: `[x]`
- Items marked [Gap] indicate missing requirements that may need spec updates
- Items marked [Clarity] indicate existing requirements that could be more specific
- This checklist tests the quality of the requirements, not the implementation
