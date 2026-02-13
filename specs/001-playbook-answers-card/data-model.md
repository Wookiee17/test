# Data Model: Playbook Answers Card

**Feature**: 001-playbook-answers-card  
**Date**: 2026-02-09

## Existing Entities (No Changes Required)

### PlaybookModel
Already defined in `src/types/index.ts:602-610`.

| Field | Type | Description |
|-------|------|-------------|
| id | string | Unique playbook identifier |
| name | string | Playbook display name |
| isActive | boolean | Whether playbook is active |
| description | string | Playbook description |
| headings | PlaybookHeadingModel[] | Ordered list of heading groups |
| createdAt | string | Creation timestamp |
| updatedAt | string | Last update timestamp |

### PlaybookHeadingModel
Already defined in `src/types/index.ts:612-623`.

| Field | Type | Description |
|-------|------|-------------|
| id | string | Unique heading identifier |
| name | string | Heading display name |
| isActive | boolean | Whether heading is active |
| showSequence | number | Display order |
| questions | HeadingQuestionModel[] | Questions in this heading |
| stageId | string \| null (optional) | Associated stage ID |
| stageName | string \| null (optional) | Associated stage display name |
| description | string \| null (optional) | Heading description |

### HeadingQuestionModel
Already defined in `src/types/index.ts:625-635`.

| Field | Type | Description |
|-------|------|-------------|
| id | string | Unique question identifier (matches `question_id` in analysis API) |
| question | string | Question text |
| showSequence | number | Display order within heading |
| answer | string \| null | Answer text (from playbook data) |
| isActive | boolean | Whether question is active |
| isQuestionAsked | boolean | Whether question was asked during meeting |
| isAnswerFound | boolean | Whether answer was found |

### PlaybookAnalysisItem
Already defined locally in `MeetingDetail.tsx:106-115`.

| Field | Type | Description |
|-------|------|-------------|
| question_id | string | Maps to HeadingQuestionModel.id |
| answer_id | string | Answer record identifier |
| question | string | Question text (from analysis) |
| answer | string | Answer text found during analysis |
| answer_found | boolean | Whether an answer was detected |
| question_asked | boolean | Whether the question was asked |
| sentiment | string | Sentiment of the answer (positive/negative/neutral/"") |
| playbookName | string (optional) | Playbook name for grouping |

### PlaybookStage
Already defined in `src/types/index.ts:637-642`.

| Field | Type | Description |
|-------|------|-------------|
| id | string | Unique stage identifier |
| stage | string | Stage display name |
| isActive | boolean | Whether stage is active |
| showSequence | number | Display order |

## Derived Types (New — Component-Local)

### StageOption
Derived at runtime from playbook headings. Used for the stage dropdown.

| Field | Type | Description |
|-------|------|-------------|
| stageId | string | Stage identifier (or "default" for headings without stage) |
| stageName | string | Stage display name (or "General" fallback) |
| sortOrder | number | Minimum showSequence of headings in this stage |

### EnrichedQuestion
Derived by merging HeadingQuestionModel with PlaybookAnalysisItem. Used for rendering.

| Field | Type | Description |
|-------|------|-------------|
| questionId | string | Question identifier |
| questionText | string | Question text |
| headingName | string | Parent heading name |
| answerText | string | Answer from analysis API (empty string if none) |
| answerFound | boolean | Whether analysis found an answer |
| questionAsked | boolean | Whether question was asked |
| sentiment | string | Answer sentiment |
| showSequence | number | Display order |

## Data Flow

```
1. MeetingDetail passes selectedPlaybook + meetingId to PlaybookAnswersCard
2. PlaybookAnswersCard extracts unique stages from selectedPlaybook.headings
3. PlaybookAnswersCard calls /735CBBE5 API with { call_id: meetingId, role: "salesperson" }
4. API returns PlaybookAnalysisItem[] (flat list)
5. Component builds a Map<questionId, PlaybookAnalysisItem> for O(1) lookup
6. For the selected stage, component filters headings by stageId
7. For each heading's questions, enriches with analysis data via the Map
8. Renders EnrichedQuestion[] with visual indicators
```

## Relationships

```
PlaybookModel
  └── headings: PlaybookHeadingModel[] (1:N)
        ├── stageId → groups into StageOption (N:1)
        └── questions: HeadingQuestionModel[] (1:N)
              └── id ←→ PlaybookAnalysisItem.question_id (1:1 match)
```
