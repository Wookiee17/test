# Contract: Mac App Custom Protocol URL

**Feature**: SAL-68
**Date**: 2026-04-20
**Parties**: Web App (producer) ↔ Mac App (consumer)

---

## Protocol URL Format

```
saleslifeai://auth/callback?token=[SESSION_TOKEN]
```

### Components

| Component | Value | Required | Notes |
|-----------|-------|----------|-------|
| Scheme | `saleslife` | Yes | Registered by Mac app on the OS at install time |
| Host | `auth` | Yes | Fixed — not a real host, part of the path structure |
| Path | `/callback` | Yes | Fixed — Mac app registers handler for this path |
| `token` | Opaque string | Yes | The `authToken` value from `localStorage` (backend-issued session token ID) |

### Example

```
saleslifeai://auth/callback?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## Trigger Conditions

The web app fires this URL **only** when ALL of the following are true:

1. `mac_app_source` is present in `localStorage` (login was initiated from Mac app)
2. Authentication has completed successfully (token is in `localStorage`)
3. The browser is on the `MacAppBridge` page (`/auth/mac-bridge`)

---

## Web App Responsibilities

- Construct the URL with the `token` query parameter using the value of `localStorage.getItem('authToken')`
- Fire via `window.location.href = 'saleslifeai://auth/callback?token=[TOKEN]'`
- Clear `mac_app_source` from `localStorage` before firing (prevent re-use)
- If the OS does not handle the URL within 2500ms (user is still on the page), display fallback UI

---

## Mac App Responsibilities

- Register the `saleslifeai://` URL scheme with the OS at install time
- Handle `saleslifeai://auth/callback` in the app's URL scheme handler
- Extract the `token` query parameter and use it to establish the user session
- Handle the case where the token is invalid or expired by prompting re-authentication

---

## Versioning

This is v1 of the contract. If additional fields are required in future (e.g., `orgId`, `userId`), both parties must agree and the web app implementation must be updated to include them. The current contract is token-only by explicit decision (clarification session 2026-04-20).

---

## Security Notes

- The token is transmitted in a URL query parameter to a custom protocol handler — it is not transmitted over the network
- The URL may appear in browser history; this is acceptable for the current use case
- The Mac app must treat the token as a secret and not log it
- Token validity and expiry are enforced by the backend; the Mac app should handle 401 responses gracefully
