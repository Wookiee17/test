'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { API_BASE_URL, API_ENDPOINTS } from '@/lib/utils';

interface Props {
  dealId: string;
  verdict?: string;
  totalCount?: number;
}

type EventKind = 'email_out' | 'email_in' | 'call_out' | 'call_in' | 'meeting' | 'crm_note' | 'task';

interface CrmActivity {
  date: string;
  type: EventKind;
  subject?: string;
  contact?: string;
}

const KIND_CONFIG: Record<EventKind, { label: string; color: string }> = {
  email_out: { label: 'Mail Sent',     color: '#4F8EF7' },
  email_in:  { label: 'Mail Received', color: '#34A853' },
  call_out:  { label: 'Call Sent',     color: '#7B61FF' },
  call_in:   { label: 'Call Received', color: '#E8407A' },
  meeting:   { label: 'Meeting',       color: '#F5A623' },
  crm_note:  { label: 'Notes',         color: '#8A8A8A' },
  task:      { label: 'Documents',     color: '#D4622A' },
};

const VERDICT_CONFIG: Record<string, { label: string; color: string }> = {
  closed_won:  { label: 'Won',     color: '#34A853' },
  closed_lost: { label: 'Lost',    color: '#EA4335' },
  on_track:    { label: 'Active',  color: '#4F8EF7' },
  at_risk:     { label: 'At Risk', color: '#F5A623' },
  stalled:     { label: 'Stalled', color: '#EA4335' },
};

const BASE_R  = 7;
const BONUS_R = 2.5;
const MAX_R   = 18;
const GAP     = 3;
const AXIS_H  = 28;

function circleRadius(count: number): number {
  return Math.min(MAX_R, BASE_R + (count - 1) * BONUS_R);
}

export default function ActivityTimeline({ dealId, verdict, totalCount }: Props) {
  const [activities, setActivities] = useState<CrmActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeKinds, setActiveKinds] = useState<Set<EventKind>>(
    new Set(Object.keys(KIND_CONFIG) as EventKind[])
  );
  const [tooltip, setTooltip] = useState<{
    item: CrmActivity; x: number; y: number; count: number; kind: EventKind
  } | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const token = localStorage.getItem('authToken') || '';
    const url = `${API_BASE_URL}/api/di/deals/${API_ENDPOINTS.DI_CRM_ACTIVITIES}/${dealId}/crm-activities`;
    fetch(url, { headers: { authToken: token } })
      .then(r => r.json())
      .then(d => { if (d.items) setActivities(d.items); setLoading(false); })
      .catch(() => setLoading(false));
  }, [dealId]);

  const sorted = useMemo(
    () => [...activities].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
    [activities]
  );

  const verdictCfg = verdict ? VERDICT_CONFIG[verdict] : null;
  const startMs  = sorted[0]  ? new Date(sorted[0].date).getTime()  : 0;
  const endMs    = sorted[sorted.length - 1] ? new Date(sorted[sorted.length - 1].date).getTime() : 0;
  const spanDays = startMs && endMs ? Math.max(1, (endMs - startMs) / 86400000) : 1;

  const W = Math.max(900, spanDays * 3.5);
  const PAD_L = 20;
  const PAD_R = 80;
  const DRAW_W = W - PAD_L - PAD_R;

  function dateX(dateStr: string) {
    const ms = new Date(dateStr).getTime();
    return PAD_L + ((ms - startMs) / (endMs - startMs || 1)) * DRAW_W;
  }

  const byDay = useMemo(() => {
    const map = new Map<string, CrmActivity[]>();
    for (const item of sorted) {
      const key = item.date.slice(0, 10);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(item);
    }
    return map;
  }, [sorted]);

  const axisTicks = useMemo(() => {
    if (!startMs || !endMs) return [];
    const ticks: { label: string; x: number }[] = [];
    const cur = new Date(startMs);
    cur.setDate(1);
    while (cur.getTime() <= endMs) {
      const x = PAD_L + ((cur.getTime() - startMs) / (endMs - startMs || 1)) * DRAW_W;
      ticks.push({ label: cur.toLocaleString('default', { month: 'short', day: 'numeric' }), x });
      cur.setMonth(cur.getMonth() + 1);
    }
    return ticks;
  }, [startMs, endMs, DRAW_W]);

  const dayKindGroups = useMemo(() => {
    const result = new Map<string, { kind: EventKind; count: number; items: CrmActivity[] }[]>();
    for (const [day, items] of Array.from(byDay)) {
      const kindMap = new Map<EventKind, CrmActivity[]>();
      for (const item of items) {
        if (!activeKinds.has(item.type)) continue;
        if (!kindMap.has(item.type)) kindMap.set(item.type, []);
        kindMap.get(item.type)!.push(item);
      }
      const groups = Array.from(kindMap.entries()).map(([kind, its]) => ({ kind, count: its.length, items: its }));
      if (groups.length > 0) result.set(day, groups);
    }
    return result;
  }, [byDay, activeKinds]);

  const maxColHeight = useMemo(() => {
    let max = 0;
    for (const [, groups] of Array.from(dayKindGroups)) {
      const h = groups.reduce((sum, g) => sum + circleRadius(g.count) * 2 + GAP, 0);
      if (h > max) max = h;
    }
    return max;
  }, [dayKindGroups]);

  const CHART_H = Math.max(80, maxColHeight + 20);
  const SVG_H   = CHART_H + AXIS_H + 10;

  const toggleKind = (k: EventKind) =>
    setActiveKinds(prev => { const n = new Set(prev); n.has(k) ? n.delete(k) : n.add(k); return n; });

  if (!loading && sorted.length === 0) {
    return <div className="text-center py-10 text-teams-foreground-muted text-sm">No CRM activity recorded yet</div>;
  }

  return (
    <div className="space-y-4">
      {/* Legend / filter pills */}
      <div className="flex flex-wrap gap-3 items-center">
        {(Object.keys(KIND_CONFIG) as EventKind[]).map(k => {
          const cfg = KIND_CONFIG[k];
          const active = activeKinds.has(k);
          return (
            <button
              key={k}
              onClick={() => toggleKind(k)}
              className="flex items-center gap-1.5 text-[11px] font-medium transition-opacity"
              style={{ opacity: active ? 1 : 0.3 }}
            >
              <span className="inline-block rounded-full" style={{ width: 10, height: 10, background: cfg.color }} />
              {cfg.label}
            </button>
          );
        })}
      </div>

      {/* Date range + count */}
      <div className="flex items-center gap-3 text-xs text-teams-foreground-muted">
        {sorted[0] && (
          <>
            <span>
              {new Date(sorted[0].date).toLocaleDateString('default', { month: 'short', day: 'numeric', year: 'numeric' })}
              {' → '}
              {sorted[sorted.length - 1] && new Date(sorted[sorted.length - 1].date).toLocaleDateString('default', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
            {verdictCfg && (
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                style={{ background: `${verdictCfg.color}18`, color: verdictCfg.color }}
              >
                {loading ? `${totalCount ?? '?'} activities` : `${sorted.length} activities`}
              </span>
            )}
          </>
        )}
      </div>

      {/* Chart */}
      <div ref={wrapRef} className="relative overflow-x-auto rounded-xl border border-teams-divider bg-teams-bg-secondary">
        <svg
          width={W}
          height={SVG_H}
          style={{ display: 'block', userSelect: 'none' }}
        >
          {/* Axis baseline */}
          <line x1={PAD_L} y1={CHART_H} x2={W - PAD_R + 20} y2={CHART_H} stroke="#D1D5DB" strokeWidth={1} />

          {/* Month ticks */}
          {axisTicks.map((t, i) => (
            <g key={i}>
              <line x1={t.x} y1={CHART_H} x2={t.x} y2={CHART_H + 5} stroke="#9CA3AF" strokeWidth={1} />
              <text x={t.x} y={CHART_H + 18} textAnchor="middle" fontSize={11} fill="#6B7280">{t.label}</text>
            </g>
          ))}

          {/* End / verdict marker */}
          {verdictCfg && endMs > 0 && (
            <g>
              <line
                x1={PAD_L + DRAW_W} y1={0} x2={PAD_L + DRAW_W} y2={CHART_H}
                stroke={verdictCfg.color} strokeWidth={1.5} strokeDasharray="4 3"
              />
              <rect
                x={PAD_L + DRAW_W + 6} y={CHART_H - 18}
                width={verdictCfg.label.length * 7 + 10} height={18}
                rx={4} fill={verdictCfg.color}
              />
              <text
                x={PAD_L + DRAW_W + 11 + (verdictCfg.label.length * 7) / 2}
                y={CHART_H - 5}
                textAnchor="middle" fontSize={11} fontWeight={700} fill="white"
              >
                {verdictCfg.label}
              </text>
            </g>
          )}

          {/* Activity circles */}
          {Array.from(dayKindGroups.entries()).map(([day, groups]) => {
            const x = dateX(day + 'T00:00:00');
            let yBottom = CHART_H;
            return groups.map(g => {
              const cfg = KIND_CONFIG[g.kind];
              const r = circleRadius(g.count);
              yBottom -= r;
              const cy = yBottom;
              yBottom -= r + GAP;
              return (
                <circle
                  key={day + g.kind}
                  cx={x} cy={cy} r={r}
                  fill={cfg.color} opacity={0.88}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={e => {
                    const circle = (e.target as SVGCircleElement).getBoundingClientRect();
                    const wRect = wrapRef.current?.getBoundingClientRect();
                    setTooltip({
                      item: g.items[0],
                      x: circle.left - (wRect?.left ?? 0) + circle.width / 2,
                      y: circle.top - (wRect?.top ?? 0) - 6,
                      count: g.count,
                      kind: g.kind,
                    });
                  }}
                  onMouseLeave={() => setTooltip(null)}
                />
              );
            });
          })}

          {loading && (
            <text x={W / 2} y={SVG_H / 2} textAnchor="middle" fontSize={12} fill="#9CA3AF">
              Loading activities…
            </text>
          )}
        </svg>

        {/* Tooltip */}
        {tooltip && (
          <div
            className="absolute z-50 bg-gray-900 text-white text-xs rounded-lg px-3 py-2 shadow-2xl pointer-events-none"
            style={{
              left: tooltip.x,
              top: tooltip.y,
              transform: 'translate(-50%, -100%)',
              maxWidth: 280,
              position: 'absolute',
            }}
          >
            <div className="font-semibold">
              {KIND_CONFIG[tooltip.kind].label}
              {tooltip.count > 1 && <span className="ml-1 font-normal text-gray-300">×{tooltip.count}</span>}
              {' · '}
              {new Date(tooltip.item.date).toLocaleDateString('default', { day: 'numeric', month: 'short', year: 'numeric' })}
            </div>
            {tooltip.item.subject && <div className="text-gray-300 mt-0.5 truncate">{tooltip.item.subject}</div>}
            {tooltip.item.contact && <div className="text-gray-500 mt-1">{tooltip.item.contact}</div>}
          </div>
        )}
      </div>
    </div>
  );
}
