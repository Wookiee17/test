# Research: Homepage Meeting Join Button

**Branch**: `001-meeting-join-button` | **Date**: 2026-04-21

## R1: Meeting URL Extraction Reuse

**Decision**: Extract `extractMeetingUrl()` and `getMeetingProviderInfo()` from `MeetingDetail.tsx` into a shared `meetingUtils.ts` file.

**Rationale**: These functions are pure utilities with no component dependencies. Extracting them avoids code duplication and ensures consistent URL extraction logic across homepage and meeting detail page.

**Alternatives considered**:
- Copy-paste into MeetingsPanel.tsx — rejected (DRY violation, maintenance burden)
- Import directly from MeetingDetail.tsx — rejected (MeetingDetail.tsx is 4300+ lines, creates unnecessary dependency on a heavy component file)

## R2: Playbook Fetch Strategy

**Decision**: Fetch playbooks directly inside MeetingsPanel using the same API pattern as Dashboard.tsx (`GET /DFF73F59`).

**Rationale**: MeetingsPanel is rendered from two different parents (AskVivi.tsx and AskViviHome.tsx). Neither parent currently passes playbooks. Adding a fetch inside MeetingsPanel keeps the component self-contained and avoids modifying both parent components.

**Alternatives considered**:
- Pass playbooks as props from parent — rejected (requires modifying AskVivi.tsx and AskViviHome.tsx, and Dashboard.tsx's fetchPlaybooks is already far from the rendering site)
- Create a global usePlaybooks hook with TanStack Query — rejected (over-engineering for this feature; the project uses useState + fetch pattern for playbooks, and consistency matters more)
- Create a React Context for playbooks — rejected (CLAUDE.md says "Don't create new Context providers unless absolutely necessary")

## R3: Playbook Picker UI Pattern

**Decision**: When multiple playbooks exist, show a simple dropdown/popover anchored to the Join button. When only one exists, auto-select and proceed.

**Rationale**: Matches the existing MeetingDetail.tsx playbook picker pattern (dropdown with list of playbooks). Keeps UI lightweight for a compact card layout (280px tall container).

**Alternatives considered**:
- Full dialog modal — rejected (too heavy for a quick-join action on the homepage)
- Always auto-select first playbook — rejected (user explicitly requested picker for multiple playbooks)

## R4: Deep Link Construction

**Decision**: Reuse the exact deep link format from MeetingDetail.tsx: `saleslifeaiapp://start?email={email}&token={authToken}&env={envCode}`

**Rationale**: The Mac recorder app expects this exact URL format. Environment code mapping: Production → "P", Staging → "S", Development → "D".

**Alternatives considered**: None — must match existing protocol.

## R5: Backend Recording API Without Navigation

**Decision**: Call `POST /36946D9B?playbookId={id}&meetingId={id}` from the homepage Join button, using the selected playbook ID.

**Rationale**: The API requires a playbook ID. The clarification confirmed: auto-select for single playbook, picker for multiple. If zero playbooks exist, show a toast and still launch the recorder without the API call.

**Alternatives considered**:
- Skip API call entirely from homepage — rejected (user wants full "start listening" functionality)
- Call API without playbook ID — rejected (API requires it per existing implementation)

## R6: AgendaMeeting Data Completeness

**Decision**: The `AgendaMeeting` type from the agenda API already includes `onlinemeetinglink` and `description` fields, which are sufficient for URL extraction.

**Rationale**: Verified in `src/components/askVivi/home/types.ts` — `AgendaMeeting` has `onlinemeetinglink?: string | null` and `description?: string`. No additional API calls needed for meeting link data.

**Alternatives considered**:
- Fetch full meeting details via `/B32B822F` for each meeting — rejected (unnecessary API overhead; agenda data is sufficient)
