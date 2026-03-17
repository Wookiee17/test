# Implementation Plan: Contact Enrichment Loading Banner

**Branch**: `001-contact-enrichment-banner` | **Date**: 2026-03-17 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-contact-enrichment-banner/spec.md`

## Summary

Add a loading banner to the contact view that displays "Setting up the contact..." when the enrichment status API returns `is_enriched: true` and contact data APIs are still loading. The banner replicates the exact visual pattern from the company page's "Setting up the company..." banner. Implementation involves: (1) calling a new enrichment status API endpoint from Dashboard.tsx, (2) passing the enrichment state to ContactTabularView, (3) rendering the banner between ContactHeader and tab navigation with a 3-second "long loading" secondary message.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React (useState, useEffect, useRef, useMemo), Tailwind CSS 3
**Storage**: N/A (no persistence needed — banner is ephemeral UI state)
**Testing**: Manual testing (project has no automated frontend tests)
**Target Platform**: Web browser (React SPA)
**Project Type**: Web application (frontend SPA)
**Performance Goals**: Banner visible within 1 second of contact selection; disappear within 500ms of APIs completing
**Constraints**: Must match company banner styling exactly; fail-silent on API errors
**Scale/Scope**: Single feature touching 2 files (Dashboard.tsx, ContactTabularView.tsx)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is a template with no active constraints. No gates to enforce. **PASS.**

## Project Structure

### Documentation (this feature)

```text
specs/001-contact-enrichment-banner/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
src/
├── pages/
│   └── Dashboard.tsx                          # Add enrichment status API call + pass state down
├── components/
│   └── contact/
│       └── ContactTabularView.tsx             # Add banner JSX between header and tabs
└── types/
    └── index.ts                               # Add EnrichmentStatusResponse type (if needed)
```

**Structure Decision**: This feature modifies 2 existing files in the current React SPA structure. No new files or directories needed. The banner is rendered inline in ContactTabularView.tsx, following the same pattern as CompanyTabularView.tsx.

## Complexity Tracking

No constitution violations. No complexity justification needed.
