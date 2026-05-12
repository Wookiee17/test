# Research: Meeting UI Fixes & Improvements

**Date**: 2026-04-23 | **Feature**: 001-meeting-ui-fixes

---

## Summary

No external unknowns to research. All decisions are based on direct codebase analysis of the three modified files.

---

## Finding 1 — End Time Field

**Decision**: Use `meeting.endtime` (already in `MeetingModel`) directly; format with the same `toLocaleTimeString` options as start time.

**Rationale**: `endtime` is present in `MeetingModel`, populated by the meetings API, and stored as ISO 8601. It just isn't currently rendered.

**`PastMeetingEvent.end` field**: Also present (`end: string`) — covers the past meeting card case.

---

## Finding 2 — Join Meeting Button Location

**Decision**: The "Join Meeting" UI is a single `<button>` in the meeting header (alongside date/time metadata), NOT a separate card below. Confirmed via user screenshot and codebase inspection (MeetingDetail.tsx line ~2109).

**Rationale**: The user's screenshot showed the button in the header area with date/time. Replace the single button with two side-by-side buttons at the same DOM location.

---

## Finding 3 — SAL-102 Disable Logic

**Decision**: Inspect `disabled` and tooltip props on the current "Join Meeting" button at line ~2109 before replacing. Apply identical conditions to both new "Listen" and "Join" buttons.

**Rationale**: SAL-102 was committed as `90a2f854` and is already on `develop`. The disable logic (outside 15-min window) must be preserved for both new buttons identically.

---

## Finding 4 — Stale Meeting Selection Mechanism

**Decision**: Add a `useEffect` in `Dashboard.tsx` watching `location.pathname`. Clear `selectedManageMeeting` to `null` when pathname does NOT start with `/m`.

**Rationale**: `useLocation` is already imported and used in Dashboard.tsx (line 297). The `location.pathname` pattern is already used for other route checks (line 1397, line 799). This approach is consistent with existing patterns and adds zero new dependencies.

**Alternatives considered**:
- Clearing on `selectedMenu` change — already partially attempted (line 7043) but doesn't cover direct URL navigation
- Using React Router `<Navigate>` or route loaders — over-engineered for this simple state reset

---

## Finding 5 — Past Meeting Card Background

**Decision**: Change `bg-muted` to `bg-card` at MeetingDetail.tsx line ~339.

**Rationale**: Confirmed by codebase exploration. Other detail cards in the same view use `bg-card`. `bg-muted` creates a gray background that stands out from the surrounding card surfaces.

---

## Finding 6 — Success Stories & Sound Bites API Status

**Decision**: Both are already API-driven. Verification pass only during implementation.

**Rationale**:
- `SoundBitesCard.tsx`: Fetches from `/420A005A` (all phrases) and `/1347ACBC` (company-specific) — confirmed in codebase exploration
- `SuccessStoriesCard.tsx`: Also confirmed API-fetching (not hardcoded)
- Empty state behavior: Verify during implementation; add if missing
