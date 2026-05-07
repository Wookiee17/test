# Research: Company & Meeting Pages — My Contacts & People You Know Cards

**Branch**: `001-company-contact-cards` | **Date**: 2026-05-04

---

## Findings

### Decision 1 — Card Component Strategy

**Decision**: Enhance the existing `PeopleYouKnowCard.tsx` to accept optional `isLoading`, `error`, and `onPersonClick` props rather than creating new card components.

**Rationale**: The current `PeopleYouKnowCard` only accepts `data: Personnel[]` and lacks loading/error/click states that the DealView implementation has. Rather than duplicating JSX across three pages (as DealView currently does inline), enhancing the shared component is the minimum change needed and prevents future drift.

**Alternatives considered**:
- Create separate `MyContactsCard.tsx` and `PeopleYouKnowEnhancedCard.tsx` — rejected, doubles the component count for identical UI
- Inline JSX per page (DealView pattern) — rejected, violates SC-007 (no duplicated rendering logic)

---

### Decision 2 — Data Source Split ("My Contacts" vs "People You Know")

**Decision**: Both cards source from `companyApiResponsePeopleYouKnow.data.contacts` (`Personnel[]`). "My Contacts" filters to contacts where `is_contact === true`; "People You Know" shows remaining contacts where `is_contact === false` (or all contacts if no split applies).

**Rationale**: The `Personnel` interface already has an `is_contact: boolean` field. Splitting on this field naturally maps to:
- `is_contact === true` → contacts the rep already has a relationship with = **My Contacts**
- `is_contact === false` → people known through the organisation but not yet direct contacts = **People You Know**

No new API call required. Same endpoint (43EDAF7F) already fetched via `companyApiResponsePeopleYouKnow`.

**Alternatives considered**:
- Separate API endpoints per card — rejected (user explicitly confirmed same APIs, no new calls)
- Show same full data in both cards — rejected, redundant and confusing

---

### Decision 3 — Company Page Placement

**Decision**: Add the two new cards to the `getCorporateIntelligenceCards()` function in `CompanyTabularView.tsx`, in the same card array as the existing ELT card. No layout changes; cards render at natural position determined by the cards array.

**Rationale**: The ELT card already lives in this function and renders alongside other corporate intelligence cards. Adding My Contacts and People You Know here keeps all relationship-context cards together, consistent with user intent ("same place where they are, no change in placement").

**Alternatives considered**:
- Add to Prospecting Intelligence tab only (where PeopleYouKnowCard already appears) — rejected, user wants them in the main card area alongside ELT
- New dedicated section — rejected, user said no layout change

---

### Decision 4 — Meeting Page Data Fetching

**Decision**: Add domain-based fetching of `companyApiResponsePeopleYouKnow` data inside `MeetingDetail.tsx` using the meeting's associated company domain, calling the same endpoint (43EDAF7F) that the Company and Deal pages use.

**Rationale**: MeetingDetail has no contact network data at all currently. The meeting detail API response already includes company domain information. Fetching inside MeetingDetail keeps the pattern consistent with how DealView fetches (via `useDealCache`) — a local fetch triggered by the domain.

**Alternatives considered**:
- Pass contact data as a prop from parent — rejected, MeetingDetail is deep in the component tree and parent doesn't have this data
- Reuse cached data from previous navigation — rejected, not reliable; user may navigate directly to meeting page

---

### Decision 5 — Enhanced PeopleYouKnowCard Props

**Decision**: Add these optional props to `PeopleYouKnowCard`:
```typescript
interface PeopleYouKnowCardProps {
  data: Personnel[];
  title?: string;                          // card header label (default: "People You Know")
  isLoading?: boolean;                     // show skeleton state
  error?: string | null;                   // show error state
  onPersonClick?: (person: Personnel) => void;  // contact navigation
}
```

**Rationale**: Makes the component fully reusable across all three pages with identical rendering logic. The `title` prop allows "My Contacts" vs "People You Know" label without a separate component. All existing usages (Company Prospecting tab) continue to work unchanged since all new props are optional.

---

### Existing Component Status

| Component | Location | Status | Change Needed |
|-----------|----------|--------|---------------|
| `PeopleYouKnowCard` | `src/components/cards/PeopleYouKnowCard.tsx` | Minimal (63 lines) | Add loading/error/click/title props |
| `KeyPersonnelCard` | `src/components/cards/KeyPersonnelCard.tsx` | Complete | No change |
| `CompanyTabularView` | `src/components/company/CompanyTabularView.tsx` | Has ELT card | Add My Contacts + People You Know in `getCorporateIntelligenceCards()` |
| `MeetingDetail` | `src/components/meetings/MeetingDetail.tsx` | No contact cards | Add fetch + two card renders in CSS columns layout |

---

### Existing Data Flow (Company Page)

```
Parent (Dashboard/CompanyList)
  → fetches endpoint 43EDAF7F (companyApiResponsePeopleYouKnow)
  → fetches endpoint 87D072DB (companyApiResponseKeyPersonnel → ELT)
  → passes as props to CompanyTabWrapper
    → passes to CompanyTabularView
      → getCorporateIntelligenceCards() renders KeyPersonnelCard (ELT) ✓
      → getCorporateIntelligenceCards() will render My Contacts + People You Know (new) ←
      → Prospecting Intelligence tab also renders PeopleYouKnowCard (existing, unchanged)
```

---

### `Personnel` Interface (from `src/types/index.ts`)

```typescript
export interface Personnel {
  id: string;
  name: string;
  email: string;
  linked_in: string;
  title: string;
  profile_pic: string;
  is_contact: boolean;  // ← key field for My Contacts vs People You Know split
  role?: string;
  persona?: string;
}
```

No new types required.
