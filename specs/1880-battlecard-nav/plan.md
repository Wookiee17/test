## Implementation Plan: Manage Battle Card Navigation Consistency

**Branch**: `1880-battlecard-nav` | **Date**: 2026-02-19 | **Spec**: `specs/1880-battlecard-nav/spec.md`
**Input**: Feature specification describing URL/state alignment for Manage Battle Cards.

## Summary

The Manage Battle Cards workspace must keep users inside `/managebattlecards` while they browse templates or cards. Clicking sidebar entries or individual templates should never redirect to the read-only `/battlecards` module. The browser URL should remain under the manage namespace and capture the selected template ID so that refresh/share workflows preserve context. Work also includes hiding the unused ellipsis control in the Templates header for a cleaner UI.

Implementation focuses on React Router route definitions, sidebar navigation logic, and the battle card template panels inside `Dashboard`. No backend changes are required—only routing, state management, and minor UI refinements in the existing React + Vite front-end.

## Technical Context

**Language/Version**: TypeScript 5.x with React 18 and Vite.  
**Primary Dependencies**: `react-router-dom@6`, Zustand/React state hooks, Lucide-react icon set, Tailwind/Teams-themed utility classes.  
**Storage**: Remote REST APIs accessed via existing `chatApi` / `downloadApi` utilities. No schema updates required.  
**Testing**: Vitest + React Testing Library (where tests exist); manual regression in browser for routing.  
**Target Platform**: Web SPA served via Netlify/build pipeline.  
**Project Type**: Single web frontend project under `src/`.  
**Performance Goals**: Maintain current load time (<2s for dashboard) and ensure navigation updates occur instantly (<50ms).  
**Constraints**: Must not regress other sidebar routes; Manage view should hydrate selection via existing data fetches before highlighting a card.  
**Scale/Scope**: Limited to battle card templates/cards modules plus sidebar/router glue code.

## Constitution Check

The project constitution file is currently a placeholder with no enforced principles. No gates are defined, so this feature proceeds under standard repository conventions (code linting, accessibility, UX parity with Microsoft Teams styling).

## Project Structure

### Documentation (this feature)

```text
specs/1880-battlecard-nav/
├── plan.md          # This document
├── research.md      # Decisions + unknowns resolution
├── data-model.md    # Entities touched by Manage Battle Cards
├── quickstart.md    # Manual verification script
└── tasks.md         # Dependency-ordered execution list
```

### Source Code (repository root)

```text
src/
├── App.tsx                          # Router definitions (BrowserRouter, Routes)
├── pages/Dashboard.tsx              # Menu selection + data fetching
├── components/Sidebar.tsx           # Sidebar menu rendering + navigation
├── components/battleCardTemplate/
│   ├── BattleCardTemplateList.tsx   # Template list + header buttons
│   └── BattleCardTemplateView.tsx   # Detail panel/ChatHeader usage
├── components/battlecards/*         # Manage/read-only battle card UIs
└── lib/utils.ts, api/*              # Fetch helpers already in use

tests/
└── components/ (existing test scaffolding for regression opportunities)
```

**Structure Decision**: Treat the repo as a single-page React application. All feature work stays within `src/` alongside Dashboard modules. No new packages or backend folders are added. Documentation artifacts live under `specs/1880-battlecard-nav/` per Spec Kit conventions.

## Complexity Tracking

No additional complexity beyond updating existing components. No new architectural patterns introduced; routing follows existing shorthand paths (e.g., `/battlecards`).
