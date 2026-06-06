# Phase 0 Research: Expand email & DM full view

**Feature**: SAL-596 | **Date**: 2026-06-06

## R1 — Email full-view surface: modal vs inline

- **Decision**: Reuse the existing email detail **modal** (shadcn/ui `Dialog`) in [ContactTimelineFeed.tsx:280-316](../../src/components/contact/cards/ContactTimelineFeed.tsx) as the full-view surface. Fix it to show the complete body; do not add inline-in-row expansion for emails.
- **Rationale**: Per `/clarify`, the email modal already exists and is the natural "full view". The bug is that the body is truncated (`getEmailBody` slices to 2000 chars and strips HTML). Fixing the modal is lower-risk than reworking the timeline row layout.
- **Alternatives considered**: Inline-in-row expansion (rejected by product: more layout churn, two render paths); keep both modal + inline (rejected: duplicate code paths).

## R2 — Email body source

- **Decision**: Fetch the complete body from `GET {config.apis.main}/A8B9C0D1/{activity-uuid}` with the `authToken` header when the modal opens. Add `activityApi.getEmailDetail(activityId)` mirroring the existing `getActivity` (C3D4E5F6) method, including `captureApiError` instrumentation.
- **Rationale**: The ticket and user supplied this endpoint as the CRM email detail API. The current modal only renders whatever truncated body is already in the list payload; the detail call returns the full content.
- **Alternatives considered**: Reuse `getActivity` (C3D4E5F6) — rejected: that is the generic contact-activity entity endpoint (SAL-600), a different resource from the supplied `A8B9C0D1` email-detail endpoint.

## R3 — activity-uuid mapping

- **Decision**: Pass the email timeline item's `activityId` if present, else `id`, falling back to `raw.id` / `raw.Id` / `raw.microsoft_mail_id`. `EmailPayload.id` is already derived from the raw email in the timeline mapper, so it is the primary candidate.
- **Rationale**: Per `/clarify`, the activity's id is the lookup key. The `RawEmail` type exposes `id`/`Id`/`microsoft_mail_id`; `EmailPayload.id` normalizes these.
- **Open verification**: Confirm which field the `A8B9C0D1` endpoint actually keys on against a live staging payload (noted in plan.md). Non-blocking — accessor is centralized so the fix is one line if wrong.

## R4 — DM full text source

- **Decision**: DM full text is already present in `InteractionPayload.activityText`; expanding a DM is a pure CSS un-truncate (toggle `line-clamp-2`). No network request.
- **Rationale**: Confirmed in `/clarify`. [TimelineInteractionItem.tsx:108](../../src/components/contact/timeline/TimelineInteractionItem.tsx) renders `displayText` (= `item.activityText`) with `line-clamp-2`; the full string is in memory.
- **Alternatives considered**: Detail fetch for DMs (rejected: unnecessary, adds loading/error surface for content already loaded).

## R5 — HTML sanitization (email body)

- **Decision**: Add the **`dompurify`** dependency (+ `@types/dompurify`) and create `src/utils/sanitizeHtml.ts` — a thin wrapper that runs DOMPurify with an email-safe allowlist (block `script`, `iframe`, `object`, `embed`, `on*` handlers, `javascript:` URLs; allow common formatting tags + `a[href]` with `target=_blank` + `rel=noopener noreferrer`). Render via `dangerouslySetInnerHTML` only on sanitized output.
- **Rationale**: Email bodies are untrusted external content (highest XSS risk). CLAUDE.md requires sanitizing user input before render. The project has no sanitizer; existing `dangerouslySetInnerHTML` usages (MeetingDetail, Knowledge) trust server HTML, which is not acceptable for external email. DOMPurify is the maintained industry standard. **User confirmed this option.**
- **Alternatives considered**: Hand-rolled allowlist sanitizer (rejected: security-critical, error-prone to maintain); raw `dangerouslySetInnerHTML` (rejected: XSS risk); plain-text strip (rejected by `/clarify` — formatting must be preserved).

## R6 — Caching & in-flight handling

- **Decision**: Use TanStack Query `useQuery(['emailDetail', activityId], …, { enabled: isOpen && !!activityId })`. Default `staleTime` keeps the fetched body for the session (re-open = cache hit, satisfying SC-007). Closing the modal before resolution: render only when the modal is open and the query matches the currently selected email, so a late response cannot paint into a closed/replaced modal (FR-013).
- **Rationale**: Matches project state strategy (TanStack Query for server state; no new Context). Query key per activity id naturally de-dupes and caches.
- **Alternatives considered**: Manual `useState` + `useEffect` fetch (rejected: re-implements caching/cancellation TanStack gives for free).

## R7 — DM overflow detection (show toggle only when needed)

- **Decision**: Use a `ref` on the text element plus a measurement on mount/resize: show the toggle only when `scrollHeight > clientHeight` while clamped (content actually overflows 2 lines). Track `expanded` state per item; toggling removes the clamp.
- **Rationale**: FR-009 requires the toggle to appear only when content exceeds the preview. Measuring the clamped element is reliable across variable-length DMs and avoids brittle character-count heuristics.
- **Alternatives considered**: Character-length threshold (rejected: inaccurate across fonts/widths); always-show toggle (rejected: redundant on short DMs, fails FR-009).

## Dependencies to add

| Package | Type | Reason |
|---------|------|--------|
| `dompurify` | runtime | Sanitize untrusted email HTML before render |
| `@types/dompurify` | dev | TS types (strict:false, but keeps editor/types correct) |
