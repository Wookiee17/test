# Research: Contacts for the Company — Prospecting Intelligence

**Date**: 2026-03-19
**Branch**: `001-prospecting-contacts`

## Decisions

### 1. Hook Reuse Strategy

**Decision**: Reuse `useCompanyContacts` from `src/components/company/orgChartComponents/hooks/useCompanyContacts.ts` directly.

**Rationale**: The hook already handles all necessary concerns — fetching, normalization (`{ contacts: [...] }` → `ContactResponse[]`), deduplication, loading/error states, and `refetch`. No duplication needed.

**Alternatives considered**: Moving the hook to a shared location (`src/hooks/`) was considered but rejected — the hook is stable, the feature is additive, and moving it would require updating imports in the org chart feature (scope creep).

---

### 2. Component Location

**Decision**: Create `CompanyContactsCard.tsx` in `src/components/company/`.

**Rationale**: Follows the existing pattern — `CompanyEmailsCard`, `CompanyInsightsTab`, and other company-scoped cards live directly in `src/components/company/`. The new card is company-level (not org-chart-specific), so it does not belong in `orgChartComponents/`.

**Alternatives considered**: Placing inside `src/components/cards/` (like `RecentOrgChangesCard`) — rejected because that folder is for shared cross-domain cards; this card is company-specific.

---

### 3. Card Placement in Prospecting Intelligence Tab

**Decision**: Add a new full-width `div` row between the existing 3-column grid row and the `CompanyInsightsTab` row.

**Rationale**: Contacts are more directly relevant to prospecting actions than the InsightsTab (which shows LinkedIn analytics). Placing the Contacts card immediately below the 3-column row makes it the second thing a user sees, giving it high visibility.

**Alternatives considered**: Appending after `CompanyInsightsTab` — rejected because it buries the contacts below a tall insights section.

---

### 4. Contact Row Layout

**Decision**: Horizontal row layout per contact: avatar initial circle | name + title (stacked) | email | LinkedIn icon link.

**Rationale**: Matches the existing `CustomPeopleYouKnowCard` pattern. Horizontal rows are space-efficient for the full-width card and allow more contacts to be visible at once.

**Alternatives considered**: Card grid (2–3 columns of contact tiles) — rejected; overkill for a simple list and inconsistent with other contact displays in the page.

---

### 5. Max Height + Scroll

**Decision**: Cap the contact list at `max-h-72` (288px, ~6–7 rows) with `overflow-y-auto`.

**Rationale**: Prevents the card from overwhelming the page when there are many contacts. 6–7 rows give a good preview without excessive scrolling.

**Alternatives considered**: Pagination — rejected for this phase; scroll is simpler and sufficient.
