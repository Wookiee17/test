import { useEffect } from 'react';
import appVersion from '../version';
import { fetchLiveVersion } from '../services/versionService';
import { useToast } from '../components/ui/use-toast';

const VERSION_KEY = 'app_version';
const LIVE_VERSION_KEY = 'live_app_version';
const PROMPT_FLAG_KEY = 'version_refresh_in_progress';

export const useVersionCheck = (routeKey?: string) => {
  const { toast } = useToast();

  useEffect(() => {
    const environment = appVersion.environment;
    const isProduction = environment === 'production';
    if (!isProduction) {
      console.debug('[VersionCheck] Version watcher disabled outside production');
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
        
        const normalizeVersion = (version: string | null | undefined) =>
          (version ?? '').split('-')[0]?.trim();
        const currentVersionNumber = normalizeVersion(currentVersion);
        const liveVersionNumber = normalizeVersion(liveVersion);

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

        const isClientOutdated =
          liveVersionNumber && currentVersionNumber
            ? liveVersionNumber !== currentVersionNumber
            : liveVersion !== currentVersion;
        const serverVersionChanged = !!previousLiveVersion && previousLiveVersion !== liveVersion;
        const shouldRefresh = isClientOutdated || serverVersionChanged;

        if (!shouldRefresh) {
          sessionStorage.removeItem(PROMPT_FLAG_KEY);
          return;
        }

        if (sessionStorage.getItem(PROMPT_FLAG_KEY) === liveVersion) {
          return;
        }

        sessionStorage.setItem(PROMPT_FLAG_KEY, liveVersion);

        // toast({
        //   variant: 'destructive',
        //   duration: Number.POSITIVE_INFINITY,
        //   title: 'New version available',
        //   description: `Current: ${currentVersion} • Live: ${liveVersion}. Refresh your browser once you finish any in-progress work.`,
        // });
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
