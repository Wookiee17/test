# SalesLife v2.1 — Unified Session Rules

> **This is the single source of truth for every Claude Code session.** It merges project rules, team roles, and the Spec Kit workflow into one file. Follow it exactly.

---

## 1. Session Startup Checklist

**Run these checks at the start of every new session before doing any work:**

1. `git status` — Report current branch, uncommitted changes, and untracked files
2. `git log --oneline -5` — Show last 5 commits so we know where we left off
3. `npx tsc --noEmit` — Type check the project; report any existing errors
4. `npm run build` — Verify the project builds cleanly; report any failures
5. **Summarize findings** — Tell the user: current branch, dirty state, build/type errors, and what was last worked on
6. **Ask before proceeding** — Do not start any new work until the user confirms the task

If any check fails, flag it immediately and ask the user how to proceed before doing anything else.

---

## 2. Spec Kit Workflow (Mandatory for Every Feature)

Every feature follows this two-step flow: **Architect with Spec Kit, then Execute.**

### Step 1 — Architect with Spec Kit

Use Spec Kit's structured commands to build the project foundation **before writing any code.**

| Order | Command | Purpose |
|-------|---------|---------|
| 1 | `/specify` | Create or update `spec.md` from a natural-language feature description |
| 2 | `/clarify` | Ask up to 10 targeted clarification questions; encode answers back into the spec |
| 3 | `/plan` | Generate `plan.md` design artifacts from the spec |
| 4 | `/tasks` | Generate dependency-ordered `tasks.md` from the plan |
| 5 | `/analyze` | Cross-artifact consistency check across `spec.md`, `plan.md`, and `tasks.md` |
| 6 | `/checklist` | Generate a custom checklist for the feature |

**Rules:**
- Always run `/clarify` before `/plan` — no skipping.
- Commit `spec.md` to the feature branch before starting implementation.
- If `constitution.md` exists, all specs and plans must conform to it. Create or update it with `/constitution` when project-wide principles change.

### Step 2 — Execute Implementation

| Order | Command | Purpose |
|-------|---------|---------|
| 1 | `/implement` | Process and execute all tasks from `tasks.md` |
| 2 | `/taskstoissues` | (Optional) Convert tasks into GitHub issues |

**Execution rules:**
- Create a dedicated git branch for each phase defined in a spec.
- After each spec creation, commit to the spec branch before starting implementation.
- Follow the phase gate checklist (Section 6) before marking any phase complete.

---

## 3. Tech Stack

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

---

## 4. Project Structure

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

---

## 5. Coding Standards

### Naming Conventions

- **Components:** PascalCase files (`ContactListSimple.tsx`, `RoleDetailView.tsx`)
- **Hooks:** `use` prefix, camelCase (`useWebSocket.ts`, `useDownload.ts`)
- **Utilities:** camelCase (`cardLoadingUtils.ts`, `markdownUtils.ts`)
- **Directories:** lowercase/kebab-case by domain (`contact/`, `company/`, `deal-health/`)
- **Types/Interfaces:** PascalCase (`Contact`, `Deal`, `DealCompanyModel`)
- **Context providers:** PascalCase with `Provider` suffix (`TagsProvider`, `SoundbitesProvider`)
- **Path alias:** `@/` maps to `src/` (configured in vite + tsconfig)

### Do's

- Use `cn()` from `@/lib/utils` for conditional classNames (clsx + tailwind-merge)
- Use `fetch` with `authToken` header for API calls — follow patterns in `src/api/`
- Use `trackEvent()` from `src/utils/tracking.ts` for analytics events
- Use `API_ENDPOINTS` from `src/lib/utils.ts` for endpoint IDs
- Use environment config from `src/config/env.ts` — never hardcode API URLs
- Co-locate hooks, utils, cards, and skeletons inside feature component folders
- Use shadcn/ui components from `src/components/ui/` — don't install duplicates
- Follow existing barrel export patterns where they exist (`index.ts` re-exports)
- Prefer composition: break large components into smaller sub-components with cards/

### Don'ts

- Don't use axios — this project uses native `fetch`
- Don't create new Context providers unless absolutely necessary — prefer TanStack Query
- Don't hardcode API base URLs — always use `config` from `src/config/env.ts`
- Don't store secrets or API keys in code — use `VITE_*` env vars only
- Don't add `strict: true` TypeScript flags — the project deliberately uses loose TS
- Don't mix UI libraries unnecessarily — prefer shadcn/ui, fallback to Radix, then MUI
- Don't create global CSS — use Tailwind utilities or Emotion styled components
- Don't bypass the `authToken` pattern — always include it in API request headers

---

## 6. Team Roles & Phase Gate

### Team Roster

| Role | Focus |
|------|-------|
| DevOps | Docker setup (.NET + Python), Redis/pgvector provisioning, CDN for widget, CI/CD pipelines, monitoring/alerting |
| QA Manager | E2E test suite ownership, bug triage, phase sign-off authority, cross-team QA coordination, release gate decisions |
| QA Tester | E2E conversation testing, multi-language validation, cross-browser widget testing, regression execution, bug reproduction/verification |
| Security Engineer (VPAT/OWASP) | OWASP Top 10 audit every build, WCAG 2.1 AA certification (VPAT), pen testing, CSP/CORS/XSS/injection hardening, security sign-off before production |

### Workflow Responsibilities

**DevOps:** Docker Compose + production containers, Redis + pgvector infrastructure, CDN for widget JS/assets, CI/CD pipeline gates, monitoring + alerting + logs.

**QA Manager:** Define test coverage strategy, triage + track phase bugs, hold phase sign-off authority, coordinate QA across the team, make release gate decisions.

**QA Tester:** Execute E2E test scenarios per feature, validate multi-language + cross-browser, run regression suites after fixes, reproduce + document bugs, verify fixes + close issues.

**Security Engineer:** OWASP Top 10 audit per build, WCAG 2.1 AA / VPAT certification, pen test auth flows + API endpoints + data inputs, harden CSP/CORS/XSS/injection, provide security sign-off (blocks production without it).

### Phase Gate Checklist

Before any phase is considered complete:

1. [ ] All feature functionality implemented and passing developer tests
2. [ ] QA Tester has executed the full test suite for the phase
3. [ ] All bugs reported by QA Tester are fixed by the dev team
4. [ ] QA Tester has verified all fixes and closed the bugs
5. [ ] QA Manager has reviewed results and granted phase sign-off
6. [ ] Security Engineer has reviewed for OWASP/VPAT concerns (required before production)

---

## 7. Security Guardrails

- **Never commit** `.env`, `.env.development`, `.env.staging`, `.env.production` files
- **Never expose** `VITE_POSTHOG_KEY`, `VITE_SENTRY_DSN`, or any API keys in code
- Auth tokens live in `localStorage` under key `authToken` — do not log or expose them
- All API calls must include the `authToken` header — no unauthenticated endpoints
- Sanitize user input before rendering (especially in RichTextEditor and markdown views)

---

## 8. Git & Commit Conventions

### Common Commands

```bash
npm run dev              # Start dev server (port 3000)
npm run dev:staging      # Dev server with staging env
npm run build            # Production build
npm run build:staging    # Staging build
npm run lint             # ESLint check
npx tsc --noEmit         # Type check (no output)
```

### Commit Message Format

```
[author] short lowercase description
```

Examples: `[subir] roles fixes`, `[subir] crm chat enable disable`, `[subir] new ui and api`

PR merges follow: `Merged in {branch-name} (pull request #{number})`

### Branching Strategy

- Create a dedicated git branch for each phase defined in a spec
- After each spec creation, commit to the spec branch before starting implementation
- Test with Playwright at the end of each phase
- Commit and push to the spec branch after successful tests
- Once all phases are complete, run a final Playwright test suite
- Upon success, merge/commit and push to the `main` branch

## Active Technologies
- TypeScript 5 (strict: false), React 18 + React (useState, useEffect, useCallback, useRef), IndexedDB (custom wrapper at `src/utils/indexedDB.ts`), shadcn/ui toast system (001-deal-indexdb-cache)
- IndexedDB database "saleslife" (currently version 8 with 9 stores → will become version 9 with 10 stores) (001-deal-indexdb-cache)
- TypeScript 5 (strict: false), React 18 + React Router v6, shadcn/ui (Radix), Tailwind CSS 3, Lucide React icons (001-teams-crud)
- N/A (server-side via REST API) (001-teams-crud)
- TypeScript 5 (strict: false), React 18 + Vite 5 (env var handling via `import.meta.env`) (001-update-api-urls)
- N/A (no data changes) (001-update-api-urls)
- TypeScript 5 (strict: false), React 18 + React Router v6, Tailwind CSS 3, shadcn/ui (Accordion, Badge, Skeleton), Lucide React (Target icon), native `fetch` (001-icp-three-pane)
- N/A — no local persistence; state held in `useState` inside Dashboard.tsx ICP section (001-icp-three-pane)
- TypeScript 5 (strict: false), React 18 + `@microsoft/signalr` is NOT used — project uses raw `WebSocket` with manual SignalR JSON protocol; `shadcn/ui` toast for notifications (001-recording-stop-signal)
- `localStorage` only — `recording_${meetingId}` and `callId` keys (001-recording-stop-signal)
- TypeScript 5 (strict: false) + React 18, Tailwind CSS 3, shadcn/ui, Lucide React (5166-join-stop-listening)
- localStorage (`recording_{meetingId}`, `callId`) (5166-join-stop-listening)

## Recent Changes
- 001-deal-indexdb-cache: Added TypeScript 5 (strict: false), React 18 + React (useState, useEffect, useCallback, useRef), IndexedDB (custom wrapper at `src/utils/indexedDB.ts`), shadcn/ui toast system
- SAL-130-unhandled-events-log: TypeScript 5, React 18, TanStack Query v5 (useQuery + useMutation), summaryDeliveryService extension (subscribePassive), native fetch, shadcn/ui Switch + Badge, Lucide React, CSV export utility
