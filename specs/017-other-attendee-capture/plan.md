# Implementation Plan: Unknown / Uninvited Call Participant — Other Attendee Capture & Contact Flow

**Branch**: `017-other-attendee-capture` | **Date**: 2026-05-21 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/017-other-attendee-capture/spec.md`

---

## Summary

Add a UI to capture unknown call participants surfaced in the meeting summary payload as "Other Attendees" on the post-meeting view. The feature wraps a new `POST /F4A3B8C2` endpoint (3 request shapes: existing-contact link, find-or-create-by-email, name-only create) and adds an Attendees card with: (a) a top-right "+" icon entry point, (b) inline rendering of surfaced unknown participants when present in the meeting payload, (c) a search-first add-contact dialog with account-scoped default and toggle to "All contacts," (d) optional opt-in LinkedIn enrichment, (e) an "Other Attendee" pill on attendee rows whose type is "other." Delivery of the surfacing payload (WS / REST / poll) is upstream of this story.

---

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: React Router v6, TanStack Query v5, shadcn/ui (Radix primitives), Tailwind CSS 3, Lucide React, React Hook Form 7.53 + Zod 3.23, Sonner toasts
**Storage**: Server-side via REST API (`POST /F4A3B8C2`); no local persistence beyond TanStack Query cache invalidation on save
**Testing**: Vitest 4 unit tests; Playwright E2E for the user flow
**Target Platform**: Web (Vite SPA), modern evergreen browsers
**Project Type**: Single-project web frontend (no companion backend changes in this story — SAL-442 owns that)
**Performance Goals**: Search debounce ≤ 300 ms; create-attendee round-trip ≤ 2 s p95 under normal network; dialog open animation ≤ 100 ms
**Constraints**: `authToken` header required on every API call; no axios (native `fetch`); no new Context providers (use TanStack Query); paths must use `@/` alias
**Scale/Scope**: Per-meeting feature, 1–10 attendees typical; surfaced unknown participants typically 0–3 per call; no batch operations

---

## Constitution Check

The repo's `.specify/memory/constitution.md` is the unfilled template (placeholder principles). No concrete project constitution to gate against. Applying repo-wide CLAUDE.md rules as the de facto gate:

| Rule | Status |
|---|---|
| Use native `fetch` with `authToken` header (no axios) | ✅ — new `attendeesApi.ts` will follow existing `*.Api.ts` pattern |
| Use shadcn/ui from `src/components/ui/` (no duplicate primitives) | ✅ — Dialog, Input, Button, Badge, Tooltip already present |
| No new Context providers unless necessary | ✅ — using local state + TanStack Query |
| Use `cn()` from `@/lib/utils` for conditional classNames | ✅ |
| Use `trackEvent()` from `src/utils/tracking.ts` for analytics | ✅ — FR-030 routes through it |
| Use `config` from `src/config/env.ts` (no hardcoded API URLs) | ✅ — endpoint ID added to `env.ts` as a new `VITE_API_ENDPOINT_*` |
| TypeScript loose strict (no `strict: true` flag) | ✅ — inherits project config |
| Co-locate hooks/utils/cards/skeletons in feature folders | ✅ — new files under `src/components/meetings/cards/` and `src/components/meetings/hooks/` |
| Co-locate barrel exports where pattern exists | ✅ |
| Tailwind utilities + Emotion where existing UI uses it | ✅ |
| `authToken` not logged | ✅ |

**Verdict**: Passes. No violations. No `Complexity Tracking` entries needed.

---

## Project Structure

### Documentation (this feature)

```text
specs/017-other-attendee-capture/
├── plan.md              # This file
├── spec.md              # Already committed
├── research.md          # Phase 0 output (this command)
├── data-model.md        # Phase 1 output (this command)
├── quickstart.md        # Phase 1 output (this command)
├── contracts/
│   └── F4A3B8C2.md      # Create-Other-Attendee endpoint contract
├── checklists/
│   └── requirements.md  # Already committed (spec quality checklist)
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root) — frontend-only changes

```text
src/
├── api/
│   └── attendeesApi.ts                       # NEW — POST /F4A3B8C2 client (Path A/B/C)
├── components/
│   └── meetings/
│       ├── MeetingDetail.tsx                 # MODIFIED — replace inline attendee rendering with <AttendeesCard />
│       ├── AttendeesCard.tsx                 # NEW — wraps the attendees list + "+" icon + surfaced-name strip
│       ├── cards/
│       │   ├── AttendeeRow.tsx               # NEW — single attendee row with optional "Other Attendee" pill
│       │   ├── SurfacedUnknownParticipantRow.tsx  # NEW — inline row rendered for each surfaced name with "Add" CTA
│       │   └── AddOtherAttendeeDialog.tsx    # NEW — modal with search-first flow + create-form
│       └── hooks/
│           ├── useAddOtherAttendee.ts        # NEW — TanStack Query mutation wrapping attendeesApi
│           ├── useContactSearch.ts           # NEW — debounced search hook (account-scoped vs all)
│           └── useMeetingCache.ts            # MODIFIED — invalidate / append on save
├── config/
│   └── env.ts                                # MODIFIED — add VITE_API_ENDPOINT_CREATE_OTHER_ATTENDEE
├── types/
│   └── index.ts                              # MODIFIED — extend MeetingAttendeeModel with `attendeeType`; add SurfacedUnknownParticipant + AddOtherAttendeeRequest/Response types
├── lib/
│   └── utils.ts                              # MODIFIED — add API_ENDPOINTS.createOtherAttendee
└── utils/
    └── tracking.ts                           # MODIFIED — add 6 new event names per FR-030

tests/
├── unit/
│   └── attendeesApi.test.ts                  # NEW — Path A/B/C body shape + header tests
└── e2e/
    └── other-attendee-capture.spec.ts        # NEW — Playwright walking the full flow
```

**Structure Decision**: Single-project React/Vite frontend. All changes live under `src/`. Components follow the existing feature-folder pattern (`src/components/meetings/`, with `cards/` and `hooks/` subfolders). API client follows the existing `src/api/*Api.ts` pattern. No backend code in this repo (backend is SAL-442's territory).

---

## Phase 0 — Outline & Research

See [research.md](./research.md) for the full write-up. Summary of resolved unknowns:

1. **Where does the surfacing data live on the meeting payload?** → Decision: add a new optional field `surfacedUnknownParticipants?: SurfacedUnknownParticipant[]` to the meeting model in `src/types/index.ts`. Frontend reads it from the payload returned by the existing meeting-detail load (no new endpoint).
2. **Does `MeetingAttendeeModel` already have a `type` field?** → No. We extend it with `attendeeType?: "invitee" | "host" | "organizer" | "other"`. Backwards-compatible — older meetings without the field treat the value as `invitee` for rendering.
3. **Where does the existing attendee list render today?** → Inline in [MeetingDetail.tsx:540-560](../../src/components/meetings/MeetingDetail.tsx#L540). We extract it into a new `AttendeesCard.tsx` (no behavior change beyond adding the "+" icon and surfacing strip).
4. **Contact search endpoint** → Reuse the existing search/list contact endpoint accessed via the `VITE_API_ENDPOINT_GET_CONTACTS` env var (with an `accountId` filter for account-scoped mode; without it for the global / "All contacts" mode; with an `ownerId=currentUserId` filter for the "My Contacts" mode used on account-less events).
5. **LinkedIn enrichment service** → Reuse the existing enrichment call path already wired for SAL-334 and the linkedin-edit-issue PR. No new integration.
6. **Should the "Add" dialog reuse `LogActivityDialog` or a similar contact-create modal?** → No — those are different flows. We create a dedicated `AddOtherAttendeeDialog.tsx` because the search-first / Path-A-vs-B-vs-C body switching is unique to this story.
7. **Toast library** → `sonner` (already in deps at `^1.5.0`).
8. **Form validation** → React Hook Form + Zod (already in deps). Schema requires `firstName` non-empty trimmed.
9. **Endpoint ID handling** → Add `VITE_API_ENDPOINT_CREATE_OTHER_ATTENDEE` to `env.ts` and `API_ENDPOINTS.createOtherAttendee` to `lib/utils.ts`. The actual ID `F4A3B8C2` is set per environment via the `.env*` files (not committed).

**Output**: [research.md](./research.md) — all NEEDS CLARIFICATION resolved.

---

## Phase 1 — Design & Contracts

### Data model

See [data-model.md](./data-model.md). Three frontend-visible entities to update or introduce:

- `MeetingAttendeeModel` — add `attendeeType?: "invitee" | "host" | "organizer" | "other"`.
- `SurfacedUnknownParticipant` — new type; minimal shape `{ name: string; sourceJobId?: string; firstSeenAt?: string }`.
- `AddOtherAttendeeRequest` / `AddOtherAttendeeResponse` — request union (Path A | B | C) and response `{ contactId, attendeeId, isContactNew }`.

### Contracts

See [contracts/F4A3B8C2.md](./contracts/F4A3B8C2.md) for the full create-Other-Attendee endpoint contract, derived from the spec API section.

### Quickstart

See [quickstart.md](./quickstart.md) — step-by-step manual verification flow that maps to the Playwright E2E and to QA's acceptance checklist.

### Agent context

Will run `update-agent-context.sh claude` at the end of Phase 1 to refresh `CLAUDE.md` "Active Technologies" / "Recent Changes" entries for this feature.

---

## Phase 2 (next command)

`/speckit.tasks` will generate `tasks.md` from this plan. Not produced here.

---

## Complexity Tracking

No constitution violations → no entries.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| — | — | — |
