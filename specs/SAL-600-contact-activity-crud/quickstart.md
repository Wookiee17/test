# Quickstart / Verification: SAL-600 Contact Activity CRUD

## Build & type checks

```bash
npx tsc -p tsconfig.app.json --noEmit   # no new errors
npm run build                            # clean
npx vitest run tests/tickets/SAL-600     # create/edit/mapping unit tests (NO delete test)
```

## Runtime verification items (resolve plan risks R1–R3 before/with wiring)

Open a contact detail view in **demo** (then prod, per ticket) with a logged-in session.

1. **R1 — mutable id + source**: In DevTools, inspect the `GET /B9C4E2A7?contactId=` response. Confirm which raw field holds the `contact_activity` id (`activityId` / `id` / `activity_id`) and which field marks rep-logged vs CRM (`source`). If absent/unreliable, confirm `GET /B2C3D4E5/contacts/{id}/activities` returns `activityId` and use it as the source for the mutable subset.
2. **R3 — create coverage**: Log one activity of **each** of the six types; confirm 2xx and that each appears in the timeline with the correct icon:
   - Call → phone, Email → envelope, Meeting → calendar, DM → chat, Note → sticky-note, Task → checkbox (with due date + completion shown).
3. **R2 — edit round-trip**: Edit a logged Call; change outcome + note; save; confirm the `PATCH /D4E5F6A7/{id}` body is `{ note, metadata:{...full field set...} }` and the timeline shows updated values after refresh. Verify metadata keys survive a reload (replace semantics).
4. **Delete**: Hover a logged activity → trash → confirm dialog names it → confirm → entry disappears after refresh. Cancel path sends no request.
5. **Affordance gating (FR-009)**: Confirm synced email/meeting cards and CRM interactions show **no** pencil/trash.
6. **Errors (FR-010)**: Force a failure (e.g. offline) on edit/delete → error toast shown, timeline consistent.

## Manual acceptance mapping

| Spec | Check |
|------|-------|
| US1 / FR-001,002 | All six create tabs work; timeline refreshes |
| US2 / FR-003,004 | Hover pencil → pre-filled form → PATCH → refresh |
| US3 / FR-003,005 | Hover trash → confirm → DELETE → refresh; cancel = no-op |
| US4 / FR-006,009 | Distinct icons; affordances only on rep-logged items |
| SC-005 | Existing Call/Email/Meeting create still works (no regression) |
