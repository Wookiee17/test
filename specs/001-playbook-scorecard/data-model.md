# Data Model: Sales Playbook Scorecard Tile

**Branch**: `001-playbook-scorecard` | **Date**: 2026-04-28

---

## New Types (add to `src/types/index.ts`)

### `ScorecardQuestion`

Represents a single playbook criterion within a stage, with its current completion state.

```typescript
export interface ScorecardQuestion {
  questionId: string;       // Unique question identifier
  questionText: string;     // The criterion/question text
  answerText: string;       // Captured answer/evidence (empty string if none)
  answerFound: boolean;     // Whether an answer was found in CRM/meeting data
  answerState: number;      // 0 = Not Answered, 1 = Partially Answered, 2 = Good to Go
}
```

### `ScorecardStage`

Represents a named stage in the playbook with aggregate completion score and its questions.

```typescript
export interface ScorecardStage {
  stageId: string;            // Unique stage identifier
  stageName: string;          // Display name (e.g., "Prospecting", "Discovery")
  sortOrder: number;          // Display order (ascending)
  totalQuestions: number;     // Total questions in this stage
  answeredQuestions: number;  // Count of questions with answerState = 2 (Good to Go)
  questions: ScorecardQuestion[];
}
```

### `PlaybookScorecardResponse`

Top-level API response from `GET /api/v1/E3F1A290`.

```typescript
export interface PlaybookScorecardResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: {
    playbookName: string;
    stages: ScorecardStage[];
  } | null;
}
```

---

## State Model (`PlaybookScorecardCard` internal state)

| State Variable | Type | Initial Value | Description |
|---|---|---|---|
| `scorecardData` | `PlaybookScorecardResponse["data"] \| null` | `null` | Fetched scorecard payload |
| `loading` | `boolean` | `true` | True while API fetch in progress |
| `error` | `boolean` | `false` | True if API returned error or threw |
| `selectedStageId` | `string` | `""` | Currently selected stage ID in detail pane |

---

## Render Decision Tree

```
companyId present AND dealId present?
  → No  → return null (tile hidden)
  → Yes → fetch E3F1A290

loading?
  → Yes → render skeleton

error?
  → Yes → render fallback: "Playbook data unavailable. Contact your admin."

data null OR stages empty?
  → Yes → return null (tile hidden)

data present → render two-pane scorecard
  Left pane: stages list with score badges
  Right pane: questions for selectedStageId
```

---

## Existing Types (unchanged, referenced only)

- `PlaybookModel` — used by live recording playbook flow; NOT used by scorecard
- `PlaybookHeadingModel` / `HeadingQuestionModel` — NOT used by scorecard
- `CompanyModel` — provides `id` passed as `companyId` prop (from `companies[0]?.id`)

---

## API Integration

| Field | Value |
|---|---|
| Endpoint | `GET ${MEETINGS_DATA_API_BASE_URL}/api/v1/E3F1A290` |
| Params | `company_id`, `deal_id` (query string) |
| Auth | `authToken` header (localStorage) |
| Method | GET |
| On 200 + success | Populate `scorecardData` |
| On non-200 | Set `error = true` |
| On network error | Set `error = true` |
| On empty stages | `return null` (tile hidden) |
