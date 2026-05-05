# Implementation Plan: Vivi E2E Bug Fixes (BUG-V-001 through BUG-V-007)

**Branch**: `001-vivi-e2e-fixes` | **Date**: 2026-04-28 | **Spec**: [spec.md](./spec.md)

## Summary

Add `data-testid` attributes to 4 React components (`ChatHistorySidebar`, `AskVivi`, `FilesSidebar`, `CrmPanel`) and create Playwright E2E test specs (`auth.setup.ts` + `vivi.spec.ts`) that use those testids. Fixes 4 test-locator bugs (V-001, V-002, V-004, V-005), documents 1 confirmed-backend issue (V-003), and handles 2 real-app edge cases gracefully in tests (V-006, V-007).

---

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, Playwright (E2E), Lucide React, Tailwind CSS, shadcn/ui
**Storage**: N/A (no data layer changes)
**Testing**: Playwright `@playwright/test` — `tests/e2e/specs/`
**Target Platform**: Web — Chromium (staging.saleslife.ai)
**Project Type**: Web application
**Performance Goals**: All E2E tests complete within 30s
**Constraints**: No visual or behavioural changes to production UI; `data-testid` attributes are purely additive
**Scale/Scope**: 7 bug fixes across 4 components + 2 new test files

---

## Constitution Check

*No project constitution is defined — no gate violations.*

---

## Project Structure

### Documentation (this feature)

```text
specs/001-vivi-e2e-fixes/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output (N/A — no data model changes)
├── tasks.md             ← Phase 2 output (/speckit.tasks)
└── checklists/
    └── requirements.md
```

### Source Code

```text
src/components/askVivi/
├── ChatHistorySidebar.tsx    ← add data-testid="chat-date-group" (BUG-V-001)
├── AskVivi.tsx               ← add data-testid="files-panel-toggle" (BUG-V-002), "prompt-chip" (BUG-V-004)
├── FilesSidebar.tsx          ← add data-testid="files-error-state" (BUG-V-007)
└── home/
    └── CrmPanel.tsx          ← add data-testid="crm-panel-{type}", "crm-row" (BUG-V-005, V-006)

tests/e2e/
├── .auth/                    ← existing auth state files (user.json, admin.json, customer-admin.json)
└── specs/                    ← NEW DIRECTORY
    ├── auth.setup.ts          ← new: auth setup for all 3 roles
    └── vivi.spec.ts           ← new: covers all 7 bug scenarios
```

---

## Phase 0: Research

*See [research.md](./research.md) for full findings. Summary:*

| Decision | Rationale |
|----------|-----------|
| Use `data-testid` for E2E selectors | Most resilient to CSS/class changes; standard Playwright best practice |
| Auth via `storageState` in Playwright | Auth state already exists at `tests/e2e/.auth/*.json`; no re-login needed |
| Conditional skip pattern for empty panels | Playwright `test.skip()` + `count()` check — avoids false failures |
| Customer Admin CRM sidebar — backend issue | `Sidebar.tsx` confirmed no frontend role-filtering; pure API `menuGroups` output |
| SDR empty People panel — filter by design | `hasActiveMeetingTime` in `CrmPanel.tsx` is intentional; test must handle empty |

---

## Phase 1: Design

### Component Changes (data-testid additions)

#### ChatHistorySidebar.tsx — BUG-V-001

| Location | Change |
|----------|--------|
| Line 149: `<div className="px-4 py-1 text-xs...">{group.label}</div>` | Add `data-testid="chat-date-group"` |

#### AskVivi.tsx — BUG-V-002 and BUG-V-004

| Location | Change |
|----------|--------|
| Line 1507: home-view Files toggle button | Add `data-testid="files-panel-toggle"` |
| Line 1726: chat-view Files toggle button | Add `data-testid="files-panel-toggle"` |
| Line 1546: "Territory Buying Signals" chip | Add `data-testid="prompt-chip"` |
| Line 1553: "Top & Focus Account Validation" chip | Add `data-testid="prompt-chip"` |
| Line 1560: "Investor Network Mapping" chip | Add `data-testid="prompt-chip"` |

#### FilesSidebar.tsx — BUG-V-007

| Location | Change |
|----------|--------|
| Line 367: error state `<div>` | Add `data-testid="files-error-state"` |
| Empty-state `<div>` (line 397) | Add `data-testid="files-error-state"` |

#### CrmPanel.tsx — BUG-V-005 and BUG-V-006

| Location | Change |
|----------|--------|
| Line 139: root `<div className="flex-1...">` | Add `data-testid={`crm-panel-${type}`}` |
| Line 140: `<CrmRow ...>` per-item | Add `data-testid="crm-row"` via prop on CrmRow |
| Line 33: `CrmRow` div | Accept and spread `data-testid="crm-row"` prop |

### E2E Test Files

#### auth.setup.ts

- Reads existing auth tokens from `tests/e2e/.auth/*.json`
- Configures Playwright `storageState` for SDR, Admin, Customer Admin
- No login actions needed (tokens already saved)

#### vivi.spec.ts — Test Coverage

| Test | Role(s) | Locator Strategy | Skip Condition |
|------|---------|-----------------|----------------|
| BUG-V-001: Chat date label visible | All 3 | `[data-testid="chat-date-group"]` | None |
| BUG-V-002: Files panel opens, search visible | All 3 | `[data-testid="files-panel-toggle"]` | None |
| BUG-V-003: CRM sidebar items (skip Customer Admin) | SDR, Admin | sidebar link text | `test.skip` for Customer Admin |
| BUG-V-004: Prompt chip click | All 3 | `[data-testid="prompt-chip"]:has-text(...)` | None |
| BUG-V-005: CRM panel rows visible | All 3 | `[data-testid="crm-panel-accounts"] [data-testid="crm-row"]` | None |
| BUG-V-006: People row click navigates | SDR | `[data-testid="crm-panel-people"] [data-testid="crm-row"]` | Skip if count = 0 |
| BUG-V-007: Files panel error/empty state | Customer Admin | `[data-testid="files-error-state"]` or file rows | None |

---

## Implementation Phases

### Phase A — Component testid additions (no visual change)
Files: `ChatHistorySidebar.tsx`, `AskVivi.tsx`, `FilesSidebar.tsx`, `CrmPanel.tsx`

### Phase B — E2E test infrastructure
Files: `tests/e2e/specs/auth.setup.ts`, `tests/e2e/specs/vivi.spec.ts`

### Phase C — Verify and commit
Run type-check (`npx tsc --noEmit`), commit all changes, update Jira tickets.
