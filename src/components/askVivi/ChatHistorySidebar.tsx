import { useState, useMemo, useEffect } from "react";
import { Search, Plus, MessageSquare, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ChatSession } from "@/api/chatApi";

interface ChatHistorySidebarProps {
    sessions: ChatSession[];
    currentSessionId: string | null;
    onNewChat: () => void;
    onSelectSession: (sessionId: string) => void;
    onDeleteSession?: (sessionId: string) => void;
    onSearch?: (query: string) => void;
    onLoadMore?: () => void;
    hasMore?: boolean;
    isLoading?: boolean;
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
        // Ensure updatedAt is a Date object (fetch might return string if not parsed correctly, but api/chatApi parses it)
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
    onDeleteSession,
    onSearch,
    onLoadMore,
    hasMore = false,
    isLoading = false,
}: ChatHistorySidebarProps) {
    const [searchQuery, setSearchQuery] = useState("");

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            if (onSearch) {
                onSearch(searchQuery);
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    // Use sessions directly, grouping them
    const groupedSessions = useMemo(
        () => groupSessionsByDate(sessions),
        [sessions]
    );

    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
        const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
        // Check if scrolled near bottom (e.g. within 50px)
        if (scrollHeight - scrollTop - clientHeight < 50) {
            if (hasMore && !isLoading && onLoadMore) {
                onLoadMore();
            }
        }
    };
    const handleDelete = (e: React.MouseEvent, sessionId: string) => {
        e.stopPropagation();
        if (onDeleteSession) {
            onDeleteSession(sessionId);
        }
    };

    return (
        <div className="flex flex-col h-full w-[250px] min-w-[250px] flex-shrink-0 border-r border-border bg-muted/30">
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
            <div
                className="flex-1 overflow-y-auto scrollbar-thin"
                onScroll={handleScroll}
            >
                {groupedSessions.length === 0 ? (
                    <div className="p-4 text-center text-sm text-muted-foreground">
                        {isLoading ? "Loading..." : (searchQuery ? "No chats found" : "No chat history yet")}
                    </div>
                ) : (
                    groupedSessions.map((group) => (
                        <div key={group.label} className="py-2">
                            <div data-testid="chat-date-group" className="px-4 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                {group.label}
                            </div>
                            {group.sessions.map((session) => (
                                <button
                                    key={session.id}
                                    onClick={() => onSelectSession(session.id)}
                                    className={cn(
                                        "w-full flex items-center gap-3 px-4 py-2.5 text-left group relative",
                                        "hover:bg-muted transition-colors",
                                        "text-sm",
                                        currentSessionId === session.id
                                            ? "bg-[#444791] text-white border-l-2 border-[#6264A7]"
                                            : "hover:bg-muted border-l-2 border-transparent"
                                    )}
                                >
                                    <MessageSquare className={cn("h-4 w-4 flex-shrink-0", currentSessionId === session.id ? "text-white/70" : "text-muted-foreground")} />
                                    <span className={cn("truncate flex-1 pr-6", currentSessionId === session.id ? "text-white" : "text-foreground")}>
                                        {session.title || "New Chat"}
                                    </span>
                                    {onDeleteSession && (
                                        <div
                                            onClick={(e) => handleDelete(e, session.id)}
                                            className="absolute right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-background/80"
                                            title="Delete chat"
                                        >
                                            <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    ))
                )}
                {isLoading && (
                    <div className="p-2 text-center text-xs text-muted-foreground">
                        Loading more...
                    </div>
                )}
            </div>
        </div>
    );
}
