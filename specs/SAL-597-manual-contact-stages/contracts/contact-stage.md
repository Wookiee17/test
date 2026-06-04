# Contract: Contact Stage Update

**Feature**: SAL-597 | **Date**: 2026-06-03
Frontend ↔ SalesLife backend. This is the only network interface this feature introduces.

## Endpoint

```
PATCH ${API_BASE_URL}/F7C3A291/<contact-guid>[?<appVersionParam>]
```

- Endpoint constant: `UpdateContactStage = "F7C3A291"` (add to `src/lib/utils.ts`).
- `<contact-guid>` = `Contact.id`.
- `${API_BASE_URL}` from `config.apis.main` (the ticket's `/crm/...` path maps to this base).
- Append `getAppVersionParam()` to match sibling calls (verify necessity; harmless if ignored).

## Request

**Headers**

| Header | Value |
|---|---|
| `authToken` | `localStorage.getItem('authToken')` |
| `Content-Type` | `application/json` |

**Body** — one of:

```jsonc
// 1. Park / mark not-interested (removes outreach tasks server-side)
{ "stage": "grey" }

// 2. Manually pin an active stage (override stays in effect)
{ "stage": "green" }   // or "yellow" | "red"

// 3. Re-engage from grey (clear override, hand back to automation; colour is the seed)
{ "stage": "yellow", "manualOverride": false }   // or "green" | "red"
```

**Rules**

- `stage` ∈ `{ "green", "yellow", "red", "grey" }` — required.
- `manualOverride: false` is included **only** for case 3 (current stage is grey, rep picks an active colour).
- `outreachTypeId` is **never** sent (deferred — see spec User Story 3).
- No request is sent when the rep picks the stage the contact already shows.

## Response

- **2xx** → success. The frontend optimistically applied the change already; reconcile from the response body if it returns the updated contact (preferred), otherwise keep the optimistic value.
- **Non-2xx / network error** → the frontend reverts the displayed stage to its previous value and shows a destructive toast (FR-012, SC-006).
- Stage is a SalesLife-only property; the response MUST NOT imply any CRM mutation (FR-009).

## Read side (contacts list/detail responses)

The contact objects returned by `GetContacts` / `GetContactsPaginated` (`F4012DB6`) are expected to carry the persisted stage:

```jsonc
{
  // ...existing contact fields...
  "stage": "grey",            // optional; absent → no manual override
  "manualOverride": true       // optional
}
```

> **Verify (R2)**: confirm these exact field names against a live dev response. If different, map them to `stage` / `manualOverride` in the contact normalizer; the rest of the app consumes only the normalized names.

## Contract test scenarios (for E2E / manual verification)

| # | Given | Action (body) | Expect |
|---|---|---|---|
| C1 | active contact (derived red) | `{stage:"green"}` | dot turns green; persists on reload; survives recalc |
| C2 | any contact | `{stage:"grey"}` | dot turns grey; outreach task removed; appears under grey filter |
| C3 | grey contact | `{stage:"yellow",manualOverride:false}` | leaves grey; shown yellow; override cleared |
| C4 | contact showing green | pick green | no PATCH issued (no-op) |
| C5 | any contact, server 500 | `{stage:"red"}` | dot reverts to prior; error toast shown |
| C6 | any change | any | no CRM write observed |
