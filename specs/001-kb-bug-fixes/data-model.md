# Data Model: Knowledge Base UI Bug Fixes

**Feature Branch**: `001-kb-bug-fixes`
**Date**: 2026-04-07

---

## Existing Entities (No Schema Changes Required)

All bugs are UI-only fixes. No new data models, no API changes, no new database fields.

---

## KnowledgeGroupQuestionModel

```typescript
type KnowledgeGroupQuestionModel = {
  groupId: string;           // UUID — primary key
  name: string;              // Display name (shown in heading)
  description: string;       // Group description
  showSequence: number;      // Display order (integer ≥ 0, defaults to 0 if unset)
  questions: KnowledgeQuestionModel[];
  products?: KBProduct[];
  departmentId?: string;
  departmentName?: string;
};
```

**showSequence constraints**:
- Integer, minimum 0
- Editable in both Add and Edit forms
- Field order in forms: Name → Sequence → Description
- Default value when null/undefined: `0`

---

## GroupQuestionModel (regular groups, distinct from KB groups)

```typescript
type GroupQuestionModel = {
  id: string;                // UUID — primary key (note: `id` not `groupId`)
  name: string;
  description: string;
  showSequence: number;
  isActive: boolean;
  questions: QuestionModel[];
};
```

**Note**: Regular groups use `GroupQuestionModel` (field: `id`). KB groups use `KnowledgeGroupQuestionModel` (field: `groupId`). These are distinct types — `handleAddGroup` in Dashboard.tsx incorrectly used `GroupQuestionModel` for KB group creation (Bug 3 fix).

---

## API Endpoints (No Changes)

| Operation | Endpoint | Method |
|-----------|----------|--------|
| Fetch KB Groups | `/5D6FBF0C` | GET |
| Add KB Group | `/FDEBE911` | POST |
| Update Group | `/7D90DED5/{id}` | PUT — already accepts `ShowSequence` |
| Delete Group | `/3B5EBA48/{id}` | DELETE |

The PUT endpoint already accepts `ShowSequence` in the request body — no backend changes needed for Bug 2.

---

## State Variables in Dashboard.tsx (Relevant)

| State | Type | Purpose |
|-------|------|---------|
| `selectedKnowledgeGroup` | `KnowledgeGroupQuestionModel \| null` | Currently selected KB group |
| `knowledgeGroups` | `KnowledgeGroupQuestionModel[]` | All KB groups list |
| `isLoadingKnowledgeGroups` | `boolean` | Loading state for KB groups |
| `selectedSecondaryItem` | `string` | "details" \| "edit" — controls right panel view |
