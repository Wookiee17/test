'use client';
import { BarChart2 } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
// import { useEffect, useState, useCallback } from 'react';
// import { RefreshCw } from 'lucide-react';
// import { API_BASE_URL, API_ENDPOINTS } from '@/lib/utils';

interface Props {
  dealId: string;
}

export default function DealNarrative({ dealId: _ }: Props) {
  // const [narrative, setNarrative] = useState<string | null>(null);
  // const [loading, setLoading] = useState(true);
  // const [error, setError] = useState<string | null>(null);
  // const [refreshing, setRefreshing] = useState(false);
  // const [refreshQueued, setRefreshQueued] = useState(false);

  // const fetchNarrative = useCallback(() => {
  //   setLoading(true);
  //   setError(null);
  //   const token = localStorage.getItem('authToken') || '';
  //   fetch(`${API_BASE_URL}/api/di/deals/${API_ENDPOINTS.DI_NARRATIVE}/${_}/narrative`, {
  //     headers: { authToken: token },
  //   })
  //     .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
  //     .then(d => { setNarrative(d.narrative); setLoading(false); })
  //     .catch(e => { setError(e.message); setLoading(false); });
  // }, [_]);

  // useEffect(() => { fetchNarrative(); }, [fetchNarrative]);

  // const handleRefresh = useCallback(() => {
  //   setRefreshing(true);
  //   setRefreshQueued(false);
  //   const token = localStorage.getItem('authToken') || '';
  //   fetch(`${API_BASE_URL}/api/di/deals/${_}/${API_ENDPOINTS.DI_NARRATIVE_REFRESH}/refresh-summary`, {
  //     method: 'POST',
  //     headers: { authToken: token },
  //   })
  //     .then(() => { setRefreshQueued(true); })
  //     .catch(() => { setRefreshQueued(true); })
  //     .finally(() => { setRefreshing(false); });
  // }, [_]);

  // const paragraphs = narrative
  //   ? narrative
  //       .split('\n')
  //       .map(p => p.replace(/^#{1,3}\s*/, '').replace(/\*\*(.*?)\*\*/g, '$1').trim())
  //       .filter(p => p.length > 0)
  //   : [];

  return (
    <Card>
      <CardHeader className="p-2 pb-2">
        <div className="flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-teams-accent" />
          <span className="text-xs font-medium">Deal Summary</span>
        </div>
        {/* Refresh button — re-enable when API is ready
        <button
          onClick={handleRefresh}
          disabled={refreshing || loading || (!loading && paragraphs.length === 0 && !refreshQueued)}
          className="text-muted-foreground hover:text-foreground transition-colors disabled:opacity-40"
          title="Refresh summary"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
        </button>
        */}
      </CardHeader>
      <CardContent>
        {/* Re-enable when API is ready:
        {refreshQueued ? (
          <p className="text-xs text-muted-foreground">Updated summary generation is in progress.</p>
        ) : loading ? (
          <div className="text-xs text-muted-foreground animate-pulse">Generating deal summary with AI...</div>
        ) : paragraphs.length > 0 ? (
          <div className="space-y-3 text-sm leading-relaxed">
            {paragraphs.map((p, i) => (<p key={i}>{p}</p>))}
          </div>
        ) : null}
        */}
        <p className="text-xs text-muted-foreground text-center py-4">Work in progress.</p>
      </CardContent>
    </Card>
  );
}
