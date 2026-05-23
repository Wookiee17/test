/**
 * KAN-2759 — Adversarial: rbac (surface: rbac)
 * Auto-scaffolded. A PASSING test means the malicious input was REJECTED.
 * A test FAILS if the payload succeeded, leaked data, or crashed the service.
 */
import { test, expect } from '@playwright/test';
import { loginWithOtp, authHeaders } from '../../../../fixtures/auth';
import * as corpus from '../../../../adversarial/rbac/idor-template';

test.describe('[ADVERSARIAL] KAN-2759 — Unknown/Uninvited Call Participant — Other Attendee Capture & Contact Flow (rbac)', () => {
  let creds: Awaited<ReturnType<typeof loginWithOtp>>;

  test.beforeAll(async () => {
    creds = await loginWithOtp(process.env.TEST_ENV as 'local' | 'staging' | 'prod' ?? 'local');
  });

  // TODO: replace with the actual endpoint/component under test
  const TARGET_URL = process.env.API_BASE_URL + '/api/TODO_ENDPOINT';

  test('IDOR — cannot access another tenant\'s resources', async ({ request }) => {
    // TODO: provide a victim ID from a different tenant
    const victimId = process.env.IDOR_VICTIM_ID ?? 'unknown-victim-id';
    const res = await request.get(
      `${process.env.API_BASE_URL}/api/TODO_RESOURCE/${victimId}`,
      { headers: authHeaders(creds) }
    );
    expect([403, 404]).toContain(res.status());
  });
});
