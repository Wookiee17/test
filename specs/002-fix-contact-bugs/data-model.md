# Data Model: Contact Page Bug Fixes

**Branch**: `002-fix-contact-bugs` | **Date**: 2026-04-15

> No new data entities are introduced. This feature is a pure frontend bug fix — existing types, state, and API contracts are unchanged. This document maps the relevant existing entities to the bugs being fixed.

---

## Relevant Entities

### Contact (existing — `src/types/index.ts`)

| Field | Type | Relevance |
|-------|------|-----------|
| `email` | `string` | Bug 3 — must be present on first load from homepage |
| `linkedin` | `string` | Bug 1 — empty value triggers the missing-LinkedIn toast |
| `linkedin_url` | `string` | Bug 1 — alternate LinkedIn field name checked in resolution chain |
| `linkedinUrl` | `string` | Bug 1 — third alternate LinkedIn field name |
| `id` | `string` | Bug 1 — used to check `localStorage` for `contactLinkedinOverride:{id}` |

**LinkedIn URL resolution chain** (existing logic, `Dashboard.tsx:3715`):
```
linkedinUrl = contact.linkedin || contact.linkedin_url || contact.linkedinUrl || localStorage.getItem(`contactLinkedinOverride:${id}`) || ""
```
Toast fires when this resolves to `""` (empty string after trim).

---

### ContactData (existing — `src/types/index.ts`, enrichment response from `74683A13`)

| Field | Type | Relevance |
|-------|------|-----------|
| `email` | `string` | Bug 2 — primary email rendered in ContactInfoCard |
| `email_ids` | `EmailIds[]` | Bug 2 — additional emails rendered in ContactInfoCard |
| `linkedin_url` | `string` | Bug 1/2 — presence determines whether enrichment card shows data |
| `display_name` | `string` | Bug 2 — rendered in card |
| `current_work` | `CurrentWork` | Bug 2 — company/role fields |

---

### EmailIds (existing — `src/types/index.ts`)

| Field | Type | Relevance |
|-------|------|-----------|
| `email_address` | `string` | Bug 2/3 — additional email addresses rendered |
| `is_personal` | `boolean` | Display label |
| `is_active` | `boolean` | Display label |

---

### Meeting (existing — `ADF2E767` response, `useContactTimelineData.ts`)

| Field | Type | Relevance |
|-------|------|-----------|
| `eventid` | `string` | Bug 1 trigger — if `meetings.length > 0`, timeline has data |
| `subject` | `string` | Displayed in timeline |
| `start` / `end` | `string` | Displayed in timeline |

**Timeline data gate for Bug 1 toast**: At least one meeting event returned by `ADF2E767`.

---

### PromptResult (existing — `CoreRunPromptPreviewResponse.data.results[]`, `promptsApi.ts`)

| Field | Type | Relevance |
|-------|------|-----------|
| `name` | `string` | Bug 4 — displayed as `{r.name} â€" {r.model}` (corrupted) |
| `model` | `string` | Bug 4 — same corrupted display |
| `output` | `string` | Bug 4 — LLM output text rendered via ReactMarkdown or `<pre>` |

**No type changes needed.** The corruption is in the JSX literal, not the type definition.

---

## State Transitions Relevant to Bugs

### Bug 3 — Email First-Load State Flow

**Current (broken)**:
```
Homepage click → navigate(contactId, { state: { email, linkedIn } })
  → Dashboard.tsx mounts
  → location.state read at line 1273
  → minimalContact built with email
  → fetchContactData(minimalContact) called (async)
  → ContactInfoCard renders with contactApiResponse (still null/empty)
  → email not shown ← BUG: contactApiResponse hasn't resolved yet
  → API responds → contactApiResponse updated → re-render → email shows
```

**After fix**:
```
Homepage click → navigate(contactId, { state: { email, linkedIn } })
  → Dashboard.tsx mounts
  → location.state read at line 1273
  → Seed display state with fallbackEmail immediately (sync)
  → ContactInfoCard renders with seeded email ← FIX: visible on first render
  → fetchContactData(minimalContact) called (async)
  → API responds → contactApiResponse updated → re-render (email still present)
```

### Bug 1 — Toast Trigger State Flow

**After fix**:
```
Contact detail mounts
  → ADF2E767 called (timeline data)
  → 74683A13 called (enrichment) with linkedinUrl=""
  → Enrichment API resolves (any response)
  → Check: linkedinUrl === "" AND timeline has events
  → Show toast: "No LinkedIn URL found" / "Unable to enrich this contact"
```
