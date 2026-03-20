# Research: Wrong Profile Card

## R1: Card Component Pattern

**Decision**: Follow the existing card pattern in `src/components/contact/cards/`
**Rationale**: All contact cards use the same structure: functional component, receive `ContactData`/props, use Tailwind with Teams design tokens (`bg-teams-secondary`, `border-teams-border`), include `<CardActions>` for feedback, return `null` when data is unavailable.
**Alternatives considered**: Creating a standalone widget outside the card system — rejected because it breaks consistency.

## R2: API Integration Pattern

**Decision**: Use native `fetch` with `authToken` header, matching existing card API patterns
**Rationale**: The project uses `fetch` exclusively (no axios). API calls use hex endpoint IDs. The endpoint `E4F7A1B2` follows the same pattern as other enrichment APIs (e.g., `773F2795` for icebreakers, `391ECA2F` for content analysis).
**Alternatives considered**: Using TanStack Query mutation — acceptable but simple `fetch` is consistent with how other cards make POST calls.

## R3: API Base URL

**Decision**: Use `Person_enrichment_GoLang_API_BASE_URL` (mapped to `config.apis.personEnrichment` / `VITE_PERSON_ENRICHMENT_API_BASE_URL`)
**Rationale**: The user's curl example shows `http://localhost:8080/api/v2/E4F7A1B2?x-client=saleslife`. The `x-client=saleslife` query param and `/api/v2/` path match the Person Enrichment GoLang API pattern used by other contact cards (e.g., `ContactIcebreakersCard` uses `Person_enrichment_GoLang_API_BASE_URL/773F2795?contact_id=...&x-client=saleslife`).
**Alternatives considered**: `GoLang_API_BASE_URL` — rejected because the enrichment API is the better match for the URL pattern.

## R4: Contact Data Fields

**Decision**: Use `contactData?.data?.id` for both `contact_id` and `person_id`, and `contactData?.data?.linkedin_url` for the current LinkedIn URL
**Rationale**: The `ContactData` interface has `id` (UUID) and `linkedin_url` fields. In `ContactTabularView.tsx`, `personId` is passed as `contactData?.data?.id` (line 2105). The LinkedIn URL is also available via the `contactLinkedinOverride` localStorage pattern.
**Alternatives considered**: Separate person_id field — not present in `ContactData` type; `id` serves as both contact_id and person_id.

## R5: Popover Component

**Decision**: Use existing `Popover` / `PopoverContent` / `PopoverTrigger` from `src/components/ui/popover.tsx` (Radix UI wrapper)
**Rationale**: Already used in `ContactTabularView.tsx` for filter dropdowns. Provides controlled open/close state via `open` / `onOpenChange` props.
**Alternatives considered**: Dialog/Modal — too heavy for this use case; popover is the right UX per the wireframe.

## R6: Toast Notifications

**Decision**: Use `useToast` hook from `@/hooks/use-toast`
**Rationale**: Standard pattern across the codebase. Supports `variant: "default"` for success and `variant: "destructive"` for errors.
**Alternatives considered**: None — this is the only toast system in the project.

## R7: LinkedIn URL Validation

**Decision**: Validate URL starts with `https://www.linkedin.com/in/` or `https://linkedin.com/in/`
**Rationale**: Matches spec FR-006. Simple startsWith check is sufficient — no need for complex regex.
**Alternatives considered**: Full URL regex validation — over-engineering for this use case.

## R8: Integration Point

**Decision**: Add `WrongProfileCard` as the last element in `getPersonalIntelligenceCards()` return array in `ContactTabularView.tsx`
**Rationale**: The function aggregates `personalInfoCards`, `professionalInfoCards`, and `socialMediaCards`. Adding the wrong profile card after `...socialMediaCards` places it last in the Personal Intelligence section as required.
**Alternatives considered**: Adding to `getSocialMediaCards()` — rejected because "Wrong profile?" is not a social media card; it's a cross-cutting utility card.
