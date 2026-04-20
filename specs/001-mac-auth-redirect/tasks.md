# Tasks: Mac App Authentication Redirect (SAL-68)

**Input**: Design documents from `/specs/001-mac-auth-redirect/`
**Branch**: `feature/SAL-68-web-app-handle-mac-app-authentica`
**Prerequisites**: plan.md ✅ | spec.md ✅ | research.md ✅ | data-model.md ✅ | contracts/mac-protocol.md ✅ | quickstart.md ✅

**Tests**: Not requested — no test tasks generated.

**Organization**: Tasks grouped by user story. US1/US2/US4 are P1; US3 is P2.

## Format: `[ID] [P?] [Story?] Description with file path`

- **[P]**: Can run in parallel (different files, no shared dependencies)
- **[US#]**: Maps to user story in spec.md
- No test tasks (not requested in spec)

---

## Phase 1: Setup

**Purpose**: Verify existing structure and review implementation guide before any coding begins.

- [ ] T001 Review `specs/001-mac-auth-redirect/quickstart.md` and confirm all referenced source files exist (`src/pages/auth/Login.tsx`, `Verify.tsx`, `SamlCallback.tsx`, `OAuthLoading.tsx`, `src/App.tsx`)

---

## Phase 2: Foundational — MacAppBridge Page (BLOCKS all user stories)

**Purpose**: Create the bridge page that fires the `saleslife://` protocol redirect and handles the fallback. All three auth callback flows depend on this page existing before they can route to it.

**⚠️ CRITICAL**: No user story work can begin until T002–T005 are complete.

- [ ] T002 Create `src/pages/auth/MacAppBridge.tsx` skeleton — React FC, read `authToken` from `localStorage`; if absent navigate to `/auth/login` with `replace: true` (safety guard per data-model.md)
- [ ] T003 Add protocol redirect to `src/pages/auth/MacAppBridge.tsx` — on mount fire `window.location.href = 'saleslife://auth/callback?token=' + authToken`; render loading state: `Loader2` spinner (lucide-react) + "Returning to SalesLife Mac app..." text (match visual style of `SamlLoading.tsx`)
- [ ] T004 Add fallback UI to `src/pages/auth/MacAppBridge.tsx` — add `showFallback` useState; useEffect with 2500ms setTimeout sets it true if page is still visible (`!document.hidden`); when true render: "Couldn't open the Mac app" heading, "Make sure SalesLife is installed and try again" subtext, "Open Mac App" button that re-fires the `saleslife://` redirect (FR-011)
- [ ] T005 Register route in `src/App.tsx` — add `import MacAppBridge from "./pages/auth/MacAppBridge"` and `<Route path="/auth/mac-bridge" element={<MacAppBridge />} />` adjacent to the existing `/auth/extension-bridge` route (line ~106)

**Checkpoint**: Navigate to `/auth/mac-bridge` with `authToken` in localStorage → `saleslife://` fires. Navigate without token → redirects to `/auth/login`.

---

## Phase 3: User Story 1 — Email/OTP Mac Login (Priority: P1) 🎯 MVP

**Goal**: Mac app user opens `/auth/login?source=mac_app`, completes email + OTP, and browser redirects to `saleslife://auth/callback?token=[TOKEN]`.

**Independent Test**: Open `/auth/login?source=mac_app` in browser (no existing token), complete OTP flow, confirm browser navigates to `saleslife://auth/callback?token=...` (visible in address bar / OS protocol handler fires).

- [ ] T006 [US1] Add intent detection to `src/pages/auth/Login.tsx` — new `useEffect` (runs once on mount): read `new URLSearchParams(window.location.search).get('source')`; if value equals `'mac_app'` call `localStorage.setItem('mac_app_source', 'true')`
- [ ] T007 [US1] Update existing authToken check in `src/pages/auth/Login.tsx` — in the existing `useEffect` that reads `localStorage.getItem("authToken")` and navigates to `/vivi` (line ~46): if token is present AND `localStorage.getItem('mac_app_source')` is present, `navigate('/auth/mac-bridge', { replace: true })` instead of `/vivi` (implements FR-010 fast path)
- [ ] T008 [US1] Add mac_app redirect in `src/pages/auth/Verify.tsx` — after the `extRedirectUri` block (line ~190), before `navigate("/vivi")`: if `localStorage.getItem('mac_app_source')` is truthy → `localStorage.removeItem('mac_app_source')` then `navigate('/auth/mac-bridge', { replace: true })` then `return` (FR-003, FR-008)

**Checkpoint**: US1 fully functional — email/OTP Mac login redirects to `saleslife://`; standard web OTP login unchanged.

---

## Phase 4: User Story 2 — SAML/SSO Mac Login (Priority: P1)

**Goal**: Mac app user completes SAML/SSO authentication (which involves an external IdP redirect that loses URL params) and browser redirects to `saleslife://auth/callback?token=[TOKEN]`. The `mac_app_source` flag in localStorage survives the round-trip.

**Independent Test**: Open `/auth/login?source=mac_app`, enter an SSO-enabled email, complete SAML at IdP, confirm browser redirects to `saleslife://auth/callback?token=...` after `SamlCallback` processes the response.

- [ ] T009 [US2] Add mac_app redirect in `src/pages/auth/SamlCallback.tsx` — in the `success === true && token` branch, after the `extRedirectUri` block (line ~147), before the `toast` and `setTimeout` navigation: if `localStorage.getItem('mac_app_source')` is truthy → `localStorage.removeItem('mac_app_source')` then `window.location.replace('/auth/mac-bridge')` then `return` (FR-003, FR-008)

**Checkpoint**: US2 fully functional — SAML Mac login redirects to `saleslife://`; SAML error path unchanged; standard web SAML login unchanged.

---

## Phase 5: User Story 3 — Google OAuth Mac Login (Priority: P2)

**Goal**: Mac app user completes Google OAuth and browser redirects to `saleslife://auth/callback?token=[TOKEN]`.

**Independent Test**: Open `/auth/login?source=mac_app`, enter an OAuth-enabled email, complete Google OAuth in `OAuthLoading`, confirm browser redirects to `saleslife://auth/callback?token=...`.

- [ ] T010 [US3] Add mac_app redirect in `src/pages/auth/OAuthLoading.tsx` — in `handleGoogleLogin`, after the `localStorage.setItem("isEnrichmentDone", ...)` block (line ~100), before the onboarding/vivi navigation logic: if `localStorage.getItem('mac_app_source')` is truthy → `localStorage.removeItem('mac_app_source')` then `navigate('/auth/mac-bridge', { replace: true })` then `return` (FR-003, FR-008)

**Checkpoint**: US3 fully functional — Google OAuth Mac login redirects to `saleslife://`; OAuth error/cancel paths unchanged; standard web OAuth login unchanged.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Visual consistency, intent-clearing correctness audit, regression validation (US4), and spec commit.

- [ ] T011 [P] Verify visual consistency of `src/pages/auth/MacAppBridge.tsx` — wrap render in `AuthLayout` (from `src/components/auth/AuthLayout.tsx`) to match Login.tsx/OAuthLoading.tsx; confirm Loader2 spinner and text sizing matches `SamlLoading.tsx` style
- [ ] T012 [P] Audit intent clearing across all three auth callbacks — confirm `localStorage.removeItem('mac_app_source')` is called ONLY on the success path in T008 (Verify), T009 (SamlCallback), T010 (OAuthLoading); confirm it is NOT called on error/failure paths so the user can retry
- [ ] T013 [P] Manual regression test for US4 — visit `/auth/login` (no `?source` param) and complete each auth method (OTP, SAML if available, OAuth if available); verify each redirects to `/vivi` with no change in behavior; verify `mac_app_source` is never set in localStorage
- [ ] T014 Commit spec artifacts — `git add specs/001-mac-auth-redirect/` and commit with message `[subir] add 001-mac-auth-redirect spec, plan, and task list`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — **BLOCKS all user stories**
- **User Stories (Phases 3–5)**: All depend on Phase 2 completion; can proceed in parallel after that
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **US1 (P1) — Email/OTP**: Depends on Phase 2 (MacAppBridge + route). No dependency on US2 or US3.
- **US2 (P1) — SAML**: Depends on Phase 2 + Login.tsx intent detection (T006). No dependency on US1 or US3.
- **US3 (P2) — Google OAuth**: Depends on Phase 2 + Login.tsx intent detection (T006). No dependency on US1 or US2.
- **US4 (P1) — No regression**: Verified in T013 (Polish). Implemented implicitly by all stories — no dedicated implementation tasks.

### Within Each Phase

- T002 → T003 → T004 (MacAppBridge: build sequentially, each step adds to previous)
- T005 can run in parallel with T002–T004 (different file: App.tsx)
- T006 → T007 (Login.tsx: T007 modifies the same useEffect region, do after T006)
- T008 (Verify.tsx): independent of T006/T007, can start after Phase 2
- T009 (SamlCallback.tsx): independent, can start after Phase 2
- T010 (OAuthLoading.tsx): independent, can start after Phase 2
- T011, T012, T013: fully parallelizable in Polish phase

### Parallel Opportunities

After Phase 2 completes, a team of 3 can work simultaneously:
- **Dev A**: T006 → T007 → T008 (US1 — OTP flow)
- **Dev B**: T009 (US2 — SAML flow)
- **Dev C**: T010 (US3 — OAuth flow)

---

## Parallel Execution Example: After Phase 2

```bash
# Dev A: OTP flow (US1)
Task: "T006 — Add intent detection to Login.tsx"
Task: "T007 — Update authToken check in Login.tsx (fast path)"
Task: "T008 — Add mac_app redirect in Verify.tsx"

# Dev B: SAML flow (US2) — can run fully in parallel with Dev A
Task: "T009 — Add mac_app redirect in SamlCallback.tsx"

# Dev C: OAuth flow (US3) — can run fully in parallel with Dev A & B
Task: "T010 — Add mac_app redirect in OAuthLoading.tsx"
```

---

## Implementation Strategy

### MVP First (US1 Only — ~1 hour solo)

1. Complete Phase 1: Setup (T001)
2. Complete Phase 2: Foundational (T002–T005)
3. Complete Phase 3: US1 (T006–T008)
4. **STOP and VALIDATE**: Open `/auth/login?source=mac_app`, complete OTP → confirm `saleslife://` fires
5. Demo to Mac app team

### Full Feature Delivery (All stories — ~2 hours solo, ~1 hour parallel)

1. Phase 1 → Phase 2 → Phases 3–5 (in parallel if staffed, or sequentially P1→P2→P3)
2. Phase 6: Polish + regression test
3. Commit and push

---

## Notes

- `[P]` tasks = different files, no shared dependencies → safe to run in parallel
- `[US#]` label maps each task to its user story for traceability
- `mac_app_source` localStorage key is the single source of truth for intent — see `data-model.md`
- Protocol URL format: `saleslife://auth/callback?token=[TOKEN]` — see `contracts/mac-protocol.md`
- Reference implementation for MacAppBridge: `src/pages/auth/ExtensionBridge.tsx`
- Exact insertion points for all modifications: `specs/001-mac-auth-redirect/quickstart.md`
