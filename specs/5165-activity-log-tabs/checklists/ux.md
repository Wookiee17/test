# UX/Form Requirements Quality Checklist: Activity Log Tabbed UI

**Purpose**: Lightweight pre-implementation sanity check — validate UX and form requirements are complete, clear, and consistent before coding begins
**Created**: 2026-04-16
**Feature**: [spec.md](../spec.md)
**Focus**: UX/Form Requirements
**Depth**: Lightweight (~15 items)

## Requirement Completeness

- [ ] CHK001 - Are field ordering/layout requirements specified for each tab's form? (e.g., subject above body, outcome above date) [Completeness, Spec §FR-002/003/004]
- [ ] CHK002 - Are loading/disabled state requirements defined for form fields during submission? [Gap]
- [ ] CHK003 - Is the submit button label and position specified for the tabbed dialog? (e.g., "Log Activity" vs "Save" vs tab-specific label) [Completeness, Spec §FR-010]
- [ ] CHK004 - Are the exact placeholder texts defined for all 5 tabs' rich text editors? [Completeness, Spec §FR-006]

## Requirement Clarity

- [ ] CHK005 - Is the tab order explicitly defined? (Call → Email → Meeting → DM → Message, or different?) [Clarity, Spec §FR-001]
- [ ] CHK006 - Is the dialog width/size specified for the new tabbed layout? (Current is `sm:max-w-md` — sufficient for 5 tabs + form?) [Clarity, Gap]
- [ ] CHK007 - Is "session-scoped" tab memory clearly defined? (Component lifecycle vs browser tab vs page navigation reset?) [Clarity, Spec §FR-007]

## Requirement Consistency

- [ ] CHK008 - Are "Contacted person" (Call/Email/DM/Message) and "Attendees" (Meeting) label requirements consistently specified as read-only auto-filled fields? [Consistency, Spec §FR-002/003/004]
- [ ] CHK009 - Are date/time field labels consistent across tabs? ("Activity date" for Call/Email/DM/Message vs "Meeting start time" for Meeting) [Consistency, Spec §FR-005]

## Scenario Coverage

- [ ] CHK010 - Are empty/default state requirements defined for dropdown selects? (placeholder text when no option selected) [Coverage, Spec §FR-002/004]
- [ ] CHK011 - Is the behavior specified when the user clicks outside the dialog or presses Escape? [Coverage, Gap]
- [ ] CHK012 - Are requirements defined for how the subject validation error clears? (on keystroke, on tab switch, on re-focus?) [Coverage, Gap]

## Edge Case Coverage

- [ ] CHK013 - Is maximum content length specified for subject field and rich text body? [Edge Case, Gap]
- [ ] CHK014 - Are requirements defined for tab overflow behavior if 5 tab labels don't fit the dialog width on small screens? [Edge Case, Gap]
- [ ] CHK015 - Is the behavior specified when the dialog is opened but the contact name is unavailable? (empty "Contacted" field) [Edge Case, Gap]

## Notes

- This is a lightweight sanity check focused on UX/form gaps before implementation
- Items marked `[Gap]` indicate requirements not currently in the spec that may need addressing
- Items marked with `[Spec §...]` reference existing spec sections for consistency validation
