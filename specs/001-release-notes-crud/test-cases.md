# Test Cases — Release Notes (001-release-notes-crud)

**Feature:** Release Notes CRUD + What's New Panel
**Base URL:** `https://saleslifedevelop.azurewebsites.net`
**Branch:** `001-release-notes-crud`
**Date:** 2026-04-01

---

## Test Environment Setup

- Auth token must be present in `localStorage` under key `authToken`
- Navigate to `/release-notes` to reach the admin page
- Info (ⓘ) icon is in the top header (AppHeader)

---

## 1. What's New Panel (Info Icon)

### TC-WN-001 — Info icon visible for all users
| | |
|---|---|
| **Precondition** | User is logged in (any role) |
| **Steps** | 1. Look at the top header |
| **Expected** | ⓘ icon is visible regardless of whether "Release Notes" is in sidebar |
| **Status** | ☐ |

### TC-WN-002 — Panel opens on click
| | |
|---|---|
| **Precondition** | User is logged in |
| **Steps** | 1. Click the ⓘ icon in the header |
| **Expected** | "What's new" popover opens anchored to the icon, right-aligned |
| **Status** | ☐ |

### TC-WN-003 — Panel loads release notes
| | |
|---|---|
| **Precondition** | At least one release note exists in the system |
| **Steps** | 1. Click ⓘ icon |
| **Expected** | Release note cards appear with title, version (muted text, no color badge), and markdown-rendered body |
| **Status** | ☐ |

### TC-WN-004 — Version text has no color
| | |
|---|---|
| **Precondition** | Release note with a version exists |
| **Steps** | 1. Open What's New panel |
| **Expected** | Version appears as plain muted grey text — no blue badge, no colored background |
| **Status** | ☐ |

### TC-WN-005 — Infinite scroll loads more
| | |
|---|---|
| **Precondition** | More than `pageSize` (10) release notes exist |
| **Steps** | 1. Open panel 2. Scroll to bottom |
| **Expected** | Spinner appears, next page loads and appends to list |
| **Status** | ☐ |

### TC-WN-006 — "All caught up!" and CTA at bottom
| | |
|---|---|
| **Precondition** | All release notes are loaded (no more pages) |
| **Steps** | 1. Open panel 2. Scroll to the end |
| **Expected** | "All caught up!" text and "Talk to Success Team →" link appear side by side at the bottom |
| **Status** | ☐ |

### TC-WN-007 — "Talk to Success Team" link color
| | |
|---|---|
| **Steps** | 1. Open panel 2. Scroll to bottom |
| **Expected** | "Talk to Success Team →" link is `#444791` (indigo brand color) |
| **Status** | ☐ |

### TC-WN-008 — Panel dismisses on outside click
| | |
|---|---|
| **Steps** | 1. Open panel 2. Click anywhere outside the popover |
| **Expected** | Panel closes |
| **Status** | ☐ |

### TC-WN-009 — Panel reloads on reopen
| | |
|---|---|
| **Steps** | 1. Open panel 2. Close 3. Open again |
| **Expected** | Panel resets to page 1 and fetches fresh data |
| **Status** | ☐ |

### TC-WN-010 — Empty state when no notes
| | |
|---|---|
| **Precondition** | No release notes in the system |
| **Steps** | 1. Open panel |
| **Expected** | "No updates yet" message is shown |
| **Status** | ☐ |

### TC-WN-011 — Error state with retry
| | |
|---|---|
| **Precondition** | API is unreachable (simulate by blocking network) |
| **Steps** | 1. Open panel |
| **Expected** | "Failed to load updates. Please try again." message and "Retry" link appear |
| **Status** | ☐ |

### TC-WN-012 — Retry works after error
| | |
|---|---|
| **Steps** | 1. Trigger error state 2. Restore network 3. Click "Retry" |
| **Expected** | Notes load successfully |
| **Status** | ☐ |

---

## 2. Release Notes Admin Page — Access & Layout

### TC-ADMIN-001 — Sidebar navigation
| | |
|---|---|
| **Precondition** | "Release Notes" item is in user's sidebar menu |
| **Steps** | 1. Click "Release Notes" in sidebar |
| **Expected** | Navigates to `/release-notes`, two-panel layout is visible |
| **Status** | ☐ |

### TC-ADMIN-002 — Access restriction
| | |
|---|---|
| **Precondition** | "Release Notes" is NOT in user's sidebar menu |
| **Steps** | 1. Navigate directly to `/release-notes` |
| **Expected** | "Access Restricted" page shown (lock icon + "You don't have permission...") |
| **Status** | ☐ |

### TC-ADMIN-003 — Two-panel layout
| | |
|---|---|
| **Steps** | 1. Navigate to `/release-notes` |
| **Expected** | Left panel (w-80, fixed width) with list; right panel fills remaining space |
| **Status** | ☐ |

### TC-ADMIN-004 — Empty state in right panel on load
| | |
|---|---|
| **Precondition** | No `noteId` in URL |
| **Steps** | 1. Open `/release-notes` without URL params |
| **Expected** | Right panel shows Newspaper icon + "No release note selected" + "Select one from the list or click + to create a new one." |
| **Status** | ☐ |

### TC-ADMIN-005 — URL persistence on note select
| | |
|---|---|
| **Steps** | 1. Click a note in the list |
| **Expected** | URL updates to `/release-notes?noteId={id}` without page reload |
| **Status** | ☐ |

### TC-ADMIN-006 — URL restore on refresh
| | |
|---|---|
| **Steps** | 1. Select a note 2. Copy URL with `?noteId=...` 3. Refresh browser |
| **Expected** | Same note is selected and detail shown in right panel after reload |
| **Status** | ☐ |

---

## 3. Release Notes List (Left Panel)

### TC-LIST-001 — Notes load on page open
| | |
|---|---|
| **Precondition** | At least one release note exists |
| **Steps** | 1. Navigate to `/release-notes` |
| **Expected** | List of notes appears with title and version/date below each |
| **Status** | ☐ |

### TC-LIST-002 — Skeleton loader during fetch
| | |
|---|---|
| **Steps** | 1. Open page on slow network |
| **Expected** | 5 skeleton rows shown while loading |
| **Status** | ☐ |

### TC-LIST-003 — Empty state in list
| | |
|---|---|
| **Precondition** | No release notes exist |
| **Steps** | 1. Open page |
| **Expected** | "No release notes yet" message in list |
| **Status** | ☐ |

### TC-LIST-004 — Search filters list
| | |
|---|---|
| **Steps** | 1. Type in search box |
| **Expected** | List filters live by title or version match |
| **Status** | ☐ |

### TC-LIST-005 — Search no results
| | |
|---|---|
| **Steps** | 1. Search for text that matches nothing |
| **Expected** | "No results found" shown in list |
| **Status** | ☐ |

### TC-LIST-006 — Clear search button
| | |
|---|---|
| **Steps** | 1. Type in search box 2. Click X button |
| **Expected** | Search clears, full list restored |
| **Status** | ☐ |

### TC-LIST-007 — Selected item highlight
| | |
|---|---|
| **Steps** | 1. Click a note in list |
| **Expected** | Item gets `bg-teams-hover` background + `#444791` left accent bar |
| **Status** | ☐ |

### TC-LIST-008 — Edit/Delete buttons on hover
| | |
|---|---|
| **Steps** | 1. Hover over a list item |
| **Expected** | Pencil (edit) and Trash (delete) icon buttons appear |
| **Status** | ☐ |

### TC-LIST-009 — Edit/Delete always visible on selected
| | |
|---|---|
| **Steps** | 1. Select a note (click it) 2. Do not hover |
| **Expected** | Edit and delete buttons remain visible on the selected item |
| **Status** | ☐ |

### TC-LIST-010 — Version text no color
| | |
|---|---|
| **Steps** | 1. Open list with versioned notes |
| **Expected** | Version shown as plain muted grey text, no badge/pill/color |
| **Status** | ☐ |

---

## 4. Create Release Note

### TC-CREATE-001 — Open add form
| | |
|---|---|
| **Steps** | 1. Click [+] button in left panel header |
| **Expected** | Right panel shows "New Release Note" header with form (Title, Body, App Version) |
| **Status** | ☐ |

### TC-CREATE-002 — URL clears on add
| | |
|---|---|
| **Steps** | 1. Select a note (noteId in URL) 2. Click [+] |
| **Expected** | `noteId` is removed from URL |
| **Status** | ☐ |

### TC-CREATE-003 — Version dropdown populated
| | |
|---|---|
| **Steps** | 1. Click [+] 2. Open App Version dropdown |
| **Expected** | Dropdown lists versions from API (`GET /C3D8F9B1`), shows `(live)` suffix for live version |
| **Status** | ☐ |

### TC-CREATE-004 — Validation — all fields required
| | |
|---|---|
| **Steps** | 1. Click [+] 2. Click "Create" without filling any field |
| **Expected** | Inline errors: "Title is required", "Body is required", "Version is required" |
| **Status** | ☐ |

### TC-CREATE-005 — Validation — title only
| | |
|---|---|
| **Steps** | 1. Fill title only 2. Click Create |
| **Expected** | "Body is required" and "Version is required" errors shown |
| **Status** | ☐ |

### TC-CREATE-006 — Successful create
| | |
|---|---|
| **Steps** | 1. Fill title, body, select version 2. Click Create |
| **Expected** | Toast "Release note created", new note appears in list, right panel shows detail view of new note, URL updated with new `noteId` |
| **Status** | ☐ |

### TC-CREATE-007 — Button color
| | |
|---|---|
| **Steps** | 1. Open add form |
| **Expected** | "Create" button is `#444791` (indigo) with white text |
| **Status** | ☐ |

### TC-CREATE-008 — Cancel clears form
| | |
|---|---|
| **Steps** | 1. Click [+] 2. Fill some fields 3. Click Cancel |
| **Expected** | Right panel returns to empty state, form is cleared |
| **Status** | ☐ |

### TC-CREATE-009 — Save button shows "Saving…" during API call
| | |
|---|---|
| **Steps** | 1. Fill form 2. Click Create on slow network |
| **Expected** | Button text changes to "Saving…" and is disabled during request |
| **Status** | ☐ |

---

## 5. View Release Note Detail

### TC-VIEW-001 — Detail shows on note select
| | |
|---|---|
| **Steps** | 1. Click a note in list |
| **Expected** | Right panel shows note title in header, version and date at top of content, markdown-rendered body |
| **Status** | ☐ |

### TC-VIEW-002 — Markdown renders correctly
| | |
|---|---|
| **Precondition** | Note body contains markdown (headings, lists, bold, code) |
| **Steps** | 1. Select the note |
| **Expected** | Body renders formatted markdown, not raw text |
| **Status** | ☐ |

### TC-VIEW-003 — "Talk to Success Team →" link
| | |
|---|---|
| **Steps** | 1. Select any note |
| **Expected** | "Talk to Success Team →" link appears at bottom of detail, color `#444791`, opens Calendly in new tab |
| **Status** | ☐ |

### TC-VIEW-004 — No edit button in header
| | |
|---|---|
| **Steps** | 1. Select a note, look at the right panel header |
| **Expected** | No pencil/edit button in the top-right corner of the detail header |
| **Status** | ☐ |

### TC-VIEW-005 — Header title truncates long titles
| | |
|---|---|
| **Precondition** | Note with very long title |
| **Steps** | 1. Select the note |
| **Expected** | Title truncates with ellipsis in header, full title shown in `title` attribute on hover |
| **Status** | ☐ |

---

## 6. Edit Release Note

### TC-EDIT-001 — Open edit form from list item
| | |
|---|---|
| **Steps** | 1. Hover a list item 2. Click the Pencil icon |
| **Expected** | Right panel switches to "Edit Release Note" header with form pre-filled (title, body) |
| **Status** | ☐ |

### TC-EDIT-002 — Version is read-only in edit mode
| | |
|---|---|
| **Steps** | 1. Open edit form |
| **Expected** | App Version field shows version as plain text (no dropdown) — cannot be changed |
| **Status** | ☐ |

### TC-EDIT-003 — Validation on save
| | |
|---|---|
| **Steps** | 1. Open edit form 2. Clear title 3. Click Save |
| **Expected** | "Title is required" error shown, save blocked |
| **Status** | ☐ |

### TC-EDIT-004 — Successful update
| | |
|---|---|
| **Steps** | 1. Edit title/body 2. Click Save |
| **Expected** | Toast "Release note updated", list refreshes with new title, right panel shows updated detail view |
| **Status** | ☐ |

### TC-EDIT-005 — Cancel from edit returns to view
| | |
|---|---|
| **Steps** | 1. Open edit form for selected note 2. Click Cancel |
| **Expected** | Right panel returns to view mode for the same note (not empty state) |
| **Status** | ☐ |

### TC-EDIT-006 — Edit does not change noteId in URL
| | |
|---|---|
| **Steps** | 1. Select note (noteId in URL) 2. Click edit from list 3. Save |
| **Expected** | `noteId` remains the same in URL after save |
| **Status** | ☐ |

---

## 7. Delete Release Note

### TC-DELETE-001 — Delete button opens dialog
| | |
|---|---|
| **Steps** | 1. Hover a list item 2. Click Trash icon |
| **Expected** | Confirmation AlertDialog opens with note title and "Delete" / "Cancel" buttons |
| **Status** | ☐ |

### TC-DELETE-002 — Cancel keeps note
| | |
|---|---|
| **Steps** | 1. Open delete dialog 2. Click Cancel |
| **Expected** | Dialog closes, note remains in list |
| **Status** | ☐ |

### TC-DELETE-003 — Confirm deletes note
| | |
|---|---|
| **Steps** | 1. Open delete dialog 2. Click Delete |
| **Expected** | Note removed from list, toast or confirmation shown |
| **Status** | ☐ |

### TC-DELETE-004 — Deleting selected note clears right panel
| | |
|---|---|
| **Steps** | 1. Select a note 2. Delete it via trash icon |
| **Expected** | Right panel returns to empty state, `noteId` removed from URL |
| **Status** | ☐ |

### TC-DELETE-005 — Delete button color
| | |
|---|---|
| **Steps** | 1. Open delete dialog |
| **Expected** | Confirm "Delete" button is `#444791` with white text |
| **Status** | ☐ |

### TC-DELETE-006 — Delete stops propagation
| | |
|---|---|
| **Steps** | 1. Click Trash icon on a note that is NOT currently selected |
| **Expected** | Delete dialog opens but the note does NOT become selected in the list |
| **Status** | ☐ |

---

## 8. API Contract Tests

### TC-API-001 — List Release Notes
| | |
|---|---|
| **Endpoint** | `GET /E5B8F2C4?page=1&pageSize=200` |
| **Expected** | `200 OK`, body: `{ releaseNotes: [...] }`, each note has `id`, `title`, `body`, `appVersionId`, `version`, `createdDate`, `modifiedDate` |
| **Status** | ☐ |

### TC-API-002 — Get Release Note by ID
| | |
|---|---|
| **Endpoint** | `GET /F6C9A3D5/{id}` |
| **Expected** | `200 OK` with single note object |
| **Status** | ☐ |

### TC-API-003 — Create Release Note
| | |
|---|---|
| **Endpoint** | `POST /D4A7E1B3` |
| **Body** | `{ title, body, appVersionId }` |
| **Expected** | `200/201`, returns created note with `id` |
| **Status** | ☐ |

### TC-API-004 — Create without required fields
| | |
|---|---|
| **Endpoint** | `POST /D4A7E1B3` |
| **Body** | `{}` (empty) |
| **Expected** | `400` error with descriptive message |
| **Status** | ☐ |

### TC-API-005 — Update Release Note
| | |
|---|---|
| **Endpoint** | `PUT /A7D4B5E6/{id}` |
| **Body** | `{ title, body }` |
| **Expected** | `200 OK`, returns updated note |
| **Status** | ☐ |

### TC-API-006 — Delete Release Note
| | |
|---|---|
| **Endpoint** | `DELETE /B8E5C6F7/{id}` |
| **Expected** | `200 OK`, `{ message: "..." }` |
| **Status** | ☐ |

### TC-API-007 — List App Versions
| | |
|---|---|
| **Endpoint** | `GET /C3D8F9B1?page=1&pageSize=30` |
| **Expected** | `200 OK`, `{ versions: [...] }`, each with `id`, `version`, `isLive` |
| **Status** | ☐ |

### TC-API-008 — Unauthenticated request rejected
| | |
|---|---|
| **Steps** | Call any endpoint without `authToken` header |
| **Expected** | `401` or `403` response |
| **Status** | ☐ |

---

## 9. Edge Cases

### TC-EDGE-001 — Very long body renders without overflow
| | |
|---|---|
| **Steps** | Create note with 2000+ character body. Select it. |
| **Expected** | Right panel scrolls, no horizontal overflow |
| **Status** | ☐ |

### TC-EDGE-002 — Body with special markdown renders
| | |
|---|---|
| **Steps** | Create note with tables, code blocks, and checkboxes in body |
| **Expected** | All markdown elements render correctly using GFM |
| **Status** | ☐ |

### TC-EDGE-003 — Note without version
| | |
|---|---|
| **Steps** | View a note where `version` is null/empty |
| **Expected** | No version text shown — no empty space or placeholder |
| **Status** | ☐ |

### TC-EDGE-004 — Rapid note switching
| | |
|---|---|
| **Steps** | Click multiple notes quickly in succession |
| **Expected** | Last clicked note is shown, no stale data from previous clicks |
| **Status** | ☐ |

### TC-EDGE-005 — Search while note is selected
| | |
|---|---|
| **Steps** | 1. Select a note 2. Search in left panel |
| **Expected** | List filters, selected note remains selected in right panel even if hidden in filtered list |
| **Status** | ☐ |

---

## Test Results Summary

| Category | Total | Pass | Fail | Blocked |
|----------|-------|------|------|---------|
| What's New Panel | 12 | | | |
| Admin Layout & Access | 6 | | | |
| List (Left Panel) | 10 | | | |
| Create | 9 | | | |
| View Detail | 5 | | | |
| Edit | 6 | | | |
| Delete | 6 | | | |
| API Contract | 8 | | | |
| Edge Cases | 5 | | | |
| **Total** | **67** | | | |

---

*Generated: 2026-04-01 | Tester: ________________ | Sign-off: ________________*
