# Data Model: Admin Configuration — Objection Handling Guidance

**Branch**: `001-objection-handling-admin` | **Date**: 2026-04-22

---

## Entities

### ObjectionSensitivity (enum/union)

```typescript
type ObjectionSensitivity = "Strict" | "Broad";
```

- `Strict` — keyword match only; fewer false positives
- `Broad` — NLP intent-based; wider coverage, higher false positive risk

---

### ObjectionCategoryVersion

Represents one audit record of a create or edit action.

```typescript
interface ObjectionCategoryVersion {
  versionNumber: number;          // Monotonically increasing integer
  editorDisplayName: string;      // Display name of the admin who made the change
  timestamp: string;              // UTC ISO 8601 string
  changedFields?: string[];       // Optional: list of field names that changed (e.g., ["label", "triggerPhrases"])
}
```

**Constraints**:
- `versionNumber` is assigned by the backend; starts at 1 on create.
- `timestamp` is server-assigned at save time (not client-generated).
- `editorDisplayName` is the authenticated user's display name at the time of save.
- Records are append-only; never deleted or modified.

---

### ObjectionCategory

The primary entity representing one configurable objection type.

```typescript
interface ObjectionCategory {
  id: string;                         // Unique identifier (server-assigned UUID or opaque string)
  label: string;                      // Display label — unique across all categories (active + inactive)
  triggerPhrases: string[];           // At least 1 required to save
  intentSignals: string[];            // Optional; NLP hints for Broad sensitivity
  recommendedResponse: string;        // Guidance field 1
  talkTrack: string;                  // Guidance field 2
  proofPoints: string;                // Guidance field 3
  suggestedFollowUpQuestions: string; // Guidance field 4
  sensitivity: ObjectionSensitivity;  // "Strict" | "Broad"
  isActive: boolean;                  // true = active, false = deactivated
  createdDate: string;                // UTC ISO 8601
  modifiedDate: string;               // UTC ISO 8601
  versionHistory: ObjectionCategoryVersion[];  // Ordered by versionNumber ascending
}
```

**Validation rules** (all enforced client-side and server-side):
- `label`: required, non-empty, unique across all categories (active and inactive)
- `triggerPhrases`: must contain at least 1 non-empty string (hard block on save)
- Guidance content (`recommendedResponse`, `talkTrack`, `proofPoints`, `suggestedFollowUpQuestions`): at least 1 must be non-empty (hard block on save)
- `sensitivity`: required; defaults to `"Strict"` on create

---

### State Transitions

```
[Create] → isActive: true
    │
    ▼
[Active] ──── Edit ──→ [Active] (same state, version history updated)
    │
    ▼ Deactivate
[Inactive] ──── Reactivate ──→ [Active]
    │
    (No delete — categories are never removed from the system)
```

---

## Frontend State Shape

### List view state (in Dashboard / hook)

```typescript
interface ObjectionHandlingState {
  categories: ObjectionCategory[];
  selectedCategory: ObjectionCategory | null;
  isLoading: boolean;
  loadingAction: "create" | "update" | "deactivate" | "reactivate" | null;
  searchValue: string;
}
```

### Form state (in ObjectionHandlingEdit)

```typescript
interface ObjectionHandlingFormState {
  label: string;
  triggerPhrases: string[];           // Managed as a tag/pill input
  intentSignals: string[];            // Managed as a tag/pill input
  recommendedResponse: string;
  talkTrack: string;
  proofPoints: string;
  suggestedFollowUpQuestions: string;
  sensitivity: ObjectionSensitivity;
}
```

---

## API Request / Response Shapes

### GET — List all categories
Response: `ObjectionCategory[]`

### POST — Create category
Request body:
```typescript
{
  Label: string;
  TriggerPhrases: string[];
  IntentSignals: string[];
  RecommendedResponse: string;
  TalkTrack: string;
  ProofPoints: string;
  SuggestedFollowUpQuestions: string;
  Sensitivity: "Strict" | "Broad";
}
```
Response: `ObjectionCategory` (created record)

### PUT `/{id}` — Update category
Request body: same as POST
Response: `ObjectionCategory` (updated record with new versionHistory entry)

### PATCH `/{id}/status` — Toggle active/inactive
Request body:
```typescript
{ IsActive: boolean }
```
Response: `ObjectionCategory` (updated record)

---

## Notes

- All field names in API request bodies use PascalCase (consistent with existing SalesLife API convention observed in battlecard template payloads).
- `versionHistory` is returned as part of the full category detail; list endpoint may return a summary without version history (TBD with backend).
- Duplicate label check: frontend validates against the in-memory `categories` array; backend enforces at the database level (unique constraint on `label`).
