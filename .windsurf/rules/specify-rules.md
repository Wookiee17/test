# teamiverse-simulate-main Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-01-24

## Active Technologies
- TypeScript 5.x (React 18) + React, React Router, localStorage API (1881-fix-linkedin-url)
- localStorage (browser-side key-value persistence for LinkedIn URL overrides) (1881-fix-linkedin-url)
- TypeScript 5.5 / React 18.3 / Vite 5.4 + `@microsoft/signalr` (new), existing: React Router 6, Fluent UI v9, TanStack Query, IndexedDB cache layer (1882-signalr-contact-updates)
- IndexedDB (existing contact cache via `src/utils/indexedDB.ts`), localStorage (auth token, userId) (1882-signalr-contact-updates)

- TypeScript 5.x (Vite + React 18) + React, Lucide React (icons), TailwindCSS, shadcn/ui, react-spinners (001-playbook-answers-card)
- N/A (data from API; no local persistence needed for this card) (001-playbook-answers-card)

- TypeScript/React (NEEDS CLARIFICATION: exact React version) + Fluent UI v9.72.10, React, React Query (NEEDS CLARIFICATION: state management approach) (001-contact-card-skeleton)
- LocalStorage for card configuration, IndexedDB for API caching (001-contact-card-skeleton)

- TypeScript (React) + React 18, Vite, Radix UI (Accordion), shadcn/ui-style components (001-in-the-meeting-page-use-new-pasteventlist-field-from-cd2b5156-response-to-show-past-meetings-under-upcoming-meetings-add-accordions-for-upcoming-and-past-meetings-both-open-by-default)

## Project Structure

```text
backend/
frontend/
tests/
```

## Commands

npm test; npm run lint

## Code Style

TypeScript (React): Follow standard conventions

## Recent Changes
- 1882-signalr-contact-updates: Added TypeScript 5.5 / React 18.3 / Vite 5.4 + `@microsoft/signalr` (new), existing: React Router 6, Fluent UI v9, TanStack Query, IndexedDB cache layer
- 1881-fix-linkedin-url: Added TypeScript 5.x (React 18) + React, React Router, localStorage API

- 001-playbook-answers-card: Added TypeScript 5.x (Vite + React 18) + React, Lucide React (icons), TailwindCSS, shadcn/ui, react-spinners


<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
