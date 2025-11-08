# Implementation Plan: Reports Page

**Branch**: `001-reports-page` | **Date**: 2025-11-07 | **Spec**: ./spec.md
**Input**: Feature specification from `specs/001-reports-page/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Build a theme-matched Reports page at `/reports`, navigable from the sidebar within the existing Teams-style 3‑pane layout. Render only cards enabled by `/2EAE28A9`; do not fetch data for hidden cards. For visible cards, call reporting APIs with `range/from/to` (UTC), support daily/weekly/monthly/custom ranges, and implement accessible charts/tables per Analytics & Reporting Governance. Total DMs shows KPI for selected range plus a compact trend via an additional no-range call.

## Technical Context

**Language/Version**: TypeScript (strict)  
**Primary Dependencies**: React, react-router, TailwindCSS (design tokens), Recharts  
**Storage**: N/A (client-side only; uses existing localStorage for authToken)  
**Testing**: Jest/RTL (unit), Playwright/Cypress (integration)  
**Target Platform**: Web (Vite React app)  
**Project Type**: web  
**Performance Goals**: Visible cards load <2s p95; UI responsive at 60fps  
**Constraints**: UTC date computations; AA contrast; card gating; no API calls for hidden cards  
**Scale/Scope**: 7 report datasets; 4 range modes; accessible charts

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [ ] **Modular Authentication**: Confirm authentication mechanisms (email/password, Google OAuth, SAML) are designed as reusable components with consistent state management
- [ ] **Responsive and Accessible UI**: Verify UI follows Microsoft Teams design system, is responsive across devices, and meets WCAG 2.1 accessibility standards
- [ ] **Maintainable API Integration**: Ensure API calls use consistent patterns with error handling, loading states, caching, and documentation
- [ ] **Separation of Concerns**: Validate that core modules (Dashboard, Contacts, Accounts, Deals, Meetings) have clear interfaces and uniform data handling
- [ ] **Scalable Architecture**: Confirm performance optimizations, consistent error handling, and support for horizontal scaling
- [ ] **Teams 3‑Pane Information Architecture**: Verify a persistent three‑pane layout (nav, list, details) with deep links and keyboard navigation, aligned to Teams patterns for Contacts, Companies, Meetings, Deals, Playbooks, Battlecards
- [ ] **Theming Governance (Dark/Light)**: Confirm only approved theme tokens are used (no hard‑coded hex), color contrast meets WCAG AA in both themes, and components respond to theme changes without layout shifts
- [ ] **Analytics & Reporting Governance**: Validate charts/tables follow data‑viz best practices, use theme tokens and semantic colors, label axes/units/timezones, and provide accessible summaries and keyboard navigation
- [ ] **Security Requirements**: Verify secure token storage, HTTPS usage, data encryption, and security audits
- [ ] **Development Standards**: Ensure TypeScript usage, comprehensive testing, code reviews, and documentation maintenance

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```text
# [REMOVE IF UNUSED] Option 1: Single project (DEFAULT)
src/
├── models/
├── services/
├── cli/
└── lib/

tests/
├── contract/
├── integration/
└── unit/

# [REMOVE IF UNUSED] Option 2: Web application (when "frontend" + "backend" detected)
backend/
├── src/
│   ├── models/
│   ├── services/
│   └── api/
└── tests/

frontend/
├── src/
│   ├── components/
│   ├── pages/
│   └── services/
└── tests/

# [REMOVE IF UNUSED] Option 3: Mobile + API (when "iOS/Android" detected)
api/
└── [same as backend above]

ios/ or android/
└── [platform-specific structure: feature modules, UI flows, platform tests]
```

**Structure Decision**: [Document the selected structure and reference the real
directories captured above]

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
