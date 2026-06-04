/**
 * SAL-597 — Adversarial tests
 * Manual contact stage override — useContactStageUpdate request-contract & invariants.
 *
 * A PASSING test means the edge case was handled correctly.
 * A FAILING test means a contract/invariant broke.
 *
 * Surfaces tested:
 *   1. Request body per transition (grey / active-pin / re-engage)
 *   2. Re-engage (grey → active) sends manualOverride:false; active pin does NOT
 *   3. outreachTypeId is NEVER sent (deferred scope) on any path
 *   4. No-op: picking the current stage issues no request
 *   5. PATCH targets the SalesLife stage endpoint only (no CRM endpoint), authToken passthrough
 *   6. Optimistic update + revert on failure (prev stage restored, error toast)
 *   7. onSaved (refetch) fires on success, NOT on failure
 *
 * NOTE: no delete and no DB-migration behaviour is exercised (project policy, subir@saleslife.ai).
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

// ── module mocks (declared before importing the hook) ───────────────────────────
const toastMock = vi.fn();
const updateContactInCache = vi.fn(() => Promise.resolve());
const updateContactObject = vi.fn(() => Promise.resolve());
const trackEvent = vi.fn(() => Promise.resolve());

vi.mock('@/components/ui/use-toast', () => ({ toast: (...a: unknown[]) => toastMock(...a) }));
vi.mock('@/utils/indexedDB', () => ({
  updateContactInCache: (...a: unknown[]) => updateContactInCache(...a),
  updateContactObject: (...a: unknown[]) => updateContactObject(...a),
}));
vi.mock('@/utils/tracking', () => ({ trackEvent: (...a: unknown[]) => trackEvent(...a) }));

import { useContactStageUpdate } from '@/components/contact/hooks/useContactStageUpdate';
import type { Contact, ContactStage } from '@/types';

// ── helpers ─────────────────────────────────────────────────────────────────────

function makeContact(overrides: Partial<Contact> = {}): Contact {
  return {
    id: 'contact-uuid-1',
    firstName: 'Ada',
    lastName: 'Lovelace',
    displayName: 'Ada Lovelace',
    email: 'ada@example.com',
    designation: 'CTO',
    linkedin: '',
    isActive: true,
    userId: 'u1',
    orgId: 'o1',
    createdDate: '2026-01-01T00:00:00Z',
    modifiedDate: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

function makeLocalStorage(initial: Record<string, string> = {}) {
  const store: Record<string, string> = { ...initial };
  return {
    getItem: vi.fn((k: string) => store[k] ?? null),
    setItem: vi.fn((k: string, v: string) => { store[k] = String(v); }),
    removeItem: vi.fn((k: string) => { delete store[k]; }),
    clear: vi.fn(() => { Object.keys(store).forEach((k) => delete store[k]); }),
  };
}

function fetchOk() {
  return vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({}) } as Response));
}
function fetchFail(status = 500) {
  return vi.fn(() => Promise.resolve({ ok: false, status } as unknown as Response));
}
function lastBody(f: ReturnType<typeof vi.fn>) {
  const calls = f.mock.calls;
  return JSON.parse(calls[calls.length - 1][1].body);
}

async function select(contact: Contact, picked: ContactStage, opts = {}) {
  const { result } = renderHook(() => useContactStageUpdate(contact, opts));
  await act(async () => { await result.current.selectStage(picked); });
  return result;
}

beforeEach(() => {
  vi.stubGlobal('localStorage', makeLocalStorage({ authToken: 'tok-123' }));
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  toastMock.mockClear();
  updateContactInCache.mockClear();
  updateContactObject.mockClear();
  trackEvent.mockClear();
});

// ── 1–3. request body per transition ─────────────────────────────────────────────

describe('stage-change request body', () => {
  it('picking grey sends { stage: "grey", manualOverride: false } and no outreachTypeId', async () => {
    const f = fetchOk(); global.fetch = f;
    await select(makeContact({ stage: 'red', manualOverride: true }), 'grey');
    const body = lastBody(f);
    expect(body).toEqual({ stage: 'grey', manualOverride: false });
    expect('outreachTypeId' in body).toBe(false);
  });

  it('grey → active colour sends manualOverride:false', async () => {
    const f = fetchOk(); global.fetch = f;
    await select(makeContact({ stage: 'grey', manualOverride: true }), 'yellow');
    const body = lastBody(f);
    expect(body).toEqual({ stage: 'yellow', manualOverride: false });
    expect('outreachTypeId' in body).toBe(false);
  });

  it('active → other active sends { stage, manualOverride:false } and no outreachTypeId', async () => {
    const f = fetchOk(); global.fetch = f;
    await select(makeContact({ stage: 'red', manualOverride: true }), 'green');
    const body = lastBody(f);
    expect(body).toEqual({ stage: 'green', manualOverride: false });
    expect('outreachTypeId' in body).toBe(false);
  });
});

// ── 4. no-op ──────────────────────────────────────────────────────────────────────

describe('no-op when picking the current stage', () => {
  it('issues no request', async () => {
    const f = fetchOk(); global.fetch = f;
    await select(makeContact({ stage: 'red', manualOverride: true }), 'red');
    expect(f).not.toHaveBeenCalled();
  });
});

// ── 5. endpoint + auth ──────────────────────────────────────────────────────────

describe('endpoint target & auth', () => {
  it('PATCHes the SalesLife stage endpoint (F7C3A291) with authToken, never a CRM endpoint', async () => {
    const f = fetchOk(); global.fetch = f;
    await select(makeContact({ stage: 'red' }), 'grey');
    const [url, opts] = f.mock.calls[0];
    expect(url).toContain('F7C3A291/contact-uuid-1');
    expect(url.toLowerCase()).not.toContain('crm');
    expect(opts.method).toBe('PATCH');
    expect(opts.headers.authToken).toBe('tok-123');
  });

  it('forwards an empty authToken as-is when none is stored (no silent elevation)', async () => {
    vi.stubGlobal('localStorage', makeLocalStorage({}));
    const f = fetchOk(); global.fetch = f;
    await select(makeContact({ stage: 'red' }), 'grey');
    expect(f.mock.calls[0][1].headers.authToken).toBe('');
  });
});

// ── 6–7. optimistic + revert + refetch ────────────────────────────────────────────

describe('optimistic update, revert, and refetch', () => {
  it('on failure: reverts to the previous stage, shows error toast, does NOT refetch', async () => {
    const f = fetchFail(500); global.fetch = f;
    const onStageChanged = vi.fn();
    const onSaved = vi.fn();
    await select(makeContact({ stage: 'red', manualOverride: true }), 'grey', { onStageChanged, onSaved });

    expect(toastMock).toHaveBeenCalled();
    expect(toastMock.mock.calls[0][0].variant).toBe('destructive');
    // optimistic (grey) then revert (back to red)
    expect(onStageChanged).toHaveBeenCalledTimes(2);
    expect(onStageChanged.mock.calls[0][0].stage).toBe('grey');
    expect(onStageChanged.mock.calls[1][0].stage).toBe('red');
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('on success: optimistic onStageChanged once, refetch via onSaved, and tracks the event', async () => {
    const f = fetchOk(); global.fetch = f;
    const onStageChanged = vi.fn();
    const onSaved = vi.fn();
    await select(makeContact({ stage: 'red' }), 'green', { onStageChanged, onSaved });

    expect(onStageChanged).toHaveBeenCalledTimes(1);
    expect(onStageChanged.mock.calls[0][0].stage).toBe('green');
    expect(onStageChanged.mock.calls[0][0].manualOverride).toBe(false); // active stage → manualOverride:false
    expect(onSaved).toHaveBeenCalledTimes(1); // refetch fired
    expect(trackEvent).toHaveBeenCalled();
  });
});
