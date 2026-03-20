# Quickstart: Dynamic Email & LinkedIn DM Generation

**Branch**: `001-dynamic-outreach` | **Date**: 2026-03-14

## Prerequisites

- Node.js + npm installed
- Environment variables configured (`.env` with `VITE_PERSON_ENRICHMENT_API_BASE_URL`)
- Valid `authToken` in localStorage (logged-in user session)

## Dev Server

```bash
npm run dev
```

Navigate to any contact → Personal Intelligence tab → scroll to the new "Dynamic Email" and "LinkedIn DM" cards.

## Files to Create

| File | Purpose |
| ---- | ------- |
| `src/components/contact/cards/DynamicEmailCard.tsx` | Dynamic Email generation card component |
| `src/components/contact/cards/LinkedInDMCard.tsx` | LinkedIn DM generation card component |

## Files to Modify

| File | Change |
| ---- | ------ |
| `src/components/contact/ContactTabularView.tsx` | Add `getOutreachCards()` aggregator, register both cards in `getPersonalIntelligenceCards()` |
| `src/types/index.ts` | Add TypeScript interfaces for API request/response types |

## Key Integration Points

1. **person_id**: `contactData?.data?.id` (from enrichment response, NOT `selectedContactId`)
2. **linkedin_url**: `contactData?.data?.linkedin_url`
3. **industry**: `contactData?.data?.current_work?.company_industry` or derived
4. **API base URL**: `Person_enrichment_GoLang_API_BASE_URL` from `@/lib/utils`
5. **Auth header**: `authToken: localStorage.getItem("authToken") || ""`

## Verification

1. Open a contact with enrichment data → Dynamic Email card should be enabled
2. Enter a prompt → Click "Generate Email" → Subject + body should appear
3. Click "Copy" → Clipboard should contain the content
4. Open a contact with LinkedIn URL → LinkedIn DM card should be enabled
5. Enter a prompt → Select type → Click "Generate" → Resolved message should appear
6. Open a contact WITHOUT enrichment → Dynamic Email should be disabled with message
7. Open a contact WITHOUT LinkedIn URL → LinkedIn DM should be disabled with message
