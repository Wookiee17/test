# Research: Team Member Tag & Filter in Contact List

**Date**: 2026-04-02
**Branch**: `001-contact-team-member-filter`

---

## Decision 1: Team Manager Detection

**Decision**: A user is a team manager if their `localStorage.getItem("userId")` matches the `manager.id` field in any `Team` object returned by the teams API (`B4E8C3D2`). The `teams` state is already loaded in Dashboard when a user navigates to the "teams" section. For the contact list view, the manager check can be derived by comparing the current user ID against the manager field of loaded teams.

**Rationale**: The app stores the current user's ID in `localStorage` under key `"userId"`. The `Team` type has a `manager: TeamMember` field with `id`, `firstName`, `lastName`. No dedicated "isManager" flag exists — it must be computed. Since teams are already fetched in Dashboard state (`teams: Team[]`), this avoids any new API call.

**Implementation**: Compute `isTeamManager = teams.some(t => t.manager.id === localStorage.getItem("userId"))` in Dashboard. Pass this boolean down to `ContactListSimple` as a new prop.

**Alternatives considered**:
- New dedicated API call for manager status — rejected (unnecessary, data already available)
- Role-based detection via `currentUserRoleId` — rejected (role IDs are for contact filtering, not team management)

---

## Decision 2: Team Member Owner Field on Contact

**Decision**: Extend the `Contact` type with an optional `ownerUserId?: string` and `ownerName?: string` field. These are assumed to be present in the contact list API response (`F4012DB6`) when the requesting user is a team manager. The backend already returns this data (per spec assumption).

**Rationale**: The current `Contact` type has no owner/team member field. Adding optional fields is non-breaking and follows existing patterns (`companyName?: string`, `companyId?: string` were added similarly). No new API call needed.

**Alternatives considered**:
- Adding a separate lookup by `userId` against team members list — rejected (O(n²) lookup on every render, fragile if contacts don't have matching userIds)
- Using `contact.userId` directly — rejected (this field represents the _creating_ user in the org context, which may differ from the team member who "owns" the contact in a manager's view)

---

## Decision 3: Team Member Filter Options Source

**Decision**: Derive the filter options list from the contact list API response itself. After contacts load, extract unique `{ ownerUserId, ownerName }` pairs from contacts that have these fields populated. Build the filter options dynamically from this deduped set.

**Rationale**: Confirmed in clarification session. No separate API call. Filter options naturally reflect only the team members who actually have contacts in the current view — avoids showing empty filter options for team members with no contacts.

**Alternatives considered**:
- Fetch from teams API (`B4E8C3D2`) — viable backup if contact response lacks enough owner data, but adds an extra API call
- Hard-code from `Team.members` list — shows all team members even if they have zero contacts in the filtered view; rejected

---

## Decision 4: Filter Trigger Behavior

**Decision**: Live filtering — each checkbox toggle immediately fires a new API call. The `memberUserIds` state is an array of selected user ID strings. On toggle, update the array and trigger `refreshContacts(1, true)` (reset to page 1).

**Rationale**: Confirmed in clarification session. Matches existing filter behavior for role and stage filters (which also trigger immediate refresh on change). Consistent UX.

**Implementation**: Follow the same pattern as `handleContactRoleFilterChange` and `onRoleFilterChange` in Dashboard/ContactListSimple.

---

## Decision 5: API Param Construction

**Decision**: When `selectedMemberUserIds` is non-empty, append `&memberUserIds=${selectedMemberUserIds.join(",")}` to the contact list API URL. When empty (no selection), omit the param entirely.

**Rationale**: Matches the spec requirement (FR-006, FR-007). Consistent with how `filterId` and `roleId` are conditionally appended in the existing URL construction:
```typescript
${contactsRoleFilterId && currentUserRoleId
  ? `&filterId=${encodeURIComponent(contactsRoleFilterId)}&roleId=${encodeURIComponent(currentUserRoleId)}`
  : ""}
```

---

## Decision 6: Chip Placement & Styling

**Decision**: Render a `<Badge>` component (from `src/components/ui/badge.tsx`) inline after the contact name `<h3>` tag, inside the existing `flex items-center gap-2` container at line 1193 of `ContactListSimple.tsx`. Use `variant="secondary"` as the base (gray pill), or a custom `bg-blue-100 text-blue-700` Tailwind class via `cn()` for a distinct ownership color that doesn't clash with status indicators.

**Rationale**: The `Badge` component is already in the UI library with accessibility built in. The `flex items-center gap-2` container at line 1193 naturally accommodates an inline chip after the name. The LinkedIn button already sits in this same flex row — the chip slots in between name and LinkedIn icon.

**Alternatives considered**:
- Dedicated column in the row — rejected (layout is card-based not table-based, no column concept)
- Before the contact name — rejected (name should remain the primary visual anchor)

---

## Key Files to Modify

| File | Change |
|------|--------|
| `src/types/index.ts` | Add `ownerUserId?: string; ownerName?: string` to `Contact` type |
| `src/components/contact/ContactListSimple.tsx` | Add chip after contact name; add Team Members filter section; add new props |
| `src/pages/Dashboard.tsx` | Compute `isTeamManager`; manage `selectedMemberUserIds` state; pass new props; update API URL construction |

---

## No Backend Changes Required

- API (`F4012DB6`) already returns owner data per contact
- API already accepts `memberUserIds` query param
- No new endpoints, no schema changes
