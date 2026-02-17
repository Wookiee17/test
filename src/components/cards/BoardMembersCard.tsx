import { useEffect, useState } from "react";
import { Users, Linkedin, MoreHorizontal } from "lucide-react";
import { GoLang_Company_Url } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import CardActions from "../ui/CardActions";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface BoardMember {
    id: string;
    name: string;
    title: string;
    linked_in: string;
    profile_pic: string;
    is_current: boolean;
    role: "board_director" | "advisor" | "customer_advisory_board";
}

interface BoardMembersCardProps {
    domain: string;
}

const getRoleLabel = (role: string) => {
    switch (role) {
        case "board_director":
            return "Board Director";
        case "advisor":
            return "Advisor";
        case "customer_advisory_board":
            return "Customer Advisory Board";
        default:
            return role;
    }
};

const getRoleBadgeColor = (role: string) => {
    switch (role) {
        case "board_director":
            return "bg-blue-500/20 text-blue-400";
        case "advisor":
            return "bg-purple-500/20 text-purple-400";
        case "customer_advisory_board":
            return "bg-green-500/20 text-green-400";
        default:
            return "bg-gray-500/20 text-gray-400";
    }
};

export const BoardMembersCard = ({ domain }: BoardMembersCardProps) => {
    const [members, setMembers] = useState<BoardMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showAllDialog, setShowAllDialog] = useState(false);
    const INITIAL_DISPLAY_COUNT = 3;

    useEffect(() => {
        if (!domain) return;

        const controller = new AbortController();
        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                const authToken = localStorage.getItem("authToken") || "";
                if (!authToken) throw new Error("Not authenticated");

                const url = `${GoLang_Company_Url}/api/v1/A288CA8E?x-client=saleslife-dev&domain=${encodeURIComponent(domain)}`;
                const res = await fetch(url, {
                    method: "GET",
                    headers: { accept: "application/json", authToken },
                    signal: controller.signal,
                });

                if (!res.ok) throw new Error(`API failed: ${res.status}`);
                const json = await res.json();
                if (json.success && json.data?.response) {
                    setMembers(json.data.response);
                } else {
                    setMembers([]);
                }
            } catch (err: unknown) {
                if (err instanceof DOMException && err.name === "AbortError") return;
                setError(err instanceof Error ? err.message : "Failed to load data");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        return () => controller.abort();
    }, [domain]);

    // Card item with border
    const MemberItem = ({ member }: { member: BoardMember }) => (
        <div className="flex items-start gap-3 p-3 bg-teams rounded-lg border border-teams-border">
            {member.profile_pic ? (
                <img
                    src={member.profile_pic}
                    alt={member.name}
                    className="w-10 h-10 rounded-full object-cover"
                />
            ) : (
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold text-sm">
                    {member.name.split(" ").map((n) => n.charAt(0)).join("").slice(0, 2)}
                </div>
            )}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <h4 className="font-medium text-teams-foreground truncate">{member.name}</h4>
                    {member.linked_in && (
                        <a
                            href={member.linked_in}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-500 hover:text-blue-400"
                        >
                            <Linkedin className="w-4 h-4" />
                        </a>
                    )}
                </div>
                <p className="text-xs text-muted-foreground truncate">{member.title}</p>
                <span className={`mt-1 inline-block text-xs px-2 py-0.5 rounded-full ${getRoleBadgeColor(member.role)}`}>
                    {getRoleLabel(member.role)}
                </span>
            </div>
        </div>
    );

    // Modal item - cleaner style without outer border
    const ModalMemberItem = ({ member }: { member: BoardMember }) => (
        <div className="flex items-center gap-3 py-3 border-b border-teams-border last:border-b-0">
            {member.profile_pic ? (
                <img
                    src={member.profile_pic}
                    alt={member.name}
                    className="w-10 h-10 rounded-full object-cover shrink-0"
                />
            ) : (
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold text-sm shrink-0">
                    {member.name.split(" ").map((n) => n.charAt(0)).join("").slice(0, 2)}
                </div>
            )}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <h4 className="font-medium text-teams-foreground">{member.name}</h4>
                    {member.linked_in && (
                        <a
                            href={member.linked_in}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-500 hover:text-blue-400"
                        >
                            <Linkedin className="w-4 h-4" />
                        </a>
                    )}
                </div>
                <p className="text-xs text-muted-foreground">{member.title}</p>
            </div>
            <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${getRoleBadgeColor(member.role)}`}>
                {getRoleLabel(member.role)}
            </span>
        </div>
    );

    if (loading) {
        return (
            <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md">
                <h2 className="text-xs font-semibold mb-3 text-teams-foreground">Board Members & Advisors</h2>
                <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center gap-3">
                            <Skeleton className="w-10 h-10 rounded-full" />
                            <div className="flex-1">
                                <Skeleton className="h-4 w-32 mb-1" />
                                <Skeleton className="h-3 w-24" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (error || members.length === 0) return null;

    const hasMore = members.length > INITIAL_DISPLAY_COUNT;
    const displayedMembers = members.slice(0, INITIAL_DISPLAY_COUNT);

    return (
        <>
            <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md">
                <h2 className="text-xs font-semibold mb-3 text-teams-foreground flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-500" />
                    Board Members & Advisors
                </h2>
                <div className="space-y-3">
                    {displayedMembers.map((member) => (
                        <MemberItem key={member.id} member={member} />
                    ))}
                </div>
                <div className="mt-4 flex justify-between items-center">
                    <CardActions cardName="Board Members & Advisors" />
                    {hasMore && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setShowAllDialog(true)}
                            className="text-teams-link hover:text-teams-link-hover"
                        >
                            <MoreHorizontal className="w-4 h-4 mr-1" />
                            Show All ({members.length})
                        </Button>
                    )}
                </div>
            </div>

            <Dialog open={showAllDialog} onOpenChange={setShowAllDialog}>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Users className="w-5 h-5 text-blue-500" />
                            Board Members & Advisors
                        </DialogTitle>
                    </DialogHeader>
                    <div className="divide-y divide-teams-border mt-2">
                        {members.map((member) => (
                            <ModalMemberItem key={member.id} member={member} />
                        ))}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
};

