# Quickstart: Knowledge Base & KB Groups — Bug Fixes and Enhancements

**Branch**: `001-kb-enhancements` | **Date**: 2026-04-06

---

## Before You Begin

1. Checkout branch: `git checkout 001-kb-enhancements`
2. Install deps: `npm install`
3. Start dev server: `npm run dev`
4. Navigate to `/knowledgebase` to test KB page
5. Navigate to `/groups` for KB Groups page

**Key files to work in:**
- [src/components/knowledge/KnowledgeDetailView.tsx](src/components/knowledge/KnowledgeDetailView.tsx)
- [src/components/knowledge/KnowledgeList.tsx](src/components/knowledge/KnowledgeList.tsx)
- [src/components/groups/GroupDetailView.tsx](src/components/groups/GroupDetailView.tsx)
- [src/components/groups/GroupView.tsx](src/components/groups/GroupView.tsx)
- [src/pages/Dashboard.tsx](src/pages/Dashboard.tsx)
- [src/types/index.ts](src/types/index.ts)

---

## Phase 1: P1 Bug Fixes (Independent — do these first)

### Fix #347 — Auto-Save Debounce

**File**: `KnowledgeDetailView.tsx`

**Problem**: Lines 243–255 create a new `debounce()` instance on every call. Each keystroke fires its own timer.

**Fix**:
1. Remove the `debouncedSaveAnswer` `useCallback` entirely (lines 243–255)
2. Add a stable ref at the top of the component:
   ```ts
   const debouncedSaveRef = useRef(
     debounce((id: string, val: string, fn: (id: string, val: string) => Promise<void>) => {
       void fn(id, val);
     }, 1000)
   );
   ```
3. In `handleAnswerChange`, replace `debouncedSaveAnswer(questionId, value)` with:
   ```ts
   debouncedSaveRef.current(questionId, value, saveAnswer);
   ```
4. In the cleanup `useEffect`, replace the existing cancel call with:
   ```ts
   useEffect(() => {
     const debounced = debouncedSaveRef.current;
     return () => { debounced.cancel(); };
   }, []);
   ```

**Test**: Open KB, type rapidly in any answer field. Open DevTools Network tab. Verify only 1 POST to `/C9D0E1F2/` fires per pause (not one per character).

---

### Fix #350 — Delete Heading Fails After First Time

**File**: `GroupDetailView.tsx`

**Problems**:
1. Hardcoded auth token `'bef101cd-4eeb-4418-ae6f-660a51f6407d'` in lines 51, 105, 145
2. Stale state after deletion

**Fix**:
1. Replace ALL hardcoded `authtoken: 'bef101cd-...'` with `authToken: localStorage.getItem('authToken') || ''`
2. In `handleDeleteQuestion`, add `setEditingQuestion(null)` before the confirm dialog:
   ```ts
   const handleDeleteQuestion = async (questionId: string) => {
     setEditingQuestion(null); // reset first
     if (!window.confirm("Are you sure you want to delete this question?")) return;
     // ... rest of handler
   };
   ```
3. After successful delete, ensure `setEditingQuestion(null)` is called again in the success path

**Test**: Delete a heading. Immediately click delete on another heading. Both should succeed without page refresh.

---

### Fix #676 — Delete Group Not Working

**File**: `GroupView.tsx`

**Problem**: Line 72 calls `${API_BASE_URL}/3B5EBA48?id=${group.id}` which is the question delete endpoint, not group delete. The correct group delete endpoint must be confirmed.

**Fix**:
1. Confirm the correct group delete endpoint with the backend (the endpoint hash for DELETE group)
2. Replace line 72 with the correct endpoint:
   ```ts
   const response = await fetch(`${API_BASE_URL}/CORRECT_GROUP_DELETE_ENDPOINT/${group.id}`, {
     method: 'DELETE',
     headers: { authToken: localStorage.getItem('authToken') || '' }
   });
   ```
3. Add a success toast notification after successful deletion

**⚠️ BLOCKER**: Developer must provide the correct group delete API endpoint before this fix can be completed.

**Test**: Open a KB group. Click delete. Confirm. Group should disappear from the list and a success toast should appear.

---

### Fix #2508 — Left Panel Navigation

**Files**: `Dashboard.tsx` + `KnowledgeList.tsx`

**Problem**: `KnowledgeList` receives `selectedGroup?.name` (wrong state, wrong type) as the selected item.

**Fix in `Dashboard.tsx`** (line 10342):
```tsx
// Before:
selectedGroup={selectedGroup?.name || ""}

// After:
selectedGroup={selectedKnowledgeGroup?.groupId || ""}
```

**Fix in `KnowledgeList.tsx`** (line 105):
```tsx
// Before:
selectedGroup === group.name

// After:
selectedGroup === group.groupId
```

Also rename the prop for clarity: change `selectedGroup: string` to `selectedGroupId: string` throughout `KnowledgeList` props and update all call sites in Dashboard.

**Test**: Open KB page with 3+ groups. Click group 1 — it highlights and shows questions. Click group 2 — group 1 unhighlights, group 2 highlights and shows its questions. Repeat for group 3.

---

## Phase 2: Enhancements

### Enhancement #194 — Add Questions to KB Groups

**File**: `KnowledgeDetailView.tsx`

**Pattern**: Mirror `GroupDetailView.tsx` lines 21–93 (existing working implementation).

**Add to `KnowledgeDetailView`**:
1. New state: `const [isAddingQuestion, setIsAddingQuestion] = useState(false)` and `const [newQuestionText, setNewQuestionText] = useState("")`
2. New handler:
   ```ts
   const handleAddQuestion = async (groupId: string, groupName: string) => {
     if (!newQuestionText.trim()) return;
     const response = await fetch(`${API_BASE_URL}/0C32DF0C`, {
       method: 'POST',
       headers: { 'authToken': localStorage.getItem('authToken') || '', 'Content-Type': 'application/json' },
       body: JSON.stringify({
         Id: "00000000-0000-0000-0000-000000000000",
         GroupId: groupId,
         Question: newQuestionText,
         Hint: "",
         CreatedDate: new Date().toISOString(),
         ModifiedDate: new Date().toISOString(),
         IsActive: true,
         ShowSequence: groups.find(g => g.groupId === groupId)?.questions.length + 1 || 1
       })
     });
     if (response.ok) {
       setNewQuestionText("");
       setIsAddingQuestion(false);
       // Notify Dashboard to refetch or update local groups
       onQuestionsUpdated?.();
     }
   };
   ```
3. Add "Add Question" button at the top of the group section
4. Add inline input row at bottom of each group's question list when `isAddingQuestion` is true for that group

**Prop addition**: Add `onQuestionsUpdated?: () => void` to `KnowledgeDetailViewProps` so Dashboard can refetch after add.

---

### Enhancement #333 — Reorder Questions

**File**: `KnowledgeDetailView.tsx`

**Add to each question row**:
```tsx
<div className="flex flex-col gap-1">
  <button
    onClick={() => handleMoveQuestion(g.groupId, index, 'up')}
    disabled={index === 0}
    className={cn("p-0.5 rounded", index === 0 ? "opacity-30 cursor-not-allowed" : "hover:bg-teams-hover")}
  >
    <ChevronUp className="w-3 h-3" />
  </button>
  <button
    onClick={() => handleMoveQuestion(g.groupId, index, 'down')}
    disabled={index === g.questions.length - 1}
    className={cn("p-0.5 rounded", index === g.questions.length - 1 ? "opacity-30 cursor-not-allowed" : "hover:bg-teams-hover")}
  >
    <ChevronDown className="w-3 h-3" />
  </button>
</div>
```

**Handler**:
```ts
const handleMoveQuestion = async (groupId: string, index: number, direction: 'up' | 'down') => {
  const group = groups.find(g => g.groupId === groupId);
  if (!group) return;
  const questions = [...group.questions];
  const swapIndex = direction === 'up' ? index - 1 : index + 1;
  // Swap showSequence values
  const tempSeq = questions[index].showSequence;
  questions[index] = { ...questions[index], showSequence: questions[swapIndex].showSequence };
  questions[swapIndex] = { ...questions[swapIndex], showSequence: tempSeq };
  // Optimistic update
  onQuestionsReordered?.(groupId, questions.sort((a, b) => a.showSequence - b.showSequence));
  // Persist both changes
  await Promise.all([
    saveQuestionSequence(questions[index]),
    saveQuestionSequence(questions[swapIndex])
  ]);
};

const saveQuestionSequence = async (question: KnowledgeQuestionModel) => {
  await fetch(`${API_BASE_URL}/E18837CA/${question.questionId}`, {
    method: 'PUT',
    headers: { authToken: localStorage.getItem('authToken') || '', 'Content-Type': 'application/json' },
    body: JSON.stringify({ Id: question.questionId, ShowSequence: question.showSequence, /* other fields */ })
  });
};
```

---

### Enhancements #607 & #608 — Products & Department

**⚠️ BLOCKED**: Both require API endpoints to be confirmed first.

**When endpoints are confirmed**:
- Products: Add `Popover` + checkbox list in group header section of `KnowledgeDetailView`
- Department: Add shadcn/ui `Select` dropdown in group header section
- Both: Fetch on component mount when group changes, save on blur/explicit save button

---

## Types to Update

In `src/types/index.ts`:

```ts
// Add showSequence to KnowledgeQuestionModel
export type KnowledgeQuestionModel = {
  questionId: string;
  question: string;
  hint: string;
  answer: string | null;
  showSequence: number;  // ADD THIS
};

// Add products and department to KnowledgeGroupQuestionModel
export type KnowledgeGroupQuestionModel = {
  groupId: string;
  name: string;
  description: string;
  showSequence: number;
  questions: KnowledgeQuestionModel[];
  products?: KBProduct[];      // ADD (for #607)
  departmentId?: string;       // ADD (for #608)
  departmentName?: string;     // ADD (for #608)
};

// New types
export type KBProduct = { id: string; name: string };
export type KBDepartment = { id: string; name: string };
```

---

## Test Scenarios

| Ticket | Scenario | Pass Criteria |
|--------|----------|---------------|
| #347 | Type 10 chars rapidly, pause | Exactly 1 network POST after pause |
| #347 | Type, then immediately blur | 1 network POST immediately on blur |
| #350 | Delete heading #1, then #2 | Both deleted, no page refresh needed |
| #676 | Click delete group, confirm | Group gone, success toast shown |
| #2508 | Click group A, then group B | B highlights, B's questions shown |
| #2508 | Click group, scroll sidebar | Selected group stays highlighted |
| #194 | Add question with empty text | Submit button disabled / validation shown |
| #194 | Add valid question | Appears in list, can type answer immediately |
| #333 | Move question 2 up | Q2 and Q1 swap, persists on refresh |
| #333 | Try move-up on first question | Up button disabled |
| #607 | Select 2 products, save | Both shown on re-open (when unblocked) |
| #608 | Select department, save | Department shown on re-open (when unblocked) |
