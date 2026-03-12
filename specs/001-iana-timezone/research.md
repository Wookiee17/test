# Research: IANA Timezone IDs

## Decision 1: How to retrieve the IANA timezone ID

**Decision**: Use `Intl.DateTimeFormat().resolvedOptions().timeZone`
**Rationale**: Built-in browser API, no additional dependencies. Returns canonical IANA timezone ID (e.g., "America/New_York"). Supported in all modern browsers (Chrome 24+, Firefox 52+, Safari 10+, Edge 12+). Luxon's `DateTime.local().zoneName` would also work but Intl is simpler and doesn't require a library call.
**Alternatives considered**:
- `DateTime.local().zoneName` (Luxon) — also returns IANA ID, but adds unnecessary Luxon dependency for a built-in browser capability
- `moment.tz.guess()` (Moment Timezone) — project doesn't use Moment, would add a dependency

## Decision 2: URL encoding strategy for IANA IDs in query parameters

**Decision**: Use `encodeURIComponent()` on the IANA timezone ID
**Rationale**: IANA IDs contain forward slashes (e.g., "America/New_York") and some contain multiple slashes (e.g., "America/Argentina/Buenos_Aires"). These must be encoded for use in URL query parameters. `encodeURIComponent` is the standard approach and encodes `/` as `%2F`.
**Alternatives considered**:
- No encoding — would break URL parsing for IDs containing `/`
- Custom encoding — unnecessary, `encodeURIComponent` handles all cases

## Decision 3: Comparison strategy for stored vs current timezone

**Decision**: Exact string comparison (`===` / `Array.includes()`)
**Rationale**: IANA timezone IDs are canonical strings. "America/New_York" is always "America/New_York" — no normalization needed (unlike offsets where "+5:30" vs "+05:30" requires normalization). The server stores whatever string we send, and we compare against the same string format.
**Alternatives considered**:
- Case-insensitive comparison — unnecessary, IANA IDs have a fixed canonical case
- Offset-based comparison — defeats the purpose of switching to IANA IDs

## Decision 4: Display format in the mismatch modal

**Decision**: Display raw IANA timezone IDs (e.g., "America/New_York")
**Rationale**: IANA IDs are reasonably human-readable. The existing `formatTimezoneDisplay()` function can be simplified to just return the IANA ID directly. Users who see "America/New_York" vs "America/Chicago" can immediately understand the difference. No need to add complex display formatting for this focused change.
**Alternatives considered**:
- Replace underscores with spaces ("America/New York") — minor UX improvement but changes the canonical ID display
- Show offset alongside IANA name — adds complexity for minimal benefit
