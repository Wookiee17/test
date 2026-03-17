# Data Model: Dynamic Email & LinkedIn DM Generation

**Branch**: `001-dynamic-outreach` | **Date**: 2026-03-14

## Entities

### DynamicEmailRequest

Represents a request to generate a personalized email for a contact.

| Field     | Type   | Required | Description                                      |
| --------- | ------ | -------- | ------------------------------------------------ |
| person_id | string | Yes      | Enrichment person ID (`contactData.data.id`)     |
| prompt    | string | Yes      | User-provided prompt describing the email intent |

### DynamicEmailResponse

Represents the API response containing a generated email.

| Field          | Type   | Description                                |
| -------------- | ------ | ------------------------------------------ |
| status         | number | HTTP status code (200 for success)         |
| message        | string | Human-readable status message              |
| data.subject   | string | Generated email subject line               |
| data.body      | string | Generated email body (may contain newlines) |

### LinkedInDMRequest

Represents a request to generate a LinkedIn direct message.

| Field        | Type   | Required | Default              | Description                                        |
| ------------ | ------ | -------- | -------------------- | -------------------------------------------------- |
| linkedin_url | string | Yes      | —                    | Contact's LinkedIn profile URL                     |
| industry     | string | No       | ""                   | Contact's industry (from enrichment `current_work`) |
| type         | string | Yes      | "connection_request" | Message type: `connection_request`, `inmail`, `message` |
| prompt       | string | Yes      | —                    | User-provided prompt describing the DM intent      |
| x-client     | string | Yes      | `clientEnv`          | Client environment identifier                      |

### LinkedInDMResponse

Represents the API response containing a generated LinkedIn DM.

| Field          | Type                   | Description                                              |
| -------------- | ---------------------- | -------------------------------------------------------- |
| status         | number                 | HTTP status code (200 for success)                       |
| message        | string                 | Human-readable status message                            |
| data.template  | string                 | Message template with `{{variable}}` placeholders        |
| data.variables | TemplateVariable[]     | Standard variables with resolved values                  |
| data.sl_variables | SLVariable[]        | SalesLife-specific variables (may contain array values)   |

### TemplateVariable

| Field    | Type   | Description                    |
| -------- | ------ | ------------------------------ |
| variable | string | Variable name (e.g., "first_name") |
| value    | string | Resolved value (e.g., "John")  |

### SLVariable

| Field    | Type              | Description                                        |
| -------- | ----------------- | -------------------------------------------------- |
| variable | string            | Variable name (e.g., "company_names")              |
| value    | string \| string[] | Resolved value — may be a single string or array  |

## Relationships

```
Contact (CRM)
  └── ContactData (Enrichment via 74683A13)
        ├── id (= person_id) ──► DynamicEmailRequest.person_id
        ├── linkedin_url ──────► LinkedInDMRequest.linkedin_url
        └── current_work ──────► LinkedInDMRequest.industry (derived)

DynamicEmailRequest ──[POST /359E695A]──► DynamicEmailResponse
LinkedInDMRequest ──[GET /A95A3E8D]──► LinkedInDMResponse
```

## Variable Resolution Logic

For LinkedIn DM responses, template variables are resolved before display:

1. Start with `data.template` string
2. For each entry in `data.variables`: replace `{{entry.variable}}` with `entry.value`
3. For each entry in `data.sl_variables`:
   - If `entry.value` is a string: replace `{{entry.variable}}` with `entry.value`
   - If `entry.value` is an array: replace `{{entry.variable}}` with `entry.value.join(", ")`
4. Return the fully resolved string

## State Transitions

### Generation Card States

```
Idle ──[user enters prompt]──► Ready
Ready ──[user clicks Generate]──► Loading
Loading ──[API success]──► Generated
Loading ──[API error]──► Error
Generated ──[user changes prompt]──► Ready
Error ──[user clicks Retry]──► Loading
Error ──[user changes prompt]──► Ready
```
