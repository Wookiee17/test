# Implementation Plan: Org Chart Add Contact - Phone Number Field

**Branch**: `5163-orgchart-add-phone` | **Date**: 2026-04-03 | **Spec**: [spec.md](./spec.md)

## Summary

Add an optional "Phone Number" input field to the org chart Add/Edit Contact modal (`AddPersonModal.tsx`), positioned after Email and before LinkedIn Profile. The field value is sent to the API as `phoneNumber`. Changes are required in the `NewPersonData` type, the modal component, and the two API call sites in `useOrgChart.ts` and `OrgChart.tsx`.

---

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: shadcn/ui (`Input`, `Label`), Lucide React (no new icons needed)
**Storage**: N/A (no local persistence; data lives on server)
**Testing**: Manual E2E (Playwright scope optional)
**Target Platform**: Web (React SPA, Vite 5)
**Project Type**: Web application — frontend only feature
**Performance Goals**: N/A (form field addition, negligible perf impact)
**Constraints**: No format validation on phone number; free-text only
**Scale/Scope**: Single modal component used across 3 org view types

---

## Constitution Check

Constitution is a placeholder template (no project-specific principles ratified). No gates apply. Proceeding.

---

## Project Structure

### Documentation (this feature)

```text
specs/5163-orgchart-add-phone/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
├── quickstart.md        ← Phase 1 output
└── tasks.md             ← Phase 2 output (/speckit.tasks)
```

### Source Code (files to modify)

```text
src/components/company/orgChartComponents/
├── types.tsx                  ← Add phoneNumber? to NewPersonData interface
├── AddPersonModal.tsx         ← Add phone field to form UI + formData state
├── useOrgChart.ts             ← Add phoneNumber to addPerson POST payload + updatePerson PATCH payload
└── OrgChart.tsx               ← Add phoneNumber to My Org Chart POST payloads (lines ~1261, ~2277)
```

**Structure Decision**: Single project, frontend-only. No new files needed. All changes are additive to existing files.

---

## Phase Roadmap

### Phase 1 — Type & Data Layer (blocks everything)

**Goal**: Add `phoneNumber` to the `NewPersonData` interface so all downstream code is type-safe.

**Files**: `src/components/company/orgChartComponents/types.tsx`

**Change**: Add `phoneNumber?: string;` to `NewPersonData` interface (after `email?: string`).

---

### Phase 2 — Modal UI (depends on Phase 1)

**Goal**: Add the Phone Number input field to `AddPersonModal.tsx`.

**Files**: `src/components/company/orgChartComponents/AddPersonModal.tsx`

**Changes**:
1. Add `phoneNumber: ''` to initial `formData` state object.
2. Add `phoneNumber: personToEdit.phoneNumber || ''` in the edit-mode `useEffect` population block.
3. Add `phoneNumber: ''` to the `handleClose` reset.
4. Insert a new `<div className="space-y-2">` block for Phone Number **after** the Email field block and **before** the LinkedIn Profile field block.
5. Pass `phoneNumber: formData.phoneNumber || undefined` in `finalFormData` inside `handleSubmit` (alongside email, linkedInUrl pattern).

**UI pattern** (matches existing optional fields):
```tsx
<div className="space-y-2">
  <Label htmlFor="phoneNumber" className="text-foreground">
    Phone Number
  </Label>
  <Input
    id="phoneNumber"
    type="tel"
    placeholder="+1 (555) 123-4567"
    value={formData.phoneNumber || ''}
    onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
    className="teams-input"
  />
</div>
```

---

### Phase 3 — API Payload: Default/Buying Add (depends on Phase 1)

**Goal**: Include `phoneNumber` in the `addPerson` POST payload in `useOrgChart.ts`.

**Files**: `src/components/company/orgChartComponents/useOrgChart.ts`

**Change**: In `addPerson` function (line ~200), add `phoneNumber: personData.phoneNumber || ''` to the `JSON.stringify({...})` body. Also update the optimistic local state (`newPerson`) to include `phoneNumber: personData.phoneNumber`.

---

### Phase 4 — API Payload: Edit/Update (depends on Phase 1)

**Goal**: Include `phoneNumber` in the `updatePerson` PATCH payload in `useOrgChart.ts`.

**Files**: `src/components/company/orgChartComponents/useOrgChart.ts`

**Change**: In `updatePerson` function (line ~61), add `phoneNumber: personData.phoneNumber || ''` to the `payload` object. Also update the optimistic `setData` local state update to include `phoneNumber: personData.phoneNumber ?? p.phoneNumber`.

---

### Phase 5 — API Payload: My Org Chart Add (depends on Phase 1)

**Goal**: Include `phoneNumber` in the My Org Chart POST payloads in `OrgChart.tsx`.

**Files**: `src/components/company/orgChartComponents/OrgChart.tsx`

**Changes** (two payload sites):
1. Line ~1261 (`handleAddToMyOrgChart` — adding existing org person to My Org): Add `phoneNumber: p.phoneNumber || ''` to the payload object.
2. Line ~2277 (modal-driven add in My view): Add `phoneNumber: personData.phoneNumber || ''` to the payload object.

---

## Touch-Point Summary

| File | Change Type | Phase |
|------|-------------|-------|
| `types.tsx` | Add `phoneNumber?: string` to `NewPersonData` | 1 |
| `AddPersonModal.tsx` | Form field UI + state init + reset + submit | 2 |
| `useOrgChart.ts` — `addPerson` | POST body + local state | 3 |
| `useOrgChart.ts` — `updatePerson` | PATCH body + local state | 4 |
| `OrgChart.tsx` — `handleAddToMyOrgChart` | POST body | 5 |
| `OrgChart.tsx` — modal My Org add | POST body | 5 |

---

## Risk & Notes

- **No validation**: Phone number is free-text, no regex check needed. Consistent with existing email/LinkedIn handling where validation is optional.
- **OrgChartPosition type**: The `OrgChartPosition` interface (display type) does not need `phoneNumber` added unless the card node displays it — which is out of scope. The `NewPersonData` type is sufficient.
- **Parallel execution**: Phases 2–5 are all independent once Phase 1 is complete.
- **Edit pre-population**: `personToEdit` comes from `OrgChartPosition`. If the API returns `phoneNumber` in the response, it will pre-populate. If the API does not yet return it, the field will be blank on edit — acceptable behavior.
