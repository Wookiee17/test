# Quickstart: Release Notes — "What's New" System

**Branch**: `001-release-notes-crud` | **Date**: 2026-04-01

---

## What We're Building

Two connected features:

1. **ⓘ Info Icon in AppHeader** → opens a "What's New" popover panel with infinite-scroll release note cards
2. **"Release Notes" Sidebar Item** → navigates to an admin CRUD page for managing release notes

---

## File Structure (New Files)

```
src/
├── api/
│   └── releaseNotesApi.ts              # API fetch functions (list, create, update, delete, getById)
├── components/
│   └── releaseNotes/
│       ├── WhatsNewPanel.tsx           # Popover panel with infinite scroll (US1)
│       ├── WhatsNewCard.tsx            # Single release note card (title, body, version, CTA)
│       ├── ReleaseNotesPage.tsx        # Admin CRUD page (US2)
│       ├── ReleaseNoteDialog.tsx       # Create/Edit dialog form
│       ├── ReleaseNoteDeleteDialog.tsx # Delete confirmation dialog
│       └── releaseNotes.constants.ts  # CALENDLY_URL, PAGE_SIZE
```

## Files Modified

```
src/
├── components/
│   ├── AppHeader.tsx                   # Add ⓘ icon button + WhatsNewPanel
│   └── Sidebar.tsx                     # Add "Release Notes" to iconMap + routeForMenu
├── types/index.ts                      # Add ReleaseNote, CreateReleaseNoteRequest, UpdateReleaseNoteRequest
└── App.tsx                             # Add /release-notes route
```

---

## Phase Roadmap

### Phase 1 — API Layer
- Create `src/api/releaseNotesApi.ts` with all 5 endpoint functions
- Add `ReleaseNote`, `CreateReleaseNoteRequest`, `UpdateReleaseNoteRequest` to `src/types/index.ts`
- Add `releaseNotes.constants.ts` with Calendly URL + page size

### Phase 2 — "What's New" Viewer (US1, P1)
- Create `WhatsNewCard.tsx` — card component (title, body via ReactMarkdown, version badge, Calendly CTA)
- Create `WhatsNewPanel.tsx` — Popover panel with infinite scroll using IntersectionObserver
- Modify `AppHeader.tsx` — add `Info` icon button before `HelpCircle`, wire up `WhatsNewPanel`

### Phase 3 — Admin CRUD Page (US2, P2)
- Create `ReleaseNoteDialog.tsx` — create/edit form (title input, RichTextEditor body, appVersionId input)
- Create `ReleaseNoteDeleteDialog.tsx` — confirmation dialog
- Create `ReleaseNotesPage.tsx` — table + "New Release Note" button + dialogs
- Modify `Sidebar.tsx` — add `"Release Notes": Newspaper` to `iconMap`, add `"release-notes": "/release-notes"` to `routeForMenu`
- Modify `App.tsx` — add `<Route path="/release-notes" element={<AuthWrapper><Dashboard initialMenu="release-notes" /></AuthWrapper>} />`

---

## Key Implementation Details

### 1. ⓘ Icon in AppHeader

Add before the `HelpCircle` button (around line 451 in `AppHeader.tsx`):

```tsx
import { Info } from 'lucide-react';
import { WhatsNewPanel } from '@/components/releaseNotes/WhatsNewPanel';

// In header buttons div:
<WhatsNewPanel />   {/* self-contained with its own trigger button */}
```

`WhatsNewPanel` is self-contained — it renders the `Info` icon trigger AND the `Popover` content internally.

---

### 2. WhatsNewPanel — Popover + Infinite Scroll

```tsx
// src/components/releaseNotes/WhatsNewPanel.tsx
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Info } from 'lucide-react';

// State: items[], page, isLoading, hasMore, error
// On open: reset to page=1, items=[], fetch page 1
// Sentinel div at bottom → IntersectionObserver → loadMore()

<Popover onOpenChange={(open) => { if (open) resetAndLoad(); }}>
  <PopoverTrigger asChild>
    <button className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-teams-hover teams-transition">
      <Info className="w-5 h-5 text-muted-foreground" />
    </button>
  </PopoverTrigger>
  <PopoverContent
    align="end"
    sideOffset={8}
    className="w-[380px] max-h-[520px] overflow-y-auto p-0"
  >
    <div className="p-4 border-b">
      <h3 className="font-semibold text-base">What's new</h3>
    </div>
    {/* Cards list */}
    {items.map(note => <WhatsNewCard key={note.id} note={note} />)}
    {/* Sentinel */}
    <div ref={loadingRef}>
      {isLoading && <Spinner />}
      {!hasMore && items.length > 0 && <p className="text-center text-xs text-muted-foreground py-2">All caught up!</p>}
    </div>
  </PopoverContent>
</Popover>
```

---

### 3. WhatsNewCard

```tsx
// src/components/releaseNotes/WhatsNewCard.tsx
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { RELEASE_NOTES_CALENDLY_URL } from './releaseNotes.constants';

// Each card:
<div className="p-4 border rounded-lg mb-3 mx-3">
  <div className="flex items-center justify-between mb-2">
    <h4 className="font-semibold text-sm">{note.title}</h4>
    <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">{note.version}</span>
  </div>
  <div className="text-sm text-muted-foreground markdown-content prose prose-sm max-w-none">
    <ReactMarkdown remarkPlugins={[remarkGfm]}>{note.body}</ReactMarkdown>
  </div>
  <a href={RELEASE_NOTES_CALENDLY_URL} target="_blank" rel="noopener noreferrer"
     className="mt-3 text-xs text-primary underline">
    Talk to Success Team
  </a>
</div>
```

---

### 4. Admin CRUD Table Pattern

```tsx
// ReleaseNotesPage.tsx — matches Teams/Roles page pattern
// Table with shadcn/ui Table component
// Columns: Title | Version | Created Date | Actions (Edit icon, Delete icon)
// "New Release Note" button top-right opens ReleaseNoteDialog in "create" mode
// Edit icon → opens ReleaseNoteDialog in "edit" mode with pre-filled data
// Delete icon → opens ReleaseNoteDeleteDialog
// After any mutation: refetch list, show toast
```

---

### 5. Sidebar Addition

```typescript
// In iconMap (src/components/Sidebar.tsx):
import { Newspaper } from 'lucide-react';
"Release Notes": Newspaper,

// In routeForMenu():
case "release-notes":
  return "/release-notes";
```

---

## Test Scenarios

### US1 — What's New Viewer

| # | Scenario | Expected |
|---|----------|----------|
| 1 | Click ⓘ icon | Popover panel opens, first page loads |
| 2 | Scroll to bottom with more pages | Next page appends, spinner shows during load |
| 3 | Scroll to bottom, last page | No spinner, "All caught up!" message |
| 4 | Click outside panel | Panel closes |
| 5 | Press Escape | Panel closes |
| 6 | Re-open panel | Resets to top, reloads from page 1 |
| 7 | API fails | Error message + retry button shown |
| 8 | No release notes exist | "No updates yet" empty state |

### US2 — Admin CRUD

| # | Scenario | Expected |
|---|----------|----------|
| 1 | Click "Release Notes" in sidebar | Navigates to `/release-notes` |
| 2 | Click "New Release Note" | Dialog opens with empty form |
| 3 | Submit with empty title | Inline error "Title is required" |
| 4 | Submit with empty body | Inline error "Body is required" |
| 5 | Submit valid form | Creates via API, list refreshes, success toast |
| 6 | Click edit icon | Dialog opens pre-filled |
| 7 | Save edit | Updates via API, list refreshes, success toast |
| 8 | Click delete icon | Confirmation dialog shown |
| 9 | Confirm delete | Deletes via API, row removed, success toast |
| 10 | Cancel delete | No action, list unchanged |
| 11 | API error on save | Destructive toast with error |

---

## Calendly URL

Before release, replace the placeholder in `releaseNotes.constants.ts`:
```typescript
export const RELEASE_NOTES_CALENDLY_URL = "https://calendly.com/..."; // TODO: replace with actual URL
```
