# Requirements Checklist: SAL-601 Deal CRUD

## Create
- [x] `+` icon present in Deals sidebar header
- [x] Modal opens with Stage defaulting to "Discovery"
- [x] Minimal create (name + stage) succeeds
- [x] Full create includes amount, closedDate, companyId, contactIds
- [x] Submit disabled when name empty
- [x] List refreshes and navigates to new deal on success

## Edit
- [x] Pencil icon on card hover opens pre-filled modal
- [x] All fields pre-fill from the deal record
- [x] Out-of-list CRM stage preserved as selectable option
- [x] closedDate normalised from ISO / dd-mm / mm-dd
- [x] PATCH to `/{DEAL_UPDATE}/{id}` on save; list refreshes

## Delete
- [x] Trash icon on card hover opens confirmation dialog
- [x] Dialog names the deal; spinner while deleting
- [x] DELETE to `/{DEAL_DELETE}/{id}`; cancel makes no request
- [x] No automated test exercises delete (policy)

## Associations & UX
- [x] Account single-select via `GetCompaniesPaginated`; clearable
- [x] Contacts multi-select via `GetContactsPaginated`; removable badges
- [x] Dropdown lists scroll with mouse wheel inside the Dialog
- [x] Edit/delete icons match Contacts list styling

## Engineering
- [x] All mutations send `authToken` header
- [x] No new errors under `tsc -p tsconfig.app.json --noEmit`
- [x] 38/38 unit + adversarial tests pass
- [x] Native fetch, shadcn/ui, no axios, no new Context
