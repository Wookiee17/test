/**
 * SAL-597 — Unit tests
 * Manual contact stage override (green/yellow/red + new grey stage).
 *
 * Coverage:
 *   1. UpdateContactStage endpoint constant
 *   2. COLORS.STAGE / STATUS_COLORS.NEUTRAL — grey colour token present + distinct
 *   3. STAGE_META / STAGE_ORDER — shape and labels
 *   4. getContactActivityStage — recency → green/yellow/red/null
 *   5. getContactStage — manual override wins, grey, derived fallback, invalid value
 *
 * NOTE: no delete and no DB-migration behaviour is exercised (project policy, subir@saleslife.ai).
 */

import { describe, it, expect } from 'vitest';
import { UpdateContactStage } from '@/lib/utils';
import { COLORS, STATUS_COLORS } from '@/lib/colors';
import {
  STAGE_META,
  STAGE_ORDER,
  getContactActivityStage,
  getContactStage,
  buildStageBody,
  MEETING_FOLLOWUP_OUTREACH_TYPE_ID,
} from '@/components/contact/utils/contactStage';
import type { Contact, ContactStage } from '@/types';

// ── minimal Contact factory ────────────────────────────────────────────────────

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

function daysAgoISO(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

function withActivity(days: number): Contact {
  return makeContact({
    lastActivityTime: {
      email: null, dm: null, meeting: null, call: null, videoNote: null, voiceNote: null,
      lastType: 'email', lastTime: daysAgoISO(days),
    },
  });
}

function cooldownISO(daysFromNow: number): string {
  return new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString();
}

// ── 1. endpoint constant ────────────────────────────────────────────────────────

describe('UpdateContactStage endpoint', () => {
  it('is the SAL-597 stage endpoint id', () => {
    expect(UpdateContactStage).toBe('F7C3A291');
  });
});

// ── 2. grey colour token ────────────────────────────────────────────────────────

describe('grey stage colour', () => {
  it('exposes a NEUTRAL status colour', () => {
    expect(STATUS_COLORS.NEUTRAL).toBe('#9CA3AF');
  });

  it('maps stage → colour with grey distinct from the active trio', () => {
    expect(COLORS.STAGE.green).toBe(STATUS_COLORS.SUCCESS);
    expect(COLORS.STAGE.yellow).toBe(STATUS_COLORS.WARNING);
    expect(COLORS.STAGE.red).toBe(STATUS_COLORS.ERROR);
    expect(COLORS.STAGE.grey).toBe(STATUS_COLORS.NEUTRAL);
    const tones = new Set(Object.values(COLORS.STAGE));
    expect(tones.size).toBe(4); // all four distinct
  });
});

// ── 3. STAGE_META / STAGE_ORDER ──────────────────────────────────────────────────

describe('STAGE_META / STAGE_ORDER', () => {
  it('defines all four stages with label + colour', () => {
    (['green', 'yellow', 'red', 'grey'] as ContactStage[]).forEach((s) => {
      expect(STAGE_META[s]).toBeDefined();
      expect(typeof STAGE_META[s].label).toBe('string');
      expect(STAGE_META[s].color).toBe(COLORS.STAGE[s]);
    });
  });

  it('labels grey as Inactive', () => {
    expect(STAGE_META.grey.label).toBe('Inactive');
  });

  it('orders active stages first, grey last', () => {
    expect(STAGE_ORDER).toEqual(['green', 'yellow', 'red', 'grey']);
  });
});

// ── 4. getContactActivityStage ───────────────────────────────────────────────────

describe('getContactActivityStage', () => {
  it('returns green for activity < 3 days', () => {
    expect(getContactActivityStage(withActivity(1))).toBe('green');
  });

  it('returns yellow for activity 3–7 days', () => {
    expect(getContactActivityStage(withActivity(5))).toBe('yellow');
  });

  it('returns red for activity > 7 days', () => {
    expect(getContactActivityStage(withActivity(30))).toBe('red');
  });

  it('returns null when there is no activity data', () => {
    expect(getContactActivityStage(makeContact())).toBeNull();
  });

  it('never derives grey (grey is manual-only)', () => {
    [0, 2, 5, 10, 100].forEach((d) => {
      expect(getContactActivityStage(withActivity(d))).not.toBe('grey');
    });
  });

  // SAL-597: outreachCooldown (next-outreach due date) takes precedence over lastTime.
  it('outreachCooldown in the future → green', () => {
    expect(getContactActivityStage(makeContact({ outreachCooldown: cooldownISO(3) }))).toBe('green');
  });

  it('outreachCooldown due today → yellow', () => {
    expect(getContactActivityStage(makeContact({ outreachCooldown: cooldownISO(0) }))).toBe('yellow');
  });

  it('outreachCooldown overdue → red', () => {
    expect(getContactActivityStage(makeContact({ outreachCooldown: cooldownISO(-3) }))).toBe('red');
  });

  it('outreachCooldown overrides lastActivityTime (overdue cooldown beats recent activity)', () => {
    const c = withActivity(1); // recent activity → would be green
    c.outreachCooldown = cooldownISO(-5); // overdue
    expect(getContactActivityStage(c)).toBe('red');
  });

  it('falls back to lastActivityTime when there is no outreachCooldown', () => {
    expect(getContactActivityStage(withActivity(5))).toBe('yellow');
  });
});

// ── 5. getContactStage (effective) ───────────────────────────────────────────────

describe('getContactStage', () => {
  it('returns the manual stage when set (overrides activity)', () => {
    // recent activity would derive green, but manual red must win
    const c = withActivity(1);
    c.stage = 'red';
    expect(getContactStage(c)).toBe('red');
  });

  it('returns grey when manually set, regardless of activity', () => {
    const c = withActivity(1);
    c.stage = 'grey';
    expect(getContactStage(c)).toBe('grey');
  });

  it('falls back to activity-derived stage when no manual stage', () => {
    expect(getContactStage(withActivity(5))).toBe('yellow');
  });

  it('returns null when neither manual nor derivable', () => {
    expect(getContactStage(makeContact())).toBeNull();
  });

  it('ignores an unknown/invalid manual stage and falls back to derived', () => {
    const c = withActivity(1);
    // @ts-expect-error — deliberately invalid value
    c.stage = 'purple';
    expect(getContactStage(c)).toBe('green');
  });
});

// ── 6. buildStageBody (request-body rules) ────────────────────────────────────────

describe('buildStageBody', () => {
  it('returns null for a no-op (picking the current stage)', () => {
    expect(buildStageBody('red', 'red')).toBeNull();
  });

  it('grey → { stage: "grey" } only (cancels tasks; no outreachTypeId, no manualOverride)', () => {
    const body = buildStageBody('red', 'grey');
    expect(body).toEqual({ stage: 'grey' });
    expect(body && 'outreachTypeId' in body).toBe(false);
    expect(body && 'manualOverride' in body).toBe(false);
  });

  it('active stage → { stage, manualOverride:false, outreachTypeId: meeting }', () => {
    expect(buildStageBody('red', 'yellow')).toEqual({
      stage: 'yellow',
      manualOverride: false,
      outreachTypeId: MEETING_FOLLOWUP_OUTREACH_TYPE_ID,
    });
  });

  it('grey → active seeds the meeting follow-up task too', () => {
    expect(buildStageBody('grey', 'green')).toEqual({
      stage: 'green',
      manualOverride: false,
      outreachTypeId: MEETING_FOLLOWUP_OUTREACH_TYPE_ID,
    });
  });

  it('null (no current stage) → active seeds the task', () => {
    expect(buildStageBody(null, 'green')).toEqual({
      stage: 'green',
      manualOverride: false,
      outreachTypeId: MEETING_FOLLOWUP_OUTREACH_TYPE_ID,
    });
  });

  it('uses the Meeting outreach type id for the follow-up', () => {
    expect(MEETING_FOLLOWUP_OUTREACH_TYPE_ID).toBe('e237569a-3683-436b-94aa-a1d366099c3e');
  });
});
