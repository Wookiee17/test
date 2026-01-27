import { useEffect, useState } from "react";
import { Building2, DollarSign, ExternalLink, MoreHorizontal } from "lucide-react";
import { GoLang_Company_Url } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import CardActions from "../ui/CardActions";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface Investor {
    id: string;
    name: string;
    shares_owned: string;
    percent_shares_outstanding: string;
    approx_value_usd: string;
    is_current: boolean;
    is_company: boolean;
    domain: string;
    year_of_investment: string;
    role: "investor" | "investor-company";
}

interface InvestorsCardProps {
    domain: string;
}

export const InvestorsCard = ({ domain }: InvestorsCardProps) => {
    const [investors, setInvestors] = useState<Investor[]>([]);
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

                const url = `${GoLang_Company_Url}/api/v1/21E17A57?x-client=saleslife-dev&domain=${encodeURIComponent(domain)}`;
                const res = await fetch(url, {
                    method: "GET",
                    headers: { accept: "application/json", authToken },
                    signal: controller.signal,
                });

                if (!res.ok) throw new Error(`API failed: ${res.status}`);
                const json = await res.json();
                if (json.success && json.data?.response) {
                    // Filter out investors with name "N/A"
                    const validInvestors = json.data.response.filter(
                        (inv: Investor) => inv.name && inv.name !== "N/A"
                    );
                    setInvestors(validInvestors);
                } else {
                    setInvestors([]);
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
    const InvestorItem = ({ investor }: { investor: Investor }) => (
        <div className="flex items-start gap-3 p-3 bg-teams rounded-lg border border-teams-border">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center text-white shrink-0">
                {investor.is_company ? (
                    <Building2 className="w-5 h-5" />
                ) : (
                    <span className="font-bold text-sm">
                        {investor.name.split(" ").map((n) => n.charAt(0)).join("").slice(0, 2)}
                    </span>
                )}
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <h4 className="font-medium text-teams-foreground truncate">{investor.name}</h4>
                    {investor.domain && (
                        <a
                            href={`https://${investor.domain}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-500 hover:text-blue-400"
                        >
                            <ExternalLink className="w-4 h-4" />
                        </a>
                    )}
                </div>
                <div className="flex flex-wrap gap-2 mt-1">
                    {investor.year_of_investment && investor.year_of_investment !== "N/A" && (
                        <span className="text-xs text-muted-foreground">
                            Year: {investor.year_of_investment}
                        </span>
                    )}
                    {investor.percent_shares_outstanding && investor.percent_shares_outstanding !== "N/A" && (
                        <span className="text-xs text-muted-foreground">
                            Shares: {investor.percent_shares_outstanding}
                        </span>
                    )}
                    {investor.approx_value_usd && investor.approx_value_usd !== "N/A" && (
                        <span className="text-xs text-green-500 font-medium">
                            {investor.approx_value_usd}
                        </span>
                    )}
                </div>
                <span className={`mt-1 inline-block text-xs px-2 py-0.5 rounded-full ${investor.is_current ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>
                    {investor.is_current ? 'Current' : 'Former'}
                </span>
            </div>
        </div>
    );

    // Modal item - cleaner style without outer border
    const ModalInvestorItem = ({ investor }: { investor: Investor }) => (
        <div className="flex items-center gap-3 py-3 border-b border-teams-border last:border-b-0">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center text-white shrink-0">
                {investor.is_company ? (
                    <Building2 className="w-5 h-5" />
                ) : (
                    <span className="font-bold text-sm">
                        {investor.name.split(" ").map((n) => n.charAt(0)).join("").slice(0, 2)}
                    </span>
                )}
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <h4 className="font-medium text-teams-foreground">{investor.name}</h4>
                    {investor.domain && (
                        <a
                            href={`https://${investor.domain}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-500 hover:text-blue-400"
                        >
                            <ExternalLink className="w-4 h-4" />
                        </a>
                    )}
                </div>
                <div className="flex flex-wrap gap-2 mt-1">
                    {investor.year_of_investment && investor.year_of_investment !== "N/A" && (
                        <span className="text-xs text-muted-foreground">Year: {investor.year_of_investment}</span>
                    )}
                    {investor.approx_value_usd && investor.approx_value_usd !== "N/A" && (
                        <span className="text-xs text-green-500 font-medium">{investor.approx_value_usd}</span>
                    )}
                </div>
            </div>
            <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${investor.is_current ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>
                {investor.is_current ? 'Current' : 'Former'}
            </span>
        </div>
    );

    if (loading) {
        return (
            <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md">
                <h2 className="text-xs font-semibold mb-3 text-teams-foreground">Investors</h2>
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

    if (error || investors.length === 0) return null;

    const hasMore = investors.length > INITIAL_DISPLAY_COUNT;
    const displayedInvestors = investors.slice(0, INITIAL_DISPLAY_COUNT);

    return (
        <>
            <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md">
                <h2 className="text-xs font-semibold mb-3 text-teams-foreground flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-green-500" />
                    Investors
                </h2>
                <div className="space-y-3">
                    {displayedInvestors.map((investor) => (
                        <InvestorItem key={investor.id} investor={investor} />
                    ))}
                </div>
                <div className="mt-4 flex justify-between items-center">
                    <CardActions cardName="Investors" />
                    {hasMore && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setShowAllDialog(true)}
                            className="text-teams-link hover:text-teams-link-hover"
                        >
                            <MoreHorizontal className="w-4 h-4 mr-1" />
                            Show All ({investors.length})
                        </Button>
                    )}
                </div>
            </div>

            <Dialog open={showAllDialog} onOpenChange={setShowAllDialog}>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <DollarSign className="w-5 h-5 text-green-500" />
                            Investors
                        </DialogTitle>
                    </DialogHeader>
                    <div className="divide-y divide-teams-border mt-2">
                        {investors.map((investor) => (
                            <ModalInvestorItem key={investor.id} investor={investor} />
                        ))}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
};

