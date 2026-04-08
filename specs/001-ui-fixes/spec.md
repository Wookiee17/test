# Feature Specification: UI Fixes – Release Notes Version, Team Pills Layout, LinkedIn Window

**Feature Branch**: `001-ui-fixes`
**Created**: 2026-04-07
**Status**: Draft
**Input**: User description: "Three UI improvements: 1. Release Notes Modal - Remove the version text shown on the right side of the header. 2. Team Pills Positioning - Move team pills below the person name in Contact, Deal, Account lists. 3. LinkedIn Icon - Open in new window instead of new tab."

## Clarifications

### Session 2026-04-07

- Q: Should we treat the LinkedIn new-window requirement strictly (opening a tab is a bug), or accept browser tab fallback? → A: Strict — opening a new tab is a bug; if the browser blocks the window, show a user notification to allow popups.
- Q: Should team pills appear below the subtitle or between name and subtitle? → A: Pills appear at the bottom — order is Name → Subtitle → Pills.
- Q: Should the team pills layout change apply to list views only, or all app-wide occurrences? → A: List views only — Contact, Deal, and Account lists.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Hide Version Badge in Release Notes Modal (Priority: P1)

A user opens the "What's new" release notes modal. Currently the modal header shows both the release title on the left and a version badge (e.g. "v1.3.12-production") on the right. The version badge on the right side should be hidden entirely so only the title remains visible in the header area.

**Why this priority**: The version badge is redundant and clutters the modal header. This is a pure visual change with no functional impact, making it the safest and quickest improvement to ship.

**Independent Test**: Open the release notes modal. Verify the right-side version badge is not visible. The release title on the left ("Release Notes –[Version 1.0.9]") remains unchanged.

**Acceptance Scenarios**:

1. **Given** the release notes modal is open, **When** the user views the header, **Then** only the release title is visible and no version string appears on the right side.
2. **Given** the release notes modal is open, **When** the user inspects the header, **Then** the left-side title text is unchanged and complete.

---

### User Story 2 - Team Pills Below Name in List Items (Priority: P1)

In Contact, Deal, and Account (Company) list views, team/assignee pills (e.g. "Gagandeep Singh") currently appear inline next to the person's name on the same line. They should be moved to a new line directly below the name so the layout stacks vertically: name on top, pills below.

**Why this priority**: Pills on the same line as the name cause visual crowding, especially with long names. Moving pills below the name improves readability and aligns with the visual hierarchy shown in the reference design.

**Independent Test**: Open the Contacts list. Find a contact with a team pill assigned. Verify the pill appears below the contact name, not beside it. Repeat for Deals and Accounts lists.

**Acceptance Scenarios**:

1. **Given** a Contact list item with a team pill, **When** the user views the list, **Then** the pill is displayed on a new line below the contact's name.
2. **Given** a Deal list item with a team pill, **When** the user views the list, **Then** the pill is displayed on a new line below the deal name.
3. **Given** an Account (Company) list item with a team pill, **When** the user views the list, **Then** the pill is displayed on a new line below the company name.
4. **Given** a list item with no team pill, **When** the user views the list, **Then** the layout is unaffected and no empty space appears below the name.

---

### User Story 3 - LinkedIn Icon Opens in New Window (Priority: P2)

Clicking the LinkedIn icon on any entity (Contact, Company, etc.) currently opens the LinkedIn profile in a new browser tab. This should instead open in a new browser window.

**Why this priority**: This is a behavior change affecting user navigation flow. Slightly lower priority than the visual fixes but still important for UX consistency with the product's intended behavior.

**Independent Test**: Click a LinkedIn icon on any Contact or Company. Verify a new window opens (not a new tab) with the LinkedIn URL.

**Acceptance Scenarios**:

1. **Given** a contact with a LinkedIn URL, **When** the user clicks the LinkedIn icon, **Then** the LinkedIn profile opens in a new browser window (not a new tab).
2. **Given** a company with a LinkedIn URL, **When** the user clicks the LinkedIn icon, **Then** the LinkedIn profile opens in a new browser window.
3. **Given** a LinkedIn icon click, **When** the new window opens, **Then** the original SalesLife window/tab remains open and active.

---

### Edge Cases

- What happens when a list item has multiple team pills? All pills should wrap below the name on the same sub-row.
- What happens when the LinkedIn URL is empty or null? The icon click behavior should remain unchanged (no navigation occurs — already handled upstream).
- What happens in browsers that block popups? If the browser blocks the new window, the user MUST be shown a notification instructing them to allow popups for the site — silent failure is not acceptable.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The release notes modal header MUST NOT display the version string on the right side (e.g. "v1.3.12-production").
- **FR-002**: The release notes modal header MUST continue to display the release title text on the left side, unchanged.
- **FR-003**: Contact list items MUST display team/assignee pills below the subtitle/role text (order: Name → Subtitle → Pills), not inline beside the name on the same line.
- **FR-004**: Deal list items MUST display team/assignee pills below the subtitle text (order: Name → Subtitle → Pills), not inline beside the name on the same line.
- **FR-005**: Account (Company) list items MUST display team/assignee pills below the subtitle text (order: Name → Subtitle → Pills), not inline beside the name on the same line.
- **FR-010**: The layout change applies to list views only (Contact list, Deal list, Account list) — not detail panels, search results, or other UI locations.
- **FR-006**: List items with no team pills assigned MUST NOT show any additional whitespace or empty rows below the name.
- **FR-007**: Clicking a LinkedIn icon MUST open the LinkedIn URL in a new browser window with explicit window dimensions/features set.
- **FR-008**: The LinkedIn icon click MUST NOT open a new browser tab.
- **FR-009**: If the browser blocks the new window (popup blocker), the user MUST be shown a notification/prompt instructing them to allow popups for the site — silent failure is not acceptable.

### Assumptions

- The version badge in the release notes modal is a distinct UI element (separate from the title text) and can be hidden without affecting the title.
- Team pills are rendered as part of the list item component for Contact, Deal, and Account lists — the layout change is a flex/grid direction adjustment within those components.
- LinkedIn icons use anchor tags or click handlers pointing to external URLs — the behavior can be changed to use explicit window-opening logic.
- Browser popup blocker detection is in scope: if window.open returns null, the user must be notified to allow popups.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The release notes modal header shows no version badge on the right side in 100% of modal opens.
- **SC-002**: Team pills appear at the bottom of list items (below the subtitle, not beside the name) in Contact, Deal, and Account list views — order is Name → Subtitle → Pills, verified across all three list types.
- **SC-003**: Clicking any LinkedIn icon opens a new browser window (not a tab) — verified in Chrome, Firefox, and Edge. If blocked by popup settings, a user-visible notification is shown.
- **SC-004**: No regression in existing list item layout for items without team pills (no extra whitespace or broken layouts).
- **SC-005**: All three changes are independently verifiable and do not break any existing functionality.
