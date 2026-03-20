# Research: Contact Enrichment Loading Banner

## R1: Enrichment Status API Integration Pattern

**Decision**: Call the enrichment status API from Dashboard.tsx during the existing `fetchContactData` flow, before or in parallel with the main contact enrichment API (74683A13).

**Rationale**: Dashboard.tsx already orchestrates all contact API calls. Adding the enrichment status check here keeps the data-fetching logic centralized. The API response (`is_enriched`) is a simple boolean that can be passed as a prop to ContactTabularView.

**Alternatives considered**:
- Call from ContactTabularView directly — rejected because ContactTabularView doesn't make API calls; it receives data via props.
- Create a custom hook — rejected as overkill for a single boolean flag.

## R2: Banner Display Logic

**Decision**: Show the banner when `isContactEnriched === true` AND (`externalLoading || !contactData`). This mirrors the company banner pattern: `(isNewCompanyLoading || isLoading)`.

**Rationale**: The company banner uses two conditions — a flag for new companies and a computed loading state. For contacts, `isContactEnriched` serves as the "new contact being enriched" flag, and the existing `isLoading`/`contactData` absence serves as the "APIs still loading" signal.

**Alternatives considered**:
- Track individual API loading states (like company's setA-setF) — rejected because contacts only have 2 main APIs (74683A13 + 391ECA2F), not 6 sets.
- Always show banner when `isLoading` is true — rejected because banner should only show for enriched contacts, not every load.

## R3: API Endpoint Details

**Decision**: Use `GET ${Person_enrichment_GoLang_API_BASE_URL}/api/v2/${contactId}` with query params `x-client=saleslife`, `email`, `linkedin_url` and header `authToken`.

**Rationale**: Matches the curl example provided in the feature request. Uses the same `Person_enrichment_GoLang_API_BASE_URL` already imported in Dashboard.tsx.

**Alternatives considered**: None — endpoint is specified by the user.

## R4: Banner Placement in DOM

**Decision**: Insert banner JSX between `<ContactHeader />` and the tab navigation `<div>` in ContactTabularView.tsx, at approximately line 2873.

**Rationale**: This is the exact same position as the company banner (between header and tabs). It's visible immediately, doesn't disrupt tab interaction, and follows the established pattern.

**Alternatives considered**:
- Above ContactHeader — rejected as too aggressive.
- Inside scrollable content area — rejected because it would scroll away.

## R5: Long Loading Timer Pattern

**Decision**: Use a `setTimeout` with 3-second delay to show the secondary message, matching the company banner's `isLongLoading` pattern.

**Rationale**: The company banner shows "This may take up to a few minutes..." after a delay. Using the same 3-second timeout provides consistency.

**Alternatives considered**: 5-second delay — rejected for consistency with company banner.

## R6: Contact Switch Reset

**Decision**: Reset `isContactEnriched` state to `false` and clear the long-loading timer whenever `selectedContactId` changes.

**Rationale**: The existing pattern in ContactTabularView.tsx already resets states on contact change (line 223-229). The enrichment status must also reset to avoid showing stale banner state for a new contact.

**Alternatives considered**: None — this is the standard pattern.
