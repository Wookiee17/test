# Implementation Plan: Wrong Profile Card

**Branch**: `5160-wrong-profile-card` | **Date**: 2026-03-17 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/5160-wrong-profile-card/spec.md`

## Summary

Add a "Wrong profile?" card as the last card in the Personal Intelligence section of the contact page. The card opens a popover where users can edit and submit a corrected LinkedIn URL. The API call sends old and new LinkedIn URLs with contact/person IDs to endpoint `E4F7A1B2`. Save button is disabled until a valid, different LinkedIn URL is entered. Success/error feedback via toast notifications.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React, shadcn/ui (Popover, Button, Input), Tailwind CSS, use-toast hook
**Storage**: N/A (API-driven, localStorage for `contactLinkedinOverride` pattern)
**Testing**: Manual + Playwright (end-of-phase)
**Target Platform**: Web (browser)
**Project Type**: Web application (SPA)
**Performance Goals**: API response feedback within 3 seconds
**Constraints**: Must follow existing card patterns in `src/components/contact/cards/`
**Scale/Scope**: Single card component + integration into ContactTabularView

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is an unfilled template — no gates to enforce. **PASS**.

## Project Structure

### Documentation (this feature)

```text
specs/5160-wrong-profile-card/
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
├── components/
│   ├── contact/
│   │   ├── cards/
│   │   │   └── WrongProfileCard.tsx       # New card component
│   │   └── ContactTabularView.tsx         # Modified: add card to Personal Intelligence
│   └── ui/
│       ├── popover.tsx                    # Existing: Radix Popover wrapper
│       ├── button.tsx                     # Existing: shadcn Button
│       └── input.tsx                      # Existing: shadcn Input
├── hooks/
│   └── use-toast.ts                       # Existing: toast notification hook
├── lib/
│   └── utils.ts                           # Existing: API base URLs, cn() utility
├── config/
│   └── env.ts                             # Existing: environment config
└── types/
    └── index.ts                           # Existing: ContactData type (has linkedin_url, id)
```

**Structure Decision**: Single new file `WrongProfileCard.tsx` in the existing `src/components/contact/cards/` directory, following the established card component pattern. Integration point is `getPersonalIntelligenceCards()` in `ContactTabularView.tsx`.

## Complexity Tracking

No constitution violations — no entries needed.
