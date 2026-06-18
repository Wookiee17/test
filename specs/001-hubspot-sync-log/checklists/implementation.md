# Pre-Implementation Checklist: HubSpot Sync Log

**Purpose**: Unit tests for requirements quality — validates completeness, clarity, consistency, and measurability of the spec, plan, and tasks before any code is written. Each item asks whether a requirement is *well-specified*, not whether the implementation works.
**Created**: 2026-06-18
**Feature**: [spec.md](../spec.md) | [plan.md](../plan.md) | [tasks.md](../tasks.md)

---

## Requirement Completeness

- [ ] CHK001 — Are loading state requirements defined for all three async triggers: initial page load, filter change, and Load More? [Completeness, Spec §FR-025]
- [ ] CHK002 — Are error state requirements defined for the case where `GET /397D1712` returns a non-200 response? The spec defines an empty state and loading state but does not explicitly specify the error state UI for a failed API call. [Gap]
- [ ] CHK003 — Are requirements defined for what the "Last synced" indicator displays when `lastSyncedAt` is null (no events yet)? FR-010 specifies the indicator must appear but does not define its value or label for the null case. [Completeness, Spec §FR-010]
- [ ] CHK004 — Are requirements defined for the Tier 2 detail view when `items` is an empty array? FR-013 defines per-item content but does not address the case where a batch event has `item_count > 0` but `items: []` in the response. [Edge Case, Gap]
- [ ] CHK005 — Are requirements specified for the connect CTA in the empty state (FR-019)? The spec mandates "a connect CTA" but does not define its label, destination, or behavior (e.g., does it navigate to HubSpot OAuth, or to a connection settings section?). [Completeness, Spec §FR-019]
- [ ] CHK006 — Are requirements defined for the date range filter's behavior when `dateFrom` is after `dateTo`? FR-008 defines the filter exists but does not specify validation rules for invalid date ranges. [Edge Case, Gap]
- [ ] CHK007 — Is a requirement defined for the maximum date range span a user may select? The spec mentions "90-day rolling log retention" (Assumption 5) but does not specify whether the date picker should enforce a 90-day max range or simply return no results. [Completeness, Spec §Assumptions]

---

## UX Clarity & Specificity

- [ ] CHK008 — Is "plain English" defined with specific examples of what is and is not acceptable? FR-009 prohibits API error codes, GUIDs, and raw system messages, but does not define how the frontend should handle a `user_facing_summary` field that the backend accidentally populates with a technical string. [Clarity, Spec §FR-009]
- [ ] CHK009 — Is the "relative timestamp" format specified precisely? FR-002 says "e.g., '2 minutes ago'" but does not define the granularity boundaries (e.g., when does "just now" transition to "2 minutes ago"? when does "today" replace a numeric duration?). [Clarity, Spec §FR-002]
- [ ] CHK010 — Is the visual presentation of "fields updated" in Tier 2 detail specified? FR-013 lists "specific fields updated" as a required display element but does not define the format: is it a key→value diff ("Title: VP Sales → SVP Sales"), a list of field names, or a prose sentence? [Clarity, Spec §FR-013]
- [ ] CHK011 — Are the exact labels for each status badge defined canonically? FR-003 names the four states (Success, Partial, Failed, Pending) and FR-024 requires text labels, but does not confirm these are the exact display strings. Is "In Progress" ever used instead of "Pending"? [Clarity, Spec §FR-003, §FR-024]
- [ ] CHK012 — Is the "New activity available — refresh" banner's placement and dismissal behavior fully specified? FR-020 requires the banner but does not define: where it sits relative to filters, how long it persists, whether it is manually dismissible with an × button, or whether it automatically dismisses after a timeout. [Completeness, Spec §FR-020]
- [ ] CHK013 — Is the scroll-position preservation requirement in FR-016 measurable? "MUST NOT alter the user's scroll position" is stated but no tolerance is defined (e.g., within 1px? no visible jump?). Can this requirement be objectively verified? [Measurability, Spec §FR-016]
- [ ] CHK014 — Is the Tier 2 animation requirement measurable? FR-012 requires inline animation but specifies no duration, easing, or fallback for users with `prefers-reduced-motion`. SC-008 gives a 300ms target but does not connect it to the animation spec. [Clarity, Spec §FR-012, §SC-008]
- [ ] CHK015 — Is the notification badge format specified (red dot vs. count number)? FR-028 says "red dot or unread count" but does not define which to use, when to show a count vs. a dot, or what count ceiling to apply (e.g., "99+" for large numbers). [Clarity, Spec §FR-028]

---

## Accessibility Requirements Coverage

- [ ] CHK016 — Are color contrast ratio requirements specified for each of the four status badge variants? FR-023 requires WCAG 2.1 AA compliance and FR-024 requires text labels, but no target contrast ratio (minimum 4.5:1 for normal text) is documented for the green/amber/red/blue badge color combinations. [Completeness, Spec §FR-023]
- [ ] CHK017 — Are focus indicator requirements defined for all interactive elements in the sync log? FR-023 requires keyboard navigability but does not specify visible focus ring styles. WCAG 2.1 AA requires a visible focus indicator (criterion 2.4.7). [Gap, Spec §FR-023]
- [ ] CHK018 — Are screen reader announcement requirements defined for the "New activity available — refresh" banner? A dynamically injected banner should use `role="status"` or `aria-live` to be announced, but no such requirement is stated in the spec. [Gap, Spec §FR-020]
- [ ] CHK019 — Are `prefers-reduced-motion` requirements defined for the Tier 2 expand/collapse animation? FR-012 mandates an inline animation but does not specify fallback behavior for users who have enabled reduced-motion accessibility preferences. [Gap, Spec §FR-012]
- [ ] CHK020 — Are touch target size requirements defined for mobile? FR-023 covers keyboard navigation and ARIA but does not specify minimum touch target sizes for mobile users (WCAG 2.5.5 recommends 44×44px). The edge case notes mention mobile support but FR-023 does not address it. [Gap, Spec §FR-023, §Edge Cases]

---

## API Contract & Integration Requirements

- [ ] CHK021 — Is the retry path parameter confirmed and consistently documented across all artifacts? The endpoint URL uses `{sync-event-id-guid}`, data-model.md uses `SyncBatchItem.sync_event_id`, and the original technical notes list `sync_event_id` as a batch-level field. These conflict. Is the retry path param a per-item ID or the parent batch ID? [Conflict, Spec §Assumptions, data-model.md ⚠️I1]
- [ ] CHK022 — Is the "Partial" status filter mapping to the API documented as a confirmed behavior? FR-007 requires Partial filtering; the API only accepts `status=failed`. The mapping "partial maps to failed" in research.md is noted as unconfirmed. Is this assumption validated with the backend team? [Assumption, Spec §FR-007, research.md ⚠️C1]
- [ ] CHK023 — Is the `SyncBatchItem` shape (Tier 2 item fields) confirmed against an actual API response? Fields like `action_description`, `fields_updated`, `object_name` are inferred from spec copy, not from a documented API response sample. [Assumption, data-model.md ⚠️B2]
- [ ] CHK024 — Is the `user_display_name` field confirmed to be returned by the backend API? The `SyncBatchEvent.user_display_name` field was added to prevent raw `user_id` display (FR-009), but is marked as unconfirmed. Is there a backend commitment to return this field before Phase 7 begins? [Dependency, Spec §FR-022, data-model.md ⚠️I2]
- [ ] CHK025 — Are retry failure scenarios fully specified? FR-014 requires a "plain-English failure reason" in the Tier 2 view for failed items, but does not specify what to display if the backend returns a 404 (event no longer exists) or 409 (conflict/already retried) on the retry call. [Completeness, Spec §FR-014, §FR-015]
- [ ] CHK026 — Are requirements defined for the case when the authenticated session expires mid-retry? The edge case section mentions "session expiry mid-retry" as a scenario requiring a re-authentication prompt, but FR-015 and FR-025 do not formally specify this behavior as a functional requirement. [Consistency, Spec §Edge Cases, §FR-015]

---

## Notification Icon Requirements

- [ ] CHK027 — Is the notification icon always visible or conditionally rendered based on HubSpot connection state? FR-027 states "for all users with HubSpot connected" implying conditional rendering, while US6 AC-6 states the icon "is still visible" even when HubSpot is not connected. These are contradictory. Which is authoritative? [Conflict, Spec §FR-027 vs. §US6:AC-6]
- [ ] CHK028 — Is the "unread" definition precisely specified for badge logic? FR-028 defines the badge as showing when "unread Failed or Partial events exist," but "unread" is not formally defined in the spec. The implementation uses `localStorage` timestamp comparison — is this definition of "unread" documented in the spec itself? [Clarity, Spec §FR-028, §FR-031]
- [ ] CHK029 — Are requirements specified for the badge behavior when the user is on a page with no HubSpot context (e.g., the Contacts page)? FR-030 says clicking navigates to the sync log, but does not address whether the badge reflects a cached count or always fetches fresh data. [Completeness, Spec §FR-028]
- [ ] CHK030 — Is the badge clearing mechanism (FR-031) defined for multi-tab scenarios? If a user has two browser tabs open and visits the sync log in one tab, does the badge clear in the other tab? The spec uses a localStorage-based mechanism, but multi-tab sync behavior is not addressed. [Edge Case, Spec §FR-031]

---

## Analytics Requirements

- [ ] CHK031 — Are the analytics event schema (event name, properties) fully defined? FR-026 lists four events to track (log viewed, filter applied, row expanded, retry clicked) but does not define property names, data types, or which PostHog event schema to use. Are there naming conventions documented elsewhere? [Completeness, Spec §FR-026]
- [ ] CHK032 — Is the "filter applied" event defined for each individual filter dimension or only for the combined filter state? FR-026 says "filter applied (with filter type and value)" but does not specify whether each filter change fires its own event or whether a combined state is sent after a debounce. [Clarity, Spec §FR-026]

---

## Edge Case & Exception Flow Coverage

- [ ] CHK033 — Are requirements defined for what happens when the sync log API returns an event with a status value outside the four defined states (success, partial, failed, pending)? FR-003 defines the badge states but does not specify fallback rendering for an unknown/unexpected status value from the API. [Edge Case, Gap]
- [ ] CHK034 — Are requirements defined for the case when a user retries an item that has already been successfully retried (i.e., the retry endpoint returns 409 Conflict)? The spec defines retry behavior for 400, 401, 404, and 500 but not 409. [Edge Case, Gap, contracts/sync-log-api.md]
- [ ] CHK035 — Are requirements specified for concurrent expansion of Tier 2 detail across multiple rows? US3 AC-6 states "multiple rows expanded" should be independent, but FR-016 (scroll preservation) only addresses collapsing a single row. Is the scroll behavior specified when collapsing one of several simultaneously expanded rows? [Consistency, Spec §US3:AC-6, §FR-016]

---

## Non-Functional Requirements (Performance)

- [ ] CHK036 — Is SC-003 (initial render <2s) measurable under defined conditions? The spec does not specify the network condition, data volume (number of events), or device profile under which the 2-second target must be met. Can this criterion be objectively validated? [Measurability, Spec §SC-003]
- [ ] CHK037 — Is SC-004 (filter response <1s) measurable for all filter combinations? The spec does not define whether this target applies to the round-trip API call time or the end-to-end perceived time including re-render. Are Tier 2 detail rows included in the re-render budget? [Clarity, Spec §SC-004]

---

## Dependencies & Assumptions Validation

- [ ] CHK038 — Is Assumption 4 (role scoping enforced server-side) formally validated with the backend team? The spec assumes the API returns correctly scoped results without any frontend-side verification. Is there a test scenario defined to catch a backend misconfiguration that returns cross-user data to a rep? [Assumption, Spec §Assumptions:4]
- [ ] CHK039 — Is Assumption 6 (frontend converts local date to UTC for API) covered by a defined conversion rule? The spec states the frontend is responsible for UTC conversion, but does not specify the timezone source (browser locale? user profile?), edge cases (DST transitions), or error behavior for invalid date inputs. [Completeness, Spec §Assumptions:6]
- [ ] CHK040 — Is the 90-day retention policy (Assumption 5) communicated to users anywhere in the requirements? The spec says "no UI affordance needed," but a user setting a date range filter beyond 90 days would receive empty results with no explanation. Is a date picker constraint or tooltip required? [Gap, Spec §Assumptions:5]
