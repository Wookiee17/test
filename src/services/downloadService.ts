/**
 * Download Service
 * Centralized service for handling file downloads with caching, deduplication, and retry logic
 * Uses Chrome's native download manager for reliable downloads
 */

export interface DownloadOptions {
  filename?: string;
  onProgress?: (progress: number) => void;
  timeout?: number;
  maxRetries?: number;
}

interface CacheEntry {
  blob: Blob;
  timestamp: number;
  size: number;
}

class DownloadService {
  private cache: Map<string, CacheEntry> = new Map();
  private inFlightRequests: Map<string, Promise<Blob>> = new Map();
  private activeDownloads: Set<string> = new Set();

  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes
  private readonly MAX_CONCURRENT = 4;
  private readonly DEFAULT_TIMEOUT = 30000; // 30 seconds
  private readonly DEFAULT_MAX_RETRIES = 3;

  /**
   * Download a file from the given URL
   * For cross-origin URLs (pre-signed cloud storage), uses Chrome's native download
   * For same-origin URLs, fetches as blob for better control
   */
  async downloadFile(
    url: string,
    filename: string,
    options?: DownloadOptions
  ): Promise<void> {
    if (!url) {
      throw new Error("Download URL is required");
    }

    if (!filename) {
      throw new Error("Filename is required");
    }

    const isSameOrigin = url.startsWith(window.location.origin);

    // For cross-origin URLs (pre-signed cloud storage URLs),
    // use Chrome's native download manager via iframe
    if (!isSameOrigin) {
      this.triggerChromeDownload(url);
      options?.onProgress?.(100);
      return;
    }

    // For same-origin URLs, use blob download with auth headers
    try {
      const cacheKey = this.generateCacheKey(url);

      // Check cache first
      const cachedBlob = this.getFromCache(cacheKey);
      if (cachedBlob) {
        this.triggerBlobDownload(cachedBlob, filename);
        return;
      }

      // Check if request already in flight
      if (this.inFlightRequests.has(cacheKey)) {
        const blob = await this.inFlightRequests.get(cacheKey)!;
        this.triggerBlobDownload(blob, filename);
        return;
      }

      // Wait for concurrency slot
      await this.waitForConcurrencySlot();

      // Create fetch promise
      const fetchPromise = this.fetchWithRetry(url, options);
      this.inFlightRequests.set(cacheKey, fetchPromise);

      try {
        const blob = await fetchPromise;
        this.setCache(cacheKey, blob);
        this.triggerBlobDownload(blob, filename);
      } finally {
        this.inFlightRequests.delete(cacheKey);
      }
    } catch (error) {
      // Fallback to Chrome's native download
      this.triggerChromeDownload(url);
    } finally {
      this.activeDownloads.delete(url);
    }
  }

  /**
   * Trigger Chrome's native download manager using a hidden iframe
   * This works for pre-signed URLs without CORS issues
   */
  private triggerChromeDownload(url: string): void {
    const iframe = document.createElement("iframe");
    iframe.style.display = "none";
    iframe.src = url;
    document.body.appendChild(iframe);
    // Clean up iframe after download starts
    setTimeout(() => {
      iframe.remove();
    }, 10000);
  }

  /**
   * Fetch with retry logic and exponential backoff
   */
  private async fetchWithRetry(
    url: string,
    options?: DownloadOptions
  ): Promise<Blob> {
    const maxRetries = options?.maxRetries ?? this.DEFAULT_MAX_RETRIES;
    const timeout = options?.timeout ?? this.DEFAULT_TIMEOUT;

    return this.retryWithBackoff(
      () => this.downloadWithProgress(url, timeout, options?.onProgress),
      maxRetries
    );
  }

  /**
   * Download with progress tracking (same-origin only)
   */
  private async downloadWithProgress(
    url: string,
    timeout: number,
    onProgress?: (progress: number) => void
  ): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      let timeoutId: ReturnType<typeof setTimeout>;

      timeoutId = setTimeout(() => {
        xhr.abort();
        reject(new Error("Download timeout"));
      }, timeout);

      xhr.addEventListener("progress", (event) => {
        if (event.lengthComputable) {
          const percentComplete = (event.loaded / event.total) * 100;
          onProgress?.(percentComplete);
        }
      });

      xhr.addEventListener("load", () => {
        clearTimeout(timeoutId);
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(xhr.response as Blob);
        } else {
          reject(new Error(`HTTP ${xhr.status}: ${xhr.statusText}`));
        }
      });

      xhr.addEventListener("error", () => {
        clearTimeout(timeoutId);
        reject(new Error("Network error during download"));
      });

      xhr.addEventListener("abort", () => {
        clearTimeout(timeoutId);
        reject(new Error("Download aborted"));
      });

      xhr.open("GET", url);
      xhr.responseType = "blob";

      // Same-origin: add auth headers
      const authToken = localStorage.getItem("authToken");
      if (authToken) {
        xhr.setRequestHeader("authToken", authToken);
      }
      xhr.setRequestHeader("accept", "application/json");

      xhr.send();
    });
  }

  /**
   * Retry with exponential backoff
   */
  private async retryWithBackoff(
    fn: () => Promise<Blob>,
    maxRetries: number
  ): Promise<Blob> {
    let lastError: Error | null = null;

    for (let i = 0; i < maxRetries; i++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        if (i < maxRetries - 1) {
          const delay = Math.pow(2, i) * 1000;
          await this.delay(delay);
        }
      }
    }

    throw lastError || new Error("Download failed after retries");
  }

  private getFromCache(cacheKey: string): Blob | null {
    const entry = this.cache.get(cacheKey);
    if (!entry) return null;

    const now = Date.now();
    if (now - entry.timestamp > this.CACHE_TTL) {
      this.cache.delete(cacheKey);
      return null;
    }

    return entry.blob;
  }

  private setCache(cacheKey: string, blob: Blob): void {
    this.cache.set(cacheKey, {
      blob,
      timestamp: Date.now(),
      size: blob.size,
    });
  }

  private generateCacheKey(url: string): string {
    const urlObj = new URL(url);
    return urlObj.origin + urlObj.pathname;
  }

  private async waitForConcurrencySlot(): Promise<void> {
    while (this.activeDownloads.size >= this.MAX_CONCURRENT) {
      await this.delay(100);
    }
  }

  /**
   * Trigger blob download via anchor element (same-origin)
   */
  private triggerBlobDownload(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  clearCache(): void {
    this.cache.clear();
  }

  getCacheStats(): {
    size: number;
    entries: number;
    totalBytes: number;
  } {
    let totalBytes = 0;
    this.cache.forEach((entry) => {
      totalBytes += entry.size;
    });

    return {
      size: this.cache.size,
      entries: this.cache.size,
      totalBytes,
    };
  }
}

// Export singleton instance
export const downloadService = new DownloadService();
