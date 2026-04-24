# Implementation Plan: Mac App Authentication Redirect

**Branch**: `feature/SAL-68-web-app-handle-mac-app-authentica` | **Date**: 2026-04-20 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-mac-auth-redirect/spec.md`

---

## Summary

Add Mac app authentication redirect support to the web login flow. When the web login page receives `?source=mac_app`, it stores the intent in `localStorage`, preserves it through all auth methods (OTP, SAML, Google OAuth), and after successful authentication redirects the browser to `saleslife://auth/callback?token=[TOKEN]` via a new `MacAppBridge` page — mirroring the existing Chrome extension bridge pattern. If the protocol cannot be handled, the bridge page shows a "Couldn't open the Mac app" fallback message.

---

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React Router v6, shadcn/ui (Radix), Tailwind CSS 3, Lucide React
**Storage**: `localStorage` — `mac_app_source` key for intent persistence; `authToken` for session token
**Testing**: Playwright E2E
**Target Platform**: Web browser (Chrome, Safari, Firefox) — frontend-only
**Project Type**: Web application (SPA, Vite 5 + SWC)
**Performance Goals**: Protocol redirect fires within 100ms of bridge page mount
**Constraints**: No backend changes, no new npm packages, no axios, no new Context providers
**Scale/Scope**: 6 files modified/created across `src/pages/auth/` and `src/App.tsx`

---

## Constitution Check

No project constitution defined. No gate violations applicable.

---

## Project Structure

### Documentation (this feature)

```text
specs/001-mac-auth-redirect/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
├── quickstart.md        ← Phase 1 output
├── contracts/
│   └── mac-protocol.md  ← Phase 1 output
├── checklists/
│   └── requirements.md
└── tasks.md             ← /speckit.tasks output (not yet created)
```

### Source Code (repository root)

```text
src/
├── App.tsx                          ← ADD route /auth/mac-bridge
└── pages/
    └── auth/
        ├── MacAppBridge.tsx         ← CREATE (new bridge page)
        ├── Login.tsx                ← MODIFY (detect intent, fast path)
        ├── Verify.tsx               ← MODIFY (redirect to bridge on success)
        ├── SamlCallback.tsx         ← MODIFY (redirect to bridge on success)
        └── OAuthLoading.tsx         ← MODIFY (redirect to bridge on success)
```

**Structure Decision**: All changes are co-located in `src/pages/auth/` following the existing auth page convention. One new component and five file modifications — no new directories required.

---

## Phase Roadmap

### Phase 1 — Foundation (Bridge Page + Route) `[BLOCKS all others]`

**Goal**: Create `MacAppBridge.tsx` and register its route. Proves the redirect mechanism works end-to-end before wiring auth callbacks.

**Deliverables**:
- `src/pages/auth/MacAppBridge.tsx` — new page
- `src/App.tsx` — route registration

**MacAppBridge behaviour**:
1. Read `authToken` from `localStorage`
2. If no token → redirect to `/auth/login` (safety guard)
3. Fire `window.location.href = 'saleslife://auth/callback?token=[TOKEN]'`
4. Show "Returning to SalesLife Mac app..." loading state
5. After 2500ms, if `document.hidden === false` (page still visible) → show fallback:
   - "Couldn't open the Mac app"
   - "Make sure SalesLife is installed and try again"
   - "Open Mac App" button (retries the `saleslife://` redirect)

**Acceptance**: Navigating to `/auth/mac-bridge` with a token in `localStorage` fires the protocol URL; navigating without a token redirects to login.

---

### Phase 2 — Login Detection + Fast Path

**Goal**: `Login.tsx` detects `?source=mac_app`, persists intent, handles existing-token fast path (FR-001, FR-010).

**Changes to `Login.tsx`**:
1. On mount, read `?source=mac_app` from URL query params
2. If present → `localStorage.setItem('mac_app_source', 'true')`
3. Also on mount, if `mac_app_source` is set AND `authToken` exists → `navigate('/auth/mac-bridge', { replace: true })`
4. Existing auth flow (OTP/SAML/OAuth routing) unchanged

**Acceptance**:
- Visiting `/auth/login?source=mac_app` with existing token → immediately navigates to `/auth/mac-bridge`
- Visiting `/auth/login?source=mac_app` without token → stores flag, shows login form normally
- Visiting `/auth/login` (no param) → no flag stored, normal behavior

---

### Phase 3 — OTP Callback (Verify.tsx)

**Goal**: After successful OTP verification, if `mac_app_source` is present, redirect to bridge instead of `/vivi` (FR-003, FR-006, FR-008).

**Changes to `Verify.tsx`** (after existing Chrome extension check block):
```
if mac_app_source in localStorage:
  localStorage.removeItem('mac_app_source')   ← FR-008: clear after use
  navigate('/auth/mac-bridge', { replace: true })
  return
// else: existing navigate('/vivi')
```

**Placement**: Insert check after the `extRedirectUri` block (line ~178 in current file), before `navigate("/vivi")`.

**Acceptance**:
- OTP success with `mac_app_source=true` → navigates to `/auth/mac-bridge`; flag cleared
- OTP success without flag → navigates to `/vivi` (unchanged)
- OTP failure → no mac-bridge navigation

---

### Phase 4 — SAML Callback (SamlCallback.tsx)

**Goal**: After successful SAML auth, if `mac_app_source` is present, redirect to bridge instead of `/vivi` (FR-003, FR-006, FR-008). This is the critical path where URL params are lost after IdP redirect — intent must already be in `localStorage` from Phase 2.

**Changes to `SamlCallback.tsx`** (inside the `success === true` block, after existing extension check):
```
if mac_app_source in localStorage:
  localStorage.removeItem('mac_app_source')   ← FR-008: clear after use
  window.location.replace('/auth/mac-bridge')
  return
// else: existing window.location.replace('/vivi') etc.
```

**Acceptance**:
- SAML success with `mac_app_source=true` → routes to `/auth/mac-bridge`; flag cleared
- SAML success without flag → existing behavior unchanged
- SAML error → no mac-bridge navigation

---

### Phase 5 — Google OAuth Callback (OAuthLoading.tsx)

**Goal**: After successful Google OAuth, if `mac_app_source` is present, redirect to bridge (FR-003, FR-006, FR-008).

**Changes to `OAuthLoading.tsx`** (inside `handleGoogleLogin`, after `localStorage.setItem('authToken', ...)` block):
```
if mac_app_source in localStorage:
  localStorage.removeItem('mac_app_source')   ← FR-008: clear after use
  navigate('/auth/mac-bridge', { replace: true })
  return
// else: existing navigate('/auth/onboarding') or navigate('/vivi')
```

**Acceptance**:
- Google OAuth success with `mac_app_source=true` → routes to `/auth/mac-bridge`; flag cleared
- Google OAuth success without flag → existing behavior unchanged
- OAuth error/cancel → no mac-bridge navigation

---

## Complexity Tracking

No constitution violations. No complexity justification required.
