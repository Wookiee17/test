# Implementation Plan: Show Data Cards When No LinkedIn URL

**Branch**: `001-no-linkedin-data-cards` | **Date**: 2026-02-24 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-no-linkedin-data-cards/spec.md`

## Summary

Remove the `activeTab === "prospecting intelligence"` condition from the InteractionHistoryCard and ContactPastMeetingsCard rendering in the no-LinkedIn/no-contactData code path of ContactTabularView.tsx. This ensures these cards display on all tabs when a contact lacks a LinkedIn URL, provided data exists.

## Technical Context

**Language/Version**: TypeScript / React 18
**Primary Dependencies**: React, Masonry layout, existing InteractionHistoryCard and ContactPastMeetingsCard components
**Storage**: N/A (uses existing API endpoints)
**Testing**: Manual visual verification
**Target Platform**: Web (Teams extension)
**Project Type**: Web application (React SPA)
**Performance Goals**: N/A (no new API calls; components already handle their own data fetching)
**Constraints**: Must not affect the rendering of contacts WITH LinkedIn data
**Scale/Scope**: Single file change in ContactTabularView.tsx

## Project Structure

### Documentation (this feature)

```text
specs/001-no-linkedin-data-cards/
├── spec.md
├── plan.md              # This file
├── checklists/
│   └── requirements.md
└── tasks.md
```

### Source Code (affected files)

```text
src/components/contact/ContactTabularView.tsx   # Only file modified
```

**Structure Decision**: This is a minimal conditional logic change in a single existing file. No new files, components, or APIs needed.

## Implementation Approach

### Current State (lines ~2445-2464 in ContactTabularView.tsx)

The no-LinkedIn code path (when `contactData === null && !externalLoading`) renders a Masonry grid with:
1. ContactBasicInfoCard - always shown
2. ContactInfoCard - always shown (with "Add a LinkedIn URL" prompt)
3. InteractionHistoryCard - **only when** `activeTab === "prospecting intelligence"`
4. ContactPastMeetingsCard - **only when** `activeTab === "prospecting intelligence"`

### Target State

Remove the `activeTab === "prospecting intelligence"` guard from items 3 and 4 above, so they render on any active tab (still gated by contactCards configuration and data availability).

### Changes

**File**: `src/components/contact/ContactTabularView.tsx`

**Change 1** (~line 2446): Remove `activeTab === "prospecting intelligence" &&` from InteractionHistoryCard condition block.

**Change 2** (~line 2458): Remove `activeTab === "prospecting intelligence" &&` from ContactPastMeetingsCard condition block.

Both cards already handle their own empty-state rendering (returning `null` when no data), so no additional guards are needed.

## Complexity Tracking

No constitution violations. This is a minimal 2-line conditional removal.
