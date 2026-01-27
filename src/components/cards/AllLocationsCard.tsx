import { MapPin, Building2 } from "lucide-react";
import CardActions from "../ui/CardActions";
import { LocationItem } from "@/types";

interface AllLocationsCardProps {
    allLocations?: LocationItem[] | null;
    headquartersFallback?: string | null;
}

export default function AllLocationsCard({ allLocations, headquartersFallback }: AllLocationsCardProps) {
    // Find headquarters from all_locations array
    const headquartersLocation = allLocations?.find((loc) => loc.headquarter === true);
    // Filter out non-headquarters locations
    const otherLocations = allLocations?.filter((loc) => loc.headquarter !== true) || [];

    // Format a location item into a readable string
    const formatLocation = (loc: LocationItem) => {
        const parts = [loc.line1, loc.city, loc.geographicArea, loc.postalCode, loc.country].filter(Boolean);
        return parts.join(", ");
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
                    <p className="text-xs text-teams-foreground">
                        {headquartersLocation
                            ? formatLocation(headquartersLocation)
                            : headquartersFallback}
                    </p>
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
                    <div className="space-y-2">
                        {otherLocations.map((location, index) => (
                            <p key={index} className="text-xs text-muted-foreground">
                                {formatLocation(location)}
                            </p>
                        ))}
                    </div>
                    <CardActions cardName="All Locations" />
                </div>
            )}
        </>
    );
}

