import { API_BASE_URL } from "@/lib/utils";

// API Endpoints for Prompts
const PROMPTS_ENDPOINTS = {
    CREATE: "F6G7H8I9",
    GET_ALL: "G7H8I9J0",
    GET_BY_ID: "H8I9J0K1",
    UPDATE: "I9J0K1L2",
    DELETE: "J0K1L2M3",
} as const;

// Types matching the actual API response structure
export interface ApiPrompt {
    id: string;
    name: string;
    promptText: string;
    industry?: string;
    industryId?: string;
    userId?: string;
    orgId?: string;
    isActive?: boolean;
    showSequence?: number;
    isConnectDMTemplate?: boolean;
    createdDate?: string;
    modifiedDate?: string;
    promptTypeId?: string;
    promptTypeName?: string;
    source?: string;
}

export interface ApiPromptGroup {
    promptTypeId: string;
    promptTypeName: string;
    description?: string;
    showSequence: number;
    prompts: ApiPrompt[];
    count: number;
}

export interface GetPromptsResponse {
    promptGroups: ApiPromptGroup[];
    totalGroups: number;
    totalPrompts: number;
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
}

// Helper to get auth token
const getAuthToken = (): string => {
    return localStorage.getItem("authToken") || "";
};

// Get all prompts (returns grouped structure)
export async function getPrompts(): Promise<GetPromptsResponse> {
    const response = await fetch(`${API_BASE_URL}/${PROMPTS_ENDPOINTS.GET_ALL}`, {
        method: "GET",
        headers: {
            authToken: getAuthToken(),
        },
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch prompts: ${response.statusText}`);
    }

    const data = await response.json();
    return data as GetPromptsResponse;
}

// Get prompt by ID
export async function getPromptById(id: string): Promise<ApiPrompt | null> {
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
        throw new Error(`Failed to fetch prompt: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data || data || null;
}

// Create a new prompt
export async function createPrompt(
    prompt: CreatePromptRequest
): Promise<ApiPrompt> {
    const response = await fetch(`${API_BASE_URL}/${PROMPTS_ENDPOINTS.CREATE}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            authToken: getAuthToken(),
        },
        body: JSON.stringify(prompt),
    });

    if (!response.ok) {
        throw new Error(`Failed to create prompt: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data || data;
}

// Update an existing prompt
export async function updatePrompt(
    prompt: UpdatePromptRequest
): Promise<ApiPrompt> {
    const response = await fetch(`${API_BASE_URL}/${PROMPTS_ENDPOINTS.UPDATE}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            authToken: getAuthToken(),
        },
        body: JSON.stringify(prompt),
    });

    if (!response.ok) {
        throw new Error(`Failed to update prompt: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data || data;
}

// Delete a prompt
export async function deletePrompt(id: string): Promise<void> {
    const response = await fetch(
        `${API_BASE_URL}/${PROMPTS_ENDPOINTS.DELETE}?id=${id}`,
        {
            method: "DELETE",
            headers: {
                authToken: getAuthToken(),
            },
        }
    );

    if (!response.ok) {
        throw new Error(`Failed to delete prompt: ${response.statusText}`);
    }
}
