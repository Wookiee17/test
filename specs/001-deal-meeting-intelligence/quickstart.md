# Quickstart — Deal Meeting Intelligence

**Feature**: SAL-317 — Deal Meeting Intelligence
**Branch**: `feature/SAL-317-deal-meeting-intelligence`
**Target Reader**: A developer picking up `/speckit.implement` for this feature.

---

## TL;DR

1. Pull the inline "Meeting Preparation" block out of `MeetingDetail.tsx` into a new component `MeetingPreparationCard.tsx`. Same JSX, now prop-driven.
2. Verify the meeting page still looks/behaves identical after the swap.
3. Build a TanStack Query hook `useDealMeetingSynthesis(dealId)` against the existing `B2E4C812` endpoint.
4. Mount `<MeetingPreparationCard title="Meeting Intelligence" {...hook} />` as a **full-width row** below `DealHeader` in `DealView.tsx`.
5. Fire two `trackEvent()` calls: `deal_meeting_intelligence_viewed` (impression) and `deal_meeting_intelligence_expanded` (modal open).

---

## Files to touch

| Action | File | Purpose |
|--------|------|---------|
| CREATE | `src/components/meetings/MeetingPreparationCard.tsx` | Extracted standalone card. |
| MODIFY | `src/components/meetings/MeetingDetail.tsx` | Remove inline JSX (lines ~3047–3264), mount `<MeetingPreparationCard title="Meeting Preparation" data={prepSummary} loading={prepLoading} />`. Remove inline `PrepActionItem` / `PrepSummary` type decls (now imported from types). |
| CREATE | `src/components/deal/hooks/useDealMeetingSynthesis.ts` | TanStack Query hook. |
| MODIFY | `src/components/deal/DealView.tsx` | Insert full-width row between `<DealHeader />` and the 3-column grid. |
| MODIFY | `src/types/index.ts` | Export `PrepActionItem`, `PrepSummary`. |

---

## Smoke test (5 minutes)

```bash
npm run dev
```

Open:

1. **Meeting page sanity** — visit any meeting detail page (`/m/<meetingId>`).
   - Upcoming meeting with a deal: the "Meeting Preparation" card renders identically to before (skeleton → populated → expand modal).
   - Past meeting: card does NOT appear (gated by `!isPastMeeting`, unchanged).
   - No console errors. No visual regressions.

2. **Deal page populated** — visit a deal that has at least one meeting with a synthesis (`/d/<dealId>`).
   - Below the DealHeader, you see a full-width card titled "Meeting Intelligence".
   - Compact preview shows 2 overview bullets + 2 action-item bullets + "View full preparation summary…" link.
   - Click Maximize2 (top-right of card header) → Dialog opens with all five sections rendered.
   - PostHog dev events `deal_meeting_intelligence_viewed` (once) and `deal_meeting_intelligence_expanded` (on modal open) fire with `{ dealId, meetingCount }`.

3. **Deal page empty state** — visit a deal known to have no synthesis yet.
   - Card shows italic muted text: "No preparation summary available yet."
   - No button, no link. Rest of the Deal page is unaffected.

4. **Deal page error state** — temporarily point `CORE_API_BASE_URL` at an invalid host (or throttle to "Offline" in DevTools and reload).
   - Card shows inline error state. No console-crash, the rest of DealView still renders.

5. **Stale-while-revalidate** — load a deal, navigate away (within the SPA), come back.
   - Card shows the previously-loaded payload immediately (no skeleton flash); a background refetch fires (visible in Network tab).

---

## Type check + build

```bash
npx tsc --noEmit
npm run build
```

Both must pass before raising the PR.

---

## What to verify against the spec

| Spec ID | What to check |
|---------|---------------|
| FR-001 | Section renders on any deal with one+ meetings (synthesis ready). |
| FR-002 | Five sections present (Overview, Open Action Items, Unanswered Questions, Talking Points, Watch Outs). |
| FR-003 | MeetingDetail visually identical post-extraction. |
| FR-004 | "Based on N meetings" label appears when `data.source` yields a count; omitted otherwise. |
| FR-005 | Card sits below DealHeader, above the 3-column grid. |
| FR-006 | Empty-state copy "No preparation summary available yet." |
| FR-007 | TanStack Query key `["dealMeetingSynthesis", dealId]`; stale-while-revalidate. |
| FR-008 | Section visible to any deal viewer (no new permission gate). |
| FR-009 | Inline error state on non-2xx / network failures. |
| FR-010 | Skeleton on first load. |
| FR-011 | No edit affordances; read-only. |
| FR-012 | Calls `GET {CORE_API_BASE_URL}/B2E4C812?deal_id={dealId}` with `authToken` header. |
| FR-013 | Renders `data.summary` directly into the card. |
| FR-014 | Pixel/behavior parity across loading/empty/populated/error states. |
| FR-015 | Two `trackEvent` calls fire from DealView only. |

---

## Definition of Done

- [ ] All five `FR-014` UI states verified by hand on dev.
- [ ] `npx tsc --noEmit` is clean.
- [ ] `npm run build` succeeds.
- [ ] Meeting page A/B visual diff before/after extraction: zero pixels changed.
- [ ] PostHog dev events fire with correct payload.
- [ ] Playwright E2E coverage for at least the populated + empty + error path on DealView.
- [ ] Accessibility check: focus trap on the Dialog, aria-label on the expand button reads "Open Meeting Intelligence".
- [ ] PR raised to `develop` with title `[subir] SAL-317: deal page meeting intelligence section`.
