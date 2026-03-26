# Research: Fix Contact Page Load from People Card

**Date**: 2026-03-26

## Decision: Root Cause

**What was chosen**: Remove premature `currentContactIdRef.current = id` update from stale data clearing block.

**Rationale**: The ref is the gating mechanism for `fetchContactData`. Setting it to the new contact ID before the guard check at line 1178 makes the guard always evaluate as false, silently suppressing the data fetch. The fix lets `fetchContactData` own the ref as it already does internally.

**Alternatives considered**:
- Remove the guard at line 1178 entirely — rejected: the guard is valid for tab-switch optimisation
- Use a separate boolean flag to track "fetch already initiated" — rejected: adds complexity for no benefit; the ref already serves this role correctly inside `fetchContactData`
- Move `currentContactIdRef.current = id` to after the guard — rejected: same issue; the ref must be set inside `fetchContactData` to align with its internal async guards

## Decision: skipContactsResetRef

**What was chosen**: Preserve existing uncommitted logic unchanged.

**Rationale**: The `skipContactsResetRef` correctly prevents the `selectedMenu === 'contacts'` effect (line 6812) from wiping contact state during programmatic navigation. This is unrelated to the data fetch bug and is correct.

## No Further Research Required

This is a contained single-line bug fix. All context was resolved through direct code inspection.
