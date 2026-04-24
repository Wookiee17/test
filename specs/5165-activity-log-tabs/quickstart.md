# Quickstart: Activity Log Tabbed UI

**Feature**: `5165-activity-log-tabs` | **Date**: 2026-04-16

## Prerequisites

- Node.js + npm installed
- Project dependencies installed (`npm install`)
- Dev server runnable (`npm run dev`)

## Implementation Order

### Phase 1: API Layer Extension

**File**: `src/api/activityApi.ts`

1. Add `'MEETING'` to `ACTIVITY_TYPES` array
2. Define new types: `CallOutcome`, `CallDirection`, `MeetingOutcome`, `FollowUpTask`
3. Extend `LogActivityRequest` with optional fields: `callOutcome`, `callDirection`, `meetingOutcome`, `meetingStartTime`, `followUpTask`

**Verify**: TypeScript compiles (`npx tsc --noEmit`)

### Phase 2: Tab Form Components

Create 4 new components in `src/components/contact/cards/`:

1. **`CallTabForm.tsx`** — Subject, Call Outcome (Select), Call Direction (Select), DateTime, RichTextEditor
2. **`EmailTabForm.tsx`** — Subject, DateTime, RichTextEditor
3. **`MeetingTabForm.tsx`** — Subject, Meeting Outcome (Select), DateTime, RichTextEditor, Follow-Up Task checkbox, Associated Records
4. **`SimpleTabForm.tsx`** — Subject, DateTime, RichTextEditor (reused for DM + Message tabs)

Each component receives form state via props and calls `onChange` handlers to update parent state.

**Verify**: Components render without errors in isolation

### Phase 3: Dialog Redesign

**File**: `src/components/contact/cards/LogActivityDialog.tsx`

1. Replace single-form layout with shadcn/ui `Tabs` wrapper
2. Add 5 `TabsTrigger` elements: Call, Email, Meeting, DM, Message
3. Add 5 `TabsContent` elements with `forceMount` (preserve form state)
4. Manage per-tab form state in parent via `useState`
5. Add tab memory via `useRef` or module-level variable
6. Update submit handler to include type-specific fields based on active tab
7. Keep existing success/error toast pattern

**Verify**: Dialog opens, tabs switch, forms render correctly

### Phase 4: Integration

**File**: `src/components/contact/cards/ContactTimelineFeed.tsx`

1. Verify `LogActivityDialog` props unchanged (or update if needed)
2. Test end-to-end: open dialog → fill form → submit → timeline refreshes

**Verify**: Full round-trip works, `npm run build` passes

## Key Patterns to Follow

### shadcn/ui Select (for dropdowns)

```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

<Select value={value} onValueChange={setValue}>
  <SelectTrigger>
    <SelectValue placeholder="Select call outcome" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="CONNECTED">Connected</SelectItem>
    <SelectItem value="BUSY">Busy</SelectItem>
    {/* ... */}
  </SelectContent>
</Select>
```

### Tabs with forceMount (preserve form state)

```tsx
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

<Tabs value={activeTab} onValueChange={setActiveTab}>
  <TabsList>
    <TabsTrigger value="CALL">Call</TabsTrigger>
    <TabsTrigger value="EMAIL">Email</TabsTrigger>
    {/* ... */}
  </TabsList>
  <TabsContent value="CALL" forceMount className={activeTab !== "CALL" ? "hidden" : ""}>
    <CallTabForm ... />
  </TabsContent>
  {/* ... */}
</Tabs>
```

### RichTextEditor (for body)

```tsx
import RichTextEditor from "@/components/common/RichTextEditor";

<RichTextEditor
  value={body}
  onChange={setBody}
  placeholder="Start typing to log a call..."
  disabled={isSubmitting}
/>
```

### DateTime picker (native)

```tsx
<input
  type="datetime-local"
  value={dateTimeValue}
  onChange={(e) => setDateTimeValue(e.target.value)}
  className="border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
/>
```

## Test Scenarios

| Scenario                          | Expected Result                                    |
|-----------------------------------|----------------------------------------------------|
| Open dialog, default tab is Call  | Call tab active with all fields visible             |
| Switch to Email tab               | Email form shown, Call form data preserved          |
| Submit call with outcome+direction| Activity logged with metadata, timeline refreshes  |
| Submit email with body only       | Activity logged as EMAIL type                      |
| Submit meeting with follow-up     | Activity + follow-up task created                  |
| Submit with empty subject         | Validation error shown, no API call                |
| API failure on submit             | Error toast, form data preserved                   |
| Close and reopen dialog           | Last selected tab remembered                       |
| Submit DM/Message                 | Activity logged with correct type                  |
