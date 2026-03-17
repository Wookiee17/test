# Data Model: Wrong Profile Card

## Entities

### ContactData (existing)

Uses the existing `ContactData` interface from `src/types/index.ts`.

| Field         | Type   | Description                        | Used By Feature |
|---------------|--------|------------------------------------|-----------------|
| id            | string | Contact UUID (also used as person_id) | Yes — maps to both `contact_id` and `person_id` in API |
| linkedin_url  | string | Current LinkedIn profile URL       | Yes — displayed in popover, sent as `old_linkedin_url` |
| display_name  | string | Contact display name               | No (available for future use) |

### WrongProfileRequest (new — API payload)

Sent to `POST /api/v2/E4F7A1B2?x-client=saleslife`.

| Field            | Type   | Required | Description                          |
|------------------|--------|----------|--------------------------------------|
| contact_id       | string | Yes      | UUID of the contact                  |
| new_linkedin_url | string | Yes      | Corrected LinkedIn profile URL       |
| old_linkedin_url | string | Yes      | Current (incorrect) LinkedIn URL     |
| person_id        | string | Yes      | UUID of the person (same as contact id) |

### WrongProfileCard State (component-level)

| State Field | Type    | Default | Description                              |
|-------------|---------|---------|------------------------------------------|
| isOpen      | boolean | false   | Whether the popover is visible           |
| isEditing   | boolean | false   | Whether the URL input is editable        |
| newUrl      | string  | ""      | User-entered replacement LinkedIn URL    |
| isSubmitting| boolean | false   | Whether the save API call is in progress |

## Validation Rules

- `new_linkedin_url` must start with `https://www.linkedin.com/in/` or `https://linkedin.com/in/`
- `new_linkedin_url` must differ from `old_linkedin_url`
- `new_linkedin_url` must not be empty

## State Transitions

```
[Card Visible] --click--> [Popover Open, Read-Only]
[Read-Only] --click Edit--> [Editing Mode]
[Editing Mode] --enter valid URL--> [Save Enabled]
[Editing Mode] --enter invalid/same URL--> [Save Disabled]
[Save Enabled] --click Save--> [Submitting]
[Submitting] --success--> [Popover Closed, Data Refreshed]
[Submitting] --failure--> [Editing Mode, Error Toast]
[Any Popover State] --click Cancel--> [Popover Closed]
```
