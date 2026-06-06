# Implementation Plan: Expand the email and DM full view in contact timeline

**Branch**: `feature/SAL-596-expand-email-dm-timeline` | **Date**: 2026-06-06 | **Spec**: [spec.md](./spec.md)
**Jira**: [SAL-596](https://saleslifejira.atlassian.net/browse/SAL-596) (Bug)
**Input**: Feature specification from `specs/SAL-596-expand-email-dm-view/spec.md`

## Summary

Let sales reps read complete email bodies and full DM text from the Contact Timeline without leaving SalesLife. Two slices:

1. **Email (P1)** — The existing email detail **modal** in [ContactTimelineFeed.tsx](../../src/components/contact/cards/ContactTimelineFeed.tsx) becomes the full-view surface. On open, fetch the complete body from the CRM activity detail API (`GET {BASE}/A8B9C0D1/{activity-uuid}`), remove the current ~2000-char truncation, and render the body as **sanitized HTML** (DOMPurify). Loading / error+retry states live inside the modal; TanStack Query provides session caching so re-opening the same email does not refetch.
2. **DM (P2)** — DM entries in [TimelineInteractionItem.tsx](../../src/components/contact/timeline/TimelineInteractionItem.tsx) get an inline "Show more / Show less" toggle that un-truncates the existing `line-clamp-2` text. No network call — the full text is already in the timeline payload (`InteractionPayload.activityText`).

The expand/collapse affordance (P3) is satisfied by the inline DM toggle and the open-full-view action on email entries.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: TanStack Query v5 (server-state + session cache), shadcn/ui Dialog (existing email modal), Fluent UI / Lucide icons, **DOMPurify (new)** for HTML sanitization, native `fetch` with `authToken` header
**Storage**: None new — TanStack Query in-memory cache only; no IndexedDB, no localStorage changes
**Testing**: Vitest unit tests (mapping/sanitization/overflow helpers) per project precedent (SAL-600 used unit tests); Playwright E2E deferred to phase gate
**Target Platform**: Web (Vite 5 SPA), staging + production
**Project Type**: Single-project frontend (web)
**Performance Goals**: Loading indicator visible within 1s of open (SC-004); DM toggle is pure UI (instant)
**Constraints**: No hardcoded API URLs (use `config.apis.main`); no new auth mechanism; no deletes; no DB migrations; sanitize untrusted email HTML before render
**Scale/Scope**: ~2 new files + edits to ~4 existing files; one new dependency

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` is an unratified template (placeholder content). In its absence, the project guardrails in `CLAUDE.md` serve as the gates:

| Guardrail | Status | Notes |
|-----------|--------|-------|
| Native `fetch` + `authToken` header (no axios) | ✅ | New detail call reuses `activityApi` pattern |
| No hardcoded API URLs (`config.apis.main`) | ✅ | Endpoint built from `BASE` |
| Prefer TanStack Query over new Context | ✅ | `useQuery` for email detail; no new provider |
| shadcn/ui first | ✅ | Reuses existing Dialog; no new UI lib |
| Sanitize user input before render | ✅ | DOMPurify added specifically for this |
| Loose TS (no `strict: true`) | ✅ | No tsconfig changes |
| New dependency | ⚠️ Justified | DOMPurify — see Complexity Tracking |

**Result**: PASS (one justified dependency).

## Project Structure

### Documentation (this feature)

```text
specs/SAL-596-expand-email-dm-view/
├── plan.md              # This file
├── spec.md              # Feature spec (/clarify complete)
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   └── email-detail.md  # A8B9C0D1 endpoint contract
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (/speckit.tasks — not created here)
```

### Source Code (repository root)

```text
src/
├── api/
│   └── activityApi.ts                 # EDIT: add getEmailDetail(activityId) → GET /A8B9C0D1/{id}
├── utils/
│   └── sanitizeHtml.ts                # NEW: DOMPurify wrapper (email-safe allowlist)
├── components/contact/
│   ├── hooks/
│   │   └── useEmailDetail.ts          # NEW: TanStack useQuery hook for email full body
│   ├── cards/
│   │   └── ContactTimelineFeed.tsx    # EDIT: wire detail fetch into email modal; sanitized HTML; loading/error/retry; remove 2000-char cap
│   └── timeline/
│       ├── TimelineInteractionItem.tsx# EDIT: inline DM Show more/less toggle + overflow detection
│       └── types.ts                   # EDIT (if needed): EmailDetail type / id field notes
└── (tests co-located or under src/**/__tests__ per existing pattern)
```

**Structure Decision**: Single frontend project (Option 1). All work lives under `src/components/contact/` (feature folder) plus a shared `src/utils/sanitizeHtml.ts` and one `src/api/activityApi.ts` method — consistent with co-location rules in CLAUDE.md.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| New dependency: `dompurify` (+ `@types/dompurify`) | Email bodies are untrusted external HTML; rendering via `dangerouslySetInnerHTML` without sanitization is an XSS vector and violates the CLAUDE.md "sanitize user input before rendering" guardrail | (1) Raw `dangerouslySetInnerHTML` like existing MeetingDetail/Knowledge views — rejected: no real sanitization, highest-risk content. (2) Hand-rolled allowlist sanitizer — rejected: reinvents a security-critical wheel, harder to keep correct than the maintained, battle-tested DOMPurify. |

## Phase 0 — Research

See [research.md](./research.md). All NEEDS CLARIFICATION resolved (4 product clarifications in spec + 1 sanitizer decision here).

## Phase 1 — Design & Contracts

- Data model: [data-model.md](./data-model.md)
- API contract: [contracts/email-detail.md](./contracts/email-detail.md)
- Developer walkthrough: [quickstart.md](./quickstart.md)

## Open verification items (resolve during /implement, not blockers)

- **Exact id field** passed as `<activity-uuid>` to `A8B9C0D1`: plan uses the email item's `activityId` then `id`, falling back to `raw.id` / `raw.Id` / `raw.microsoft_mail_id`. Confirm against a live staging payload before finalizing the lookup key.
- **Detail response body field name**: contract assumes `body` / `htmlBody` (with common casing variants); confirm against a live response and extend the accessor if needed.
