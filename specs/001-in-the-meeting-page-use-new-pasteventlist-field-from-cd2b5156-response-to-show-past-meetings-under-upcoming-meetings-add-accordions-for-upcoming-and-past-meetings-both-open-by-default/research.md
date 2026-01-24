# Research: Meeting List Past & Upcoming Accordions

## Decisions

### Decision 1: Use existing UI accordion component

- Decision: Use the existing `src/components/ui/accordion.tsx` component for the Upcoming/Past meeting groups.
- Rationale: Keeps UI consistent with the project’s existing shadcn/radix component set and avoids introducing new UI primitives.
- Alternatives considered:
  - Use custom show/hide state with plain divs (rejected: reinvents a common pattern and risks inconsistent behavior).

### Decision 2: Treat `pastEventList` as a list of the same Event shape

- Decision: Parse `pastEventList` (when present) as an array of `Event` items and reuse the existing `convertEventToMeetingModel` mapping.
- Rationale: Minimizes duplicate rendering/mapping logic and reduces risk of divergence between upcoming and past meeting rows.
- Alternatives considered:
  - Create a separate mapping function for past meetings (rejected: unnecessary unless the API contract differs).

### Decision 3: Default both accordions to open

- Decision: Render the accordion as `type="multiple"` with both items expanded by default.
- Rationale: Matches the requested UX: both sections open on initial load.
- Alternatives considered:
  - Single-open accordion (rejected: contradicts requirement).

## Open Questions

- None. The implementation can proceed using safe fallbacks when `pastEventList` is missing/empty.
