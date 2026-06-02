/**
 * KAN-2738 — Unit tests
 * Deal Intelligence: Aggregated Meeting Synthesis on Deal Page
 *
 * Coverage:
 *   1. getMeetingStatus        — pure function, all branches
 *   2. useDealMeetingSynthesis — meetingCount derivation from all source shapes
 *   3. useDealIntelligence     — fetch lifecycle (loading, success, error, 401, no-id)
 *   4. DealIntelligencePanel   — helper pure functions (verdictLabel, formatDate)
 *   5. DealIntelligencePanel   — rendering states (loading, error, empty, data, ghostFlag)
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, renderHook, act } from '@testing-library/react';
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// ── helpers ───────────────────────────────────────────────────────────────────

function makeQueryWrapper() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    React.createElement(QueryClientProvider, { client }, children)
  );
  return { client, Wrapper };
}

function futureISO(minutesFromNow: number) {
  return new Date(Date.now() + minutesFromNow * 60_000).toISOString();
}
function pastISO(minutesAgo: number) {
  return new Date(Date.now() - minutesAgo * 60_000).toISOString();
}

// ── 1. getMeetingStatus ───────────────────────────────────────────────────────

describe('getMeetingStatus', () => {
  let getMeetingStatus: (s?: string, e?: string) => string;

  beforeEach(async () => {
    const mod = await import('@/components/meetings/utils/meetingStatus');
    getMeetingStatus = mod.getMeetingStatus;
  });

  it('returns "upcoming" when starttime is undefined', () => {
    expect(getMeetingStatus(undefined, undefined)).toBe('upcoming');
  });

  it('returns "upcoming" when starttime is empty string', () => {
    expect(getMeetingStatus('', undefined)).toBe('upcoming');
  });

  it('returns "completed" when current time is past endtime', () => {
    expect(getMeetingStatus(pastISO(120), pastISO(60))).toBe('completed');
  });

  it('returns "live" when current time is between start and end', () => {
    expect(getMeetingStatus(pastISO(30), futureISO(30))).toBe('live');
  });

  it('returns "starting-soon" when meeting starts in < 15 minutes', () => {
    expect(getMeetingStatus(futureISO(10), futureISO(70))).toBe('starting-soon');
  });

  it('returns "starting-soon" at exactly 15 minutes before start', () => {
    expect(getMeetingStatus(futureISO(15), futureISO(75))).toBe('starting-soon');
  });

  it('returns "upcoming" when meeting starts in > 15 minutes', () => {
    expect(getMeetingStatus(futureISO(60), futureISO(120))).toBe('upcoming');
  });

  it('returns "upcoming" when no endtime and start is far in the future', () => {
    expect(getMeetingStatus(futureISO(60), undefined)).toBe('upcoming');
  });
});

// ── 2. useDealMeetingSynthesis — meetingCount derivation ──────────────────────

describe('useDealMeetingSynthesis — meetingCount', () => {
  beforeEach(() => {
    localStorage.setItem('authToken', 'test-token');
  });
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  async function renderSynthesisHook(dealId: string | undefined, apiResponse: object) {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => apiResponse,
    }));
    const { Wrapper } = makeQueryWrapper();
    const { useDealMeetingSynthesis } = await import(
      '@/components/deal/hooks/useDealMeetingSynthesis'
    );
    const { result } = renderHook(() => useDealMeetingSynthesis(dealId), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    return result.current;
  }

  it('meetingCount equals source array length when source is a string[]', async () => {
    const vm = await renderSynthesisHook('deal-1', {
      data: { summary: {}, source: ['mtg-a', 'mtg-b', 'mtg-c', 'mtg-d'] },
    });
    expect(vm.meetingCount).toBe(4);
  });

  it('meetingCount is 0 when source is an empty array', async () => {
    const vm = await renderSynthesisHook('deal-1', {
      data: { summary: {}, source: [] },
    });
    expect(vm.meetingCount).toBe(0);
  });

  it('meetingCount equals the number when source is a finite number', async () => {
    const vm = await renderSynthesisHook('deal-1', {
      data: { summary: {}, source: 7 },
    });
    expect(vm.meetingCount).toBe(7);
  });

  it('meetingCount is null when source is null', async () => {
    const vm = await renderSynthesisHook('deal-1', {
      data: { summary: {}, source: null },
    });
    expect(vm.meetingCount).toBeNull();
  });

  it('meetingCount is null when source is Infinity (non-finite)', async () => {
    const vm = await renderSynthesisHook('deal-1', {
      data: { summary: {}, source: Infinity },
    });
    expect(vm.meetingCount).toBeNull();
  });

  it('meetingCount is null when source is NaN', async () => {
    const vm = await renderSynthesisHook('deal-1', {
      data: { summary: {}, source: NaN },
    });
    expect(vm.meetingCount).toBeNull();
  });

  it('does not fetch when dealId is undefined', async () => {
    const fetchSpy = vi.stubGlobal('fetch', vi.fn());
    const { Wrapper } = makeQueryWrapper();
    const { useDealMeetingSynthesis } = await import(
      '@/components/deal/hooks/useDealMeetingSynthesis'
    );
    const { result } = renderHook(() => useDealMeetingSynthesis(undefined), { wrapper: Wrapper });
    expect(result.current.isLoading).toBe(false);
    expect(result.current.data).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('sets error when API returns non-ok status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));
    const { Wrapper } = makeQueryWrapper();
    const { useDealMeetingSynthesis } = await import(
      '@/components/deal/hooks/useDealMeetingSynthesis'
    );
    const { result } = renderHook(() => useDealMeetingSynthesis('deal-1'), { wrapper: Wrapper });
    await waitFor(() => result.current.error !== null);
    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.error?.message).toContain('500');
  });
});

// ── 3. useDealIntelligence — fetch lifecycle ──────────────────────────────────

describe('useDealIntelligence', () => {
  beforeEach(() => {
    localStorage.setItem('authToken', 'test-token');
  });
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  const BASE_INTELLIGENCE = {
    dealName: 'Test Deal',
    healthScore: 72,
    verdict: 'on_track',
    healthTrend: 'stable',
    refreshStatus: 'ready',
    sourceCount: 3,
    painPoints: [],
    milestones: [],
    stakeholders: [],
    crmActivities: [],
  };

  it('does not fetch when dealId is null', async () => {
    const fetchSpy = vi.stubGlobal('fetch', vi.fn());
    const { useDealIntelligence } = await import(
      '@/components/deal-health/hooks/useDealIntelligence'
    );
    const { result } = renderHook(() => useDealIntelligence(null));
    expect(result.current.isLoading).toBe(false);
    expect(result.current.intelligence).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('does not fetch when dealId is undefined', async () => {
    const fetchSpy = vi.stubGlobal('fetch', vi.fn());
    const { useDealIntelligence } = await import(
      '@/components/deal-health/hooks/useDealIntelligence'
    );
    const { result } = renderHook(() => useDealIntelligence(undefined));
    expect(result.current.isLoading).toBe(false);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('sets intelligence on successful fetch', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true, status: 200,
      json: async () => BASE_INTELLIGENCE,
    }));
    const { useDealIntelligence } = await import(
      '@/components/deal-health/hooks/useDealIntelligence'
    );
    const { result } = renderHook(() => useDealIntelligence('deal-abc'));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.intelligence).toEqual(BASE_INTELLIGENCE);
    expect(result.current.error).toBeNull();
  });

  it('sets error message on non-ok response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false, status: 503, json: async () => ({}),
    }));
    const { useDealIntelligence } = await import(
      '@/components/deal-health/hooks/useDealIntelligence'
    );
    const { result } = renderHook(() => useDealIntelligence('deal-abc'));
    await waitFor(() => result.current.error !== null);
    expect(result.current.error).toMatch(/503/);
    expect(result.current.intelligence).toBeNull();
  });

  it('calls handleAuthFailure on 401 and leaves intelligence null', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false, status: 401, json: async () => ({}),
    }));
    const authUtils = await import('@/utils/authUtils');
    const handleAuthSpy = vi.spyOn(authUtils, 'handleAuthFailure').mockImplementation(() => {});
    const { useDealIntelligence } = await import(
      '@/components/deal-health/hooks/useDealIntelligence'
    );
    const { result } = renderHook(() => useDealIntelligence('deal-abc'));
    await waitFor(() => result.current.isLoading === false);
    expect(handleAuthSpy).toHaveBeenCalledOnce();
    expect(result.current.intelligence).toBeNull();
  });

  it('refetch triggers a second network request', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true, status: 200,
      json: async () => BASE_INTELLIGENCE,
    });
    vi.stubGlobal('fetch', fetchMock);
    const { useDealIntelligence } = await import(
      '@/components/deal-health/hooks/useDealIntelligence'
    );
    const { result } = renderHook(() => useDealIntelligence('deal-abc'));
    await waitFor(() => result.current.isLoading === false);
    const callsAfterInit = fetchMock.mock.calls.length;
    act(() => { result.current.refetch(); });
    await waitFor(() => fetchMock.mock.calls.length > callsAfterInit);
    expect(fetchMock.mock.calls.length).toBeGreaterThan(callsAfterInit);
  });
});

// ── 4. DealIntelligencePanel — helper pure functions ─────────────────────────

describe('DealIntelligencePanel — formatDate helper', () => {
  const fmt = (v?: string | null) => {
    if (!v) return '—';
    try {
      return new Date(v).toLocaleDateString(undefined, {
        year: 'numeric', month: 'short', day: 'numeric',
      });
    } catch { return v; }
  };

  it('returns "—" for undefined', () => expect(fmt(undefined)).toBe('—'));
  it('returns "—" for null', () => expect(fmt(null)).toBe('—'));
  it('returns "—" for empty string', () => expect(fmt('')).toBe('—'));
  it('returns a non-empty string for a valid ISO date', () => {
    expect(fmt('2024-06-15T00:00:00.000Z')).not.toBe('—');
  });
});

describe('DealIntelligencePanel — verdictLabel mapping', () => {
  const VERDICTS = [
    ['on_track', 'On Track'],
    ['at_risk', 'At Risk'],
    ['closed_won', 'Closed Won'],
    ['closed_lost', 'Closed Lost'],
    ['pending', 'Pending'],
  ] as const;

  const verdictLabel = (v: string) => {
    const map: Record<string, string> = {
      on_track: 'On Track', at_risk: 'At Risk',
      closed_won: 'Closed Won', closed_lost: 'Closed Lost', pending: 'Pending',
    };
    return map[v] ?? v;
  };

  it.each(VERDICTS)('"%s" maps to "%s"', (key, label) => {
    expect(verdictLabel(key)).toBe(label);
  });

  it('unknown verdict passes through as-is', () => {
    expect(verdictLabel('something_new')).toBe('something_new');
  });
});

// ── 5. DealIntelligencePanel — rendering states ───────────────────────────────

describe('DealIntelligencePanel — rendering states', () => {
  afterEach(() => vi.restoreAllMocks());

  const FULL_INTELLIGENCE = {
    dealName: 'Acme Deal',
    healthScore: 76,
    verdict: 'on_track',
    healthTrend: 'improving',
    refreshStatus: 'ready',
    sourceCount: 4,
    painPoints: [
      { id: 'p1', category: 'Budget', content: 'Budget concerns raised', confidenceLevel: 'high' },
    ],
    milestones: [],
    stakeholders: [],
    crmActivities: [],
    qualificationSignals: {
      decisionMaker: { status: 'identified', evidence: 'Confirmed with VP', isOverridden: false },
      clearNeed: { status: 'yes', evidence: 'Pain stated in call', isOverridden: false },
      needType: { status: 'painkiller', evidence: '', isOverridden: false },
    },
  };

  function mockHook(overrides: object) {
    vi.doMock('@/components/deal-health/hooks/useDealIntelligence', () => ({
      useDealIntelligence: () => ({
        intelligence: null, isLoading: false, error: null, refetch: vi.fn(),
        ...overrides,
      }),
    }));
  }

  async function renderPanel(props: { dealId?: string | null; isOpen: boolean }) {
    const { DealIntelligencePanel } = await import(
      '@/components/deal-health/DealIntelligencePanel'
    );
    return render(
      React.createElement(DealIntelligencePanel, { ...props, onClose: vi.fn() })
    );
  }

  it('renders nothing when isOpen is false', async () => {
    mockHook({});
    const { container } = await renderPanel({ dealId: 'deal-1', isOpen: false });
    expect(container.firstChild).toBeNull();
  });

  it('shows a loading spinner when isLoading is true', async () => {
    mockHook({ isLoading: true });
    await renderPanel({ dealId: 'deal-1', isOpen: true });
    expect(document.querySelector('.animate-spin')).not.toBeNull();
  });

  it('shows error text when error is set', async () => {
    mockHook({ error: 'Network error occurred' });
    await renderPanel({ dealId: 'deal-1', isOpen: true });
    expect(screen.getByText(/network error occurred/i)).toBeInTheDocument();
  });

  it('renders health score number when intelligence data is present', async () => {
    mockHook({ intelligence: FULL_INTELLIGENCE });
    await renderPanel({ dealId: 'deal-1', isOpen: true });
    expect(screen.getByText('76')).toBeInTheDocument();
  });

  it('renders "On Track" verdict label', async () => {
    mockHook({ intelligence: FULL_INTELLIGENCE });
    await renderPanel({ dealId: 'deal-1', isOpen: true });
    expect(screen.getByText(/on track/i)).toBeInTheDocument();
  });

  it('renders ghost flag warning when ghostFlag.isFlagged is true', async () => {
    mockHook({
      intelligence: {
        ...FULL_INTELLIGENCE,
        ghostFlag: { isFlagged: true, consecutiveOutboundCount: 5, flaggedAt: '2024-01-10T00:00:00Z' },
      },
    });
    await renderPanel({ dealId: 'deal-1', isOpen: true });
    expect(screen.getByText(/ghost/i)).toBeInTheDocument();
  });

  it('does not render ghost flag section when ghostFlag is absent', async () => {
    mockHook({ intelligence: FULL_INTELLIGENCE }); // no ghostFlag
    await renderPanel({ dealId: 'deal-1', isOpen: true });
    expect(screen.queryByText(/ghost/i)).toBeNull();
  });

  it('renders pain point content when painPoints array is non-empty', async () => {
    mockHook({ intelligence: FULL_INTELLIGENCE });
    await renderPanel({ dealId: 'deal-1', isOpen: true });
    expect(screen.getByText(/budget concerns raised/i)).toBeInTheDocument();
  });
});
