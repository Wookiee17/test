# Research: Contact Associated Companies (SAL-626)

## Decision Log

### Card Pattern

**Decision**: Mirror `ContactDealsCard` (SAL-624) exactly — hook + card shell + callbacks + IntersectionObserver infinite scroll.

**Rationale**: SAL-624 is already merged to `develop`, battle-tested, and reviewed. The companies tile has an identical data shape and interaction model. Deviating from the established pattern would increase review overhead and risk divergence.

**Alternatives considered**:
- `ContactPastMeetingsCard` pattern (older, uses per-card fetch utility rather than `useContactCardData`) — rejected; the SAL-624 hook pattern is newer and more consistent
- TanStack Query — rejected; project standard is `useContactCardData` (custom SWR on top of IndexedDB)

---

### IndexedDB Cache Strategy

**Decision**: Re-use existing `contact_card_cache` IndexedDB store with key `contactCompanies_{contactId}` and TTL 30 min (same as `contactDeals_{contactId}`).

**Rationale**: `useContactCardData` abstracts all cache logic. No new store is needed — the key prefix differentiates companies from deals. TTL of 30 min is consistent with all other contact cards.

**Alternatives considered**: Separate store — rejected; no isolation benefit and increases IndexedDB schema version bump complexity.

---

### API Endpoint

**Decision**: `GET /E7B4C3D9/contacts/:contactId/companies?page=1&pageSize=20`

**Rationale**: User-provided endpoint. Backend already implemented. Response envelope assumed identical to SAL-624 (`data[]`, `totalCount`, `page`, `pageSize`, `hasNextPage`).

**Alternatives considered**: None — endpoint is fixed by the backend contract.

---

### Company Navigation

**Decision**: Use the existing `onCompanyClick(companyId, companyName, companyWebsite?)` callback already declared in `ContactTabularView` props (line 187) and `ContactTabWrapper`.

**Rationale**: Avoids new prop threading. `onCompanyClick` is already wired all the way from `Dashboard.tsx` through `ContactTabWrapper` → `TabManager` → `ContactTabularView`. No route change needed.

**Alternatives considered**: `useNavigate()` directly inside the card — rejected; company navigation in this app is handled via the callback pattern, not direct navigation, because opening a company triggers tab state changes in `TabManager`.

---

### Card Placement

**Decision**: Render `ContactCompaniesCard` immediately after the `ContactDealsCard` block in the `ContactTabularView` Masonry card grid.

**Rationale**: Deals and Companies are related business entities. Grouping them together above deeper intelligence cards (Education, Languages, etc.) matches the information hierarchy a sales rep would expect.

**Alternatives considered**: End of card list — rejected; users expect company context close to deal context.

---

### Icon

**Decision**: `Building2` from Lucide React.

**Rationale**: Standard building/company icon used elsewhere in the SalesLife codebase for company entities. `Briefcase` is already claimed by `ContactDealsCard`.

---

### Type Location

**Decision**: Append `ContactAssociatedCompany` and `ContactCompaniesResponse` to `src/types/index.ts` immediately after the SAL-624 block (`// SAL-624: Contact Associated Deals`).

**Rationale**: All shared types live in `index.ts` — consistent with project convention.
