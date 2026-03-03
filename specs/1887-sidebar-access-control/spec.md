# Feature Specification: Sidebar Access Control — Route-to-Menu Access Denied Enforcement

**Feature Branch**: `1887-sidebar-access-control`
**Created**: 2026-02-26
**Status**: Draft
**Input**: User description: "Enforce access control on all navigable routes by validating them against the menu items returned by the GET_MENU_ITEMS (9777BE8E) API. Show an Access Denied page for any route whose corresponding menu item is absent from the API response. Also fix the ViewTypeName bug in the customer feature toggle API call."

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Unauthorized Route Blocked (Priority: P1)

A user whose organization does not have access to certain modules (e.g., Users, Roles, Customers) attempts to navigate directly to one of those routes by typing the URL. The system checks the route against the menu items returned by the permissions API and displays an "Access Restricted" page instead of the module content.

**Why this priority**: This is the core security requirement. Without it, users can bypass sidebar visibility controls by entering URLs directly, potentially viewing or modifying data they should not access.

**Independent Test**: Navigate directly to `/users`, `/roles`, `/customers`, `/handover`, `/battlecardtemplates`, `/managebattlecards`, `/groups`, or `/knowledgebase` while the permissions API response does not include the corresponding menu item. Verify each shows Access Denied.

**Acceptance Scenarios**:

1. **Given** the permissions API does not include "Users" in its response, **When** the user navigates to `/users`, **Then** the Access Denied page is displayed instead of the Users list.
2. **Given** the permissions API does not include "Roles" in its response, **When** the user navigates to `/roles` or `/handover`, **Then** the Access Denied page is displayed.
3. **Given** the permissions API does not include "Customers" in its response, **When** the user navigates to `/customers`, **Then** the Access Denied page is displayed.
4. **Given** the permissions API does not include "Battle card template" in its response, **When** the user navigates to `/battlecardtemplates`, **Then** the Access Denied page is displayed.
5. **Given** the permissions API does not include "Manage battle cards" in its response, **When** the user navigates to `/managebattlecards`, **Then** the Access Denied page is displayed.
6. **Given** the permissions API does not include "Knowledge base groups" in its response, **When** the user navigates to `/groups`, **Then** the Access Denied page is displayed.
7. **Given** the permissions API does not include "Knowledge base" in its response, **When** the user navigates to `/knowledgebase`, **Then** the Access Denied page is displayed.

---

### User Story 2 — Authorized Route Accessible (Priority: P1)

A user whose organization has access to all modules navigates to any route. The system validates the route against the permissions API response, finds a matching menu item, and renders the expected module content normally.

**Why this priority**: Equally critical — the access check must not accidentally block legitimate users from pages they should see.

**Independent Test**: Log in as a user whose permissions API response includes all items (Vivi, Customers, Features, Actions, Users, Roles, Prompts, Knowledge base groups, Battle card template). Navigate to each corresponding route and verify the correct module loads.

**Acceptance Scenarios**:

1. **Given** the permissions API includes "Users", **When** the user navigates to `/users`, **Then** the Users management page loads normally.
2. **Given** the permissions API includes "Roles", **When** the user navigates to `/roles`, **Then** the Roles page loads normally.
3. **Given** the permissions API includes "Roles", **When** the user navigates to `/handover`, **Then** the Handover page loads normally (handover maps to the Roles permission).
4. **Given** the permissions API includes "Customers", **When** the user navigates to `/customers`, **Then** the Customers page loads normally.

---

### User Story 3 — CRM Chat ViewTypeName Correctly Sent (Priority: P2)

An admin toggles CRM Chat (or any feature view type) on/off for a customer. When saving, the system sends the correct `ViewTypeName` value (e.g., "CRM Chat") to the feature toggle API rather than an empty string.

**Why this priority**: This is a data-correctness bug that causes the backend to receive incomplete data. It does not block navigation but affects feature configuration accuracy.

**Independent Test**: Open a customer's feature configuration, toggle a CRM Chat view type, save, and inspect the outgoing API request to verify `ViewTypeName` contains the correct view type name.

**Acceptance Scenarios**:

1. **Given** a customer has a CRM Chat view type available, **When** the admin toggles it and saves, **Then** the API request body includes `ViewTypeName: "CRM Chat"` (not an empty string).
2. **Given** a customer has multiple view types, **When** the admin modifies and saves them, **Then** each entry in the request body includes its correct `ViewTypeName`.

---

### Edge Cases

- What happens when the permissions API call fails or times out? The system should not show Access Denied prematurely; it should wait for the menu data to load before enforcing access checks.
- What happens when a route has no mapping in the access check function (e.g., a new page added in the future)? Currently it defaults to allowing access — this should be documented as expected behavior.
- What happens when the user navigates to a public route (`/dashboard`, `/vivi`, `/`)? These should always be accessible regardless of the API response.
- What happens when the permissions API returns menu items with inconsistent casing (e.g., "users" vs "Users")? The access check should be case-insensitive.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST validate every non-public route against the menu items returned by the permissions API before rendering page content.
- **FR-002**: System MUST display an Access Denied page when a user navigates to a route whose corresponding menu item is absent from the permissions API response.
- **FR-003**: System MUST allow access to public routes (`/dashboard`, `/vivi`, `/`) regardless of the permissions API response.
- **FR-004**: System MUST map each navigable route to its corresponding menu item name for access validation. The following mappings are required:
  - `/users` → "Users"
  - `/roles`, `/handover` → "Roles"
  - `/customers` → "Customers"
  - `/battlecardtemplates` → "Battle card template"
  - `/managebattlecards` → "Manage battle cards"
  - `/groups` → "Knowledge base groups"
  - `/knowledgebase` → "Knowledge base"
- **FR-005**: System MUST perform case-insensitive comparison when matching route names to menu item names.
- **FR-006**: System MUST NOT enforce access checks until the permissions API response has been received and processed.
- **FR-007**: System MUST send the correct `ViewTypeName` value (from the view type data, not the card name) when saving customer feature toggles via the feature configuration API.

### Key Entities

- **Menu Item**: A navigable module returned by the permissions API. Key attributes: id, name, moduleId, description, showSequence.
- **Route-to-Menu Mapping**: A lookup that associates each application URL path with the menu item name required for access.
- **Feature View Type**: A configurable view type for a customer. Key attributes: featureId, viewTypeId, viewTypeName, cardId, cardName, isAssigned.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of navigable routes have a corresponding entry in the access check mapping — no route bypasses the permissions gate.
- **SC-002**: Users without a given module in their permissions API response are shown Access Denied within 1 second of navigation, with no flash of restricted content.
- **SC-003**: Users with valid permissions can access all authorized pages without false denials — zero false-positive access blocks for authorized users.
- **SC-004**: The customer feature toggle API sends the correct `ViewTypeName` for every view type entry — no empty strings for items that have a defined view type name.

## Assumptions

- The permissions API (9777BE8E / GET_MENU_ITEMS) is the single source of truth for module-level access control.
- Public routes (`/dashboard`, `/vivi`, `/`) are always accessible and do not require a matching menu item.
- The `/handover` route shares the same permission as `/roles` (both require the "Roles" menu item).
- Routes with no mapping in the access check function default to allowed access (for backward compatibility with pages not yet covered).
- The `ViewTypeName` field should come from the `viewTypeName` property of the view type data, not from `cardName`.
