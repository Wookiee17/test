# Data Model: Knowledge Base & KB Groups — Bug Fixes and Enhancements

**Branch**: `001-kb-enhancements` | **Date**: 2026-04-06

---

## Existing Entities (Modified)

### KnowledgeQuestionModel *(extended)*

Located in `src/types/index.ts` (line 476)

```ts
// Current
export type KnowledgeQuestionModel = {
  questionId: string;
  question: string;
  hint: string;
  answer: string | null;
};

// Extended for #333 (reorder support — no type change needed, showSequence comes from API)
// No type change required; showSequence is already in API response, just not in local type
// Add showSequence to type:
export type KnowledgeQuestionModel = {
  questionId: string;
  question: string;
  hint: string;
  answer: string | null;
  showSequence: number;       // NEW — needed for reorder (#333)
};
```

### KnowledgeGroupQuestionModel *(extended)*

Located in `src/types/index.ts` (line 483)

```ts
// Current
export type KnowledgeGroupQuestionModel = {
  groupId: string;
  name: string;
  description: string;
  showSequence: number;
  questions: KnowledgeQuestionModel[];
};

// Extended for #607 and #608:
export type KnowledgeGroupQuestionModel = {
  groupId: string;
  name: string;
  description: string;
  showSequence: number;
  questions: KnowledgeQuestionModel[];
  products?: KBProduct[];       // NEW — for #607 (multi-select, optional until API confirmed)
  departmentId?: string;        // NEW — for #608 (single-select, optional until API confirmed)
  departmentName?: string;      // NEW — for #608 display
};
```

---

## New Entities

### KBProduct *(new — for #607)*

```ts
export type KBProduct = {
  id: string;
  name: string;
};
```

Fetched from `PLACEHOLDER_PRODUCTS_ENDPOINT` (GET). Endpoint to be confirmed by developer before implementation.

### KBDepartment *(new — for #608)*

```ts
export type KBDepartment = {
  id: string;
  name: string;
};
```

Fetched from `PLACEHOLDER_DEPARTMENTS_ENDPOINT` (GET). Endpoint to be confirmed by developer before implementation.

---

## State Transitions

### KB Answer Auto-Save (#347)

```
User types character
  → setAnswers() [optimistic local update]
  → debouncedSaveRef.current(questionId, value)   ← single stable debounce, resets on each call
      → [1000ms pause]
      → saveAnswer(questionId, value)
          → if saveInProgress: queue in pendingSaveRef
          → else: POST /C9D0E1F2/{questionId}
              → success: clear saveInProgress, process pendingSaveRef if any
              → failure: log error, clear saveInProgress (allow next save)

User blurs field
  → saveAnswer(questionId, value) immediately [bypasses debounce]
```

### Delete Heading / Question (#350)

```
User clicks delete (Trash2 icon)
  → setEditingQuestion(null)                        ← reset stale state first
  → window.confirm() or custom confirm dialog
      → confirmed: DELETE /3B5EBA48/{questionId}
          → success: filter question from local state, call onUpdateQuestions()
          → failure: show error toast
      → cancelled: no-op
```

### Delete Group (#676)

```
User clicks delete group
  → confirmation dialog
      → confirmed: DELETE PLACEHOLDER_GROUP_DELETE/{groupId}
          → success: remove group from knowledgeGroups state, clear selectedKnowledgeGroup
                     show success toast
          → failure: show error toast, keep group in list
      → cancelled: no-op
```

### Left Panel Navigation (#2508)

```
User clicks group in KnowledgeList sidebar
  → handleKnowledgeGroupClick(group: KnowledgeGroupQuestionModel)
      → setSelectedKnowledgeGroup(group)
      → setSelectedSecondaryItem("details")
      → trackEvent("knowledge_group_selected", {...})

KnowledgeList receives:
  → selectedGroupId: selectedKnowledgeGroup?.groupId    ← FIXED (was: selectedGroup?.name)
  → Comparison: group.groupId === selectedGroupId        ← FIXED (was: group.name === selectedGroup)
```

### Add Question (#194)

```
User clicks "Add Question" button in KnowledgeDetailView
  → setIsAddingQuestion(true)
  → inline input row appears at bottom of group's question list

User types question text
  → local newQuestion state update

User clicks "Add" (disabled if empty)
  → validate: question.trim() !== ""
  → POST /0C32DF0C with { GroupId, Question, Hint, ShowSequence }
      → success: append new KnowledgeQuestionModel to local groups state
                 call onQuestionsUpdated() callback to Dashboard
                 setIsAddingQuestion(false)
                 new question immediately available for answer input
      → failure: show inline error message, keep form open

User clicks "Cancel"
  → setIsAddingQuestion(false), clear newQuestion state
```

### Reorder Questions (#333)

```
User clicks ▲ (move up) on question at index i
  → swap showSequence values: questions[i] ↔ questions[i-1]
  → optimistic UI reorder: re-sort local questions array by showSequence
  → PUT /E18837CA/{questionId} for both affected questions
      → success: no-op (already updated optimistically)
      → failure: revert to previous order, show error toast

User clicks ▼ (move down) on question at index i
  → swap showSequence values: questions[i] ↔ questions[i+1]
  → same pattern as above

Boundary conditions:
  → First question: ▲ button disabled
  → Last question: ▼ button disabled
```

### Products Association (#607)

```
User opens product selector in KB group view
  → fetch PLACEHOLDER_PRODUCTS_ENDPOINT → KBProduct[]
  → render multi-select (Popover + checkboxes)
  → user selects/deselects products
  → local selectedProducts state update

User saves group
  → PUT/PATCH group with updated products array
  → success: update knowledgeGroups state, show success toast
  → failure: show error toast
```

### Department Assignment (#608)

```
User opens department dropdown in KB group view
  → fetch PLACEHOLDER_DEPARTMENTS_ENDPOINT → KBDepartment[]
  → render shadcn/ui Select dropdown
  → user selects department (or "None")
  → local selectedDepartment state update

User saves group
  → PUT/PATCH group with departmentId (null if "None")
  → success: update knowledgeGroups state
  → failure: show error toast
```

---

## Component Impact Matrix

| Component | Bug/Feature | Change Type |
|-----------|-------------|-------------|
| `KnowledgeDetailView.tsx` | #347 auto-save | Fix debounce pattern |
| `KnowledgeDetailView.tsx` | #194 add question | Add inline add-question UI + API call |
| `KnowledgeDetailView.tsx` | #333 reorder | Add up/down arrow controls + API calls |
| `KnowledgeDetailView.tsx` | #607 products | Add product multi-select UI + fetch |
| `KnowledgeDetailView.tsx` | #608 department | Add department dropdown UI + fetch |
| `KnowledgeList.tsx` | #2508 navigation | Fix selectedGroupId comparison |
| `GroupDetailView.tsx` | #350 delete heading | Fix auth token + state reset |
| `GroupView.tsx` | #676 delete group | Fix endpoint + auth header |
| `Dashboard.tsx` | #2508 navigation | Pass `selectedKnowledgeGroup?.groupId` to KnowledgeList |
| `Dashboard.tsx` | #676 delete group | Add `handleDeleteKnowledgeGroup` handler |
| `src/types/index.ts` | #333, #607, #608 | Extend KnowledgeQuestionModel + KnowledgeGroupQuestionModel |
