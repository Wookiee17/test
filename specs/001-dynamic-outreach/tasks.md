# Tasks: Dynamic Email Generation

**Input**: Design documents from `/specs/001-dynamic-outreach/`
**Prerequisites**: plan.md, spec.md, data-model.md, contracts/dynamic-email-api.md
**Scope**: Dynamic Email card only (LinkedIn DM Card deferred)

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Types & Foundation)

**Purpose**: Add TypeScript interfaces needed by the Dynamic Email card

- [x] T001 [P] Add `DynamicEmailResponse` interface to `src/types/index.ts` — Define interface with fields: `status: number`, `message: string`, `data: { subject: string; body: string }`. Place near existing API response types.

---

## Phase 2: User Story 1 - Generate a Dynamic Email for a Contact (Priority: P1) — MVP

**Goal**: A sales rep can enter a prompt on the Personal Intelligence tab, generate a personalized email (subject + body) using the contact's enrichment person_id, copy the result, and regenerate with a different prompt.

**Independent Test**: Navigate to an enriched contact's Personal Intelligence tab → enter a prompt → click "Generate Email" → verify subject and body appear → click Copy → verify clipboard → change prompt → regenerate → verify new content replaces old.

### Implementation for User Story 1

- [x] T002 [P] [US1] Create `DynamicEmailCard` component in `src/components/contact/cards/DynamicEmailCard.tsx` — Props: `personId?: string`, `contactName?: string`. Use shadcn/ui `Card`, `CardHeader`, `CardContent`. Include:
  - **State**: `prompt` (string), `generatedEmail` (null | { subject, body }), `isLoading` (boolean), `error` (string | null), `copiedSubject` (boolean), `copiedBody` (boolean)
  - **Disabled state**: When `personId` is falsy, show a message "Enrichment data required to generate emails" and disable the prompt textarea and generate button
  - **Prompt input**: shadcn/ui `Textarea` with placeholder "Describe the email you want to generate..."
  - **Generate button**: shadcn/ui `Button` with text "Generate Email", disabled when `prompt` is empty or `isLoading` is true. Show `Loader2` spinner icon when loading
  - **API call**: On generate click, POST to `${Person_enrichment_GoLang_API_BASE_URL}/359E695A` with headers `{ 'Content-Type': 'application/json', authToken: localStorage.getItem('authToken') || '' }` and body `{ person_id: personId, prompt }`. Use AbortController for cleanup on unmount. Parse response as `DynamicEmailResponse`
  - **Error handling**: On non-200 or network error, set `error` state with user-friendly message "Failed to generate email. Please try again." Show error inline with a "Retry" button that re-triggers the same fetch
  - **Generated email display**: Show subject in a styled div with bold label "Subject:" and body in a pre-formatted div preserving `\n` line breaks (use `whitespace-pre-wrap`). Each section has a copy button using `navigator.clipboard.writeText()` with Check/Copy icon toggle (2s timeout), following the pattern in `EmailPersonalizationCard.tsx`
  - **Regeneration**: When user changes prompt after generation, the generate button becomes active again. Clicking it replaces previous results with new generation
  - Import `Person_enrichment_GoLang_API_BASE_URL` from `@/lib/utils`, `cn` from `@/lib/utils`, icons from `lucide-react` (Loader2, Copy, Check, Mail)

- [x] T003 [US1] Register `DynamicEmailCard` in `src/components/contact/ContactTabularView.tsx` — Add a `getOutreachCards()` function that returns an array containing `<DynamicEmailCard key="dynamic-email" personId={contactData?.data?.id} contactName={contactData?.data?.display_name} />`. Spread `getOutreachCards()` into the return array of `getPersonalIntelligenceCards()` after `...socialMediaCards`. Import `DynamicEmailCard` at the top of the file.

**Checkpoint**: Dynamic Email card is fully functional. Navigate to enriched contact → generate email → copy → regenerate. Verify disabled state on non-enriched contact.

---

## Phase 3: Polish & Verification

**Purpose**: Ensure build passes and no regressions

- [x] T004 Run `npx tsc --noEmit` to verify no type errors introduced
- [x] T005 Run `npm run build` to verify production build succeeds
- [x] T006 Manual verification per quickstart.md: test enriched contact (generate + copy), non-enriched contact (disabled state), error state (disconnect network), and regeneration flow

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **User Story 1 (Phase 2)**: T002 can start in parallel with T001 (different files). T003 depends on T002 completion
- **Polish (Phase 3)**: Depends on Phase 2 completion

### Parallel Opportunities

```
T001 ──┐
       ├──► T003 ──► T004 ──► T005 ──► T006
T002 ──┘
```

- T001 and T002 can run in parallel (different files: `src/types/index.ts` vs `src/components/contact/cards/DynamicEmailCard.tsx`)
- T003 requires both T001 and T002 complete (needs the type and the component)
- T004–T006 are sequential verification steps

---

## Implementation Strategy

### MVP (This Iteration)

1. Complete Phase 1: Add `DynamicEmailResponse` type
2. Complete Phase 2: Build and register `DynamicEmailCard`
3. Complete Phase 3: Verify build + manual test
4. **DONE**: Dynamic Email generation is functional

### Future Iteration (Deferred)

- LinkedIn DM Card (User Story 2) — will be implemented separately per user request

---

## Notes

- All API calls use `Person_enrichment_GoLang_API_BASE_URL` from `@/lib/utils` (same base URL as enrichment endpoint 74683A13)
- `person_id` comes from `contactData?.data?.id` (enrichment response), NOT `selectedContactId` (CRM contact ID)
- No caching — each generation is prompt-dependent and on-demand
- Follow existing card patterns: shadcn/ui Card components, `navigator.clipboard.writeText()` for copy, `Loader2` spinner for loading
- Copy-to-clipboard pattern: Check/Copy icon toggle with 2-second timeout (same as `EmailPersonalizationCard.tsx`)
