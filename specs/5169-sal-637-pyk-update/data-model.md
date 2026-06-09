# Data Model: SAL-637 — People You Know Tile API Update

**Branch**: `5169-sal-637-pyk-update` | **Date**: 2026-06-09

## Existing Types (unchanged)

### Personnel
`src/types/index.ts` lines 1579–1589

```typescript
interface Personnel {
  id: string;
  name: string;
  email: string;
  linked_in: string;
  title: string;
  profile_pic: string;
  is_contact: boolean;   // true = CRM contact (My Contacts), false = People You Know
  role?: string;
  persona?: string;
}
```

### PeopleYouKnowResponse
`src/types/index.ts` lines 1600–1607

```typescript
interface PeopleYouKnowResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: {
    contacts: Personnel[];
  };
}
```

No type changes required. The new endpoint returns the same shape.

---

## New State

### Dashboard.tsx

**Before** (single state):
```
companyApiResponsePeopleYouKnow: PeopleYouKnowResponse | null
  └─ feeds My Contacts (is_contact=true filter)
  └─ feeds People You Know (is_contact=false filter)  ← CHANGES
  └─ feeds CustomPeopleYouKnowCard (unfiltered)
```

**After** (two states):
```
companyApiResponsePeopleYouKnow: PeopleYouKnowResponse | null   ← UNCHANGED
  └─ feeds My Contacts (is_contact=true filter)
  └─ feeds CustomPeopleYouKnowCard (unfiltered)

companyApiResponsePYK: PeopleYouKnowResponse | null             ← NEW
  └─ feeds People You Know card only
```

---

## Prop Chain Delta

The new prop `companyApiResponsePYK: PeopleYouKnowResponse | null` is added alongside `companyApiResponsePeopleYouKnow` through the Company Page chain only.

### CompanyTabWrapper `companyData` object
```typescript
companyData?: {
  // ... existing fields ...
  companyApiResponsePeopleYouKnow: PeopleYouKnowResponse | null;
  companyApiResponsePYK: PeopleYouKnowResponse | null;  // NEW
  // ...
}
```

### TabContent `companyData` type
Same addition — `companyApiResponsePYK: PeopleYouKnowResponse | null` added to the inline type.

### CompanyTabularView props interface
```typescript
interface CompanyTabularViewProps {
  // ... existing fields ...
  companyApiResponsePeopleYouKnow: PeopleYouKnowResponse | null;
  companyApiResponsePYK: PeopleYouKnowResponse | null;  // NEW
}
```

---

## Data Flow: People You Know Card (after change)

```
B2D1F9A3 endpoint
  → companyApiResponsePYK state (Dashboard.tsx)
    → companyData.companyApiResponsePYK (CompanyTabWrapper / TabContent)
      → companyApiResponsePYK prop (CompanyTabularView)
        → pykData = companyApiResponsePYK?.data
          → PeopleYouKnowCard "People You Know"
              data = (pykData?.contacts ?? []).filter(c => !c.is_contact)
              isLoading = isNewCompanyLoading && !companyApiResponsePYK
              error = companyApiErrors?.pyk ? "Could not load contacts" : null
```

## Data Flow: My Contacts Card (unchanged)

```
43EDAF7F endpoint
  → companyApiResponsePeopleYouKnow state (unchanged)
    → ... existing prop chain ...
      → PeopleYouKnowCard "My Contacts"
          data = (peopleYouKnowData?.contacts ?? []).filter(c => c.is_contact)
```

---

## Error State Extension

`companyApiErrors` in Dashboard.tsx gains one new boolean key:

```typescript
// Before
{ setA, setB, setC, setD, setE, setF, keyPersonnel, peopleYouKnow }

// After
{ setA, setB, setC, setD, setE, setF, keyPersonnel, peopleYouKnow, pyk }
```

`companyApiErrors.pyk` is set to `true` when the `B2D1F9A3` fetch returns a non-OK response or throws a parse error.
