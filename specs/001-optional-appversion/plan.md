# Implementation Plan: Optional appVersion Query Parameter

**Branch**: `001-optional-appversion` | **Date**: 2026-04-10 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-optional-appversion/spec.md`

---

## Summary

Add `appVersion` (sourced from `src/version.ts`) as a query parameter to 27 frontend API calls across Contact, Company, Email Template, Prompt, LinkedIn DM, Success Story, and Soundbite domains. The parameter is passed on every call (all environments). A shared utility helper `getAppVersionParam()` is added to `src/lib/utils.ts` to keep call sites DRY. No backend changes required — the server already accepts the parameter as optional.

---

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: Native `fetch`, `src/version.ts` (existing), `src/lib/utils.ts` (existing)
**Storage**: N/A
**Testing**: Manual smoke test via browser DevTools Network tab; visual URL verification
**Target Platform**: Web browser (Vite 5 dev server + production build)
**Project Type**: React SPA (frontend only)
**Performance Goals**: No impact — single string interpolation per API call
**Constraints**: Must not break any existing API call; no new dependencies
**Scale/Scope**: 27 call sites across ~12 source files

---

## Constitution Check

Constitution file contains placeholder template only — no active gates defined. No violations to evaluate.

---

## Project Structure

### Documentation (this feature)

```text
specs/001-optional-appversion/
├── plan.md              # This file
├── research.md          # Phase 0 output ✅
├── data-model.md        # Phase 1 output ✅
├── quickstart.md        # Phase 1 output ✅
├── checklists/
│   └── requirements.md  # Quality checklist ✅
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (affected files)

```text
src/
├── lib/
│   └── utils.ts                          ← Add getAppVersionParam() helper + appVersion import
├── api/
│   └── promptsApi.ts                     ← Add appVersion to: createPrompt, deletePrompt
│                                            + locate & update: updatePrompt, clonePrompt,
│                                              setPromptLive, setPromptOrgWide,
│                                              createPromptVersion, setLivePromptVersion,
│                                              deletePromptVersion, createPromptType
├── pages/
│   └── Dashboard.tsx                     ← Add appVersion to: Create Contact (29E47320)
├── components/
│   ├── askVivi/
│   │   └── AskViviSimple.tsx             ← Add appVersion to: 8D1FD405
│   ├── company/
│   │   ├── CompanyTabularView.tsx        ← Add appVersion to: 8D1FD405
│   │   └── orgChartComponents/
│   │       └── OrgChart.tsx             ← Add appVersion to: 8D1FD405
│   ├── cards/
│   │   └── OrgChartCard.tsx             ← Add appVersion to: 8D1FD405
│   ├── contact/
│   │   └── cards/
│   │       └── ContactWorkCard.tsx      ← Add appVersion to: 1A2B3C4D
│   ├── deal/
│   │   └── DealView.tsx                 ← Add appVersion to: 8D1FD405
│   ├── meetings/
│   │   ├── SuccessStoriesCard.tsx       ← Add appVersion to: DDD97359
│   │   └── SoundBitesCard.tsx           ← Add appVersion to: 87DA9B36
│   └── [email template components]      ← Add appVersion to: ET1A2B3C, ET4D5E6F,
│                                            ETV2B3C4, ET5E6F7G, DET4D5E6, DET5E6F7
└── [contact/company files to locate]    ← Add appVersion to: 1DD34893, 374EAE39,
                                            43523E35, D084B87D, B16D1E38, 0B743D99
```

**Structure Decision**: Single React SPA. All changes are in `src/`. No new files except the utility function addition to the existing `utils.ts`.

---

## Phase Roadmap

### Phase 1 — Utility Helper (foundation, blocks all other phases)

**Goal**: Add `getAppVersionParam()` to `src/lib/utils.ts`.

**Changes**:
1. Add `import appVersion from "@/version"` at the top of `src/lib/utils.ts`
2. Export `getAppVersionParam()` function that returns `appVersion=${encodeURIComponent(appVersion.version)}`

**Why first**: Every other phase depends on this helper being available.

---

### Phase 2 — Prompts API (centralized file, high impact)

**Goal**: Add `appVersion` to all Prompt-domain API calls in `src/api/promptsApi.ts`.

**Endpoints to update** (confirmed in file):
- `createPrompt` → `/F6G7H8I9?${getAppVersionParam()}`
- `deletePrompt` → `/J0K1L2M3?id=${id}&${getAppVersionParam()}`

**Endpoints to locate and add** (grep for IDs in promptsApi.ts or related files):
- Update Prompt: I9J0K1L2
- Clone Prompt: K1L2M3N4
- Set Prompt Live: PLIVE1A2
- Set Prompt Org-Wide: PORG1A2
- Create Prompt Version: L2M3N4O5
- Set Live Prompt Version: O5P6Q7R8
- Delete Prompt Version: P6Q7R8S9
- Create Prompt Type: EE619E3E

**Note**: Some of these IDs may not yet be implemented in `promptsApi.ts`. Where missing, add the endpoint constant and function following the existing pattern in that file.

---

### Phase 3 — Contact & Company Endpoints

**Goal**: Add `appVersion` to Contact and Company API calls.

**Confirmed call sites**:
- `src/pages/Dashboard.tsx:2464` — 29E47320 (Create Contact)
- `src/components/askVivi/AskViviSimple.tsx:296` — 8D1FD405
- `src/components/company/CompanyTabularView.tsx:824` — 8D1FD405
- `src/components/company/orgChartComponents/OrgChart.tsx:1166` — 8D1FD405
- `src/components/cards/OrgChartCard.tsx:337` — 8D1FD405
- `src/components/deal/DealView.tsx:350` — 8D1FD405
- `src/components/contact/cards/ContactWorkCard.tsx:60` — 1A2B3C4D

**To locate** (grep for endpoint ID):
- 1DD34893 (Update Contact)
- 374EAE39 (Delete Contact)
- 43523E35 (Create Company)
- D084B87D (Update Company)
- B16D1E38 (Delete Company)
- 0B743D99 (Send LinkedIn DM)

---

### Phase 4 — Email Templates

**Goal**: Add `appVersion` to Email Template API calls.

**Endpoint IDs** (constants already in `src/lib/utils.ts` API_ENDPOINTS):
- ET1A2B3C (Create Email Template)
- ET4D5E6F (Update Email Template)
- ETV2B3C4 (Set Version Live)
- ET5E6F7G (Delete Email Template)
- DET4D5E6 (Update Default Email Template)
- DET5E6F7 (Delete Default Email Template)

**Action**: Search for each endpoint ID to find which component files use them, then add `getAppVersionParam()`.

---

### Phase 5 — Success Story & Soundbite

**Goal**: Add `appVersion` to remaining confirmed call sites.

**Files**:
- `src/components/meetings/SuccessStoriesCard.tsx:321` — DDD97359
- `src/components/meetings/SoundBitesCard.tsx:153` — 87DA9B36

---

## Implementation Notes

- **URL construction**: Use `?${getAppVersionParam()}` when no other query params exist; use `&${getAppVersionParam()}` when appending to existing params.
- **Import**: `import { getAppVersionParam } from "@/lib/utils"` at each call site.
- **No new files**: All changes go into existing files.
- **No backend changes**: Server already accepts `appVersion` as optional.
- **Verification**: Check browser DevTools Network tab — URL should contain `?appVersion=1.3.14-development` (or the appropriate environment suffix).
