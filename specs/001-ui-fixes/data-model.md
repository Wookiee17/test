# Data Model: UI Fixes – Release Notes Version, Team Pills Layout, LinkedIn Window

**Date**: 2026-04-07
**Branch**: `001-ui-fixes`

> No new data models or API changes are introduced by this feature. All three fixes are purely UI/behavioral changes to existing components. This document describes the relevant existing data shapes consumed by each affected component.

---

## Fix 1: Release Notes — `WhatsNewNote`

**Component**: `WhatsNewCard.tsx`

| Field | Type | Description |
|-------|------|-------------|
| `version` | `string \| undefined` | Version string displayed in modal header (e.g. `"v1.3.12-production"`). **No longer rendered in the UI after this fix.** |
| `title` | `string` | Release title shown on the left side of the header (unchanged) |
| `content` | `string` | Release note body content (unchanged) |

**State transition**: No change. The `version` field remains in the data — only its display is suppressed.

---

## Fix 2: Team Pills — Owner Fields

These fields already exist on the respective entity types. No model changes required.

### Contact (`ContactListSimple.tsx`)

| Field | Type | Condition for pill display |
|-------|------|---------------------------|
| `ownerName` | `string \| undefined` | Must be truthy |
| `ownerUserId` | `string \| undefined` | Must differ from `currentUserId` |
| `isTeamManager` | `boolean` (context) | Must be `true` |

### Deal (`DealList.tsx`)

| Field | Type | Condition for pill display |
|-------|------|---------------------------|
| `ownerName` | `string \| undefined` | Must be truthy |
| `ownerUserId` | `string \| undefined` | Must differ from `currentUserId` |
| `isTeamManager` | `boolean` (context) | Must be `true` |

### Company (`CompanyListSimple.tsx`)

| Field | Type | Condition for pill display |
|-------|------|---------------------------|
| `ownerName` | `string \| undefined` | Must be truthy |
| `ownerUserId` | `string \| undefined` | Must differ from `currentUserId` |
| `isTeamManager` | `boolean` (context) | Must be `true` |

**Layout change only** — no field additions, no API changes.

---

## Fix 3: LinkedIn URL — Contact

**Component**: `ContactListSimple.tsx`

| Field | Type | Description |
|-------|------|-------------|
| `linkedin` | `string \| undefined` | LinkedIn profile handle or full URL. If it doesn't start with `http`, it's prefixed with `https://linkedin.com/in/`. |

**Behavioral change only** — the URL construction logic is unchanged. Only the `window.open` call target changes from `'_blank'` to a named window with explicit features.

---

## No External Contracts

This feature has no external API contracts, no new endpoints, and no schema migrations. See `contracts/` — empty (not applicable).
