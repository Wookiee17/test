'use client';
import { useState, useRef, useEffect, useMemo } from 'react';
import { API_BASE_URL, API_ENDPOINTS } from '@/lib/utils';

const TYPE_CONFIG: Record<string, { color: string; icon: string; label: string; dash: string }> = {
  call:    { color: '#F59E0B', icon: '\uD83D\uDCDE', label: 'Calls',    dash: 'none' },
  email:   { color: '#3B82F6', icon: '\u2709\uFE0F',  label: 'Emails',   dash: '6 4'  },
  meeting: { color: '#10B981', icon: '\uD83E\uDD1D', label: 'Meetings', dash: '2 3'  },
  note:    { color: '#94A3B8', icon: '\uD83D\uDCDD', label: 'Notes',    dash: '1 4'  },
};

const NODE_RADIUS  = 28;
const BRITE_COLOR  = '#0F766E';
const PROSPECT_COLOR = '#7C3AED';

interface TeamMember { id: string; name: string; email: string; role: string; }
interface Interaction { from: string; to: string; type: string; count: number; last_date: string; }
interface InteractionData { brite_team: TeamMember[]; prospect_team: TeamMember[]; interactions: Interaction[]; }
interface NodePos { id: string; name: string; role: string; x: number; y: number; color: string; }

interface Props { dealId: string; }

export default function InteractionMap({ dealId }: Props) {
  const [data, setData] = useState<InteractionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hoveredEdge, setHoveredEdge] = useState<string | null>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const token = localStorage.getItem('authToken') || '';
    fetch(`${API_BASE_URL}/api/di/deals/${API_ENDPOINTS.DI_INTERACTION_MAP}/${dealId}/interaction-map`, {
      headers: { authToken: token },
    })
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then((d: InteractionData) => { setData(d); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, [dealId]);

  const { nodes, edges, width, height } = useMemo(() => {
    if (!data) return { nodes: [] as NodePos[], edges: [] as { ix: Interaction; fromNode?: NodePos; toNode?: NodePos }[], width: 800, height: 400 };

    const W = 800;
    const briteCount    = data.brite_team.length;
    const prospectCount = data.prospect_team.length;
    const maxCount      = Math.max(briteCount, prospectCount, 1);
    const H             = Math.max(400, (maxCount + 1) * 80);

    const briteNodes: NodePos[] = data.brite_team.map((m, i) => ({
      id: m.id, name: m.name, role: m.role,
      x: 120, y: 80 + i * (H / (briteCount + 1)), color: BRITE_COLOR,
    }));

    const prospectNodes: NodePos[] = data.prospect_team.map((m, i) => ({
      id: m.id, name: m.name, role: m.role,
      x: W - 120, y: 80 + i * (H / (prospectCount + 1)), color: PROSPECT_COLOR,
    }));

    const allNodes = [...briteNodes, ...prospectNodes];
    const edgeList = data.interactions.map(ix => {
      const fromNode = allNodes.find(n => n.id === ix.from);
      const toNode   = allNodes.find(n => n.id === ix.to);
      return { ix, fromNode, toNode };
    }).filter(e => e.fromNode && e.toNode);

    return { nodes: allNodes, edges: edgeList, width: W, height: H };
  }, [data]);

  if (loading) {
    return (
      <div className="rounded-xl flex items-center justify-center" style={{ background: '#0B0F1A', height: 300 }}>
        <p className="text-sm text-slate-400 animate-pulse">Loading interaction map...</p>
      </div>
    );
  }

  if (error || !data || data.interactions.length === 0) {
    return (
      <div className="rounded-xl flex items-center justify-center" style={{ background: '#0B0F1A', height: 200 }}>
        <p className="text-sm text-slate-400">
          {error ? `Failed to load: ${error}` : 'No interaction data available.'}
        </p>
      </div>
    );
  }

  const maxCount = Math.max(...data.interactions.map(i => i.count), 1);

  return (
    <div className="rounded-xl overflow-hidden" style={{ background: '#0B0F1A' }}>
      {/* Legend */}
      <div className="flex items-center gap-5 px-6 pt-5 pb-2 flex-wrap">
        {Object.entries(TYPE_CONFIG).map(([key, cfg]) => (
          <span key={key} className="flex items-center gap-1.5 text-xs" style={{ color: cfg.color }}>
            <svg width="22" height="8">
              <line x1="0" y1="4" x2="22" y2="4" stroke={cfg.color} strokeWidth="2"
                strokeDasharray={cfg.dash === 'none' ? undefined : cfg.dash} />
            </svg>
            {cfg.icon} {cfg.label}
          </span>
        ))}
        <span className="ml-auto text-xs text-slate-500">line thickness = activity volume</span>
      </div>

      {/* Column headers */}
      <div className="flex justify-between px-8 text-xs font-semibold uppercase tracking-wider pb-1" style={{ color: '#94A3B8' }}>
        <span style={{ color: BRITE_COLOR }}>Brite Team</span>
        <span style={{ color: PROSPECT_COLOR }}>Prospect</span>
      </div>

      {/* SVG map */}
      <svg ref={svgRef} width="100%" viewBox={`0 0 ${width} ${height}`} style={{ display: 'block' }}>
        <defs>
          {Object.entries(TYPE_CONFIG).map(([key, cfg]) => (
            <marker key={key} id={`arrow-${key}`} markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L8,3 z" fill={cfg.color} opacity="0.8" />
            </marker>
          ))}
        </defs>

        {/* Edges */}
        {edges.map(({ ix, fromNode, toNode }, idx) => {
          if (!fromNode || !toNode) return null;
          const cfg       = TYPE_CONFIG[ix.type] ?? TYPE_CONFIG.note;
          const edgeKey   = `${ix.from}-${ix.to}-${ix.type}`;
          const isHovered = hoveredEdge === edgeKey;
          const thickness = 1 + (ix.count / maxCount) * 5;
          const mx = (fromNode.x + toNode.x) / 2;
          const my = (fromNode.y + toNode.y) / 2 + (idx % 2 === 0 ? -20 : 20);
          const d  = `M ${fromNode.x + NODE_RADIUS} ${fromNode.y} Q ${mx} ${my} ${toNode.x - NODE_RADIUS} ${toNode.y}`;

          return (
            <g key={edgeKey}>
              <path d={d} stroke="transparent" strokeWidth={18} fill="none"
                onMouseEnter={() => setHoveredEdge(edgeKey)}
                onMouseLeave={() => setHoveredEdge(null)}
                style={{ cursor: 'pointer' }} />
              <path d={d} stroke={cfg.color}
                strokeWidth={isHovered ? thickness + 1.5 : thickness}
                strokeDasharray={cfg.dash === 'none' ? undefined : cfg.dash}
                fill="none" opacity={isHovered ? 1 : 0.65}
                markerEnd={`url(#arrow-${ix.type})`}
                style={{ transition: 'opacity 0.15s, stroke-width 0.15s' }} />
              {(isHovered || ix.count > 1) && (
                <g transform={`translate(${mx}, ${my})`}>
                  <circle r="11" fill="#1E293B" stroke={cfg.color} strokeWidth="1.5" />
                  <text textAnchor="middle" dominantBaseline="central" fontSize="9" fontWeight="700" fill={cfg.color}>{ix.count}</text>
                </g>
              )}
              {isHovered && (
                <g transform={`translate(${mx}, ${my - 26})`}>
                  <rect x="-55" y="-14" width="110" height="18" rx="4" fill="#1E293B" opacity="0.95" />
                  <text textAnchor="middle" dominantBaseline="central" fontSize="9" fill="#E2E8F0">
                    {cfg.icon} {ix.count}x · last {ix.last_date}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Nodes */}
        {nodes.map(node => {
          const isHovered = hoveredNode === node.id;
          const initials  = node.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
          return (
            <g key={node.id} transform={`translate(${node.x}, ${node.y})`}
              onMouseEnter={() => setHoveredNode(node.id)}
              onMouseLeave={() => setHoveredNode(null)}
              style={{ cursor: 'default' }}>
              {isHovered && <circle r={NODE_RADIUS + 8} fill={node.color} opacity="0.15" />}
              <circle r={NODE_RADIUS} fill={node.color} opacity={isHovered ? 1 : 0.85}
                style={{ transition: 'opacity 0.15s' }} />
              <text textAnchor="middle" dominantBaseline="central" fontSize="11" fontWeight="700" fill="white">{initials}</text>
              <text y={NODE_RADIUS + 14} textAnchor="middle" fontSize="10" fill="#CBD5E1">
                {node.name.length > 14 ? node.name.slice(0, 13) + '\u2026' : node.name}
              </text>
              {node.role && (
                <text y={NODE_RADIUS + 26} textAnchor="middle" fontSize="8" fill="#64748B">
                  {node.role.length > 18 ? node.role.slice(0, 17) + '\u2026' : node.role}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Summary footer */}
      <div className="px-6 py-3 border-t border-slate-800 text-xs text-slate-500 flex gap-4 flex-wrap">
        <span>{data.brite_team.length} Brite member{data.brite_team.length !== 1 ? 's' : ''}</span>
        <span>{data.prospect_team.length} prospect contact{data.prospect_team.length !== 1 ? 's' : ''}</span>
        <span>{data.interactions.length} interaction edge{data.interactions.length !== 1 ? 's' : ''}</span>
        <span>{data.interactions.reduce((s, i) => s + i.count, 0)} total activities</span>
      </div>
    </div>
  );
}
