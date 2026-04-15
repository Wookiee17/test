'use client';
import { useEffect, useState } from 'react';
import { API_BASE_URL, API_ENDPOINTS } from '@/lib/utils';

interface MetricRow {
  metric: string;
  current: string;
  target: string;
}

interface BusinessCaseData {
  headline: string;
  subHeadline: string;
  developedBy: string;
  problemStatement: string;
  recommendedApproach: string;
  targetOutcomes: MetricRow[];
  requiredInvestment: string;
  generatedAt: string;
}

interface Props {
  dealId: string;
}

export default function BusinessCase({ dealId }: Props) {
  const [bc, setBc] = useState<BusinessCaseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function fetchBc() {
    const token = localStorage.getItem('authToken') || '';
    setLoading(true);
    fetch(`${API_BASE_URL}/api/di/deals/${API_ENDPOINTS.DI_BUSINESS_CASE}/${dealId}/business-case`, {
      headers: { authToken: token },
    })
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(d => {
        // v2 returns the DTO directly (not wrapped in business_case)
        const data = d.business_case ?? d;
        setBc(data?.headline ? data : null);
        setLoading(false);
      })
      .catch(e => { setError(e.message); setLoading(false); });
  }

  useEffect(() => { fetchBc(); }, [dealId]);

  function generate() {
    const token = localStorage.getItem('authToken') || '';
    setGenerating(true);
    fetch(`${API_BASE_URL}/api/di/deals/${API_ENDPOINTS.DI_BUSINESS_CASE_GENERATE}/${dealId}/business-case/generate`, {
      method: 'POST',
      headers: { authToken: token },
    })
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(d => {
        const data = d.business_case ?? d;
        setBc(data?.headline ? data : null);
        setGenerating(false);
      })
      .catch(e => { setError(e.message); setGenerating(false); });
  }

  if (loading) {
    return (
      <div className="rounded-lg border border-teams-divider bg-teams-bg p-6">
        <div className="flex items-center gap-3 text-teams-foreground-muted text-sm animate-pulse">
          Loading business case...
        </div>
      </div>
    );
  }

  if (!bc) {
    return (
      <div className="rounded-lg border border-teams-divider bg-teams-bg p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-semibold text-teams-foreground-muted uppercase tracking-wide">Business Case</span>
          <button
            onClick={generate}
            disabled={generating}
            className="flex items-center gap-2 text-xs font-medium text-white bg-teams-accent hover:bg-teams-accent/90 disabled:opacity-50 px-3 py-1.5 rounded-lg transition-colors"
          >
            {generating ? 'Generating...' : '✦ Generate with AI'}
          </button>
        </div>
        <p className="text-xs text-teams-foreground-muted">No business case generated yet.</p>
        {error && <p className="mt-2 text-xs text-red-500">{error}</p>}
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-teams-divider bg-teams-bg overflow-hidden">
      {/* Document header */}
      <div className="bg-gray-900 text-white px-6 py-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-1">1-Page Business Case</p>
            <h2 className="text-base font-bold leading-snug">{bc.headline}</h2>
            <p className="text-xs text-gray-300 mt-1 leading-relaxed">{bc.subHeadline}</p>
          </div>
          <button
            onClick={generate}
            disabled={generating}
            className="flex-shrink-0 flex items-center gap-1.5 text-[10px] font-medium text-gray-300 hover:text-white border border-gray-600 hover:border-gray-400 disabled:opacity-50 px-2.5 py-1.5 rounded-lg transition-colors"
          >
            {generating ? 'Regenerating...' : '↺ Regenerate'}
          </button>
        </div>
        {bc.developedBy && (
          <p className="text-[10px] text-gray-500 mt-2">Developed by {bc.developedBy}</p>
        )}
      </div>

      {/* Document body */}
      <div className="divide-y divide-teams-divider">
        <div className="px-6 py-4">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-teams-foreground-muted mb-2">Problem Statement</h3>
          <p className="text-xs text-teams-foreground leading-relaxed">{bc.problemStatement}</p>
        </div>

        <div className="px-6 py-4">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-teams-foreground-muted mb-2">Recommended Approach</h3>
          <p className="text-xs text-teams-foreground leading-relaxed">{bc.recommendedApproach}</p>
        </div>

        {bc.targetOutcomes && bc.targetOutcomes.length > 0 && (
          <div className="px-6 py-4">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-teams-foreground-muted mb-3">Target Outcomes</h3>
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left">
                  <th className="pb-2 pr-4 font-semibold text-teams-foreground-muted text-[10px] uppercase tracking-wide w-1/3">Key Metric</th>
                  <th className="pb-2 pr-4 font-semibold text-teams-foreground-muted text-[10px] uppercase tracking-wide w-1/3">Current Measure</th>
                  <th className="pb-2 font-semibold text-teams-foreground-muted text-[10px] uppercase tracking-wide w-1/3">Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-teams-divider">
                {bc.targetOutcomes.map((row, i) => (
                  <tr key={i}>
                    <td className="py-2 pr-4 font-medium text-teams-foreground">{row.metric}</td>
                    <td className="py-2 pr-4 text-teams-foreground-muted">{row.current}</td>
                    <td className="py-2 text-teams-accent font-medium">{row.target}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="px-6 py-4">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-teams-foreground-muted mb-2">Required Investment</h3>
          <p className="text-xs text-teams-foreground leading-relaxed">{bc.requiredInvestment}</p>
        </div>

        {bc.generatedAt && (
          <div className="px-6 py-2.5 bg-teams-bg-secondary">
            <p className="text-[10px] text-teams-foreground-muted">
              Generated {new Date(bc.generatedAt).toLocaleString()} · Powered by AI
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="px-6 py-2 bg-red-50 border-t border-red-100">
          <p className="text-[10px] text-red-600">{error}</p>
        </div>
      )}
    </div>
  );
}
