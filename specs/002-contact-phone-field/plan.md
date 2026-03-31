# Implementation Plan: Contact Phone Field

**Branch**: `002-contact-phone-field` | **Date**: 2026-03-31 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/002-contact-phone-field/spec.md`

**Note**: This plan guides implementation of two user stories: P1 (display phone in Contact Information card) and P2 (enable phone editing in forms).

## Summary

Add phone number display and editing capability to the Contact feature. P1 displays existing phone data from the API in the Contact Information card alongside email. P2 enables users to add/modify phone numbers in Add Contact and Edit Contact forms using React Hook Form + Zod validation. No API changes required; phone field already exists in backend schema. Styling follows existing shadcn/ui patterns with Tailwind CSS.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React Hook Form, Zod, shadcn/ui, Tailwind CSS 3, Lucide React (icons)
**Storage**: N/A (API integration only)
**Testing**: Playwright E2E, manual browser testing
**Target Platform**: Web browser (desktop/mobile via responsive design)
**Project Type**: Web application (React SPA)
**Performance Goals**: Form submission <1 second; phone display renders in <200ms
**Constraints**: No new API endpoints; phone field already exists in Contact schema
**Scale/Scope**: Single contact feature; impacts Contact detail, Add Contact, Edit Contact forms

## Constitution Check

*GATE: No constitution-defined project constraints found (template only). Proceeding with standard SalesLife v2.1 guidelines.*

✅ **Architecture**: Follows React + TypeScript + shadcn/ui patterns established in CLAUDE.md
✅ **Technology**: Uses React Hook Form + Zod (already in stack)
✅ **Testing**: Includes Playwright E2E test scenarios per quickstart
✅ **Security**: No auth/sensitive data; standard input validation via Zod
✅ **Code Quality**: Follows existing component patterns; no new CSS files required

## Project Structure

### Documentation (this feature)

```text
specs/002-contact-phone-field/
├── spec.md              # Feature specification (requirements, user stories)
├── plan.md              # This file (implementation strategy)
├── data-model.md        # Entity definitions (Phase 1)
├── quickstart.md        # Test scenarios and manual testing guide (Phase 1)
├── research.md          # Design decisions (Phase 0 - if needed)
├── contracts/           # UI component contracts (Phase 1)
├── checklists/
│   └── requirements.md  # Quality validation checklist
└── tasks.md             # Dependency-ordered implementation tasks (Phase 2)
```

### Source Code (repository root)

**Web Application - React frontend structure**

```text
src/
├── components/
│   ├── ui/              # shadcn/ui primitives (button, input, card, etc.)
│   └── contact/         # Contact feature components
│       ├── ContactInfoCard.tsx           # Displays contact info including phone (MODIFY)
│       ├── ContactForm.tsx               # Add/Edit contact form (MODIFY)
│       ├── cards/                        # Card sub-components
│       │   └── ContactDetailsCard.tsx    # Where phone info is displayed
│       └── hooks/                        # Custom hooks for contact logic
├── types/               # TypeScript types (index.ts - may add Phone type)
├── lib/                 # Core utilities (validation, formatting)
├── utils/               # Feature utilities
└── pages/               # Page components that use ContactInfoCard

tests/
├── e2e/                 # Playwright E2E tests (specs/002-contact-phone-field/quickstart.md)
└── [existing structure maintained]
```

**Structure Decision**: Web application (React SPA). Phone field implementation requires:
- **Modify**: `src/components/contact/ContactInfoCard.tsx` (display phone in P1)
- **Modify**: `src/components/contact/ContactForm.tsx` (add phone field to forms in P2)
- **Modify**: Form validation schema in contact form hooks
- **Modify**: Type definitions if Contact type doesn't include phone field
- **Add**: Zod phone validation schema
- **Add**: E2E tests in tests/e2e/ for phone display and editing

## Implementation Phases

### Phase 0: Research (Optional - if needed)
Research phone formatting libraries and validation patterns. Since the spec assumes flexible phone formats without strict reformatting, this may be minimal.

**Deliverable**: `research.md` (if created, documents phone format approach and validation strategy)

### Phase 1: Design & Data Modeling

**1a. Entity Modeling** → `data-model.md`
- Contact entity: phone field (string, nullable, max 20 chars)
- Validation rules: accepts common formats, no strict reformatting
- No state transitions; simple string field

**1b. UI Component Contracts** → `contracts/`
- ContactInfoCard: Add phone display with icon
- ContactForm: Add phone input field with validation

**1c. Test Scenarios** → `quickstart.md`
- Manual testing guide for phone display and editing
- E2E test examples for Playwright

**1d. Agent Context Update** → `.specify/scripts/bash/update-agent-context.sh claude`
- No new technologies; existing stack (React Hook Form, Zod, shadcn/ui)

**Deliverables**: data-model.md, contracts/, quickstart.md

### Phase 2: Task Generation

Generate dependency-ordered tasks via `/speckit.tasks` based on Phase 1 artifacts.

**Deliverable**: tasks.md with implementation steps for P1 (display) and P2 (editing)

---

## Complexity Tracking

> **No Constitution violations detected.** Proceeding with standard SalesLife patterns.
