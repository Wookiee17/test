# Research: Release Notes — "What's New" System

**Branch**: `001-release-notes-crud` | **Date**: 2026-04-01

---

## Decision 1: Header Panel Implementation

**Decision**: Use shadcn/ui `Popover` + `PopoverContent` (from `src/components/ui/popover.tsx`) for the "What's New" panel triggered by the ⓘ icon.

**Rationale**: The project already ships `@radix-ui/react-popover` via shadcn/ui with built-in portal rendering, click-outside dismissal, Escape key handling, and accessible focus management — all required by FR-006. The AppHeader profile menu uses a manual `createPortal` + `useRef` approach which is more verbose and doesn't handle Escape natively. Popover gives us all of that for free.

**Alternatives considered**:
- `createPortal` custom panel (used by profile menu) — rejected because Radix Popover handles close-on-outside-click and Escape natively, reducing implementation complexity.
- `Sheet` (slide-in drawer) — rejected because wireframe shows an anchored panel, not a full-side drawer.

---

## Decision 2: Infinite Scroll Strategy

**Decision**: Use `IntersectionObserver` with a sentinel `div` at the bottom of the list, matching the pattern in `ContactListSimple.tsx` (lines 519–579).

**Rationale**: The project has an established, well-tested pattern using `IntersectionObserver` with `rootMargin: "100px"` to pre-load before the user hits the bottom. This matches SC-002 (seamless scroll, no blank gaps). No new library needed.

**Pattern**:
```typescript
const observerRef = useRef<IntersectionObserver | null>(null);
const loadingRef = useRef<HTMLDivElement | null>(null);

useEffect(() => {
  observerRef.current = new IntersectionObserver(
    ([entry]) => { if (entry.isIntersecting && hasMore && !isLoading) loadMore(); },
    { threshold: 0.1, rootMargin: "100px" }
  );
  if (loadingRef.current) observerRef.current.observe(loadingRef.current);
  return () => observerRef.current?.disconnect();
}, [hasMore, isLoading]);
```

---

## Decision 3: Admin CRUD Page Layout

**Decision**: Single-page table layout with `Dialog` modals for create/edit (not the 3-panel list+detail pattern from RolesPageView).

**Rationale**: Release notes are simple flat records with few fields (title, body, version). The 3-panel pattern (RolesPageView) is appropriate for complex entities with many sub-fields. A single table + dialog approach (like TeamsPage pattern) is simpler and matches the wireframe intent.

**Alternatives considered**:
- RolesPageView 3-panel pattern — rejected for over-engineering a simple flat list.

---

## Decision 4: Route for Admin Page

**Decision**: Route `/release-notes` (no `/admin/` prefix), matching existing admin patterns like `/roles`, `/teams`, `/users`.

**Rationale**: No existing admin prefix exists in this project. All admin pages use flat feature-based routes. Sidebar navigation is API-driven so only admins will see the link.

---

## Decision 5: Body Editor in Admin Form

**Decision**: Use the existing `RichTextEditor` component (`src/components/common/RichTextEditor.tsx`).

**Rationale**: Already confirmed via clarification. It is a textarea with auto-resize. Props: `{ value, onChange, placeholder?, className?, disabled? }`. No new dependency needed.

**Note**: Despite the name, `RichTextEditor` is an auto-expanding textarea — it does NOT have a markdown preview toggle. The body will be stored as raw markdown and rendered via `ReactMarkdown` in the viewer panel.

---

## Decision 6: Markdown Rendering in Viewer

**Decision**: Use `ReactMarkdown` + `remark-gfm` (already in project).

**Rationale**: Found in `EarningsCallCard.tsx`:
```typescript
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
// Rendered inside .markdown-content div (styled by src/styles/markdown.css)
```

---

## Decision 7: Toast Notifications

**Decision**: Use `toast()` from `@/hooks/use-toast` (or `@/components/ui/use-toast`).

**Rationale**: Both re-export the same API. Pattern from `RolesPageView.tsx`:
```typescript
toast({ title: "Release note created", description: "Successfully saved." });
toast({ title: "Error", description: errorMessage, variant: "destructive" });
```

---

## Decision 8: AppVersionId Field

**Decision**: Auto-populate from `appVersion.version` in `src/version.ts`, display as read-only label, with a manual override text input below it.

**Rationale**: `version.ts` exports `appVersion.version` (e.g., `"1.3.12-production"`). This is a display string, not a UUID. The `appVersionId` UUID must come from the API backend. The form will pre-fill the version string as a hint and allow the admin to paste the correct UUID.

**Note**: The backend `appVersionId` is a UUID that the admin must obtain from the backend team. The form auto-populates the current `appVersion.version` string as a helper label only.

---

## Decision 9: Data Fetching Pattern

**Decision**: TanStack Query (`useQuery` / manual `useEffect`+`useState`) for the viewer panel; direct `fetch` calls with loading state for admin CRUD.

**Rationale**: The viewer panel benefits from TanStack Query caching (panel re-opens quickly). CRUD operations follow the existing `RolesPageView` pattern of direct fetch with local loading/error state.

---

## Summary: No NEEDS CLARIFICATION Items Remaining

All unknowns resolved. Ready for Phase 1 design.
