'use client';
import { useEffect, useState } from 'react';
import { API_BASE_URL, API_ENDPOINTS } from '@/lib/utils';

interface Props {
  dealId: string;
}

export default function DealNarrative({ dealId }: Props) {
  const [narrative, setNarrative] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('authToken') || '';
    fetch(`${API_BASE_URL}/api/di/deals/${API_ENDPOINTS.DI_NARRATIVE}/${dealId}/narrative`, {
      headers: { authToken: token },
    })
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(d => { setNarrative(d.narrative); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, [dealId]);

  if (loading) {
    return (
      <div className="rounded-lg border border-teams-divider bg-teams-bg p-6">
        <div className="flex items-center gap-3 text-teams-foreground-muted text-sm animate-pulse">
          Generating deal narrative with AI...
        </div>
      </div>
    );
  }

  if (error || !narrative) return null;

  const paragraphs = narrative
    .split('\n')
    .map(p => p.replace(/^#{1,3}\s*/, '').replace(/\*\*(.*?)\*\*/g, '$1').trim())
    .filter(p => p.length > 0);

  return (
    <div className="rounded-lg border border-teams-divider bg-teams-bg p-6">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-lg">&#10022;</span>
        <span className="text-xs font-semibold text-purple-600 uppercase tracking-wide">AI Deal Summary</span>
      </div>
      <div className="space-y-3 text-teams-foreground text-sm leading-relaxed">
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </div>
  );
}
