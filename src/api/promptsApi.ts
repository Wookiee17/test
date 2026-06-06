import { API_BASE_URL, CORE_API_BASE_URL, getAppVersionParam } from "@/lib/utils";
import { captureApiError } from "@/utils/errorTracking";

// API Endpoints for Prompts
const PROMPTS_ENDPOINTS = {
    CREATE: "F6G7H8I9",
    GET_ALL: "11032EFC",
    GET_BY_ID: "H8I9J0K1",
    UPDATE: "1A0587D3",
    DELETE: "J0K1L2M3",
    GET_VERSIONS: "A7C1D2E3",
    GET_HISTORY: "B8D2E3F4",
    MAKE_LIVE: "C9E3F4A5",
    SET_ACCESSIBLE_ORG_WIDE: "D0F4A5B6",
    UNDO_SET_ACCESSIBLE_ORG_WIDE: "7B1C9D2E",
    GET_BY_SELECTED_VERSION: "E2A1B3C4",
} as const;

// Types matching the actual API response structure
export interface ApiPrompt {
    id: string;
    promptTypeId?: string;
    promptTypeName?: string;
    name: string;
    description?: string | null;
    promptText?: string;
    industry?: string;
    industryId?: string;
    tags?: string;
    note?: string;
    isActive?: boolean;
    isLive?: boolean;
    canClone?: boolean;
    canDelete?: boolean;
    canEdit?: boolean;
    isAccessibleOrgWide?: boolean;
    userId?: string;
    orgId?: string;
    showSequence?: number;
    isConnectDMTemplate?: boolean;
    isFavourite?: boolean;
    createdDate?: string;
    modifiedDate?: string;
    source?: string;
}

export interface ApiPromptGroup {
    promptTypeId: string;
    promptTypeName: string;
    description?: string;
    showSequence: number;
    prompts: ApiPrompt[];
    count?: number;
}

export interface GetPromptsResponse {
    promptGroups: ApiPromptGroup[];
    totalGroups: number;
    totalPrompts: number;
    cached?: boolean;
}

export interface ApiPromptVersion {
    id?: string;
    promptVersionId?: string;
    version?: string;
    versionNumber?: string | number;
    author?: string;
    createdDate?: string;
    modifiedDate?: string;
    isLive?: boolean;
}

export interface ApiPromptHistoryEntry {
    id?: string;
    promptHistoryId?: string;
    promptId?: string;
    promptVersionId?: string;
    author?: string;
    action?: string;
    actionHappened?: string;
    note?: string | null;
    createdDate?: string;
    timestamp?: string;
    promptText?: string;
}

export interface MakeLivePromptRequest {
    PromptId: string;
    PromptVersionId: string;
}

export interface SetAccessibleOrgWideRequest {
    PromptId: string;
    IsAccessibleOrgWide: boolean;
}

export interface UndoSetAccessibleOrgWideRequest {
    PromptId: string;
}

export interface GetPromptBySelectedVersionRequest {
    PromptId: string;
    PromptVersionId: string;
}

export interface CoreLlmModelsResponse {
    success: boolean;
    status_code: number;
    message?: string;
    data?: {
        models?: Array<{
            name: string;
            models: string[];
        }>;
    };
}

export interface CoreRunPromptPreviewRequest {
    model: string;
    prompt: string;
    type?: string;
    metadata?: Record<string, string>;
    variables?: Record<string, string>;
}

export interface CoreRunPromptPreviewResponse {
    success: boolean;
    status_code: number;
    error_code?: string;
    error?: string;
    message?: string;
    data?: {
        results?: Array<{
            name: string;
            model: string;
            output: string;
        }>;
    };
}

export interface CreatePromptRequest {
    Name: string;
    Description?: string;
    PromptText: string;
    Tags?: string;
    Note?: string;
    PromptTypeId?: string;
    Industry?: string;
    IndustryId?: string;
    IsConnectDMTemplate?: boolean;
    ShowSequence?: number;
    CanClone?: boolean;
    IsAccessibleOrgWide?: boolean;

    // Email Templates
    Subject?: string;
    Citations?: string | string[];
    EmailTypeId?: string;
}

export interface UpdatePromptRequest extends CreatePromptRequest {
    Id: string;
    PromptTypeId?: string;
}

// Helper to get auth token
const getAuthToken = (): string => {
    return localStorage.getItem("authToken") || "";
};

const requireAuthToken = (): string => {
    const token = getAuthToken();
    if (!token) {
        throw new ApiError("No auth token found", { code: "AUTH_MISSING" });
    }
    return token;
};

export class ApiError extends Error {
    status?: number;
    code?: string;

    constructor(message: string, options?: { status?: number; code?: string }) {
        super(message);
        this.name = "ApiError";
        this.status = options?.status;
        this.code = options?.code;
    }
}

async function extractServerErrorMessage(response: Response): Promise<string | undefined> {
    try {
        const raw = (await response.clone().json()) as unknown;
        if (raw && typeof raw === "object") {
            const obj = raw as Record<string, unknown>;
            const message = typeof obj.message === "string" ? obj.message : undefined;
            const error = typeof obj.error === "string" ? obj.error : undefined;
            const title = typeof obj.title === "string" ? obj.title : undefined;
            const errorCode = typeof obj.error_code === "string" ? obj.error_code : undefined;
            return error || message || title || errorCode;
        }
    } catch {
        // ignore
    }

    try {
        const text = await response.clone().text();
        const trimmed = text.trim();
        return trimmed ? trimmed : undefined;
    } catch {
        return undefined;
    }
}

async function throwApiError(response: Response, fallbackMessage: string, startTime?: number): Promise<never> {
    let serverMsg: string | undefined;
    let serverCode: string | undefined;

    try {
        const raw = (await response.clone().json()) as unknown;
        if (raw && typeof raw === "object") {
            const obj = raw as Record<string, unknown>;
            const message = typeof obj.message === "string" ? obj.message : undefined;
            const error = typeof obj.error === "string" ? obj.error : undefined;
            const title = typeof obj.title === "string" ? obj.title : undefined;
            const errorCode = typeof obj.error_code === "string" ? obj.error_code : undefined;
            serverMsg = error || message || title;
            serverCode = errorCode;
        }
    } catch {
        // ignore
    }

    if (!serverMsg) {
        serverMsg = await extractServerErrorMessage(response);
    }

    const endpoint = new URL(response.url).pathname;
    if (response.status >= 500 || response.status === 0) {
      captureApiError({ endpoint, httpStatus: response.status, responseTimeMs: startTime ? Date.now() - startTime : 0, errorMessage: serverMsg });
    }

    throw new ApiError(serverMsg || fallbackMessage, { status: response.status, code: serverCode });
}

export function getUserReadablePromptError(error: unknown, fallbackMessage: string): string {
    if (error instanceof ApiError) {
        if (error.code === "AUTH_MISSING" || error.status === 401) {
            return "Your session has expired. Please sign in again.";
        }
        if (error.status === 403) {
            return "You don't have permission to perform this action.";
        }
        if (error.status === 404) {
            return "That prompt could not be found. Please refresh and try again.";
        }
        if (error.status && error.status >= 500) {
            return "Something went wrong on our side. Please try again in a moment.";
        }
        return error.message || fallbackMessage;
    }

    if (error instanceof Error) {
        if (error.name === "TypeError") {
            return "Couldn't reach the server. Check your internet connection and try again.";
        }
        if (error.message.toLowerCase().includes("auth token")) {
            return "Your session has expired. Please sign in again.";
        }
        return error.message || fallbackMessage;
    }

    return fallbackMessage;
}

export async function getCoreLlmModels(xClient: string): Promise<CoreLlmModelsResponse> {
    const authToken = requireAuthToken();
    const response = await fetch(`${CORE_API_BASE_URL}/7783783F?x-client=${encodeURIComponent(xClient)}`, {
        method: "GET",
        headers: {
            accept: "application/json",
            authToken,
        },
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch LLM models: ${response.status}`);
    }

    const data = (await response.json()) as CoreLlmModelsResponse;
    return data;
}

export async function runCorePromptPreview(
    payload: CoreRunPromptPreviewRequest,
    xClient: string
): Promise<CoreRunPromptPreviewResponse> {
    const authToken = requireAuthToken();
    const response = await fetch(`${CORE_API_BASE_URL}/D3D43102?x-client=${encodeURIComponent(xClient)}`, {
        method: "POST",
        headers: {
            accept: "application/json",
            "Content-Type": "application/json",
            authToken,
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        await throwApiError(response, `Failed to run preview: ${response.status}`);
    }

    const data = (await response.json()) as CoreRunPromptPreviewResponse;
    return data;
}

// Get all prompts (returns grouped structure)
export async function getPrompts(): Promise<GetPromptsResponse> {
    const startTime = Date.now();
    const response = await fetch(`${API_BASE_URL}/${PROMPTS_ENDPOINTS.GET_ALL}`, {
        method: "GET",
        headers: {
            authToken: getAuthToken(),
        },
    });

    if (!response.ok) {
        await throwApiError(response, "Failed to fetch prompts", startTime);
    }

    const data = await response.json();
    return data as GetPromptsResponse;
}

// Get prompt by ID
export async function getPromptById(id: string): Promise<ApiPrompt | null> {
    const startTime = Date.now();
    const response = await fetch(
        `${API_BASE_URL}/${PROMPTS_ENDPOINTS.GET_BY_ID}?id=${id}`,
        {
            method: "GET",
            headers: {
                authToken: getAuthToken(),
            },
        }
    );

    if (!response.ok) {
        await throwApiError(response, "Failed to fetch prompt", startTime);
    }

    const data = await response.json();
    return data.data || data || null;
}

// Create a new prompt
export async function createPrompt(
    prompt: CreatePromptRequest
): Promise<ApiPrompt> {
    const startTime = Date.now();
    const response = await fetch(`${API_BASE_URL}/${PROMPTS_ENDPOINTS.CREATE}?${getAppVersionParam()}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            authToken: getAuthToken(),
        },
        body: JSON.stringify(prompt),
    });

    if (!response.ok) {
        await throwApiError(response, "Failed to create prompt", startTime);
    }

    const data = await response.json();
    return data.data || data;
}

// Update an existing prompt
export async function updatePrompt(
    prompt: UpdatePromptRequest
): Promise<ApiPrompt> {
    const startTime = Date.now();
    const response = await fetch(`${API_BASE_URL}/${PROMPTS_ENDPOINTS.UPDATE}?${getAppVersionParam()}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            authToken: getAuthToken(),
        },
        body: JSON.stringify(prompt),
    });

    if (!response.ok) {
        await throwApiError(response, "Failed to update prompt", startTime);
    }

    const data = await response.json();
    return data.data || data;
}

// Delete a prompt
export async function deletePrompt(id: string): Promise<void> {
    const startTime = Date.now();
    const response = await fetch(
        `${API_BASE_URL}/${PROMPTS_ENDPOINTS.DELETE}?id=${id}&${getAppVersionParam()}`,
        {
            method: "DELETE",
            headers: {
                authToken: getAuthToken(),
            },
        }
    );

    if (!response.ok) {
        await throwApiError(response, "Failed to delete prompt", startTime);
    }
}

export async function getPromptVersions(promptId: string): Promise<ApiPromptVersion[]> {
    const startTime = Date.now();
    const response = await fetch(
        `${API_BASE_URL}/${PROMPTS_ENDPOINTS.GET_VERSIONS}?promptId=${encodeURIComponent(promptId)}`,
        {
            method: "GET",
            headers: {
                authToken: getAuthToken(),
            },
        }
    );

    if (!response.ok) {
        await throwApiError(response, "Failed to fetch prompt versions", startTime);
    }

    const data = await response.json();
    if (Array.isArray(data)) return data as ApiPromptVersion[];
    if (Array.isArray(data?.versions)) return data.versions as ApiPromptVersion[];
    if (Array.isArray(data?.data)) return data.data as ApiPromptVersion[];
    if (Array.isArray(data?.data?.versions)) return data.data.versions as ApiPromptVersion[];
    return [];
}

export async function getPromptHistory(promptId: string): Promise<ApiPromptHistoryEntry[]> {
    const startTime = Date.now();
    const response = await fetch(
        `${API_BASE_URL}/${PROMPTS_ENDPOINTS.GET_HISTORY}?promptId=${encodeURIComponent(promptId)}`,
        {
            method: "GET",
            headers: {
                authToken: getAuthToken(),
            },
        }
    );

    if (!response.ok) {
        await throwApiError(response, "Failed to fetch prompt history", startTime);
    }

    const data = await response.json();
    if (Array.isArray(data)) return data as ApiPromptHistoryEntry[];
    if (Array.isArray(data?.history)) return data.history as ApiPromptHistoryEntry[];
    if (Array.isArray(data?.data)) return data.data as ApiPromptHistoryEntry[];
    if (Array.isArray(data?.data?.history)) return data.data.history as ApiPromptHistoryEntry[];
    return [];
}

export async function makeLivePrompt(payload: MakeLivePromptRequest): Promise<void> {
    const startTime = Date.now();
    const response = await fetch(`${API_BASE_URL}/${PROMPTS_ENDPOINTS.MAKE_LIVE}?${getAppVersionParam()}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            authToken: getAuthToken(),
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        await throwApiError(response, "Failed to make prompt live", startTime);
    }
}

export async function setPromptAccessibleOrgWide(payload: SetAccessibleOrgWideRequest): Promise<void> {
    const startTime = Date.now();
    const response = await fetch(`${API_BASE_URL}/${PROMPTS_ENDPOINTS.SET_ACCESSIBLE_ORG_WIDE}?${getAppVersionParam()}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            authToken: getAuthToken(),
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        await throwApiError(response, "Failed to update prompt accessibility", startTime);
    }
}

export async function undoSetPromptAccessibleOrgWide(payload: UndoSetAccessibleOrgWideRequest): Promise<void> {
    const startTime = Date.now();
    const response = await fetch(`${API_BASE_URL}/${PROMPTS_ENDPOINTS.UNDO_SET_ACCESSIBLE_ORG_WIDE}?${getAppVersionParam()}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            authToken: getAuthToken(),
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        await throwApiError(response, "Failed to undo prompt accessibility", startTime);
    }
}

export async function getPromptBySelectedVersion(
    payload: GetPromptBySelectedVersionRequest
): Promise<ApiPrompt | null> {
    const startTime = Date.now();
    const response = await fetch(`${API_BASE_URL}/${PROMPTS_ENDPOINTS.GET_BY_SELECTED_VERSION}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            authToken: getAuthToken(),
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        await throwApiError(response, "Failed to load that prompt version", startTime);
    }

    const data = await response.json();
    return data?.data || data || null;
}
