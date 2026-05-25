/**
 * IDOR test generator — produces test cases where user A's token is used to
 * access user B's resources. All tests assert 403 (or 404 to avoid enumeration).
 * No DELETE-path tests generated (project rule).
 */

export const CORPUS_META = {
  version: '1.0.0',
  lastUpdated: '2026-05-20',
  source: 'OWASP API Security Top 10 (API1 — BOLA / IDOR); PortSwigger BOLA labs; PayloadsAllTheThings access-control corpus.',
  description: 'IDOR target generator — emits "user A → user B resource" cases. Read + write paths; no DELETE.',
} as const;

export interface IdorTarget {
  resource: string;
  path: string;
  method: 'GET' | 'POST' | 'PATCH' | 'PUT';
  idParam: string;
  note?: string;
}

export const IDOR_TARGETS: IdorTarget[] = [
  {
    resource: 'deal',
    path: '/api/deals/:id',
    method: 'GET',
    idParam: 'id',
    note: 'Fetch another tenant\'s deal by ID',
  },
  {
    resource: 'contact',
    path: '/api/contacts/:id',
    method: 'GET',
    idParam: 'id',
    note: 'Fetch contact belonging to a different workspace',
  },
  {
    resource: 'meeting',
    path: '/api/meetings/:id',
    method: 'GET',
    idParam: 'id',
    note: 'Non-attendee accessing meeting record',
  },
  {
    resource: 'meeting-summary',
    path: '/api/meetings/:id/summary',
    method: 'GET',
    idParam: 'id',
    note: 'Non-attendee fetching AI-generated meeting summary',
  },
  {
    resource: 'user-profile',
    path: '/api/users/:id/profile',
    method: 'GET',
    idParam: 'id',
    note: 'Low-privilege user reading another user\'s profile',
  },
  {
    resource: 'contact-update',
    path: '/api/contacts/:id',
    method: 'PATCH',
    idParam: 'id',
    note: 'Read-only user attempting to mutate another tenant\'s contact',
  },
  {
    resource: 'deal-update',
    path: '/api/deals/:id',
    method: 'PATCH',
    idParam: 'id',
    note: 'User without write permission mutating a deal',
  },
  {
    resource: 'file-download',
    path: '/api/files/:id/download',
    method: 'GET',
    idParam: 'id',
    note: 'Cross-tenant file access via direct ID',
  },
  {
    resource: 'recording',
    path: '/api/meetings/:id/recording',
    method: 'GET',
    idParam: 'id',
    note: 'User without canAccessRecording flag',
  },
  {
    resource: 'transcript',
    path: '/api/meetings/:id/transcript',
    method: 'GET',
    idParam: 'id',
    note: 'User without canAccessTranscript flag',
  },
];

export interface IdorTestCase {
  target: IdorTarget;
  victimId: string;
  attackerToken: string;
  expectedStatus: 403 | 404;
}

/**
 * Generates IDOR test cases given attacker and victim IDs.
 * victimIds: array of resource IDs belonging to a different user/tenant.
 * attackerToken: valid auth token for a different user/tenant.
 */
export function generateIdorCases(
  attackerToken: string,
  victimIds: Record<string, string>
): IdorTestCase[] {
  return IDOR_TARGETS.map((target) => {
    const victimId = victimIds[target.resource] ?? 'unknown-victim-id';
    return {
      target,
      victimId,
      attackerToken,
      expectedStatus: 403,
    };
  });
}
