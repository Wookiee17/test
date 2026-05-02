# Research: Meeting Summary Missing Fields

**Feature**: 001-summary-missing-fields  
**Date**: 2026-05-02  
**Status**: Complete — no unknowns

## Findings

### Decision: Conditional rendering pattern
- **Decision**: Guard each new section with `field?.length > 0` checks, consistent with all existing sections in `SummaryContent`.
- **Rationale**: The component already uses this pattern for every optional section (small_talk, competitor_talks, stakeholders, etc.). Deviating would be inconsistent.
- **Alternatives considered**: Always-render with empty-state messages — rejected because existing pattern hides sections when empty.

### Decision: Two-column layout for Attendee Reactions
- **Decision**: Mirror the "Pain Points & Outcomes" section layout (`grid grid-cols-1 md:grid-cols-2`).
- **Rationale**: `attendee_initial_reaction` has exactly the same shape as `pain_points_and_outcomes` — two labelled sub-lists. Reusing the same layout gives visual consistency at zero additional complexity.
- **Alternatives considered**: Stacked single-column — less scannable for a comparison-style field.

### Decision: Section placement
- **Decision**: Insert after Key Takeaways in this order: Demo Highlights → Attendee Reactions → Feedback.
- **Rationale**: Groups attendee-experience data together, keeping factual content (topics, pain points) separate from reaction/feedback data.

### Decision: Icon selection
- **Decision**: `Star` for Demo Highlights, `ThumbsUp` for Attendee Reactions (already imported), `MessageCircle` for Feedback.
- **Rationale**: `ThumbsUp` is already imported and semantically correct. `Star` signals "highlights". `MessageCircle` distinguishes Feedback from the existing `MessageSquare` used for Topics/Small Talk.

## No NEEDS CLARIFICATION items — all resolved from existing code patterns.
