# Research: Sales Playbook Scorecard Tile

**Branch**: `001-playbook-scorecard` | **Date**: 2026-04-28

---

## 1. API Endpoint & Base URL

**Decision**: Use `MEETINGS_DATA_API_BASE_URL` for endpoint `E3F1A290`.

**Rationale**: The curl command uses `http://localhost:8080/api/v1/E3F1A290`. Port 8080 matches the `VITE_MEETINGS_DATA_API_BASE_URL` environment variable, which is the same base URL used by the existing `PlaybookAnswersCard` (endpoint `735CBBE5`).

**Call pattern**:
```
GET ${MEETINGS_DATA_API_BASE_URL}/api/v1/E3F1A290?company_id={company_id}&deal_id={deal_id}
```
Auth via `authToken` header (localStorage key `authToken`) — consistent with all other API calls in the project.

---

## 2. API Response Shape (Inferred)

**Decision**: Infer response shape from context (server not locally accessible) and existing `PlaybookAnalysisItem` patterns.

**Rationale**: The endpoint returns deal-level scorecard data grouped by stages. `answer_state` values (0/1/2) are already established in `PlaybookAnswersCard` and `PlaybookAnswersCard` API (`735CBBE5`).

**Expected response shape**:
```json
{
  "success": true,
  "status_code": 200,
  "message": "Success",
  "data": {
    "playbookName": "MEDDIC",
    "stages": [
      {
        "stageId": "uuid",
        "stageName": "Prospecting",
        "sortOrder": 1,
        "totalQuestions": 7,
        "answeredQuestions": 3,
        "questions": [
          {
            "questionId": "uuid",
            "questionText": "Who is the economic buyer?",
            "answerText": "John Smith, VP of Sales",
            "answerFound": true,
            "answerState": 2
          }
        ]
      }
    ]
  }
}
```

`answerState` values: `0` = Not Answered, `1` = Partially Answered, `2` = Good to Go — consistent with `PlaybookAnswersCard`.

**Fallback**: If `data` is null/empty or `stages` is empty → tile shows fallback message. If no deal or company → tile hidden (not rendered).

**Alternatives considered**: Polling for live updates — rejected; spec states single fetch on page load, no real-time required.

---

## 3. Component Architecture

**Decision**: Single self-contained component `PlaybookScorecardCard.tsx` with internal state for selected stage.

**Rationale**: The two-pane layout (stage list left, question detail right) is entirely self-contained. No shared state needed outside the component. Pattern matches `PlaybookAnswersCard` and other meeting cards (fetch inside component, `useState`/`useEffect`).

**Component file**: `src/components/meetings/PlaybookScorecardCard.tsx`

**Props**:
- `companyId: string | undefined`
- `dealId: string | null`

**Internal state**:
- `scorecardData` — fetched API response
- `loading` — fetch in progress
- `error` — API failure
- `selectedStageId` — which stage is active in detail pane

**Alternatives considered**:
- Custom hook `usePlaybookScorecard` — unnecessary for a single-use component; adds abstraction overhead.
- Shared TanStack Query — overkill; no cache invalidation needed for a static display tile.

---

## 4. Integration in MeetingDetail

**Decision**: Add `PlaybookScorecardCard` to `MeetingDetail.tsx` gated by a `meetingCards` name check (`"Playbook Scorecard"`), positioned after the existing `PlaybookAnswersCard`.

**Rationale**: All meeting page tiles follow this pattern — gated by `meetingCards.some(card => card.name === "...")`. This keeps the card system extensible and allows backend to control visibility per team/role.

**Render guard**: Only render when `selectedDealId` is non-null AND `companies[0]?.id` exists AND the card is in `meetingCards`.

**Alternatives considered**:
- Always render without card gate — rejected; backend card system controls feature visibility per tenant.

---

## 5. TypeScript Types

**Decision**: Add three new types to `src/types/index.ts`:
- `ScorecardQuestion`
- `ScorecardStage`
- `PlaybookScorecardResponse`

**Rationale**: Co-located with all other API response types. Does not overlap with existing `PlaybookModel`/`HeadingQuestionModel` which are used for the live recording playbook flow.

---

## 6. Visual Design

**Decision**: Match `PlaybookAnswersCard` styling — `bg-card`, `border-input`, `hover:border-teams-icon-DEFAULT`, `text-xs` throughout.

**Stage list** (left column): Each stage as a clickable row showing stage name + score badge (e.g., `3 / 7`). Selected stage highlighted. Fully answered stages get a green checkmark icon; incomplete stages get an orange/amber indicator.

**Question detail** (right column): Header shows playbook name + stage name. Each question shows answered/unanswered icon, question text, answer text (if present), and three display-only status badge chips.

**Status badge colors** (consistent with existing `PlaybookAnswersCard`):
- Good to Go → green
- Partially Answered → amber
- Not Answered → red

**Rationale**: Visual consistency with existing playbook components speeds up recognition and reduces learning curve for reps.
