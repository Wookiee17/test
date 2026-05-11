import { useState, useEffect } from 'react';
import { agendaApi } from '@/api/agendaApi';
import { shouldFetchOnline, markFetchedOnline } from '@/api/agendaSession';
import { getAgendaCache, saveAgendaCache } from '@/utils/indexedDB';
import type { AgendaResponse } from './types';

function getLocalDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

// In-memory cache: survives page navigation within the same session
const memoryCache = new Map<string, AgendaResponse>();

// Deduplicate concurrent API calls for the same date across all panel instances
const inflightRequests = new Map<string, Promise<AgendaResponse>>();

export function clearAgendaMemoryCache() {
  memoryCache.clear();
  inflightRequests.clear();
}

function fetchAgenda(date: string): Promise<AgendaResponse> {
  if (!inflightRequests.has(date)) {
    const online = shouldFetchOnline();
    const promise = agendaApi.getAgenda(date, online)
      .then((result) => {
        if (online) markFetchedOnline();
        return result;
      })
      .finally(() => {
        inflightRequests.delete(date);
      });
    inflightRequests.set(date, promise);
  }
  return inflightRequests.get(date)!;
}

export function useAgendaQuery(date?: string) {
  const queryDate = date || getLocalDate();
  // Initialise synchronously from memory cache — no skeleton on re-navigation
  const [data, setData] = useState<AgendaResponse | undefined>(() => memoryCache.get(queryDate));
  const [isLoading, setIsLoading] = useState(() => !memoryCache.has(queryDate));
  const [isFetching, setIsFetching] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsFetching(true);
      // Start API call immediately (shared across all panel instances for same date)
      const apiPromise = fetchAgenda(queryDate);

      // Only consult IndexedDB if memory cache missed (first load after app start)
      if (!memoryCache.has(queryDate)) {
        getAgendaCache(queryDate)
          .then((cached) => {
            if (cached && !cancelled) {
              const response = cached as AgendaResponse;
              // Only write to memoryCache once (first instance wins), but
              // always update this instance's state so all panels exit skeleton together
              if (!memoryCache.has(queryDate)) {
                memoryCache.set(queryDate, response);
              }
              setData(response);
              setIsLoading(false);
            }
          })
          .catch(() => {});
      }

      // API result is the source of truth
      try {
        const fresh = await apiPromise;
        if (!cancelled) {
          memoryCache.set(queryDate, fresh);
          setData(fresh);
          setIsLoading(false);
          setIsFetching(false);
          saveAgendaCache(queryDate, fresh).catch(() => {});
        }
      } catch {
        if (!cancelled) {
          setIsLoading(false);
          setIsFetching(false);
        }
      }
    }

    load();
    return () => { cancelled = true; };
  }, [queryDate]);

  return { data, isLoading, isFetching };
}
