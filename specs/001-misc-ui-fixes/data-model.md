# Data Model: Miscellaneous UI Fixes

**Feature**: 001-misc-ui-fixes
**Date**: 2026-03-09

## Summary

No data model changes required. All fixes are purely presentational (UI-only).

## Existing Entities Referenced (read-only)

### Person (OrgChart)

- `id`: Unique identifier
- `fullName`: Display name
- `title`: Job title
- `managerId`: Reference to manager's Person id (used to compute `directReports`)

### DirectReports (derived)

- Computed by filtering `orgChartData.data` where `managerId === person.id`
- No persistence — calculated on each modal render
- New UI state: `showAllReports` (boolean, local component state, defaults to `false`, resets on person change)
