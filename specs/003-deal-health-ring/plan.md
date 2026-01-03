# Implementation Plan: Deal Health Ring

**Branch**: `003-deal-health-ring` | **Date**: 2026-01-03 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/003-deal-health-ring/spec.md`

## Summary

Add a new Deal Health card to the deal details view that displays an activity-ring style health visualization with hover details sourced from local mock JSON. Clicking the card opens (or focuses) a new “Deal Health” tab within the existing deal tab system, showing mock-driven cards (Guided Actions, Deal Score, Deal Insights, Deal Score Factors).

## Technical Context

**Language/Version**: TypeScript (React)  
**Primary Dependencies**: React, react-router-dom, TailwindCSS, lucide-react, Radix UI components (tooltips/popovers), Fluent UI (Teams design system components)  
**Storage**: Local JSON mock data (no backend dependency for MVP)  
**Testing**: Not requested for this feature (manual verification via UI)  
**Target Platform**: Web (Vite dev server)  
**Project Type**: Single web application (Vite + React)  
**Performance Goals**: Deal Health card should render and become interactive quickly; animation should be smooth (no noticeable jank)  
**Constraints**: Use existing theme tokens/classes (avoid hard-coded colors); support dark/light themes where applicable  
**Scale/Scope**: Feature limited to Deals UI (deal view card + deal sub-tab)

## Constitution Check

- [x] **Modular Authentication**: Not impacted (no auth changes)
- [x] **Responsive and Accessible UI**: Use existing Teams styling and accessible tooltip patterns
- [x] **Maintainable API Integration**: No API changes; mock data only
- [x] **Separation of Concerns**: Keep Deal Health mock/data parsing separate from UI components
- [x] **Scalable Architecture**: Component-based with clear props; no global side effects
- [x] **Teams 3‑Pane Information Architecture**: Integrates into existing Deals list + detail view/tab system
- [x] **Theming Governance (Dark/Light)**: Use theme tokens/classes; avoid custom hex values
- [x] **Analytics & Reporting Governance**: Visualization uses semantic colors and accessible labels
- [x] **Security Requirements**: No new sensitive data
- [x] **Development Standards**: TypeScript-first, minimal surface area, consistent patterns

## Project Structure

### Documentation (this feature)

```text
specs/003-deal-health-ring/
├── spec.md
├── plan.md
├── checklists/
│   └── requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── deal/
│   │   ├── DealView.tsx
│   │   └── DealTabWrapper.tsx
│   ├── tabs/
│   │   ├── TabManager.tsx
│   │   ├── TabContent.tsx
│   │   └── TabsContainer.tsx
│   └── cards/
│       └── (new Deal Health cards/components here)
├── types/
│   └── (add Deal Health mock/types if needed)
└── (new local mock JSON under src/ for import)
```

**Structure Decision**: Implement Deal Health as self-contained components under `src/components/` and load mock data from a local JSON file under `src/` so it can be imported and typed.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| N/A | N/A | N/A |
