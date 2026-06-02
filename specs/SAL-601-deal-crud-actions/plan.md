# Implementation Plan: SAL-601 Deal CRUD

**Jira**: SAL-601
**Branch**: `feature/SAL-601-deal-crud-actions`
**Spec**: [spec.md](./spec.md)

## Architecture

Reuse the existing `DealList` sidebar (which already had unused `showAddModal` / `showEditModal` / `showDeleteConfirm` / `selectedDealForAction` state and `Plus` / `Pencil` / `Trash2` imports). Add a thin mutations hook + two presentational components.

### API Endpoints (added to `API_ENDPOINTS` in `src/lib/utils.ts`)

| Key | ID | Method | Path |
|-----|----|--------|------|
| `DEAL_CREATE` | `A3F2D1B4` | POST | `/{id}` |
| `DEAL_GET_BY_ID` | `C7E9F0A2` | GET | `/{id}` |
| `DEAL_UPDATE` | `B5D3C8E1` | PATCH | `/{id}` |
| `DEAL_DELETE` | `D4A6B2F9` | DELETE | `/{id}` |

Reused list endpoints: `GetCompaniesPaginated` (`47D7D715`), `GetContactsPaginated` (`F4012DB6`).

### New Files

- `src/components/deal/hooks/useDealMutations.ts` — `createDeal` / `updateDeal` / `deleteDeal`, native `fetch` + `authToken`, throws on non-ok.
- `src/components/deal/CreateEditDealModal.tsx` — unified `mode`-driven Dialog form; inline-rendered (non-portaled) scrollable Account & Contacts selectors.
- `src/components/deal/DeleteDealDialog.tsx` — shadcn `AlertDialog` confirmation with delete spinner.

### Modified Files

- `src/lib/utils.ts` — endpoint constants + `DEAL_STAGE_OPTIONS`.
- `src/types/index.ts` — `CreateDealRequest`, `UpdateDealRequest`.
- `src/components/deal/DealList.tsx` — wire `+` button, hover edit/delete, render the three modals.

## Key Decisions

- **Inline dropdowns, not Radix Popover**: Radix Dialog's `react-remove-scroll` blocks wheel events on portaled content, so the Account/Contacts lists are rendered inline inside `DialogContent` with a `fixed inset-0` click-catcher backdrop and an absolutely-positioned panel. Scroll container is a plain `<div style={{ maxHeight: 220, overflowY: "auto" }}>`.
- **Server-side filtering only**: search state drives the paginated fetch; no client-side cmdk re-filtering (which would otherwise hide valid rows).
- **Date normalisation**: `parseDealDate()` handles ISO, `dd/MM/yyyy`, and `MM/dd/yyyy` (disambiguates day vs month by `>12`).

## Verification

1. `npx tsc -p tsconfig.app.json --noEmit` → no new errors.
2. `npx vitest run tests/tickets/SAL-601` → 38/38 pass.
3. Manual: create (minimal + full), edit (pre-fill + save), delete (confirm), dropdown scroll via mouse wheel.
