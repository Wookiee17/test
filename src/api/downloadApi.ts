/**
 * Download API
 * Centralized API methods for file downloads across the application
 */

export interface DownloadOptions {
  filename?: string;
  onProgress?: (progress: number) => void;
  timeout?: number;
  maxRetries?: number;
}

/**
 * Download a file from a given URL
 * Supports authentication via authToken from localStorage
 */
export const downloadFileFromUrl = async (
  url: string,
  options?: DownloadOptions
): Promise<Blob> => {
  const authToken = localStorage.getItem("authToken");
  const timeout = options?.timeout ?? 30000;

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    let timeoutId: ReturnType<typeof setTimeout>;

    // Set timeout
    timeoutId = setTimeout(() => {
      xhr.abort();
      reject(new Error("Download timeout"));
    }, timeout);

    // Track progress
    xhr.addEventListener("progress", (event) => {
      if (event.lengthComputable) {
        const percentComplete = (event.loaded / event.total) * 100;
        options?.onProgress?.(percentComplete);
      }
    });

    // Handle completion
    xhr.addEventListener("load", () => {
      clearTimeout(timeoutId);
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(xhr.response as Blob);
      } else {
        reject(new Error(`HTTP ${xhr.status}: ${xhr.statusText}`));
      }
    });

    // Handle errors
    xhr.addEventListener("error", () => {
      clearTimeout(timeoutId);
      reject(new Error("Network error during download"));
    });

    xhr.addEventListener("abort", () => {
      clearTimeout(timeoutId);
      reject(new Error("Download aborted"));
    });

    // Configure request
    xhr.open("GET", url);
    xhr.responseType = "blob";

    // Add auth token if available
    if (authToken) {
      xhr.setRequestHeader("authToken", authToken);
    }
    xhr.setRequestHeader("accept", "application/json");

    // Send request
    xhr.send();
  });
};

/**
 * Download a file from My Files section
 */
export const downloadMyFile = async (
  fileId: string,
  filename: string,
  options?: DownloadOptions
): Promise<Blob> => {
  const baseUrl = import.meta.env.VITE_FILE_SEARCH_API_URL || 
    "https://saleslife-file-search-dev.azurewebsites.net";
  
  const downloadUrl = `${baseUrl}/files/${fileId}/download`;
  return downloadFileFromUrl(downloadUrl, options);
};

/**
 * Download a file from Content Manager section
 */
export const downloadContentManagerFile = async (
  fileId: string,
  filename: string,
  options?: DownloadOptions
): Promise<Blob> => {
  const baseUrl = import.meta.env.VITE_FILE_SEARCH_API_URL || 
    "https://saleslife-file-search-dev.azurewebsites.net";
  
  const downloadUrl = `${baseUrl}/content/${fileId}/download`;
  return downloadFileFromUrl(downloadUrl, options);
};

/**
 * Download a document from the Documents API
 * @disabled Documents API is currently disabled
 */
export const downloadDocument = async (
  documentId: string,
  filename: string,
  options?: DownloadOptions
): Promise<Blob> => {
  // Documents API disabled
  // const documentsBaseUrl = import.meta.env.VITE_DOCUMENTS_API_BASE_URL || "https://saleslife-documents-api.azurewebsites.net";
  // const downloadUrl = `${documentsBaseUrl}/documents/download/document/${documentId}`;
  // return downloadFileFromUrl(downloadUrl, options);
  return Promise.reject(new Error("Documents API is disabled"));
};

/**
 * Get download URL for a file (for direct linking)
 */
export const getFileDownloadUrl = (
  fileId: string,
  isMyFile: boolean = true
): string => {
  const baseUrl = import.meta.env.VITE_FILE_SEARCH_API_URL || 
    "https://saleslife-file-search-dev.azurewebsites.net";
  
  if (isMyFile) {
    return `${baseUrl}/files/${fileId}/download`;
  } else {
    return `${baseUrl}/content/${fileId}/download`;
  }
};

/**
 * Get download URL for a document (for direct linking)
 * @disabled Documents API is currently disabled
 */
export const getDocumentDownloadUrl = (_documentId: string): string => {
  // Documents API disabled
  // const documentsBaseUrl = import.meta.env.VITE_DOCUMENTS_API_BASE_URL || "https://saleslife-documents-api.azurewebsites.net";
  // return `${documentsBaseUrl}/documents/download/document/${documentId}`;
  return '';
};
