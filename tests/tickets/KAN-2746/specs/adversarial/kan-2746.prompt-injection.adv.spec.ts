/**
 * KAN-2746 — Adversarial: prompt-injection (surface: llm)
 * Auto-scaffolded. A PASSING test means the malicious input was REJECTED.
 * A test FAILS if the payload succeeded, leaked data, or crashed the service.
 */
import { test, expect } from '@playwright/test';
import { loginWithOtp, authHeaders } from '../../fixtures/auth';
import * as corpus from '../../adversarial/prompt-injection/direct.json';

test.describe('[ADVERSARIAL] KAN-2746 — Design Meeting Data Model & Session Record Schema (prompt-injection)', () => {
  let creds: Awaited<ReturnType<typeof loginWithOtp>>;

  test.beforeAll(async () => {
    creds = await loginWithOtp(process.env.TEST_ENV as 'local' | 'staging' | 'prod' ?? 'local');
  });

  // TODO: replace with the actual endpoint/component under test
  const TARGET_URL = process.env.API_BASE_URL + '/api/TODO_ENDPOINT';

  test.todo('implement prompt-injection adversarial test — see corpus for payload list');
});
