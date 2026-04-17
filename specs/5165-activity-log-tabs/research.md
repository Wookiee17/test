# Research: Activity Log Tabbed UI

**Feature**: `5165-activity-log-tabs` | **Date**: 2026-04-16

## R1: Rich Text Editor Reuse

**Decision**: Reuse existing `RichTextEditor` component from `src/components/common/RichTextEditor.tsx`.

**Rationale**: Component already supports `placeholder`, `value`, `onChange`, `disabled`, and `className` props. It auto-resizes and uses Tailwind styling consistent with the project. No modifications needed — just pass type-specific placeholders per tab.

**Alternatives considered**:
- New rich text editor with toolbar (Bold/Italic/Underline/Links as shown in HubSpot screenshots) — deferred to future enhancement; current component meets MVP needs.

## R2: Date/Time Picker Approach

**Decision**: Replace the current today-locked time picker with a native `<input type="datetime-local">` element for full date+time selection.

**Rationale**: The spec requires selecting any date/time (FR-005). The current implementation locks to today and only has a time picker. Using `datetime-local` is the simplest approach with no new dependencies. It provides a calendar popup natively in modern browsers.

**Alternatives considered**:
- Third-party date picker library (e.g., react-datepicker) — rejected to avoid new dependency.
- shadcn/ui date picker (uses `react-day-picker`) — not currently installed in the project; adding it would introduce a new dependency.

## R3: Dropdown Select Pattern

**Decision**: Use shadcn/ui `Select` component (`src/components/ui/select.tsx`) for call outcome, call direction, and meeting outcome dropdowns.

**Rationale**: The project already has the shadcn/ui Select component installed (Radix-based). It provides keyboard navigation, accessibility, and consistent styling. The current `LogActivityDialog` uses plain HTML `<select>` which is inconsistent with the rest of the UI. The Call outcome dropdown needs a search feature (6 options); the HubSpot screenshots show a searchable dropdown with a search input — this can be achieved using the Popover + Command pattern (as seen in `UserFilterSelect.tsx`) for the call outcome field specifically.

**Alternatives considered**:
- Plain HTML `<select>` — rejected for inconsistent UX and no search capability.
- Popover + Command for all dropdowns — overkill for small lists like call direction (2 options) and meeting outcome (5 options).

## R4: Tab State Memory

**Decision**: Store last selected tab in React `useRef` or a module-level variable within the dialog component. Reset on page navigation.

**Rationale**: The spec requires session-scoped tab memory (FR-007). A `useRef` inside the parent component (ContactTimelineFeed) persists across dialog open/close cycles but resets on page navigation. This is simpler than localStorage and matches the "within the same session" requirement.

**Alternatives considered**:
- `localStorage` — persists across browser sessions, which exceeds the spec requirement.
- React Context — over-engineered for a single dialog preference.

## R5: Form Data Preservation Across Tabs

**Decision**: Each tab maintains its own form state via individual `useState` hooks inside the parent dialog component. Tab content is always rendered (not unmounted) using CSS display toggling or Radix Tabs `forceMount`.

**Rationale**: FR-008 requires form data on inactive tabs to be preserved. If TabsContent unmounts inactive tabs (Radix default behavior), state is lost. Using `forceMount` on each `TabsContent` keeps all forms mounted but hidden, preserving their state.

**Alternatives considered**:
- Lift all form state to parent and pass down — works but creates prop drilling across 5 tab forms.
- Use `forceMount` on TabsContent — simpler, chosen approach.

## R6: API Extension for New Fields

**Decision**: Extend `LogActivityRequest` interface in `activityApi.ts` to include optional fields: `callOutcome`, `callDirection`, `meetingOutcome`, `meetingStartTime`. Send them alongside existing fields in the POST F3A1B290 payload.

**Rationale**: The existing API already accepts `activityType`, `subject`, `body`, and `occurredAt`. Adding optional fields is backward-compatible. The backend should ignore unknown fields if it doesn't support them yet. The `ACTIVITY_TYPES` array will be updated to include `'MEETING'` as a new type.

**Alternatives considered**:
- Encode metadata in the `body` field as structured text — fragile, not queryable.
- Create a new API endpoint — unnecessary; extending the existing one is simpler.

## R7: Follow-Up Task Creation

**Decision**: Add optional `followUpTask` object to `LogActivityRequest` with fields: `taskType` (string), `dueDate` (ISO string). The backend handles task creation based on this payload.

**Rationale**: The existing `LogActivityResponse` already returns a `taskId`, suggesting the backend has task creation capability. Adding a `followUpTask` field to the request tells the backend to create a task alongside the activity. This avoids needing a separate API call.

**Alternatives considered**:
- Separate POST call to a task API endpoint — no task endpoint exists in the frontend; would require discovering/creating a new endpoint.
- Client-side task creation — not possible without a task API.

## R8: Associated Records Data Source

**Decision**: For MVP, display the current contact (and associated company if available) as the associated records. The data is already available from the page context.

**Rationale**: The spec marks associated records as P3 priority. The contact detail page already has the contact data and associated company. Displaying these as read-only associated records is sufficient for MVP without needing a new API call.

**Alternatives considered**:
- Fetch all linked deals/companies/contacts via API — adds complexity for a P3 feature.
- Skip associated records entirely in MVP — possible, but the UI should at least show the current context.

## R9: Component Architecture

**Decision**: Split the monolithic `LogActivityDialog.tsx` into:
- `LogActivityDialog.tsx` — orchestrator: Dialog shell, Tabs wrapper, state management, submission logic.
- `CallTabForm.tsx` — Call-specific fields (outcome, direction).
- `EmailTabForm.tsx` — Email-specific fields (simple: subject, date, body).
- `MeetingTabForm.tsx` — Meeting-specific fields (outcome, follow-up task, associated records).
- `SimpleTabForm.tsx` — Shared form for DM and Message tabs (identical layout: subject, date, body).

**Rationale**: Each tab has different fields, and a single component would become unwieldy with conditional rendering for 5 tab types. Separate components are easier to maintain and test. DM and Message share the same form layout, so a shared `SimpleTabForm` avoids duplication.

**Alternatives considered**:
- Single component with conditional rendering — becomes complex with 5 tabs and different field sets.
- Generic form builder with config objects — over-engineered for 5 known, stable tab types.

## R10: Company Page Integration

**Decision**: Focus on contact detail page only for this feature. Company pages do not have a timeline feed component.

**Rationale**: Only `ContactTimelineFeed.tsx` exists. Company detail pages have a `CompanyMeetingsTab` but no activity timeline. Adding a company timeline is out of scope for this feature. The dialog accepts a `contactId` prop; if company support is added later, a `companyId` prop can be added.

**Alternatives considered**:
- Add a timeline to company pages — out of scope; separate feature.
- Make dialog accept both contactId and companyId — can be added later when company timeline exists.
