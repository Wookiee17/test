# Research: SAL-234 — Deal Header Company Quick Links

**Date**: 2026-04-29
**Branch**: `feature/SAL-234-deal-header-company-links`

---

## Decision 1: Component Modification Strategy

**Decision**: Extend `DealHeader.tsx` with new optional props rather than creating a new wrapper component.

**Rationale**: DealHeader is already the single header component used by DealView. Adding optional props (`companyName?`, `companyDomain?`, `companyId?`, `onOrgChartClick?`) keeps the change minimal and backwards-compatible with any other consumer of DealHeader.

**Alternatives considered**:
- Wrap DealHeader in a new `DealHeaderWithCompany` — rejected (unnecessary abstraction for a one-consumer component).
- Inline all company logic directly in DealView — rejected (violates co-location principle; header logic belongs in DealHeader).

---

## Decision 2: Company Logo Pattern

**Decision**: Use the Clearbit logo service (`https://logo.clearbit.com/{companyDomain}?size=80`) with an `onError` fallback rendering the company initial in a circular badge.

**Rationale**: Already established pattern in the existing Company Information card (DealView.tsx lines 963-980). Reusing it ensures visual consistency.

**Logo size in header**: 24×24px (compact, matches header height of 64px / `h-16`). The card used 40×40; the header is a tighter space.

**Alternatives considered**:
- 32×32 — slightly larger; acceptable but 24×24 better fits the inline text row.

---

## Decision 3: Layout Structure

**Decision**:
- **Left side** (same row as deal name): `[$ icon] [Deal Name] | [Logo 24×24] [Company Name]` — a single `flex items-center` row. Stage badge stays below in its current position.
- **Right side** (before amount): `[domain.com link] [Network icon]` — added to the existing right-side flex group.

**Rationale**: Matches the clarified spec (Q1 answer: same line as deal name). Right-side placement for website + org chart icon mirrors the existing CRM icon pattern.

**Company name font**: `font-semibold` same as deal name h2 (`font-semibold` per DealHeader.tsx line 85). A vertical divider (`|`) or subtle separator between deal name and company name aids scannability.

**Alternatives considered**:
- Company name in a smaller font-size — rejected (spec requires matching font style).
- Org chart icon as standalone row below — rejected (spec requires same header row, right side).

---

## Decision 4: Data Derivation — First Company

**Decision**: Use the already-computed `orgChartCompanyId` and `orgChartCompanyDomain` in DealView (lines 492-502), which already resolves the first company across both `deal.companies` (camelCase) and `deal.Companies` (PascalCase) arrays. Add a parallel `orgChartCompanyName` variable.

**Rationale**: Reuses existing logic; no new derivation pattern needed.

**New variable to add in DealView**:
```typescript
const orgChartCompanyName =
  deal?.companies?.[0]?.companyName ||
  deal?.Companies?.[0]?.CompanyName ||
  null;
```

---

## Decision 5: Website Link Rendering

**Decision**: Render `companyDomain` as a small `<a>` tag with `href="https://{companyDomain}"`, `target="_blank"`, `rel="noopener noreferrer"`. Use a `Globe` icon (already imported in DealView) with `text-xs` domain text.

**Rationale**: Same pattern used in the existing Company Information card (DealView line 990-999). Using the same Lucide `Globe` icon ensures consistency.

---

## Decision 6: Company Information Card Removal

**Decision**: Delete the entire Company Information card block from DealView.tsx (lines 915–1131). The card's functionality (logo, name, website link, org chart access) is fully absorbed by the updated DealHeader.

**Rationale**: FR-009 requires complete removal. The Masonry layout auto-reflows when the card is removed; no layout adjustments needed.

**Risk**: Deals using `deal.Companies` (PascalCase / HubSpot sync) — those are also handled in the card. The header already derives from both arrays via the `orgChartCompany*` variables, so no data is lost.

---

## Files Modified

| File | Change |
|------|--------|
| `src/components/deal/DealHeader.tsx` | Add 4 new optional props; add company logo+name (left); add website link + org chart icon (right) |
| `src/components/deal/DealView.tsx` | Add `orgChartCompanyName`; pass company props to DealHeader; remove Company Information card (lines 915–1131) |

**No new files required.**
