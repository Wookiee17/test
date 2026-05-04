# Implementation Plan: Company & Meeting Pages — My Contacts & People You Know Cards

**Branch**: `001-company-contact-cards` | **Date**: 2026-05-04 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-company-contact-cards/spec.md`

---

## Summary

Add "My Contacts" and "People You Know" contact cards to the Company page (in the existing corporate intelligence cards area, alongside ELT) and the Meeting page (in the CSS columns layout). Both cards are rendered by enhancing the existing `PeopleYouKnowCard` component with loading/error/click/title props. Data comes from the already-fetched `companyApiResponsePeopleYouKnow` response on the Company page, split client-side by `is_contact` field. The Meeting page fetches the same endpoint using the meeting's company domain.

---

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: shadcn/ui (Card, CardHeader, CardContent, Badge, Skeleton), Lucide React (User, Users2, XCircle), Tailwind CSS 3
**Storage**: N/A — data fetched from existing API; no new caching layer
**Testing**: Playwright E2E (end of feature)
**Target Platform**: Web (desktop-first, Vite 5 + SWC)
**Project Type**: Web application (frontend-only changes)
**Performance Goals**: Cards render within the same page load time as other cards — no separate loading waterfall
**Constraints**: No new API endpoints; reuse existing `companyApiResponsePeopleYouKnow` data on Company page
**Scale/Scope**: 3 files modified, 1 component enhanced

---

## Constitution Check

No project constitution defined — blank template. No gates to evaluate.

---

## Project Structure

### Documentation (this feature)

```text
specs/001-company-contact-cards/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
└── tasks.md             ← Phase 2 output (/speckit.tasks)
```

### Source Code Changes

```text
src/
└── components/
    ├── cards/
    │   └── PeopleYouKnowCard.tsx         MODIFY — add title/isLoading/error/onPersonClick props
    ├── company/
    │   └── CompanyTabularView.tsx        MODIFY — render My Contacts + People You Know in getCorporateIntelligenceCards()
    └── meetings/
        └── MeetingDetail.tsx             MODIFY — fetch people data + render both cards in columns layout
```

**No new files.** All changes are additive modifications to existing files.

---

## Implementation Phases

### Phase 1 — Enhance PeopleYouKnowCard Component

**File**: `src/components/cards/PeopleYouKnowCard.tsx`

**Changes**:
1. Add optional props to the interface:
   - `title?: string` (default: `"People You Know"`)
   - `isLoading?: boolean`
   - `error?: string | null`
   - `onPersonClick?: (person: Personnel) => void`
2. Render `title` prop in the card header (replace hardcoded "People you know")
3. Add loading state: render 3 `Skeleton` rows when `isLoading === true`
4. Add error state: render `XCircle` icon + error message when `error` is non-null
5. Add empty state: render `User` icon + "No contacts" when `data.length === 0` and not loading/error
6. Add `onClick` to each person row: call `onPersonClick(person)` when defined
7. Keep `return null` guard removed — always render the card shell (empty/loading/error states need the card wrapper)

**Existing usages** (Prospecting Intelligence tab in CompanyTabularView) pass no new props → continue working unchanged (all new props are optional).

---

### Phase 2 — Company Page: Add Cards to getCorporateIntelligenceCards()

**File**: `src/components/company/CompanyTabularView.tsx`

**Context**: `getCorporateIntelligenceCards()` returns a JSX array that includes the ELT (KeyPersonnelCard). The `companyApiResponsePeopleYouKnow` prop is already available (line 405, passed via CompanyTabWrapper). `companyApiErrors.peopleYouKnow` is already available for error state.

**Changes**:
1. Derive split data from `companyApiResponsePeopleYouKnow`:
   ```typescript
   const allPeopleYouKnow = companyApiResponsePeopleYouKnow?.data?.contacts ?? [];
   const myContacts = allPeopleYouKnow.filter(c => c.is_contact);
   const peopleYouKnowContacts = allPeopleYouKnow.filter(c => !c.is_contact);
   const isPeopleYouKnowLoading = isNewCompanyLoading && !companyApiResponsePeopleYouKnow;
   const peopleYouKnowError = companyApiErrors?.peopleYouKnow ? "Could not load contacts" : null;
   ```
2. Add `handlePersonClick` for contact navigation (reuse existing pattern from `handlePersonClick`/`onPersonClick` already in the file).
3. In `getCorporateIntelligenceCards()`, add two `PeopleYouKnowCard` instances before or after ELT at natural position:
   ```tsx
   <PeopleYouKnowCard
     key="my-contacts"
     title="My Contacts"
     data={myContacts}
     isLoading={isPeopleYouKnowLoading}
     error={peopleYouKnowError}
     onPersonClick={handlePersonClick}
   />
   <PeopleYouKnowCard
     key="people-you-know"
     title="People You Know"
     data={peopleYouKnowContacts}
     isLoading={isPeopleYouKnowLoading}
     error={peopleYouKnowError}
     onPersonClick={handlePersonClick}
   />
   ```

---

### Phase 3 — Meeting Page: Fetch Data + Render Cards

**File**: `src/components/meetings/MeetingDetail.tsx`

**Context**: MeetingDetail uses a CSS columns layout (`column-width:320px`). The meeting detail API response includes company domain. No contact network cards exist today.

**Changes**:
1. Extract company domain from meeting detail data (identify the field from the existing meeting API response structure).
2. Add a `useState` + `useEffect` fetch for the people-you-know endpoint (43EDAF7F) using the meeting's company domain — same pattern as used in Company/Deal pages.
3. Add state variables:
   ```typescript
   const [meetingPeopleYouKnow, setMeetingPeopleYouKnow] = useState<PeopleYouKnowResponse | null>(null);
   const [isMeetingPeopleLoading, setIsMeetingPeopleLoading] = useState(false);
   const [meetingPeopleError, setMeetingPeopleError] = useState<string | null>(null);
   ```
4. Derive split:
   ```typescript
   const allMeetingContacts = meetingPeopleYouKnow?.data?.contacts ?? [];
   const meetingMyContacts = allMeetingContacts.filter(c => c.is_contact);
   const meetingPeopleYouKnow = allMeetingContacts.filter(c => !c.is_contact);
   ```
5. Add `onPersonClick` handler for contact navigation (using `useNavigate` to `/c/:id`).
6. Render both cards in the CSS columns layout:
   ```tsx
   <PeopleYouKnowCard
     title="My Contacts"
     data={meetingMyContacts}
     isLoading={isMeetingPeopleLoading}
     error={meetingPeopleError}
     onPersonClick={handlePersonClick}
   />
   <PeopleYouKnowCard
     title="People You Know"
     data={meetingPeopleYouKnowContacts}
     isLoading={isMeetingPeopleLoading}
     error={meetingPeopleError}
     onPersonClick={handlePersonClick}
   />
   ```

---

## Complexity Tracking

No constitution violations. Feature is additive and minimal — 1 component enhanced, 2 pages modified, 0 new files.

---

## Risk Notes

| Risk | Mitigation |
|------|-----------|
| `is_contact` field missing from `companyApiResponsePeopleYouKnow` data in practice | Fall back: show all contacts in "My Contacts", hide "People You Know" |
| Meeting detail API response may not include company domain | Check at implementation time; if missing, derive from attendee email domains |
| MeetingDetail.tsx is very large (4441 lines) | Locate the CSS columns section carefully; surgical insert only |
| Existing Prospecting Intelligence tab usage of PeopleYouKnowCard | All new props are optional — zero regression risk |
