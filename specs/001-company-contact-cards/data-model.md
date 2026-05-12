# Data Model: Company & Meeting Pages — My Contacts & People You Know Cards

**Branch**: `001-company-contact-cards` | **Date**: 2026-05-04

---

## Entities

### Personnel (existing — no changes)

Source: `src/types/index.ts`

```typescript
export interface Personnel {
  id: string;
  name: string;
  email: string;
  linked_in: string;
  title: string;
  profile_pic: string;
  is_contact: boolean;   // true → "My Contacts"; false → "People You Know"
  role?: string;
  persona?: string;
}
```

**Used by**: `PeopleYouKnowCard`, `KeyPersonnelCard`, `CompanyTabularView`, `MeetingDetail`

---

### PeopleYouKnowResponse (existing — no changes)

Source: `src/types/index.ts`

```typescript
export interface PeopleYouKnowResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: {
    contacts: Personnel[];
  };
}
```

**Consumed via**: `companyApiResponsePeopleYouKnow` prop in `CompanyTabWrapper` / `CompanyTabularView`

---

## Data Split Logic

From a single `PeopleYouKnowResponse`:

```
PeopleYouKnowResponse.data.contacts
  ├── filter(is_contact === true)  → My Contacts card data
  └── filter(is_contact === false) → People You Know card data
```

Both cards are populated client-side from the single already-fetched API response. No additional API calls.

---

## Enhanced Component Interface

### PeopleYouKnowCard (modified)

```typescript
interface PeopleYouKnowCardProps {
  data: Personnel[];
  title?: string;                           // default: "People You Know"
  isLoading?: boolean;                      // triggers skeleton state
  error?: string | null;                    // triggers error state
  onPersonClick?: (person: Personnel) => void;  // contact detail navigation
}
```

**States**:
| State | Condition | Display |
|-------|-----------|---------|
| Loading | `isLoading === true` | 3 skeleton rows |
| Error | `error` is non-null | XCircle icon + error text |
| Empty | `data.length === 0` | User icon + "No contacts" message |
| Data | `data.length > 0` | Person list with avatar, name, title, role, persona badges |

---

## Data Flow

### Company Page

```
companyApiResponsePeopleYouKnow: PeopleYouKnowResponse  (prop, already fetched)
companyApiErrors.peopleYouKnow: boolean                  (prop, already available)

→ myContactsData   = contacts.filter(c => c.is_contact)
→ peopleYouKnow    = contacts.filter(c => !c.is_contact)

→ <PeopleYouKnowCard title="My Contacts"    data={myContactsData}  error={...} isLoading={...} />
→ <PeopleYouKnowCard title="People You Know" data={peopleYouKnow}  error={...} isLoading={...} />
```

### Meeting Page

```
meetingCompanyDomain: string  (derived from meeting detail API response)

→ fetch endpoint 43EDAF7F with domain (same call as Company/Deal page)
→ parse PeopleYouKnowResponse
→ split contacts by is_contact field

→ <PeopleYouKnowCard title="My Contacts"    data={myContactsData}  ... />
→ <PeopleYouKnowCard title="People You Know" data={peopleYouKnow}  ... />
```

---

## No New Types Required

All data entities are already defined in `src/types/index.ts`. The only change is adding optional props to the `PeopleYouKnowCard` component interface.
