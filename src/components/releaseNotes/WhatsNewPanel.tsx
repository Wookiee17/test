import { useState, useRef, useEffect, useCallback } from 'react';
import { Info, Loader2 } from 'lucide-react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import WhatsNewCard from './WhatsNewCard';
import { releaseNotesApi } from '@/api/releaseNotesApi';
import { RELEASE_NOTES_PAGE_SIZE, RELEASE_NOTES_CALENDLY_URL } from './releaseNotes.constants';
import type { ReleaseNote } from '@/types';

export default function WhatsNewPanel() {
  const [items, setItems] = useState<ReleaseNote[]>([]);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadingRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const fetchPage = useCallback(async (pageNum: number, append: boolean) => {
    if (isLoading) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await releaseNotesApi.list(pageNum, RELEASE_NOTES_PAGE_SIZE);
      const notes = data.releaseNotes ?? [];
      setItems(prev => append ? [...prev, ...notes] : notes);
      setPage(pageNum);
      setHasMore(notes.length === RELEASE_NOTES_PAGE_SIZE);
    } catch {
      setError('Failed to load updates. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  const resetAndLoad = useCallback(() => {
    setItems([]);
    setPage(1);
    setHasMore(true);
    setError(null);
    // Directly fetch without relying on stale isLoading state
    setIsLoading(true);
    releaseNotesApi
      .list(1, RELEASE_NOTES_PAGE_SIZE)
      .then(data => {
        const notes = data.releaseNotes ?? [];
        setItems(notes);
        setPage(1);
        setHasMore(notes.length === RELEASE_NOTES_PAGE_SIZE);
      })
      .catch(() => setError('Failed to load updates. Please try again.'))
      .finally(() => setIsLoading(false));
  }, []);

  // Infinite scroll observer
  useEffect(() => {
    if (observerRef.current) observerRef.current.disconnect();

    observerRef.current = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasMore && !isLoading) {
          fetchPage(page + 1, true);
        }
      },
      { threshold: 0.1, rootMargin: '100px' }
    );

    if (loadingRef.current) {
      observerRef.current.observe(loadingRef.current);
    }

    return () => observerRef.current?.disconnect();
  }, [hasMore, isLoading, page, fetchPage]);

  return (
    <Popover onOpenChange={(open) => { if (open) resetAndLoad(); }}>
      <PopoverTrigger asChild>
        <button
          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-teams-hover teams-transition"
          title="What's new"
        >
          <Info className="w-5 h-5 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[380px] max-h-[520px] overflow-y-auto p-0"
      >
        {/* Header */}
        <div className="sticky top-0 bg-background z-10 px-4 py-3 border-b">
          <h3 className="font-semibold text-base">What's new</h3>
        </div>

        {/* Content */}
        {error ? (
          <div className="flex flex-col items-center justify-center py-10 px-4 text-center gap-3">
            <p className="text-sm text-muted-foreground">{error}</p>
            <button
              onClick={resetAndLoad}
              className="text-xs text-primary hover:underline"
            >
              Retry
            </button>
          </div>
        ) : items.length === 0 && !isLoading ? (
          <div className="flex items-center justify-center py-10">
            <p className="text-sm text-muted-foreground">No updates yet</p>
          </div>
        ) : (
          <>
            <div className="py-3">
              {items.map(note => (
                <WhatsNewCard key={note.id} note={note} />
              ))}
            </div>

            {/* Sentinel + loader */}
            <div ref={loadingRef} className="flex items-center justify-center py-3">
              {isLoading && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
            </div>

            {/* Bottom CTA */}
            {!hasMore && items.length > 0 && (
              <div className="px-4 py-3 border-t flex items-center justify-between">
                <p className="text-xs text-muted-foreground">All caught up!</p>
                <a
                  href={RELEASE_NOTES_CALENDLY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs hover:underline"
                  style={{ color: '#444791' }}
                >
                  Talk to Success Team →
                </a>
              </div>
            )}
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
