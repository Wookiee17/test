// Simple ApiError class definition
export class ApiError extends Error {
    status?: number;
    constructor(message: string, options?: { status?: number }) {
        super(message);
        this.status = options?.status;
    }
}


const getBaseUrl = () => {
    return import.meta.env.VITE_FILE_SEARCH_API_URL || "https://saleslife-file-search-dev-811039469089.europe-north1.run.app";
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
            throw new ApiError(errorMessage, { status: response.status });
        }
    } catch (error) {
        console.error("Error deleting file:", error);
        throw error;
    }
};

/**
 * Fetches the list of files from the File Search Service.
 * Endpoint: GET /1BBE34A2
 * @param myFiles - If true, fetches "my files". If false, fetches "content manager" files.
 */
export const getFiles = async (myFiles: boolean): Promise<FileItem[]> => {
    const token = localStorage.getItem("authToken");
    if (!token) {
        throw new Error("No authentication token found");
    }

    // Using the ID provided in the user request for the endpoint
    const url = `${getBaseUrl()}/1BBE34A2?my_files=${myFiles}`;

    try {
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
            throw new ApiError(errorMessage, { status: response.status });
        }

        const data: GetFilesResponse = await response.json();
        return data.items || [];
    } catch (error) {
        console.error("Error fetching files:", error);
        throw error;
    }
};
