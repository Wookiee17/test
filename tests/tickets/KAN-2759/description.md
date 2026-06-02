# Unknown/Uninvited Call Participant — Other Attendee Capture & Contact Flow

**Status:** To Do · **Type:** Task

---

### Business Context

During calls, uninvited or unknown participants sometimes join without being on the original invite. If that person is addressed by name during the call (e.g., "Hey Jeremy, can you weigh in?"), their name appears in the transcript but they have no contact record in the system. Sales reps need a way to capture these individuals post-meeting and associate them with the event so no relationship context is lost.

### JTBD

When I finish a call where an unknown person joined and was named during the conversation, I want to quickly add them as a contact associated with that event, so I can track who was involved and follow up appropriately.

### Acceptance Criteria

- Post-meeting, if an unknown participant was named in the transcript, the system surfaces that name for the user to act on.
- The user can create a new contact using only a first name as the minimum required field.
- The new contact is saved and linked to the event as an other attendee.
- In the event attendee list, other attendees display a pill or badge labelled Other Attendee to distinguish them from invited participants.
- The other attendee is stored in the existing event attendee table with a flag/type set to other.
- The other attendee contact appears in the full contact list view alongside standard contacts.
- If a full name is available and a LinkedIn match is found, the user can optionally add LinkedIn data to the contact.
- The contact record can be updated at any time as more information becomes available (e.g., last name, email, LinkedIn).
- When adding or editing a contact in the post-meeting flow, a search bar is presented to find existing contacts before creating a new one.
- If a matching contact is found via search, the user is given the option to select the existing contact or create a new one.
- If no match is found, the user can proceed to create a new contact with minimal information.

### Process / Logic

1. Post-meeting, the system scans the transcript for names of participants who were not on the original event invite list.
2. If an unnamed participant is detected (identified by name in conversation), the user is prompted to review and act on that person.
3. The user opens the add contact flow. A search bar appears. The user types a name.
4. The system searches for matching contacts, initially scoped to the associated account, with the option to search across all contacts.
5. If a match is found, the user chooses: select the existing contact (links them to the event) or create a new contact.
6. If no match is found, the user creates a new contact. Only a first name is required.
7. The contact is saved and associated with the event in the event attendee table with the type set to other.
8. The contact is visible in the event attendee list with an Other Attendee pill and also appears in the broader contact list.
9. If a full name was captured and a LinkedIn profile can be matched, the user can optionally enrich the contact with LinkedIn data.
