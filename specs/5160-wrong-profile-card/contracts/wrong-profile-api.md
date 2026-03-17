# API Contract: Wrong Profile Delink/Relink

## Endpoint

**Method**: POST
**URL**: `{Person_enrichment_GoLang_API_BASE_URL}/E4F7A1B2?x-client=saleslife`

## Request

### Headers

| Header       | Value                                | Required |
|--------------|--------------------------------------|----------|
| Content-Type | application/json                     | Yes      |
| accept       | application/json                     | Yes      |
| authToken    | `localStorage.getItem('authToken')` | Yes      |

### Body

```json
{
  "contact_id": "2f117ae7-8e06-4434-9e7b-2f2d38ac7d5f",
  "new_linkedin_url": "https://www.linkedin.com/in/new-profile",
  "old_linkedin_url": "https://www.linkedin.com/in/old-profile",
  "person_id": "b93d75bb-fdd5-4e7d-806b-cae58386b3be"
}
```

## Response

### Success (200)

```json
{
  "success": true
}
```

### Error (4xx/5xx)

Standard HTTP error response. Client should display error toast and allow retry.

## Notes

- `contact_id` and `person_id` both come from `contactData.data.id`
- `old_linkedin_url` comes from `contactData.data.linkedin_url` or the `contactLinkedinOverride` localStorage fallback
- `new_linkedin_url` is the user-provided corrected URL
