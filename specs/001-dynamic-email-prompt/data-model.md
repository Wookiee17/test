# Data Model: Dynamic Email Prompt

## Entities

### EmailPromptOption

Represents a predefined email prompt available for selection in the dropdown.

| Field | Type   | Description                          |
|-------|--------|--------------------------------------|
| id    | string | Unique identifier for the prompt     |
| name  | string | Display label shown in the dropdown  |

**Source**: Fetched from `API_BASE_URL/F3A82C1D` via GET request.

**Response envelope** (assumed, to be verified):
```
{
  "Prompts": [
    { "id": "abc123", "name": "Follow-up after meeting" },
    { "id": "def456", "name": "Introduction email" }
  ]
}
```

Parsing must handle both PascalCase (`Prompts`) and camelCase (`prompts`) keys, plus fallback to `EmailPrompts` / `emailPrompts`.

### DynamicEmailResponse (existing)

Already defined in `src/types/index.ts`. No changes needed.

| Field          | Type   | Description                     |
|----------------|--------|---------------------------------|
| status         | string | Response status                 |
| message        | string | Response message                |
| data.subject   | string | Generated email subject line    |
| data.body      | string | Generated email body text       |

**Source**: POST to `Person_enrichment_GoLang_API_BASE_URL/359E695A` with `{ person_id, prompt }`.

## Relationships

```
EmailPromptOption --[selected by user]--> prompt string --[sent to]--> Generate API --> DynamicEmailResponse
```

The `name` field of the selected `EmailPromptOption` is sent as the `prompt` parameter to the generate endpoint.

## State Transitions

```
Card Mount → Loading Prompts → Prompts Loaded (idle)
                              → Fetch Error (with retry)
                              → Empty List (no prompts)

Prompts Loaded → User Selects Prompt → Generate Button Enabled
              → User Clicks Generate → Generating Email
              → Email Generated (display subject + body)
              → Generation Error (with retry)
```
