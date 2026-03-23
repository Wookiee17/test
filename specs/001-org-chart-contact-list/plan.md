# Implementation Plan: Org Chart Contact List

**Branch**: `001-org-chart-contact-list` | **Date**: 2026-03-18 | **Spec**: [spec.md](./spec.md)

---

## Summary

Add a collapsible contact list panel overlaid at the bottom-left of the org chart canvas (above the existing keyboard hints card). Contacts are fetched from `GET ${GoLang_Company_Url}/B2E74F1A?domain={domain}` and are draggable onto the chart. On drop, an inline confirmation card appears; on confirm, the existing `addPerson()` API flow is called to add the contact as a new org chart node.

---

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React, Tailwind CSS, shadcn/ui (toast), Lucide icons, HTML5 DnD API (native — no new library)
**Storage**: None (fetched data is component-local state; no IndexedDB caching for this feature)
**Testing**: Manual / Playwright E2E
**Target Platform**: Web browser, desktop-first (min 1024px)
**Performance Goals**: Contact list visible within 2s; collapse/expand < 300ms
**Constraints**: No new DnD library; no new Context providers; no axios; use `authToken` header pattern
**Scale/Scope**: Single company at a time; up to ~200 contacts expected

---

## Constitution Check

Constitution file is a blank template — no project-specific gates defined. Proceeding without gate violations.

**Applicable project rules (from CLAUDE.md)**:
- [x] Use native `fetch` with `authToken` header — no axios
- [x] No new Context providers (hook-local state only)
- [x] Use `GoLang_Company_Url` from `@/lib/utils` — no hardcoded URLs
- [x] Use `cn()` from `@/lib/utils` for conditional classes
- [x] Co-locate new hooks inside `orgChartComponents/hooks/`
- [x] Use shadcn/ui `toast` for notifications
- [x] No new DnD library (HTML5 native API)

---

## Project Structure

### Documentation (this feature)

```text
specs/001-org-chart-contact-list/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
├── quickstart.md        ← Phase 1 output
├── contracts/
│   └── api-contracts.md ← Phase 1 output
└── tasks.md             ← Phase 2 output (/speckit.tasks)
```

### Source Code (new files)

```text
src/components/company/orgChartComponents/
├── ContactListPanel.tsx       ← NEW: panel UI component
├── DropConfirmCard.tsx        ← NEW: inline drop confirmation card
└── hooks/
    └── useCompanyContacts.ts  ← NEW: fetch hook for /B2E74F1A
```

### Source Code (modified files)

```text
src/components/company/orgChartComponents/
├── VisualOrgChart.tsx   ← Add panel + confirm card overlays, DnD drop handlers
└── OrgChart.tsx         ← Pass existingPersonEmails/ExternalIds to VisualOrgChart
```

---

## Phase 1: Contact List Panel (P1 — foundational)

**Goal**: Display the contact list panel in the org chart. No drag-and-drop yet.

### Tasks

1. **Create `useCompanyContacts` hook**
   - File: `src/components/company/orgChartComponents/hooks/useCompanyContacts.ts`
   - Fetches `GET ${API_BASE_URL}/B2E74F1A?domain=${cleanedDomain}` (`API_BASE_URL` from `@/lib/utils`)
   - Returns `{ contacts, isLoading, error, refetch }`
   - `cleanedDomain`: strip `http://`, `https://`, `www.`, trailing slashes (reuse existing `cleanDomain` pattern from `useOrgChart.ts`)
   - Skip fetch if `domain` is empty/null
   - Auth: `authToken` header from `localStorage.getItem('authToken')`

2. **Create `ContactListPanel` component**
   - File: `src/components/company/orgChartComponents/ContactListPanel.tsx`
   - Props: `{ domain: string; existingPersonEmails: Set<string>; existingPersonExternalIds: Set<string>; onContactClick?: (contact: ContactResponse) => void }`
   - Uses `useCompanyContacts(domain)` internally
   - Panel UI:
     - Header: "Contacts ({count})" + collapse/expand toggle button
     - Loading state: skeleton rows (3 rows)
     - Error state: error message + retry button
     - Empty state: "No contacts found"
     - Contact rows: `name`, `email` (title not in API response — display `email` as subtext)
     - Contacts already in org chart: visually dimmed with a small "In chart" badge
     - Each row: `draggable="true"` with `onDragStart` setting `dataTransfer` JSON
   - Collapsed state: show header only (save height for chart)
   - Styling: `bg-card border border-border rounded-lg shadow-sm`, scrollable list `max-h-48 overflow-y-auto`

3. **Integrate `ContactListPanel` into `VisualOrgChart`**
   - File: `src/components/company/orgChartComponents/VisualOrgChart.tsx`
   - Add `domain` prop to `VisualOrgChartProps` (it already receives it indirectly — confirm or add)
   - Compute `existingPersonEmails` and `existingPersonExternalIds` sets from `data` prop
   - Render `ContactListPanel` as absolute overlay **above** the hint card:
     ```tsx
     {/* Contact List Panel — above hints card */}
     <div className="absolute bottom-[hint-height] left-4 z-30 w-60">
       <ContactListPanel ... />
     </div>
     ```
   - The hint card stays untouched at `absolute bottom-4 left-4 z-30`

---

## Phase 2: Drag-and-Drop + Inline Confirmation (P2)

**Goal**: Allow contacts to be dragged from the panel and dropped onto the org chart, with inline confirmation.

### Tasks

4. **Create `DropConfirmCard` component**
   - File: `src/components/company/orgChartComponents/DropConfirmCard.tsx`
   - Props: `{ contact: ContactResponse; targetNode: OrgChartPosition; position: {x: number; y: number}; onConfirm: () => void; onCancel: () => void; isAdding: boolean }`
   - Renders as `fixed` position card at `{x, y}` screen coordinates
   - Shows: "Add [contact.name] to org chart?" + target node name
   - Confirm button (calls `onConfirm`, disabled while `isAdding`)
   - Cancel button (calls `onCancel`)
   - Loading spinner when `isAdding`

5. **Wire DnD drop handlers in `VisualOrgChart`**
   - Add `DropConfirmState` to component state
   - On the canvas container div:
     - `onDragOver={(e) => e.preventDefault()}` — required for drop to fire
     - `onDrop` handler:
       1. Parse `contact` from `e.dataTransfer.getData('application/json')`
       2. Determine `targetNode` from drop coordinates (iterate `nodePositions` map to find node under cursor)
       3. If no valid target node → ignore drop
       4. Check duplicate: if `contact.email` matches any `existingPersonEmails` → toast "Already in org chart" → return
       5. Otherwise: `setDropConfirm({ isVisible: true, contact, targetNode, dropX, dropY })`
   - Render `DropConfirmCard` conditionally when `dropConfirm.isVisible`
   - On confirm: call `addPerson({ fullName: contact.name, title: '', email: contact.email, linkedInUrl: contact.linkedin, managerId: targetNode.id }, domain)`, then clear confirm state
   - On cancel: clear confirm state

---

## Phase 3: Polish & Edge Cases

6. **"Already in chart" visual state in ContactListPanel**
   - After any `addPerson()` success, the panel should reflect the updated `existingPersonEmails` set
   - Since `VisualOrgChart` receives updated `data` from `useOrgChart`, recompute `existingPersonEmails` from `data` on each render — no extra state needed

7. **Narrow screen handling**
   - Panel collapses to header-only by default when viewport width < 1024px
   - Detect via `window.innerWidth` check on mount or use CSS media query via Tailwind

8. **DnD cursor feedback**
   - Set `cursor: grabbing` on drag start via inline style on dragged element
   - Reset on `dragend`

---

## Complexity Tracking

No constitution violations. No new architecture patterns introduced. All changes are additive within the existing `orgChartComponents` feature folder.
