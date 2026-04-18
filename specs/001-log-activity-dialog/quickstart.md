# Quickstart: Log Activity Dialog — Remove DM Tab & Notes Fields

**Date**: 2026-04-18

## Prerequisites

- Node.js + npm installed
- Project cloned and dependencies installed (`npm install`)
- On branch `001-log-activity-dialog`

## Implementation Steps

### Step 1: LogActivityDialog.tsx — Comment out DM tab

1. Change `grid-cols-5` → `grid-cols-4` on the `<TabsList>` element
2. Comment out the DM `<TabsTrigger>` block (lines 221-224)
3. Comment out the DM `<TabsContent>` block (lines 243-245)
4. Comment out the DM state: `const [dmData, setDmData] = ...` (line 80)
5. Comment out `setDmData(initialSimpleData())` in `resetAllForms` (line 87)
6. Comment out the `case 'DM':` block in `buildPayload()` (lines 143-151)
7. Comment out the DM part of subject validation in `handleSubmit()` (update condition to only check MESSAGE)
8. Add DM tab memory fallback: if `lastSelectedTab === 'DM'`, reset to `'CALL'`

### Step 2: CallTabForm.tsx — Comment out Notes

1. Comment out `import { RichTextEditor } from '@/components/common/RichTextEditor'`
2. Comment out the Notes `<div>` block (lines 93-101)

### Step 3: EmailTabForm.tsx — Comment out Email Body

1. Comment out `import { RichTextEditor } from '@/components/common/RichTextEditor'`
2. Comment out the Email Body `<div>` block (lines 67-75)

### Step 4: MeetingTabForm.tsx — Comment out Notes

1. Comment out `import { RichTextEditor } from '@/components/common/RichTextEditor'`
2. Comment out the Notes `<div>` block (lines 76-84)

### Step 5: SimpleTabForm.tsx — Comment out Body/Notes

1. Comment out `import { RichTextEditor } from '@/components/common/RichTextEditor'`
2. Comment out the Body/Notes `<div>` block (lines 54-63)

### Step 6: LogActivityDialog.tsx — Comment out notes in payload

1. In `buildPayload()` CALL case, comment out the `callNotes` line (line 116)
2. In `buildPayload()` EMAIL case, comment out the `emailBody` line (line 124)
3. In `buildPayload()` MEETING case, comment out the `meetingNotes` line (line 139)
4. In `buildPayload()` MESSAGE case, comment out the `body` line (line 158)

## Verification

1. Run `npm run dev` and open a contact detail page
2. Click the "+" button on the timeline to open the Log Activity dialog
3. Verify **4 tabs** appear: Call, Email, Meeting, Message (no DM)
4. Verify **no Notes/rich text editor** appears in any tab
5. Submit an activity in each tab — verify success toast and timeline refresh
6. Run `npx tsc --noEmit` — verify no new type errors
7. Run `npm run build` — verify clean build

## Comment Format

Use this consistent format for all commented-out code:

```tsx
{/* TEMPORARILY DISABLED: DM tab - will be re-enabled in future iteration
<TabsTrigger value="DM" ...>
  ...
</TabsTrigger>
*/}
```

```typescript
// TEMPORARILY DISABLED: Notes field - will be re-enabled in future iteration
// import { RichTextEditor } from '@/components/common/RichTextEditor';
```
