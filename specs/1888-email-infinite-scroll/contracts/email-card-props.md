# Component Interface Contracts: Email Cards

**Date**: 2026-02-27 | **Feature**: 1888-email-infinite-scroll

---

## ContactEmailsCard

**File**: `src/components/contact/cards/ContactEmailsCard.tsx`

```typescript
interface ContactEmailsCardProps {
  contactEmail?: string;      // Primary email address. If undefined → empty state shown.
  contactEmails?: string[];   // Additional email addresses for the same contact.
                              // Deduped against contactEmail before query.
}
```

**Behaviour contract** (unchanged props, changed internals):
- First render: loads page 1 from `F9F0A1B2`
- Subsequent renders with same props: restores from session cache
- Prop change (`contactEmail` or `contactEmails`): full reset, fetch page 1 fresh
- Internal scroll container: 440px fixed height, `overflow-y: auto`
- Emits no events / callbacks — self-contained

---

## CompanyEmailsCard

**File**: `src/components/cards/CompanyEmailsCard.tsx`

```typescript
interface CompanyEmailsCardProps {
  domain?: string;    // Company domain (e.g. "acme.com"). If undefined → empty state shown.
}
```

**Behaviour contract**:
- First render: loads page 1 from `C0A9B1D2`
- Subsequent renders with same props: restores from session cache
- Prop change (`domain`): full reset, fetch page 1 fresh
- Internal scroll container: 440px fixed height, `overflow-y: auto`
- Emits no events / callbacks — self-contained

---

## API Contracts (consumed, not owned)

| Endpoint | Method | Auth Header | Pagination Params | Response |
|----------|--------|-------------|-------------------|----------|
| `F9F0A1B2` | GET | `authToken` | `page`, `pageSize=20` | `{ emails: RawEmail[], hasMore: boolean }` |
| `C0A9B1D2` | GET | `authToken` | `page`, `pageSize=20` | `{ emails: RawEmail[], hasMore: boolean }` |
| `A3D4C5E6` | GET | `authToken` | `emailId` | `EmailAttachment[]` or envelope |
| `B7C8D9E0` | GET | `authToken` | `emailId`, `attachmentId`, `providerId` | Binary blob |

No changes to any API contract — all endpoints are consumed as-is.
