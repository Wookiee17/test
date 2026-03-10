# Data Model: Help & Support Dialog

**Date**: 2026-03-10 | **Branch**: `001-help-support-dialog`

## Entities

### SupportMessage

Represents a single support request submitted by a user through the dialog.

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| to | string | Yes | Fixed: "support@saleslife.ai" | Recipient email (read-only) |
| subject | string | Yes | Non-empty, max 200 chars | Subject line, pre-filled with "<DisplayName> says - " |
| body | string | Yes | Non-empty, max 5000 chars | Message body (plain text) |
| replyTo | string | No | Valid email format | User's email for replies |
| attachment | File | No | Max 10MB; types: pdf, doc, docx, xls, xlsx, png, jpg, gif, txt, csv | Optional file attachment |

### UserContext (read-only, from session)

Contextual user data sourced from localStorage/profile, used to populate form defaults.

| Field | Source | Fallback | Description |
|-------|--------|----------|-------------|
| displayName | `profileData?.displayName` | "User" | Used in subject prefix |
| email | `localStorage.getItem('email')` | omitted | Used as replyTo |

## State Transitions

The SupportDialog has a simple linear state flow:

```
CLOSED → OPEN (idle) → SENDING → SUCCESS → CLOSED
                     → ERROR → OPEN (idle, retry)
```

| State | Trigger | Behavior |
|-------|---------|----------|
| CLOSED | Click help icon / navigate to `/support` | Dialog opens, form initialized with defaults |
| OPEN (idle) | Form is ready | User can edit fields, attach file, send |
| SENDING | Click "Send" (validation passes) | Send button disabled, spinner shown |
| SUCCESS | API returns success | Toast shown, dialog closes, form cleared |
| ERROR | API returns error | Error toast shown, form preserved, user can retry |
| CLOSED | Click X / press Escape | Dialog closes, form discarded |

## Relationships

- `SupportMessage.replyTo` is derived from `UserContext.email`
- `SupportMessage.subject` default is derived from `UserContext.displayName`
- No database persistence on the frontend — message is sent to API and forgotten
