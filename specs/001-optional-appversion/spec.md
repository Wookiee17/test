# Feature Specification: Optional appVersion Query Parameter

**Feature Branch**: `001-optional-appversion`
**Created**: 2026-04-10
**Status**: Draft
**Input**: User description: "Make `appVersion` an optional query parameter on all frontend API calls. Currently passed as `appVersion=2.1.0`, it should remain supported but callers can omit it without breaking anything."

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - API Calls Without appVersion Still Succeed (Priority: P1)

A developer or the application makes any of the 27 supported API calls without including the `appVersion` query parameter. The server accepts the request and responds successfully — the same as it would if `appVersion=2.1.0` were present.

**Why this priority**: This is the core behavior change. Every other story depends on omitting the parameter being safe. Without this, no other story can be validated.

**Independent Test**: Make one representative API call (e.g., Create Contact) without `appVersion` — if it returns a valid success response, the MVP is demonstrated.

**Acceptance Scenarios**:

1. **Given** the app sends a Create Contact request without `appVersion`, **When** the server receives the request, **Then** the contact is created and a success response is returned.
2. **Given** the app sends a Delete Company request without `appVersion`, **When** the server receives the request, **Then** the company is deleted and a success response is returned.
3. **Given** the app sends a Search Company request without `appVersion`, **When** the server receives the request, **Then** matching companies are returned with a 200 response.

---

### User Story 2 - Existing Calls With appVersion Continue to Work (Priority: P1)

Existing API calls that still include `appVersion=2.1.0` continue to work exactly as before. No regression is introduced. Callers that already pass the parameter are unaffected.

**Why this priority**: Backward compatibility is non-negotiable. This change must be fully additive — nothing should break for existing call sites.

**Independent Test**: Run any pre-existing API call that includes `appVersion=2.1.0` and confirm it returns the same response as it did before this change.

**Acceptance Scenarios**:

1. **Given** a Create Contact call that includes `appVersion=2.1.0`, **When** it is sent, **Then** the response is identical to pre-change behavior.
2. **Given** an Update Email Template call with `appVersion=2.1.0`, **When** it is sent, **Then** the template is updated with no error.
3. **Given** any of the 27 affected endpoints called with `appVersion=2.1.0`, **When** the request is processed, **Then** behavior is unchanged from the current production state.

---

### User Story 3 - All 27 Endpoints Accept Optional Parameter (Priority: P2)

All 27 endpoints listed in the feature scope accept or ignore the absence of `appVersion`. No endpoint rejects a request solely because `appVersion` is missing.

**Why this priority**: Completeness matters for consistency, but can be validated endpoint-by-endpoint after the core story (US1) is proven.

**Independent Test**: Call each of the 27 endpoints once without `appVersion` and confirm all return non-error responses.

**Acceptance Scenarios**:

1. **Given** a Create Prompt call without `appVersion`, **When** processed, **Then** the prompt is created successfully.
2. **Given** a Send LinkedIn DM call without `appVersion`, **When** processed, **Then** the DM is queued/sent successfully.
3. **Given** a Create Soundbite call without `appVersion`, **When** processed, **Then** the soundbite is created successfully.

---

### Edge Cases

- What happens when `appVersion` is present but empty (`appVersion=`)? Server should treat it the same as omitted (no validation error).
- What happens when `appVersion` contains an unexpected value (e.g., `appVersion=999.0.0`)? Existing behavior is unchanged; the parameter is optional and its value is not enforced.
- What happens if a caller passes `appVersion` alongside other query parameters? Unrelated parameters are unaffected; `appVersion` remains independent.

---

## Clarifications

### Session 2026-04-10

- Q: What action should the frontend take for `appVersion` going forward? → A: Read version from `src/version.ts` (e.g., `1.3.14`) and pass it dynamically as `appVersion` in all 27 API calls — replacing any previously hardcoded value.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The frontend MUST read the application version from `src/version.ts` and pass it as the `appVersion` query parameter on all 27 listed API calls — replacing any previously hardcoded version string.
- **FR-002**: The system MUST accept all 27 listed API endpoints when called without the `appVersion` query parameter and return a successful response.
- **FR-003**: The system MUST continue to accept all 27 listed API endpoints when called with any valid `appVersion` value and behave identically to current behavior.
- **FR-004**: No endpoint MUST reject a request with a 4xx or 5xx error solely because `appVersion` is absent.
- **FR-005**: The `appVersion` value passed by the frontend MUST reflect the version exported from `src/version.ts` (e.g., `1.3.14`), not a hardcoded string.
- **FR-006**: The feature applies to all 27 endpoints across Contact (4), Company (4), Email Templates (5), Prompts (6), Prompt Version (2), Prompt Type (1), LinkedIn DM (1), Success Story (1), and Soundbite (1) domains.

### Affected Endpoints

| Domain          | Operation                     | Method | Endpoint ID |
|-----------------|-------------------------------|--------|-------------|
| Contact         | Create Contact                | POST   | 29E47320    |
| Contact         | Update Contact                | PUT    | 1DD34893    |
| Contact         | Delete Contact                | DELETE | 374EAE39    |
| Contact         | Create or Get Existing        | POST   | 8D1FD405    |
| Company         | Create Company                | POST   | 43523E35    |
| Company         | Update Company                | PUT    | D084B87D    |
| Company         | Delete Company                | DELETE | B16D1E38    |
| Company         | Search Company Basic          | GET    | 1A2B3C4D    |
| Email Template  | Create Email Template         | POST   | ET1A2B3C    |
| Email Template  | Update Email Template         | PUT    | ET4D5E6F    |
| Email Template  | Set Version Live              | PUT    | ETV2B3C4    |
| Email Template  | Delete Email Template         | DELETE | ET5E6F7G    |
| Email Template  | Update Default Email Template | PUT    | DET4D5E6    |
| Email Template  | Delete Default Email Template | DELETE | DET5E6F7    |
| Prompt          | Create Prompt                 | POST   | F6G7H8I9    |
| Prompt          | Update Prompt                 | PUT    | I9J0K1L2    |
| Prompt          | Delete Prompt                 | DELETE | J0K1L2M3    |
| Prompt          | Clone Prompt                  | POST   | K1L2M3N4    |
| Prompt          | Set Prompt Live               | PUT    | PLIVE1A2    |
| Prompt          | Set Prompt Org-Wide           | PUT    | PORG1A2     |
| Prompt Version  | Create Prompt Version         | POST   | L2M3N4O5    |
| Prompt Version  | Set Live Prompt Version       | PUT    | O5P6Q7R8    |
| Prompt Version  | Delete Prompt Version         | DELETE | P6Q7R8S9    |
| Prompt Type     | Create Prompt Type            | POST   | EE619E3E    |
| LinkedIn        | Send LinkedIn DM              | POST   | 0B743D99    |
| Success Story   | Create Success Story          | POST   | DDD97359    |
| Soundbite       | Create Soundbite              | POST   | 87DA9B36    |

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All 27 affected endpoints respond successfully (non-4xx, non-5xx) when called without `appVersion`, verified by smoke test on each endpoint.
- **SC-002**: Zero regressions — all 27 endpoints called with `appVersion=2.1.0` return the same response as before this change.
- **SC-003**: No changes are required at any existing call site that currently passes `appVersion`; the change is purely additive.
- **SC-004**: The change is validated across all 9 endpoint domains with 100% endpoint coverage.

---

## Assumptions

- The `appVersion` parameter is consumed server-side; this spec concerns only what the frontend sends (or omits).
- "Existing behavior unchanged" means the server's response body, status code, and side effects remain identical when `appVersion` is present.
- The version value comes from `src/version.ts` (e.g., `1.3.14`); any previously hardcoded version string in API calls will be replaced by this dynamic import.
- All 27 endpoints are reachable via the same frontend API utility layer and can be updated consistently.
- No authentication or authorization logic is tied to the presence or value of `appVersion`.
