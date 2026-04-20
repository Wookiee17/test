# Research: Mac App Authentication Redirect

**Feature**: SAL-68 — Mac App Auth Redirect
**Date**: 2026-04-20
**Branch**: `feature/SAL-68-web-app-handle-mac-app-authentica`

---

## 1. Existing Auth Flow Inventory

### Decision
Four auth pages are in scope for modification. One new page must be created.

### Findings from Codebase Review

| File | Auth Method | Post-success navigation | Notes |
|------|------------|------------------------|-------|
| `src/pages/auth/Login.tsx` | Email entry point | Routes to Verify / SamlLoading / OAuthLoading | Checks existing token → redirects to `/vivi` |
| `src/pages/auth/Verify.tsx` | OTP / email | `navigate("/vivi")` | Already has Chrome extension intent check pattern |
| `src/pages/auth/SamlCallback.tsx` | SAML / Google SAML | `window.location.replace('/vivi')` | Already has Chrome extension intent check pattern |
| `src/pages/auth/OAuthLoading.tsx` | Google OAuth | `navigate("/vivi")` or `/auth/onboarding` | No existing extension check — must add |
| `src/pages/auth/ExtensionBridge.tsx` | (bridge, not auth) | Redirects to `chrome-extension://...#access_token=...` | Reference implementation for Mac app pattern |

### Rationale
The Chrome extension flow (`ExtensionBridge.tsx`) is the direct precedent for the Mac app flow. It uses `localStorage` keys to persist intent through multi-step auth flows that lose URL params (SAML). The Mac app flow follows the same pattern with a dedicated bridge page.

---

## 2. localStorage Intent Persistence Pattern

### Decision
Use `localStorage.setItem('mac_app_source', 'true')` as the intent flag.

### Rationale
- Mirrors the Chrome extension keys (`ext_redirect_uri`, `ext_state`, `ext_response_type`).
- `sessionStorage` was considered but rejected: SAML flows redirect through an external domain, which clears `sessionStorage` but preserves `localStorage`.
- Cookies were considered but rejected: adds complexity, no cross-domain requirement here.
- The flag is a simple boolean; no additional state (unlike the extension which needs `redirect_uri`/`state`/`response_type`) because the Mac app callback URL format is fixed: `saleslife://auth/callback?token=[TOKEN]`.

### Alternatives Considered
| Option | Verdict | Reason |
|--------|---------|--------|
| `sessionStorage` | Rejected | Cleared when SAML redirects to IdP domain |
| URL `state` param in SAML flow | Rejected | Requires backend SAML relay state support — out of scope (frontend-only) |
| Cookie | Rejected | Unnecessary complexity for same-origin flow |
| `localStorage` boolean | **Selected** | Simple, survives IdP redirect, consistent with existing extension pattern |

---

## 3. Custom Protocol Redirect Mechanism

### Decision
Use `window.location.href = 'saleslife://auth/callback?token=[TOKEN]'` from a dedicated `MacAppBridge.tsx` page.

### Rationale
- `window.location.href` is the standard approach for firing custom protocol URLs from the browser.
- A dedicated bridge page (mirroring `ExtensionBridge.tsx`) provides a clean place to handle both the redirect attempt and the fallback "Couldn't open the Mac app" message (FR-011).
- The bridge page fires the redirect, then uses a `setTimeout` + `document.addEventListener('visibilitychange')` pattern to detect if the browser navigated away (protocol handled) or stayed on the page (protocol not handled), then shows the fallback.

### Detecting Protocol Failure
Browsers do not expose a reliable success/failure callback for custom protocol redirects. Standard industry approach:
1. Fire `window.location.href = 'saleslife://...'`
2. Set a timeout (~2000ms)
3. If `document.hidden` becomes true (page lost focus because OS handed off to Mac app) → success
4. If page is still visible after timeout → show fallback message

### Alternatives Considered
| Option | Verdict | Reason |
|--------|---------|--------|
| Inline redirect (no bridge page) | Rejected | No clean place to render fallback message (FR-011) |
| `<a href="saleslife://...">` programmatic click | Rejected | Same as `window.location.href` but more complex; no benefit |
| Iframe trick | Rejected | Unreliable cross-browser; deprecated in modern browsers |

---

## 4. Bridge Page Entry Point

### Decision
Mac app opens `https://[domain]/auth/login?source=mac_app`. The `Login.tsx` page detects the parameter and handles both the fast path (existing token) and the normal login path.

### Rationale
- Aligns with the spec (FR-001: "web login page detects source parameter").
- The JTBD explicitly states `?source=mac_app` as the parameter name.
- Consistent with how the extension uses `?next=` on the login page for context.
- The Mac app does not need to know about `/auth/mac-bridge` — it just opens the login page.

### Flow Summary
```
Mac App
  └─ Opens: /auth/login?source=mac_app
       Login.tsx
         ├─ Token exists? → /auth/mac-bridge (FR-010 fast path)
         └─ No token → store mac_app_source=true → normal auth flow
              ├─ OTP  → Verify.tsx    → /auth/mac-bridge (on success)
              ├─ SAML → SamlCallback  → /auth/mac-bridge (on success)
              └─ OAuth→ OAuthLoading  → /auth/mac-bridge (on success)
                             MacAppBridge.tsx
                               ├─ fire saleslife://auth/callback?token=TOKEN
                               └─ timeout → "Couldn't open Mac app" fallback
```

---

## 5. Token Availability at Bridge Page

### Decision
Token is already in `localStorage` when `MacAppBridge.tsx` mounts — read it there.

### Rationale
All three auth callbacks (Verify, SamlCallback, OAuthLoading) already store `authToken` in `localStorage` before navigating. `MacAppBridge` simply reads `localStorage.getItem('authToken')` — no token passing via URL or state is needed.

---

## 6. Routing

### Decision
Add route `/auth/mac-bridge` in `App.tsx`, adjacent to `/auth/extension-bridge`.

### Files Requiring Changes
| File | Change Type | Description |
|------|-------------|-------------|
| `src/App.tsx` | Modify | Add `import MacAppBridge` + new `<Route path="/auth/mac-bridge">` |
| `src/pages/auth/MacAppBridge.tsx` | **Create new** | Bridge page: fires protocol redirect, shows fallback |
| `src/pages/auth/Login.tsx` | Modify | Detect `?source=mac_app`, store intent, handle fast path |
| `src/pages/auth/Verify.tsx` | Modify | Check `mac_app_source` after OTP success → route to bridge |
| `src/pages/auth/SamlCallback.tsx` | Modify | Check `mac_app_source` after SAML success → route to bridge |
| `src/pages/auth/OAuthLoading.tsx` | Modify | Check `mac_app_source` after OAuth success → route to bridge |
