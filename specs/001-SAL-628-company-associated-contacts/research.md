# Research: Company Associated Contacts (SAL-628)

## R1. Card & hook pattern

**Decision**: Mirror SAL-626's `ContactCompaniesCard` (`src/components/contact/cards/ContactCompaniesCard.tsx`) and `useContactCompanies` (`src/components/contact/hooks/useContactCompanies.ts`) on the company side — same card shell (header + count, loading skeletons, error+retry, empty, list, infinite-scroll sentinel, `CardActions`) and the same hook contract (`contacts`, `totalCount`, `hasNextPage`, `isLoading`, `isRefreshing`, `isFetchingMore`, `error`, `loadMore`).

**Rationale**: SAL-628 is the explicit inverse of SAL-626 ("styled and structured exactly like the existing Associated Companies tile"). Reusing the proven shell guarantees visual and behavioural consistency and minimizes risk.

**Alternatives considered**: Extending the existing domain-matching `CompanyContactsCard` — rejected: that card is purpose-built for domain-matching CRM + org-chart merge with a different data source and no pagination/SWR-cache; conflating the two would muddy both.

## R2. Caching engine & store

**Decision**: Reuse the existing `useContactCardData<T>` SWR hook and the existing `contact_card_cache` IndexedDB store. Call it with `contactId: companyId` and `cardType: "companyAssociatedContacts"`, producing cache key `{companyId}_companyAssociatedContacts` (TTL 30 min via the existing `getContactCardCache`/`saveContactCardCache`).

**Rationale**: `useContactCardData` treats its `contactId` param as an opaque cache-id string — it already provides stale-while-revalidate, abort-on-id-change, race guards, and background-refresh tracking (FR-011). The cache key namespace is disjoint from real contacts because the cardType differs and the id is a companyId. This satisfies the "no new IndexedDB store" constraint with zero changes to the wrapper.

**Alternatives considered**:
- New `company_card_cache` store + `useCompanyCardData` hook — rejected: adds a DB store/version bump and duplicates a working hook for no functional gain.
- TanStack Query — rejected: project pattern for these tiles is the bespoke IndexedDB SWR hook; introducing Query here would diverge from SAL-624/626.

## R3. Infinite scroll

**Decision**: `IntersectionObserver` on a bottom sentinel `<div ref={sentinelRef}>`, threshold 0.1, calling `loadMore()` on intersect — identical to `ContactCompaniesCard`.

**Rationale**: Matches FR-008 and the established pattern; `loadMore` is internally guarded against concurrent/duplicate fetches (`!hasNextPage || isFetchingMore` early return).

## R4. Contact navigation — "open in tabular"

**Decision**: Each row calls the existing `onContactClick(contactId, name, email?, linkedin?)` prop already declared on `CompanyTabularView` (line 213) and wired to `TabManager`, which opens the contact in the tab-based ("tabular") view. The new card receives this prop straight from `CompanyTabularView`.

**Rationale**: This is exactly how SAL-626 opens a company (via `onCompanyClick`) and how the org chart opens contacts. The associated contacts returned by the API already have real `contactId`s, so the tab opens directly.

**Alternatives considered**: Reusing `handlePersonClick` (used by the existing `CompanyContactsCard`) — rejected: `handlePersonClick` POSTs to `8D1FD405` to *create* a contact before opening (needed for org-chart persons who may not be CRM contacts). Associated contacts already exist, so calling `onContactClick` directly avoids an unnecessary create call.

## R5. Card placement & gating

**Decision**: Render unconditionally whenever `selectedCompanyId` is present, in the Overview tab's right column immediately after the `CompanyContactsCard` / `CompanyEmailsCard` block (~line 1893).

**Rationale**: Confirmed in `/clarify` — no dependency on a server-driven company card-config entry (unlike the existing "Contacts"/"Emails" cards which are gated by `companyCards.some(card => card.name === ...)`). Placing it next to the domain-matching Contacts tile makes the cross-domain distinction obvious to reps.

## R6. Contact entity shape & defensive normalizer

**Decision**: Model `CompanyAssociatedContact` on the existing `ContactResponse` (`contactId`, `name`, `email`, `designation`, `linkedin`) plus a `jobTitle` alias. Normalize the raw API rows with a tolerant mapper (same approach as `useCompanyContacts`):

```
contactId : row.contactId ?? row.id
name      : row.name ?? row.displayName ?? `${row.firstName ?? ''} ${row.lastName ?? ''}`.trim()
email     : row.email ?? ''
jobTitle  : row.jobTitle ?? row.designation ?? row.title ?? ''
linkedin  : row.linkedin ?? row.linkedInUrl ?? ''
```

**Rationale**: The exact field names of the new `B1D6E3A7` endpoint could not be probed live during planning (no env + auth token available). The codebase already handles this uncertainty defensively for company contacts; reusing that pattern makes the card robust to either `jobTitle`/`designation`/`title` and `id`/`contactId` naming.

**Verification (deferred from `/clarify`)**: A `/implement` task MUST confirm the live response shape (run the request against a real company with an `authToken`, or inspect a captured payload) and tighten the normalizer / data-model accordingly. See contracts doc and tasks.md.

## R7. Envelope shape

**Decision**: Assume the SAL-626 pagination envelope: `{ data: Row[], totalCount, page, pageSize, hasNextPage }`, with defensive fallbacks (`json.data ?? []`, `json.totalCount ?? 0`, `json.hasNextPage ?? false`). Also tolerate `json.contacts` as an alternate array key (as `useCompanyContacts` does).

**Rationale**: The endpoint shares the SAL-626 paginated convention (same `?page=&pageSize=` contract). Defensive fallbacks prevent crashes if a field is absent. Confirmed/tightened during the `/implement` verification task.

## Constraints confirmed (from CLAUDE.md)

- Native `fetch` with `authToken` header — yes (mirrors `useContactCompanies`)
- No axios — yes
- No new Context providers — yes
- No new routes — yes (tab opens via existing `onContactClick`)
- No new IndexedDB store — yes (reuses `contact_card_cache`)
- shadcn/ui + Lucide + `cn()` — yes
