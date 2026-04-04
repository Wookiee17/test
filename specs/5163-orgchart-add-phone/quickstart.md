# Quickstart: Org Chart Add Contact - Phone Number Field

**Date**: 2026-04-03

## Implementation Order

Execute phases in order. Phases 2–5 can run in parallel once Phase 1 is done.

---

## Phase 1 — Type (do this first)

**File**: `src/components/company/orgChartComponents/types.tsx` (line ~84)

Add `phoneNumber?: string;` after `email?: string` in `NewPersonData`:

```typescript
export interface NewPersonData {
  fullName: string;
  title: string;
  email?: string;
  phoneNumber?: string;   // ← ADD THIS
  linkedInUrl?: string;
  managerId?: string;
  notes?: string;
  manages?: string[];
}
```

---

## Phase 2 — Modal UI

**File**: `src/components/company/orgChartComponents/AddPersonModal.tsx`

**2a. Initial state** (line ~34): add `phoneNumber: ''`
```typescript
const [formData, setFormData] = useState<NewPersonData>({
  fullName: '',
  title: '',
  email: '',
  phoneNumber: '',    // ← ADD
  linkedInUrl: '',
  managerId: '',
  notes: '',
  manages: []
});
```

**2b. Edit mode useEffect** (line ~78): add `phoneNumber: personToEdit.phoneNumber || ''`
```typescript
setFormData({
  fullName: personToEdit.fullName || '',
  title: personToEdit.title || '',
  email: personToEdit.email || '',
  phoneNumber: (personToEdit as any).phoneNumber || '',  // ← ADD
  linkedInUrl: personToEdit.linkedInUrl || '',
  managerId: resolvedManagerId,
  notes: '',
  manages: []
});
```

**2c. handleClose reset** (line ~191): add `phoneNumber: ''`
```typescript
setFormData({
  fullName: '',
  title: '',
  email: '',
  phoneNumber: '',    // ← ADD
  linkedInUrl: '',
  managerId: '',
  notes: '',
  manages: []
});
```

**2d. handleSubmit finalFormData** (line ~218): add `phoneNumber` with undefined fallback
```typescript
const finalFormData: NewPersonData = {
  ...formData,
  managerId: resolvedManagerId,
  email: formData.email || undefined,
  phoneNumber: formData.phoneNumber || undefined,   // ← ADD
  linkedInUrl: formData.linkedInUrl || undefined,
  notes: formData.notes || undefined,
  manages: selectedManages.length > 0 ? selectedManages : undefined
};
```

**2e. Insert field in JSX** — after the Email `<div className="space-y-2">` block (after line ~331), before the LinkedIn `<div className="space-y-2">` block:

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

## Phase 3 — addPerson POST payload

**File**: `src/components/company/orgChartComponents/useOrgChart.ts` (line ~200)

```typescript
body: JSON.stringify({
  fullName: personData.fullName,
  title: personData.title,
  email: personData.email || '',
  phoneNumber: personData.phoneNumber || '',   // ← ADD
  linkedInUrl: personData.linkedInUrl || '',
  managerId: personData.managerId || '',
  notes: personData.notes || '',
  manages: personData.manages || []
})
```

Also update the `newPerson` object (line ~223):
```typescript
const newPerson: OrgChartPosition = {
  ...
  email: personData.email,
  linkedInUrl: personData.linkedInUrl,
  ...
};
// phoneNumber not added to OrgChartPosition — out of scope for display
```

---

## Phase 4 — updatePerson PATCH payload

**File**: `src/components/company/orgChartComponents/useOrgChart.ts` (line ~61)

```typescript
const payload = {
  id: personId,
  fullName: personData.fullName,
  title: personData.title,
  email: personData.email || '',
  phoneNumber: personData.phoneNumber || '',   // ← ADD
  linkedInUrl: personData.linkedInUrl || '',
  managerId: personData.managerId || '',
  notes: personData.notes || ''
};
```

---

## Phase 5 — My Org Chart POST payloads

**File**: `src/components/company/orgChartComponents/OrgChart.tsx`

**Site 1** — `handleAddToMyOrgChart` payload (line ~1261):
```typescript
const payload = {
  domain: cleanedDomain,
  fullName: p.fullName || '',
  email: p.email || '',
  phoneNumber: (p as any).phoneNumber || '',   // ← ADD
  linkedInUrl: p.linkedInUrl || '',
  managerId: resolvedManagerId,
  title: p.title || '',
  companyId: companyId || '',
  isAlumni: p.isAlumni ?? false,
  ...(role ? { role } : {}),
  ...(persona ? { persona } : {}),
};
```

**Site 2** — modal My Org add payload (line ~2277):
```typescript
const payload = {
  domain: cleanedDomain,
  fullName: personData.fullName || '',
  email: personData.email || '',
  phoneNumber: personData.phoneNumber || '',   // ← ADD
  linkedInUrl: personData.linkedInUrl || '',
  managerId: personData.managerId || '',
  title: personData.title || '',
  companyId: companyId || '',
};
```

---

## Test Scenarios

1. Open Add Contact modal in **default** view → enter phone → submit → verify no error
2. Open Add Contact modal in **buying committee** view → enter phone → submit → verify no error
3. Open Add Contact modal in **my org chart** view → enter phone → submit → verify no error
4. Leave phone blank in any view → submit → verify form submits successfully
5. Open Edit modal → verify phone field is present (may be blank if API doesn't return it yet)
6. Edit modal → enter phone → save → verify no error
7. Enter phone with special chars `(555) 123-4567` → submit → verify accepted as-is
