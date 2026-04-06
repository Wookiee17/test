# Research: Knowledge Base Upload/Submit Feedback

**Date**: 2026-04-04

## Decision 1: Toast System

- **Decision**: Use existing `toast()` from `@/components/ui/use-toast`
- **Rationale**: Already used in 10+ components across the codebase (ActionView, AskVivi, FilesSidebar, auth flows, etc.). Import pattern is `import { toast } from "@/components/ui/use-toast"`. No new dependency needed.
- **Alternatives considered**: New third-party toast library (rejected — unnecessary duplication), custom inline notification (rejected — inconsistent UX)

## Decision 2: "Processing your data..." Persistence Strategy

- **Decision**: Set the loading toast with no auto-dismiss (`duration: Infinity` or equivalent), then explicitly dismiss it and show the success toast when the `await fetch(...)` resolves.
- **Rationale**: The shadcn/ui `toast()` returns a `{ dismiss }` function that can be called to programmatically remove the toast. This cleanly handles the "persists until complete" requirement.
- **Alternatives considered**: Replace toast in-place via `update()` — valid but `dismiss + new toast` is simpler and produces cleaner UX with a distinct transition.

## Decision 3: Scroll Fix

- **Decision**: Remove the `scrollIntoView` `useEffect` (lines 151-158 in KnowledgeDetailView.tsx) entirely. The scroll was triggered when `group` prop changed — this fired after upload/submit caused a re-render with a new selected group.
- **Rationale**: The `scrollIntoView` effect fires whenever `group` changes. Upload/submit triggers `refreshAnswers()`, which can cause a re-render that re-fires this effect. Removing it eliminates the scroll without breaking any other behavior (the group is still visually rendered; users just aren't forcibly scrolled to it).
- **Alternatives considered**: Track an "uploading" flag to suppress scroll during upload — more complex and fragile. Full removal is simpler and the scroll-to-group behavior was causing the reported bug.

## Decision 4: Error Toast Message

- **Decision**: Show `"Upload failed. Please try again."` for file upload errors and `"Failed to save URL. Please try again."` for URL submit errors.
- **Rationale**: Matches the existing error messaging style in the codebase — short, actionable, no technical jargon.
- **Alternatives considered**: Showing raw error messages — rejected due to poor UX and potential exposure of internal error details.
