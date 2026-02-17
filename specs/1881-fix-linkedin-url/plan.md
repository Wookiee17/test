# Implementation Plan: Fix Empty LinkedIn URL in Person Enrichment API

**Branch**: `1881-fix-linkedin-url` | **Date**: 2026-02-14 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/1881-fix-linkedin-url/spec.md`

## Summary

The LinkedIn URL from meeting attendee data and the contact edit form is not reaching the person enrichment API (`74683A13`) because the value is lost across multiple handoff points in the client-side data flow. The fix introduces a `localStorage`-based override mechanism (`contactLinkedinOverride:{contactId}`) that persists the LinkedIn URL at every entry point and serves as a reliable fallback in the enrichment function. Additionally, a typo in one of the `onRefreshContact` handlers and a missing parameter in a fallback path are corrected.

## Technical Context

**Language/Version**: TypeScript 5.x (React 18)  
**Primary Dependencies**: React, React Router, localStorage API  
**Storage**: localStorage (browser-side key-value persistence for LinkedIn URL overrides)  
**Testing**: Manual browser DevTools verification (network tab inspection of API query parameters)  
**Target Platform**: Web browser (Chrome, Edge)  
**Project Type**: Web application (single-page React app)  
**Performance Goals**: N/A (bug fix, no performance impact)  
**Constraints**: No new dependencies; changes must be backward-compatible  
**Scale/Scope**: 4 files modified, ~30 lines changed total

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is a placeholder template with no project-specific gates defined. No violations to check. **PASS**.

## Project Structure

### Documentation (this feature)

```text
specs/1881-fix-linkedin-url/
├── spec.md              # Feature specification
├── plan.md              # This file
├── research.md          # Phase 0 output (root cause analysis)
├── data-model.md        # Phase 1 output (data flow model)
├── quickstart.md        # Phase 1 output (verification guide)
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (task breakdown)
```

### Source Code (files modified)

```text
src/
├── components/
│   ├── contact/
│   │   └── ContactTabularView.tsx   # Form save → localStorage override + B32B822F attendee persist
│   ├── meetings/
│   │   └── MeetingDetail.tsx        # B32B822F response → persist attendee LinkedIn URLs
│   └── tabs/
│       └── TabManager.tsx           # Tab create/switch → resolve LinkedIn override
└── pages/
    └── Dashboard.tsx                # onRefreshContact handlers + fetchContactData → resolve override
```

**Structure Decision**: Existing React SPA structure. No new files or directories needed in source code. All changes are edits to existing files.

## Complexity Tracking

No constitution violations. No additional complexity introduced — the fix uses existing `localStorage` patterns already present in the codebase.
