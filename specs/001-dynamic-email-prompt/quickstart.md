# Quickstart: Dynamic Email Prompt

## What's Changing

The `DynamicEmailCard` component (`src/components/contact/cards/DynamicEmailCard.tsx`) is being updated to replace a free-form `<Textarea>` with a `<Select>` dropdown that fetches predefined prompt options from `API_BASE_URL/F3A82C1D`.

## Files to Modify

| File | Change |
|------|--------|
| `src/components/contact/cards/DynamicEmailCard.tsx` | Replace Textarea with Select dropdown, add prompt fetching logic |

## Reference Pattern

Follow `src/components/contact/cards/EmailPersonalizationCard.tsx` which already implements:
- Fetching dropdown data from API on mount
- shadcn/ui `<Select>` with loading/error states
- Defensive response parsing (PascalCase + camelCase)

## Dev Commands

```bash
npm run dev          # Start dev server
npx tsc --noEmit     # Type check
npm run build        # Production build
```

## Key Imports Needed

```typescript
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { API_BASE_URL } from "@/lib/utils";
```
