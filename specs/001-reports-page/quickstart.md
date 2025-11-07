# Quickstart: Reports Page

This guide helps developers implement and verify the Reports page feature.

## Prerequisites
- Branch: `001-reports-page`
- Spec: `./spec.md`
- Plan: `./plan.md`

## Implementation Outline

1. Route & Navigation
- Add a route `/reports` wired to the Reports page component.
- Hook sidebar "Reports" item to navigate to `/reports`.

2. Card Gating
- Fetch `/2EAE28A9` to determine enabled cards.
- Render only enabled cards; do not call APIs for hidden cards.

3. Date Range State (UTC)
- Global range selector: daily, weekly, monthly, custom.
- Default: weekly (last 7 days, UTC).
- Compute `from`/`to` in UTC; validate `from <= to`.

4. Data Fetching
- Read `BASE_URL` and `authToken` from localStorage (consistent with app).
- For each enabled card, call its endpoint with `range/from/to`.
- Total DMs: dual fetch (with range for KPI, no-range for compact trend).
- Parallelize requests; independent loading/error/empty states per card.

5. Charts & Accessibility
- Use theme tokens only (dark/light) with AA contrast.
- Label axes/units/timezones (UTC) and provide screen-reader summaries.
- Keyboard operable filters and controls.

## Verification Checklist
- Navigates to `/reports` from sidebar and renders content.
- Hidden cards do not trigger network calls.
- Date range changes update all visible cards (params included).
- KPI + compact trend rendered for Total DMs.
- Charts follow Analytics & Reporting Governance.
- Loading, error, and empty states per card function independently.

## Troubleshooting
- If no cards enabled → show page-level empty state.
- Token missing/expired → redirect via existing auth guard.
- Large datasets → consider Top N + "View All" link.
