import { config } from "@/config/env";
import { API_ENDPOINTS } from "@/lib/utils";
import { captureApiError } from "@/utils/errorTracking";

// SAL-435 — POST /F4A3B8C2 create-Other-Attendee endpoint.
// One endpoint, three request body shapes. Frontend selects the path by
// shape (no path query param). Contract: specs/017-other-attendee-capture/
// contracts/F4A3B8C2.md.

export interface AddOtherAttendeePathA {
  eventId: string;
  contactId: string;
}

export interface AddOtherAttendeePathB {
  eventId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  linkedinUrl?: string;
}

export interface AddOtherAttendeePathC {
  eventId: string;
  firstName: string;
  lastName?: string;
  linkedinUrl?: string;
}

export type AddOtherAttendeeRequest =
  | AddOtherAttendeePathA
  | AddOtherAttendeePathB
  | AddOtherAttendeePathC;

export type AddOtherAttendeePath = "A" | "B" | "C";

export interface AddOtherAttendeeResponse {
  contactId: string;
  attendeeId: string;
  isContactNew: boolean;
}

// Form state shape used by selectPath. Mirrors what AddOtherAttendeeDialog holds.
export interface OtherAttendeeFormState {
  selectedExistingContactId?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  linkedinUrl?: string;
}

// Decide which Path (A/B/C) to send based on the dialog's current form state.
// Rule (spec FR-010, FR-013, FR-014):
//   1. selectedExistingContactId set → Path A (link existing).
//   2. else email present → Path B (find-or-create by email).
//   3. else → Path C (name-only). firstName required (form prevents submit otherwise).
// Returns undefined when the form is in an unsubmittable state (e.g. Path C
// chosen but firstName empty after trim) — caller must keep Save disabled.
export function selectPath(
  state: OtherAttendeeFormState
): AddOtherAttendeePath | undefined {
  if (state.selectedExistingContactId) return "A";
  const email = state.email?.trim();
  if (email) return "B";
  const firstName = state.firstName?.trim();
  if (firstName) return "C";
  return undefined;
}

// Build the wire request body for a given form state. Omits undefined optionals
// so the JSON body is minimal and matches the contract examples verbatim.
export function buildRequestBody(
  eventId: string,
  state: OtherAttendeeFormState
): AddOtherAttendeeRequest {
  const path = selectPath(state);
  if (!path) {
    throw new Error(
      "Cannot build request body: form state has neither a selected contact, an email, nor a first name."
    );
  }

  if (path === "A") {
    return { eventId, contactId: state.selectedExistingContactId! };
  }

  const firstName = state.firstName?.trim() || undefined;
  const lastName = state.lastName?.trim() || undefined;
  const linkedinUrl = state.linkedinUrl?.trim() || undefined;

  if (path === "B") {
    const email = state.email!.trim();
    const body: AddOtherAttendeePathB = { eventId, email };
    if (firstName) body.firstName = firstName;
    if (lastName) body.lastName = lastName;
    if (linkedinUrl) body.linkedinUrl = linkedinUrl;
    return body;
  }

  // path === "C"
  const body: AddOtherAttendeePathC = { eventId, firstName: firstName! };
  if (lastName) body.lastName = lastName;
  if (linkedinUrl) body.linkedinUrl = linkedinUrl;
  return body;
}

export type AddOtherAttendeeErrorKind =
  | "bad_request"
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "rate_limited"
  | "server_error"
  | "network";

export class AddOtherAttendeeError extends Error {
  kind: AddOtherAttendeeErrorKind;
  status?: number;
  constructor(kind: AddOtherAttendeeErrorKind, message: string, status?: number) {
    super(message);
    this.kind = kind;
    this.status = status;
  }
}

function mapStatusToErrorKind(status: number): AddOtherAttendeeErrorKind {
  if (status === 400) return "bad_request";
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404) return "not_found";
  if (status === 409) return "conflict";
  if (status === 429) return "rate_limited";
  if (status >= 500) return "server_error";
  return "server_error";
}

export async function createOtherAttendee(
  body: AddOtherAttendeeRequest
): Promise<AddOtherAttendeeResponse> {
  const authToken = localStorage.getItem("authToken") || "";
  const url = `${config.apis.main}/${API_ENDPOINTS.CREATE_OTHER_ATTENDEE}`;

  const startTime = Date.now();
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        authToken,
      },
      body: JSON.stringify(body),
    });
  } catch (err) {
    captureApiError({ endpoint: `/${API_ENDPOINTS.CREATE_OTHER_ATTENDEE}`, httpStatus: 0, responseTimeMs: Date.now() - startTime, errorMessage: err instanceof Error ? err.message : "Network request failed" });
    throw new AddOtherAttendeeError(
      "network",
      err instanceof Error ? err.message : "Network request failed"
    );
  }

  // 409 is treated as idempotent-success by the caller: an attendee already
  // exists on this event. We surface it as an error here so the caller can
  // detect and recover (re-fetch meeting, close dialog) without creating a
  // duplicate row.
  if (response.status === 409) {
    captureApiError({ endpoint: `/${API_ENDPOINTS.CREATE_OTHER_ATTENDEE}`, httpStatus: 409, responseTimeMs: Date.now() - startTime, errorMessage: "Attendee already linked" });
    throw new AddOtherAttendeeError(
      "conflict",
      "Attendee is already linked to this event.",
      409
    );
  }

  if (!response.ok) {
    const kind = mapStatusToErrorKind(response.status);
    if (response.status >= 500 || response.status === 0) {
      captureApiError({ endpoint: `/${API_ENDPOINTS.CREATE_OTHER_ATTENDEE}`, httpStatus: response.status, responseTimeMs: Date.now() - startTime });
    }
    throw new AddOtherAttendeeError(
      kind,
      `Create-Other-Attendee failed: ${response.status} ${response.statusText}`,
      response.status
    );
  }

  return (await response.json()) as AddOtherAttendeeResponse;
}
