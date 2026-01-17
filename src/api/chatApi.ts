
export const CHAT_API_BASE_URL = "https://saleslife-file-search-dev-811039469089.europe-north1.run.app";

function getAuthToken(): string {
    return localStorage.getItem("authToken") || "";
}

export interface ChatSession {
    id: string; // mapped from session_id
    title: string;
    messages: Message[];
    createdAt: Date; // mapped from created_at
    updatedAt: Date; // mapped from updated_at
}

export interface Message {
    id: string;
    text: string;
    isUser: boolean;
    timestamp: Date;
    sources?: Source[];
}

export interface Source {
    file_id: string;
    filename: string;
    page_number: number;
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
        const response = await fetch(`${CHAT_API_BASE_URL}/sessions`, {
            method: "POST",
            headers: {
                "accept": "application/json",
                "authToken": getAuthToken(),
            },
            body: "",
        });

        if (!response.ok) {
            throw new Error(`Failed to create session: ${response.status}`);
        }

        const data = await response.json();
        return data.session_id || data.id || data;
    },

    getSessions: async (authToken: string = getAuthToken()): Promise<ChatSession[]> => {
        try {
            const response = await fetch(`${CHAT_API_BASE_URL}/sessions`, {
                method: "GET",
                headers: {
                    "accept": "application/json",
                    "authToken": authToken,
                },
            });

            if (!response.ok) {
                throw new Error(`Failed to fetch sessions: ${response.status}`);
            }

            const data = await response.json();
            const items: ApiSessionItem[] = data.items || [];

            return items.map((item) => ({
                id: item.session_id,
                title: item.title || "Untitled Chat",
                messages: [], // List endpoint doesn't return messages
                createdAt: new Date(item.created_at),
                updatedAt: new Date(item.updated_at),
            }));
        } catch (error) {
            console.error("Error fetching sessions:", error);
            throw error;
        }
    },

    getSession: async (authToken: string = getAuthToken(), sessionId: string): Promise<ChatSession | null> => {
        try {
            const response = await fetch(`${CHAT_API_BASE_URL}/sessions/${sessionId}`, {
                method: "GET",
                headers: {
                    "accept": "application/json",
                    "authToken": authToken,
                },
            });

            if (!response.ok) {
                if (response.status === 404) return null;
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
            const response = await fetch(`${CHAT_API_BASE_URL}/sessions/${sessionId}`, {
                method: "DELETE",
                headers: {
                    "accept": "application/json",
                    "authToken": authToken,
                },
            });

            if (!response.ok) {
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
        fileIds?: string[]
    ): Promise<{ answer: string; sources?: Source[] }> => {
        const response = await fetch(`${CHAT_API_BASE_URL}/2FFCDDD8?my_files=false`, {
            method: "POST",
            headers: {
                "accept": "application/json",
                "authToken": getAuthToken(),
                "X-Session-Id": sessionId,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                query,
                file_ids: fileIds && fileIds.length > 0 ? fileIds : undefined,
            }),
        });

        if (!response.ok) {
            if (response.status === 400) {
                throw new Error("Unexpected error occurred. Please contact administrator.");
            }
            throw new Error(`API request failed with status ${response.status}`);
        }

        return response.json();
    },
};
