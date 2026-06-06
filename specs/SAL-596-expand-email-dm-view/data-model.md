# Phase 1 Data Model: Expand email & DM full view

**Feature**: SAL-596 | **Date**: 2026-06-06

This is a frontend-only feature; "data model" here describes the client-side types and state, not a database schema. No persistence changes (no IndexedDB, no localStorage, no DB migrations).

## Existing types (reused — see [timeline/types.ts](../../src/components/contact/timeline/types.ts))

### EmailPayload (timeline email item)
- `id: string` — normalized email id; **primary candidate for `<activity-uuid>`**
- `subject`, `from`, `receivedAt`, `bodyPreview`, `hasAttachments`, `replyCount`, `direction`, `providerId`
- `raw: RawEmail` — full source record; fallback id fields: `raw.id` / `raw.Id` / `raw.microsoft_mail_id`

### InteractionPayload (timeline DM/call/note/… item)
- `interactionType: string` — `'dm' | 'directmessage' | 'message' | 'call' | …`
- `activityText?: string` — **full DM text already present** (rendered with `line-clamp-2`)
- `sourceLabel`, `providerId`, `activityId?`, `isManual?`, `raw`

## New type: EmailDetail (detail-API response, client view)

Returned by `activityApi.getEmailDetail`. Shape is normalized from the `A8B9C0D1` response (see [contracts/email-detail.md](./contracts/email-detail.md)).

| Field | Type | Notes |
|-------|------|-------|
| `body` | `string` | Complete email body. May be HTML or plain text. Accessor checks `body` / `htmlBody` / `Body` / `HtmlBody` / `textBody` / `content` (casing variants), matching the existing `getEmailBody` candidate list. |
| `isHtml` | `boolean` (derived) | Whether `body` contains HTML markup (heuristic: presence of `<…>` tags). Drives sanitized-HTML vs `whitespace-pre-wrap` plain-text rendering. |
| `subject?` | `string` | Optional; modal already has subject from the list item. |
| `from?`, `to?` | `string` | Optional; fallback to list-item values. |
| `raw` | `Record<string, unknown>` | Untouched response for forward-compat. |

> The exact response field names are confirmed against a live response during `/implement` (see plan Open verification items). The accessor is centralized so a mismatch is a one-line fix.

## Client state (no storage)

### Email modal (ContactTimelineFeed)
- `selectedEmail: RawEmail | null` — existing; drives modal open + supplies the lookup id.
- `useEmailDetail(activityId, { enabled })` → `{ data, isLoading, isError, refetch }` (TanStack Query). Cache key `['emailDetail', activityId]`; cached for the session (SC-007).
- Render gating: body shown only while modal open AND query corresponds to `selectedEmail`'s id (FR-013).

### DM inline expand (TimelineInteractionItem)
- `expanded: boolean` — per-item local `useState`, default `false`.
- `isClamped: boolean` — derived from a `ref` measurement (`scrollHeight > clientHeight`), determines whether the Show more/less toggle renders (FR-009).
- Each item owns its own state → independence (FR-008).

## State transitions

### Email full view
```
closed ──open modal──▶ loading ──success──▶ showing full body (cached)
                          │                         │
                          └──error──▶ error+retry ──retry──▶ loading
showing/loading ──close──▶ closed   (late response ignored — FR-013)
re-open same email ──▶ showing full body (cache hit, no fetch — SC-007)
```

### DM entry
```
collapsed (line-clamp-2) ──Show more──▶ expanded (full text)
expanded ──Show less──▶ collapsed
(toggle rendered only when isClamped === true)
```

## Validation rules
- `activity-uuid` must be non-empty before issuing the detail request; if absent, skip the fetch and show "No content available." (edge case).
- Sanitize `body` with DOMPurify before any HTML render (FR-003).
- Empty/missing body after fetch → "No content available." (edge case).
- 403 → access-denied inline message; 404 → "This message is no longer available." (FR-012).
