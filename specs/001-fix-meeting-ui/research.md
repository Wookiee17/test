# Research: Meeting Page UI Fixes

**Branch**: `001-fix-meeting-ui` | **Date**: 2026-04-21

## Decision 1: Which classes to change in MeetingList.tsx

**Decision**: Change only `text-xs` → `text-sm` on the `<h3>` meeting subject element (line ~568).

**Rationale**:
- Card padding (`px-4 py-3`) and gap (`gap-3`) already match `ContactListSimple.tsx` — confirmed by direct file inspection.
- The only visual discrepancy is the title font size: contact uses `text-sm`, meeting uses `text-xs`.
- Secondary text (`text-xs text-muted-foreground`) is consistent across both — no change needed.
- `leading-tight` and `truncate` on the subject element should be retained as-is.

**Alternatives considered**:
- Changing `space-y-1.5` to `mt-1`/`mt-2` pattern (contact style) — rejected: `space-y-1.5` achieves similar visual spacing and changing it risks breaking layout.
- Changing calendar icon to round avatar — rejected per clarification (B): calendar widget preserves date-at-a-glance value.

## Decision 2: Scope boundary

**Decision**: Single file — `src/components/meetings/MeetingList.tsx` only.

**Rationale**: `MeetingDetail.tsx` is explicitly out of scope per spec FR-007. No other files reference the meeting list card typography. Zero blast radius.

**Alternatives considered**: None — scope is unambiguous.

## Decision 3: No data-model.md or contracts/ needed

**Decision**: Skip `data-model.md` and `contracts/` artifacts.

**Rationale**: This is a pure CSS class change. No data entities, no API contracts, no external interfaces are involved.
