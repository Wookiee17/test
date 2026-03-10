# Tasks: Help & Support Dialog

**Input**: Design documents from `/specs/001-help-support-dialog/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: No automated tests requested. Manual testing via quickstart.md.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the support feature directory structure

- [x] T001 Create feature directory `src/components/support/`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Build the core SupportDialog component skeleton that all user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T002 Create SupportDialog component skeleton with Dialog, DialogContent, DialogHeader, DialogTitle, and DialogFooter from `@/components/ui/dialog` in `src/components/support/SupportDialog.tsx`. Include: controlled open/onOpenChange props, empty form layout, close (X) button (built into DialogContent). Import `HelpCircle` from lucide-react for the trigger icon.

**Checkpoint**: Foundation ready — empty dialog can be opened/closed

---

## Phase 3: User Story 1 - Open Support Dialog (Priority: P1) 🎯 MVP

**Goal**: User sees a help icon in the header, clicks it, and a support dialog opens with all form fields visible and pre-filled subject.

**Independent Test**: Click the `?` icon in the header → dialog opens with "To: support@saleslife.ai", pre-filled subject, body textarea, attachment input, and Send button visible.

### Implementation for User Story 1

- [x] T003 [US1] Build the complete support form inside SupportDialog in `src/components/support/SupportDialog.tsx`:
  - Read-only "To: support@saleslife.ai" display
  - Subject input field, pre-filled with `${displayName} says - ` (displayName from props or fallback "User"). Fully editable.
  - Body textarea for message content
  - File attachment area with hidden `<input type="file">` triggered by a Paperclip icon button. Restrict accept attribute to `.pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.gif,.txt,.csv`. Show selected file name when attached, with option to remove.
  - "Send" button (disabled state placeholder — no send logic yet)
  - "Autoresponder" label/indicator text
  - Use Teams theme CSS variables: `bg-teams-header`, `text-foreground`, `border-teams-divider`, `bg-teams-hover`

- [x] T004 [US1] Add HelpCircle icon button to AppHeader in `src/components/AppHeader.tsx`:
  - Insert immediately after the theme toggle button (line ~448), inside the same `flex items-center gap-4` container
  - Match existing icon button styling: `w-8 h-8 rounded-full flex items-center justify-center hover:bg-teams-hover teams-transition`
  - Use `HelpCircle` icon from lucide-react with `w-5 h-5 text-muted-foreground`
  - Add `title="Help & Support"` for accessibility
  - Manage dialog open state (`useState`) in AppHeader
  - Render `<SupportDialog open={showSupport} onOpenChange={setShowSupport} displayName={profileData?.displayName} userEmail={localStorage.getItem('email')} />`

**Checkpoint**: Help icon visible in header → click opens dialog with full form layout → close (X) dismisses dialog

---

## Phase 4: User Story 2 - Send Support Message (Priority: P2)

**Goal**: User fills out the form, optionally attaches a file, clicks Send, and receives success/error feedback.

**Independent Test**: Open dialog → type message → click Send → see success toast. Also test: empty body validation, file attachment display, file size/type validation, error handling.

### Implementation for User Story 2

- [x] T005 [US2] Implement form state management and validation in `src/components/support/SupportDialog.tsx`:
  - Add state for: subject, body, attachment (File | null), isSending, validation errors
  - Validate body is non-empty on submit
  - Validate file size ≤ 10MB on file selection
  - Validate file type against allowed list on file selection
  - Show inline validation messages for body (required), file size, and file type errors
  - Reset form state when dialog closes (onOpenChange to false)

- [x] T006 [US2] Implement placeholder send function with mock API in `src/components/support/SupportDialog.tsx`:
  - Create `sendSupportMessage` async function
  - Build FormData with: to, subject, body, replyTo (user email), attachment (if present)
  - Add placeholder API URL as a constant: `const SUPPORT_API_URL = '/api/support/send'; // TODO: Replace with actual endpoint`
  - Use `fetch` with `authToken` header from localStorage (matching project pattern)
  - For now, simulate success with `await new Promise(resolve => setTimeout(resolve, 1000))` and return mock success
  - On success: show success toast via `toast()` from `@/hooks/use-toast`, close dialog, reset form
  - On error: show error toast, preserve form content for retry
  - Disable Send button and show `Loader2` spinner while `isSending` is true

**Checkpoint**: Full send flow works — validation prevents empty sends, file validation works, mock API returns success toast, error case shows error toast

---

## Phase 5: User Story 3 - Dark/Light Mode Support (Priority: P3)

**Goal**: Dialog renders correctly in both light and dark mode using the Teams color palette.

**Independent Test**: Open dialog in dark mode → verify dark backgrounds and light text. Toggle to light mode → verify white backgrounds and dark text. All elements (inputs, buttons, text) maintain proper contrast.

### Implementation for User Story 3

- [x] T007 [US3] Audit and refine theme styling in `src/components/support/SupportDialog.tsx`:
  - Ensure all hardcoded colors are replaced with theme-aware CSS variables/Tailwind classes
  - Inputs: use `bg-teams-input` or `bg-background` with `text-foreground` and `border-teams-divider`
  - Buttons: use `bg-primary text-primary-foreground` for Send, ghost variant for attachment
  - Dialog content: use `bg-teams-header` for background, `border-teams-divider` for borders
  - "To:" and "Autoresponder" labels: use `text-muted-foreground`
  - Verify DialogContent overlay uses existing `bg-black/80` from shadcn/ui (already theme-aware)
  - Test visual appearance in both modes

**Checkpoint**: Dialog looks consistent in both light and dark mode — no color contrast issues

---

## Phase 6: User Story 4 - URL Update on Dialog Open (Priority: P4)

**Goal**: Browser URL updates to `/support` when dialog opens and reverts when it closes.

**Independent Test**: Open dialog → URL shows `/support`. Close dialog → URL reverts to previous page. Navigate to `/support` directly → dialog opens automatically.

### Implementation for User Story 4

- [x] T008 [US4] Add URL management to SupportDialog open/close in `src/components/support/SupportDialog.tsx` or `src/components/AppHeader.tsx`:
  - On dialog open: save current URL with `window.history.pushState(null, '', '/support')`
  - On dialog close: revert URL with `window.history.back()` or `window.history.replaceState(null, '', previousUrl)` (store previous URL before push)
  - Handle browser back button: listen for `popstate` event to close dialog if URL changes away from `/support`

- [x] T009 [US4] Add `/support` route in `src/App.tsx`:
  - Add route: `<Route path="/support" element={<AuthWrapper><Dashboard initialMenu="support" /></AuthWrapper>} />`
  - This allows direct navigation to `/support` to load Dashboard with support dialog auto-open
  - In `src/components/AppHeader.tsx` or Dashboard: detect `initialMenu="support"` or `window.location.pathname === '/support'` to auto-open the SupportDialog on mount

**Checkpoint**: URL updates work bidirectionally. Direct URL navigation opens dialog automatically.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final cleanup and validation

- [x] T010 Verify TypeScript compilation passes with `npx tsc --noEmit`
- [x] T011 Verify build succeeds with `npm run build`
- [x] T012 Run quickstart.md manual validation: test all 8 steps from `specs/001-help-support-dialog/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup (T001)
- **User Story 1 (Phase 3)**: Depends on Foundational (T002)
- **User Story 2 (Phase 4)**: Depends on User Story 1 (T003, T004) — needs the form to exist
- **User Story 3 (Phase 5)**: Depends on User Story 1 (T003) — needs dialog to exist for styling audit
- **User Story 4 (Phase 6)**: Depends on User Story 1 (T004) — needs the dialog trigger in AppHeader
- **Polish (Phase 7)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Depends on Foundational only — can start after T002
- **User Story 2 (P2)**: Depends on US1 (needs form fields to exist for state management and send logic)
- **User Story 3 (P3)**: Depends on US1 (needs dialog to exist for theme audit). Can run in parallel with US2.
- **User Story 4 (P4)**: Depends on US1 (needs dialog trigger). Can run in parallel with US2 and US3.

### Parallel Opportunities

- **US3 and US4** can run in parallel with US2 (different concerns: styling vs send logic vs URL management)
- **T003 and T004** within US1 touch different files and can run in parallel
- **T008 and T009** within US4 touch different files and can run in parallel
- **T010 and T011** in Polish can run in parallel

---

## Parallel Example: User Story 1

```bash
# These tasks touch different files and can run in parallel:
Task: "T003 — Build support form in src/components/support/SupportDialog.tsx"
Task: "T004 — Add HelpCircle icon to src/components/AppHeader.tsx"
```

## Parallel Example: After US1 Completes

```bash
# US2, US3, and US4 can proceed in parallel (different concerns):
Task: "T005+T006 — Send logic in SupportDialog.tsx" (US2)
Task: "T007 — Theme styling audit in SupportDialog.tsx" (US3)
Task: "T008+T009 — URL management in AppHeader.tsx + App.tsx" (US4)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001)
2. Complete Phase 2: Foundational (T002)
3. Complete Phase 3: User Story 1 (T003, T004)
4. **STOP and VALIDATE**: Click help icon → dialog opens with form → close works
5. Deploy/demo if ready — dialog is visible and functional (form display only)

### Incremental Delivery

1. Setup + Foundational → Skeleton ready
2. Add User Story 1 → Dialog opens with form → MVP
3. Add User Story 2 → Send works with mock API → Core complete
4. Add User Story 3 → Theme-aware styling verified → Visual polish
5. Add User Story 4 → URL management → Full feature
6. Polish → Build/type check → Ready for review

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- No automated tests — manual testing via quickstart.md
- API endpoint is a placeholder (mock success) — swap when real endpoint is provided
- All dependencies are existing npm packages (no new installs needed)
- Commit after each phase completion
