# Data Model: KB & Groups Bug Fixes

**Date**: 2026-04-08 | **Branch**: `001-kb-groups-bug-fixes`

## Overview

No new entities or data model changes. This feature is purely a frontend state management and UI feedback fix. All existing API contracts remain unchanged.

## Affected State Structures

### KB Answer State (KnowledgeDetailView)

**Current (buggy) state update in `handleAnswerChange`**:
```
answers[questionId] = {
  manualAnswer: { ... },  // unchanged from previous
  aiAnswers: [...],        // unchanged from previous
  id: questionId,          // WRONG: added at top level
  answer: value,           // WRONG: added at top level instead of inside manualAnswer
}
```

**Fixed state update**:
```
answers[questionId] = {
  manualAnswer: {
    id: questionId,
    answer: value,           // CORRECT: inside manualAnswer
    source: "Manual",
    documentUrl: "..."
  },
  aiAnswers: [...]
}
```

### Group Selection State (Dashboard)

**Current**: `selectedGroup` holds a stale object reference after `fetchGroups()` updates `groups` array.

**Fixed**: After `fetchGroups()` resolves, `selectedGroup` is re-assigned from the fresh `groups` array by matching on `group.id`.

### URL State (Dashboard)

**New query parameter**: `?groupId=<uuid>` added to Groups section URL.

**State transitions**:
1. User selects group → `groupId` written to URL params
2. Page loads with `groupId` param → auto-select matching group from `groups` array
3. Page loads with invalid `groupId` → ignored, default empty state shown
4. User navigates away from Groups → `groupId` param naturally cleared by route change

## Entity Definitions (Existing, Unchanged)

### AnswerWithSource
- `manualAnswer?: Answer` — User-provided answer
- `aiAnswers: Answer[]` — AI-generated answers from documents/URLs

### Answer
- `id: string` — Question ID
- `answer: string` — Answer text content
- `source: string` — "Manual" or document source
- `documentUrl?: string` — Associated document URL
- `files?: File[]` — Uploaded files

### GroupQuestionModel
- `id: string` — Group UUID
- `name: string` — Group display name
- `description: string` — Group description
- `showSequence: number` — Display order
- `isActive: boolean` — Active status
- `questions: Question[]` — Child questions

### Question
- `id: string` — Question UUID
- `groupId: string` — Parent group UUID
- `question: string` — Question text
- `hint: string` — Optional hint text
- `showSequence: number` — Display order
- `isActive: boolean` — Active status
- `createdDate: string` — Creation timestamp
- `modifiedDate: string` — Last modified timestamp
