# Feature Spec: Ask Vivi People Card — Contact Load Fix

**Branch**: `001-contacts-elt-style` | **Date**: 2026-03-27

---

## Summary

When a user clicks a person in the Ask Vivi home page People card, the contact detail page opens but shows no contact data. Additionally, if a previous contact was open, its stale data may still be visible briefly. The fix ensures stale data is cleared immediately (showing a skeleton), and contact details load correctly for contacts that come from the agenda API.

---

## User Stories

### US1 — Clear Stale Data and Show Skeleton (P1)

**As a** user on Ask Vivi,
**when I** click a person in the People card,
**I want** any previously displayed contact data to be cleared immediately and a loading skeleton shown,
**so that** I don't see stale data from the previous contact.

**Acceptance Criteria**:
- Navigating to a new contact clears all previous contact card content immediately
- A loading skeleton is shown in the contact view while data loads
- The skeleton persists until real data or an empty state is shown

### US2 — Load Contact Data from People Card (P1)

**As a** user on Ask Vivi,
**when I** click a person in the People card,
**I want** the contact detail page to load with the correct person's data,
**so that** I can view their profile, intelligence, and activity.

**Acceptance Criteria**:
- Clicking a person in the People card opens their contact detail page with data
- If the contact has an email or LinkedIn URL (from the agenda API), the contact intelligence cards load
- If the contact has neither email nor LinkedIn, the contact view shows an appropriate empty state (not a blank page)
- The contact data matches the person clicked (not a cached previous contact)

---

## Root Cause

The `CrmPanel` component maps `AgendaContact` data to a `CrmRecord` type that only includes `id`, `name`, `pic`, and `linkedIn` — the `email` field from `AgendaContact` is dropped. When navigating to `/c/{contactId}`, no contact data beyond the ID is passed.

Dashboard looks up the contact in its paginated CRM list. Contacts visible in Ask Vivi come from the agenda/meetings API and may not be in the user's paginated contacts list. When not found after searching 10 pages, Dashboard resets all state to `null` — resulting in a blank contact view.

---

## Fix Scope

- `src/components/askVivi/home/CrmPanel.tsx`: Pass `email` and `linkedIn` in navigate state
- `src/pages/Dashboard.tsx`: Use navigate state as fallback when contact not found in paginated list
