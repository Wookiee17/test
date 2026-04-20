# Data Model: Mac App Authentication Redirect

**Feature**: SAL-68
**Date**: 2026-04-20

---

## Entities

### 1. Mac App Source Intent

**What it is**: A browser-session flag that records the knowledge that the current login was initiated by the Mac app. Persisted in `localStorage` so it survives external IdP redirects (SAML) that clear navigation state.

| Field | Type | Values | Description |
|-------|------|--------|-------------|
| `mac_app_source` | `string \| null` | `"true"` or absent | Present = login initiated from Mac app. Absent = standard web login. |

**Lifecycle**:
```
SET   → Login.tsx detects ?source=mac_app on page load
READ  → MacAppBridge.tsx, Verify.tsx, SamlCallback.tsx, OAuthLoading.tsx
CLEAR → Immediately after use (before routing to /auth/mac-bridge), or on auth failure fallback
```

**Validation rules**:
- Only set when `?source=mac_app` is explicitly present in the URL
- Must be cleared after a single use (FR-008) — never reused across sessions
- If absent when auth completes, standard web flow applies (FR-004)

---

### 2. Session Token

**What it is**: The authentication credential issued by the backend upon successful login. Already exists in the codebase — no new fields. Passed to the Mac app via the custom protocol URL.

| Field | Type | Storage | Description |
|-------|------|---------|-------------|
| `authToken` | `string` | `localStorage` | Opaque token ID from backend `data.token.id`. Already set by all auth callbacks before navigation. |

**Usage in this feature**:
- Read by `MacAppBridge.tsx` to construct `saleslife://auth/callback?token=[authToken]`
- Read by `Login.tsx` fast path (FR-010): if present alongside `mac_app_source`, skip login entirely

**No changes to this entity** — existing token format and storage key are used as-is.

---

### 3. Custom Protocol Redirect URL

**What it is**: The constructed URL that hands control from the browser back to the Mac app.

| Component | Value | Notes |
|-----------|-------|-------|
| Protocol | `saleslife://` | Registered by the Mac app on the OS |
| Path | `auth/callback` | Fixed — agreed contract with Mac app |
| Query param | `token=[SESSION_TOKEN]` | Token only (clarified in session 2026-04-20) |

**Full format**: `saleslife://auth/callback?token=[SESSION_TOKEN]`

**Construction**: Built in `MacAppBridge.tsx` using `localStorage.getItem('authToken')`.

**Validation rules**:
- Must only be constructed when `authToken` is present and non-empty
- If `authToken` is absent when bridge page mounts → redirect to `/auth/login` (safety guard)

---

## State Transitions

```
[Mac App Opens Browser]
        │
        ▼
[/auth/login?source=mac_app]
        │
        ├─ Token exists → mac_app_source set/confirmed → [/auth/mac-bridge]
        │
        └─ No token → mac_app_source=true stored
               │
               ├─ OTP flow  → [/auth/verify] → success → clear flag → [/auth/mac-bridge]
               │                                        → failure → flag remains (user retries)
               │
               ├─ SAML flow → [IdP] → [/auth/callback] → success → clear flag → [/auth/mac-bridge]
               │                                        → failure → flag remains, redirect to login
               │
               └─ OAuth     → [/auth/oauth-loading] → success → clear flag → [/auth/mac-bridge]
                                                     → failure → flag remains, error shown

[/auth/mac-bridge]
        │
        ├─ saleslife:// handled by OS → Mac app receives token
        │
        └─ saleslife:// NOT handled → "Couldn't open Mac app" fallback shown
```

---

## localStorage Key Summary

| Key | Owner | Set by | Read by | Cleared by |
|-----|-------|--------|---------|------------|
| `mac_app_source` | This feature | `Login.tsx` | `Verify.tsx`, `SamlCallback.tsx`, `OAuthLoading.tsx` | All three (on success) |
| `authToken` | Existing | `Verify.tsx`, `SamlCallback.tsx`, `OAuthLoading.tsx` | `MacAppBridge.tsx`, `Login.tsx` | Existing logout logic |
