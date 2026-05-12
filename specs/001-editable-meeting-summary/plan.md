# Implementation Plan: Editable Meeting Summary

**Branch**: `001-editable-meeting-summary` | **Date**: 2026-05-04 | **Spec**: [spec.md](./spec.md)

---

## Summary

Add inline editing to the meeting summary tab in `MeetingMediaCard`. When a user clicks Edit, all summary fields become editable inputs. On Save, the full `MeetingSummaryData` payload is PUT to endpoint `B2F94A3C`. On success, the card returns to read-only and the cache is updated. On failure, an error toast is shown and the form stays in edit mode.

---

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: shadcn/ui (Radix), Tailwind CSS 3, Lucide React, native `fetch`
**Storage**: IndexedDB (custom wrapper `src/utils/indexedDB.ts`) for cache update after save
**Testing**: Manual + Playwright E2E
**Target Platform**: Web (Chrome/Edge/Firefox), React SPA
**Performance Goals**: Save round-trip visible to user within 3 seconds
**Constraints**: No new npm packages; no axios; authToken in header (not Authorization)
**Scale/Scope**: Single card modification; 2 new files, 2 modified files

---

## Constitution Check

No project constitution is defined (template placeholder only). No gates to evaluate.

---

## Project Structure

### Documentation (this feature)

```text
specs/001-editable-meeting-summary/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
├── contracts/
│   └── put-summary-api.md
└── tasks.md             ← Phase 2 output (/speckit.tasks)
```

### Source Code Changes

```text
src/components/meetings/
├── hooks/
│   └── useMeetingSummaryEdit.ts          ← NEW: edit state + save API call + analytics
├── cards/
│   └── SummaryEditForm.tsx               ← NEW: edit-mode UI for all summary fields
├── MeetingMediaCard.tsx                  ← MODIFY: add onSummaryUpdate prop + edit mode wiring
└── MeetingDetail.tsx                     ← MODIFY: pass onSummaryUpdate callback
```

---

## Phase 1: Design

### Component Architecture

```
MeetingDetail.tsx
  └─ MeetingMediaCard (props: meetingId, summaryData, onSummaryUpdate)
       └─ [modal] Summary Tab
            ├─ [read mode]  SummaryTabContent (existing)  ← shown when !isEditing
            └─ [edit mode]  SummaryEditForm  (new)         ← shown when isEditing
                 └─ useMeetingSummaryEdit hook (manages state + save)
```

### useMeetingSummaryEdit Hook

**File**: `src/components/meetings/hooks/useMeetingSummaryEdit.ts`

```typescript
interface UseMeetingSummaryEditProps {
  meetingId: string | undefined
  summaryData: MeetingSummaryData | null
  onSummaryUpdate: (data: MeetingSummaryData) => void
}

interface UseMeetingSummaryEditReturn {
  isEditing: boolean
  isSaving: boolean
  editData: MeetingSummaryData | null
  handleEdit: () => void
  handleCancel: () => void
  handleSave: () => Promise<void>
  setEditData: React.Dispatch<React.SetStateAction<MeetingSummaryData | null>>
}
```

**Responsibilities**:
- Deep-copy `summaryData` into `editData` on `handleEdit()`
- Reset `editData` to null on `handleCancel()`
- PUT to `MEETINGS_DATA_API_BASE_URL/api/v1/B2F94A3C?callID={meetingId}` on `handleSave()`
- Show success toast + call `onSummaryUpdate(savedData)` + exit edit mode on 2xx
- Show error toast (permission on 403, not found on 404, generic otherwise) + stay in edit mode on error
- Disable Save button while `isSaving`
- Call `trackEvent()` on Edit, Save success, Save error, Cancel

### SummaryEditForm Component

**File**: `src/components/meetings/cards/SummaryEditForm.tsx`

**Props**:
```typescript
interface SummaryEditFormProps {
  editData: MeetingSummaryData
  isSaving: boolean
  onChange: (updated: MeetingSummaryData) => void
  onSave: () => void
  onCancel: () => void
}
```

**Sections** (mirrors `SummaryTabContent` order):

1. **Meeting Overview** — `<textarea>` for `overview` + tag list for `overview_points`
2. **Meeting Purpose** — text input for `type` + textarea for `objective`
3. **Key Takeaways** — tag list
4. **Demo Highlights** — tag list
5. **Topics Discussed** — tag list
6. **Attendee Reactions** — two tag lists (`liked_most`, `concerns`)
7. **Pain Points & Outcomes** — two tag lists
8. **Timeline & Urgency** — two text inputs
9. **Sentiment Analysis** — select (Positive/Negative/Neutral) + text input (emotion_level) + textarea (details)
10. **Stakeholders** — row editor (name, role)
11. **Next Steps** — three row editors (my_actions, customer_actions, unknown_actions — each: description text + date input)
12. **Action Items** — row editor (task text + sentence textarea)
13. **Feedback** — tag list
14. **Small Talk** — row editor (topic, question, answer, sentiment select)
15. **Competitor Mentions** — row editor (competitor_id, competitor_name, summary textarea, talk textarea)
16. **Unanswered Questions** — tag list

**Reusable sub-components** (defined within SummaryEditForm.tsx):
- `<TagListEditor>` — renders a list of strings with remove buttons + an Add button
- `<RowEditor>` — generic row editor that renders a set of column definitions per row

### MeetingMediaCard.tsx Changes

1. Add `onSummaryUpdate?: (data: MeetingSummaryData) => void` to `MeetingMediaCardProps`
2. In the modal Summary tab: instantiate `useMeetingSummaryEdit` with `meetingId`, `summaryData`, `onSummaryUpdate`
3. Add Edit button in summary tab header (shown when `!isEditing && summaryData && !summaryLoading`)
4. Conditionally render `SummaryEditForm` (edit mode) or `SummaryTabContent` (read mode)

### MeetingDetail.tsx Changes

Pass `onSummaryUpdate` callback to `MeetingMediaCard`:

```typescript
onSummaryUpdate={(updatedData) => {
  // 1. Update local state via the existing pattern
  refreshMeetingSection("meeting_summary", updatedData)
}}
```

The existing `refreshMeetingSection` in `useMeetingCache` accepts a data override — this updates IndexedDB and the in-memory state simultaneously.

---

## Edit Button Placement

The Edit button appears in the **summary tab toolbar** alongside the existing copy button, inside the full-screen modal. It is positioned to the right of the search bar, visible only when in Summary tab and summary data is loaded.

```
┌─────────────────────────────────────────┐
│  Summary  │  Transcript                  │
├─────────────────────────────────────────┤
│  🔍 Search summary...    [Copy] [Edit]   │
├─────────────────────────────────────────┤
│  [Summary content / edit form]          │
└─────────────────────────────────────────┘
```

When in edit mode:
```
┌─────────────────────────────────────────┐
│  Summary  │  Transcript                  │
├─────────────────────────────────────────┤
│  Editing summary          [Cancel] [Save]│
├─────────────────────────────────────────┤
│  [SummaryEditForm]                       │
└─────────────────────────────────────────┘
```

---

## Error Handling Matrix

| Scenario | Behaviour |
|---|---|
| Save → 2xx | Success toast "Summary saved", exit edit mode, update cache |
| Save → 403 | Error toast "You don't have permission to edit this summary", stay in edit mode |
| Save → 404 | Error toast "Meeting not found", stay in edit mode |
| Save → other error | Error toast "Failed to save summary. Please try again.", stay in edit mode |
| Edit clicked while loading | Edit button is hidden (FR-016) |
| Edit clicked while data is null | Edit button is hidden (FR-016) |
| Cancel after changes | Discard editData, no API call, return to read mode |

---

## Analytics Events

| Action | page | element | pageAction |
|---|---|---|---|
| Edit button clicked | `MeetingSummary` | `EditButton` | `editClick` |
| Save completed (success) | `MeetingSummary` | `SaveButton` | `saveSuccess` |
| Save failed (error) | `MeetingSummary` | `SaveButton` | `saveError` |
| Cancel clicked | `MeetingSummary` | `CancelButton` | `cancelClick` |

All events include `meetingId` as an additional field.

---

## Complexity Tracking

No constitution violations. No added complexity beyond the minimum required.
