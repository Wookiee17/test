# Research: Reports Page

**Date**: 2025-11-07
**Branch**: 001-reports-page
**Spec**: ./spec.md

## Decisions

- **Timezone**: UTC for `from`/`to` and labels.
  - Rationale: Consistency with API examples (Z), avoids user variance, simplifies caching.
  - Alternatives: Local timezone; Org-configured timezone.

- **DMs per Account label normalization**: Normalize domains to company display names when mapping exists; otherwise keep original value.
  - Rationale: Improves readability without blocking when mapping absent.
  - Alternatives: Always normalize (requires full mapping); never normalize (hurts readability).

- **Title buckets**: Fixed buckets `CLevel`, `Director`, `Manager`, `Other` from API.
  - Rationale: Aligns to contract, reduces implementation risk.
  - Alternatives: Configurable buckets (backend or UI), dynamic keys.

- **Default range**: Weekly (last 7 days, rolling, UTC).
  - Rationale: Good balance of recency and trend, smaller payloads.
  - Alternatives: Daily (too narrow), Monthly (heavier), Persist last-used (requires storage semantics).

- **Total DMs display**: KPI for selected range + compact trend using additional no-range call.
  - Rationale: Context + trend with minimal cost; aligns with analytics best practices.
  - Alternatives: KPI only; trend only; on-demand trend toggle.

## Best Practices & Patterns

- **API integration**: Read `BASE_URL` and `authToken` from localStorage; include auth header; encode query params; handle per-card loading/error/empty states.
- **Card gating**: Fetch `/2EAE28A9` once; render only enabled cards; never call hidden card APIs.
- **Charts**: Use theme tokens; label axes/units/timezones; accessible summaries; keyboard support; avoid 3D/pie over-segmentation; prefer bar/line/area.
- **Performance**: Parallelize visible card fetches; debounce range changes; avoid layout shift; cache last results per range during session.
- **Accessibility**: AA contrast, focus order, ARIA for charts summaries; keyboard operable filters.

## Alternatives Considered (condensed)

- Single-call Total DMs (KPI only) → Less context; chosen dual fetch.
- Local timezone → Inconsistent aggregation; chosen UTC.
- Fully configurable title buckets → Contract drift risk; chosen fixed set.

## Open Items

- None (clarifications resolved in spec on 2025-11-07).
