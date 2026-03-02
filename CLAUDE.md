# SalesLife v2.1 — Project Rules for Claude Code

## Session Startup Checklist

**At the start of every new session, run these checks before doing any work:**

1. `git status` — Report current branch, uncommitted changes, and untracked files
2. `git log --oneline -5` — Show last 5 commits so we know where we left off
3. `npx tsc --noEmit` — Type check the project; report any existing errors
4. `npm run build` — Verify the project builds cleanly; report any failures
5. **Summarize findings** — Tell the user: current branch, any dirty state, any build/type errors, and what was last worked on
6. **Ask before proceeding** — Do not start any new work until the user confirms the task

If any check fails, flag it immediately and ask the user how to proceed before doing anything else.

---

## Tech Stack

- **Framework:** React 18 + TypeScript 5 (strict: false)
- **Build:** Vite 5 with SWC plugin (`@vitejs/plugin-react-swc`)
- **Styling:** Tailwind CSS 3 + shadcn/ui (Radix primitives) + Emotion (MUI/Fluent UI)
- **Routing:** React Router v6 (flat routes with short prefixes: `/c/`, `/a/`, `/d/`, `/m/`)
- **State:** TanStack Query v5 for server state, React Context for local state (Tags, Soundbites, PostHog)
- **Data Persistence:** Custom IndexedDB wrapper (`src/utils/indexedDB.ts`) with TTL-based caching
- **Real-time:** Microsoft SignalR WebSockets (`src/services/webSocketService.ts`)
- **Forms:** React Hook Form + Zod validation
- **Charts:** Recharts
- **Analytics:** PostHog, Microsoft Clarity, Sentry
- **Auth:** localStorage-based tokens (`authToken` key), OAuth/SAML/OTP flows
- **API:** Native `fetch` (no axios) — auth via custom `authToken` header
- **Package Manager:** npm

## Project Structure

```
src/
├── api/             — API integration (chatApi, filesApi, promptsApi, downloadApi)
├── components/
│   ├── ui/          — shadcn/ui primitives (button, card, dialog, table, etc.)
│   ├── common/      — Shared components (Toast, AccessDenied, RichTextEditor)
│   ├── providers/   — Context providers (ClarityProvider, PostHogProvider)
│   └── [feature]/   — Domain components (contact/, company/, deal/, meetings/, roles/, etc.)
│       ├── cards/       — Card sub-components
│       ├── hooks/       — Co-located custom hooks
│       ├── skeletons/   — Loading skeletons
│       └── utils/       — Co-located utilities
├── config/          — Environment config (env.ts — single source of truth)
├── contexts/        — React Context providers (TagsContext, SoundbitesContext)
├── hooks/           — Global custom hooks (useWebSocket, useDownload, useVersionCheck)
├── lib/             — Core utilities (utils.ts with cn(), colors.ts, storage.ts)
├── pages/           — Route pages (Dashboard, Login, NotFound, auth/)
├── services/        — Business logic (api.ts, webSocketService.ts, downloadService.ts)
├── types/           — TypeScript types (index.ts is the main type file)
├── utils/           — Feature utilities (indexedDB, analytics, tracking, cardLoadingUtils)
├── styles/          — Global CSS (markdown.css, globals.css)
└── assets/          — Static assets
```

## Naming Conventions

- **Components:** PascalCase files (`ContactListSimple.tsx`, `RoleDetailView.tsx`)
- **Hooks:** `use` prefix, camelCase (`useWebSocket.ts`, `useDownload.ts`)
- **Utilities:** camelCase (`cardLoadingUtils.ts`, `markdownUtils.ts`)
- **Directories:** lowercase/kebab-case by domain (`contact/`, `company/`, `deal-health/`)
- **Types/Interfaces:** PascalCase (`Contact`, `Deal`, `DealCompanyModel`)
- **Context providers:** PascalCase with `Provider` suffix (`TagsProvider`, `SoundbitesProvider`)
- **Path alias:** `@/` maps to `src/` (configured in vite + tsconfig)

## Common Commands

```bash
npm run dev              # Start dev server (port 3000)
npm run dev:staging      # Dev server with staging env
npm run build            # Production build
npm run build:staging    # Staging build
npm run lint             # ESLint check
npx tsc --noEmit         # Type check (no output)
```

## Coding Patterns — Do's

- Use `cn()` from `@/lib/utils` for conditional classNames (clsx + tailwind-merge)
- Use `fetch` with `authToken` header for API calls — follow patterns in `src/api/`
- Use `trackEvent()` from `src/utils/tracking.ts` for analytics events
- Use `API_ENDPOINTS` from `src/lib/utils.ts` for endpoint IDs
- Use environment config from `src/config/env.ts` — never hardcode API URLs
- Co-locate hooks, utils, cards, and skeletons inside feature component folders
- Use shadcn/ui components from `src/components/ui/` — don't install duplicates
- Follow existing barrel export patterns where they exist (`index.ts` re-exports)
- Prefer composition: break large components into smaller sub-components with cards/

## Coding Patterns — Don'ts

- Don't use axios — this project uses native `fetch`
- Don't create new Context providers unless absolutely necessary — prefer TanStack Query
- Don't hardcode API base URLs — always use `config` from `src/config/env.ts`
- Don't store secrets or API keys in code — use `VITE_*` env vars only
- Don't add `strict: true` TypeScript flags — the project deliberately uses loose TS
- Don't mix UI libraries unnecessarily — prefer shadcn/ui, fallback to Radix, then MUI
- Don't create global CSS — use Tailwind utilities or Emotion styled components
- Don't bypass the `authToken` pattern — always include it in API request headers

## Security Guardrails

- **Never commit** `.env`, `.env.development`, `.env.staging`, `.env.production` files
- **Never expose** `VITE_POSTHOG_KEY`, `VITE_SENTRY_DSN`, or any API keys in code
- Auth tokens live in `localStorage` under key `authToken` — do not log or expose them
- All API calls must include the `authToken` header — no unauthenticated endpoints
- Sanitize user input before rendering (especially in RichTextEditor and markdown views)

## Commit Message Format

```
[author] short lowercase description
```

Examples: `[subir] roles fixes`, `[subir] crm chat enable disable`, `[subir] new ui and api`

PR merges follow: `Merged in {branch-name} (pull request #{number})`

---

## Development Workflow Rules

Follow these rules for every session in this project:

1. **Spec-Kit Adherence:** Follow all conventions at https://github.com/github/spec-kit.
2. **Git Initialization:** Initialize git at the very beginning of the project.
3. **Branching Strategy:**
   - Create a dedicated git branch for each phase defined in a spec.
   - After each spec creation, commit to the spec branch before starting implementation.
4. **Pre-Planning:** Always run `speckit.clarify` before beginning the planning phase.
5. **Testing & CI:**
   - Test with Playwright at the end of each phase.
   - Commit and push to the spec branch after successful tests.
   - Once all phases are complete, run a final Playwright test suite.
   - Upon success, merge/commit and push to the `main` branch.
6. **Code Quality:** Always follow strict coding guidelines and standards recommended by the specific language or framework being used.

## Team & Implementation Workflow

7. **Team Setup:** Create a team as defined in `/Users/pooran/Downloads/Com/L/sales-agent/requirements/team.md` and start implementing.
8. **Implementation Guide:** Follow `/Users/pooran/Downloads/Com/L/sales-agent/docs/04-implementation-guide.md` — start with the next phase.
9. **End-to-End QA Process:**
   - Create an end-to-end test suite with a QA Manager and QA Tester.
   - Execute the test suite after each phase.
   - All reported bugs must be fixed by the dev team and closed by the QA team before shutdown.
   - No phase is considered complete until all bugs are resolved and verified.

## Active Technologies
- TypeScript 5 (strict: false), React 18 + React Router v6, TanStack Query v5, shadcn/ui, Tailwind CSS 3 (1887-sidebar-access-control)
- N/A (client-side routing check; no database changes) (1887-sidebar-access-control)
- TypeScript 5 (strict: false), React 18 + React 18, shadcn/ui (Button, toast), Tailwind CSS 3, Lucide React (ArrowRight, Save, AlertTriangle, Pencil), native `fetch` (1890-handoff-config-tabs)
- N/A — all state is ephemeral UI state or API-backed (1890-handoff-config-tabs)

## Recent Changes
- 1887-sidebar-access-control: Added TypeScript 5 (strict: false), React 18 + React Router v6, TanStack Query v5, shadcn/ui, Tailwind CSS 3
