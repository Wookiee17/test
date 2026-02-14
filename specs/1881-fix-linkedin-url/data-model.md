# Data Model: Fix Empty LinkedIn URL in Person Enrichment API

**Feature**: 1881-fix-linkedin-url  
**Date**: 2026-02-14

## Entities

### Contact

A person record used across the application. May originate from the contacts list, meeting attendees, or a temporary object created during tab navigation.

| Field | Type | Source | Description |
|-------|------|--------|-------------|
| id | string (UUID) | contacts list / attendee.contactid | Unique contact identifier |
| firstName | string | contacts list / form / attendee name parse | First name |
| lastName | string | contacts list / form / attendee name parse | Last name |
| email | string | contacts list / form / attendee email | Email address |
| linkedin | string | form / contacts list / localStorage override | LinkedIn profile URL |
| designation | string | form / API response | Job title |

### Meeting Attendee (from B32B822F response)

A participant in a calendar event, returned by the meeting details API.

| Field | Type | Description |
|-------|------|-------------|
| id | string (UUID) | Attendee record ID |
| contactid | string (UUID) or null | Linked contact ID (may be null for unmatched attendees) |
| email | string | Attendee email |
| name | string | Attendee display name |
| linkedinurl | string or null | LinkedIn profile URL (populated by backend when known) |

### LinkedIn URL Override (localStorage)

A browser-local key-value entry that persists the LinkedIn URL for a specific contact across code paths.

| Key Pattern | Value | Lifetime |
|-------------|-------|----------|
| `contactLinkedinOverride:{contactId}` | LinkedIn URL string | Session (until explicitly removed or overwritten) |

## Data Flow Diagram

```
[Edit Form] ──linkedin──► localStorage.setItem("contactLinkedinOverride:{id}", linkedin)
                                    │
[B32B822F Response] ──linkedinurl──►│ (each attendee with contactid + linkedinurl)
                                    │
                                    ▼
                    ┌───────────────────────────────┐
                    │  localStorage override store   │
                    │  contactLinkedinOverride:{id}   │
                    └───────────┬───────────────────┘
                                │
        ┌───────────────────────┼───────────────────────┐
        ▼                       ▼                       ▼
  [TabManager]           [Dashboard]             [MeetingDetail]
  handleContactClick     onRefreshContact        handleAttendeeClick
  handleTabClick         fetchContactData        onContactClick
        │                       │                       │
        ▼                       ▼                       ▼
  Contact.linkedin       contactData.linkedin    resolvedLinkedin
  = effectiveUrl         || override fallback    = attendee || override
        │                       │                       │
        └───────────────────────┼───────────────────────┘
                                ▼
                    ┌───────────────────────┐
                    │  fetchContactData()    │
                    │  resolves linkedinUrl  │
                    │  from contact object   │
                    │  OR localStorage       │
                    └───────────┬───────────┘
                                ▼
                    ┌───────────────────────┐
                    │  74683A13 API call     │
                    │  linkedin_url=<value>  │
                    └───────────────────────┘
```

## State Transitions

| Event | localStorage Action | LinkedIn URL Source for 74683A13 |
|-------|--------------------|---------------------------------|
| Meeting loads (B32B822F) | SET override for each attendee with linkedinurl | N/A (no enrichment call yet) |
| Attendee clicked | READ override as fallback | attendee.linkedinUrl or override |
| Contact edit saved | SET override from form value | form value (via onRefreshContact) |
| B32B822F after save | SET override from attendee (may reinforce form value) | Already resolved from form |
| Refresh button clicked | READ override as fallback | contact.linkedin or override |
| Tab switch | READ override as fallback | tab.linkedinUrl or override |
