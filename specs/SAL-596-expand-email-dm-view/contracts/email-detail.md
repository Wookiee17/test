# Contract: CRM Email/Activity Detail API

**Feature**: SAL-596 | **Endpoint code**: `A8B9C0D1` | **Consumed by**: `activityApi.getEmailDetail`

## Request

```
GET {config.apis.main}/A8B9C0D1/{activity-uuid}
Headers:
  authToken: <localStorage 'authToken'>
```

- `{activity-uuid}` — the email timeline item's activity id (`activityId` → `id` → `raw.id`/`raw.Id`/`raw.microsoft_mail_id`). URL-encoded.
- No request body. No query params.
- Base URL comes from `config.apis.main` (env-driven) so it resolves correctly in **staging and production** (FR-011). No hardcoded URLs.

### Reference curl (from ticket)

```bash
curl -X GET "https://<base>/A8B9C0D1/<activity-uuid>" \
  -H "authToken: <token>"
```

## Response — 200 OK

JSON object containing the complete email body. Field name is normalized by the client accessor across these candidates (matching the existing `getEmailBody` list):

```jsonc
{
  // one or more of these will carry the full body:
  "body":      "…full email body (HTML or text)…",
  "htmlBody":  "…",
  "textBody":  "…",
  "content":   "…",
  // optional metadata (used only as fallback if list item lacks it):
  "subject":   "…",
  "from":      "…",
  "to":        "…"
  // casing variants (Body, HtmlBody, …) tolerated by the accessor
}
```

> **Verification (during /implement)**: confirm the actual body field name and whether content is HTML or text against a live staging response. The client accessor is a single centralized function; extend its candidate list if the live shape differs.

## Error responses

| Status | Client handling (FR-006, FR-012) |
|--------|----------------------------------|
| 401 | Auth failure — surfaced through existing global handling; modal shows error+retry. |
| 403 | Rep not permitted / non-attendee — inline access-denied message in the modal (not a generic error). |
| 404 | Activity not found / removed — "This message is no longer available." |
| 5xx / network | Error state with **Retry** action; rest of timeline stays usable. |

All non-2xx responses: `throw new Error(String(status))` and `captureApiError({ endpoint: '/A8B9C0D1', httpStatus, responseTimeMs })`, mirroring the existing `activityApi` methods.

## Client method (to add in `src/api/activityApi.ts`)

```ts
// GET A8B9C0D1/{activityId} — fetch full email/activity detail body
getEmailDetail: async (activityId: string): Promise<Record<string, unknown>> => {
  const startTime = Date.now();
  const res = await fetch(`${BASE}/A8B9C0D1/${encodeURIComponent(activityId)}`, {
    headers: { authToken: localStorage.getItem('authToken') || '' },
  });
  if (!res.ok) {
    captureApiError({ endpoint: '/A8B9C0D1', httpStatus: res.status, responseTimeMs: Date.now() - startTime });
    throw new Error(`${res.status}`);
  }
  return res.json();
},
```

## Idempotency / caching
- GET, side-effect-free, safe to retry.
- Cached client-side via TanStack Query key `['emailDetail', activityId]` for the session (SC-007).
