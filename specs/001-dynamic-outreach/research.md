# Research: Dynamic Email & LinkedIn DM Generation

**Branch**: `001-dynamic-outreach` | **Date**: 2026-03-14

## R1: API Base URL for New Endpoints

**Decision**: Use `Person_enrichment_GoLang_API_BASE_URL` (maps to `VITE_PERSON_ENRICHMENT_API_BASE_URL`) for both new endpoints (`359E695A` and `A95A3E8D`).

**Rationale**: The existing enrichment endpoint `74683A13` uses this same base URL with the pattern `${BASE_URL}/${ENDPOINT_ID}`. The new endpoints follow the identical pattern (`/359E695A`, `/A95A3E8D`) and are hosted on the same person-data service. This avoids adding new environment variables.

**Alternatives considered**:
- `GoLang_Person_Url` (`VITE_PERSON_API_BASE_URL`) — different service, not confirmed to host these endpoints
- New env var `VITE_PERSON_DATA_API_BASE_URL` — unnecessary if existing URL works

## R2: Where `person_id` Comes From

**Decision**: Extract from `contactData?.data?.id` — the enrichment API response's `id` field.

**Rationale**: The `ContactData` interface has `id: string` which is the person_id returned by the enrichment API (`74683A13`). This is already used by `AskViviContact` component (`personId={contactData?.data?.id}`) and the content analysis API (`391ECA2F`). This is distinct from `selectedContactId` which is the CRM contact ID.

**Alternatives considered**:
- Using `selectedContactId` — this is the CRM contact ID, NOT the enrichment person_id (spec explicitly prohibits this)

## R3: Where `industry` Comes From for LinkedIn DM

**Decision**: Derive from `contactData?.data?.current_work?.company_industry` or `contactData?.data?.current_work?.title` context. If `current_work` doesn't have an explicit industry field, use the company name or job title as a fallback.

**Rationale**: The `ContactData` interface includes `current_work?: CurrentWork` which contains the contact's current employment. Industry is a property of the company context. The `CurrentWork` type likely includes company-level data. If industry is not directly available, we can pass an empty string and let the API handle it gracefully.

**Alternatives considered**:
- Fetching company data separately — adds complexity and an extra API call
- Making industry user-editable — over-engineering for v1; can be added later

## R4: `x-client` Parameter Value

**Decision**: Use `clientEnv` from the existing config pattern, same as other enrichment API calls. Fallback: hardcoded `"saleslife"` as seen in `ContactIcebreakersCard`.

**Rationale**: The existing icebreakers card uses `x-client=saleslife` hardcoded. The enrichment API uses `x-client=${clientEnv}` from a variable. Both patterns exist — we'll follow the `clientEnv` approach for consistency with the enrichment flow.

**Alternatives considered**:
- Hardcoding `"saleslife"` — simpler but less environment-aware

## R5: Card Component Pattern

**Decision**: Create two standalone card components following the existing card pattern:
1. `DynamicEmailCard.tsx` in `src/components/contact/cards/`
2. `LinkedInDMCard.tsx` in `src/components/contact/cards/`

**Rationale**: Existing cards follow this pattern:
- Define a props interface (receives `contactData`, `contactId`, etc.)
- Use `useContactCardData` hook for data fetching with caching (optional — for on-demand generation, direct `useState` + `fetch` is more appropriate since results aren't cached)
- Use shadcn/ui `Card`, `CardHeader`, `CardContent` components
- Use `navigator.clipboard.writeText()` for copy with visual feedback (Check/Copy icon toggle)
- Loading state via spinner or skeleton
- Error state via toast or inline message

For these cards, since generation is on-demand (user clicks "Generate"), we should NOT use `useContactCardData` (which auto-fetches). Instead, use direct `useState` + `fetch` with an AbortController.

**Alternatives considered**:
- Using `useContactCardData` hook — designed for auto-fetch on mount, not on-demand generation
- Single combined card — clarification confirmed two separate cards

## R6: Card Registration in Personal Intelligence Tab

**Decision**: Add both new cards to the `getPersonalIntelligenceCards()` function via a new sub-aggregator function (e.g., `getOutreachCards()`), appended after `socialMediaCards`.

**Rationale**: The existing pattern groups cards by category:
- `getPersonalInfoCards()` → Basic info, contacts, locations, interests
- `getProfessionalInfoCards()` → Work, education, languages, personnel
- `getSocialMediaCards()` → LinkedIn posts

A new `getOutreachCards()` keeps the pattern consistent and groups the two generation cards logically.

**Alternatives considered**:
- Adding directly to `getSocialMediaCards()` — semantically incorrect, outreach generation ≠ social media display
- Adding to `getPersonalInfoCards()` — too crowded, wrong category

## R7: LinkedIn DM Variable Resolution

**Decision**: Replace `{{variable}}` placeholders in the template string with actual values from the `variables` array in the API response before displaying.

**Rationale**: The API returns:
```json
{
  "template": "Hi {{first_name}}, ...",
  "variables": [{ "variable": "first_name", "value": "John" }],
  "sl_variables": [{ "variable": "company_names", "value": ["Acme Corp"] }]
}
```
We need to iterate over `variables` and `sl_variables`, replacing each `{{variable_name}}` with its value. For array values (like `company_names`), join with ", ".

**Alternatives considered**:
- Showing raw template with variables listed separately — poor UX, user would have to mentally substitute
- Only resolving `variables`, ignoring `sl_variables` — would leave unresolved placeholders
