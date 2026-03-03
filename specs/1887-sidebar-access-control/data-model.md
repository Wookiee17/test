# Data Model: Sidebar Access Control

**Date**: 2026-02-26
**Branch**: `1887-sidebar-access-control`

## Overview

No new data entities are introduced. This feature extends an existing client-side routing guard and fixes a field reference. The data model documents the existing entities involved.

## Entities

### MenuItem (existing — no changes)

Returned by the permissions API (9777BE8E / GET_MENU_ITEMS).

| Field | Type | Description |
|-------|------|-------------|
| id | string (UUID) | Unique identifier |
| name | string | Display name used for sidebar label and access matching |
| moduleId | string (UUID) | Parent module grouping |
| description | string | Human-readable description |
| showSequence | number | Display order within module group |
| hasSecondaryView | boolean | Whether the item has a secondary/detail view |
| first | boolean | Permission flag for first role tier |
| second | boolean | Permission flag for second role tier |
| third | boolean | Permission flag for third role tier |
| fourth | boolean | Permission flag for fourth role tier |
| orgId | string (UUID) | Organization this item belongs to |

### RouteToMenuMapping (new logical mapping — no persistent storage)

Maps application URL paths to their required menu item name for access control.

| Route Path | Required Menu Item Name | Notes |
|------------|------------------------|-------|
| `/c`, `/c/*`, `/contacts` | Contacts | Already mapped |
| `/a`, `/a/*`, `/companies` | Companies | Already mapped |
| `/d`, `/d/*`, `/deals` | Deals | Already mapped |
| `/m`, `/m/*`, `/meetings` | Meetings | Already mapped |
| `/s`, `/s/*`, `/success` | Success | Already mapped |
| `/sb`, `/sb/*`, `/soundbites` | SoundBites | Already mapped |
| `/integrations` | Integrations | Already mapped |
| `/myintegrations` | My Integrations | Already mapped |
| `/dms`, `/dm-templates` | DM | Already mapped |
| `/email-templates` | Email Templates | Already mapped |
| `/playbooks` | Playbooks | Already mapped |
| `/battlecards` | Battle cards | Already mapped |
| `/reports` | Reports | Already mapped |
| `/my-files` | My files | Already mapped |
| `/content-manager` | Content manager | Already mapped |
| `/prompts` | Prompts | Already mapped |
| `/users` | Users | **NEW** |
| `/roles`, `/handover` | Roles | **NEW** |
| `/customers` | Customers | **NEW** |
| `/battlecardtemplates` | Battle card template | **NEW** |
| `/managebattlecards` | Manage battle cards | **NEW** |
| `/groups` | Knowledge base groups | **NEW** |
| `/knowledgebase` | Knowledge base | **NEW** |

### FeatureViewType (existing — field usage fix only)

Used when saving customer feature toggle configuration via DE5BC846 API.

| Field | Type | Description |
|-------|------|-------------|
| featureId | string (UUID) | Associated feature |
| viewTypeId | string (UUID) | View type identifier |
| viewTypeName | string | **Correct source** for API payload `ViewTypeName` |
| cardId | string (UUID) | Associated card |
| cardName | string | Card display name (NOT the view type name) |
| isAssigned | boolean | Whether this view type is assigned to the customer |

**Bug**: The API payload was using `cardName` for `ViewTypeName`. Fix: use `viewTypeName`.

## State Transitions

None. The access check is stateless — it evaluates on each route change.

## Validation Rules

- Route matching is prefix-based (`path.startsWith(...)`)
- Menu name comparison is case-insensitive (both sides `.trim().toLowerCase()`)
- Public routes (`/dashboard`, `/vivi`, `/`) bypass the check entirely
- Check is deferred until `hasMenuLoaded === true`
