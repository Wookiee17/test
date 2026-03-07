# Data Model: Clear Contact Page State on Direct Navigation

**Date**: 2026-03-07
**Feature**: 001-clear-contact-state

## Overview

No new entities or data model changes are introduced. This fix only affects in-memory React state variables within `Dashboard.tsx`.

## Affected State Variables

| State Variable | Type | Default | Cleared To | Purpose |
|---------------|------|---------|------------|---------|
| `selectedContact` | `string \| null` | `null` | `null` | Display name of selected contact |
| `selectedContactId` | `string \| null` | `null` | `null` | ID of currently active contact |
| `selectedContactEmail` | `string \| undefined` | `undefined` | `undefined` | Email of selected contact |
| `selectedContactPhone` | `string \| undefined` | `undefined` | `undefined` | Phone of selected contact |
| `selectedSecondaryItem` | `string \| null` | `null` | `null` | Secondary panel identifier (contact ID when contact is active) |

## State Lifecycle

```
Navigation to /c (base route):
  Before fix: State persists from previous navigation → contact pre-loads
  After fix:  State cleared to defaults → clean empty page

Navigation to /c/:contactId:
  No change: State populated from URL params → contact loads correctly
```

## Downstream Dependencies

- `ContactTabularView` reads `selectedContactId` to fetch and display contact data from IndexedDB cache
- `TabManager` uses `selectedSecondaryItem` to determine active panel
- Clearing these variables causes both components to render their default/empty states
