import { useState, useCallback, useRef, useEffect } from "react";
import { downloadService } from "@/services/downloadService";

export interface UseDownloadState {
  isLoading: boolean;
  progress: number;
  error: Error | null;
  success: boolean;
}

interface UseDownloadReturn {
  download: (url: string, filename: string) => Promise<void>;
  state: UseDownloadState;
  cancel: () => void;
  reset: () => void;
}

/**
 * React hook for file downloads with progress tracking and error handling
 */
export function useDownload(): UseDownloadReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<Error | null>(null);
  const [success, setSuccess] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const downloadTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (downloadTimeoutRef.current) {
        clearTimeout(downloadTimeoutRef.current);
      }
    };
  }, []);

  const download = useCallback(
    async (url: string, filename: string): Promise<void> => {
      // Reset state
      setIsLoading(true);
      setProgress(0);
      setError(null);
      setSuccess(false);

      try {
        // Create abort controller for this download
        abortControllerRef.current = new AbortController();

        // Download with progress tracking
        await downloadService.downloadFile(url, filename, {
          onProgress: (progressValue: number) => {
            setProgress(progressValue);
          },
          timeout: 30000,
          maxRetries: 3,
        });

        setSuccess(true);
        setProgress(100);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
        setSuccess(false);
      } finally {
        setIsLoading(false);
        abortControllerRef.current = null;
      }
    },
    []
  );

  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setIsLoading(false);
    setProgress(0);
    setError(new Error("Download cancelled"));
  }, []);

  const reset = useCallback(() => {
    setIsLoading(false);
    setProgress(0);
    setError(null);
    setSuccess(false);
  }, []);

  return {
    download,
    state: {
      isLoading,
      progress,
      error,
      success,
    },
    cancel,
    reset,
  };
}
