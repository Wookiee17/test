import { MapPin, Building2, ChevronDown, ChevronUp } from "lucide-react";
import { useCallback, useId, useMemo, useState } from "react";
import CardActions from "../ui/CardActions";
import { LocationItem } from "@/types";
import { trackEvent } from "@/utils/tracking";
import { TranslateIcon } from "@/components/common/TranslateIcon";

function TranslatableLocation({ text }: { text: string }) {
    const [displayText, setDisplayText] = useState(text);
    return (
        <div className="flex items-start gap-1">
            <p className="text-xs text-muted-foreground">{displayText}</p>
            <TranslateIcon text={text} onTranslated={setDisplayText} onRestored={() => setDisplayText(text)} />
        </div>
    );
}

interface AllLocationsCardProps {
    allLocations?: LocationItem[] | null;
    headquartersFallback?: string | null;
}

export default function AllLocationsCard({ allLocations, headquartersFallback }: AllLocationsCardProps) {
    // Find headquarters from all_locations array
    const headquartersLocation = allLocations?.find((loc) => loc.headquarter === true);
    // Filter out non-headquarters locations
    const otherLocations = allLocations?.filter((loc) => loc.headquarter !== true) || [];

    const [isExpanded, setIsExpanded] = useState(false);
    const listId = useId();

    // Format a location item into a readable string
    const formatLocation = (loc: LocationItem) => {
        const parts = [loc.line1, loc.city, loc.geographicArea, loc.postalCode, loc.country].filter(Boolean);
        return parts.join(", ");
    };

    const visibleLocations = useMemo(() => {
        if (isExpanded) return otherLocations;
        return otherLocations.slice(0, 3);
    }, [isExpanded, otherLocations]);

    const remainingCount = Math.max(otherLocations.length - 3, 0);
    const shouldShowToggle = otherLocations.length > 3;

    const handleToggle = useCallback((eventSource: "click" | "keyboard") => {
        setIsExpanded((prev) => {
            const next = !prev;
            void trackEvent({
                page: "Company",
                element: "company_locations.toggle",
                pageAction: "LocationsToggle",
                pageDetail: next ? "expand" : "collapse",
                interaction: eventSource,
                totalLocations: otherLocations.length,
            });
            return next;
        });
    }, [otherLocations.length]);

    const handleKeyPress = (event: React.KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            handleToggle("keyboard");
        }
    };

    // Determine what to show
    const hasHeadquarters = headquartersLocation || headquartersFallback;
    const hasOtherLocations = otherLocations.length > 0;

    // If neither, don't render
    if (!hasHeadquarters && !hasOtherLocations) {
        return null;
    }

    return (
        <>
            {/* Headquarters Card - shown separately */}
            {hasHeadquarters && (
                <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
                    <h2 className="text-xs font-semibold mb-3 flex items-center text-teams-foreground">
                        <Building2 className="w-5 h-5 mr-2 text-teams-accent" />
                        Headquarters
                    </h2>
                    <TranslatableLocation text={headquartersLocation ? formatLocation(headquartersLocation) : (headquartersFallback || '')} />
                    <CardActions cardName="Headquarters" />
                </div>
            )}

            {/* All Locations Card - shown only if there are non-HQ locations */}
            {hasOtherLocations && (
                <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
                    <h2 className="text-xs font-semibold mb-4 flex items-center gap-2 text-teams-foreground">
                        <MapPin className="w-5 h-5 text-teams-accent" />
                        All Locations
                    </h2>
                    <div id={listId} className="space-y-2">
                        {visibleLocations.map((location, index) => (
                            <TranslatableLocation key={`${formatLocation(location)}-${index}`} text={formatLocation(location)} />
                        ))}
                    </div>
                    {shouldShowToggle && (
                        <button
                            type="button"
                            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-teams-accent hover:text-teams-accent/80 focus:outline-none focus:ring-1 focus:ring-teams-accent/40 rounded px-2 py-1"
                            onClick={() => handleToggle("click")}
                            onKeyDown={handleKeyPress}
                            aria-expanded={isExpanded}
                            aria-controls={listId}
                        >
                            {isExpanded ? (
                                <>
                                    Show less
                                    <ChevronUp className="w-3 h-3" />
                                </>
                            ) : (
                                <>
                                    Show more ({remainingCount})
                                    <ChevronDown className="w-3 h-3" />
                                </>
                            )}
                        </button>
                    )}
                    <CardActions cardName="All Locations" />
                </div>
            )}
        </>
    );
}

