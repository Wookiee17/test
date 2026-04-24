# Quickstart: Mac App Authentication Redirect (SAL-68)

**Branch**: `feature/SAL-68-web-app-handle-mac-app-authentica`
**Date**: 2026-04-20

---

## What We're Building

When the Mac app opens the web login page with `?source=mac_app`, the web app detects this, authenticates the user normally, and then redirects the browser to `saleslife://auth/callback?token=[TOKEN]` instead of the web dashboard. A new `MacAppBridge.tsx` page handles the final redirect and shows a fallback if the Mac app isn't installed.

---

## Files to Create

### `src/pages/auth/MacAppBridge.tsx` (NEW)

The bridge page. Fires the `saleslife://` redirect and handles the fallback. Mirrors `ExtensionBridge.tsx` in structure.

**Key behaviour**:
- Mount → read `authToken` from `localStorage`
- If no token → `navigate('/auth/login', { replace: true })`
- Fire: `window.location.href = 'saleslife://auth/callback?token=[TOKEN]'`
- Show: "Returning to SalesLife Mac app..." (Loader2 spinner, same as `SamlLoading.tsx`)
- After 2500ms: if page still visible → show fallback with "Couldn't open the Mac app" and retry button
- Retry button: fires `window.location.href` again

---

## Files to Modify

### 1. `src/App.tsx`

Add import and route adjacent to the extension-bridge route (line ~106):

```tsx
// ADD import
import MacAppBridge from "./pages/auth/MacAppBridge";

// ADD route (after extension-bridge route)
<Route path="/auth/mac-bridge" element={<MacAppBridge />} />
```

---

### 2. `src/pages/auth/Login.tsx`

Add two `useEffect` hooks (or merge into existing ones):

**Effect 1** — Store intent:
```tsx
useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  if (params.get('source') === 'mac_app') {
    localStorage.setItem('mac_app_source', 'true');
  }
}, []);
```

**Effect 2** — Fast path (existing token + mac_app intent):
```tsx
useEffect(() => {
  const token = localStorage.getItem('authToken');
  const macSource = localStorage.getItem('mac_app_source');
  if (token && macSource) {
    navigate('/auth/mac-bridge', { replace: true });
  }
}, [navigate]);
```

> Note: The existing `useEffect` that redirects to `/vivi` when token exists should be updated to check for `mac_app_source` first, or the fast-path effect should run before it.

---

### 3. `src/pages/auth/Verify.tsx`

Insert after the `extRedirectUri` block (around line 190), before `navigate("/vivi")`:

```tsx
// Mac app redirect
const macSource = localStorage.getItem('mac_app_source');
if (macSource) {
  localStorage.removeItem('mac_app_source');
  navigate('/auth/mac-bridge', { replace: true });
  return;
}
```

---

### 4. `src/pages/auth/SamlCallback.tsx`

Insert after the `extRedirectUri` block (around line 147), before `toast` and `setTimeout`:

```tsx
// Mac app redirect
const macSource = localStorage.getItem('mac_app_source');
if (macSource) {
  localStorage.removeItem('mac_app_source');
  window.location.replace('/auth/mac-bridge');
  return;
}
```

---

### 5. `src/pages/auth/OAuthLoading.tsx`

Insert after `localStorage.setItem("isEnrichmentDone", ...)` block (around line 100), before onboarding/vivi navigation:

```tsx
// Mac app redirect
const macSource = localStorage.getItem('mac_app_source');
if (macSource) {
  localStorage.removeItem('mac_app_source');
  navigate('/auth/mac-bridge', { replace: true });
  return;
}
```

---

## Testing Scenarios

### Manual Test Matrix

| Scenario | Setup | Expected Result |
|----------|-------|-----------------|
| OTP login — Mac app source | Open `/auth/login?source=mac_app`, complete OTP | Browser fires `saleslife://auth/callback?token=...` |
| SAML login — Mac app source | Open `/auth/login?source=mac_app`, complete SAML | Browser fires `saleslife://auth/callback?token=...` |
| Google OAuth — Mac app source | Open `/auth/login?source=mac_app`, complete OAuth | Browser fires `saleslife://auth/callback?token=...` |
| Existing token — Mac app source | Have valid token, open `/auth/login?source=mac_app` | Immediately routes to bridge, fires protocol URL |
| Web login — no source param | Open `/auth/login`, complete any auth | Redirects to `/vivi` (unchanged) |
| OTP failure — Mac app source | Enter wrong OTP | Error shown, no protocol URL fired |
| Bridge — no token | Navigate to `/auth/mac-bridge` with empty localStorage | Redirected to `/auth/login` |
| Protocol not handled | On bridge page, OS has no handler | "Couldn't open the Mac app" message shown after ~2.5s |

### Simulating Protocol Not Installed (Dev Testing)

In a browser dev console, after reaching the bridge page, the protocol URL fires but the browser will either prompt or silently fail if `saleslife://` isn't registered. You can test the fallback by temporarily increasing the timeout to 500ms and checking that the fallback UI renders.

---

## localStorage State After Each Step

| Step | `mac_app_source` | `authToken` |
|------|-----------------|-------------|
| Before: `/auth/login?source=mac_app` | absent | absent |
| After: Login page detects param | `"true"` | absent |
| After: Successful auth | still `"true"` | `"[TOKEN]"` |
| After: Routed to mac-bridge | absent (cleared) | `"[TOKEN]"` |
| After: Protocol redirect fired | absent | `"[TOKEN]"` |

---

## Key Files Reference

| File | Lines of interest |
|------|------------------|
| [ExtensionBridge.tsx](../../src/pages/auth/ExtensionBridge.tsx) | Full file — reference implementation to mirror |
| [SamlCallback.tsx](../../src/pages/auth/SamlCallback.tsx) | Lines 142–162 — existing extension bridge check pattern |
| [Verify.tsx](../../src/pages/auth/Verify.tsx) | Lines 174–191 — existing extension bridge check pattern |
| [App.tsx](../../src/App.tsx) | Lines 105–106 — where to add new route |
