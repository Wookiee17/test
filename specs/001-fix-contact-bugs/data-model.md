# Data Model: Fix Contact Page Bugs

**Branch**: `001-fix-contact-bugs` | **Date**: 2026-03-12

## Overview

No data model changes required. All three bugs are UI/presentation layer fixes.

## Existing Entities (Reference Only)

### ContactData
- Contains `fun_fact_city` and `fun_fact_college` as `Record<string, string>` objects
- Passed as `data` prop to `ContactIcebreakersCard`
- Fetched via API endpoint `74683A13`

### Icebreakers (Conversation Starters)
- Fetched independently via GoLang API endpoint `773F2795`
- Returns `{ data: { summary: string[] } }` on success
- Returns `{ success: false, status_code: number, error_code: string }` on failure
- Cached in IndexedDB via `useContactCardData` hook with key `contactId:icebreakers`

### Ask Vivi Attached Files
- Stored in React state as `File[]` via `attachedFiles` / `setAttachedFiles`
- Managed by `addFiles`, `removeAttachedFile` callbacks
- Currently cleared on submit but not sent to API

## Changes

None — all fixes are behavioral (error handling, conditional rendering, event handling). No schema, entity, or data flow changes.
