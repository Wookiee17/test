# Tasks: Fix Contact Name-Based Lookup Bug

**Input**: Design documents from `/specs/001-fix-contact-name-lookup/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓

**Tests**: Not requested — manual verification steps are defined in plan.md.

**Organization**: Tasks grouped by user story. US1 and US2 are both P1 and share the same root cause; US3 is already correctly implemented (no code change needed).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to

---

## Phase 1: Setup

**Purpose**: No new packages or project structure needed. This bug fix is entirely within existing files.

- [x] T001 Confirm branch `001-fix-contact-name-lookup` is checked out and working tree is clean

---

## Phase 2: Foundational — Verify US3 Already Correct

**Purpose**: Confirm that the contact list row highlight (`selectedSecondaryItem === contact.id` in `src/components/contact/ContactListSimple.tsx:1181`) is already ID-based and requires no fix. This is a read-only verification step.

**⚠️ Must complete before US1/US2 work** — confirms exact scope of changes needed.

- [x] T002 Read `src/components/contact/ContactListSimple.tsx` lines 1175–1185 and confirm `selectedSecondaryItem === contact.id` (ID-based highlight — no fix needed for US3)

**Checkpoint**: US3 confirmed as already correct. Proceed to US1/US2 implementation.

---

## Phase 3: User Story 1 — Click Duplicate-Name Contact Shows Correct Detail (Priority: P1) 🎯 MVP

**Goal**: Fix the primary rendering bug so `ContactTabWrapper` always receives the contact object identified by `selectedContactId`, not the first name-match.

**Independent Test**: Have two contacts with the same name. Click the second. Verify the detail view shows the second contact's email, phone, and cards — not the first's.

### Implementation for User Story 1

- [x] T003 [US1] In `src/pages/Dashboard.tsx` (~line 9577): Replace name-based `contacts.find` with ID-based lookup for the `selectedContact` prop of `ContactTabWrapper`.

  **Before**:
  ```tsx
  selectedContact={
    contacts.find((c) => c.firstName + " " + c.lastName === selectedContact) ||
    (selectedContactId ? {
      id: selectedContactId,
      firstName: selectedContact || '',
      lastName: '',
      displayName: selectedContact || '',
      email: selectedContactEmail || '',
      phone: selectedContactPhone || '',
      linkedin: '',
      isActive: true,
      userId: '',
      orgId: '',
      createdDate: new Date().toISOString(),
      modifiedDate: new Date().toISOString()
    } as Contact : null)
  }
  ```

  **After**:
  ```tsx
  selectedContact={
    (selectedContactId
      ? contacts.find((c) => c.id === selectedContactId) || {
          id: selectedContactId,
          firstName: selectedContact || '',
          lastName: '',
          displayName: selectedContact || '',
          email: selectedContactEmail || '',
          phone: selectedContactPhone || '',
          linkedin: '',
          isActive: true,
          userId: '',
          orgId: '',
          createdDate: new Date().toISOString(),
          modifiedDate: new Date().toISOString(),
        } as Contact
      : null)
  }
  ```

**Checkpoint**: User Story 1 is now fully functional. Clicking the second of two same-name contacts shows the correct contact's data in the detail view.

---

## Phase 4: User Story 2 — All API Calls Use Correct Contact ID (Priority: P1)

**Goal**: Fix all refresh callback fallbacks that also use name-based lookup, ensuring that any triggered re-fetch or refresh still uses the correct contact ID.

**Independent Test**: Select the second of two same-name contacts, trigger a contact refresh (e.g., by opening the detail panel or triggering enrichment), and verify all network requests carry the second contact's ID.

### Implementation for User Story 2 — Part A: ContactTabWrapper onRefreshContact fallbacks

There are **three** `onRefreshContact` callback blocks passed to `ContactTabWrapper` in Dashboard.tsx, each with **two** name-based fallback lookups. Fix all 6 occurrences.

- [x] T004 [US2] In `src/pages/Dashboard.tsx` (~line 9197): Replace name-based fallback with ID-based lookup in the first `onRefreshContact` block (first occurrence).

  **Before** (line ~9197):
  ```tsx
  // Fall back to name-based lookup
  contactToUse = contacts.find(
    (c) => c.firstName + " " + c.lastName === selectedContact
  );
  ```
  **After**:
  ```tsx
  contactToUse = selectedContactId
    ? contacts.find((c) => c.id === selectedContactId)
    : undefined;
  ```

- [x] T005 [US2] In `src/pages/Dashboard.tsx` (~line 9231): Replace name-based fallback with ID-based lookup in the first `onRefreshContact` block (second occurrence — same block, different branch).

  Apply identical replacement pattern as T004.

- [x] T006 [P] [US2] In `src/pages/Dashboard.tsx` (~line 9410): Replace name-based fallback with ID-based lookup in the second `onRefreshContact` block (first occurrence).

  Apply identical replacement pattern as T004.

- [x] T007 [P] [US2] In `src/pages/Dashboard.tsx` (~line 9444): Replace name-based fallback with ID-based lookup in the second `onRefreshContact` block (second occurrence).

  Apply identical replacement pattern as T004.

- [x] T008 [P] [US2] In `src/pages/Dashboard.tsx` (~line 9678): Replace name-based fallback with ID-based lookup in the third `onRefreshContact` block (first occurrence).

  Apply identical replacement pattern as T004.

- [x] T009 [P] [US2] In `src/pages/Dashboard.tsx` (~line 9712): Replace name-based fallback with ID-based lookup in the third `onRefreshContact` block (second occurrence).

  Apply identical replacement pattern as T004.

### Implementation for User Story 2 — Part B: MeetingTabWrapper onRefreshContact fallback

- [x] T010 [P] [US2] In `src/pages/Dashboard.tsx` (~line 10492): Remove the third-tier name-based fallback from the `onRefreshContact` block passed to `MeetingTabWrapper`.

  **Before**:
  ```tsx
  let contactToUse = findContactById(updatedContact?.id);

  if (!contactToUse && selectedContactId) {
    contactToUse = findContactById(selectedContactId);
  }

  if (!contactToUse && selectedContact) {
    contactToUse = contacts.find(
      (c) =>
        `${c.firstName} ${c.lastName}`.trim() === selectedContact.trim()
    );
  }
  ```
  **After**:
  ```tsx
  let contactToUse = findContactById(updatedContact?.id);

  if (!contactToUse && selectedContactId) {
    contactToUse = findContactById(selectedContactId);
  }
  ```

### Implementation for User Story 2 — Part C: Attendee contact lookup

- [x] T011 [P] [US2] In `src/pages/Dashboard.tsx` (~line 6213): Remove the name-based lookup that incorrectly sets `selectedContactId` for temp/attendee contacts.

  **Before**:
  ```tsx
  setSelectedContact(attendeeName);
  // Find the contact ID for the attendee
  const attendeeContact = contacts.find(
    (c) => c.firstName + " " + c.lastName === attendeeName
  );
  if (attendeeContact) {
    setSelectedContactId(attendeeContact.id);
  }
  fetchContactData(tempContact, options?.refreshData ?? false);
  ```
  **After**:
  ```tsx
  setSelectedContact(attendeeName);
  // Temp contact has no CRM contact ID — do not attempt name-based lookup
  fetchContactData(tempContact, options?.refreshData ?? false);
  ```

### Implementation for User Story 2 — Part D: Newly added contact callback

- [x] T012 [US2] In `src/components/contact/ContactListSimple.tsx` (~line 192): Update the `onContactAdded` prop type to include `contactId`.

  **Before**:
  ```tsx
  onContactAdded?: (contactName: string) => void;
  ```
  **After**:
  ```tsx
  onContactAdded?: (contactName: string, contactId: string) => void;
  ```

- [x] T013 [US2] In `src/components/contact/ContactListSimple.tsx` (~line 716): Update the `onContactAdded` call to pass `createdContact.id`.

  **Before**:
  ```tsx
  if (onContactAdded) {
    const contactFullName = `${newContact.firstName} ${newContact.lastName}`.trim();
    onContactAdded(contactFullName);
  }
  ```
  **After**:
  ```tsx
  if (onContactAdded) {
    const contactFullName = `${newContact.firstName} ${newContact.lastName}`.trim();
    onContactAdded(contactFullName, createdContact.id);
  }
  ```

- [x] T014 [US2] In `src/pages/Dashboard.tsx` (~line 7851): Update `handleContactAdded` signature and lookup to use ID-first.

  **Before**:
  ```tsx
  const handleContactAdded = (contactName: string) => {
    // ...
    const newContact = contactsArray.find(
      (contact) =>
        `${contact.firstName} ${contact.lastName}`.trim() ===
        contactName.trim()
    );
  ```
  **After**:
  ```tsx
  const handleContactAdded = (contactName: string, contactId: string) => {
    // ...
    const newContact = contactId
      ? contactsArray.find((contact) => contact.id === contactId)
      : contactsArray.find(
          (contact) =>
            `${contact.firstName} ${contact.lastName}`.trim() ===
            contactName.trim()
        );
  ```

**Checkpoint**: All API call paths and refresh flows now use the correct contact ID.

---

## Phase 5: Polish & Verification

**Purpose**: Confirm no regressions and all changes are consistent.

- [x] T015 [P] Run `npx tsc --noEmit` from repo root — fix any TypeScript errors (expected: `onContactAdded` signature mismatch if any other call sites exist)
- [x] T016 [P] Search codebase for any remaining `firstName + " " + lastName === selectedContact` patterns to confirm all instances are resolved: `grep -n 'firstName.*lastName.*selectedContact\|selectedContact.*firstName.*lastName' src/pages/Dashboard.tsx`
- [ ] T017 Manual smoke test — duplicate-name contacts: click second contact, verify correct detail view, API calls carry correct ID, list highlight on correct row
- [ ] T018 Manual regression test — unique-name contact: click any contact with a unique name, verify existing behavior unchanged

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1
- **Phase 3 (US1)**: Depends on Phase 2 completion
- **Phase 4 (US2)**: Can run in parallel with Phase 3 (different lines in Dashboard.tsx, no conflicts)
- **Phase 5 (Polish)**: Depends on Phase 3 + Phase 4 completion

### Within Phase 4 (US2)

- T004–T014 are all independent of each other (different lines)
- T006–T011 are all marked [P] and can be applied in any order
- T012, T013, T014 must be done together (signature change propagates through 3 locations)

### Parallel Opportunities

```bash
# After T003 (Phase 3), all of Phase 4 can run in parallel:
T004, T005 → first onRefreshContact block (sequential within same block)
T006, T007 → second onRefreshContact block (sequential within same block)
T008, T009 → third onRefreshContact block (sequential within same block)
T010       → MeetingTabWrapper block
T011       → Attendee lookup block
T012+T013+T014 → Newly added contact (must be done together)
```

---

## Implementation Strategy

### MVP (User Story 1 only — 1 task)

1. Complete T001–T003 only
2. **STOP and VALIDATE**: Two same-name contacts → click second → confirm correct detail view
3. This alone fixes the primary reported bug

### Full Fix (all stories — 14 tasks + 4 polish)

1. T001–T003: MVP fix
2. T004–T014: Repair all remaining name-lookup sites
3. T015–T018: TypeScript check + manual verification

### Notes

- T003 alone resolves the primary user complaint (wrong contact shown in detail view)
- T004–T011 harden the fix against refresh/update edge cases
- T012–T014 fix the edge case for newly added contacts with duplicate names
- No new files created — all changes are in-place edits to existing files
