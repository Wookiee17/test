import { captureApiError } from '@/utils/errorTracking';

// Simple ApiError class definition
export class ApiError extends Error {
    status?: number;
    constructor(message: string, options?: { status?: number }) {
        super(message);
        this.status = options?.status;
    }
}


const getBaseUrl = () => {
    return import.meta.env.VITE_FILE_SEARCH_API_URL || "https://dev.filesearch.saleslife.ai";
};

export interface FileItem {
    id: string;
    original_filename: string;
    content_type: string;
    size_bytes: number;
    status: string;
    error_message: string | null;
    created_at: string;
    updated_at: string;
    download_url?: string | null;
}

export interface GetFilesResponse {
    items: FileItem[];
    count: number;
}

export interface FileProgress {
    id: string;
    progress?: number;
    status?: string;
    error?: string;
}

/**
 * Uploads a file to the File Search Service.
 * Endpoint: POST /AEE22A80
 * @param myFiles - If true, uploads as "my file". If false, uploads as "content manager" file.
 */
export const uploadFile = async (file: File, myFiles: boolean): Promise<void> => {
    const token = localStorage.getItem("authToken");
    if (!token) {
        throw new Error("No authentication token found");
    }

    const formData = new FormData();
    formData.append("upload", file);

    // Using the ID provided in the user request for the endpoint
    const url = `${getBaseUrl()}/AEE22A80?my_files=${myFiles}`;

    try {
        const startTime = Date.now();
        const response = await fetch(url, {
            method: "POST",
            headers: {
                authToken: token,
                // Content-Type is set automatically by the browser when using FormData
                accept: "application/json",
            },
            body: formData,
        });

        if (!response.ok) {
            let errorMessage = "Failed to upload file";
            try {
                const errorData = await response.json();
                errorMessage = errorData.message || errorData.error || errorMessage;
            } catch (e) {
                // Ignore JSON parsing error
            }
            if (response.status >= 500 || response.status === 0) {
                captureApiError({ endpoint: "/AEE22A80", httpStatus: response.status, responseTimeMs: Date.now() - startTime, errorMessage });
            }
            throw new ApiError(errorMessage, { status: response.status });
        }
    } catch (error) {
        console.error("Error uploading file:", error);
        throw error;
    }
};

/**
 * Deletes a file from the File Search Service.
 * Endpoint: DELETE /0D2EE8A1/{file_id}
 */
export const deleteFile = async (fileId: string): Promise<void> => {
    const token = localStorage.getItem("authToken");
    if (!token) {
        throw new Error("No authentication token found");
    }

    const url = `${getBaseUrl()}/0D2EE8A1/${fileId}`;

    try {
        const startTime = Date.now();
        const response = await fetch(url, {
            method: "DELETE",
            headers: {
                authToken: token,
                accept: "application/json",
            },
        });

        if (!response.ok) {
            let errorMessage = "Failed to delete file";
            try {
                const errorData = await response.json();
                errorMessage = errorData.message || errorData.error || errorMessage;
            } catch (e) {
                // Ignore JSON parsing error
            }
            if (response.status >= 500 || response.status === 0) {
                captureApiError({ endpoint: `/0D2EE8A1/${fileId}`, httpStatus: response.status, responseTimeMs: Date.now() - startTime, errorMessage });
            }
            throw new ApiError(errorMessage, { status: response.status });
        }
    } catch (error) {
        console.error("Error deleting file:", error);
        throw error;
    }
};

/**
 * Fetches the list of valid file statuses.
 * Endpoint: GET /83F8D0B1
 */
export const getFileStatuses = async (): Promise<string[]> => {
    const token = localStorage.getItem("authToken");
    if (!token) {
        throw new Error("No authentication token found");
    }

    const url = `${getBaseUrl()}/83F8D0B1`;

    try {
        const response = await fetch(url, {
            method: "GET",
            headers: {
                authToken: token,
                accept: "application/json",
            },
        });

        if (!response.ok) {
            let errorMessage = "Failed to fetch file statuses";
            try {
                const errorData = await response.json();
                errorMessage = errorData.message || errorData.error || errorMessage;
            } catch (e) {
                // Ignore JSON parsing error
            }
            throw new ApiError(errorMessage, { status: response.status });
        }

        const data: { items: { name: string; description: string }[] } = await response.json();
        return data.items?.map(item => item.name) || [];
    } catch (error) {
        console.error("Error fetching file statuses:", error);
        return []; // Return empty array on error to avoid breaking UI
    }
};

/**
 * Fetches the list of files from the File Search Service.
 * Endpoint: GET /1BBE34A2
 * @param myFiles - If true, fetches "my files". If false, fetches "content manager" files.
 * @param search - Optional search term (q).
 * @param fileStatus - Optional status filter.
 */
export const getFiles = async (
    myFiles: boolean,
    search?: string,
    fileStatus?: string,
    limit: number = 20,
    offset: number = 0
): Promise<{ items: FileItem[], count: number }> => {
    const token = localStorage.getItem("authToken");
    if (!token) {
        throw new Error("No authentication token found");
    }

    // Using the ID provided in the user request for the endpoint
    let url = `${getBaseUrl()}/1BBE34A2?my_files=${myFiles}`;

    if (search) {
        url += `&q=${encodeURIComponent(search)}`;
    }

    if (fileStatus && fileStatus !== "All") {
        url += `&file_status=${encodeURIComponent(fileStatus)}`;
    }

    url += `&limit=${limit}&offset=${offset}`;



    try {
        const startTime = Date.now();
        const response = await fetch(url, {
            method: "GET",
            headers: {
                authToken: token,
                accept: "application/json",
            },
        });

        if (!response.ok) {
            let errorMessage = "Failed to fetch files";
            try {
                const errorData = await response.json();
                errorMessage = errorData.message || errorData.error || errorMessage;
            } catch (e) {
                // Ignore JSON parsing error
            }
            if (response.status >= 500 || response.status === 0) {
                captureApiError({ endpoint: "/1BBE34A2", httpStatus: response.status, responseTimeMs: Date.now() - startTime, errorMessage });
            }
            throw new ApiError(errorMessage, { status: response.status });
        }

        const data: GetFilesResponse = await response.json();
        return { items: data.items || [], count: data.count || 0 };
    } catch (error) {
        console.error("Error fetching files:", error);
        throw error;
    }
};

/**
 * Fetches file processing progress for multiple files.
 * Endpoint: GET /C2F0D6A9
 * @param fileIds - Array of file IDs to fetch progress for
 */
export const getFileProgress = async (fileIds: string[]): Promise<FileProgress[]> => {
    const token = localStorage.getItem("authToken");
    if (!token) {
        throw new Error("No authentication token found");
    }

    if (!fileIds || fileIds.length === 0) {
        return [];
    }

    const fileIdsParam = fileIds.join(",");
    const url = `${getBaseUrl()}/C2F0D6A9?file_ids=${encodeURIComponent(fileIdsParam)}`;

    try {
        const startTime = Date.now();
        const response = await fetch(url, {
            method: "GET",
            headers: {
                authToken: token,
                accept: "application/json",
            },
        });

        if (!response.ok) {
            let errorMessage = "Failed to fetch file progress";
            try {
                const errorData = await response.json();
                errorMessage = errorData.message || errorData.error || errorMessage;
            } catch (e) {
                // Ignore JSON parsing error
            }
            if (response.status >= 500 || response.status === 0) {
                captureApiError({ endpoint: "/C2F0D6A9", httpStatus: response.status, responseTimeMs: Date.now() - startTime, errorMessage });
            }
            throw new ApiError(errorMessage, { status: response.status });
        }

        const data = await response.json();
        return data.items || data || [];
    } catch (error) {
        console.error("Error fetching file progress:", error);
        return [];
    }
};

/**
 * Fetches the download URL for a specific file.
 * Endpoint: GET /D4E5F6A7/{file_id}
 * @param fileId - ID of the file to get the download URL for
 * @returns The download URL string
 */
export const getFileDownloadUrl = async (fileId: string): Promise<string> => {
    const token = localStorage.getItem("authToken");
    if (!token) {
        throw new Error("No authentication token found");
    }

    const url = `${getBaseUrl()}/D4E5F6A7/${fileId}`;

    try {
        const startTime = Date.now();
        const response = await fetch(url, {
            method: "GET",
            headers: {
                authToken: token,
                accept: "application/json",
            },
        });

        if (!response.ok) {
            let errorMessage = "Failed to get download URL";
            try {
                const errorData = await response.json();
                errorMessage = errorData.message || errorData.error || errorMessage;
            } catch (e) {
                // Ignore JSON parsing error
            }
            if (response.status >= 500 || response.status === 0) {
                captureApiError({ endpoint: `/D4E5F6A7/${fileId}`, httpStatus: response.status, responseTimeMs: Date.now() - startTime, errorMessage });
            }
            throw new ApiError(errorMessage, { status: response.status });
        }

        const data = await response.json();
        return data.download_url;
    } catch (error) {
        console.error("Error fetching download URL:", error);
        throw error;
    }
};

/**
 * Retries file processing for a file stuck in processing state.
 * Endpoint: POST /F3A7B9C2/{file_id}
 * @param fileId - ID of the file to retry processing
 */
export const retryFileProcessing = async (fileId: string): Promise<void> => {
    const token = localStorage.getItem("authToken");
    if (!token) {
        throw new Error("No authentication token found");
    }

    const url = `${getBaseUrl()}/F3A7B9C2/${fileId}`;

    try {
        const startTime = Date.now();
        const response = await fetch(url, {
            method: "POST",
            headers: {
                authToken: token,
                accept: "application/json",
            },
        });

        if (!response.ok) {
            let errorMessage = "Failed to retry file processing";
            try {
                const errorData = await response.json();
                errorMessage = errorData.message || errorData.error || errorMessage;
            } catch (e) {
                // Ignore JSON parsing error
            }
            if (response.status >= 500 || response.status === 0) {
                captureApiError({ endpoint: `/F3A7B9C2/${fileId}`, httpStatus: response.status, responseTimeMs: Date.now() - startTime, errorMessage });
            }
            throw new ApiError(errorMessage, { status: response.status });
        }
    } catch (error) {
        console.error("Error retrying file processing:", error);
        throw error;
    }
};

/**
 * Fetches the raw text content of a file via its download URL.
 * Uses authToken so the request goes through the authenticated API proxy.
 * @param downloadUrl - Pre-signed download URL from getFileDownloadUrl
 */
export const getFileContent = async (downloadUrl: string): Promise<string> => {
    const token = localStorage.getItem("authToken");
    const response = await fetch(downloadUrl, {
        headers: token ? { authToken: token } : {},
    });
    if (!response.ok) throw new Error(`Failed to fetch file content (${response.status})`);
    return response.text();
};
