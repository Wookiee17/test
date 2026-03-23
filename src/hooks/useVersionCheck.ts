import { useEffect } from 'react';
import appVersion from '../version';
import { fetchLiveVersion } from '../services/versionService';
import { useToast } from '../components/ui/use-toast';

const VERSION_KEY = 'app_version';
const LIVE_VERSION_KEY = 'live_app_version';
const PROMPT_FLAG_KEY = 'version_refresh_in_progress';

const extractVersionNumber = (version: string | null | undefined) => {
  const cleaned = (version ?? '').trim();
  if (!cleaned) {
    return '';
  }
  const withoutPrefix = cleaned.replace(/^v/i, '');
  return withoutPrefix.split('-')[0]?.trim() ?? '';
};

const compareSemanticVersions = (a: string, b: string) => {
  const aParts = a.split('.').map((part) => parseInt(part, 10) || 0);
  const bParts = b.split('.').map((part) => parseInt(part, 10) || 0);
  const maxLength = Math.max(aParts.length, bParts.length);

  for (let i = 0; i < maxLength; i++) {
    const aValue = aParts[i] ?? 0;
    const bValue = bParts[i] ?? 0;
    if (aValue > bValue) {
      return 1;
    }
    if (aValue < bValue) {
      return -1;
    }
  }

  return 0;
};

export const useVersionCheck = (routeKey?: string) => {
  const { toast } = useToast();

  useEffect(() => {
    const environment = appVersion.environment;
    const isEnabledEnvironment = environment === 'production' || environment === 'development';
    if (!isEnabledEnvironment) {
      console.debug('[VersionCheck] Version watcher disabled outside production/development');
      return;
    }

    const authToken = localStorage.getItem('authToken');
    if (!authToken) {
      return;
    }

    const controller = new AbortController();

    const checkVersion = async () => {
      try {
        const liveVersion = await fetchLiveVersion({ signal: controller.signal });
        if (!liveVersion) {
          return;
        }

        const currentVersion = appVersion.version;
        
        // NEW: Check if versions are exactly the same first (including environment suffix)
        if (currentVersion === liveVersion) {
          sessionStorage.removeItem(PROMPT_FLAG_KEY);
          return;
        }
        
        const currentVersionNumber = extractVersionNumber(currentVersion);
        const liveVersionNumber = extractVersionNumber(liveVersion);

        // Check if normalized versions are the same (handles case where live version doesn't include environment)
        if (currentVersionNumber === liveVersionNumber) {
          sessionStorage.removeItem(PROMPT_FLAG_KEY);
          return;
        }

        const storedClientVersion = localStorage.getItem(VERSION_KEY);
        if (storedClientVersion !== currentVersion) {
          localStorage.setItem(VERSION_KEY, currentVersion);
        }

        const previousLiveVersion = localStorage.getItem(LIVE_VERSION_KEY);
        localStorage.setItem(LIVE_VERSION_KEY, liveVersion);

        const hasComparableVersions = !!liveVersionNumber && !!currentVersionNumber;
        const isClientBehind = hasComparableVersions
          ? compareSemanticVersions(liveVersionNumber, currentVersionNumber) > 0
          : liveVersion !== currentVersion;
        const serverVersionChanged = !!previousLiveVersion && previousLiveVersion !== liveVersion;
        const shouldRefresh = isClientBehind || serverVersionChanged;

        if (!shouldRefresh) {
          sessionStorage.removeItem(PROMPT_FLAG_KEY);
          return;
        }

        if (sessionStorage.getItem(PROMPT_FLAG_KEY) === liveVersion) {
          return;
        }

        sessionStorage.setItem(PROMPT_FLAG_KEY, liveVersion);

        if (isClientBehind) {
          toast({
            variant: 'destructive',
            duration: Number.POSITIVE_INFINITY,
            title: 'New version available',
            description: `Current: ${currentVersion} • Live: ${liveVersion}. Refresh once you finish in-progress work.`,
          });
        }
      } catch (error) {
        if ((error as Error).name === 'AbortError') {
          return;
        }
        console.error('Version check failed:', error);
      }
    };

    checkVersion();

    return () => {
      controller.abort();
    };
  }, [routeKey, toast]);
};
