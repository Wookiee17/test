# Research: Deal Associated Contacts Card

**Phase**: 0 — Unknowns resolved before design  
**Date**: 2026-06-17

---

## Decision 1: Load-more mechanism

**Decision**: IntersectionObserver-based infinite scroll (no explicit "Load more" button).  
**Rationale**: `CompanyAssociatedContactsCard` uses an IntersectionObserver sentinel div (`threshold: 0.1`) to trigger `loadMore()` automatically as the user scrolls. The spec described a "Load more" button but the established codebase pattern is scroll-triggered. Using the same mechanism keeps the card visually and behaviourally consistent.  
**Alternatives considered**: Explicit "Load more" button (spec default) — rejected because the reference implementation uses scroll-trigger and the spec allows mirroring this pattern.

---

## Decision 2: onContactClick wiring

**Decision**: Accept `onContactClick?: (contactId: string, contactName: string, contactEmail?: string, linkedinUrl?: string) => void` as a prop — identical to the signature used by PYK, PYSK, ELT, and `CompanyAssociatedContactsCard`.  
**Rationale**: All contact-click interactions on the deal page funnel through `DealView`'s `onContactClick` prop with this exact 4-parameter signature. The card simply forwards to it from `ContactRow.onClick`.  
**Alternatives considered**: Internal navigation (`useNavigate`) — rejected because all deal-page cards delegate to the parent handler; the card must not own navigation directly.

---

## Decision 3: New endpoint constant

**Decision**: Add `export const GetDealAssociatedContacts = "D2F7A4C1";` to `src/lib/utils.ts` alongside the existing endpoint exports.  
**Rationale**: All API endpoint IDs are exported as named constants from `src/lib/utils.ts` (e.g., `GetCompanyAssociatedContacts = "B1D6E3A7"`). Following this pattern keeps endpoint IDs discoverable and refactorable.  
**Alternatives considered**: Inline string in the hook — rejected as inconsistent with every other endpoint in the codebase.

---

## Decision 4: New TypeScript types

**Decision**: Add `DealAssociatedContact` and `DealAssociatedContactsResponse` interfaces to `src/types/index.ts` mirroring their `Company*` equivalents.  
**Rationale**: `CompanyAssociatedContact` (line 1974) and `CompanyAssociatedContactsResponse` (line 1982) are the established pattern. No `DealAssociatedContact` type exists yet.  
**Alternatives considered**: Reuse `CompanyAssociatedContact` directly — rejected because the type is semantically tied to a company context; a named deal type improves readability and allows future divergence.

---

## Decision 5: Card placement in DealView

**Decision**: Position is controlled by `showSequence` from the `2EAE28A9` backend card config — not hardcoded. The backend has already registered "Associated contacts" in the Deals feature config. DealView filters `askViviCards` from localStorage by `feature.name === "Deals"` (or `featureId === "b8bb3e97-a30d-4c15-bee1-91796b404550"`), sorts by `showSequence`, and gates rendering with `dealCards.some((card) => card.name === "Associated contacts")`.  
**Rationale**: This is the established DealView pattern (same as "Deal Activities" card). No position hardcoding needed — backend config drives the order. User's "bottom" preference is satisfied by the `showSequence` value already set in the backend.  
**Alternatives considered**: Hardcoded last-position in JSX — rejected because the codebase pattern uses backend config for card visibility and ordering.

---

## Decision 6: No IndexedDB caching

**Decision**: Fresh fetch on every page load; no IndexedDB TTL caching in v1.  
**Rationale**: Stated assumption in spec. Company card uses 30-min stale-while-revalidate caching, but that is an optimisation that can be added later. Keeping the hook simpler reduces first-pass risk.  
**Alternatives considered**: 30-min TTL cache (company pattern) — deferred to follow-up.

---

## NEEDS CLARIFICATION — all resolved

| # | Item | Resolution |
|---|------|-----------|
| 1 | Load more UX | IntersectionObserver scroll trigger (mirrors company card) |
| 2 | Contact click interaction | PYK-style `onContactClick` prop delegation |
| 3 | Endpoint constant location | `src/lib/utils.ts` export |
| 4 | Types location | `src/types/index.ts` |
| 5 | Card position | Bottom of DealView (last card) |
| 6 | Caching | None in v1 |
