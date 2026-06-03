# Quickstart: Manual Contact Stage Override (SAL-597)

**For developers picking up implementation.** Frontend-only, branch `feature/SAL-597-manual-contact-stages`.

## What you're building

A 4-swatch segmented control (green / yellow / red / **grey**) on the contact card and contact detail view that lets a rep manually set a contact's stage. Manual stage beats the activity-derived stage, persists, and is filterable. Grey = parked / not-interested. No CRM push, no outreach tasks (deferred).

## The 5-minute mental model

```
Contact (now has: stage?, manualOverride?)
        │
        ▼
getContactStage(contact)  ──►  manual `stage` if set, else activity-derived (green/yellow/red)
        │
        ├──► colour dot on card (replaces getStageIndicator's derivation)
        ├──► colour dot / control in detail view
        └──► stageFilteredContacts (filter, now incl. grey)

ContactStageControl  ──click──►  PATCH F7C3A291/<id>  ──►  optimistic local + IndexedDB update
                                         └─ fail ─► revert + error toast
```

## Files to touch

| File | Change |
|---|---|
| `src/types/index.ts` | add `ContactStage` type; add `stage?` + `manualOverride?` to `Contact` |
| `src/lib/colors.ts` | add `STATUS_COLORS.NEUTRAL = '#9CA3AF'`; add `STAGE` map |
| `src/lib/utils.ts` | add `export const UpdateContactStage = "F7C3A291"` |
| `src/components/contact/utils/contactStage.ts` | NEW — `getContactActivityStage`, `getContactStage`, `STAGE_META` |
| `src/components/contact/ContactStageControl.tsx` | NEW — segmented control + PATCH/optimistic/revert |
| `src/components/contact/ContactListSimple.tsx` | render control on card; use `getContactStage` for dot; add grey filter row; widen filter type |
| `src/components/contact/ContactTabularView.tsx` (+ `cards/ContactBasicInfoCard.tsx`) | render control in detail view |
| `src/pages/Dashboard.tsx` | `stageFilteredContacts` uses `getContactStage`; widen `contactsStageFilter` to incl. `'grey'` |

## API call (copy the existing pattern)

Model on the Edit-contact fetch at [ContactListSimple.tsx:1769](../../src/components/contact/ContactListSimple.tsx#L1769), but method `PATCH`, endpoint `UpdateContactStage`, body per [contracts/contact-stage.md](./contracts/contact-stage.md):

```ts
await fetch(`${API_BASE_URL}/${UpdateContactStage}/${contact.id}?${getAppVersionParam()}`, {
  method: 'PATCH',
  headers: { authToken: localStorage.getItem('authToken') || '', 'Content-Type': 'application/json' },
  body: JSON.stringify(buildStageBody(currentStage, picked)), // see data-model state-transition table
});
```

## Body builder logic

```
picked === current            → no request
picked === 'grey'             → { stage: 'grey' }
current === 'grey' && active  → { stage: picked, manualOverride: false }
otherwise (active)            → { stage: picked }
```

## Verify it works

1. `npx tsc --noEmit` clean, `npm run build` clean.
2. `npm run dev` → open a contact. Change red→green via the swatch group: dot updates instantly. Reload → still green.
3. Set grey → dot greys out, contact appears under the new **Grey** filter, disappears from active-only views.
4. From grey, pick yellow → leaves grey, shows yellow.
5. Simulate a failed PATCH (devtools offline / mock 500) → dot reverts, error toast appears.
6. Confirm no CRM-side change (network tab shows only the SalesLife PATCH; no CRM call).

## Don't

- Don't send `outreachTypeId` (deferred).
- Don't add a separate "Re-engage" button (it's implicit — picking a colour while grey).
- Don't add axios, a new Context provider, or `strict` TS flags.
- Don't hardcode the grey hex inline — use the `STAGE`/`STATUS_COLORS` constant.
