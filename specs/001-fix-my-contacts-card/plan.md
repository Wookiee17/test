# Implementation Plan: Fix My Contacts Card Styling

**Branch**: `001-fix-my-contacts-card` | **Date**: 2026-03-26 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-fix-my-contacts-card/spec.md`

## Summary

The `CompanyContactsCard` (My Contacts) in the Prospecting Intelligence tab looks visually different from sibling cards like `RecentOrgChangesCard` and `CompanyEmailsCard`. The differences are:

1. The header uses `text-sm font-semibold` while sibling cards use `text-xs font-semibold`
2. The header has a `border-b border-teams-border` divider that creates a table-like separator not present in other cards

Fix: Remove the `border-b` from the header and change the title to `text-xs font-semibold` to match the established card pattern.

## Technical Context

**Language/Version**: TypeScript 5, React 18
**Primary Dependencies**: Tailwind CSS 3
**Storage**: N/A
**Testing**: Visual inspection
**Target Platform**: Web browser
**Project Type**: React SPA
**Constraints**: No structural changes — only CSS class modifications
**Scale/Scope**: 2 class attribute changes in `CompanyContactsCard.tsx`

## Constitution Check

- No new dependencies
- No structural/logic changes
- Pure styling alignment

## Project Structure

### Source Code

```text
src/components/company/
└── CompanyContactsCard.tsx    # Target file — 2 class changes
```

## Phase Design

### Phase 1 — Fix header title font size (P1)

Change `<span className="text-sm font-semibold text-foreground">` to `<span className="text-xs font-semibold text-foreground">`.

### Phase 2 — Remove header border separator (P1)

Change `<div className="flex items-center justify-between px-4 py-3 border-b border-teams-border">` to `<div className="flex items-center justify-between px-4 py-3">`.

## Implementation Verification

**Sibling card pattern**: `bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4` with `text-xs font-semibold` title and no internal header border.

**After fix**: My Contacts header title matches `text-xs font-semibold`, no horizontal divider below the header — consistent with other intelligence cards.
