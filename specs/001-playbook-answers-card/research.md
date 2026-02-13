# Research: Playbook Answers Card

**Feature**: 001-playbook-answers-card  
**Date**: 2026-02-09

## R1: How to map analysis API answers to playbook questions by stage

**Decision**: Match `PlaybookAnalysisItem.question_id` from the `/735CBBE5` API response to `HeadingQuestionModel.id` within the selected playbook's headings. Group questions by their parent heading's `stageId`/`stageName`.

**Rationale**: 
- The analysis API returns flat `PlaybookAnalysisItem[]` with `question_id` fields
- The playbook model (`PlaybookModel.headings`) contains `PlaybookHeadingModel[]`, each with `stageId`, `stageName`, and `questions: HeadingQuestionModel[]`
- Each `HeadingQuestionModel` has an `id` field that corresponds to `question_id` in the analysis response
- By iterating over the selected playbook's headings, we can build a stage → questions mapping, then enrich each question with its analysis answer data

**Alternatives considered**:
- Group by `playbookName` field in analysis response (used in the old commented-out card) — rejected because it doesn't provide stage-level granularity
- Fetch stages separately via `/2C093C0F` API — rejected because the playbook headings already contain `stageId`/`stageName`, avoiding an extra API call

## R2: Where the analysis API is already called and how to reuse it

**Decision**: Reuse the existing `fetchPlaybookAnalysis` function pattern in MeetingDetail.tsx (line ~1734) which calls `https://saleslife-meetings-data-811039469089.europe-north1.run.app/api/v1/735CBBE5` with `{ call_id, role: "salesperson" }`. The new card will trigger its own fetch using the same URL pattern and store results in its own local state.

**Rationale**:
- The existing `playbookAnalysis` state in MeetingDetail is used for the analysis popup and past playbooks — mixing concerns would be fragile
- The new component should own its data fetching to be self-contained
- The meeting ID is available via `selectedMeeting?.id || meetingId` (same pattern used throughout MeetingDetail)
- The hardcoded base URL `https://saleslife-meetings-data-811039469089.europe-north1.run.app/api/v1` is used consistently for meeting-related APIs in MeetingDetail (summary, analysis)

**Alternatives considered**:
- Lift the analysis data from MeetingDetail's existing state — rejected because it would couple the new card to the popup/past-playbooks flow and create timing issues
- Pass analysis data as a prop from MeetingDetail — rejected for the same coupling reason; the card should fetch on mount

## R3: How stages are structured in playbook data

**Decision**: Extract unique stages from `selectedPlaybook.headings` by collecting distinct `(stageId, stageName)` pairs. Sort by the minimum `showSequence` of headings within each stage. Default-select the first stage.

**Rationale**:
- `PlaybookHeadingModel` has optional `stageId?: string | null` and `stageName?: string | null`
- Multiple headings can share the same `stageId` (a stage contains multiple heading groups)
- Headings without `stageId` should be grouped under a fallback "General" stage
- The `showSequence` field on headings provides natural ordering

**Alternatives considered**:
- Use the `/2C093C0F` PlaybookStages API to get stage list — rejected because the playbook headings already embed stage info, and the stages API returns all org stages, not just those used in the selected playbook

## R4: Component architecture pattern

**Decision**: Create a standalone `PlaybookAnswersCard.tsx` component in `src/components/meetings/` that receives `selectedPlaybook`, `meetingId`, and `loading` as props. The component handles its own API call, stage selection state, and rendering.

**Rationale**:
- Follows the established pattern: `MeetingSummaryCard.tsx`, `SuccessStoriesCard.tsx`, `SoundBitesCard.tsx` are all standalone card components rendered within MeetingDetail
- Keeps MeetingDetail.tsx from growing further (already 4700 lines)
- Self-contained data fetching means the card can be easily moved or reused

**Alternatives considered**:
- Inline the card directly in MeetingDetail.tsx — rejected because the file is already very large and other cards follow the separate-file pattern
- Create a custom hook for the data fetching — over-engineering for a single consumer

## R5: Chip buttons implementation approach

**Decision**: Render three styled `<button>` elements with chip/pill styling below the questions list. Use `cursor-pointer` but no `onClick` handler (or a no-op). Style with Teams design system colors using TailwindCSS classes.

**Rationale**:
- The spec explicitly states these are UI-only placeholders with API integration deferred
- Using native buttons ensures accessibility (keyboard focusable, proper semantics)
- Chip styling matches the existing badge/tag patterns in the codebase (e.g., `getStatusBadgeClasses`)

**Alternatives considered**:
- Use shadcn Badge component — acceptable but the buttons need to look interactive (clickable chips), not just labels
- Disable the buttons — rejected because the spec doesn't indicate they should appear disabled, just non-functional for now

## R6: Meeting ID source for the analysis API

**Decision**: Use `selectedMeeting?.id || meetingId` as the `call_id` parameter for the analysis API. This is the same pattern used by `fetchPlaybookAnalysis`, `fetchMeetingSummary`, and other API calls in MeetingDetail.

**Rationale**:
- `selectedMeeting` is the meeting object passed via props (meetings page context)
- `meetingId` is from URL params or `meetingIdOverride` prop (tab context)
- The analysis API expects `call_id` which maps to the meeting's ID
- This pattern is proven throughout MeetingDetail.tsx (lines 1123, 1741, etc.)

**Alternatives considered**:
- Use `localStorage.getItem("currentMeetingId")` — rejected because that's only set during recording sessions, not for viewing meeting details
