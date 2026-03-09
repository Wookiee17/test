# Data Model: Miscellaneous UI Fixes (Batch 2)

**Feature**: 001-misc-ui-fixes
**Date**: 2026-03-09

## Summary

No data model changes required. All fixes are purely presentational (UI-only).

## New Component Props (Fix 8 - Meeting Collapse)

The following props need to be threaded through the component chain:

- `onToggleMeetingList?: () => void` — Callback to toggle meeting list visibility
- `isMeetingListCollapsed?: boolean` — Current collapsed state of the meeting list

These are transient UI state props, not persisted data.
