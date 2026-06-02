# Research: SAL-601 Deal CRUD

## Existing patterns reused

- **Deal creation form**: `src/components/meetings/MeetingDetail.tsx` (~line 5240) — inline-state Dialog form (name/amount/stage/closeDate/description). Adopted the same approach instead of React Hook Form.
- **Contacts list edit/delete UI**: `src/components/contact/ContactListSimple.tsx` (~line 1310) — hover pencil/trash buttons: `bg-teams-hover` base, pencil `hover:bg-teams-icon-hover`, trash `hover:bg-red-500`, both icons `w-4 h-4 text-foreground`. Mirrored exactly for deal cards.
- **Searchable selector**: `EditAttendeeContactModal.tsx` industry dropdown and `OnboardingForm.tsx` multi-selects (Popover + Command + Badge). Started here, then diverged (see Decisions).
- **Paginated list APIs**: `GetContactsPaginated` (`F4012DB6`) and `GetCompaniesPaginated` (`47D7D715`) from `src/lib/utils.ts`, already used by Dashboard `fetchContacts` / `fetchCompanies`.
- **Deal list shape**: `Dashboard.tsx` `fetchDeals` (`/368E0B86`) — deals carry camelCase `closedDate`, numeric `amount`, `companyDomain`, and mixed stage casings.

## Decisions & rationale

- **Why not Radix Popover for the selectors**: Radix Dialog wraps content in `react-remove-scroll`, which blocks wheel events on any element portaled outside the dialog. Both attempts (class `max-h`, inline `style` on cmdk `CommandList`) failed because the list is portaled. Resolved by rendering the dropdown inline within `DialogContent` (backdrop catcher + absolute panel).
- **Why drop cmdk filtering**: cmdk defaults to `shouldFilter=true`, re-filtering server-results client-side and hiding valid rows. Search is already server-side, so cmdk adds no value here.
- **Date formats**: list API returns ISO (`2025-07-31T…`), `dd/MM/yyyy` (`28/02/2026 7:30:05 AM`), and `MM/dd/yyyy` (`08/31/2025 08:13:44`). `parseDealDate()` disambiguates by treating a leading number `>12` as the day.

## Open questions / follow-ups

- Playwright E2E adversarial run deferred — requires env + OTP credentials.
- Old remote branch `feature/gate-summary-on-transcript` still exists (rename was local).
