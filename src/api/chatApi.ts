import { config } from "@/config/env";
import { generateMessageId } from "@/utils/uuidHelper";
import { captureApiError } from "@/utils/errorTracking";

export const CHAT_API_BASE_URL = config.apis.fileSearch;

function getAuthToken(): string {
    return localStorage.getItem("authToken") || "";
}

export interface ChatSession {
    id: string; // mapped from session_id
    title: string;
    messages: Message[];
    file_ids: string[]; // session-level file IDs
    createdAt: Date; // mapped from created_at
    updatedAt: Date; // mapped from updated_at
}

export interface Message {
    id: string;
    text: string;
    isUser: boolean;
    timestamp: Date;
    sources?: Source[];
    viviAgentResponse?: string;
    fileSearchAnswerFound?: boolean;
    viviAgentAnswerFound?: boolean;
}

export interface Source {
    file_id: string;
    filename: string;
    page_number: number | null;
    excerpt: string;
    similarity_score: number;
    download_url?: string;
}

// API Response interfaces
interface ApiSessionItem {
    session_id: string;
    title: string;
    created_at: string;
    updated_at: string;
}

interface ApiSessionDetail {
    session_id: string;
    file_ids: string[];
    messages: ApiMessage[];
}

interface ApiMessage {
    id?: string;
    role: string; // "user" or "assistant"
    content: string;
    created_at?: string;
    timestamp?: string; // Fallback
    sources?: Source[];
}

export const chatApi = {
    // Existing functionality preserved
    createSession: async (): Promise<string> => {
        const startTime = Date.now();
        const response = await fetch(`${CHAT_API_BASE_URL}/7A3C9F12`, {
            method: "POST",
            headers: {
                "accept": "application/json",
                "authToken": getAuthToken(),
            },
            body: "",
        });

        if (!response.ok) {
            if (response.status >= 500 || response.status === 0) {
                captureApiError({ endpoint: "/7A3C9F12", httpStatus: response.status, responseTimeMs: Date.now() - startTime });
            }
            throw new Error(`Failed to create session: ${response.status}`);
        }

        const data = await response.json();
        return data.session_id || data.id || data;
    },

    getSessions: async (
        authToken: string = getAuthToken(),
        query: string = "",
        limit: number = 50,
        offset: number = 0
    ): Promise<{ sessions: ChatSession[], total: number }> => {
        try {
            const params = new URLSearchParams();
            if (query) params.append("q", query);
            params.append("limit", limit.toString());
            params.append("offset", offset.toString());

            const startTime = Date.now();
            const response = await fetch(`${CHAT_API_BASE_URL}/5D8B1A44?${params.toString()}`, {
                method: "GET",
                headers: {
                    "accept": "application/json",
                    "authToken": authToken,
                },
            });

            if (!response.ok) {
                if (response.status >= 500 || response.status === 0) {
                    captureApiError({ endpoint: "/5D8B1A44", httpStatus: response.status, responseTimeMs: Date.now() - startTime });
                }
                throw new Error(`Failed to fetch sessions: ${response.status}`);
            }

            const data = await response.json();
            const items: ApiSessionItem[] = data.items || [];
            const total = data.count || data.total || 0;

            return {
                sessions: items.map((item) => ({
                    id: item.session_id,
                    title: item.title || "Untitled Chat",
                    messages: [], // List endpoint doesn't return messages
                    file_ids: [], // List endpoint doesn't return file_ids
                    createdAt: new Date(item.created_at),
                    updatedAt: new Date(item.updated_at),
                })),
                total: total
            };
        } catch (error) {
            console.error("Error fetching sessions:", error);
            throw error;
        }
    },

    getSession: async (authToken: string = getAuthToken(), sessionId: string): Promise<ChatSession | null> => {
        try {
            const startTime = Date.now();
            const response = await fetch(`${CHAT_API_BASE_URL}/3E0F6C8B/${sessionId}`, {
                method: "GET",
                headers: {
                    "accept": "application/json",
                    "authToken": authToken,
                },
            });

            if (!response.ok) {
                if (response.status === 404) return null;
                if (response.status >= 500 || response.status === 0) {
                    captureApiError({ endpoint: `/3E0F6C8B/${sessionId}`, httpStatus: response.status, responseTimeMs: Date.now() - startTime });
                }
                throw new Error(`Failed to fetch session details: ${response.status}`);
            }

            const data: ApiSessionDetail = await response.json();

            // Map API messages to internal Message format
            const messages: Message[] = (data.messages || []).map((msg, index) => {
                const timestampStr = msg.created_at || msg.timestamp || new Date().toISOString();
                return {
                    id: msg.id || `${sessionId}-msg-${index}`,
                    text: msg.content,
                    isUser: msg.role === 'user',
                    timestamp: new Date(timestampStr),
                    sources: msg.sources
                };
            });

            return {
                id: sessionId,
                title: "", // Placeholder
                messages: messages,
                file_ids: data.file_ids || [],
                createdAt: new Date(), // Placeholder
                updatedAt: new Date(), // Placeholder
            };
        } catch (error) {
            console.error(`Error fetching session ${sessionId}:`, error);
            throw error;
        }
    },

    deleteSession: async (authToken: string = getAuthToken(), sessionId: string): Promise<void> => {
        try {
            const startTime = Date.now();
            const response = await fetch(`${CHAT_API_BASE_URL}/9C12D7E0/${sessionId}`, {
                method: "DELETE",
                headers: {
                    "accept": "application/json",
                    "authToken": authToken,
                },
            });

            if (!response.ok) {
                if (response.status >= 500 || response.status === 0) {
                    captureApiError({ endpoint: `/9C12D7E0/${sessionId}`, httpStatus: response.status, responseTimeMs: Date.now() - startTime });
                }
                throw new Error(`Failed to delete session: ${response.status}`);
            }
        } catch (error) {
            console.error(`Error deleting session ${sessionId}:`, error);
            throw error;
        }
    },

    searchFiles: async (
        query: string,
        sessionId: string,
        fileIds?: string[],
        messageId?: string,
        traceId?: string
    ): Promise<{ answer: string; sources?: Source[]; answer_found?: boolean }> => {
        const finalMessageId = messageId || generateMessageId();
        const startTime = Date.now();
        const headers: Record<string, string> = {
            "accept": "application/json",
            "authToken": getAuthToken(),
            "X-Session-Id": sessionId,
            "X-Message-Id": finalMessageId,
            "Content-Type": "application/json",
        };
        if (traceId) headers["X-Trace-Id"] = traceId;
        const response = await fetch(`${CHAT_API_BASE_URL}/2FFCDDD8?my_files=false`, {
            method: "POST",
            headers,
            body: JSON.stringify({
                query,
                file_ids: fileIds && fileIds.length > 0 ? fileIds : undefined,
            }),
        });

        if (!response.ok) {
            if (response.status >= 500 || response.status === 0) {
                captureApiError({ endpoint: "/2FFCDDD8", httpStatus: response.status, responseTimeMs: Date.now() - startTime });
            }
            if (response.status === 400) {
                throw new Error("Unexpected error occurred. Please contact administrator.");
            }
            throw new Error(`API request failed with status ${response.status}`);
        }

        return response.json();
    },
};
