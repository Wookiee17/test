import { useState, useRef, useEffect, useCallback } from 'react';
import { Info, Loader2, X } from 'lucide-react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import WhatsNewCard from './WhatsNewCard';
import { releaseNotesApi } from '@/api/releaseNotesApi';
import { RELEASE_NOTES_PAGE_SIZE, RELEASE_NOTES_CALENDLY_URL } from './releaseNotes.constants';
import type { ReleaseNote } from '@/types';

export default function WhatsNewPanel() {
  const [open, setOpen] = useState(false);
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
    if (!open) return;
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
  }, [open, hasMore, isLoading, page, fetchPage]);

  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (o) resetAndLoad(); }}>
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
        className="w-[380px] p-0 flex flex-col"
        style={{ height: '520px' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b shrink-0">
          <h3 className="font-semibold text-base">What's new</h3>
          <button
            onClick={() => setOpen(false)}
            className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-muted teams-transition"
            aria-label="Close"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto min-h-0">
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
            </>
          )}
        </div>

        {/* Static footer */}
        <div className="px-4 py-3 border-t shrink-0 flex items-center justify-between bg-background">
          <p className="text-xs text-muted-foreground">
            {!hasMore && items.length > 0 ? 'All caught up!' : ''}
          </p>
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
      </PopoverContent>
    </Popover>
  );
}
