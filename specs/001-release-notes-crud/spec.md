# Feature Specification: Release Notes — "What's New" System

**Feature Branch**: `001-release-notes-crud`
**Created**: 2026-04-01
**Status**: Draft

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — View "What's New" Release Notes (Priority: P1)

As a SalesLife user, I want to click an info icon (ⓘ) in the top header and see a panel listing the latest release notes — so I can stay informed about new features and updates without leaving my current screen.

**Why this priority**: This is the primary consumer-facing feature. Every user benefits from knowing what's new, and it requires zero admin setup to deliver value immediately once data exists.

**Independent Test**: Can be fully tested by clicking the info icon and verifying the panel opens, shows release note cards with title/body/version/CTA, and supports infinite scroll through paginated results.

**Acceptance Scenarios**:

1. **Given** a logged-in user on any page, **When** they click the ⓘ icon in the top header, **Then** a "What's New" popover panel opens anchored to the icon, right-aligned, showing a scrollable list of release note cards.
2. **Given** the panel is open, **When** the user scrolls to the bottom of the list, **Then** the next page of release notes automatically loads and appends to the list (infinite scroll).
3. **Given** more pages are loading, **When** the user is waiting, **Then** a loading indicator is shown at the bottom of the list.
4. **Given** the panel is open, **When** the user clicks outside the panel or presses Escape, **Then** the panel closes.
5. **Given** there are no more pages, **When** the user scrolls to the bottom, **Then** no further load attempts are made and no spinner is shown.
6. **Given** the API call fails, **When** the panel opens, **Then** a user-friendly error message is shown with a retry option.
7. **Given** there are no release notes, **When** the panel opens, **Then** an empty state message is shown ("No updates yet").

---

### User Story 2 — Administer Release Notes (CRUD) (Priority: P2)

As a SalesLife admin, I want a dedicated Release Notes management page accessible from the sidebar — so I can create, edit, and delete release notes that are visible to all users via the "What's New" panel.

**Why this priority**: The admin CRUD page is the data source for US1. Without it, admins cannot populate content. It is secondary because existing data (seeded or API-direct) can satisfy US1 independently.

**Independent Test**: Can be fully tested by navigating to the Release Notes admin page via the sidebar, creating a new entry, editing it, and deleting it — verifying all CRUD operations persist via the API.

**Acceptance Scenarios**:

1. **Given** an admin is logged in, **When** they click "Release Notes" in the sidebar, **Then** they are navigated to the Release Notes admin page and see a table listing all release notes (title, version, created date, actions).
2. **Given** the admin is on the list page, **When** they click "New Release Note", **Then** a dialog opens with fields for Title, Body (markdown editor), and App Version ID.
3. **Given** the admin fills in all required fields (title and body), **When** they submit the form, **Then** the release note is created via the API and appears in the list.
4. **Given** the admin submits the form with an empty title or body, **When** they click submit, **Then** inline validation errors are shown and submission is blocked.
5. **Given** the admin clicks the edit icon on a release note row, **When** the edit dialog opens, **Then** the form is pre-filled with the existing title, body, and appVersionId.
6. **Given** the admin edits a release note and saves, **When** the API responds with success, **Then** the updated data is reflected in the table immediately.
7. **Given** the admin clicks the delete icon on a row, **When** they confirm the deletion in a confirmation dialog, **Then** the release note is removed via the API and disappears from the table.
8. **Given** the admin cancels the delete confirmation, **When** the dialog is dismissed, **Then** no deletion occurs and the list is unchanged.
9. **Given** an API error occurs during create/update/delete, **When** the operation fails, **Then** a toast notification with the error message is shown.

---

### Edge Cases

- What happens when the panel loads but returns an empty first page? → Show "No updates yet" empty state.
- What happens if the user opens the panel while it is already loading? → Debounce: do not trigger duplicate fetches.
- What happens if a release note body contains markdown? → Render as formatted markdown (safe, no raw HTML injection).
- What happens when a release note's `appVersionId` references a non-existent version? → API returns 400; show a user-friendly validation error in the form.
- What happens if the list in the admin page is empty? → Show an empty state with a prompt to create the first release note.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The application MUST display a persistent ⓘ (info) icon in the top header bar, visible on all authenticated pages.
- **FR-002**: Clicking the ⓘ icon MUST open a "What's New" popover panel anchored to the icon, positioned right-aligned below the header.
- **FR-003**: The "What's New" panel MUST display a vertically scrollable list of release note cards, each showing: title (bold), body (markdown-rendered), version badge, and a "Talk to Success Team" CTA button.
- **FR-004**: The panel MUST implement infinite scroll — automatically fetching the next page (30 items per page) when the user scrolls near the bottom.
- **FR-005**: The panel MUST show a loading spinner at the bottom while fetching additional pages.
- **FR-006**: The panel MUST be dismissible by clicking outside it or pressing the Escape key. On each open, the panel MUST reset scroll position to the top and reload from page 1.
- **FR-007**: The panel MUST show a user-friendly empty state when no release notes exist.
- **FR-008**: The panel MUST show a user-friendly error state with a retry option when the data fetch fails.
- **FR-009**: The sidebar navigation MUST render the "Release Notes" menu item with a distinct icon when it is included in the sidebar API response (admin visibility is controlled server-side via the sidebar data API).
- **FR-010**: Clicking "Release Notes" in the sidebar MUST navigate to the Release Notes admin page.
- **FR-011**: The admin page MUST display a table of all release notes with columns: Title, Version, Created Date, and Actions (Edit, Delete).
- **FR-012**: The admin page MUST provide a "New Release Note" button that opens a create dialog with fields: Title (required), Body (required, using the existing `RichTextEditor` component — an auto-expanding textarea for markdown input), App Version ID (auto-populated from the current app version in `version.ts`, manually overridable).
- **FR-013**: The admin create/edit form MUST validate that Title and Body are non-empty before allowing submission.
- **FR-014**: The admin page MUST allow editing any release note via an edit dialog pre-filled with existing data.
- **FR-015**: The admin page MUST allow deleting a release note with a confirmation dialog before executing the deletion.
- **FR-016**: All create, update, and delete operations MUST show toast notifications indicating success or failure.
- **FR-017**: All API calls MUST use the standard `authToken` header pattern from `localStorage`.
- **FR-018**: The "Talk to Success Team" CTA link in release note cards MUST link to a Calendly 15-min booking URL stored as a configurable constant.

### Key Entities

- **ReleaseNote**: Represents a single product update entry.
  - `id` (UUID): Unique identifier
  - `title` (string): Short headline for the release
  - `body` (string): Markdown-formatted description of changes
  - `appVersionId` (UUID): Reference to the app version this note belongs to
  - `version` (string): Human-readable version string (e.g., "2.5.0"), derived from the linked AppVersion
  - `createdDate` (ISO datetime): When the note was created
  - `modifiedDate` (ISO datetime): When the note was last updated

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can open the "What's New" panel and see the first page of release notes within 2 seconds of clicking the ⓘ icon under normal network conditions.
- **SC-002**: The infinite scroll mechanism loads the next page before the user reaches the absolute bottom, ensuring a seamless scroll experience without blank gaps.
- **SC-003**: Admins can create a new release note from opening the form to seeing it appear in the list in under 60 seconds.
- **SC-004**: All form validation errors are displayed inline immediately upon attempted submission — no full page reload required.
- **SC-005**: 100% of CRUD operations (create, update, delete) surface a success or failure toast notification to the user.
- **SC-006**: The "What's New" panel and admin table are fully navigable via keyboard (Tab/Enter/Escape) with no mouse required.
- **SC-007**: The admin CRUD page and "What's New" panel render correctly across Chrome, Edge, and Firefox (latest versions).

---

## Clarifications

### Session 2026-04-01

- Q: Who should see the "Release Notes" sidebar item and CRUD admin page? → A: Admin-only sidebar item; regular users never see it.
- Q: How should the `appVersionId` field be populated in the admin create/edit form? → A: Auto-populated from current app version in `version.ts`; admin can override manually.
- Q: Should the "What's New" panel remember its scroll position when closed and reopened? → A: Reset to top every time the panel is opened.
- Q: How should admin-only sidebar visibility be controlled for the "Release Notes" item? → A: No frontend check needed — the item is included/excluded by the sidebar API response, same as all other menu items.
- Q: What input style should be used for the release note body field in the admin form? → A: Reuse existing `RichTextEditor` component (markdown input with preview toggle).

---

## Assumptions

- **A-001**: The Calendly booking URL for the "Talk to Success Team" CTA will be provided before implementation; a placeholder constant will be used during development.
- **A-002**: The "Release Notes" sidebar item visibility is controlled entirely by the sidebar data API — it is included in the menu response only for admin users. No frontend role check is needed. Server-side auth enforces write permissions on CRUD endpoints.
- **A-003**: The release note body field in the admin form uses the existing `RichTextEditor` component (`src/components/common/RichTextEditor`), which is an auto-expanding textarea for markdown input (no preview toggle). The "What's New" viewer panel renders the stored markdown body using `ReactMarkdown` + `remark-gfm`.
- **A-004**: The `appVersionId` field in the create/edit form is auto-populated from the current app version string in `src/version.ts`; the admin can override it manually. The version string (e.g., `1.3.12-production`) serves as the display label; the UUID sent to the API is the `appVersionId` returned by the backend for that version.
- **A-005**: Pagination on the admin table uses standard page-based controls (prev/next), not infinite scroll — infinite scroll applies only to the "What's New" viewer panel.
- **A-006**: No frontend RBAC is implemented — sidebar visibility and CRUD access are both enforced entirely server-side. The frontend renders whatever menu items the sidebar API returns.
