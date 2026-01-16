import { useState, useMemo } from "react";
import { Search, Plus, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ChatSession {
    id: string;
    title: string;
    messages: Array<{
        id: string;
        text: string;
        isUser: boolean;
        timestamp: Date;
    }>;
    createdAt: Date;
    updatedAt: Date;
}

interface ChatHistorySidebarProps {
    sessions: ChatSession[];
    currentSessionId: string | null;
    onNewChat: () => void;
    onSelectSession: (sessionId: string) => void;
    onDeleteSession?: (sessionId: string) => void;
}

// Group sessions by date
const groupSessionsByDate = (sessions: ChatSession[]) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    const groups: { label: string; sessions: ChatSession[] }[] = [
        { label: "Today", sessions: [] },
        { label: "Yesterday", sessions: [] },
        { label: "Previous 7 Days", sessions: [] },
        { label: "Older", sessions: [] },
    ];

    sessions.forEach((session) => {
        const sessionDate = new Date(session.updatedAt);
        const sessionDay = new Date(
            sessionDate.getFullYear(),
            sessionDate.getMonth(),
            sessionDate.getDate()
        );

        if (sessionDay.getTime() >= today.getTime()) {
            groups[0].sessions.push(session);
        } else if (sessionDay.getTime() >= yesterday.getTime()) {
            groups[1].sessions.push(session);
        } else if (sessionDay.getTime() >= lastWeek.getTime()) {
            groups[2].sessions.push(session);
        } else {
            groups[3].sessions.push(session);
        }
    });

    return groups.filter((group) => group.sessions.length > 0);
};

export function ChatHistorySidebar({
    sessions,
    currentSessionId,
    onNewChat,
    onSelectSession,
}: ChatHistorySidebarProps) {
    const [searchQuery, setSearchQuery] = useState("");

    const filteredSessions = useMemo(() => {
        if (!searchQuery.trim()) return sessions;
        const query = searchQuery.toLowerCase();
        return sessions.filter(
            (session) =>
                session.title.toLowerCase().includes(query) ||
                session.messages.some((m) => m.text.toLowerCase().includes(query))
        );
    }, [sessions, searchQuery]);

    const groupedSessions = useMemo(
        () => groupSessionsByDate(filteredSessions),
        [filteredSessions]
    );

    return (
        <div className="flex flex-col h-full w-[250px] border-r border-border bg-muted/30">
            {/* Header with New Chat button */}
            <div className="p-3 border-b border-border">
                <button
                    onClick={onNewChat}
                    className={cn(
                        "w-full flex items-center gap-2 px-3 py-2 rounded-lg",
                        "bg-background border border-border text-foreground",
                        "hover:bg-muted transition-colors",
                        "text-sm font-medium"
                    )}
                >
                    <Plus className="h-4 w-4" />
                    New Chat
                </button>
            </div>

            {/* Search */}
            <div className="p-3 border-b border-border">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search chats..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={cn(
                            "w-full pl-9 pr-3 py-2 rounded-lg",
                            "bg-background border border-input",
                            "text-sm text-foreground placeholder:text-muted-foreground",
                            "focus:outline-none focus:ring-1 focus:ring-ring"
                        )}
                    />
                </div>
            </div>

            {/* Chat History List */}
            <div className="flex-1 overflow-y-auto scrollbar-thin">
                {groupedSessions.length === 0 ? (
                    <div className="p-4 text-center text-sm text-muted-foreground">
                        {searchQuery ? "No chats found" : "No chat history yet"}
                    </div>
                ) : (
                    groupedSessions.map((group) => (
                        <div key={group.label} className="py-2">
                            <div className="px-4 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                {group.label}
                            </div>
                            {group.sessions.map((session) => (
                                <button
                                    key={session.id}
                                    onClick={() => onSelectSession(session.id)}
                                    className={cn(
                                        "w-full flex items-center gap-3 px-4 py-2.5 text-left",
                                        "hover:bg-muted transition-colors",
                                        "text-sm",
                                        currentSessionId === session.id &&
                                        "bg-muted border-l-2 border-primary"
                                    )}
                                >
                                    <MessageSquare className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                                    <span className="truncate text-foreground">
                                        {session.title || "New Chat"}
                                    </span>
                                </button>
                            ))}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
