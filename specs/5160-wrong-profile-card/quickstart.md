# Quickstart: Wrong Profile Card

## Prerequisites

- Node.js + npm installed
- Project dependencies installed (`npm install`)
- Development server running (`npm run dev`)

## Files to Create

1. `src/components/contact/cards/WrongProfileCard.tsx` — New card component

## Files to Modify

1. `src/components/contact/ContactTabularView.tsx` — Add WrongProfileCard to `getPersonalIntelligenceCards()` return array

## Development Steps

1. Create `WrongProfileCard.tsx` following existing card patterns in `src/components/contact/cards/`
2. Import and add the card as the last item in `getPersonalIntelligenceCards()` in `ContactTabularView.tsx`
3. Test by navigating to a contact page with a LinkedIn profile
4. Verify the card appears last in the Personal Intelligence section
5. Test the popover flow: open, edit, validate, save, cancel

## Validation

```bash
npx tsc --noEmit    # Type check
npm run build       # Build check
npm run dev         # Manual testing
```
