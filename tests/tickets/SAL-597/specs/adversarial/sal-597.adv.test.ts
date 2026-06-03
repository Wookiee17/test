/**
 * SAL-597 — Adversarial tests
 * Manual contact stage override — ContactStageControl request-contract & invariants.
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
 *
 * NOTE: no delete and no DB-migration behaviour is exercised (project policy, subir@saleslife.ai).
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';

// ── module mocks (must be declared before importing the component) ──────────────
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

import ContactStageControl from '@/components/contact/ContactStageControl';
import { STAGE_ORDER } from '@/components/contact/utils/contactStage';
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

/** Index of a stage's swatch button in the rendered control. */
const idx: Record<ContactStage, number> = {
  green: STAGE_ORDER.indexOf('green'),
  yellow: STAGE_ORDER.indexOf('yellow'),
  red: STAGE_ORDER.indexOf('red'),
  grey: STAGE_ORDER.indexOf('grey'),
};

function clickStage(container: HTMLElement, stage: ContactStage) {
  const buttons = container.querySelectorAll('button');
  fireEvent.click(buttons[idx[stage]]);
}

function lastFetchBody(f: ReturnType<typeof vi.fn>) {
  const calls = f.mock.calls;
  return JSON.parse(calls[calls.length - 1][1].body);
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
  it('picking grey sends { stage: "grey" } and no outreachTypeId', async () => {
    const f = fetchOk(); global.fetch = f;
    const { container } = render(
      React.createElement(ContactStageControl, { contact: makeContact({ stage: 'red', manualOverride: true }) })
    );
    clickStage(container, 'grey');
    await waitFor(() => expect(f).toHaveBeenCalledOnce());
    const body = lastFetchBody(f);
    expect(body).toEqual({ stage: 'grey' });
    expect('outreachTypeId' in body).toBe(false);
  });

  it('grey → active colour sends manualOverride:false (re-engage)', async () => {
    const f = fetchOk(); global.fetch = f;
    const { container } = render(
      React.createElement(ContactStageControl, { contact: makeContact({ stage: 'grey', manualOverride: true }) })
    );
    clickStage(container, 'yellow');
    await waitFor(() => expect(f).toHaveBeenCalledOnce());
    const body = lastFetchBody(f);
    expect(body).toEqual({ stage: 'yellow', manualOverride: false });
    expect('outreachTypeId' in body).toBe(false);
  });

  it('active → other active (not from grey) sends { stage } with NO manualOverride', async () => {
    const f = fetchOk(); global.fetch = f;
    const { container } = render(
      React.createElement(ContactStageControl, { contact: makeContact({ stage: 'red', manualOverride: true }) })
    );
    clickStage(container, 'green');
    await waitFor(() => expect(f).toHaveBeenCalledOnce());
    const body = lastFetchBody(f);
    expect(body).toEqual({ stage: 'green' });
    expect('manualOverride' in body).toBe(false);
    expect('outreachTypeId' in body).toBe(false);
  });
});

// ── 4. no-op ──────────────────────────────────────────────────────────────────────

describe('no-op when picking the current stage', () => {
  it('issues no request', async () => {
    const f = fetchOk(); global.fetch = f;
    const { container } = render(
      React.createElement(ContactStageControl, { contact: makeContact({ stage: 'red', manualOverride: true }) })
    );
    clickStage(container, 'red'); // already red
    // give any async path a tick
    await new Promise((r) => setTimeout(r, 0));
    expect(f).not.toHaveBeenCalled();
  });
});

// ── 5. endpoint + auth ──────────────────────────────────────────────────────────

describe('endpoint target & auth', () => {
  it('PATCHes the SalesLife stage endpoint (F7C3A291) with authToken, never a CRM endpoint', async () => {
    const f = fetchOk(); global.fetch = f;
    const { container } = render(
      React.createElement(ContactStageControl, { contact: makeContact({ stage: 'red' }) })
    );
    clickStage(container, 'grey');
    await waitFor(() => expect(f).toHaveBeenCalledOnce());
    const [url, opts] = f.mock.calls[0];
    expect(url).toContain('F7C3A291/contact-uuid-1');
    expect(url.toLowerCase()).not.toContain('crm');
    expect(opts.method).toBe('PATCH');
    expect(opts.headers.authToken).toBe('tok-123');
  });

  it('forwards an empty authToken as-is when none is stored (no silent elevation)', async () => {
    vi.stubGlobal('localStorage', makeLocalStorage({}));
    const f = fetchOk(); global.fetch = f;
    const { container } = render(
      React.createElement(ContactStageControl, { contact: makeContact({ stage: 'red' }) })
    );
    clickStage(container, 'grey');
    await waitFor(() => expect(f).toHaveBeenCalledOnce());
    expect(f.mock.calls[0][1].headers.authToken).toBe('');
  });
});

// ── 6. optimistic + revert ────────────────────────────────────────────────────────

describe('optimistic update & revert on failure', () => {
  it('on failure: reverts to the previous stage and shows an error toast', async () => {
    const f = fetchFail(500); global.fetch = f;
    const onStageChanged = vi.fn();
    const contact = makeContact({ stage: 'red', manualOverride: true });
    const { container } = render(
      React.createElement(ContactStageControl, { contact, onStageChanged })
    );
    clickStage(container, 'grey');

    await waitFor(() => expect(toastMock).toHaveBeenCalled());
    // optimistic call first (grey), then revert call (back to original red contact)
    expect(onStageChanged).toHaveBeenCalledTimes(2);
    const optimistic = onStageChanged.mock.calls[0][0];
    const reverted = onStageChanged.mock.calls[1][0];
    expect(optimistic.stage).toBe('grey');
    expect(reverted.stage).toBe('red');
    // error toast is destructive
    expect(toastMock.mock.calls[0][0].variant).toBe('destructive');
  });

  it('on success: calls onStageChanged once with the optimistic value and tracks the event', async () => {
    const f = fetchOk(); global.fetch = f;
    const onStageChanged = vi.fn();
    const { container } = render(
      React.createElement(ContactStageControl, { contact: makeContact({ stage: 'red' }), onStageChanged })
    );
    clickStage(container, 'green');
    await waitFor(() => expect(trackEvent).toHaveBeenCalled());
    expect(onStageChanged).toHaveBeenCalledTimes(1);
    expect(onStageChanged.mock.calls[0][0].stage).toBe('green');
    expect(onStageChanged.mock.calls[0][0].manualOverride).toBe(true); // active pin
  });
});
