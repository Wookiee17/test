# Implementation Plan: IANA Timezone IDs

**Branch**: `001-iana-timezone` | **Date**: 2026-03-11 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-iana-timezone/spec.md`

## Summary

Replace UTC offset format (±HH:MM) with IANA timezone identifiers (e.g., "America/New_York") across all timezone-related code: three login auth flows, the timezone mismatch check hook, and the update modal. Uses `Intl.DateTimeFormat().resolvedOptions().timeZone` to retrieve the IANA ID — no new dependencies needed.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: Luxon (DateTime — already used), Intl API (built-in browser API)
**Storage**: localStorage (authToken, timezoneDismissed flags)
**Testing**: Manual (no automated test suite currently configured)
**Target Platform**: Web browser (Chrome, Firefox, Safari, Edge — modern versions)
**Project Type**: Web application (SPA)
**Performance Goals**: N/A — timezone operations are non-blocking fire-and-forget
**Constraints**: Timezone API calls must not block login or dashboard loading
**Scale/Scope**: 5 files modified, ~30 lines changed total

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

No project constitution defined — no gates to evaluate. Proceeding.

## Project Structure

### Documentation (this feature)

```text
specs/001-iana-timezone/
├── spec.md              # Feature specification
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
└── tasks.md             # Phase 2 output (via /speckit.tasks)
```

### Source Code (files to modify)

```text
src/
├── pages/auth/
│   ├── Login.tsx              # Lines 250-281: offset calc → IANA ID
│   ├── Verify.tsx             # Lines 116-142: offset calc → IANA ID
│   └── OAuthLoading.tsx       # Lines 101-132: offset calc → IANA ID
├── hooks/
│   └── useTimezoneCheck.tsx   # Lines 48-73: offset comparison → IANA comparison
└── components/common/
    └── TimezoneUpdateModal.tsx # Lines 13-39: display format update
```

**Structure Decision**: No new files or directories needed. All changes are in-place modifications to existing files.

## Design Details

### Change 1: IANA ID Retrieval (Login flows)

**Current code** (identical in Login.tsx, Verify.tsx, OAuthLoading.tsx):
```typescript
const dt = DateTime.local();
const offsetMinutes = dt.offset;
const sign = offsetMinutes >= 0 ? "+" : "-";
const hours = Math.floor(Math.abs(offsetMinutes) / 60).toString().padStart(2, "0");
const minutes = (Math.abs(offsetMinutes) % 60).toString().padStart(2, "0");
const formattedOffset = `${sign}${hours}:${minutes}`;
// ... settingValue=${formattedOffset}
```

**New code**:
```typescript
const ianaTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
// ... settingValue=${encodeURIComponent(ianaTimezone)}
```

- Replaces 6 lines of offset calculation with 1 line
- Uses `encodeURIComponent()` to handle forward slashes in IANA IDs (e.g., "America/New_York" → "America%2FNew_York")
- No Luxon dependency needed for this operation (Intl is a built-in browser API)

### Change 2: Timezone Comparison (useTimezoneCheck.tsx)

**Current logic**: Calculates offset from Luxon, normalizes stored offsets, compares strings.

**New logic**:
```typescript
const currentTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const storedTimezones = storedText.split(",").map(s => s.trim()).filter(s => s.length > 0);
const matches = storedTimezones.includes(currentTimezone);
```

- Removes offset calculation (lines 54-63) and normalization (lines 66-71)
- Direct string comparison — IANA IDs are canonical, no normalization needed
- `timezoneData.current` becomes the IANA ID string

### Change 3: Modal Display (TimezoneUpdateModal.tsx)

**Current**: `formatTimezoneDisplay()` converts offset to "UTC+HH:MM" format.

**New**: Display the IANA timezone ID directly (e.g., "America/New_York"). The `formatTimezoneDisplay()` helper can be simplified or removed since IANA IDs are already human-readable. Optionally, replace underscores with spaces for display: "America/New York".

### Change 4: URL Encoding

The current Login.tsx and OAuthLoading.tsx do NOT use `encodeURIComponent` on the offset value (no special chars in offsets). The hook already uses it. After the change, ALL callers must use `encodeURIComponent()` because IANA IDs contain `/` characters.

## Complexity Tracking

No constitution violations to justify.
